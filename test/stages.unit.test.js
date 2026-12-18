// Layer: Unit — the 260-level table from www/stages.js (ids, goal labels, reachable goals, difficulty curve), no DOM.
const test = require('node:test');
const assert = require('node:assert/strict');
const St = require('../www/stages.js');
const { STAGES, THEMES, goalLabel, EVENT_LEVELS, activeEvents, REGIONS, REGION_SIZE } = St;

const spawned = (s, what) => (s.small.find(([t]) => t === what) || [0, 0])[1];
const scoreGoal = s => s.goals[0].n;

test('260 levels numbered in ladder order; the first 21 regions keep ids L1..L210 in their old order, an added region its own key', () => {
  assert.equal(STAGES.length, 260);
  STAGES.forEach((s, i) => assert.ok(s.name.startsWith(`${i + 1}. `), s.id));
  const old = STAGES.filter(s => /^L\d+$/.test(s.id)).map(s => s.id);
  assert.deepEqual(old, Array.from({ length: 210 }, (_, i) => 'L' + (i + 1)), 'saved stars stay on the levels they were won on');
  for (const [key, theme] of [['AR', 'arctic'], ['AN', 'antarctic'], ['SV', 'savanna'], ['UW', 'seabed'], ['MO', 'lunar']])
    assert.deepEqual(STAGES.filter(s => s.theme === theme).map(s => s.id), Array.from({ length: 10 }, (_, i) => key + (i + 1)), theme);
  assert.equal(new Set(STAGES.map(s => s.id)).size, 260);
});

test('every goal has a label and three goals per level', () => {
  for (const s of STAGES) {
    assert.equal(s.goals.length, 3, s.id);
    for (const g of s.goals) assert.notEqual(goalLabel(g), g.kind, `${s.id} ${JSON.stringify(g)}`);
  }
});

test('eat goals ask for at most half of what spawns (road vehicles, guards per level)', () => {
  for (const s of STAGES) for (const g of s.goals.filter(g => g.kind === 'eat')) {
    const cap = g.what === 'boss' ? (s.boss ? 1 : 0) : g.what === 'guard' ? s.guards : g.what === (s.vehicle || 'car') ? s.carsPerRoad * 4 : spawned(s, g.what) / 2;
    assert.ok(g.n >= 1 && g.n <= cap, `${s.id} ${g.what} ${g.n}`);
  }
});

test('the first ten levels are town with gentle light and no guards before level 4', () => {
  STAGES.slice(0, 10).forEach(s => assert.equal(s.theme, 'town'));
  STAGES.slice(0, 3).forEach(s => assert.equal(s.guards, 0));
  assert.ok(STAGES[0].sunDrain < 0.5 && STAGES[0].beamDrain < 3.5);
  assert.ok(STAGES.some(s => s.theme === 'harbor') && STAGES.filter(s => s.goals.some(g => g.kind === 'noBeam')).every(s => s.n >= 60));
});

test('difficulty never drops from one level to the next within a theme', () => {
  for (const theme of Object.keys(THEMES)) {
    const ls = STAGES.filter(s => s.theme === theme);
    for (let i = 1; i < ls.length; i++) {
      const a = ls[i - 1], b = ls[i];
      assert.ok(b.sunDrain >= a.sunDrain && b.beamDrain >= a.beamDrain && b.guards >= a.guards, `${a.id} -> ${b.id}`);
    }
    const scored = ls.filter(s => s.goals[0].kind === 'score'); // a picky-eater stage counts its kind instead
    for (let i = 1; i < scored.length; i++) assert.ok(scoreGoal(scored[i]) >= scoreGoal(scored[i - 1]), `${scored[i - 1].id} -> ${scored[i].id}`);
  }
});

