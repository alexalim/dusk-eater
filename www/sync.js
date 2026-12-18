// Merge rules for cloud save. Pure functions: a device's save and the account's save in, one save out.
// A save is { stars: {levelId: 0..3}, best: {levelId: score}, wallet, updatedAt (ms), syncedAt (ms|null) }.
(function (root) {
  'use strict';
  const S = root.DuskShop || (typeof require !== 'undefined' ? require('./shop.js') : null);

  const maxEach = (a, b) => {
    const out = Object.assign({}, a);
    for (const [k, v] of Object.entries(b || {})) if (Number.isFinite(v) && !(out[k] >= v)) out[k] = v;
    return out;
  };
  const union = (a, b) => [...new Set([].concat(a || [], b || []))];

  // Stars and best scores only ever go up, so the higher value wins per level.
  // Wallet: skins owned, credited purchases and dex entries are unions (a purchase is never credited twice per account).
  // Gems are spent and earned, so they cannot be added or maxed forever:
  //  - a device that has never synced (a fresh install, or play before signing in) takes the larger
  //    of the two, so neither side's gems are lost and nothing is double-counted;
  //  - after that, the save changed most recently wins.
  function merge(device, account) {
    if (!account) return Object.assign({}, device);
    const dw = S.normalize(device.wallet), aw = S.normalize(account.wallet);
    const deviceNewer = (device.updatedAt || 0) >= (account.updatedAt || 0);
    const firstLink = !device.syncedAt;
    const newer = deviceNewer ? dw : aw;
    const wallet = S.normalize({
      gems: firstLink ? Math.max(dw.gems, aw.gems) : newer.gems,
      owned: union(dw.owned, aw.owned),
      equipped: newer.equipped,
      circles: union(dw.circles, aw.circles), // summoning circles: bought or earned once per account
      circle: newer.circle,
      credited: union(aw.credited, dw.credited),
      pending: dw.pending, // boost gems held for a run on this device only
      dex: union(aw.dex, dw.dex), // a dex reward taken on either device stays taken
      dexClaimed: union(aw.dexClaimed, dw.dexClaimed),
      stats: maxEach(aw.stats, dw.stats), // records only grow; max never counts a run twice
      badges: union(aw.badges, dw.badges), // like dex rewards: claimed once per account
      // tickets are spent and earned like gems; the check-in and today's challenges follow the save that went further
      tickets: firstLink ? maxEach(aw.tickets, dw.tickets) : newer.tickets,
      pendingTickets: dw.pendingTickets,
      daily: (dw.daily.last > aw.daily.last || (dw.daily.last === aw.daily.last && dw.daily.n >= aw.daily.n)) ? dw.daily : aw.daily,
      challenge: dw.challenge.date !== aw.challenge.date ? (dw.challenge.date > aw.challenge.date ? dw.challenge : aw.challenge) : newer.challenge,
      // the monthly quest: the later month, or within a month the save with more points; a badge won anywhere stays won
      monthly: dw.monthly.month !== aw.monthly.month ? (dw.monthly.month > aw.monthly.month ? dw.monthly : aw.monthly)
        : { month: dw.monthly.month, points: Math.max(dw.monthly.points, aw.monthly.points), claimed: dw.monthly.claimed || aw.monthly.claimed },
      monthBadges: union(aw.monthBadges, dw.monthBadges),
      eventGifts: union(aw.eventGifts, dw.eventGifts), // an event's gem gift taken on either device stays taken
      hearts: dw.hearts, // hearts refill on each device's own clock
    });
    return {
      stars: maxEach(account.stars, device.stars),
      best: maxEach(account.best, device.best),
      wallet,
      updatedAt: Math.max(device.updatedAt || 0, account.updatedAt || 0),
    };
  }

  // Levels whose best score went up compared with what the account already has (to submit for rankings).
  function newBests(device, account) {
    const had = (account && account.best) || {};
    return Object.entries(device.best || {}).filter(([k, v]) => !(had[k] >= v)).map(([level, score]) => ({ level, score }));
  }

  const FRIEND_CODE = /^[0-9A-F]{6}$/;
  const cleanCode = s => String(s || '').trim().toUpperCase();
  const isFriendCode = s => FRIEND_CODE.test(cleanCode(s));
  const cleanNickname = s => String(s || '').replace(/\s+/g, ' ').trim().slice(0, 12).trim();
  // Nicknames show on a board everyone sees: no swear words, no links, no pretending to be the game. A short list, read
  // with spaces, dots and digits taken out ("시 발", "s.e.x"); the server keeps the length rule.
  const BAD = ['시발', '씨발', 'ㅅㅂ', 'ㅆㅂ', '병신', 'ㅂㅅ', '좆', '존나', 'ㅈㄴ', '개새', '새끼', '썅', '미친놈', '미친년', '닥쳐', '애미', '애비',
    '느금', '니엄마', '보지', '자지', '섹스', '야동', '창녀', '걸레', '장애인', '틀딱', '한남', '김치녀', '일베', '운영자', '관리자', 'gm',
    'fuck', 'shit', 'bitch', 'sex', 'porn', 'nigg', 'dick', 'pussy', 'admin', 'http', 'www', '.com'];
  const nicknameOk = s => { const t = String(s || '').toLowerCase(), squeezed = t.replace(/[\s.\-_0-9]/g, ''); return !!t && !BAD.some(w => squeezed.includes(w) || t.includes(w)); };

  const api = { merge, newBests, isFriendCode, cleanCode, cleanNickname, nicknameOk };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DuskSync = api;
})(this);
