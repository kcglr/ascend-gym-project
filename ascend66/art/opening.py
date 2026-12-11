# The paintings of the opening, large and upright (assets/big-<name>.webp).
# Run where the full-size masters are:  python3 art/opening.py <folder with <name>.png> <folder to write into>
#
# On an open iPhone Duo a question's painting fills the left half of the screen, upright: 445 x 626 points, which at three
# pixels a point is 1335 x 1878. A task painting is kept at 1280 x 720 (process.py): right for a card, but stretched two and
# a half times in that half, which looked soft. So the eleven paintings the opening shows are kept a second time, at the
# full height the model drew (1536 or 1520), cut to the upright part around their subject: half the width, which leaves the
# half of the screen a fifth to spare on each picture. The grey is the same as process.py's (the app lays its theme's light
# over it). A phone never loads these: it shows the small painting across the top of a question.
#
# X is where across the painting its subject stands, in percent. It has to say what OB_ART in src/ui/onboard.js says, since
# the page places the small painting by the same number: a `background-position` of x% in a frame that shows 40% of the
# width starts at 0.6 x, so the cut is centred on 0.6 x + 20.
import os, sys
import numpy as np
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
X = {'t-wake': 84, 't-water': 60, 't-run': 84, 't-sleep': 62, 't-screen': 50, 't-read': 91, 't-deepwork': 68, 't-journal': 64,
     't-meditate': 88, 't-workout': 76, 't-walk': 70}

def mono(im):
    a = np.asarray(im.convert('RGB'), dtype=np.float32) / 255
    y = a @ np.array([.2126, .7152, .0722], dtype=np.float32)    # the light of each point, as the eye weighs red, green and blue
    y = np.clip((y - .02) / .96, 0, 1) ** .94                    # a touch of lift, so the grey is not flat
    return Image.fromarray((y * 255 + .5).astype(np.uint8)).convert('RGB')

total = 0
for name, x in sorted(X.items()):
    im = Image.open(os.path.join(src, name + '.png'))
    w, h = im.size
    cw = w // 2
    left = min(max(round((.6 * x / 100 + .2) * w - cw / 2), 0), w - cw)
    im = mono(im.crop((left, 0, left + cw, h)))
    to = os.path.join(out, 'big-' + name + '.webp')
    im.save(to, 'WEBP', quality=88, method=6)
    total += os.path.getsize(to)
    print('%-16s %4dx%-4d from x %4d %7d bytes' % ('big-' + name, im.size[0], im.size[1], left, os.path.getsize(to)))
print('total', total)
