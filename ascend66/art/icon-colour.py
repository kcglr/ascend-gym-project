# Recolours an icon without touching its shape, depth or light.
# Works in OKLCH: every pixel keeps its place in the shading and only hue, colourfulness and (for deep colours)
# lightness of the coloured parts move. Blacks and white highlights stay as they are.
import numpy as np
from PIL import Image

def srgb2lin(c): return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def lin2srgb(c): return np.where(c <= .0031308, 12.92 * c, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - .055)
M1 = np.array([[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]])
M2 = np.array([[.2104542553, .7936177850, -.0040720468], [1.9779984951, -2.4285922050, .4505937099], [.0259040371, .7827717662, -.8086757660]])
M1i, M2i = np.linalg.inv(M1), np.linalg.inv(M2)
def to_lab(rgb): return np.cbrt(srgb2lin(rgb) @ M1.T) @ M2.T
def to_lin(lab): return ((lab @ M2i.T) ** 3) @ M1i.T

def recolour(rgb, hue, chroma=1.0, darken=0.0, spread=1.0, src_hue=None, mask=None, lift=0.0, glow=False, glow_chroma=None, smooth=0):
    """hue: target hue in degrees (OKLCH). chroma: factor. darken: how much the coloured parts lose lightness.
    spread: how much of the original hue variation (light face against deep side) is kept. mask: 0..1 weight."""
    lab = to_lab(rgb); L, a, b = lab[..., 0], lab[..., 1], lab[..., 2]
    if smooth:                                            # evens out the colour blocks of a JPEG source
        r = int(smooth * 3); k = np.exp(-.5 * (np.arange(-r, r + 1) / smooth) ** 2); k /= k.sum()
        def bl(x):
            for ax in (0, 1):
                x = np.apply_along_axis(lambda v: np.convolve(np.pad(v, r, mode='edge'), k, 'valid'), ax, x)
            return x
        a, b = bl(a), bl(b)
    C = np.hypot(a, b); h = np.degrees(np.arctan2(b, a))
    if src_hue is None: src_hue = np.degrees(np.arctan2((b * C).sum(), (a * C).sum()))
    dh = (h - src_hue + 180) % 360 - 180
    if glow:                                              # a dark glow takes the plain target hue
        t = np.clip((L - .40) / .25, 0, 1); t = t * t * (3 - 2 * t); dh = dh * t
    nh = np.radians(hue + dh * spread)
    colourful = np.clip(C / .12, 0, 1)
    nL = L * (1 - darken * colourful) + lift * colourful * (1 - L)
    nC = C * chroma
    if glow and glow_chroma is not None: nC = C * (glow_chroma + (chroma - glow_chroma) * t)
    lo, hi = np.zeros_like(nC), np.ones_like(nC)          # pull chroma in until the colour fits sRGB
    for _ in range(14):
        k = (lo + hi) / 2
        lin = to_lin(np.stack([nL, nC * k * np.cos(nh), nC * k * np.sin(nh)], -1))
        ok = ((lin >= -1e-4) & (lin <= 1 + 1e-4)).all(-1)
        lo, hi = np.where(ok, k, lo), np.where(ok, hi, k)
    out = lin2srgb(np.clip(to_lin(np.stack([nL, nC * lo * np.cos(nh), nC * lo * np.sin(nh)], -1)), 0, 1))
    if mask is not None: out = rgb * (1 - mask[..., None]) + out * mask[..., None]
    return np.clip(out, 0, 1)

def warm_mask(rgb):
    """1 where a pixel carries gold or its glow, 0 on the night background. The background is bluer than it is
    red by about 30 steps everywhere; warm light on top closes that gap. The glow part is feathered so that no
    edge shows where the recoloured glow meets the untouched background."""
    from PIL import ImageFilter
    w = rgb[..., 0] - rgb[..., 2]
    sm = lambda x, lo, hi: (lambda t: t * t * (3 - 2 * t))(np.clip((x - lo) / (hi - lo), 0, 1))
    glow = Image.fromarray((sm(w, -24 / 255, 6 / 255) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(22))
    return np.maximum(np.asarray(glow) / 255.0, sm(w, 10 / 255, 60 / 255))

def load(f): return np.asarray(Image.open(f).convert('RGB')).astype(np.float64) / 255
def save(a, f): Image.fromarray((a * 255 + .5).astype(np.uint8)).save(f)

if __name__ == '__main__':
    import sys
    # The pearl tile of the app icon, from the picture as the image model made it (a gold tile, see icon.md):
    #   python3 ascend66/art/icon-colour.py <the generated picture> ascend66/art/src/icon.png
    save(recolour(load(sys.argv[1]), hue=280, chroma=.07, darken=0, spread=1, lift=.35, smooth=3), sys.argv[2])
