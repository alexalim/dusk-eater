// Features open one at a time as the ladder is cleared, each with a line from Dusk (tester, after looking at a game
// that unlocks its tabs step by step: a first screen with one button, then one new thing per step). Whether a feature
// is open is worked out from the levels cleared, so nothing new is saved and a cloud restore opens the same things;
// only "already announced" is remembered, by the page. Pure functions, no DOM.
(function (root) {
  'use strict';

  // after: the ladder levels cleared before it opens. ico: img/ui/<ico>.svg. mood: Dusk's face for the line.
  const FEATURES = [
    { id: 'dex', after: 1, name: '도감', ico: 'book', mood: 'excited', say: '먹은 친구들이 여기 모였어! 도감에서 다시 만날 수 있어.' },
    { id: 'missions', after: 2, name: '미션', ico: 'check', mood: 'determined', say: '오늘 할 일이 생겼어! 다 하면 선물을 받아.' },
    { id: 'boosts', after: 3, name: '부스터', ico: 'bolt', mood: 'excited', say: '출발 전에 힘을 빌릴 수 있어! 지도에서 골라 봐.' },
    { id: 'events', after: 3, name: '이벤트', ico: 'party', mood: 'surprised', say: '특별한 마을이 열렸대! 지도 위 탭에서 갈 수 있어.' },
    { id: 'shop', after: 5, name: '상점', ico: 'bag', mood: 'happy', say: '보석으로 옷을 갈아입을 수 있어! 상점에 들러 봐.' },
    { id: 'badges', after: 8, name: '배지', ico: 'medal', mood: 'happy', say: '그동안 해낸 것들이 배지가 됐어! 하나씩 모아 보자.' },
    // Ranking only: the account chip is there from the start, so a player who reinstalled can sign in and get their
    // progress back without replaying ten levels.
    { id: 'ranking', after: 10, name: '랭킹', ico: 'trophy', mood: 'determined', say: '매주 모두 같은 맵에서 겨뤄! 지도에서 주간 대회를 눌러 봐.' },
  ];
  const byId = Object.fromEntries(FEATURES.map(f => [f.id, f]));

  // Ladder levels cleared: levels open in order, so the count of cleared ones is how far the player got.
  const cleared = (stages, best) => stages.filter(s => (best[s.id] || 0) > 0).length;
  const isOpen = (id, n) => n >= byId[id].after;
  // Open features not yet announced, in the order they open.
  const due = (n, seen) => FEATURES.filter(f => n >= f.after && !seen.includes(f.id));

  const api = { FEATURES, cleared, isOpen, due };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DuskUnlock = api;
})(this);
