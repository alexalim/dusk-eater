// Layer: Unit — play-heart rules from www/shop.js (spend, refill over time, daily fill, gem refill), no store or DOM.
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../www/shop.js');

const { max, every, refillGems } = S.HEARTS;
const T0 = 1_700_000_000_000, DAY = '2026-12-01';
const spendN = (w, k, now = T0) => { for (let i = 0; i < k; i++) w = S.spendHeart(w, now, DAY); return w; };

test('a new wallet, and a save from before hearts, start full', () => {
  assert.equal(S.emptyWallet().hearts.n, max);
  assert.equal(S.normalize({ gems: 3 }).hearts.n, max);
});

test('each run costs one heart; with none left a run cannot start', () => {
  let w = spendN(S.emptyWallet(), max);
  assert.equal(w.hearts.n, 0);
  assert.equal(S.spendHeart(w, T0, DAY), null);
});

test('one heart comes back per interval, never past the max', () => {
  let w = spendN(S.emptyWallet(), 3);
  assert.equal(S.heartsNow(w, T0 + every - 1, DAY).hearts.n, max - 3);
  assert.equal(S.heartsNow(w, T0 + every, DAY).hearts.n, max - 2);
  assert.equal(S.heartWait(S.heartsNow(w, T0 + every + 1000, DAY), T0 + every + 1000), every - 1000, 'the next one keeps its own clock');
  assert.equal(S.heartsNow(w, T0 + every * 10, DAY).hearts.n, max);
});

test('the first visit of a new day fills every heart', () => {
  const w = spendN(S.emptyWallet(), max);
  assert.equal(S.heartsNow(w, T0 + 1000, '2026-12-02').hearts.n, max);
  assert.equal(S.heartsNow(w, T0 + 1000, DAY).hearts.n, 0, 'same day: still empty');
});

test('a clock set back takes nothing away and restarts the wait', () => {
  const w = spendN(S.emptyWallet(), 2);
  const back = S.heartsNow(w, T0 - 3600_000, DAY);
  assert.equal(back.hearts.n, max - 2);
  assert.equal(S.heartWait(back, T0 - 3600_000), every);
});

test('gems buy a full set of hearts, only when not full and affordable', () => {
  let w = Object.assign(spendN(S.emptyWallet(), 4), { gems: refillGems + 5 });
  const r = S.refillHearts(w, T0, DAY);
  assert.deepEqual([r.hearts.n, r.gems], [max, 5]);
  assert.equal(S.refillHearts(r, T0, DAY), null, 'already full');
  assert.equal(S.refillHearts(Object.assign({}, w, { gems: refillGems - 1 }), T0, DAY), null, 'too few gems');
});
