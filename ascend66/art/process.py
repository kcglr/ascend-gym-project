# Turns the pictures in art/src into the files the app shows (assets/*.webp). Run: python3 ascend66/art/process.py
#
# Every picture in art/src is original art made for this app. The habit scenes are 16:9, the welcome picture
# is 9:16, the boss is 3:4, and the ten card pictures (two per stat) and the keepsake are 5:7, the shape of a card. The app
# crops them with CSS, so each one is stored once.
import os
import numpy as np
from PIL import Image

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
# The level-up card's ten paintings, 3:4, in colour. Their prompts and jobs are in art/level-prompts.md.
SIZES.update({'lv-' + k: (750, 1000) for k in ('roof', 'stairs', 'hill', 'bag', 'rain', 'track', 'bar', 'bridge', 'path', 'edge')})

# Colour-free (kadir, 2 Dec 2026: "make images color free so that they would fit to most of the color themes"): the scenes,
# the task paintings, the welcome picture and the boss are kept as light alone, in grey. The app lays its theme's own light
# over them (--tint in src/css/00-base.css), so a change of colours never needs the paintings made again. The cards and the
# keepsake are collected for their colours and keep them. The originals in art/src keep their colour.
def mono(im):
    a = np.asarray(im, dtype=np.float32) / 255
    y = a @ np.array([.2126, .7152, .0722], dtype=np.float32)    # the light of each point, as the eye weighs red, green and blue
    y = np.clip((y - .02) / .96, 0, 1) ** .94                    # a touch of lift, so the grey is not flat
    return Image.fromarray((y * 255 + .5).astype(np.uint8)).convert('RGB')
MONO = set(SCENES) | {'hero', 'boss'}

total = 0
for name in SCENES + list(SIZES):
    im = Image.open(os.path.join(src, name + '.jpg')).convert('RGB')
    size = SIZES.get(name, (1280, 720))
    im = im.resize(size, Image.LANCZOS)
    if name in MONO: im = mono(im)
    to = os.path.join(out, name + '.webp')
    im.save(to, 'WEBP', quality=82, method=6)
    total += os.path.getsize(to)
    print('%-12s %4dx%-4d %6d bytes' % (name, size[0], size[1], os.path.getsize(to)))
print('total', total)
