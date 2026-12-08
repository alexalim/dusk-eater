# App Store screenshots (6.9-inch iPhone, 1320 x 2868, portrait) taken from the real game: the difficulty bot plays a
# level partway so the body is already big, then the frame is captured with the HUD.
# usage: python3 tools/qa/store_shots.py www <out-dir>
import sys, re, json, pathlib
from playwright.sync_api import sync_playwright
www = pathlib.Path(sys.argv[1]).resolve(); out = pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
URL = (www / 'index.html').as_uri(); A = 'window.__DUSK_TEST__.api'
BOT = re.search(r"BOT = r'''(.*?)'''", open(pathlib.Path(__file__).with_name('difficulty.py')).read(), re.S).group(1)
# play `secs` seconds, then on (up to 20 s more) until the body stands in shade, so no red sun ring is in the picture
BOT = BOT.replace('(i) => {', '([i, secs]) => {').replace('n < 60 * 60 * 4', '(n < 30 * secs || (A.s.player.lit && n < 30 * (secs + 20)))')
# file access: opened as file://, a caster's painting (img/casters) would taint its canvas and the shot would show the flat drawing instead
GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files']
def frames(pg, n=3): pg.evaluate(f'new Promise(r => {{ let k = {n}; const f = () => --k <= 0 ? r() : requestAnimationFrame(f); requestAnimationFrame(f); }})')
with sync_playwright() as p:
    b = p.chromium.launch(args=GL)
    ctx = b.new_context(viewport={'width': 440, 'height': 956}, device_scale_factor=3, has_touch=True, is_mobile=True)
    pg = ctx.new_page(); pg.set_default_timeout(900000)
    pg.add_init_script("window.__DUSK_TEST__ = { fixedQuality: true, noEvents: true };"
                       "localStorage.setItem('dusk-stars', JSON.stringify(Object.fromEntries(Array.from({length: 60}, (_, k) => ['L' + (k + 1), 3]))));")
    HIDE = "document.getElementById('btn-account').classList.add('hidden')"  # login is off in the shipped app (LOGIN_READY)
    pg.goto(URL, timeout=300000); pg.wait_for_timeout(1500); pg.evaluate(HIDE)
    pg.screenshot(path=str(out / '1-title.png'))
    # gameplay: [stage index, seconds the bot plays first]
    at = lambda theme, k: pg.evaluate(f"window.DuskStages.STAGES.findIndex(s => s.theme === '{theme}')") + k  # by map: indices shift as maps are added
    for name, i, secs in [('2-town', at('town', 4), 30), ('3-hanok', at('hanok', 4), 28), ('4-arctic', at('arctic', 4), 26), ('5-lunar', at('lunar', 4), 26)]:
        pg.evaluate(BOT, [i, secs]); frames(pg, 40)
        pg.screenshot(path=str(out / f'{name}.png')); print(name, flush=True)
    # collection book with a good part found
    pg.evaluate(f"(() => {{ const S = {A}.Store, D = window.DuskDex; S.update(Object.assign({{}}, S.wallet, {{ dex: D.ENTRIES.slice(0, 140).map(e => e.id), gems: 320 }})); }})()")
    pg.wait_for_timeout(2000)  # the wallet is saved a moment later
    pg.goto(URL, timeout=300000); pg.wait_for_timeout(1500)
    pg.evaluate(HIDE); pg.evaluate("document.querySelector('#btn-dex').dispatchEvent(new PointerEvent('pointerup'))"); frames(pg, 8)
    pg.screenshot(path=str(out / '6-dex.png')); print('dex', flush=True)
    b.close()
