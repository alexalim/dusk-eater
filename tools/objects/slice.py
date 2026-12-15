#!/usr/bin/env python3
# Cut one AI sheet (several objects in a grid, row by row) into one picture per kind for tools/objects/pack.py.
#   python3 tools/objects/slice.py <sheet name> <picture.png>      e.g.  slice.py town ~/Downloads/town.png
# The sheet's order and grid come from tools/objects/sheets.json (the same list docs/art-prompts-sheets.md asks for).
# Each figure is found as a blob of opaque pixels and given to the grid cell its centre falls in; pieces in one cell
# (a balloon string, a drop of steam) are merged. The run stops, writing nothing, when a cell is empty or a blob lands
# outside the cells in use, so a sheet that came out in the wrong layout is never half applied.
import json, math, sys
from collections import deque
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parents[2]
sheets = json.loads((root / 'tools/objects/sheets.json').read_text(encoding='utf-8'))
name, src = sys.argv[1], Path(sys.argv[2])
kinds = [k for k, _ in sheets[name]]
cols = math.ceil(math.sqrt(len(kinds))); rows = math.ceil(len(kinds) / cols)

im = Image.open(src).convert('RGBA')
W, H = im.size; S = 4  # find blobs on a quarter-size mask, cut from the full picture
small = im.getchannel('A').resize((W // S, H // S), Image.BOX)
w, h = small.size; px = small.load(); seen = bytearray(w * h); cells = {}
for y in range(h):
    for x in range(w):
        if px[x, y] < 60 or seen[y * w + x]: continue
        q = deque([(x, y)]); seen[y * w + x] = 1; x0 = x1 = x; y0 = y1 = y; n = 0
        while q:
            cx, cy = q.popleft(); n += 1
            x0, x1, y0, y1 = min(x0, cx), max(x1, cx), min(y0, cy), max(y1, cy)
            for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                if 0 <= nx < w and 0 <= ny < h and not seen[ny * w + nx] and px[nx, ny] >= 60:
                    seen[ny * w + nx] = 1; q.append((nx, ny))
        if n < 60: continue  # specks and the corner sparkle
        c = min(cols - 1, (x0 + x1) // 2 * cols // w) + cols * min(rows - 1, (y0 + y1) // 2 * rows // h)
        b = cells.get(c); cells[c] = (x0, y0, x1, y1) if not b else (min(b[0], x0), min(b[1], y0), max(b[2], x1), max(b[3], y1))

bad = [kinds[i] for i in range(len(kinds)) if i not in cells] + [f'cell {c}' for c in cells if c >= len(kinds)]
if bad:
    sys.exit(f'{name}: the sheet does not match a {cols}x{rows} grid of {len(kinds)} (empty or extra: {", ".join(bad)}); nothing written')
out = root / 'design/art/objects'
for i, kind in enumerate(kinds):
    x0, y0, x1, y1 = cells[i]; pad = 2
    box = (max(0, (x0 - pad) * S), max(0, (y0 - pad) * S), min(W, (x1 + 1 + pad) * S), min(H, (y1 + 1 + pad) * S))
    piece = im.crop(box); sq = max(piece.size)
    canvas = Image.new('RGBA', (sq, sq)); canvas.paste(piece, ((sq - piece.width) // 2, sq - piece.height))
    canvas.save(out / f'{kind}.png'); print(kind, piece.size)
print(f'{name}: {len(kinds)} pictures; now run tools/objects/pack.py')
