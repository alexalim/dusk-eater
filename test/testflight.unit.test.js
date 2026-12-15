// Unit layer: the steps of tools/testflight/send.js against a stand-in for Apple's API (no network).
const test = require('node:test'), assert = require('node:assert/strict'), crypto = require('crypto');
const { token, deliver } = require('../tools/testflight/send.js');

function apple({ states = ['VALID'], external = 'READY_FOR_BETA_SUBMISSION', internal = false, drops = false } = {}) {
  const calls = []; let seen = 0, joined = false, state = external;
  const api = async (method, url, body) => {
    calls.push(`${method} ${url.split('?')[0]}`);
    if (method === 'GET' && url.startsWith('/v1/betaGroups')) return { data: [{ id: 'G', attributes: { name: 'testers', isInternalGroup: internal } }] };
    if (method === 'GET' && url.startsWith('/v1/builds?')) {
      if (url.includes('betaGroups')) return { data: joined && !drops ? [{ id: 'B' }] : [] };
      const st = states[Math.min(seen++, states.length - 1)];
      return { data: st ? [{ id: 'B', attributes: { processingState: st } }] : [] };
    }
    if (method === 'GET' && url.includes('betaBuildLocalizations')) return { data: [{ id: 'L', attributes: { locale: 'ko', whatsNew: null } }] };
    if (url.endsWith('/buildBetaDetail')) return { data: { id: 'D', attributes: { externalBuildState: state, autoNotifyEnabled: true } } };
    if (url.endsWith('/relationships/builds')) joined = true;
    if (url === '/v1/betaAppReviewSubmissions') state = 'WAITING_FOR_BETA_REVIEW';
    if (method === 'PATCH') assert.equal(body.data.attributes.whatsNew, 'hi');
    return {};
  };
  return { api, calls };
}
const run = (a, more) => deliver({ api: a.api, app: '1', build: '9', group: 'testers', notes: 'hi', log() {}, sleep: async () => {}, ...more });

test('send: waits for processing, writes the notes, adds the group and submits', async () => {
  const a = apple({ states: [null, 'PROCESSING', 'VALID'] });
  assert.equal(await run(a), 'WAITING_FOR_BETA_REVIEW');
  for (const c of ['PATCH /v1/betaBuildLocalizations/L', 'POST /v1/betaGroups/G/relationships/builds', 'POST /v1/betaAppReviewSubmissions']) assert.ok(a.calls.includes(c), c);
});

test('send: a build already in testing is not submitted again', async () => {
  const a = apple({ external: 'IN_BETA_TESTING' });
  assert.equal(await run(a), 'IN_BETA_TESTING');
  assert.ok(!a.calls.includes('POST /v1/betaAppReviewSubmissions'));
});

test('send: fails loudly on a broken build, a wait that runs out, an internal group and a group that did not take', async () => {
  await assert.rejects(run(apple({ states: ['INVALID'] })), /could not process/);
  await assert.rejects(run(apple({ states: ['PROCESSING'] }), { tries: 3 }), /still PROCESSING/);
  await assert.rejects(run(apple({ internal: true })), /no external group/);
  await assert.rejects(run(apple({ drops: true })), /did not stay/);
});

test('send: the API token is a valid ES256 signature', () => {
  const { privateKey, publicKey } = crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' });
  const [h, p, s] = token(privateKey, 'k', 'i', 1000).split('.');
  assert.ok(crypto.verify('sha256', Buffer.from(`${h}.${p}`), { key: publicKey, dsaEncoding: 'ieee-p1363' }, Buffer.from(s, 'base64url')));
  assert.equal(JSON.parse(Buffer.from(p, 'base64url')).exp, 1600);
});
