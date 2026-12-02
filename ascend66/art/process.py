# Turns the pictures in art/src into the files the app shows (assets/*.webp). Run: python3 ascend66/art/process.py
#
# Every picture in art/src is original art made for this app. The habit scenes are 16:9, the welcome picture
# is 9:16, the boss is 3:4, and the ten card pictures (two per stat) and the keepsake are 5:7, the shape of a card. The app
# crops them with CSS, so each one is stored once.
#
# The habit scenes, the welcome picture and the boss were painted in sunset and lamp light. Inside the app they
# are graded to the app's own night: shadows to night indigo, the middle to periwinkle, the light (a sun, a lamp,
# a window) to pearl, the colours of the icon and the screens around them (kadir, 2 Dec 2026: "the background
# images are orangeish coloured ... can we make it more cohesive"). The boss keeps its ember. The card pictures
# keep their own colours: each card is lit in its stat's hue. The files in art/src stay as they were painted.
import os
import numpy as np
from PIL import Image

# Luminance (0 to 1) to colour: the night of the app. The stops are the app's tokens and the pearl of the icon.
NIGHT = [(0.00, (8, 8, 22)), (0.15, (18, 22, 56)), (0.35, (36, 50, 118)), (0.55, (80, 102, 196)),
         (0.72, (146, 162, 238)), (0.86, (206, 202, 248)), (0.95, (244, 228, 250)), (1.00, (255, 250, 255))]
# The same night with its light kept warm (#f3ece0, a lamp's pearl), for the rooms lit by a lamp or a candle.
LAMPLIT = NIGHT[:5] + [(0.86, (226, 214, 222)), (0.95, (243, 236, 224)), (1.00, (252, 248, 240))]
# Per picture: how far it goes to the night, how much of its own colour stays around that (skin, food), the
# light it ends in, how much its brightest parts are taken down (behind white titles), and whether only the
# shadows move (below the luminance given). The shower is slate already and the card pictures keep their own
# colours: each card is lit in its stat's hue. (The team's product designer, 2 Dec 2026, DES-13.)
GRADE = {
    'hero': (0.80, 0.30, NIGHT, 0, None), 'run': (0.80, 0.30, NIGHT, 0.10, None), 'strength': (0.80, 0.35, NIGHT, 0.10, None),
    'wake': (0.80, 0.30, NIGHT, 0, None), 'phone': (0.80, 0.35, NIGHT, 0, None), 'boss': (0.80, 0.20, NIGHT, 0, None),
    'desk': (0.60, 0.35, LAMPLIT, 0, None), 'read': (0.60, 0.35, LAMPLIT, 0, None),
    'meditate': (0.60, 0.35, LAMPLIT, 0, None), 'water': (0.60, 0.35, LAMPLIT, 0, None),
    'meal': (0.75, 0.35, NIGHT, 0, 0.45), 'sleep': (0.75, 0.35, NIGHT, 0, 0.45),
}
EMBER = {'boss'}  # where the glowing red and orange is kept as painted (eyes, cracks)


def grade(im, strength, keep, stops, dim, shadows, ember=False):
    x = np.asarray(im, dtype=np.float64)
    lum = (0.2126 * x[..., 0] + 0.7152 * x[..., 1] + 0.0722 * x[..., 2]) / 255.0
    lum = np.clip((lum - 0.02) / 0.96, 0, 1) ** 0.95
    xs = [s_[0] for s_ in stops]
    night = np.stack([np.interp(lum, xs, [s_[1][c] for s_ in stops]) for c in range(3)], axis=-1)
    w = np.full(lum.shape, strength)
    if shadows is not None:  # only the dark parts move; the lit middle of the picture keeps its colour
        w = w * np.clip((shadows - lum) / 0.25 + 0.5, 0, 1)
    y = (1 - w[..., None]) * x + w[..., None] * (night + keep * (x - lum[..., None] * 255))
    if dim:
        y = y * (1 - dim * np.clip((lum - 0.6) / 0.4, 0, 1))[..., None]
    if ember:
        hi, lo = x.max(-1), x.min(-1)
        sat = (hi - lo) / np.maximum(hi, 1)
        e = np.clip((sat - 0.55) / 0.25, 0, 1) * np.clip((hi - 120) / 80, 0, 1) * (x[..., 0] >= x[..., 1]) * (x[..., 1] >= x[..., 2] * 0.6)
        y = (1 - e[..., None]) * y + e[..., None] * x
    return Image.fromarray(np.clip(y + 0.5, 0, 255).astype(np.uint8))

here = os.path.dirname(os.path.abspath(__file__))
src = os.path.join(here, 'src')
out = os.path.join(here, '..', 'assets')
os.makedirs(out, exist_ok=True)

SCENES = ['run', 'strength', 'meditate', 'read', 'water', 'wake', 'shower', 'sleep', 'phone', 'desk', 'meal']
# One painting per habit (t-<habit>) and eight more a player can pick for a task of their own (t-x-<name>), all 16:9.
# Their prompts and jobs are in art/task-prompts.md.
TASKS = sorted(f[:-4] for f in os.listdir(src) if f.startswith('t-') and f.endswith('.jpg'))
SCENES += TASKS
SIZES = {'hero': (1008, 1792), 'boss': (960, 1280)}
SIZES.update({'card-' + s + n: (800, 1120) for s in ('dis', 'foc', 'str', 'con', 'wis') for n in ('', '-2')})
SIZES['keepsake'] = (800, 1120)   # the keepsake card of a finished arc, 5:7

total = 0
for name in SCENES + list(SIZES):
    im = Image.open(os.path.join(src, name + '.jpg')).convert('RGB')
    size = SIZES.get(name, (1280, 720))
    im = im.resize(size, Image.LANCZOS)
    if name in GRADE:
        im = grade(im, *GRADE[name], ember=name in EMBER)
    to = os.path.join(out, name + '.webp')
    im.save(to, 'WEBP', quality=82, method=6)
    total += os.path.getsize(to)
    print('%-12s %4dx%-4d %6d bytes' % (name, size[0], size[1], os.path.getsize(to)))
print('total', total)
