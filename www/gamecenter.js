// Game Center (the app only): the weekly cup's score goes to Apple's recurring weekly leaderboard too, and the ranking
// screen can open Apple's sheet. Sign-in happens at launch in the app (SceneDelegate.swift GameCenterPlugin).
// Nothing here waits on Game Center: every call is fire-and-forget and does nothing in a browser or in tests.
(function (root) {
  'use strict';
  const cap = root.Capacitor;
  const native = !!(cap && cap.isNativePlatform && cap.isNativePlatform() && cap.nativePromise);
  // The id of the recurring weekly leaderboard made in App Store Connect (Monday 00:00 KST, one week, 0..1,000,000).
  const WEEKLY = 'weekly_cup';
  const call = (method, args) => (native ? cap.nativePromise('GameCenter', method, args || {}) : Promise.resolve(null));
  const api = {
    get available() { return native; },
    async signedIn() { try { const r = await call('status'); return !!(r && r.signedIn); } catch (e) { return false; } },
    submitCup(score) { if (native && score > 0) call('submit', { leaderboard: WEEKLY, score: Math.min(1000000, Math.round(score)) }).catch(() => {}); },
    async show() { try { const r = await call('show', { leaderboard: WEEKLY }); return !!(r && r.shown); } catch (e) { return false; } },
  };
  root.DuskGameCenter = api;
})(this);
