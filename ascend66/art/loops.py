# The bosses' loops (motion/): each boss's painting, moving as a video model moved it.
#
# The model was given the painting as both the first and the last frame of a 5 s clip (art/motion-prompts.md). The clip
# is 560 x 752 and does not come back exactly to where it began, so it is not shown as it is. Each loop is made one of
# two ways (motion/motion.json says which):
#
#   added   For a boss whose clip only breathes (light, smoke, mist, motes): the sharp painting, plus each frame's change
#           from the clip's own first frame. The change is smoothed over three frames against the clip's compression
#           flicker, and kept only where the clip really moves, so the rest is the painting itself, sharp and still.
#   clip    For a boss whose clip moves shapes (pages that turn, claws, a hand of glass): the clip itself, tinted once to
#           the painting's colour. Adding a moving shape's change to the painting would draw it twice.
#
# Both: the place of the clip on the painting is found first (`find`); the last second is crossfaded into the first, so
# the loop has no seam (96 frames, 4 s at 24 fps); it is written as HEVC tagged hvc1 (what an iPhone plays), with no
# sound track, at the painting's 960 x 1280.
#
# Needs ffmpeg with libx265, Python 3 with numpy and Pillow. Inputs: src/<name>.mp4 (the clip), paint/<name>.webp.
#   python3 loops.py find boss-king                      the painting size and offset the clip matches best
#   python3 loops.py added boss-king 568 757 8 5         writes out/boss-king.mp4
#   python3 loops.py clip boss-engine 570 760 10 8       writes out/boss-engine.mp4
#
# The wide loops of the open iPhone Duo (`<boss>-w`, A-109): the boss's widened painting (art/src/<boss>-w.jpg, 1600 x
# 1280, the same frame as assets/<boss>-w.webp) was cut from a 16:9 picture, and that whole picture was given to the
# model, so here the clip is wider than the painting: the painting is a part of the clip. `findw` finds which part (the
# painting resized to W x H lies at dx, dy in the clip, which may be a few points outside it), and `wide` cuts each frame
# to it. Where the clip does not reach, the painting stays, with a short soft edge. Boxes in WFIX (signs, badges, marks
# that could read as letters) are smoothed flat in every frame, as they are in the still (`still`).
#   python3 loops.py findw boss-wall-w                   the size and place of the painting in the clip
#   python3 loops.py wide-added boss-wall-w 592 463 -4 -7   writes out/boss-wall-w.mp4, 1600 x 1280
#   python3 loops.py still boss-crowd-w cut.jpg          smooths the WFIX boxes of a cut painting: writes out/<name>.jpg
import os, subprocess, sys
import numpy as np
from PIL import Image, ImageFilter

CW, CH, FPS, FADE, OW, OH = 560, 752, 24, 24, 960, 1280


def clip(name):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'src/{name}.mp4', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                         stdin=subprocess.DEVNULL, capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, CH, CW, 3).astype(np.float32)[:120]


def find(name):
    """The painting resized to W x H with the clip cut from it at (dx, dy): the size and place that differ least."""
    g0 = clip(name)[0].mean(2)
    P = Image.open(f'paint/{name}.webp').convert('RGB')
    best = None
    for W in range(548, 581, 2):
        H = round(W * OH / OW)
        g = np.asarray(P.resize((W, H), Image.LANCZOS), np.float32).mean(2)
        for dx in range(W - CW + 1):
            for dy in range(H - CH + 1):
                d = float(np.abs(g[dy:dy + CH:4, dx:dx + CW:4] - g0[::4, ::4]).mean())
                if best is None or d < best[0]: best = (d, W, H, dx, dy)
    return best


def loop(frames):
    """96 frames from 120: from 1 s in, with the last second crossfaded into the first, so the end meets the start."""
    n = len(frames)
    return [frames[j + FADE] for j in range(n - 2 * FADE)] + [(1 - (k + 1) / FADE) * frames[n - FADE + k] + ((k + 1) / FADE) * frames[k] for k in range(FADE)]


def blur(a, r):
    return np.asarray(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), np.float32)


