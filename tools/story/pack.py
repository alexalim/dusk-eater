# Painted story scenes and tutorial pictures (docs/art-requests.md): design/art/story/s<n>-<in|out>.png -> www/img/story/*.webp
# (4:3, 960 px wide) and design/art/tut/<step>.png -> www/img/tut/<step>.webp (16:10, 800 px wide). The game shows a
# painting when there is one and its old picture otherwise (index.html storyShow, the tutorial card). The opening's four
# (opening-<n>.png) go the same way as the chapter scenes. Two more have their own shapes: the loading poster
# (loading.png, 9:16) -> www/img/loading.webp, 720 px wide and kept small so the boot screen shows at once, and the
# flying letter (letter-fly.png, transparent) -> www/img/story/letter-fly.webp, 256 px, its wings and trail kept.
# Usage: python3 tools/story/pack.py   (from the repository root; needs Pillow)
import pathlib
from PIL import Image

root = pathlib.Path(__file__).resolve().parents[2]
JOBS = [('design/art/story', 'www/img/story', (960, 720), 's*-*.png'), ('design/art/story', 'www/img/story', (960, 720), 'opening-*.png'), ('design/art/tut', 'www/img/tut', (800, 500), '*.png')]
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

# the loading poster: the boot screen's whole background (index.html #boot)
src = root / 'design/art/story/loading.png'
if src.exists():
    im = Image.open(src).convert('RGB'); w, h = im.size; nh = round(w * 16 / 9)
    if nh < h: im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
    out = root / 'www/img/loading.webp'; im.resize((720, 1280), Image.LANCZOS).save(out, 'WEBP', quality=72, method=6)
    print(out.relative_to(root), out.stat().st_size // 1024, 'KB')
# the flying letter: transparent, fitted into a 256 px square (the chapter's end sends it on to the next map)
src = root / 'design/art/story/letter-fly.png'
if src.exists():
    im = Image.open(src).convert('RGBA'); im = im.crop(im.getbbox()); im.thumbnail((256, 256), Image.LANCZOS)
    sq = Image.new('RGBA', (256, 256)); sq.paste(im, ((256 - im.width) // 2, (256 - im.height) // 2))
    out = root / 'www/img/story/letter-fly.webp'; sq.save(out, 'WEBP', quality=85, method=6)
    print(out.relative_to(root), out.stat().st_size // 1024, 'KB')
