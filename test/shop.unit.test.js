// Layer: Unit — wallet rules from www/shop.js (credits, spending, entitlements), no store or DOM.
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../www/shop.js');

const GEMS_S = S.GEM_PACKS[0], SKIN = S.SKINS.find(s => s.product);
const tx = (product, id, extra) => Object.assign({ productIdentifier: product, transactionId: id }, extra);

test('buying a gem pack credits its gems once, even if the same transaction arrives twice', () => {
  let w = S.emptyWallet();
  w = S.creditTransaction(w, tx(GEMS_S.product, 't1'));
  assert.equal(w.gems, GEMS_S.gems);
  w = S.creditTransaction(w, tx(GEMS_S.product, 't1'));
  assert.equal(w.gems, GEMS_S.gems, 'replayed transaction is a no-op');
  w = S.creditTransaction(w, tx(GEMS_S.product, 't2'));
  assert.equal(w.gems, GEMS_S.gems * 2);
});

test('an unknown product or a revoked transaction credits nothing', () => {
  let w = S.emptyWallet();
  w = S.creditTransaction(w, tx('com.example.other', 't1'));
  w = S.creditTransaction(w, tx(GEMS_S.product, 't2', { revocationDate: '2026-10-30T00:00:00Z' }));
  assert.equal(w.gems, 0);
});

test('buying a skin owns it; the credit log stays bounded', () => {
  let w = S.creditTransaction(S.emptyWallet(), tx(SKIN.product, 's1'));
  assert.ok(w.owned.includes(SKIN.id));
  for (let i = 0; i < 500; i++) w = S.creditTransaction(w, tx(GEMS_S.product, 'g' + i));
  assert.ok(w.credited.length <= S.CREDIT_LOG);
  assert.equal(w.gems, GEMS_S.gems * 500);
});

test('spending more gems than the balance fails and changes nothing', () => {
  const w = Object.assign(S.emptyWallet(), { gems: 30 });
  assert.equal(S.spend(w, 40), null);
  assert.equal(S.spend(w, 30).gems, 0);
  assert.equal(w.gems, 30, 'input wallet is not mutated');
});

test('entitlements: refunded skin becomes unowned and an equipped refunded skin falls back to the default', () => {
  let w = S.creditTransaction(S.emptyWallet(), tx(SKIN.product, 's1'));
  w = S.equip(w, SKIN.id);
  assert.equal(w.equipped, SKIN.id);
  w = S.applyEntitlements(w, [tx(SKIN.product, 's1', { revocationDate: '2026-10-30T00:00:00Z' })]);
  assert.ok(!w.owned.includes(SKIN.id));
  assert.equal(w.equipped, S.DEFAULT_SKIN);
});

test('entitlements restore a skin bought on another device', () => {
  const w = S.applyEntitlements(S.emptyWallet(), [tx(SKIN.product, 's9')]);
  assert.ok(w.owned.includes(SKIN.id));
});

test('equipping a skin you do not own is refused', () => {
  const w = S.equip(S.emptyWallet(), SKIN.id);
  assert.equal(w.equipped, S.DEFAULT_SKIN);
});

test('boosts: paid up front, refunded if the run never finished, cleared when it did', () => {
  const ids = S.BOOSTS.map(b => b.id);
  const cost = S.BOOSTS.reduce((a, b) => a + b.cost, 0);
  const rich = Object.assign(S.emptyWallet(), { gems: cost + 5 });
  assert.equal(S.startBoosts(Object.assign(S.emptyWallet(), { gems: cost - 1 }), ids), null);
  const running = S.startBoosts(rich, ids);
  assert.equal(running.gems, 5);
  assert.equal(running.pending, cost);
  assert.equal(S.refundPending(running).gems, cost + 5, 'app killed mid-run: gems come back');
  const done = S.finishRun(running);
  assert.equal(done.gems, 5); assert.equal(done.pending, 0);
  assert.equal(S.refundPending(done).gems, 5, 'nothing to refund after a finished run');
});

test('stars: first-time stars pay gems, replaying for the same stars pays nothing', () => {
  let w = S.awardStars(S.emptyWallet(), 0, 2);
  assert.equal(w.gems, 2 * S.GEMS_PER_STAR);
  w = S.awardStars(w, 2, 2);
  assert.equal(w.gems, 2 * S.GEMS_PER_STAR);
  w = S.awardStars(w, 2, 3);
  assert.equal(w.gems, 3 * S.GEMS_PER_STAR);
});

