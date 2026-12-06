// Layer: Unit — which features are open after how many ladder levels, from www/unlock.js, no DOM.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const U = require('../www/unlock.js');
const St = require('../www/stages.js');

test('a new player has nothing extra; each feature opens on its level and stays open', () => {
  assert.deepEqual(U.due(0, []), []);
  for (const f of U.FEATURES) {
    assert.equal(U.isOpen(f.id, f.after - 1), false, `${f.id} closed one level early`);
    assert.equal(U.isOpen(f.id, f.after), true, `${f.id} open on its level`);
    assert.equal(U.isOpen(f.id, 260), true);
  }
});

test('the agreed order: book 1, missions 2, boosts and events 3, shop 5, badges 8, ranking 10', () => {
  assert.deepEqual(Object.fromEntries(U.FEATURES.map(f => [f.id, f.after])),
    { dex: 1, missions: 2, boosts: 3, events: 3, shop: 5, badges: 8, ranking: 10 });
});

test('due lists what opened and was not yet announced, in order; announced ones are not repeated', () => {
  assert.deepEqual(U.due(3, ['dex']).map(f => f.id), ['missions', 'boosts', 'events']);
  assert.deepEqual(U.due(3, ['dex', 'missions', 'boosts', 'events']), []);
  assert.deepEqual(U.due(10, U.FEATURES.map(f => f.id)), []);
});

test('levels cleared counts ladder levels with a star', () => {
  const ids = St.STAGES.slice(0, 4);
  assert.equal(U.cleared(St.STAGES, {}), 0);
  assert.equal(U.cleared(St.STAGES, { [ids[0].id]: 2, [ids[1].id]: 1, [ids[2].id]: 0 }), 2);
});

test("every feature has an icon that exists and a short line in Dusk's voice", () => {
  for (const f of U.FEATURES) {
    assert.ok(fs.existsSync(path.join(__dirname, '../www/img/ui', `${f.ico}.svg`)), f.ico);
    assert.ok(fs.existsSync(path.join(__dirname, '../www/img/ui', `face-${f.mood}.svg`)), f.mood);
    assert.ok(f.say.length >= 10 && f.say.length <= 40, `${f.id}: fits the bubble (${f.say.length})`);
  }
});
