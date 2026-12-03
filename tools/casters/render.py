# Rule casters with no painting yet, drawn from the game's own 3D parts in the book icons' light (tools/icons/dex.html):
# the clouds that drift over any map, until a painting of them comes (design/art/casters).
# Writes design/art/casters/<icon>.png at 512 px; then run tools/casters/pack.py to fit them for the game.
# Usage: python3 tools/casters/render.py   (from the repository root; needs Playwright + ImageMagick `convert`)
import base64, pathlib, subprocess
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]
GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
CASTERS = {  # icon: (part list in render3d PARTS, instance color). Only the cloud is used for now: the penguins, the
    # hot air balloon and the Earth looked too plain beside the painted casters and wait for paintings of their own.
    'cloud': ('cast_cloud', '#ffffff'),
}
with sync_playwright() as p:
    b = p.chromium.launch(args=GL + ['--allow-file-access-from-files'])
    pg = b.new_page(viewport={'width': 512, 'height': 512})
    # the book icons' page draws at 192 px; a copy of it beside it (same relative paths) draws these at 512
    big = ROOT / 'tools/icons/_casters512.html'
    big.write_text((ROOT / 'tools/icons/dex.html').read_text().replace('SIZE = 192', 'SIZE = 512'))
    pg.goto(big.as_uri())
    for icon, (parts, color) in CASTERS.items():
        url = pg.evaluate('([id, c]) => renderIcon(id, c)', [parts, color])
        out = ROOT / 'design/art/casters' / f'{icon}.png'; raw = out.with_suffix('.raw.png')
        raw.write_bytes(base64.b64decode(url.split(',', 1)[1]))
        subprocess.run(['convert', str(raw), '-strip', str(out)], check=True); raw.unlink()
        print(icon)
    b.close(); big.unlink()
