#!/usr/bin/env python3
# Parked cars and rooftop units, cut from sheets painted on magenta.
#   python3 tools/cars/pack.py
# design/art/cars/cars.webp        -> www/img/obj/{car,taxi}-views.webp, 768 x 512: to the right, toward us, away from us;
#                                     below each, in white, the paint that takes the car's own color (the taxi's is black)
# design/art/buildings/rooftop.webp -> www/img/bld/up_{fan,garden,solar,tank}.webp, 192 px, standing on the bottom edge
# design/art/buildings/giants.webp -> www/img/bld/big_{anemone,anemone2,mesa,arch}.webp, 384 px: what stands in place of buildings
# In every picture the longer side is 31/32 of its cell (render3d.js OBJ_FULL).
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter

root = Path(__file__).resolve().parents[2]

def cells(path, cols, rows, mark=True):
    im = Image.open(path).convert('RGB'); W, H = im.size; r, g, b = im.split()
    pink = ImageChops.subtract(Image.blend(r, b, .5), g)  # background about 177, red lamps about 60
    a = pink.point(lambda v: 0 if v > 90 else 255).filter(ImageFilter.MedianFilter(3)).filter(ImageFilter.MinFilter(3))
    band = ImageChops.subtract(a, a.filter(ImageFilter.MinFilter(5)))  # every figure has a dark outline: paint the rim with it, no pink left
    im.paste((70, 58, 50), (0, 0), band); im.putalpha(a); got = []
    for j in range(rows):
        for i in range(cols):
            c = im.crop((W * i // cols, H * j // rows, W * (i + 1) // cols, H * (j + 1) // rows))
            if i == cols - 1 and j == rows - 1: ImageDraw.Draw(c).rectangle((c.width * .72, c.height * .80 if rows == 2 and cols == 3 else c.height * .86, c.width, c.height), fill=(0, 0, 0, 0)) if mark else None  # the tool's mark
            got.append(c.crop(c.getchannel('A').getbbox()))
    return got

def body(im):  # near-white, not bluish: the paint. Glass and bumpers are cooler, tires and lines darker
    m = Image.new('L', im.size); m.putdata([255 if a and min(r, g, b) > 120 and r - b >= 4 else 0 for r, g, b, a in im.getdata()])
    return m.filter(ImageFilter.MedianFilter(5))

six = cells(root / 'design/art/cars/cars.webp', 3, 2)
KEEP = [[(.925, .30, .985, .44), (.90, .58, .96, .74), (.15, .77, .28, .96), (.70, .77, .83, .96)], [(.07, .71, .24, .84), (.76, .71, .94, .84)], []]  # headlights and hubcaps stay as painted
BUMPER = [[(0, .46, .05, .86), (.955, .44, 1, .86), (0, .78, .09, .9), (.88, .78, 1, .9)], [(0, .845, 1, 1), (.25, .80, .76, .9)], [(0, .86, 1, 1)]]
for n, views in (('car', six[:3]), ('taxi', six[3:])):
    k = 248 / max(max(v.size) for v in views); sheet = Image.new('RGBA', (768, 512))
    for i, v in enumerate(views):
        size = (round(v.width * k), round(v.height * k)); at = (i * 256 + (256 - size[0]) // 2, 256 - size[1])
        small = v.resize(size, Image.LANCZOS); sheet.paste(small, at, small)
        m = body(v) if n == 'car' else Image.new('L', v.size)
        for x0, y0, x1, y1 in KEEP[i]: ImageDraw.Draw(m).ellipse((x0 * v.width, y0 * v.height, x1 * v.width, y1 * v.height), fill=0)
        for x0, y0, x1, y1 in BUMPER[i]: ImageDraw.Draw(m).rectangle((x0 * v.width, y0 * v.height, x1 * v.width, y1 * v.height), fill=0)
        sheet.paste(Image.merge('RGBA', (m, m, m, Image.new('L', v.size, 255))).resize(size, Image.LANCZOS), (at[0], at[1] + 256))
    sheet.save(root / f'www/img/obj/{n}-views.webp', quality=88, method=6, exact=True)
for n, v in zip(('fan', 'garden', 'solar', 'tank'), cells(root / 'design/art/buildings/rooftop.webp', 2, 2)):
    k = 186 / max(v.size); s = v.resize((round(v.width * k), round(v.height * k)), Image.LANCZOS)
    sq = Image.new('RGBA', (192, 192)); sq.paste(s, ((192 - s.width) // 2, 192 - s.height)); sq.save(root / f'www/img/bld/up_{n}.webp', quality=86, method=6)
for n, v in zip(('anemone', 'anemone2', 'mesa', 'arch'), cells(root / 'design/art/buildings/giants.webp', 2, 2, False)):
    k = 372 / max(v.size); s = v.resize((round(v.width * k), round(v.height * k)), Image.LANCZOS)
    sq = Image.new('RGBA', (384, 384)); sq.paste(s, ((384 - s.width) // 2, 384 - s.height)); sq.save(root / f'www/img/bld/big_{n}.webp', quality=86, method=6)
