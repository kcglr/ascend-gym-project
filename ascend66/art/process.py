# Turns the pictures in art/src into the files the app shows (assets/*.webp). Run: python3 ascend66/art/process.py
#
# Every picture in art/src is original art made for this app. The habit scenes and the task paintings are 16:9, the welcome
# picture is 9:16, the ten bosses are 3:4, and the fifty card paintings (one for each line) and the keepsake are 5:7, the
# shape of a card. The app crops them with CSS, so each one is stored once; the bosses and the cards get a small copy too.
import os, json, subprocess
import numpy as np
from PIL import Image

here = os.path.dirname(os.path.abspath(__file__))
src = os.path.join(here, 'src')
out = os.path.join(here, '..', 'assets')
os.makedirs(out, exist_ok=True)

# What the app itself knows (src/data.js): its bosses and how many cards there are.
DATA = json.loads(subprocess.check_output(['node', '-e',
    "const D = require(process.argv[1]); console.log(JSON.stringify({ bosses: D.BOSSES.map(b => b.art), cards: D.QUOTES.length }))",
    os.path.join(here, '..', 'src', 'data.js')]))

SCENES = ['run', 'strength', 'meditate', 'read', 'water', 'wake', 'shower', 'sleep', 'phone', 'desk', 'meal']
# One painting per habit (t-<habit>) and eight more a player can pick for a task of their own (t-x-<name>), all 16:9.
# Their prompts and jobs are in art/task-prompts.md.
TASKS = sorted(f[:-4] for f in os.listdir(src) if f.startswith('t-') and f.endswith('.jpg'))
SCENES += TASKS
BOSSES = DATA['bosses']                                           # boss-king ... boss-self, art/boss-prompts.md
CARDS = ['q-%02d' % (n + 1) for n in range(DATA['cards'])]        # q-01 is the painting of card No. 01, art/card-prompts.md
SIZES = {'hero': (1008, 1792), 'keepsake': (800, 1120)}           # the keepsake card of a finished arc is 5:7 too
SIZES.update({b: (960, 1280) for b in BOSSES})
SIZES.update({c: (800, 1120) for c in CARDS})

# Colour-free (kadir, 2 Dec 2026: "make images color free so that they would fit to most of the color themes"): the scenes,
# the task paintings and the welcome picture are kept as light alone, in grey. The app lays its theme's own light over them
# (--tint in src/css/00-base.css), so a change of colours never needs the paintings made again. The cards and the keepsake
# are collected for their colours and keep them, and so do the bosses: they are smoke and ash with ember eyes, and under a
# tint the embers go out. The originals in art/src keep their colour.
def mono(im):
    a = np.asarray(im, dtype=np.float32) / 255
    y = a @ np.array([.2126, .7152, .0722], dtype=np.float32)    # the light of each point, as the eye weighs red, green and blue
    y = np.clip((y - .02) / .96, 0, 1) ** .94                    # a touch of lift, so the grey is not flat
    return Image.fromarray((y * 255 + .5).astype(np.uint8)).convert('RGB')
MONO = set(SCENES) | {'hero'}

total = 0
for name in SCENES + list(SIZES):
    im = Image.open(os.path.join(src, name + '.jpg')).convert('RGB')
    size = SIZES.get(name, (1280, 720))
    im = im.resize(size, Image.LANCZOS)
    if name in MONO: im = mono(im)
    to = os.path.join(out, name + '.webp')
    im.save(to, 'WEBP', quality=82, method=6)
    total += os.path.getsize(to)
    print('%-14s %4dx%-4d %6d bytes' % (name, size[0], size[1], os.path.getsize(to)))
    if name in BOSSES or name in CARDS:      # a small copy for the Today tile and the list of bosses, and for the Collection, so they never open the large painting
        to = os.path.join(out, name + '-s.webp')
        im.resize((180, 240) if name in BOSSES else (360, 504), Image.LANCZOS).save(to, 'WEBP', quality=80, method=6)
        total += os.path.getsize(to)
print('total', total)
