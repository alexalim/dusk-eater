// Layer: Unit — collection book rules from www/dex.js plus its wallet fields in shop.js and sync.js, no DOM.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const D = require('../www/dex.js');
const St = require('../www/stages.js');
const S = require('../www/shop.js');
const Y = require('../www/sync.js');

const wallet = w => Object.assign(S.emptyWallet(), w);

test('every kind any map can spawn has one entry with a name and a picture (no slot stays ??? forever)', () => {
  const ids = D.ENTRIES.map(e => e.id);
  assert.equal(new Set(ids).size, ids.length, 'no duplicates');
  for (const theme of D.THEME_ORDER) for (const id of D.spawnable(St.THEMES[theme])) assert.ok(ids.includes(id), `${theme}: ${id}`);
  for (const e of D.ENTRIES) {
    assert.ok(e.name, `${e.id} has a name`);
    assert.ok(fs.existsSync(path.join(__dirname, '../www', e.img)), `${e.img} exists (python3 tools/icons/render.py)`);
    assert.ok(D.spawnable(St.THEMES[e.theme]).includes(e.id), `${e.id} spawns on ${e.theme}`);
  }
});

test('an entry belongs to the first map it shows up on; event-only kinds sit on the event map', () => {
  const at = id => D.ENTRIES.find(e => e.id === id).theme;
  assert.equal(at('person'), 'town');
  assert.equal(at('bench'), 'town', 'also in later maps, still the first');
  assert.equal(at('reindeer'), 'xmas');
  assert.ok(St.THEMES[at('reindeer')].event);
});

test('first swallow adds the kind once; unknown kinds are ignored', () => {
  let w = D.discover(wallet(), 'cat');
  assert.deepEqual(w.dex, ['cat']);
  assert.equal(D.discover(w, 'cat'), w, 'already known: same wallet');
  assert.equal(D.discover(w, 'nope'), w);
  assert.equal(D.unclaimed(w), 1);
});

test('a found card pays its reward once; an unfound card pays nothing', () => {
  let w = D.discover(wallet({ gems: 5 }), 'cat');
  assert.equal(D.claim(w, 'tree'), w, 'not found yet');
  w = D.claim(w, 'cat');
  assert.equal(w.gems, 5 + D.REWARD);
  assert.equal(D.claim(w, 'cat').gems, 5 + D.REWARD, 'second tap is a no-op');
  assert.equal(D.unclaimed(w), 0);
});

test('saved dex fields survive normalize; junk and claims without a find are dropped', () => {
  const w = S.normalize({ dex: ['cat', 'cat', 3, 'tree'], dexClaimed: ['cat', 'gift'] });
  assert.deepEqual(w.dex, ['cat', 'tree']);
  assert.deepEqual(w.dexClaimed, ['cat']);
  assert.deepEqual(S.normalize(null).dex, []);
});

test('cloud merge unions the book, so a reward taken on one phone stays taken on the other', () => {
  const save = (w, t) => ({ stars: {}, best: {}, wallet: wallet(w), updatedAt: t, syncedAt: 1 });
  const m = Y.merge(save({ dex: ['cat'], dexClaimed: ['cat'] }, 2), save({ dex: ['tree', 'cat'] }, 1));
  assert.deepEqual(m.wallet.dex.sort(), ['cat', 'tree']);
  assert.deepEqual(m.wallet.dexClaimed, ['cat']);
});

test('no emoji left in the game: every map and UI mark the screens use has its picture', () => {
  const www = path.join(__dirname, '../www');
  for (const t of D.THEME_ORDER) assert.ok(fs.existsSync(path.join(www, `img/map/${t}.png`)), t);
  const src = ['index.html', 'stages.js', 'dex.js', 'badges.js', 'level.js', 'challenge.js', 'shop.js', 'account.js'].map(f => fs.readFileSync(path.join(www, f), 'utf8')).join('');
  assert.deepEqual(src.match(/[\u{1F000}-\u{1FAFF}\u2600-\u27BF\u2B00-\u2BFF\uFE0F]/gu), null);
  for (const [, name] of src.matchAll(/ico\('([\w-]+)'\)/g)) assert.ok(fs.existsSync(path.join(www, `img/ui/${name}.svg`)), name);
});

