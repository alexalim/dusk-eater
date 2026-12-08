// Layer: Unit — the pure parts of www/analytics.js: which events are kept, how their data is cleaned, the request body.
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('../www/analytics.js');

test('the allowlist matches the server (the latest migration that defines log_events)', () => {
  const fs = require('node:fs'), path = require('node:path'), dir = path.join(__dirname, '../supabase/migrations');
  const sql = fs.readdirSync(dir).sort().map(f => fs.readFileSync(path.join(dir, f), 'utf8')).filter(s => /function public\.log_events/.test(s)).pop();
  const server = sql.match(/e->>'n' in \(([^)]*)\)/)[1].match(/'([a-z_]+)'/g).map(s => s.slice(1, -1));
  assert.deepEqual([...A.NAMES].sort(), server.sort());
});

test('unknown names are dropped; data keeps only numbers, booleans and short strings', () => {
  assert.equal(A.make('buy_everything', {}, 1), null);
  const e = A.make('end', { level: 'L1', stars: 2, cleared: true, size: 3.14159, bad: NaN, obj: { a: 1 }, fn() {}, long: 'x'.repeat(500) }, 1700000000000.4);
  assert.deepEqual(Object.keys(e), ['n', 't', 'd']);
  assert.equal(e.n, 'end'); assert.equal(e.t, 1700000000000);
  assert.deepEqual(e.d, { level: 'L1', stars: 2, cleared: true, size: 3.14, long: 'x'.repeat(200) });
});

test('a batch is capped at 50 and carries install, build and the TestFlight flag', () => {
  const evs = Array.from({ length: 70 }, (_, i) => A.make('open', { i }, 1700000000000));
  const b = A.body('0000aaaa-0000-0000-0000-00000000c4ec', '123', 1, evs);
  assert.equal(b.p_events.length, 50);
  assert.deepEqual([b.p_install, b.p_build, b.p_tf], ['0000aaaa-0000-0000-0000-00000000c4ec', 123, true]);
});

test('in node the tracker is inert (no network from tests)', () => {
  assert.doesNotThrow(() => { A.track('open', {}); A.flush(); A.setBuild(1, true); });
});