test('the ladder is 26 regions of 10 levels, one map each, in REGIONS order; snow, hanok and the poles lower the sun, beach and desert raise it', () => {
  const ladder = Object.keys(THEMES).filter(k => !THEMES[k].event);
  assert.deepEqual(REGIONS.map(r => r.theme).sort(), ladder.sort());
  REGIONS.forEach((r, k) => STAGES.slice(k * REGION_SIZE, (k + 1) * REGION_SIZE).forEach(s => assert.equal(s.theme, r.theme, s.id)));
  const DEFAULT = 65 * Math.PI / 180;
  assert.equal(REGIONS.length * REGION_SIZE, STAGES.length);
  for (const s of STAGES) {
    if (['snow', 'hanok', 'space', 'nightmarket', 'arctic', 'antarctic', 'lunar'].includes(s.theme)) assert.ok(s.sunMax < DEFAULT, s.id); // hanok: low houses need a low sun to shade anything; the station's far sun and the market's dusk are low too
    else if (s.theme === 'beach' || s.theme === 'desert') assert.ok(s.sunMax > DEFAULT, s.id);
    else assert.equal(s.sunMax, undefined, s.id);
  }
});

test('each region starts its eat goal low again, and the harbor asks to dodge the lighthouse only from its 11th level', () => {
  for (let k = 0; k < REGIONS.length; k++) {
    const first = STAGES[k * REGION_SIZE], g = first.goals[1];
    // targets carry the 90-second scale-down (St.TIME_SCALE) applied to the 120-second tuning
    assert.equal(g.n, Math.max(1, Math.round(THEMES[first.theme].eat.find(e => e[0] === g.what)[1] * St.TIME_SCALE)), `${first.id} starts its eat goal at the low end`);
    assert.equal(first.goals[0].n, Math.round(REGIONS[k].score[0] * St.TIME_SCALE / 100) * 100, `${first.id} first-star score is the region's opening score`);
  }
  const harbor = STAGES.filter(s => s.theme === 'harbor');
  harbor.forEach((s, i) => assert.equal(s.goals.some(g => g.kind === 'noBeam'), i >= 10 && s.n % 2 === 0, s.id));
});

test('Christmas event: 10 levels with their own ids, varied targets, rising difficulty; open Dec 1 - Jan 6 only', () => {
  const L = EVENT_LEVELS.xmas;
  assert.equal(L.length, 10);
  assert.deepEqual(L.map(s => s.id), Array.from({ length: 10 }, (_, i) => `xmas-${i + 1}`));
  assert.ok(L.every(s => s.theme === 'xmas' && !STAGES.some(m => m.id === s.id)));
  assert.equal(new Set(L.map(s => s.goals[1].what)).size, 4);
  for (let i = 1; i < L.length; i++) assert.ok(L[i].goals[0].n > L[i - 1].goals[0].n && L[i].sunDrain >= L[i - 1].sunDrain);
  const on = d => activeEvents(new Date(d + 'T12:00:00')).map(e => e.id);
  assert.deepEqual(['2026-11-30', '2026-12-01', '2026-12-31', '2027-01-01', '2027-01-06', '2027-01-07'].map(on),
    [[], ['xmas'], ['xmas'], ['xmas'], ['xmas'], []]);
});

test('every region: level 2 clouds, 5 golden, 8 eclipse, 10 a boss you must swallow; events and other levels have none', () => {
  for (let r = 0; r < St.REGIONS.length; r++) {
    const lv = k => St.STAGES[r * St.REGION_SIZE + k - 1];
    assert.deepEqual([2, 5, 8, 10].map(k => lv(k).twist), ['clouds', 'golden', 'eclipse', 'boss'], `region ${r}`);
    for (const k of [1, 3, 4, 6, 7, 9]) assert.equal(lv(k).twist, null);
    assert.deepEqual(lv(10).goals[2], { kind: 'eat', what: 'boss', n: 1, name: lv(10).boss.name });
    assert.ok(lv(10).boss.r >= 30);
  }
  assert.ok(St.STAGES[149].boss.r > St.STAGES[9].boss.r, 'later bosses are bigger');
  for (const t of ['clouds', 'golden', 'eclipse', 'boss']) assert.ok(St.TWIST_INFO[t].name && St.TWIST_INFO[t].text);
  for (const list of Object.values(St.EVENT_LEVELS)) for (const s of list) assert.equal(s.twist, null);
  assert.equal(St.goalLabel({ kind: 'eat', what: 'boss', n: 1, name: '거대 등불지기' }), '거대 등불지기 1명 삼키기');
  assert.equal(St.goalLabel({ kind: 'eat', what: 'boss', n: 1 }), '보스 1명 삼키기', 'without a name the generic word');
});

