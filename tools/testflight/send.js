// Sends an uploaded build to the external testers: waits until Apple has processed it, writes the Korean test notes
// (tools/testflight/notes.txt), adds the group and submits the build for beta review when it needs one. Safe to run
// again: every step first looks at what is already there. Run by .github/workflows/testflight-send.yml.
//   env: ASC_KEY_P8, ASC_KEY_ID, ASC_ISSUER_ID, APP_ID, BUILD, GROUP
'use strict';
const crypto = require('crypto'), fs = require('fs'), path = require('path');

const b64 = v => Buffer.from(JSON.stringify(v)).toString('base64url');
function token(key, kid, iss, now = Math.floor(Date.now() / 1000)) {
  const head = `${b64({ alg: 'ES256', kid, typ: 'JWT' })}.${b64({ iss, iat: now, exp: now + 600, aud: 'appstoreconnect-v1' })}`;
  return `${head}.${crypto.sign('sha256', Buffer.from(head), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
}

// Signed per request: Apple's tokens live 20 minutes at most and the wait for processing can be longer.
function client(key, kid, iss) {
  return async (method, url, body) => {
    const res = await fetch('https://api.appstoreconnect.apple.com' + url, {
      method, headers: { Authorization: `Bearer ${token(key, kid, iss)}`, 'Content-Type': 'application/json' }, body: body && JSON.stringify(body),
    });
    const text = await res.text();
    if (!res.ok) {
      let why = ''; try { why = JSON.parse(text).errors.map(e => `${e.code}: ${e.detail}`).join('; '); } catch (e) { /* no JSON body */ }
      throw new Error(`${method} ${url.split('?')[0]} -> ${res.status} ${why}`);
    }
    return text ? JSON.parse(text) : {};
  };
}

async function deliver({ api, app, build, group, notes, log = console.log, sleep = ms => new Promise(r => setTimeout(r, ms)), tries = 60 }) {
  if (!notes.trim()) throw new Error('the test notes are empty');
  const q = o => new URLSearchParams(o).toString();

  const groups = (await api('GET', '/v1/betaGroups?' + q({ 'filter[app]': app, limit: 200 }))).data;
  const to = groups.find(g => g.attributes.name === group && !g.attributes.isInternalGroup);
  if (!to) throw new Error('no external group with that name');

  let b;
  for (let i = 0; ; i++) {
    b = (await api('GET', '/v1/builds?' + q({ 'filter[app]': app, 'filter[version]': build, 'filter[preReleaseVersion.platform]': 'IOS', sort: '-uploadedDate', limit: 1 }))).data[0];
    const st = b ? b.attributes.processingState : 'not listed yet';
    if (st === 'VALID') break;
    if (st === 'FAILED' || st === 'INVALID') throw new Error(`Apple could not process build ${build}: ${st}`);
    if (i + 1 >= tries) throw new Error(`build ${build} is still ${st}; run this workflow again later`);
    log(`build ${build}: ${st}`); await sleep(30000);
  }

  const texts = (await api('GET', `/v1/builds/${b.id}/betaBuildLocalizations?limit=50`)).data, ko = texts.find(t => t.attributes.locale === 'ko');
  if (!ko) await api('POST', '/v1/betaBuildLocalizations', { data: { type: 'betaBuildLocalizations', attributes: { locale: 'ko', whatsNew: notes }, relationships: { build: { data: { type: 'builds', id: b.id } } } } });
  else if (ko.attributes.whatsNew !== notes) await api('PATCH', `/v1/betaBuildLocalizations/${ko.id}`, { data: { type: 'betaBuildLocalizations', id: ko.id, attributes: { whatsNew: notes } } });

  const detail = async () => (await api('GET', `/v1/builds/${b.id}/buildBetaDetail`)).data;
  const d = await detail();
  if (d.attributes.externalBuildState === 'MISSING_EXPORT_COMPLIANCE') throw new Error('the build waits for its export compliance answer in App Store Connect');
  if (!d.attributes.autoNotifyEnabled) await api('PATCH', `/v1/buildBetaDetails/${d.id}`, { data: { type: 'buildBetaDetails', id: d.id, attributes: { autoNotifyEnabled: true } } });

  await api('POST', `/v1/betaGroups/${to.id}/relationships/builds`, { data: [{ type: 'builds', id: b.id }] });
  if ((await detail()).attributes.externalBuildState === 'READY_FOR_BETA_SUBMISSION') {
    await api('POST', '/v1/betaAppReviewSubmissions', { data: { type: 'betaAppReviewSubmissions', relationships: { build: { data: { type: 'builds', id: b.id } } } } });
  }

  // Look again instead of trusting the calls: on the web page the first submit has quietly not taken.
  const inGroup = (await api('GET', '/v1/builds?' + q({ 'filter[betaGroups]': to.id, 'filter[version]': build, limit: 10 }))).data.some(x => x.id === b.id);
  if (!inGroup) throw new Error(`build ${build} did not stay in the group`);
  const state = (await detail()).attributes.externalBuildState;
  if (state === 'READY_FOR_BETA_SUBMISSION') throw new Error(`build ${build} is in the group but was not submitted`);
  log(`build ${build}: in the external group, ${state}`);
  return state;
}

module.exports = { token, deliver };
if (require.main === module) {
  const e = process.env, notes = fs.readFileSync(path.join(__dirname, 'notes.txt'), 'utf8').trim();
  for (const k of ['ASC_KEY_P8', 'ASC_KEY_ID', 'ASC_ISSUER_ID', 'APP_ID', 'BUILD', 'GROUP']) if (!e[k]) { console.error(`::error::${k} is missing`); process.exit(1); }
  if (!/^\d+$/.test(e.BUILD)) { console.error('::error::BUILD must be a number'); process.exit(1); }
  deliver({ api: client(e.ASC_KEY_P8, e.ASC_KEY_ID, e.ASC_ISSUER_ID), app: e.APP_ID, build: e.BUILD, group: e.GROUP, notes })
    .catch(err => { console.error(`::error::${err.message}`); process.exit(1); });
}