test('hidden skins: three sets of five ladder maps, each tied to a skin that is never sold', () => {
  assert.deepEqual(D.SETS.flatMap(s => s.themes), St.REGIONS.slice(0, 15).map(r => r.theme));
  for (const set of D.SETS) {
    const skin = S.SKINS.find(k => k.id === set.skin);
    assert.ok(skin && skin.hidden && skin.reward && !skin.product, set.skin);
    assert.ok(set.entries.length > 0 && set.entries.every(id => D.ENTRIES.find(e => e.id === id).theme !== 'xmas'));
  }
  assert.equal(new Set(D.SETS.flatMap(s => s.entries)).size, D.SETS.reduce((a, s) => a + s.entries.length, 0), 'no entry in two sets');
});

test('a set is due only when every entry is found, and only until its skin is owned (kept through save and store refresh)', () => {
  const [set] = D.SETS;
  let w = wallet({ dex: set.entries.slice(1) });
  assert.deepEqual(D.dueSkins(w), [], 'one missing');
  w = D.discover(w, set.entries[0]);
  assert.deepEqual(D.dueSkins(w), [set.skin]);
  w = S.grantReward(w, set.skin);
  assert.deepEqual(D.dueSkins(w), [], 'granted once');
  w = S.applyEntitlements(S.normalize(JSON.parse(JSON.stringify(w))), []);
  assert.ok(w.owned.includes(set.skin));
});

test('bundled fonts: every @font-face file exists and the OFL license ships with them', () => {
  const www = path.join(__dirname, '../www');
  const html = fs.readFileSync(path.join(www, 'index.html'), 'utf8');
  const urls = [...html.matchAll(/@font-face[^}]*url\(([^)]+)\)/g)].map(m => m[1]);
  assert.equal(urls.length, 4); // Jua (titles, buttons), Gowun Dodum (reading, numbers), Hi Melody (speech), Bagel Fat One (the logo's letters)
  for (const u of urls) assert.ok(fs.statSync(path.join(www, u)).size > (u.includes('bagel') ? 1000 : 50000), u);
  assert.match(fs.readFileSync(path.join(www, 'fonts/LICENSE.txt'), 'utf8'), /SIL Open Font License/);
});

test('every kind a map places is complete: size, parts, name, book picture; and shade shapes pair with shadow-map parts', () => {
  const www = path.join(__dirname, '../www');
  const html = fs.readFileSync(path.join(www, 'index.html'), 'utf8'), r3d = fs.readFileSync(path.join(www, 'render3d.js'), 'utf8');
  const types = new Set([...html.matchAll(/^\s+(\w+):\s*\{ r: \d+,/gm)].map(m => m[1]));
  const keysOf = (src, start) => { // keys of an object literal plus its later Object.assign(<name>, {...}) aliases
    const lit = src.slice(src.indexOf(start)), body = lit.slice(0, lit.indexOf('};'));
    const alias = (src.match(new RegExp(`Object\\.assign\\(${start.match(/(\w+) =/)[1]}, \\{([^}]*)\\}`)) || [, ''])[1];
    // one key per line (PARTS, SHADE) or several on a line (CASTERS); a shade's own `discs:`/`box:` fields are not keys
    return new Set([...body.matchAll(/(?:^ {4}|\{ |, )(\w+):/gm), ...alias.matchAll(/(\w+):/g)].map(m => m[1]).filter(k => k !== 'discs' && k !== 'box'));
  };
  const parts = keysOf(r3d, 'const PARTS = {');
  for (const e of D.ENTRIES) {
    if (e.id === 'building' || e.id === 'guard') continue;
    assert.ok(types.has(e.id), `TYPES ${e.id}`);
    assert.ok(parts.has(e.id), `PARTS ${e.id}`);
    assert.ok(e.name, `name ${e.id}`); // stages NAMES or dex EXTRA_NAMES
    assert.ok(fs.existsSync(path.join(www, e.img)), `picture ${e.id}`);
  }
  assert.deepEqual([...keysOf(html, 'const SHADE = {')].sort(), [...keysOf(r3d, 'const CASTERS = {')].sort());
});
