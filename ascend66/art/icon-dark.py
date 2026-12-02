# The dark version of the app icon, which an iPhone shows when it is set to dark mode, and the logo inside the app.
# Run from the repository root:   python3 ascend66/art/icon-dark.py
#
# It lifts the two glass chevrons out of src/icon.png (light glass on a warm cream tile) and sets them on a deep plum
# tile, the ground of the app, with a soft warm glow where the light version has its cast shadow. Writes
# src/icon-dark.png (1024 pixels) and assets/mark.webp, the logo in the tab bar, which is the dark one because the
# app itself is dark.
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

here = os.path.dirname(os.path.abspath(__file__))
im = np.asarray(Image.open(os.path.join(here, 'src', 'icon.png')).convert('RGB')).astype(np.float32) / 255
H, W, _ = im.shape
yy, xx = np.mgrid[0:H, 0:W]

# The cream tile is a smooth gradient: fit it from a band along the edges, where there is nothing else.
edge = np.zeros((H, W), bool); b = 110; edge[:b] = edge[-b:] = True; edge[:, :b] = edge[:, -b:] = True
Y, X = yy.ravel() / H, xx.ravel() / W
A = np.stack([np.ones(H * W), Y, X, Y * Y, X * X, X * Y], 1)
bg = np.stack([(A @ np.linalg.lstsq(A[edge.ravel()], im[..., c].ravel()[edge.ravel()], rcond=None)[0]).reshape(H, W) for c in range(3)], -1)

# The glass is whatever differs from the tile. The cast shadow is the band under the lower chevron, below the first
# empty row after it, and is left out; the white highlights inside the glass are filled back in.
glass = np.sqrt(((im - bg) ** 2).sum(-1)) > .08
rows = glass.sum(1)
cut = next((y for y in range(int(H * .7), H) if rows[y] == 0), int(H * .8))
glass[cut:] = False
m = Image.fromarray(glass.astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.MinFilter(7))
holes = Image.eval(m, lambda v: 255 - v); ImageDraw.floodfill(holes, (0, 0), 0)
m = Image.fromarray(np.maximum(np.asarray(m), np.asarray(holes))).filter(ImageFilter.MinFilter(3))
a = (np.asarray(m.filter(ImageFilter.GaussianBlur(1.4))).astype(np.float32) / 255)[..., None]

# The plum tile: #3a1a44 at the top to #140b1a at the bottom, a warm light in the middle and under the glass.
t = (yy / H)[..., None]
tile = np.array([0x3a, 0x1a, 0x44]) / 255 * (1 - t) + np.array([0x14, 0x0b, 0x1a]) / 255 * t
r = np.sqrt(((yy - H * .5) / H) ** 2 + ((xx - W * .5) / W) ** 2)[..., None]
warm = np.array([1, .5, .45])
tile += np.clip(1 - r / .4, 0, 1) ** 2 * warm * .3
tile += (np.asarray(m.filter(ImageFilter.GaussianBlur(30))).astype(np.float32) / 255)[..., None] * warm * .3
out = Image.fromarray((np.clip(im * a + np.clip(tile, 0, 1) * (1 - a), 0, 1) * 255 + .5).astype(np.uint8))
out.save(os.path.join(here, 'src', 'icon-dark.png'))
out.resize((168, 168), Image.LANCZOS).save(os.path.join(here, '..', 'assets', 'mark.webp'), 'WEBP', quality=90, method=6)
print('src/icon-dark.png and assets/mark.webp')