test('a damaged saved wallet loads as a valid one', () => {
  const w = S.normalize({ gems: -5, owned: 'x', equipped: 'nope', credited: null, pending: 'a' });
  assert.deepEqual(w, S.emptyWallet());
  assert.deepEqual(S.normalize(null), S.emptyWallet());
});

test('every skin keeps a rim distinct from the red "in light" warning', () => {
  const red = [0xff, 0x6b, 0x6b];
  for (const s of S.SKINS) {
    const c = [s.rim >> 16, (s.rim >> 8) & 255, s.rim & 255];
    const d = Math.hypot(c[0] - red[0], c[1] - red[1], c[2] - red[2]);
    assert.ok(d > 120, `${s.id} rim too close to the warning red (${d.toFixed(0)})`);
  }
});

test('product ids are unique and live under the app bundle id', () => {
  const ids = S.allProducts();
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.match(id, /^com\.aspynlim\.duskeater\.[a-z0-9_.]+$/);
});

test('event reward skin: granted once, survives save/load and an App Store entitlement refresh, never sold', () => {
  let w = S.grantReward(S.emptyWallet(), 'santa');
  assert.deepEqual(w.owned, ['santa']);
  assert.equal(S.grantReward(w, 'santa'), w);
  assert.deepEqual(S.grantReward(S.emptyWallet(), 'mint').owned, []); // bought skins are never granted
  w = S.normalize(JSON.parse(JSON.stringify(S.equip(w, 'santa'))));
  assert.equal(w.equipped, 'santa');
  w = S.applyEntitlements(w, [tx(SKIN.product, 't9')]);
  assert.deepEqual(w.owned.sort(), ['santa', SKIN.id].sort());
  assert.equal(w.equipped, 'santa');
  assert.ok(!S.allProducts().some(p => p.includes('santa')));
});

test('every skin has a description for its shop box', () => {
  for (const s of S.SKINS) assert.ok(typeof s.desc === 'string' && s.desc.length > 10, s.id);
});

test('every skin but the first friend and the car wears one small thing, drawn in play and on its shop picture', () => {
  const fs = require('node:fs'), path = require('node:path'), www = path.join(__dirname, '../www');
  const r3d = fs.readFileSync(path.join(www, 'render3d.js'), 'utf8'), html = fs.readFileSync(path.join(www, 'index.html'), 'utf8');
  const red = [0xff, 0x6b, 0x6b];
  for (const s of S.SKINS) {
    if (s.id === S.SKINS[0].id || s.car) { assert.equal(s.wear, undefined, s.id); continue; }
    const [kind, ...colors] = s.wear;
    assert.ok(r3d.includes(`wearKind('${kind}'`), `${s.id}: render3d draws no ${kind}`);
    assert.match(html, new RegExp(`\\n    ${kind}: \\(?c`), `${s.id}: the shop picture draws no ${kind}`);
    assert.ok(colors.length >= 1 && colors.length <= 2, s.id);
    for (const c of colors) {
      assert.ok(Number.isInteger(c) && c >= 0 && c <= 0xffffff, `${s.id}: color ${c}`);
      const d = Math.hypot((c >> 16) - red[0], ((c >> 8) & 255) - red[1], (c & 255) - red[2]);
      assert.ok(d > 60, `${s.id}: what it wears is too close to the warning red (${d.toFixed(0)})`);
    }
  }
});

test('a paid skin also sells for gems: owned and paid once, refused when short, already owned, or not for gems', () => {
  const mint = S.SKINS.find(s => s.id === 'mint');
  assert.ok(mint.gems > 0 && mint.product, 'mint has both a product and a gem price');
  const w = Object.assign(S.emptyWallet(), { gems: mint.gems + 5 });
  const bought = S.buySkin(w, 'mint');
  assert.equal(bought.gems, 5); assert.deepEqual(bought.owned, ['mint']);
  assert.equal(w.gems, mint.gems + 5, 'input wallet is not mutated');
  assert.equal(S.buySkin(bought, 'mint'), null, 'already owned');
  assert.equal(S.buySkin(Object.assign(S.emptyWallet(), { gems: mint.gems - 1 }), 'mint'), null, 'gems short');
  assert.equal(S.buySkin(Object.assign(S.emptyWallet(), { gems: 9999 }), 'candy'), null, 'a level skin is earned, never bought');
  assert.equal(S.buySkin(Object.assign(S.emptyWallet(), { gems: 9999 }), 'nope'), null);
  for (const s of S.SKINS.filter(k => k.product)) assert.ok(s.gems >= 300, s.id + ' costs real gems');
});

