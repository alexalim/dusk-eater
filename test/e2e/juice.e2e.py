# Layer: E2E — real Chromium + WebGL (SwiftShader). Hit feel on the HUD: the score counts up to a new total instead of
# jumping, a mission chip pops the render it turns gold, the size chip pops at a whole metre, and walking into
# something still too big says "아직 커요!" (at most three times a run), and night moves a little quicker.
# Usage: python3 test/e2e/juice.e2e.py www
import sys, pathlib
from playwright.sync_api import sync_playwright
www = pathlib.Path(sys.argv[1]).resolve()
URL = (www / 'index.html').as_uri()
GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
A = 'window.__DUSK_TEST__.api'
res = []
def rec(sid, name, ok, detail=''):
    res.append(ok); print(f"{'PASS' if ok else 'FAIL'} {sid} {name} :: {detail}", flush=True)
def frames(pg, n=3):
    pg.evaluate(f'new Promise(r => {{ let k = {n}; const f = () => --k <= 0 ? r() : requestAnimationFrame(f); requestAnimationFrame(f); }})')

with sync_playwright() as p:
    b = p.chromium.launch(args=GL)
    pg = b.new_page(viewport={'width': 390, 'height': 844}); pg.set_default_timeout(300000)
    pg.add_init_script("window.__DUSK_TEST__ = { fixedQuality: true, noEvents: true };")
    pg.goto(URL, timeout=300000); pg.wait_for_timeout(500)
    pg.evaluate(f'{A}.start(1)'); frames(pg, 3)  # level 2: no tutorial

    # J1 a mission chip pops once, the render it turns gold (eat goal of level 2), and not again on the next change
    goal = pg.evaluate('window.DuskStages.STAGES[1].goals[1]')
    pg.evaluate(f"{A}.s.stats.eaten['{goal['what']}'] = {goal['n']}"); frames(pg, 2)  # the HUD draws only in play: no freeze
    just1 = pg.evaluate("window.__j1 = document.querySelectorAll('#goals span')[1], [...document.querySelectorAll('#goals span')].map(e => e.className)")
    pg.evaluate(f"{A}.s.stats.eaten['{goal['what']}'] = {goal['n'] + 1}"); frames(pg, 2)
    just2 = pg.evaluate("[...document.querySelectorAll('#goals span')].map(e => e.className)")  # still on: the animation runs out
    # a later render (the count past the goal shows n/n, the same markup) keeps the element: the pop is not cut short or replayed
    same = pg.evaluate("document.querySelectorAll('#goals span')[1] === window.__j1")
    rec('J1', 'mission chip pops when it turns gold and the next renders keep that element', 'done just' in just1[1] and 'done' in just2[1] and same, f'{just1} -> {just2} same_el={same}')

    # J2 the score rolls: right after a jump the figure is below the total, a moment later it reaches it
    pg.evaluate(f'{A}.start(1)'); frames(pg, 3)
    roll = pg.evaluate(f"""new Promise(r => {{ const A = {A}, out = [];
      A.step(1 / 30); // a run in play
      const o = A.s.objects.find(o => o.r < A.s.player.r * 0.5);
      o.x = A.s.player.x; o.y = A.s.player.y; o.goldUntil = A.s.elapsed + 8; // golden: swallowed in sun or shade
      for (let i = 0; i < 60 && A.s.score === 0; i++) A.step(1 / 30);
      let k = 0; const f = () => {{ out.push(Number(document.querySelector('#score').textContent.replace(/,/g, ''))); if (++k < 40) requestAnimationFrame(f); else r([A.s.score, out]); }};
      requestAnimationFrame(f); }})""")
    total, seen = roll
    rec('J2', 'score counts up to a new total instead of jumping', total > 0 and seen[0] < total and seen[-1] == total and sorted(seen) == seen,
        f'total={total} first={seen[0]} last={seen[-1]}')

    # J3 the size chip pops when the body passes a whole metre
    pg.evaluate(f'{A}.start(1)'); frames(pg, 3)
    pop0 = pg.evaluate("document.querySelector('#size').classList.contains('pop')")
    pg.evaluate(f'{A}.s.player.r = (Math.floor({A}.s.player.r / 4) + 1) * 4 + 0.1'); frames(pg, 2)
    pop1 = pg.evaluate("document.querySelector('#size').classList.contains('pop')")
    rec('J3', 'size chip pops at a whole metre, not at the start', not pop0 and pop1, f'start={pop0} after={pop1}')

    # J4 walking into something too big: "아직 커요!" at most three times a run, only while moving into it
    pg.evaluate(f'{A}.start(1)'); frames(pg, 3)
    nudge = pg.evaluate(f"""(() => {{ const A = {A}, s = A.s, p = s.player, words = () => [...document.querySelectorAll('#burst i.nope')].length;
      const big = s.objects.find(o => o.state === 0 && o.r >= p.r && o.type !== 'zombie');
      if (!big) return 'none';
      const out = [];
      for (let k = 0; k < 5; k++) {{
        p.x = big.x - p.r - big.r * 0.3; p.y = big.y; p.vx = 120; p.vy = 0; A.input.dx = 70; A.input.dy = 0;
        A.step(1 / 30); out.push(s.stats.nudges || 0); A.skipTo(A.s.elapsed + 5);
      }}
      p.x = big.x - p.r - big.r * 0.3; p.vx = -120; A.input.dx = -70; A.skipTo(A.s.elapsed + 5); A.step(1 / 30); // moving away: nothing
      out.push(s.stats.nudges || 0); A.input.dx = 0; A.freeze(); return [out, words()]; }})()""")
    rec('J4', '"아직 커요!" when walking into something too big, three times a run at most', nudge != 'none' and nudge[0][:3] == [1, 2, 3] and nudge[0][-1] == 3 and nudge[1] >= 1,
        str(nudge))

    # J5 night is a little quicker (tester: "밤이 되면 빠르기를 좀만 더"): 1.2x the day speed once night falls
    sp = pg.evaluate(f"(() => {{ const A = {A}; A.start(1); A.step(1 / 30); const day = A.speedNow; A.skipTo(A.runDuration * 0.97); A.step(1 / 30); return [day, A.speedNow, A.s.phase.night]; }})()")
    rec('J5', 'night moves 1.2x faster than day', sp[2] and abs(sp[1] - sp[0] * 1.2) < 0.01, str(sp))
    b.close()
sys.exit(0 if all(res) else 1)
