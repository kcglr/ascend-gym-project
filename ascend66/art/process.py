# Turns the pictures in art/src into the files the app shows (assets/*.webp). Run: python3 ascend66/art/process.py
#
# Every picture in art/src is original art made for this app. The habit scenes and the task paintings are 16:9, the welcome
# picture is 9:16, the ten bosses are 3:4, and the fifty card paintings (one for each line) and the keepsake are 5:7, the
# shape of a card. The app crops them with CSS, so each one is stored once; the bosses and the cards get a small copy too.
# The fifty achievement icons are cut out of sheets of nine (the last part of this file).
import os, json, subprocess
import numpy as np
from PIL import Image, ImageFilter, ImageDraw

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
SIZES.update({c: (800, 1120) for c in CARDS})
# The level-up card's ten paintings, 3:4, in colour. Their prompts and jobs are in art/level-prompts.md.
SIZES.update({'lv-' + k: (750, 1000) for k in ('roof', 'stairs', 'hill', 'bag', 'rain', 'track', 'bar', 'bridge', 'path', 'edge')})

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
print('paintings', total)

# ---------- the achievement icons ----------
# Each achievement has a relic of its own, an ancient crafted object in a blazing aura (art/emblem-prompts.md). A sheet
# (art/src/re-<n>.jpg) holds nine of them, three by three on black, in the order listed here; None is a relic that is not
# used (a second take that lost, or the war hammer of re-1, which was painted again as an axe). The rows of a sheet are not
# ruled: a flame may reach over the line into the next cell. So the shapes on the sheet are found first, each one belongs
# to the cell its middle lies in, and a relic is cut out with its own shapes only. It is set in the middle of a square at
# one size, and the black around it becomes transparent: its body and all it encloses stay solid, its aura and sparks fade
# out with their own light.
ICONS = {
    're-1': ['first', 't10', 't25', 't50', 't100', 't200', None, 't400', 's3'],
    're-2': ['s7', 's14', 's21', 's33', 's50', 's66', 'p1', 'p3', 'p7'],
    're-3': ['p14', 'p30', 'd7', 'd14', 'd33', 'd50', 'd66', 'l5', 'l10'],
    're-4': ['l20', 'l30', 'hwake', 'hwater', 'hrun', 'hpush', 'hmed', 'hread', 'hscreen'],
    're-5': ['hcold', 'hsleep', 'j1', 'j7', 'j30', None, 'f1', 'f10', 'c1'],
    're-6': ['w1', 'b1', 'k1', None, None, None, None, None, None],
    're-7': ['t300', None, None, None, 'kb', 'q5', None, 'm7', None],
}
IC_SIZE, IC_FILL = 320, .90      # the stored square, and how much of it the relic's longest side takes

# The shapes of a sheet, each marked with the number of the cell its middle lies in (counted from 1; 0 is the black).
def shapes(v, n=3, step=4, floor=.14):
    h, w = v.shape
    small = v[:h - h % step, :w - w % step].reshape(h // step, step, w // step, step).max(axis=(1, 3)) > floor
    label = np.zeros(small.shape, dtype=np.int32); cells = [0]; big = {}
    for y0, x0 in zip(*np.nonzero(small)):
        if label[y0, x0]: continue
        k = len(cells); label[y0, x0] = k; stack = [(y0, x0)]; ys = xs = count = 0
        while stack:
            y, x = stack.pop(); ys += y; xs += x; count += 1
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    yy, xx = y + dy, x + dx
                    if 0 <= yy < small.shape[0] and 0 <= xx < small.shape[1] and small[yy, xx] and not label[yy, xx]: label[yy, xx] = k; stack.append((yy, xx))
        cell = min(n - 1, int(ys / count * step * n / h)) * n + min(n - 1, int(xs / count * step * n / w)) + 1
        cells.append(cell)
        if count > 300: big[cell] = big.get(cell, 0) + 1
    assert sorted(big) == list(range(1, n * n + 1)) and set(big.values()) == {1}, 'the sheet does not hold one separate relic in each cell: %s' % big
    return np.array(cells)[label], step

def smooth(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def cut(a, v, own):      # the sheet, its light, and where this relic's own shapes are (soft, 0 to 1)
    edge = np.r_[v[:6].ravel(), v[-6:].ravel(), v[:, :6].ravel(), v[:, -6:].ravel()]; bg = float(np.median(edge))     # a sheet's black is not quite black
    ys, xs = np.nonzero((v > .12) & (own > .5)); m = 12
    y0, y1, x0, x1 = max(0, ys.min() - m), min(v.shape[0], ys.max() + m), max(0, xs.min() - m), min(v.shape[1], xs.max() + m)
    o = own[y0:y1, x0:x1]; a = bg + (a[y0:y1, x0:x1] - bg) * o[..., None]; v = bg + (v[y0:y1, x0:x1] - bg) * o; h, w = v.shape
    solid = Image.fromarray(((v > .24) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3))
    pad = Image.new('L', (w + 2, h + 2), 0); pad.paste(solid, (1, 1)); ImageDraw.floodfill(pad, (0, 0), 128)      # the black that reaches the outside
    inside = (np.asarray(pad)[1:-1, 1:-1] != 128).astype(np.uint8) * 255                                            # the body and what it encloses
    inside = np.asarray(Image.fromarray(inside).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.1)), dtype=np.float32) / 255
    alpha = np.maximum(inside, smooth(v, bg + .03, bg + .32))
    col = np.clip((a - bg * (1 - alpha[..., None])) / np.maximum(alpha, .06)[..., None], 0, 1)
    ys, xs = np.nonzero(v > .12)
    side = int(max(xs.max() - xs.min(), ys.max() - ys.min()) / IC_FILL + .5); cx, cy = (xs.min() + xs.max()) // 2, (ys.min() + ys.max()) // 2
    rgba = Image.fromarray((np.dstack([col, alpha]) * 255 + .5).astype(np.uint8), 'RGBA')
    sq = Image.new('RGBA', (side, side), (0, 0, 0, 0)); sq.paste(rgba, (side // 2 - cx, side // 2 - cy))
    return sq.resize((IC_SIZE, IC_SIZE), Image.LANCZOS)

listed = [i for ids in ICONS.values() for i in ids if i]
assert sorted(listed) == sorted(DATA['ach']), 'the sheets must hold every achievement of src/data.js once: %s' % sorted(set(listed) ^ set(DATA['ach']))
icons = 0
for sheet, ids in ICONS.items():
    a = np.asarray(Image.open(os.path.join(src, sheet + '.jpg')).convert('RGB'), dtype=np.float32) / 255; v = a.max(axis=2)
    cell, step = shapes(v)
    for k, aid in enumerate(ids):
        if not aid: continue
        own = Image.fromarray(((cell == k + 1) * 255).astype(np.uint8)).resize((cell.shape[1] * step, cell.shape[0] * step), Image.NEAREST)
        own = np.asarray(own.filter(ImageFilter.MaxFilter(25)).filter(ImageFilter.GaussianBlur(5)), dtype=np.float32) / 255     # the relic and the glow around it
        full = np.zeros_like(v); full[:own.shape[0], :own.shape[1]] = own
        to = os.path.join(out, 'a-' + aid + '.webp')
        cut(a, v, full).save(to, 'WEBP', quality=80, alpha_quality=70, method=6)
        icons += os.path.getsize(to)
        print('%-14s %4dx%-4d %6d bytes' % ('a-' + aid, IC_SIZE, IC_SIZE, os.path.getsize(to)))
print('icons', icons)
print('total', total + icons)
