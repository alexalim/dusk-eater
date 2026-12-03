# Painted story scenes and tutorial pictures (docs/art-requests.md): design/art/story/s<n>-<in|out>.png -> www/img/story/*.webp
# (4:3, 960 px wide) and design/art/tut/<step>.png -> www/img/tut/<step>.webp (16:10, 800 px wide). The game shows a
# painting when there is one and its old picture otherwise (index.html storyShow, the tutorial card).
# Usage: python3 tools/story/pack.py   (from the repository root; needs Pillow)
import pathlib
from PIL import Image

root = pathlib.Path(__file__).resolve().parents[2]
JOBS = [('design/art/story', 'www/img/story', (960, 720), 's*-*.png'), ('design/art/tut', 'www/img/tut', (800, 500), '*.png')]
for src, dst, size, pattern in JOBS:
    (root / dst).mkdir(parents=True, exist_ok=True)
    for f in sorted((root / src).glob(pattern)):
        im = Image.open(f).convert('RGB')
        w, h = im.size; tw, th = size  # crop to the box's shape from the middle, then fit
        if w / h > tw / th: nw = round(h * tw / th); im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
        else: nh = round(w * th / tw); im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
        out = root / dst / (f.stem + '.webp')
        im.resize(size, Image.LANCZOS).save(out, 'WEBP', quality=82, method=6)
        print(out.relative_to(root), out.stat().st_size // 1024, 'KB')
