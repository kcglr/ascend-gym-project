# Packs the owner's six league badges into the atlas the app reads (art/src/lg.jpg colour, lg-a.jpg mask), three by two squares.
# python3 league-badges.py <folder of the six PNGs> RankSystem <out folder> '<{"Bronze": "#7fcfff", ...} the glow of each>'
# The six sources (RankSystemBronze.png ... RankSystemAscendant.png, 1024 square, see-through) keep the file names they were
# drawn under, lowest league first: Bronze = Rookie, Silver = Adept, Gold = Veteran, Platinum = Elite, Diamond = Master,
# Ascendant = Legend. They are kept with the project's own files, not in this repository (art/badges.md).
# Every badge keeps one shared scale with its hexagon's centre on the square's centre, so the hexagons match in size and the frames
# around them grow up the ladder. The letter inside each hexagon is covered by a plain dark glass plate; the app draws the division
# (III, II, I) there. Ascendant has no divisions and gets a four-pointed star.
import sys, json, math, numpy as np
from PIL import Image, ImageDraw, ImageFilter
SRC, PREFIX, OUT = sys.argv[1], sys.argv[2], sys.argv[3]          # folder, file prefix (RankSystem), out folder
L = ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Ascendant']
GLOW = json.loads(sys.argv[4])                                     # {league: '#rrggbb'}
CELL = 420
def hexgeo(a):
    rgb = a[..., :3]; mx = rgb.max(-1); mn = rgb.min(-1); H, W = mx.shape
    yy, xx = np.mgrid[0:H, 0:W]
    ys, xs = np.nonzero((mx > 200) & ((mx - mn) < 70) & (abs(yy - H / 2) < H * .2) & (abs(xx - W / 2) < W * .2))
    cy, cx = ys.mean(), xs.mean(); row = mx[int(cy)]
    def scan(d):
        x = int(cx) + d * int(W * .15)
        while 0 < x < W - 1 and row[x] < 110: x += d
        return x
    r, l = scan(1), scan(-1); col = mx[:, int((l + r) / 2)]
    def vscan(d):
        y = int(cy) + d * int(H * .2)
        while 0 < y < H - 1 and col[y] < 110: y += d
        return y
    return (l + r) / 2, (vscan(-1) + vscan(1)) / 2, (r - l) / 2
imgs, geo = {}, {}
for n in L:
    im = Image.open(f'{SRC}/{PREFIX}{n}.png').convert('RGBA'); a = np.asarray(im).astype(np.float32)
    hx, hy, hw = hexgeo(a); geo[n] = dict(hx=hx, hy=hy, hw=hw); imgs[n] = im
    al = a[..., 3] > 6; ys, xs = np.nonzero(al)
    geo[n]['ext'] = float(max(hx - xs.min(), xs.max() - hx, hy - ys.min(), ys.max() - hy))
hwm = float(np.median([geo[n]['hw'] for n in L]))
s = (CELL / 2 * .98) / max(geo[n]['ext'] for n in L)
atlas = Image.new('RGB', (3 * CELL, 2 * CELL)); amask = Image.new('L', (3 * CELL, 2 * CELL))
for k, n in enumerate(L):
    g = geo[n]; im = imgs[n].copy(); d = ImageDraw.Draw(im)
    R = (g['hw'] - 18) / math.cos(math.pi / 6)
    pts = [(g['hx'] + R * math.cos(math.pi / 2 + i * math.pi / 3), g['hy'] - R * math.sin(math.pi / 2 + i * math.pi / 3)) for i in range(6)]
    d.polygon(pts, fill=(7, 8, 13, 255))
    c = tuple(int(GLOW[n][i:i + 2], 16) for i in (1, 3, 5))
    tint = Image.new('L', im.size, 0); ImageDraw.Draw(tint).ellipse([g['hx'] - R * .8, g['hy'] - R * .8, g['hx'] + R * .8, g['hy'] + R * .8], fill=40)
    tint = tint.filter(ImageFilter.GaussianBlur(R * .35)); pm = Image.new('L', im.size, 0); ImageDraw.Draw(pm).polygon(pts, fill=255)
    tint = Image.fromarray((np.asarray(tint, np.float32) * np.asarray(pm, np.float32) / 255).astype(np.uint8))
    im = Image.composite(Image.new('RGBA', im.size, c + (255,)), im, tint)
    if n == 'Ascendant':
        cx, cy, r, w = g['hx'], g['hy'], R * .62, R * .17
        star = [(cx, cy - r), (cx + w, cy - w), (cx + r, cy), (cx + w, cy + w), (cx, cy + r), (cx - w, cy + w), (cx - r, cy), (cx - w, cy - w)]
        glow = Image.new('L', im.size, 0); ImageDraw.Draw(glow).polygon(star, fill=255); glow = glow.filter(ImageFilter.GaussianBlur(20))
        im = Image.composite(Image.new('RGBA', im.size, c + (255,)), im, glow.point(lambda v: min(255, int(v * 1.4))))
        ImageDraw.Draw(im).polygon(star, fill=(255, 255, 255, 255), outline=c + (255,), width=6)
    size = int(round(1024 * s)); sm = im.resize((size, size), Image.LANCZOS)
    ox, oy = int(round(CELL / 2 - g['hx'] * s)), int(round(CELL / 2 - g['hy'] * s))
    cell = Image.new('RGBA', (CELL, CELL)); cell.alpha_composite(sm, (ox, oy)) if ox >= 0 and oy >= 0 else cell.paste(sm, (ox, oy), sm)
    arr = np.asarray(cell).copy(); rgb = arr[..., :3].copy(); rgb[arr[..., 3] == 0] = 0
    bx, by = (k % 3) * CELL, (k // 3) * CELL
    atlas.paste(Image.fromarray(rgb), (bx, by)); amask.paste(Image.fromarray(arr[..., 3]), (bx, by))
atlas.save(f'{OUT}/lg.jpg', quality=92); amask.save(f'{OUT}/lg-a.jpg', quality=95)
info = dict(cell=CELL, scale=s, plate=(hwm - 18) * s / CELL, geo=geo)
json.dump(info, open(f'{OUT}/lg-geo.json', 'w'), indent=1)
print('scale %.3f  plate half-width %.3f of the square' % (s, info['plate']))