test('summoning circles: bought with gems once, the level one is granted not sold, wearing toggles, junk is dropped', () => {
  const buyable = S.CIRCLES.find(c => c.gems), earned = S.CIRCLES.find(c => c.level);
  let w = Object.assign(S.emptyWallet(), { gems: buyable.gems });
  assert.equal(w.circle, '', 'nothing worn at first');
  assert.equal(S.buyCircle(w, earned.id), null, 'the level circle is not sold');
  w = S.buyCircle(w, buyable.id);
  assert.deepEqual([w.gems, w.circles], [0, [buyable.id]]);
  assert.equal(S.buyCircle(Object.assign({}, w, { gems: 999 }), buyable.id), null, 'already owned');
  assert.equal(S.wearCircle(w, earned.id).circle, '', 'cannot wear one not owned');
  w = S.wearCircle(w, buyable.id);
  assert.equal(w.circle, buyable.id);
  assert.equal(S.wearCircle(w, buyable.id).circle, '', 'wearing the worn one takes it off');
  assert.deepEqual(S.dueCircles(w, earned.level - 1), []);
  assert.deepEqual(S.dueCircles(w, earned.level), [earned.id]);
  w = S.grantCircle(S.grantCircle(w, earned.id), earned.id);
  assert.deepEqual(w.circles, [buyable.id, earned.id], 'granted once');
  const n = S.normalize(Object.assign({}, w, { circles: w.circles.concat('nope', 3), circle: 'nope' }));
  assert.deepEqual([n.circles, n.circle], [[buyable.id, earned.id], ''], 'unknown ids dropped, a bad worn id falls back to none');
  const kept = S.applyEntitlements(w, []);
  assert.deepEqual([kept.circles, kept.circle], [w.circles, w.circle], 'an App Store refresh never touches circles');
  for (const c of S.CIRCLES) assert.ok(c.desc && c.name && (c.gems || c.level), c.id);
});

test('the car skin sells for gems only and stays owned when App Store entitlements are rebuilt', () => {
  const car = S.SKINS.find(s => s.id === 'car');
  assert.ok(car && !car.product && car.gems && car.car);
  assert.equal(S.buySkin(Object.assign(S.emptyWallet(), { gems: car.gems - 1 }), 'car'), null);
  let w = S.buySkin(Object.assign(S.emptyWallet(), { gems: car.gems }), 'car');
  assert.equal(w.gems, 0); assert.ok(w.owned.includes('car'));
  w = S.applyEntitlements(S.equip(w, 'car'), []);
  assert.ok(w.owned.includes('car')); assert.equal(w.equipped, 'car');
});

test('a skin with a three-view sheet has its side and back packed beside its picture and its face spots', () => {
  const sandbox = {}; require('node:vm').runInNewContext(require('node:fs').readFileSync(require('node:path').join(__dirname, '../www/skin-art.js'), 'utf8'), sandbox);
  const { DuskSkinArt: art, DuskSkinFace: face, DuskSkinTurn: turn } = sandbox;
  assert.ok(Object.keys(turn).includes('sports'));
  for (const [id, t] of Object.entries(turn)) {
    assert.ok(art[id] && face[id] && face[id].length === 7, id);
    for (const v of ['side', 'back']) assert.match(t[v], /^data:image\/webp;base64,[A-Za-z0-9+/=]{2000,}$/, `${id}.${v}`);
    assert.ok(S.SKINS.some(s => s.art === id), id + ': a skin wears it');
  }
});

test('event gifts: gems at 5 and 10 stars, each once for good, all at once when late, kept by save and load', () => {
  const G = require('../www/stages.js').EVENT_GIFTS, take = (w, n, ev = 'xmas') => S.takeEventGifts(w, ev, n, G);
  assert.deepEqual(G, [[5, 50], [10, 100]]);
  const w0 = S.emptyWallet();
  assert.equal(take(w0, 4).gems, 0); assert.equal(take(w0, 4).wallet, w0);
  const a = take(w0, 5); assert.deepEqual([a.gems, a.wallet.gems], [50, 50]);
  const back = S.normalize(JSON.parse(JSON.stringify(a.wallet)));
  assert.equal(take(back, 9).gems, 0, 'the first gift is not paid twice');
  assert.deepEqual([take(back, 10).gems, take(back, 10).wallet.gems], [100, 150]);
  assert.equal(take(w0, 30).gems, 150, 'stars won before the gifts existed');
  assert.equal(take(take(w0, 30).wallet, 5, 'cherry').gems, 50, 'each event has its own');
  assert.deepEqual(S.normalize({}).eventGifts, [], 'a save from before the gifts');
});
