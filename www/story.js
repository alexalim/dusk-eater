// The story (tester: "서사 있는 스토리로 진행"; draft E, "그림자 친구들의 편지"): everything in the world has a shadow
// friend who never got to say thank you. Dusk, a postman ghost, gathers their thanks as shade letters (a book entry is a
// letter: swallow a thing and its shadow hands one over) and carries them to one reader per chapter.
// Seven chapters over the ladder's regions, in map order. Each opens and closes with a few panels (index.html #story).
// A panel: { pic, who, text }. pic: 'ghost:<eat|cheer|hold>' (the painted character), 'map:<theme>' (the map's
// painting), 'dex:<id>' (a book picture). who: the speaker's name ('' for the narrator). art: a painted scene,
// img/story/<art>.webp (docs/art-requests.md); until it is painted, pic stands in.
(function (root) {
  const St = root.DuskStages || (typeof require !== 'undefined' && require('./stages.js'));
  const Dex = root.DuskDex || (typeof require !== 'undefined' && require('./dex.js'));
  const LETTERS = root.DuskLetters || (typeof require !== 'undefined' && require('./letters.js')) || {};

  const ME = '더스크';
  // Chapters (2026-12-15, tester: "각각의 이야기들이 좀 더 보강"): each opens with where Dusk is, who the letter is for and
  // why it matters to them, and the guardian of the place (the region's last boss); each closes with the delivery, what
  // it changes, and the thread to the next place. Five or six short panels a side.
  const CHAPTERS = [
    { n: 1, title: '동네', to: 'grandma', toName: '장보는 할머니', themes: ['town', 'city', 'oasis', 'hanok', 'campus'],
      intro: [
        { art: 's1-in', pic: 'ghost:hold', who: '', text: '세상 모든 것에는 그림자 친구가 하나씩 있어요. 그런데 그림자 친구들은 한 번도 "고마워"라고 말해 본 적이 없대요.' },
        { pic: 'ghost:eat', who: ME, text: '그럼 내가 전해 줄게! 그늘을 냠냠 먹으면 그림자 친구가 편지를 맡겨 주거든.' },
        { pic: 'dex:grandma', who: '', text: '첫 편지는 장보는 할머니께 가요. 할머니는 매일 아침 장바구니를 끌고 동네를 한 바퀴 도신대요.' },
        { pic: 'dex:grandma', who: '그림자 친구', text: '할머니는 혼자 사셔. 그래서 장바구니 그림자가 늘 옆에 붙어서 같이 걸었어.' },
        { pic: 'map:campus', who: '그림자 친구', text: '조심해. 캠퍼스엔 손전등을 든 호랑이 선생님이 순찰을 돌아. 그늘에 숨으면 괜찮아.' },
        { pic: 'ghost:hold', who: ME, text: '좋아, 동네 친구들 편지를 하나도 빠짐없이 모아서 가 보자!' },
      ],
      outro: [
        { art: 's1-out', pic: 'dex:grandma', who: '장보는 할머니', text: '어머나, 내 장바구니 그림자가 쓴 편지라고? "무거운 날에도 같이 걸어 줘서 고마워"…' },
        { pic: 'dex:grandma', who: '장보는 할머니', text: '나는 늘 혼자 걷는 줄 알았는데. 그동안 계속 같이 걸어 주고 있었구나.' },
        { pic: 'ghost:cheer', who: ME, text: '할머니가 웃었다! 편지 배달, 생각보다 훨씬 좋다.' },
        { pic: 'dex:grandma', who: '장보는 할머니', text: '고마워라, 우체부 양반. 내일부턴 장바구니한테도 인사하며 걸어야겠네.' },
        { pic: 'map:snow', who: '', text: '그때 차가운 바람에 편지 한 장이 날아왔어요. 눈 나라 아기 펭귄에게 가는 편지였어요.' },
      ] },
    { n: 2, title: '겨울', to: 'penguinchick', toName: '아기 펭귄', themes: ['snow', 'arctic', 'antarctic'],
      intro: [
        { art: 's2-in', pic: 'map:snow', who: '', text: '하얀 눈 나라에 도착했어요. 이곳 그림자들은 추워서 꼭 붙어 있어요.' },
        { pic: 'ghost:hold', who: ME, text: '으, 추워. 그래도 그늘은 시원하고 맛있다! 편지도 꽁꽁 잘 챙겨야지.' },
        { pic: 'dex:penguinchick', who: '', text: '아기 펭귄은 올겨울 처음으로 엄마 품을 떠나 혼자 서는 연습을 하고 있대요.' },
        { pic: 'dex:penguinchick', who: '그림자 친구', text: '아기가 넘어질 때마다 엄마 그림자가 몰래 받쳐 줬어. 그 얘기를 꼭 전하고 싶대.' },
        { pic: 'map:antarctic', who: '그림자 친구', text: '남극 기지엔 거대 황제펭귄이 버티고 있어. 충분히 커진 다음에 다가가야 해.' },
      ],
      outro: [
        { art: 's2-out', pic: 'dex:penguinchick', who: '아기 펭귄', text: '"추운 밤마다 꼭 붙어 있어 줘서 고마워." 엄마 그림자가 쓴 거야? 히히.' },
        { pic: 'dex:penguinchick', who: '아기 펭귄', text: '그래서 넘어져도 하나도 안 아팠구나! 나, 이제 혼자서도 잘 설 수 있어.' },
        { pic: 'ghost:cheer', who: ME, text: '따뜻해졌다! 눈 나라가 조금 덜 추운 것 같아.' },
        { pic: 'map:market', who: '', text: '얼음 위에 떡 냄새 나는 편지가 떨어져 있었어요. 북적북적한 거리에서 편지가 잔뜩 기다린대요.' },
      ] },
    { n: 3, title: '북적이는 거리', to: null, toName: '시장 떡집 사장님', themes: ['market', 'crossing', 'stadium', 'harbor', 'construction', 'park'],
      intro: [
        { art: 's3-in', pic: 'map:market', who: '', text: '시장, 교차로, 경기장… 사람이 많은 곳엔 그림자도 많아요. 편지도 많고요!' },
        { pic: 'ghost:eat', who: ME, text: '바쁘다 바빠! 가방이 벌써 무거워.' },
        { pic: 'map:market', who: '', text: '이번 편지는 시장 떡집 사장님께 가요. 삼십 년 동안 하루도 빠짐없이 새벽 네 시에 가게 불을 켜셨대요.' },
        { pic: 'map:market', who: '그림자 친구', text: '사장님은 요즘 가게를 접을까 고민하신대. 손님이 줄어서 힘이 빠지셨나 봐.' },
        { pic: 'map:park', who: '그림자 친구', text: '마지막 놀이공원엔 풍선 광대가 있어. 웃는 얼굴에 속지 말고 손전등을 피해!' },
        { pic: 'ghost:hold', who: ME, text: '그럼 더 서둘러야겠다. 이 편지가 사장님 힘이 되어 줄 거야.' },
      ],
      outro: [
        { art: 's3-out', pic: 'map:market', who: '떡집 사장님', text: '"새벽마다 불 켜고 떡 쪄 줘서 고마워." 우리 가게 그림자가… 아이고, 눈물 나네.' },
        { pic: 'map:market', who: '떡집 사장님', text: '불을 켤 때마다 그림자도 같이 깨어 있었구나. 그럼 내일도 켜야지, 우리 둘이.' },
        { pic: 'ghost:cheer', who: ME, text: '사장님이 떡 한 접시를 주셨다! 배달하길 정말 잘했어.' },
        { pic: 'map:beach', who: '', text: '편지 끝에 작은 모래가 묻어 있었어요. 다음은 바다 냄새가 나는 편지예요.' },
      ] },
    { n: 4, title: '바다', to: 'haenyeo', toName: '해녀 할머니', themes: ['beach', 'seabed'],
      intro: [
        { art: 's4-in', pic: 'map:beach', who: '', text: '파도 소리가 들려요. 바닷속 마을에도 그림자 친구들이 살고 있대요.' },
        { pic: 'ghost:hold', who: ME, text: '편지가 젖지 않게 꼭 안고 가야지. 첨벙!' },
        { pic: 'dex:haenyeo', who: '', text: '받는 분은 해녀 할머니. 오십 년 동안 숨을 참고 깊은 바다에 들어가셨대요.' },
        { pic: 'dex:haenyeo', who: '그림자 친구', text: '바닷속은 깜깜해서 그림자는 할머니를 놓칠까 봐 늘 마음을 졸였어.' },
        { pic: 'map:seabed', who: '그림자 친구', text: '바닷속 마을엔 용왕님이 계셔. 큰 빛을 피해서 그늘 따라 헤엄쳐!' },
      ],
      outro: [
        { art: 's4-out', pic: 'dex:haenyeo', who: '해녀 할머니', text: '"깊은 바다에서도 늘 무사히 돌아와 줘서 고마워." 숨비소리가 절로 나오네.' },
        { pic: 'dex:haenyeo', who: '해녀 할머니', text: '물 위로 올라올 때마다 발밑에 그림자가 먼저 와 있었지. 기다려 준 거였구나.' },
        { pic: 'ghost:cheer', who: ME, text: '할머니가 바다를 보며 오래오래 웃으셨다.' },
        { pic: 'map:desert', who: '', text: '마른 바람이 편지를 데려왔어요. 이번엔 해가 뜨거운 먼 땅으로 가요.' },
      ] },
    { n: 5, title: '먼 땅', to: 'scarecrow', toName: '허수아비', themes: ['desert', 'savanna', 'farm', 'playground'],
      intro: [
        { art: 's5-in', pic: 'map:savanna', who: '', text: '사막과 초원, 농장과 놀이터. 해가 아주 뜨거운 곳이에요.' },
        { pic: 'ghost:eat', who: ME, text: '그늘이 귀한 곳이니까 더 소중하게 먹어야지. 냠.' },
        { pic: 'dex:scarecrow', who: '', text: '받는 분은 농장의 허수아비. 비가 오나 해가 뜨나 한자리에서 밭을 지켜 왔대요.' },
        { pic: 'dex:scarecrow', who: '그림자 친구', text: '허수아비는 자기가 늘 혼자라고 생각해. 새들도 다 도망가 버리니까.' },
        { pic: 'map:playground', who: '그림자 친구', text: '놀이터엔 골목대장이 있어. 덩치가 커도 그늘에서 기다리면 기회가 와.' },
      ],
      outro: [
        { art: 's5-out', pic: 'dex:scarecrow', who: '허수아비', text: '"혼자 밭을 지켜 줘서 고마워." …나 혼자가 아니었구나.' },
        { pic: 'dex:scarecrow', who: '허수아비', text: '해가 질 때마다 길어지던 그게 너였구나. 날마다 나랑 같이 서 있었던 거야.' },
        { pic: 'ghost:cheer', who: ME, text: '허수아비 얼굴이 처음으로 활짝 펴졌다.' },
        { pic: 'map:nightmarket', who: '', text: '해가 지자 어디선가 축제 음악이 들려왔어요. 다음 편지는 불빛 사이에 있어요.' },
      ] },
    { n: 6, title: '밤 축제', to: 'raccoon', toName: '온천 너구리', themes: ['aquarium', 'onsen', 'nightmarket'],
      intro: [
        { art: 's6-in', pic: 'map:nightmarket', who: '', text: '반짝이는 수족관, 김이 오르는 온천, 북적이는 야시장. 밤 축제가 한창이에요.' },
        { pic: 'ghost:hold', who: ME, text: '불빛은 조금 무섭지만… 축제는 좋아!' },
        { pic: 'dex:raccoon', who: '', text: '받는 분은 온천 너구리. 날마다 손님들 등을 밀어 주고 물을 데우는 온천 지기래요.' },
        { pic: 'dex:raccoon', who: '그림자 친구', text: '너구리는 남들만 챙기느라 자기는 한 번도 온천에 들어가 본 적이 없대.' },
        { pic: 'map:nightmarket', who: '그림자 친구', text: '야시장엔 야시장 대장이 있어. 연등 불빛이 밝으니까 그늘을 잘 골라 다녀!' },
      ],
      outro: [
        { art: 's6-out', pic: 'dex:raccoon', who: '온천 너구리', text: '"모두를 따뜻하게 데워 줘서 고마워." 헤헤, 내가 더 따뜻해졌다.' },
        { pic: 'dex:raccoon', who: '온천 너구리', text: '오늘은 나도 온천에 들어가 봐야지. 그림자야, 같이 들어갈래?' },
        { pic: 'ghost:cheer', who: ME, text: '너구리가 처음으로 쉬는 날이다!' },
        { pic: 'map:lunar', who: '', text: '이제 가방엔 편지가 딱 한 통 남았어요. 받는 곳은… 달이에요.' },
      ] },
    { n: 7, title: '하늘 너머', to: 'moonrabbit', toName: '옥토끼', themes: ['airport', 'space', 'lunar'],
      intro: [
        { art: 's7-in', pic: 'map:airport', who: '', text: '비행기를 타고, 우주를 지나, 달까지. 마지막 배달이에요.' },
        { pic: 'ghost:hold', who: ME, text: '이 편지는 세상 모든 그림자가 함께 쓴 거래. 꼭 전해야지.' },
        { pic: 'map:lunar', who: '', text: '받는 분은 달의 옥토끼. 밤마다 떡방아를 찧으며 세상을 비춰 왔대요.' },
        { pic: 'map:lunar', who: '그림자 친구', text: '달빛이 있어야 그림자도 밤에 쉴 수 있어. 그래서 다 같이 고맙다고 쓴 거야.' },
        { pic: 'map:lunar', who: '그림자 친구', text: '달엔 거대 옥토끼가 지키고 있어. 마지막이니까 힘내, 더스크!' },
      ],
      outro: [
        { art: 's7-out', pic: 'map:lunar', who: '옥토끼', text: '"밤마다 그림자를 쉬게 해 줘서 고마워." 달이 있어서 그림자도 잠들 수 있었구나.' },
        { pic: 'map:lunar', who: '옥토끼', text: '나도 늘 혼자 빛나는 줄 알았어. 아래에서 다들 보고 있었구나.' },
        { pic: 'ghost:cheer', who: ME, text: '배달 완료! 그런데… 내 그림자도 나한테 편지를 썼대.' },
        { pic: 'ghost:hold', who: ME, text: '나한테? 두근두근. 열어 봐야지.' },
        { pic: 'ghost:eat', who: '', text: '"늘 맛있게 먹어 줘서 고마워, 더스크." 오늘도 세상 어딘가에서 그늘이 냠냠 익어 가요.' },
      ] },
  ];

  // The opening, before the very first level: full-screen paintings under one line each, like a picture book's first
  // pages (index.html #story.film). Its own four paintings: no Dusk in the first two, the cap goes on in the third.
  // pan: where the camera starts and ends across the painting (object-position x, in %). The paintings are tall
  // (design/art/story/opening-N-tall.png) but a phone is narrower still, so each page drifts a little over what it is
  // about: the cat to the lamp, the bicycle to the pot, Dusk, Dusk to the letter.
  const OPENING = [
    { art: 'opening-1', pan: [0, 100], text: '해가 질 무렵, 세상 모든 것에는 그림자 친구가 하나씩 생겨요.' },
    { art: 'opening-2', pan: [0, 100], text: '그림자 친구들은 늘 곁에 있었지만, 한 번도 "고마워"라고 말해 본 적이 없대요.' },
    { art: 'opening-3', pan: [40, 60], text: '그때 작은 유령 더스크가 우체부 모자를 썼어요. "내가 대신 전해 줄게!"' },
    { art: 'opening-4', pan: [20, 60], text: '그늘을 냠냠 먹으면 그림자 친구가 편지를 맡겨 줘요. 자, 첫 배달을 떠나 볼까요?' },
  ];

  // Each region in one picture-book line (the map screen's region card opens it with the painting, the rule and the
  // letters there): what the place is like, so a region is somewhere before it is a set of levels.
  const PLACES = {
    town: '낮은 지붕과 나무 그늘이 골목마다 이어진 조용한 동네예요.',
    city: '높은 빌딩 사이로 그림자가 길게 눕는 바쁜 도심이에요.',
    oasis: '빌딩 숲 한가운데 분수가 노래하는 작은 쉼터예요.',
    hanok: '기와지붕 처마 그늘이 시원한 오래된 마을이에요.',
    campus: '시계탑이 시간을 알려 주는 넓은 캠퍼스예요.',
    snow: '하얀 눈이 소복이 쌓인 산속 마을이에요.',
    arctic: '끝없는 얼음 들판에 차가운 바람이 부는 북극이에요.',
    antarctic: '펭귄들이 줄지어 걷는 남극의 작은 기지예요.',
    market: '맛있는 냄새가 나는 가게들이 빼곡한 전통시장이에요.',
    crossing: '사람과 버스가 사방으로 오가는 큰 교차로예요.',
    stadium: '응원 소리가 울리는 경기장 앞 너른 광장이에요.',
    harbor: '안개 속에서 배와 크레인이 쉬어 가는 항구예요.',
    construction: '크레인이 쉴 새 없이 움직이는 공사장이에요.',
    park: '대관람차가 빙글빙글 도는 신나는 놀이공원이에요.',
    beach: '파라솔이 줄지어 핀 반짝이는 해변이에요.',
    seabed: '해초와 산호 사이로 물고기가 사는 바닷속 마을이에요.',
    desert: '뜨거운 모래 언덕 너머에 작은 오아시스가 있어요.',
    savanna: '기린과 코끼리가 사는 황금빛 초원이에요.',
    farm: '밀밭과 헛간이 있는 느긋한 시골 농장이에요.',
    playground: '미끄럼틀과 그네가 기다리는 동네 놀이터예요.',
    aquarium: '머리 위로 고래가 헤엄치는 커다란 수족관이에요.',
    onsen: '김이 모락모락 피어오르는 따뜻한 온천 마을이에요.',
    nightmarket: '연등 불빛 아래 먹거리가 가득한 야시장이에요.',
    airport: '비행기가 쉼 없이 뜨고 내리는 공항이에요.',
    space: '별 사이에 떠 있는 반짝이는 우주 정거장이에요.',
    lunar: '회색 모래 위로 지구가 떠오르는 고요한 달이에요.',
  };
  const placeOf = theme => PLACES[theme] || '';

  const byTheme = {};
  CHAPTERS.forEach(c => c.themes.forEach(t => { byTheme[t] = c; }));
  const chapterOf = theme => byTheme[theme] || null;
  // Letters are book entries: each chapter's are the entries first met on its maps (dex.js ENTRIES.theme).
  const lettersOf = ch => Dex ? Dex.ENTRIES.filter(e => ch.themes.includes(e.theme)).map(e => e.id) : [];
  const letters = (w, ch) => { const all = lettersOf(ch); return { got: all.filter(id => (w.dex || []).includes(id)).length, all: all.length }; };
  // A chapter is delivered when the boss of its last map is beaten (index.html checks bestStars of that level).
  const lastTheme = ch => ch.themes[ch.themes.length - 1];

  const letterOf = id => LETTERS[id] || null; // a book entry's letter (letters.js)

  const api = { CHAPTERS, OPENING, PLACES, placeOf, chapterOf, lettersOf, letters, lastTheme, letterOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DuskStory = api;
})(this);
