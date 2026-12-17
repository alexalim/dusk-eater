#!/usr/bin/env python3
# Painted building walls and roofs: design/art/buildings/{walls,roofs,windows}.webp -> www/img/bld/*.webp (512 px, seamless).
#   python3 tools/buildings/pack.py
# The swatches are near white: the game multiplies each building's own color in. A wall picture holds 4 x 4 window cells
# (render3d.js WIN_W x WIN_H, 14 x 12 units each); its lit_<kind> twin has the same panes glowing for the night, so the
# two are always made together here. Alpha marks what keeps its own color: 255 the wall (tinted), 128 a window or a beam.
import random
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageStat

root = Path(__file__).resolve().parents[2]; src = root / 'design/art/buildings'; out = root / 'www/img/bld'; out.mkdir(parents=True, exist_ok=True)
N, CELL = 512, 128

def swatches(name, cols, rows):  # the squares of a sheet, found as the bright boxes on navy
    im = Image.open(src / f'{name}.webp').convert('RGB'); W, H = im.size; got = []
    mask = im.convert('L').point(lambda v: 255 if v > 110 else 0).filter(ImageFilter.MedianFilter(9))
    for r in range(rows):
        for c in range(cols):
            cell = (W * c // cols, H * r // rows, W * (c + 1) // cols, H * (r + 1) // rows)
            x0, y0, x1, y1 = mask.crop((cell[0], cell[1], cell[2] - W // 60, cell[3])).getbbox()
            side = min(x1 - x0, y1 - y0); got.append(im.crop((cell[0] + x0 + 4, cell[1] + y0 + 4, cell[0] + x0 + side - 4, cell[1] + y0 + side - 4)))
    return got

def wrap_x(im, fade):  # cut where the right edge looks most like the left one, then fade the rest over the seam
    W, H = im.size; S = 14; best = None
    for x0 in range(0, W // 6, 3):
        a = im.crop((x0, 0, x0 + S, H))
        for w in range(W * 6 // 10, W - x0 - max(S, fade), 3):
            d = sum(ImageStat.Stat(ImageChops.difference(a, im.crop((x0 + w, 0, x0 + w + S, H)))).mean) - w / W * 4
            if best is None or d < best[0]: best = (d, x0, w)
    _, x0, w = best
    res = im.crop((x0, 0, x0 + w, H)); tail = im.crop((x0 + w, 0, x0 + w + fade, H))
    ramp = Image.new('L', (fade, 1)); ramp.putdata([255 - round(255 * (i + .5) / fade) for i in range(fade)])
    res.paste(tail, (0, 0), ramp.resize((fade, H)))
    return res

def tile(im, fade=10, bright=250):
    im = im.resize((480, 480), Image.LANCZOS)
    im = wrap_x(wrap_x(im, fade).transpose(Image.ROTATE_90), fade).transpose(Image.ROTATE_270)
    g = im.convert('L'); im = Image.blend(im, Image.merge('RGB', (g, g, g)), .6)  # the building's color should win, not the cream
    top = sorted(g.resize((64, 64)).getdata())[int(4096 * .9)]
    return im.point(lambda v: min(255, round(v * bright / top))).resize((N, N), Image.LANCZOS)

def windows():  # each window cut out, with the mask of its panes
    im = Image.open(src / 'windows.webp').convert('RGB'); k = im.width / 2352
    boxes = [((235, 187, 654, 699), (314, 240, 577, 628)), ((932, 194, 1420, 690), (1003, 248, 1350, 632)), ((1607, 232, 2187, 654), (1667, 378, 2128, 630)),
             ((278, 869, 611, 1410), (320, 912, 572, 1368)), ((951, 885, 1401, 1395), (1003, 937, 1350, 1342)), ((1642, 915, 2152, 1344), (1790, 982, 2005, 1274))]
    res = []
    for (x0, y0, x1, y1), g in boxes:
        box = [round(v * k) for v in (x0 - 6, y0 - 6, x1 + 6, y1 + 6)]; p = im.crop(box)
        f = p.copy(); ImageDraw.floodfill(f, (0, 0), (255, 0, 255), thresh=70)
        a = Image.new('L', p.size); a.putdata([0 if q == (255, 0, 255) else 255 for q in f.getdata()]); a = a.filter(ImageFilter.MinFilter(3))
        pane = Image.new('L', p.size); ImageDraw.Draw(pane).rectangle([round(v * k) - o for v, o in zip(g, (box[0], box[1], box[0], box[1]))], fill=255)
        glass = Image.new('L', p.size); glass.putdata([255 if .3 * r + .59 * gg + .11 * b > 165 and (b > r or r > 225) else 0 for r, gg, b in p.getdata()])
        res.append((p, a, ImageChops.multiply(pane, glass)))
    return res

W1, W2, W3, W4, W5, W6 = windows()
plaster, brick, planks, metal, concrete, adobe = swatches('walls', 3, 2)
flat, shingles, giwa, snow = swatches('roofs', 2, 2)
rnd = random.Random(7)

def wall(name, base, put, own=None):  # put(i, j) -> (window, its height in px) or None, for the cell in column i, row j from the top
    day = base.copy(); keep = own or Image.new('L', (N, N), 0); lit = Image.new('RGB', (N, N), (18, 18, 18))
    for j in range(4):
        for i in range(4):
            w = put(i, j); on = rnd.random() < .55
            if not w: continue
            (p, a, g), h = w; size = (round(p.width / p.height * h * (12 / 14)), h)  # a cell is 14 x 12 units in 128 x 128 px
            at = (i * CELL + (CELL - size[0]) // 2, j * CELL + (CELL - h) // 2)
            day.paste(p.resize(size, Image.LANCZOS), at, a.resize(size, Image.LANCZOS))
            keep.paste(255, at, a.resize(size, Image.LANCZOS))
            lit.paste((255, 255, 255) if on else (38, 38, 38), at, g.resize(size, Image.LANCZOS))
    day.putalpha(keep.point(lambda v: 255 - v // 2)); day.save(out / f'{name}.webp', quality=82, method=6, exact=True); lit.convert('L').convert('RGB').save(out / f'lit_{name}.webp', quality=70, method=6)

smooth = tile(plaster, 60)
def beams(base):  # a hanok's posts and lintels
    im = base.copy(); d = ImageDraw.Draw(im)
    for k in range(4):
        for a, b, c in ((0, 13, '#7d5a3a'), (13, 16, '#553a22')): d.rectangle((0, k * CELL + a, N, k * CELL + b - 1), fill=c)
        for a, b, c in ((0, 14, '#86623f'), (14, 17, '#5b4027')): d.rectangle((k * CELL + a, 0, k * CELL + b - 1, N), fill=c)
    own = ImageChops.difference(im, base).convert('L').point(lambda v: 255 if v > 24 else 0)
    return Image.blend(im, ImageChops.multiply(im, tile(planks, 10)), .6), own
wall('windows', smooth, lambda i, j: (W1, 88))
wall('brick', tile(brick), lambda i, j: (W1, 88) if i % 2 == 0 else None)
two = tile(planks).resize((N // 2, N)); boards = Image.new('RGB', (N, N)); boards.paste(two, (0, 0)); boards.paste(two, (N // 2, 0))
wall('planks', boards, lambda i, j: (W2, 88) if i % 2 == 0 else None)
wall('pastel', smooth, lambda i, j: (W2, 88) if (i + j) % 2 == 0 else None)
wall('shop', smooth, lambda i, j: (W3, 96) if j == 3 else (W2, 84) if i % 2 == 0 else None)  # shop fronts on the ground floor
wall('glass', smooth.point(lambda v: round(v * .97)), lambda i, j: (W4, 124))
wall('concrete', tile(concrete), lambda i, j: (W4, 92) if i % 2 == 0 else None)
wall('adobe', tile(adobe, 60), lambda i, j: (W6, 88) if (i * 7 + j * 3) % 3 == 0 else None)
timber, own = beams(smooth); wall('hanok', timber, lambda i, j: (W5, 92), own)
wall('corrugated', tile(metal), lambda i, j: None)
(out / 'lit_corrugated.webp').unlink()
# The space station: white hull panels with the rocket's round porthole and a blue band (tester, 2026-12-17: the station looked like office blocks)
ro = Image.open(root / 'design/art/objects/rocket.webp').convert('RGB'); cx, cy, R = 232, 173, 47  # its porthole, rim included
hole = ro.crop((cx - R, cy - R, cx + R, cy + R)).point(lambda v: min(255, round(v * 1.3 + 12))); disc = Image.new('L', hole.size); ImageDraw.Draw(disc).ellipse((1, 1, 2 * R - 2, 2 * R - 2), fill=255)
pane = Image.new('L', hole.size); ImageDraw.Draw(pane).ellipse((R - 30, R - 30, R + 30, R + 30), fill=255)
hull = tile(concrete); side = hull.copy(); band = Image.new('L', (N, N)); d = ImageDraw.Draw(band); d.rectangle((0, 2 * CELL + 46, N, 2 * CELL + 82), fill=255)
side.paste(ImageChops.multiply(Image.new('RGB', (N, N), (122, 146, 208)), hull), (0, 0), band)
wall('module', side, lambda i, j: ((hole, disc, pane), 108) if j != 2 and (i + (j == 3)) % 2 == 0 else None, band)
deck = Image.blend(Image.new('RGB', (N, N), (244, 245, 248)), hull, .6); deck.save(out / 'deck.webp', quality=82, method=6)
# Roof lines are kept pale (45%): at full strength they crawled 3-5 times more than the old drawn roofs on a small, moving
# roof (measured 2026-12-17; testers had reported flickering roofs before, build 69).
pale = lambda im: Image.blend(Image.new('RGB', im.size, (236, 235, 233)), im, .45)
for name, im in (('shingles', pale(tile(shingles))), ('tiles', pale(tile(giwa))), ('snowroof', tile(snow, 60, 254))): im.save(out / f'{name}.webp', quality=82, method=6)
def rooftop(base, name):
    base = base.copy(); base.paste((90, 84, 80), (0, 0), rim.filter(ImageFilter.GaussianBlur(5))); base.save(out / f'{name}.webp', quality=82, method=6)  # a worn edge, once round the roof
rim = Image.new('L', (N, N), 0); ImageDraw.Draw(rim).rectangle((0, 0, N - 1, N - 1), outline=110, width=18)
rooftop(tile(flat, 60), 'roof'); rooftop(hull, 'hull')
for f in sorted(out.glob('*.webp')): print(f.name, f.stat().st_size // 1024, 'KB')
