# Turns the pictures in art/src into the files the app shows (assets/*.webp). Run: python3 ascend66/art/process.py
#
# Every picture in art/src is original art made for this app. The habit scenes and the task paintings are 16:9, the welcome
# picture is 9:16, the ten bosses are 3:4 (and 5:4 when widened for the open iPhone Duo), and the fifty card paintings (one
# for each line) and the keepsake are 5:7, the shape of a card. The app crops them with CSS, so each one is stored once; the
# bosses and the cards get a small copy too.
# The fifty achievement icons are cut out of sheets of nine (the last part of this file).
import os, sys, json, subprocess
import numpy as np
from PIL import Image

here = os.path.dirname(os.path.abspath(__file__))
src = os.path.join(here, 'src')
out = os.path.join(here, '..', 'assets')
os.makedirs(out, exist_ok=True)

# What the app itself knows (src/data.js): its bosses, how many cards there are, and its achievements.
DATA = json.loads(subprocess.check_output(['node', '-e',
    "const D = require(process.argv[1]); console.log(JSON.stringify({ bosses: D.BOSSES.map(b => b.art), cards: D.QUOTES.length, ach: D.ACH.map(a => a.id) }))",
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
SIZES.update({b + '-w': (1600, 1280) for b in BOSSES})          # each boss widened for the open iPhone Duo (A-109), art/boss-prompts.md
SIZES.update({c: (800, 1120) for c in CARDS})
SIZES['card-back'] = (800, 1120)          # the back every card shares (art/card-prompts.md), with a small copy for the locked cards of the Collection
# The level-up card's ten paintings, 3:4, in colour. Their prompts and jobs are in art/level-prompts.md.
SIZES.update({'lv-' + k: (750, 1000) for k in ('roof', 'stairs', 'hill', 'bag', 'rain', 'track', 'bar', 'bridge', 'path', 'edge')})

# Colour-free (kadir, 2 Dec 2026: "make images color free so that they would fit to most of the color themes"): the scenes,
# the task paintings and the welcome picture are kept as light alone, in grey. Since the Ink look (his pick of 10 Dec 2026,
# A-126) the app prints them: the grey is stored on a print curve (the darks lifted, the middle opened, so a painting sits on
# paper as a drawing and not as a dark window) and the app lays a dot screen over it (--tone-pic in src/css/00-base.css). The
# curve is here and not a filter in the app, so a painting in a list that scrolls costs no more than a picture. The cards and
# the keepsake are collected for their colours and keep them, and so do the bosses and the level-up paintings. The originals
# in art/src keep their colour.
def mono(im):
    a = np.asarray(im, dtype=np.float32) / 255
    y = a @ np.array([.2126, .7152, .0722], dtype=np.float32)    # the light of each point, as the eye weighs red, green and blue
    y = np.clip((y - .02) / .96, 0, 1) ** .94                    # a touch of lift, so the grey is not flat
    y = np.clip(.5 + (y ** .5 - .5) * 1.35, 0, 1)                # the print curve: darks lifted, then the middle opened
    y = .05 + .95 * y                                            # the deepest dark is ink on paper, not black
    return Image.fromarray((y * 255 + .5).astype(np.uint8)).convert('RGB')
MONO = set(SCENES) | {'hero'}

# python3 ascend66/art/process.py mono   makes the grey paintings again and leaves every other file as it is.
ONLY_MONO = sys.argv[1:] == ['mono']
total = 0
for name in SCENES + list(SIZES):
    if ONLY_MONO and name not in MONO: continue
    im = Image.open(os.path.join(src, name + '.jpg')).convert('RGB')
    size = SIZES.get(name, (1280, 720))
    im = im.resize(size, Image.LANCZOS)
    if name in MONO: im = mono(im)
    to = os.path.join(out, name + '.webp')
    im.save(to, 'WEBP', quality=82, method=6)
    total += os.path.getsize(to)
    print('%-14s %4dx%-4d %6d bytes' % (name, size[0], size[1], os.path.getsize(to)))
    if name in BOSSES or name in CARDS or name == 'card-back':      # a small copy for the Today tile and the list of bosses, and for the Collection, so they never open the large painting
        to = os.path.join(out, name + '-s.webp')
        im.resize((180, 240) if name in BOSSES else (360, 504), Image.LANCZOS).save(to, 'WEBP', quality=80, method=6)
        total += os.path.getsize(to)
print('paintings', total)
if ONLY_MONO: sys.exit(0)

# ---------- the achievement icons ----------
# Each achievement has an icon of its own: one bold game item over a ring of light in its family's colour, plainer or richer
# by its rank, drawn twelve to a sheet on a see-through background (art/emblem-prompts.md). They are kept here at the size the
# app stores, five by five in two atlases: the colour in art/src/hu-<n>.jpg and the see-through mask in art/src/hu-<n>-a.jpg
# (white is solid), in the order of ICONS. Each icon is already cut out, scaled by its rank and centred in its square, so this
# part only joins colour and mask.
ICONS = [
    ['first', 't10', 't25', 't50', 't100', 't200', 't300', 't400', 's3', 's7', 's14', 's21', 's33', 's50', 's66',
     'p1', 'p3', 'p7', 'p14', 'p30', 'd7', 'd14', 'd33', 'd50', 'd66'],
    ['l5', 'l10', 'l20', 'l30', 'hwake', 'hwater', 'hrun', 'hpush', 'hmed', 'hread', 'hscreen', 'hcold', 'hsleep',
     'j1', 'j7', 'j30', 'm7', 'f1', 'f10', 'c1', 'w1', 'b1', 'k1', 'kb', 'q5'],
]
IC_SIZE = 320                    # the stored square, and the size of one cell of an atlas

listed = [i for ids in ICONS for i in ids]
assert sorted(listed) == sorted(DATA['ach']), 'the atlases must hold every achievement of src/data.js once: %s' % sorted(set(listed) ^ set(DATA['ach']))
icons = 0
for n, ids in enumerate(ICONS, 1):
    col = Image.open(os.path.join(src, 'hu-%d.jpg' % n)).convert('RGB')
    mask = Image.open(os.path.join(src, 'hu-%d-a.jpg' % n)).convert('L')
    assert col.size == mask.size == (5 * IC_SIZE, 5 * IC_SIZE), 'hu-%d is not five by five squares of %d' % (n, IC_SIZE)
    for k, aid in enumerate(ids):
        box = ((k % 5) * IC_SIZE, (k // 5) * IC_SIZE, (k % 5 + 1) * IC_SIZE, (k // 5 + 1) * IC_SIZE)
        m = np.asarray(mask.crop(box), dtype=np.float32)
        m = np.clip((m - 6) * 255 / 243, 0, 255).astype(np.uint8)        # the mask's black is not quite black after JPEG
        rgba = col.crop(box).convert('RGBA'); rgba.putalpha(Image.fromarray(m))
        to = os.path.join(out, 'a-' + aid + '.webp')
        rgba.save(to, 'WEBP', quality=80, alpha_quality=70, method=6)
        icons += os.path.getsize(to)
print('icons', icons)

# ---------- the league badges ----------
# One badge for each league (art/badges.md), drawn by the owner, packed by art/league-badges.py: three by two squares of LG_SIZE,
# the colour in art/src/lg.jpg and the mask in art/src/lg-a.jpg, lowest league first. The division is written by the app.
CRESTS = ['rookie', 'adept', 'veteran', 'elite', 'master', 'legend']
LG_SIZE = 420
col = Image.open(os.path.join(src, 'lg.jpg')).convert('RGB')
mask = Image.open(os.path.join(src, 'lg-a.jpg')).convert('L')
assert col.size == mask.size == (3 * LG_SIZE, 2 * LG_SIZE), 'lg is not three by two squares of %d' % LG_SIZE
crests = 0
for k, name in enumerate(CRESTS):
    box = ((k % 3) * LG_SIZE, (k // 3) * LG_SIZE, (k % 3 + 1) * LG_SIZE, (k // 3 + 1) * LG_SIZE)
    m = np.asarray(mask.crop(box), dtype=np.float32)
    m = np.clip((m - 6) * 255 / 243, 0, 255).astype(np.uint8)
    rgba = col.crop(box).convert('RGBA'); rgba.putalpha(Image.fromarray(m))
    to = os.path.join(out, 'lg-' + name + '.webp')
    rgba.save(to, 'WEBP', quality=82, alpha_quality=75, method=6)
    crests += os.path.getsize(to)
print('crests', crests)
icons += crests
print('total', total + icons)
