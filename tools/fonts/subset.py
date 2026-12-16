# Rebuilds www/fonts/*.woff: the KS X 1001 Hangul (2,350 common syllables) plus every character the game's sources use.
# Usage: python3 tools/fonts/subset.py <dir with any of GowunDodum-Regular.ttf, Jua-Regular.ttf, BagelFatOne-Regular.ttf, HiMelody-Regular.ttf>
#   from github.com/google/fonts (ofl/gowundodum, ofl/jua, ofl/bagelfatone, ofl/himelody); a face whose source is not there is left as
#   it is.
# Re-run after adding text with a rare Hangul syllable, or it falls back to the system font.
import glob, os, sys
from fontTools import subset

src_dir = sys.argv[1]
root = os.path.join(os.path.dirname(__file__), '..', '..', 'www')
ks = ''.join(bytes([a, b]).decode('euc-kr') for a in range(0xB0, 0xC9) for b in range(0xA1, 0xFF))
used = ''.join(open(f, encoding='utf8').read() for f in glob.glob(os.path.join(root, '*.js')) + glob.glob(os.path.join(root, '*.html')))
text = set(ks) | {c for c in used if ord(c) >= 0x80} | {chr(c) for c in range(0x20, 0x7f)} | set('·‹›×…~₩★☆→←—–‘’“”•%')
chars = os.path.join(root, '..', 'tools', 'fonts', '.chars.txt')
open(chars, 'w', encoding='utf8').write(''.join(sorted(text)))
for name, out in [('GowunDodum-Regular.ttf', 'gowun-dodum.woff'), ('Jua-Regular.ttf', 'jua.woff'), ('BagelFatOne-Regular.ttf', 'bagel-fat-one.woff'),
                  ('HiMelody-Regular.ttf', 'hi-melody.woff')]:
    if not os.path.exists(os.path.join(src_dir, name)): continue
    dst = os.path.join(root, 'fonts', out)
    only = '--text=Dusk Eater' if name.startswith('Bagel') else f'--text-file={chars}'  # the logo's letters
    subset.main([os.path.join(src_dir, name), only, f'--output-file={dst}', '--flavor=woff',
                 '--layout-features=*', '--no-hinting', '--desubroutinize'])
    print(out, os.path.getsize(dst) // 1024, 'KB')
os.remove(chars)
