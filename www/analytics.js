// Play analytics (QA report, item 4): first-run drop-off, tutorial steps, level results and JS errors, sent in small
// batches to the game's own Supabase (supabase/migrations/0004_events.sql, write-only). No third party, no account id:
// a random install id kept on the phone. It never slows the game: track() only queues, sending happens later and
// any failure (offline, the table not set up yet) is dropped silently.
// Only the iOS app sends. The browser preview and every automated test load the same config, so they would write
// to the live table; tests can pass __DUSK_TEST__.analytics = { send(batch) } to see what would be sent.
(function (root) {
  'use strict';
  const NAMES = ['open', 'onboard', 'daily', 'tutorial', 'start', 'end', 'quit', 'error', 'story', 'unlock', 'hearts_out']; // the last three: 0005
  const MAX_BATCH = 50, FLUSH_MS = 20000, MAX_QUEUE = 200;

  // Pure: the request body for one batch (what log_events takes).
  function body(install, build, tf, events) {
    return { p_install: install, p_build: build | 0, p_tf: !!tf, p_events: events.slice(0, MAX_BATCH) };
  }
  // Pure: an event as queued, or null when its name is not on the list.
  function make(name, data, now) {
    if (NAMES.indexOf(name) < 0) return null;
    const d = {};
    for (const k in data || {}) {
      const v = data[k];
      if (typeof v === 'number' && isFinite(v)) d[k] = Math.round(v * 100) / 100;
      else if (typeof v === 'boolean') d[k] = v;
      else if (typeof v === 'string') d[k] = v.slice(0, 200);
    }
    return { n: name, t: Math.round(now), d };
  }
  const newId = () => (root.crypto && root.crypto.randomUUID ? root.crypto.randomUUID()
    : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => ((Math.random() * 16) | (c === 'y' ? 8 : 0)).toString(16)));

  const api = { NAMES, body, make, track() {}, setBuild() {}, flush() {} };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

  const T = root.__DUSK_TEST__;
  const cap = root.Capacitor, native = !!(cap && cap.isNativePlatform && cap.isNativePlatform());
  const cfg = root.DuskConfig;
  const sink = T ? (T.analytics || null) : native && cfg ? {
    send(b, last) {
      return fetch(cfg.supabaseUrl + '/rest/v1/rpc/log_events', {
        method: 'POST', keepalive: !!last,
        // the apikey header alone runs the call as a guest (anon); a publishable key is not a JWT, so no Bearer
        headers: { 'Content-Type': 'application/json', apikey: cfg.supabaseKey },
        body: JSON.stringify(b),
      });
    },
  } : null;
  if (!sink) { root.DuskAnalytics = api; return; }

  let install = '';
  try { install = localStorage.getItem('dusk-install') || ''; if (!install) { install = newId(); localStorage.setItem('dusk-install', install); } }
  catch (e) { install = newId(); }
  let build = 0, tf = false, queue = [], sending = false;

  api.setBuild = (b, isTf) => { build = +b || 0; tf = !!isTf; };
  api.track = (name, data) => {
    try {
      const e = make(name, data, Date.now());
      if (!e) return;
      queue.push(e);
      if (queue.length > MAX_QUEUE) queue = queue.slice(-MAX_QUEUE);
      if (queue.length >= MAX_BATCH) api.flush();
    } catch (err) { /* analytics never breaks the game */ }
  };
  api.flush = last => {
    if (sending || !queue.length) return;
    const batch = queue.splice(0, MAX_BATCH);
    sending = true;
    Promise.resolve().then(() => sink.send(body(install, build, tf, batch), last))
      .catch(() => {}).then(() => { sending = false; });
  };
  setInterval(() => api.flush(), FLUSH_MS);
  root.document.addEventListener('visibilitychange', () => { if (root.document.hidden) api.flush(true); });

  // JS errors, the crash report of a web game: message, file and line only.
  let errors = 0;
  const err = (msg, src, line) => {
    if (++errors > 20) return; // one broken frame loop must not flood the table
    api.track('error', { msg: String(msg || ''), src: String(src || '').split('/').pop(), line: +line || 0 });
  };
  root.addEventListener('error', e => err(e.message, e.filename, e.lineno));
  root.addEventListener('unhandledrejection', e => err(e.reason && (e.reason.message || e.reason), 'promise', 0));

  root.DuskAnalytics = api;
})(this);
