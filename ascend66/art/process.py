# Turns the pictures in art/src into the files the app shows (assets/*.webp). Run: python3 ascend66/art/process.py
#
# Every picture in art/src is original art made for this app. The habit scenes are 16:9, the welcome picture
# is 9:16, the boss is 3:4, and the ten card pictures (two per stat) and the keepsake are 5:7, the shape of a card. The app
# crops them with CSS, so each one is stored once.
import os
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

total = 0
for name in SCENES + list(SIZES):
    im = Image.open(os.path.join(src, name + '.jpg')).convert('RGB')
    size = SIZES.get(name, (1280, 720))
    im = im.resize(size, Image.LANCZOS)
    to = os.path.join(out, name + '.webp')
    im.save(to, 'WEBP', quality=82, method=6)
    total += os.path.getsize(to)
    print('%-12s %4dx%-4d %6d bytes' % (name, size[0], size[1], os.path.getsize(to)))
print('total', total)