test('hard levels: the 8th of every region is hard, the boss level super-hard; nothing else, no events', () => {
  for (let r = 0; r < St.REGIONS.length; r++) {
    const hard = St.STAGES.slice(r * St.REGION_SIZE, (r + 1) * St.REGION_SIZE).map(s => s.hard);
    assert.deepEqual(hard, [null, null, null, null, null, null, null, 'hard', null, 'super'], `region ${r}`);
  }
  for (const list of Object.values(St.EVENT_LEVELS)) for (const s of list) assert.equal(s.hard, null);
});

test('every theme declares a building look the renderer knows (wall texture and roof shape)', () => {
  const walls = ['windows', 'planks', 'pastel', 'module', 'glass', 'brick', 'adobe', 'hanok', 'corrugated', 'concrete'];
  const roofs = ['flat', 'gable', 'hip', 'hanok'];
  for (const t of Object.values(THEMES)) {
    assert.ok(t.look && walls.includes(t.look.wall) && roofs.includes(t.look.roof), `${t.theme}: ${JSON.stringify(t.look)}`);
  }
  assert.equal(THEMES.hanok.look.roof, 'hanok');
  assert.ok(THEMES.snow.look.snow && THEMES.xmas.look.snow);
  // hanok: walled compounds, earthen lanes, and a village tree that is also a book entry
  assert.ok(THEMES.hanok.compound && THEMES.hanok.alley && THEMES.hanok.landmark === 'ginkgo');
  assert.ok(THEMES.hanok.extras.includes('fence') && THEMES.hanok.extras.includes('ginkgo'));
});