def make(how, name, W, H, dx, dy):
    F = clip(name)
    P = np.asarray(Image.open(f'paint/{name}.webp').convert('RGB').resize((OW, OH), Image.LANCZOS), np.float32)
    X0, Y0 = round(dx * 960 / W), round(dy * 1280 / H)
    VW, VH = min(OW - X0, round(CW * 960 / W)), min(OH - Y0, round(CH * 1280 / H))
    size = lambda a: np.asarray(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).resize((VW, VH), Image.BICUBIC), np.float32)
    if how == 'added':
        S = F.copy(); S[1:-1] = (F[:-2] + 2 * F[1:-1] + F[2:]) / 4
        L = loop(S - S[0])
        R = blur(np.stack(L).mean(3).std(0) * 10, 3) / 10                      # how much each point changes over the loop
        t = np.clip((R - 1.0) / (2.0 - 1.0), 0, 1); M = blur(t * t * (3 - 2 * t) * 255, 4) / 255
        frames = []
        for d in L:   # the change is carried at half a step of light per level, so it fits in eight bits around grey
            up = (size(d * M[..., None] * 2 + 128) - 128) / 2
            O = P.copy(); O[Y0:Y0 + VH, X0:X0 + VW] += up; frames.append(O)
    else:
        tint = (P[Y0:Y0 + VH, X0:X0 + VW] - size(F[0])).reshape(-1, 3).mean(0)  # one tint: a local one would carry the painting's shapes
        frames = []
        for f in loop(F):
            O = P.copy(); O[Y0:Y0 + VH, X0:X0 + VW] = size(f) + tint; frames.append(O)
    return write(name, frames, OW, OH)


def write(name, frames, ow, oh):
    """HEVC tagged hvc1, no sound track, 24 fps, at ow x oh."""
    os.makedirs('out', exist_ok=True)
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{ow}x{oh}', '-r', str(FPS), '-i', '-',
                            '-an', '-c:v', 'libx265', '-preset', 'slow', '-crf', '28', '-pix_fmt', 'yuv420p', '-tag:v', 'hvc1',
                            '-x265-params', 'log-level=error:keyint=240:min-keyint=240', '-movflags', '+faststart', f'out/{name}.mp4'],
                           stdin=subprocess.PIPE)
    for O in frames: enc.stdin.write(np.clip(O, 0, 255).astype(np.uint8).tobytes())
    enc.stdin.close(); enc.wait()
    return os.path.getsize(f'out/{name}.mp4')


# ---------- the wide loops (A-109) ----------
WW, WH, EDGE = 1600, 1280, 8       # the wide painting's size, and the soft edge (in points of the clip) where the clip stops short

# Signs, badges and small marks that came out looking like letters, in points of the wide painting: smoothed flat in the
# still and in every frame, nothing added (the screening of art/boss-prompts.md).
WFIX = {
    'boss-king-w': [(836, 1155, 860, 1173)],                                        # a name plate on a garden wall
    'boss-crowd-w': [(172, 1130, 192, 1148), (509, 1136, 527, 1150),                 # the badges of the two parked cars
                     (420, 1045, 472, 1112), (38, 1082, 70, 1132)],                  # the bus stop's lit panel, a meter's face
    'boss-appetite-w': [(287, 865, 420, 945), (708, 1021, 767, 1064),                # shop signs
                        (530, 950, 562, 988), (440, 915, 458, 955), (6, 1108, 46, 1136)],   # a sign, a pillar's mark, a board
    'boss-god-w': [(322, 1136, 342, 1172), (468, 1180, 484, 1220), (278, 1255, 298, 1280)],   # three lit street signs
}


def smooth(im, name):
    """The WFIX boxes of a wide painting or frame, smoothed flat with a soft edge."""
    for box in WFIX.get(name, []):
        r = im.crop(box).filter(ImageFilter.GaussianBlur(9)); m = Image.new('L', r.size, 0)
        m.paste(255, (3, 3, r.width - 3, r.height - 3)); m = m.filter(ImageFilter.GaussianBlur(2)); im.paste(r, box[:2], m)
    return im


def clipw(name):
    w, h = map(int, subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', f'src/{name}.mp4'],
                                   capture_output=True, text=True, check=True).stdout.split(',')[:2])
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'src/{name}.mp4', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                         stdin=subprocess.DEVNULL, capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3).astype(np.float32)[:120]


