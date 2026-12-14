# Picture-book finish for the rendered dex icons (2026-12-14): run after tools/icons/render.py on the pictures it wrote.
#   python3 tools/icons/dexstyle.py www/img/dex/<kind>.png www/img/dex/<kind>.png
# A dark ink outline from the object's own color, softer matte color and a faint paper grain, so the 3D renders sit
# with the hand-painted story pictures and skins. Running it twice on one file draws the outline twice.
import sys, random
from PIL import Image, ImageFilter, ImageEnhance, ImageChops
src, out = sys.argv[1], sys.argv[2]
S = 4  # work at 4x for a smoother outline
im = Image.open(src).convert('RGBA').resize((512, 512), Image.LANCZOS)
a = im.getchannel('A').point(lambda v: 255 if v > 90 else 0)
rgb = im.convert('RGB')
# softer, matte color: lower contrast and saturation a touch, warm it slightly
rgb = ImageEnhance.Contrast(rgb).enhance(0.82)
rgb = ImageEnhance.Color(rgb).enhance(0.88)
rgb = Image.blend(rgb, Image.new('RGB', rgb.size, (250, 236, 214)), 0.08)
# paper grain
random.seed(7)
noise = Image.effect_noise((512, 512), 22).filter(ImageFilter.GaussianBlur(0.8))
noise = noise.point(lambda v: 128 + (v - 128) // 2)
rgb = ImageChops.overlay(rgb, Image.merge('RGB', (noise, noise, noise)))
body = rgb.convert('RGBA'); body.putalpha(a)
# outline: dilated silhouette in a dark muted tone taken from the object's own color
px = [p for p, al in zip(rgb.resize((32, 32)).getdata(), a.resize((32, 32)).getdata()) if al > 128]
r, g, b = (sum(c[i] for c in px) // max(1, len(px)) for i in range(3)) if px else (90, 70, 100)
ink = (int(r * 0.38), int(g * 0.34), int(b * 0.42), 255)
ring = a.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(1.2))
line = Image.new('RGBA', (512, 512), ink); line.putalpha(ring)
res = Image.alpha_composite(line, body)
res = res.resize((128, 128), Image.LANCZOS)
res.save(out)