test('every region has its own boss, in the style of its map, and the boss goal carries that name', () => {
  const bosses = St.STAGES.filter(s => s.twist === 'boss').map(s => s.boss);
  assert.equal(bosses.length, 26);
  assert.equal(new Set(bosses.map(b => b.id)).size, 26, 'twenty-six different figures');
  for (const b of bosses) assert.ok(b.name && b.text && b.tip && /^#[0-9a-f]{6}$/.test(b.color) && b.r >= 30, b.id);
  const by = Object.fromEntries(St.STAGES.filter(s => s.twist === 'boss').map(s => [s.theme, s]));
  assert.equal(by.hanok.boss.name, '도깨비');
  assert.equal(by.snow.boss.name, '무서운 눈사람');
  assert.equal(by.town.boss.name, '거대 등불지기');
  assert.equal(St.goalLabel(by.hanok.goals[2]), '도깨비 1명 삼키기');
  assert.deepEqual(Object.keys(St.BOSSES).sort(), St.REGIONS.map(r => r.theme).sort(), 'one boss per region theme, none spare');
});

test('a map rule belongs to its map: every level of that map carries it, the others carry none, and each says what it does', () => {
  const { RULES } = St;
  assert.deepEqual(Object.keys(RULES).sort(), REGIONS.map(r => r.theme).filter(t => t !== 'town').sort(), 'every map but the first has a rule');
  for (const s of STAGES) assert.equal(s.rule, RULES[s.theme] || null, s.id);
  for (const s of EVENT_LEVELS.xmas || []) assert.equal(s.rule, null, s.id);
  for (const [theme, r] of Object.entries(RULES)) {
    assert.ok(['wheel', 'caravan', 'awning', 'blizzard', 'arm', 'blimp', 'copter', 'traffic', 'mist', 'kite', 'beam'].includes(r.kind), theme);
    assert.ok(r.name.length >= 2 && r.text.length > 15, theme);
  }
});

test('season events: seven more, each ten levels on a ladder map dressed for the season, giving its own skin; never two of them at once', () => {
  const Sh = require('../www/shop.js'), seasons = St.EVENTS.filter(e => e.id !== 'xmas');
  assert.deepEqual(seasons.map(e => e.id).sort(), ['autumn', 'cherry', 'halloween', 'newyear', 'picnic', 'summer', 'valentine']);
  for (const ev of seasons) {
    const t = THEMES[ev.theme], L = EVENT_LEVELS[ev.id], skin = Sh.SKINS.find(k => k.id === ev.reward.skin);
    assert.ok(t.event && t.base && THEMES[t.base] && t.theme === t.base, ev.id + ': a ladder map underneath');
    assert.equal(L.length, 10);
    assert.deepEqual(L.map(s => s.id), Array.from({ length: 10 }, (_, i) => `${ev.id}-${i + 1}`));
    assert.ok(L.every(s => !s.twist && !s.hard && !s.boss), ev.id + ': no twist, not hard');
    assert.ok(L.every(s => s.rule === (St.RULES[t.base] || null)), ev.id + ': the base map keeps its rule');
    for (let i = 1; i < L.length; i++) assert.ok(L[i].goals[0].n >= L[i - 1].goals[0].n, ev.id + ': targets never fall');
    const home = REGIONS.find(r => r.theme === t.base).score;
    assert.ok(L[0].goals[0].n <= home[1] && L[9].goals[0].n <= home[1] * 1.1, ev.id + ': targets stay within its base map\'s');
    assert.ok(skin && skin.cat === 'season' && skin.reward === ev.id && !skin.product && !skin.gems, ev.id + ': its skin is earned here only');
  }
  for (let day = 0; day < 366; day++) { // a year of days: at most one season event, and Christmas only alongside none
    const d = new Date(2027, 0, 1 + day, 12), on = activeEvents(d).map(e => e.id);
    assert.ok(on.length <= 1, `${d.toDateString()}: ${on}`);
  }
});

test('the later maps follow the first fifteen, the poles next to the snow village and the savanna next to the desert; the curve held from level 150', () => {
  const added = r => Boolean(r.key);
  const legacy = REGIONS.filter(r => !added(r)).map(r => r.theme);
  assert.deepEqual(legacy, ['town', 'city', 'oasis', 'hanok', 'campus', 'snow', 'market', 'crossing', 'stadium', 'harbor', 'construction', 'park', 'beach', 'desert', 'farm',
    'playground', 'aquarium', 'onsen', 'nightmarket', 'airport', 'space']);
  const at = t => REGIONS.findIndex(r => r.theme === t);
  assert.deepEqual([at('arctic'), at('antarctic')], [at('snow') + 1, at('snow') + 2]);
  assert.equal(at('savanna'), at('desert') + 1);
  assert.equal(at('lunar'), at('space') + 1);
  assert.equal(at('seabed'), at('beach') + 1);
  assert.equal(STAGES[149].sunDrain, STAGES[STAGES.length - 1].sunDrain, 'light hurts no more after level 150');
  assert.ok(STAGES[0].sunDrain < STAGES[149].sunDrain);
  for (const r of REGIONS.slice(15).concat(REGIONS.filter(added))) {
    const t = THEMES[r.theme], L = STAGES.filter(s => s.theme === r.theme);
    assert.equal(L.length, 10, r.theme);
    assert.ok(L.every(s => s.rule === St.RULES[r.theme] && s.rule), r.theme + ': a rule of its own');
    assert.ok(t.small.length >= 4 && t.eat.length >= 3 && t.ground.length === 3 && t.roofs.length >= 3, r.theme);
    assert.ok(L[9].boss && L[9].boss.name && L[9].twist === 'boss', r.theme + ': a boss on its tenth level');
  }
});

test('stage specials: the 3rd, 6th and 9th level of every region, all three kinds in each region in a turning order; never with a twist or on an event', () => {
  REGIONS.forEach((r, k) => {
    const L = STAGES.slice(k * REGION_SIZE, (k + 1) * REGION_SIZE);
    const kinds = L.map(s => s.special && s.special.kind);
    assert.deepEqual(kinds.map((x, i) => x ? i : -1).filter(i => i >= 0), [2, 5, 8], r.theme);
    assert.deepEqual([...kinds.filter(Boolean)].sort(), ['only', 'rush', 'size'], r.theme);
    for (const s of L.filter(s => s.special)) {
      assert.ok(!s.twist && !s.hard, s.id);
      assert.ok(s.special.name && s.special.text.length > 10, s.id);
      if (s.special.kind === 'only') { // three stars, all counting the map's first kind, rising
        const what = St.THEMES[r.theme].eat[0][0];
        assert.equal(s.special.what, what, s.id);
        assert.ok(s.goals.every(g => g.kind === 'eat' && g.what === what), s.id);
        assert.ok(s.goals[0].n >= 3 && s.goals[1].n > s.goals[0].n && s.goals[2].n > s.goals[1].n, s.id);
      } else { // only the third star changes: the clear goal stays the usual score
        assert.equal(s.goals[0].kind, 'score', s.id);
        const g = s.goals[2];
        if (s.special.kind === 'rush') assert.ok(g.kind === 'rush' && g.t === 60 && g.n < s.goals[0].n && g.n >= 100, s.id);
        else assert.ok(g.kind === 'size' && g.n >= 5 && g.n > 3.5, s.id);
      }
      assert.ok(s.goals.every(g => St.goalLabel(g) !== g.kind), s.id + ': every goal reads in words');
    }
  });
  assert.notDeepEqual(STAGES.slice(0, 10).map(s => s.special && s.special.kind), STAGES.slice(10, 20).map(s => s.special && s.special.kind), 'the order turns region to region');
  assert.ok(Object.values(EVENT_LEVELS).flat().every(s => !s.special));
});

test('a third star in score asks STAR3 times the first (raised to 8 after a bot pass beat it 10-100x over)', () => {
  assert.equal(St.STAR3, 8);
  let n = 0;
  for (const s of STAGES) {
    const [a, , c] = s.goals;
    if (a.kind === 'score' && c.kind === 'score') { n++; assert.equal(c.n, Math.round(a.n * St.STAR3 / 100) * 100, s.id); }
  }
  assert.ok(n > 50, `${n} levels`);
});

// Layer: Unit — natural maps have no blocks (tester: "사바나·남극 같은 맵에 블록이 어색해"): rock, ice, moon rock, sand and
// coral mounds stand where buildings would (render3d massGeometry); the seabed is under water and has its own boss.
test('natural maps draw mounds instead of buildings, and the seabed village sits after the beach under water', () => {
  const mass = Object.fromEntries(Object.entries(THEMES).filter(([, t]) => t.look && t.look.mass).map(([k, t]) => [k, t.look.mass]));
  assert.deepEqual(mass, { desert: 'sand', seabed: 'coral', arctic: 'ice', antarctic: 'ice', savanna: 'rock', lunar: 'moonrock' });
  assert.ok(THEMES.antarctic.look.huts > 0 && THEMES.antarctic.look.huts < 0.5, 'a few station huts stay');
  assert.ok(THEMES.seabed.sea && THEMES.seabed.fall, 'water over the view, marine snow');
  assert.equal(STAGES.find(s => s.id === 'UW10').boss.id, 'yongwang');
});

// Layer: Unit — the weekly cup (stages cupWeek/cupLevel): ISO weeks in Korean time must match the server's week_key().
test('cup week: ISO week read in Korean time, across year ends and the Sunday-night boundary', () => {
  const cases = [
    ['2026-12-17T12:00:00+09:00', '2026-W51'], ['2026-12-20T23:30:00+09:00', '2026-W51'], // Sunday 23:30 in Korea: still this week
    ['2026-12-20T15:30:00Z', '2026-W52'], // the same instant as Monday 00:30 in Korea, though still Sunday in UTC
    ['2026-12-28T12:00:00+09:00', '2026-W53'], ['2027-01-03T23:59:00+09:00', '2026-W53'], ['2027-01-04T00:00:00+09:00', '2027-W01'],
    ['2020-12-31T12:00:00+09:00', '2020-W53'], ['2024-12-30T12:00:00+09:00', '2025-W01'],
  ];
  for (const [at, week] of cases) assert.equal(St.cupWeek(new Date(at)), week, at);
});

test('cup level: one plain level a week (no twist, boss, special or two-star rule), id fits the server, every map once a round', () => {
  const themes = new Set();
  for (let k = 0; k < REGIONS.length; k++) {
    const s = St.cupLevel(new Date(Date.UTC(2026, 11, 16) + k * 7 * 86400e3));
    assert.ok(s.cup && !s.twist && !s.boss && !s.special && !s.hard, s.id);
    assert.match(s.id, /^cup-\d{4}-W\d{2}$/); assert.ok(s.id.length <= 16);
    assert.equal(s.goals.length, 3);
    themes.add(s.theme);
  }
  assert.equal(themes.size, REGIONS.length);
  const a = St.cupLevel(new Date('2026-12-15T09:00:00+09:00')), b = St.cupLevel(new Date('2026-12-20T22:00:00+09:00'));
  assert.equal(a.id, b.id); assert.equal(a.theme, b.theme); // the whole week is one map
  assert.ok(St.cupLeft(new Date('2026-12-20T23:30:00+09:00')) === 30 * 60e3);
});