def findw(name):
    """The painting resized to W x H and laid at (dx, dy) in the clip's first frame: the size and place that differ least,
    each compared after its own light is evened out (the clip comes back a shade darker than the picture it was given)."""
    g = clipw(name)[0].mean(2); h, w = g.shape
    P = Image.open(f'paint/{name}.webp').convert('L')
    nz = lambda a: (a - a.mean()) / (a.std() + 1e-6)

    def search(Ws, Hs, dxs, dys, k):
        best = None
        for W in Ws:
            for H in Hs(W):
                q = nz(np.asarray(P.resize((W, H), Image.BILINEAR), np.float32))
                for dx in dxs:
                    for dy in dys:
                        x0, y0, x1, y1 = max(0, dx), max(0, dy), min(w, dx + W), min(h, dy + H)
                        d = float(np.abs(nz(g[y0:y1:k, x0:x1:k]) - q[y0 - dy:y1 - dy:k, x0 - dx:x1 - dx:k]).mean())
                        if best is None or d < best[0]: best = (d, W, H, dx, dy)
        return best
    d, W, H, dx, dy = search(range(round(w * .67), round(w * .72) + 1, 2), lambda W: range(round(W * .76), round(W * .81) + 1, 2), range(-8, 9, 2), range(-16, 17, 2), 2)
    return search(range(W - 2, W + 3), lambda _: range(H - 2, H + 3), range(dx - 2, dx + 3), range(dy - 2, dy + 3), 1)


def wide(how, name, W, H, dx, dy):
    F = clipw(name); h, w = F.shape[1:3]
    P = np.asarray(Image.open(f'paint/{name}.webp').convert('RGB').resize((WW, WH), Image.LANCZOS), np.float32)
    ys, xs = np.clip(np.arange(dy, dy + H), 0, h - 1), np.clip(np.arange(dx, dx + W), 0, w - 1)
    cut = lambda f: f[ys][:, xs]                                      # the clip under the painting (its edge repeated where it stops)
    size = lambda a: np.asarray(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).resize((WW, WH), Image.BICUBIC), np.float32)
    # Where the clip reaches: 1, falling to 0 over EDGE points of the clip toward a side of the painting it does not reach.
    cx, cy = dx + (np.arange(WW) + .5) * W / WW, dy + (np.arange(WH) + .5) * H / WH
    rx = np.minimum(np.clip(cx / EDGE, 0, 1) if dx < 0 else 1, np.clip((w - cx) / EDGE, 0, 1) if dx + W > w else 1) * np.ones(WW)
    ry = np.minimum(np.clip(cy / EDGE, 0, 1) if dy < 0 else 1, np.clip((h - cy) / EDGE, 0, 1) if dy + H > h else 1) * np.ones(WH)
    cov = (ry[:, None] * rx[None, :])[..., None]
    fix = lambda O: np.asarray(smooth(Image.fromarray(np.clip(O, 0, 255).astype(np.uint8)), name), np.float32)
    if how == 'added':
        S = F.copy(); S[1:-1] = (F[:-2] + 2 * F[1:-1] + F[2:]) / 4
        L = loop(S - S[0])
        R = blur(np.stack([cut(d) for d in L]).mean(3).std(0) * 10, 3) / 10
        t = np.clip((R - 1.0) / (2.0 - 1.0), 0, 1); M = blur(t * t * (3 - 2 * t) * 255, 4) / 255
        frames = (fix(P + cov * (size(cut(d) * M[..., None] * 2 + 128) - 128) / 2) for d in L)
    else:
        sharp = cov[..., 0] > .999
        tint = (P - size(cut(F[0])))[sharp].mean(0)
        frames = (fix(P + cov * (size(cut(f)) + tint - P)) for f in loop(F))
    return write(name, frames, WW, WH)


def still(name, path):
    os.makedirs('out', exist_ok=True)
    smooth(Image.open(path).convert('RGB'), name).save(f'out/{name}.jpg', quality=88, optimize=True)
    return os.path.getsize(f'out/{name}.jpg')


if __name__ == '__main__':
    if sys.argv[1] == 'find': print(sys.argv[2], find(sys.argv[2]))
    elif sys.argv[1] == 'findw': print(sys.argv[2], findw(sys.argv[2]))
    elif sys.argv[1] == 'still': print(sys.argv[2], still(sys.argv[2], sys.argv[3]))
    elif sys.argv[1].startswith('wide-'): print(sys.argv[2], wide(sys.argv[1][5:], sys.argv[2], *map(int, sys.argv[3:7])))
    else: print(sys.argv[2], make(sys.argv[1], sys.argv[2], *map(int, sys.argv[3:7])))
