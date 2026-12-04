# The tinted version of the app icon, and the logo inside the app.
# Run from the repository root:   python3 ascend66/art/icon-variants.py
#
# src/icon.png is the painting: the hunter's face, one gold eye in a band of light, on a near-black ground (icon.md).
# This script draws nothing new. It writes:
#   src/icon-dark.png    what an iPhone in dark mode shows: the painting itself, which is already dark (its ground is
#                        navy-black; pushing it to pure black gains nothing and leaves halos along the hair);
#   src/icon-tinted.png  what an iPhone shows when the person tints their icons: grey, which the phone colours by
#                        brightness. In plain grey the gold iris is darker than the lit skin around it, so the iris is
#                        lifted to near white, and the levels drop the hair and the ground to black;
#   assets/mark.webp     the logo in the app (32 points on screen): a square around the eye and the band of light, cut
#                        out of the painting, since the whole picture that small turns into a dark blur with a dot;
#   assets/key-eye.webp  the face of the Today key in the tab bar (52 points, round): closer still, the eye and the band of
#                        light alone (A-97, the owner's pick of 4 Dec 2026, "B The icon's own eye").
# icons.js then scales these into the home-screen icons and the launch pictures.
import os
import numpy as np
from PIL import Image, ImageFilter

here = os.path.dirname(os.path.abspath(__file__))
src = lambda *p: os.path.join(here, 'src', *p)
im = Image.open(src('icon.png')).convert('RGB')
im.save(src('icon-dark.png'), optimize=True)

a = np.asarray(im).astype(np.float32) / 255
H, W, _ = a.shape
lum = (a * [0.2126, 0.7152, 0.0722]).sum(-1)

# Tinted. The iris: gold pixels inside a circle around the eye (centre and radius as shares of the side).
CX, CY, R = .657, .405, .058
yy, xx = np.mgrid[0:H, 0:W]
inside = ((xx / W - CX) ** 2 + (yy / H - CY) ** 2) < R * R
mx, mn = a.max(-1), a.min(-1)
gold = ((mx - mn) / (mx + 1e-6) > .8) & (a[..., 0] > .6)
iris = Image.fromarray(((inside & gold) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(2))
iris = np.asarray(iris).astype(np.float32) / 255
g = np.maximum(lum, iris * (0.92 + 0.08 * lum))
g = np.clip((g - 25 / 255) / ((210 - 25) / 255), 0, 1)
Image.fromarray((g * 255 + .5).astype(np.uint8), 'L').convert('RGB').save(src('icon-tinted.png'), optimize=True)

# The logo: a square around the eye and the band of light, as shares of the painting's side.
X0, Y0, SIDE = .36, .22, .56
box = tuple(round(v * W) for v in (X0, Y0, X0 + SIDE, Y0 + SIDE))
im.crop(box).resize((168, 168), Image.LANCZOS).save(os.path.join(here, '..', 'assets', 'mark.webp'), 'WEBP', quality=90, method=6)
# The Today key: the eye in the middle and the band of light under it, a square of .22 of the side, for a round key of 52
# points at 3x. Not lower: the shadowed cheek under the band read as a grey half in the key (the owner, 4 Dec 2026).
X0, Y0, SIDE = .547, .315, .22
box = tuple(round(v * W) for v in (X0, Y0, X0 + SIDE, Y0 + SIDE))
im.crop(box).resize((192, 192), Image.LANCZOS).save(os.path.join(here, '..', 'assets', 'key-eye.webp'), 'WEBP', quality=90, method=6)
print('src/icon-dark.png, src/icon-tinted.png, assets/mark.webp and assets/key-eye.webp')
