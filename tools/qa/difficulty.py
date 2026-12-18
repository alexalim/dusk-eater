# Difficulty table: a bot plays levels 1, 5 and 10 of every map without drawing and reports score, stars and size.
# The bot is greedy (the biggest shaded thing it can swallow per unit of distance, unstuck from walls), so its
# numbers are a floor for a skilled player; what matters is how maps compare with each other.
# usage: python3 tools/qa/difficulty.py www out.json [levels-per-region e.g. 0,4,9] [runs]
import os, sys, json, pathlib, time
from playwright.sync_api import sync_playwright

www = pathlib.Path(sys.argv[1]).resolve(); out = pathlib.Path(sys.argv[2])
LOCALS = [int(x) for x in (sys.argv[3] if len(sys.argv) > 3 else '0,4,9').split(',')]
RUNS = int(sys.argv[4]) if len(sys.argv) > 4 else 1
# DUSK_URL=http://127.0.0.1:8765/index.html (python3 -m http.server in www): file:// loads every asset slowly enough to time out
URL = os.environ.get('DUSK_URL') or (www / 'index.html').as_uri()
GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']

BOT = r'''(i) => {
  const A = window.__DUSK_TEST__.api, C = window.DuskCore, st = window.DuskStages.STAGES[i];
  A.start(i); A.skipTo(0);
  const picky = st.special && st.special.kind === 'only' ? st.special.what : null;
  const DT = 1 / 30, s0 = A.s, input = A.input;
  let target = null, k = 0, lastPos = [s0.player.x, s0.player.y], stuck = 0, wander = null, state = 'play';
  for (let n = 0; n < 60 * 60 * 4 && state === 'play'; n++) {
    if (k++ % 6 === 0) {
      const s = A.s, p = s.player;
      // unstuck: hardly moved over the last second -> walk a random way for half a second
      if (k % 30 === 1) { if (Math.hypot(p.x - lastPos[0], p.y - lastPos[1]) < 8) stuck++; else stuck = 0; lastPos = [p.x, p.y]; }
      if (stuck >= 1) { const a = Math.random() * Math.PI * 2; wander = { dx: Math.cos(a), dy: Math.sin(a), until: n + 15 }; stuck = 0; }
      if (wander && n < wander.until) { input.dx = wander.dx * 70; input.dy = wander.dy * 70; }
      else {
        wander = null; let best = null, bestV = 0;
        const consider = (o, x, y) => {
          if (o.state !== 0 || o.type === 'zombie' || (picky && o.type !== picky)) return;
          if (!(o.r < p.r * C.EAT_RATIO)) return;
          const d = Math.hypot(x - p.x, y - p.y); if (d > 900) return;
          const v = (o.worth || o.r) ** 2 / (d + 40);
          if (v <= bestV) return;
          if (!(o.goldUntil > s.elapsed) && !A.isShaded({ x, y }, o)) return;
          best = [x, y]; bestV = v;
        };
        for (const o of s.objects) consider(o, o.x, o.y);
        for (const g of s.guards) consider(g, g.x, g.y);
        for (const b of s.buildings) { const c = A.centerOf(b); consider(b, c.x, c.y); }
        if (best) { const dx = best[0] - p.x, dy = best[1] - p.y, d = Math.hypot(dx, dy) || 1; input.dx = dx / d * 70; input.dy = dy / d * 70; }
        else { input.dx = input.dy = 0; }
      }
    }
    state = A.step(DT);
  }
  const s = A.s, eaten = s.stats.eaten;
  const met = st.goals.map(g => g.kind === 'score' ? s.score >= g.n : g.kind === 'eat' ? (eaten[g.what] || 0) >= g.n
    : g.kind === 'size' ? s.stats.maxR / 4 >= g.n : g.kind === 'noBeam' ? !s.stats.beamHit : false);
  return { i, id: st.id, theme: st.theme, score: s.score, goals: st.goals.map(g => g.kind + (g.what ? ':' + g.what : '') + ':' + (g.n || '')),
    met, stars: met.filter(Boolean).length, size: Math.round(s.stats.maxR / 4 * 10) / 10, total: s.stats.total, secs: Math.round(s.elapsed), state };
}'''

res = []
with sync_playwright() as p:
    b = p.chromium.launch(args=GL)
    pg = b.new_page(viewport={'width': 390, 'height': 844}); pg.set_default_timeout(900000)
    pg.add_init_script("window.__DUSK_TEST__ = { fixedQuality: true, noEvents: true };")
    pg.goto(URL, timeout=300000); pg.wait_for_timeout(1000)
    n = pg.evaluate('window.DuskStages.STAGES.length')
    for r in range(n // 10):
        for loc in LOCALS:
            for _ in range(RUNS):
                t = time.time(); row = pg.evaluate(BOT, r * 10 + loc); row['wall'] = round(time.time() - t)
                res.append(row); print(json.dumps(row, ensure_ascii=False), flush=True)
                out.write_text(json.dumps(res, ensure_ascii=False, indent=1))
    b.close()
