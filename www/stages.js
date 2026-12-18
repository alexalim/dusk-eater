// Stage definitions: two hand-made map themes, stretched into 150 levels of rising difficulty.
(function (root) {
  'use strict';

  const THEMES = {
    town: {
      look: { wall: 'windows', roof: 'gable', rise: 0.35 }, // building walls and roofs (render3d.js)
      theme: 'town',
      extras: ['zombie'], // zombies shuffle through every map (index.html buildWorld); the book lists them here, on the first map
      name: '조용한 마을',
      desc: '낮은 지붕과 공원이 있는 동네예요. 처음 연습하기 딱 좋아요.',
      ground: ['#f1d4a2', '#ece6cf', '#e8a066'], groundNight: '#2e2c4a',
      roofs: ['#c9b8a6', '#b7a7c9', '#a9c3b6', '#d1a99a', '#bfbfc9'],
      parkChance: 0.18, splitChance: 0.45, height: [25, 140],
      small: [['person', 320], ['cat', 60], ['trash', 90], ['bench', 50], ['tree', 70]],
      parkItems: [['tree', 9], ['bench', 3], ['kiosk', 0.5, 'center']], carsPerRoad: 6,
      giants: [['bigtree', 1]], giantChance: 0.22, // a built lot now and then holds one big thing of the place instead
      waterFrom: null, cranes: 0, lighthouse: null,
      // [type, count at level 1, count at level 150]; kept well under what spawns
      eat: [['person', 12, 80], ['cat', 4, 14], ['tree', 4, 30], ['car', 2, 8]],
    },
    harbor: {
      look: { wall: 'corrugated', roof: 'gable', rise: 0.25 }, // building walls and roofs (render3d.js)
      theme: 'harbor',
      name: '안개 항구',
      desc: '크레인의 긴 그림자가 다리가 돼요. 등대 불빛은 밤에도 안 꺼지니 조심!',
      ground: ['#d9d3c0', '#e3e0d2', '#d99a6a'], groundNight: '#262b45',
      water: ['#7fb3c8', '#8cc0d1', '#6f86a8'], waterNight: '#1d2a48',
      roofs: ['#8fa3b0', '#a8b5a0', '#b59c8a', '#9a9fb8'],
      parkChance: 0.04, splitChance: 0.8, height: [30, 85],
      small: [['worker', 175], ['container', 135], ['crate', 100], ['gull', 60], ['anchor', 25], ['fishnet', 20], ['sailor', 25]],
      waterSmall: [['boat', 18], ['buoy', 40]],
      parkItems: [['container', 5]], carsPerRoad: 3,
      giants: [['bigbox', 1]], giantChance: 0.22, // a built lot now and then holds one big thing of the place instead
      waterFrom: 0.72, cranes: 7,
      eat: [['worker', 10, 60], ['crate', 4, 30], ['container', 3, 26], ['gull', 3, 20]],
    },
    city: {
      look: { wall: 'glass', roof: 'flat' }, // building walls and roofs (render3d.js)
      theme: 'city',
      name: '도심 빌딩숲',
      desc: '높은 빌딩이 길쭉한 그늘 다리를 만들어 줘요. 그늘에서 그늘로 건너가요.',
      ground: ['#d6d0c4', '#dedad0', '#cf9a72'], groundNight: '#26243f',
      roofs: ['#8fa3b8', '#a3b4c6', '#7d8ea3', '#b0a8c0', '#9aa7a0'],
      parkChance: 0.05, splitChance: 0.6, height: [120, 320],
      small: [['officer', 140], ['vending', 50], ['trash', 45], ['bench', 20], ['mailbox', 25], ['kickboard', 30], ['briefcase', 25], ['phonebooth', 15], ['busstop', 12], ['newspaper', 20], ['shoppingbag', 20]],
      parkItems: [['tree', 6], ['bench', 4]], carsPerRoad: 9, vehicle: 'taxi',
      giants: [['bigtree', 1]], giantChance: 0.22, // a built lot now and then holds one big thing of the place instead
      waterFrom: null, cranes: 0,
      eat: [['officer', 12, 70], ['vending', 3, 20], ['taxi', 2, 16]],
    },
    park: {
      look: { call: '나무 숲', grove: ['bigtree', 'topiary'], bed: '#7fb36b', wall: 'pastel', roof: 'gable', rise: 0.4 }, // building walls and roofs (render3d.js)
      theme: 'park',
      street: { road: '#eab3a4', curb: '#fff3e2' }, // pink brick promenades (render3d.js)
      name: '놀이공원',
      desc: '매점과 놀이기구가 그늘을 만들어요. 풍선이랑 솜사탕이 가득한 광장이 목표예요.',
      ground: ['#f3dcb0', '#f4e6c8', '#efab78'], groundNight: '#2c2648',
      roofs: ['#ff9ec4', '#ffd25c', '#7fd1e8', '#b5e48c', '#c9a0ff'],
      parkChance: 0.3, splitChance: 0.7, height: [30, 80],
      small: [['visitor', 250], ['balloon', 70], ['candy', 60], ['trash', 25], ['churro', 40], ['hotdog', 25], ['magician', 20], ['cottoncandy', 45], ['earband', 30], ['churrocart', 12], ['bumpercar', 15]],
      parkItems: [['carousel', 0.6, 'center'], ['balloon', 4], ['tree', 7], ['bench', 2]], carsPerRoad: 0,
      giants: [['wheel', 1], ['coaster', 1], ['swing', 1]], giantChance: 0.22, // a built lot now and then holds one big thing of the place instead
      towers: { n: 10, w: 18, h: [140, 200], color: '#ff7aa8', ride: 'drop' }, // drop towers
      waterFrom: null, cranes: 0,
      eat: [['visitor', 10, 70], ['balloon', 4, 26], ['candy', 1, 6]],
    },
    snow: {
      look: { call: '전나무 숲', grove: ['bigpine'], bed: '#eef3f9', wall: 'planks', roof: 'gable', rise: 0.55, snow: true }, // building walls and roofs (render3d.js)
      theme: 'snow',
      streetTree: 'pine', streetFill: 0.3, // the low sun already stretches every shadow
      name: '눈 덮인 산마을',
      desc: '겨울 해는 낮아서 하루 종일 그늘이 길어요. 그 대신 눈밭은 눈부시게 밝아요.',
      ground: ['#eef3f8', '#f6f8fb', '#f1d9cf'], groundNight: '#2a3150',
      roofs: ['#f4f6fa', '#e9eef5', '#d9e2ec', '#c8763e'],
      parkChance: 0.22, splitChance: 0.4, height: [22, 70],
      small: [['skier', 110], ['snowman', 50], ['sled', 45], ['pine', 45], ['snowboard', 20], ['snowball', 25], ['mittens', 20], ['fox', 20], ['cocoa', 25], ['firewood', 20]], // igloos live in the Arctic now
      parkItems: [['pine', 8], ['snowman', 2], ['sled', 2]], carsPerRoad: 2,
      giants: [['bigpine', 1]], giantChance: 0.22, // a built lot now and then holds one big thing of the place instead
      sunMax: 35 * Math.PI / 180,
      waterFrom: null, cranes: 0,
      eat: [['skier', 8, 50], ['snowman', 3, 18], ['pine', 3, 25], ['sled', 3, 22]],
    },
    farm: {
      look: { call: '건초 언덕', grove: ['bighay', 'tree'], bed: '#b9c46a', wall: 'planks', roof: 'gable', rise: 0.45 }, // building walls and roofs (render3d.js)
      theme: 'farm',
      street: { road: '#b78a5a', curb: '#93c06c' }, // dirt tracks with grass verges (render3d.js)
      name: '시골 농장',
      desc: '넓은 밭에 그늘은 헛간, 사일로, 건초더미랑 나무 밑뿐이에요. 그늘이 귀하니 길을 잘 골라요.',
      ground: ['#cfe3a0', '#dbe8b0', '#e7b878'], groundNight: '#24304a',
      roofs: ['#b5452f', '#c25a3c', '#8a5a3a', '#a33b2b'],
      parkChance: 0.6, splitChance: 0.3, height: [30, 70], plainWalls: true,
      small: [['chicken', 80], ['sheep', 70], ['cow', 40], ['haystack', 45], ['pig', 40], ['scarecrow', 15], ['duck', 25], ['milkcan', 15]],
      parkItems: [['haystack', 3], ['tree', 4], ['sheep', 4], ['cow', 2], ['chicken', 6]], carsPerRoad: 1, vehicle: 'tractor',
      giants: [['bighay', 1]], giantChance: 0.22, // a built lot now and then holds one big thing of the place instead
      towers: { n: 8, w: 22, h: [90, 140], color: '#c9c2b8' },
      waterFrom: null, cranes: 0,
      eat: [['chicken', 8, 45], ['sheep', 4, 25], ['cow', 2, 14]],
    },
    oasis: {
      look: { call: '정원 숲', grove: ['topiary', 'bigtree'], bed: '#8fbf78', wall: 'adobe', roof: 'flat' }, // building walls and roofs (render3d.js)
      theme: 'oasis',
      name: '어반 오아시스',
      desc: '빌딩 숲 한가운데 잔디 정원이에요. 오후엔 빌딩 그늘이 정원까지 들어와요.',
      ground: ['#d9d4c8', '#e2ddd2', '#d7a27a'], groundNight: '#262640', lawn: '#7fbf6a',
      roofs: ['#9fb0c4', '#b4c2cf', '#8d9db0', '#c2b8a8'],
      parkChance: 0.35, splitChance: 0.5, height: [90, 200],
      small: [['person', 125], ['parasol', 40], ['planter', 50], ['trash', 15], ['pigeon', 40], ['busker', 20], ['icecream', 25], ['cafetable', 20], ['lemonade', 20], ['sunhat', 20], ['sprinkler', 20], ['gardener', 20], ['topiary', 25], ['bubbleman', 12], ['picnicmat', 20]],
      parkItems: [['fountain', 0.6, 'center'], ['parasol', 3], ['planter', 4], ['tree', 4], ['bench', 2], ['pigeon', 3]], carsPerRoad: 4,
      giants: [['bigparasol', 1]], giantChance: 0.22, // a built lot now and then holds one big thing of the place instead
      waterFrom: null, cranes: 0,
      eat: [['person', 12, 70], ['planter', 3, 24], ['parasol', 2, 14]],
    },
    hanok: {
      look: { wall: 'hanok', roof: 'hanok', rise: 0.55, eave: 0.3, base: true }, // curved tiled roof on a stone platform (render3d.js)
      compound: true, extras: ['fence', 'ginkgo'], // lots become walled compounds of ㄱ/ㄷ-shaped houses (index.html buildWorld); walls and the village tree are book entries
      landmark: 'ginkgo', // the middle cell is the village square with one great ginkgo (당산나무) whose crown throws a round shade
      alley: true, // earthen lanes: no lane paint or crosswalks (render3d.js)
      sunMax: 45 * Math.PI / 180, // a low autumn sun: the houses are a quarter the height of a city block, so the day's shade would be all but gone
      theme: 'hanok',
      name: '한옥 마을',
      desc: '조선 시대 기와집과 흙담 골목이에요. 담장 밑 그늘과 은행나무 아래가 쉼터고, 몸이 커지면 담장은 그냥 밀고 지나가요.',
      ground: ['#e6d6b8', '#ece2cc', '#e2ad7c'], groundNight: '#2a2740', lawn: '#d2bc92', // earthen courtyards, not lawns
      roofs: ['#5a5e6a', '#50545f', '#646876'], plainWalls: true, // charcoal tiles, light enough to show the ribs
      parkChance: 0.1, splitChance: 0.75, height: [24, 48],
      pavilion: { w: 42, h: 30 }, // a 정자 in every open lot (index.html buildWorld), so an open lot is not a sunny void
      streetTree: 'persimmon', streetAt: 2, streetEvery: 50, streetFill: 0.45, squareTrees: 'persimmon', // persimmon trees line the lanes and ring the square
      // A Joseon village (tester: "고증"): villagers, 양반 and 머슴, a woman with a water jar, the 엿장수; a 가마 on the lanes,
      // not a car; 장승 and 솟대 at the open lots, where a temple's stone pagoda only rarely stands.
      small: [['hanbok', 130], ['yangban', 40], ['meosum', 40], ['anak', 30], ['yeotjang', 12], ['jangdok', 100], ['persimmon', 50],
        ['magpie', 30], ['gat', 20], ['songpyeon', 25], ['memilmuk', 20], ['sotdae', 15]],
      parkItems: [['jangseungpole', 0.6], ['sotdae', 1.5], ['pagoda', 0.2], ['jangdok', 6], ['persimmon', 6]], carsPerRoad: 1, vehicle: 'gama',
      giants: [['bigpersimmon', 1]], giantChance: 0.22, // a built lot now and then holds one big thing of the place instead
      waterFrom: null, cranes: 0,
      eat: [['hanbok', 10, 60], ['jangdok', 6, 40], ['persimmon', 2, 14]],
    },
    campus: {
      look: { wall: 'brick', roof: 'flat' }, // building walls and roofs (render3d.js)
      theme: 'campus',
      name: '대학 캠퍼스',
      desc: '큰 강의동 사이에 잔디밭이 넓어요. 수업이 끝나면 학생들이 우르르 나와요.',
      ground: ['#ddd6c6', '#e5dfd1', '#dba57c'], groundNight: '#272742', lawn: '#86c070',
      roofs: ['#b98a6a', '#a77a5e', '#c9a383', '#8f9aa8'],
      parkChance: 0.35, splitChance: 0.3, height: [45, 110],
      small: [['student', 135], ['bicycle', 70], ['bench', 40], ['trash', 15], ['books', 30], ['professor', 25], ['backpack', 25], ['laptop', 20], ['globe', 15], ['graduate', 20], ['pizza', 15]],
      parkItems: [['statue', 0.5, 'center'], ['tree', 5], ['bench', 3], ['student', 4]], carsPerRoad: 2,
      giants: [['bigtree', 1]], giantChance: 0.22, // a built lot now and then holds one big thing of the place instead
      waterFrom: null, cranes: 0,
      eat: [['student', 12, 70], ['bicycle', 3, 22], ['bench', 2, 14]],
    },
    market: {
      look: { wall: 'pastel', roof: 'gable', rise: 0.35, awning: true }, // building walls and roofs, shop awnings (render3d.js)
      theme: 'market',
      name: '전통시장',
      desc: '다닥다닥 붙은 가게 사이 좁은 그늘을 누벼요. 스쿠터 조심!',
      ground: ['#d8cfc0', '#e0d8ca', '#d6a07a'], groundNight: '#2a2642',
      roofs: ['#e05a4f', '#3f8fd6', '#f2c14e', '#4fb06a', '#c46fd8'], plainWalls: true,
      parkChance: 0.08, splitChance: 0.95, height: [20, 45],
      small: [['grandma', 145], ['fruit', 100], ['stall', 70], ['cabbage', 30], ['mackerel', 25], ['ricesack', 20], ['radish', 25], ['shopcart', 15]],
      parkItems: [['stall', 7], ['fruit', 6]], carsPerRoad: 5, vehicle: 'scooter',
      giants: [['bigstall', 1]], giantChance: 0.22, // a built lot now and then holds one big thing of the place instead
      waterFrom: null, cranes: 0,
      eat: [['grandma', 10, 60], ['fruit', 6, 40], ['stall', 2, 16]],
    },
    crossing: {
      look: { wall: 'glass', roof: 'flat' }, // building walls and roofs (render3d.js)
      theme: 'crossing',
      name: '스크램블 교차로',
      desc: '사방으로 사람들이 건너는 큰 교차로예요. 비 오는 날엔 우산도 냠냠.',
      ground: ['#cfcac2', '#d8d4cc', '#cd9d7c'], groundNight: '#23223c',
      roofs: ['#7d8ea3', '#94a3b5', '#6f7d90', '#a3a0b8'],
      parkChance: 0.04, splitChance: 0.55, height: [100, 220],
      small: [['commuter', 230], ['umbrella', 60], ['vending', 30], ['stroller', 30], ['dog', 30], ['hydrant', 30], ['trafficlight', 20], ['coffee', 30], ['courier', 25], ['jogger', 25], ['manhole', 20]],
      parkItems: [['commuter', 8], ['tree', 6]], carsPerRoad: 8,
      giants: [['bigtree', 1]], giantChance: 0.22, // a built lot now and then holds one big thing of the place instead
      waterFrom: null, cranes: 0,
      eat: [['commuter', 14, 80], ['umbrella', 3, 24], ['car', 2, 8]],
    },
    stadium: {
      look: { wall: 'windows', roof: 'flat' }, // building walls and roofs (render3d.js)
      theme: 'stadium',
      name: '경기장 앞 광장',
      desc: '커다란 경기장이 넓은 그늘을 만들어요. 경기가 끝나면 팬들이 광장을 꽉 채워요.',
      ground: ['#d3cfc4', '#dcd8ce', '#d29f7a'], groundNight: '#24233e', lawn: '#6fb35e',
      roofs: ['#c8ccd4', '#b7bcc6', '#e05a4f'],
      parkChance: 0.3, splitChance: 0.05, height: [40, 70],
      small: [['fan', 170], ['ball', 80], ['trash', 25], ['mascot', 25], ['drum', 40], ['cheerleader', 25], ['popcorn', 30], ['trophy', 15], ['referee', 15], ['megaphone', 20]],
      parkItems: [['fan', 6], ['ball', 3], ['tree', 5], ['parasol', 3]], carsPerRoad: 3, vehicle: 'foodtruck',
      giants: [['bigparasol', 1]], giantChance: 0.22, // a built lot now and then holds one big thing of the place instead
      waterFrom: null, cranes: 0,
      eat: [['fan', 14, 80], ['ball', 4, 26], ['trash', 2, 14]],
    },
    construction: {
      look: { wall: 'concrete', roof: 'flat' }, // building walls and roofs (render3d.js)
      theme: 'construction',
      name: '공사장',
      desc: '타워크레인이 길고 가는 그늘 다리를 만들어요. 짓고 있는 건물 사이를 오가요.',
      ground: ['#cbbfa8', '#d5cbb6', '#cf9e74'], groundNight: '#272538',
      roofs: ['#a8a8a8', '#9a9a9a', '#b5b0a5'], plainWalls: true,
      parkChance: 0.3, splitChance: 0.5, height: [30, 120],
      small: [['worker', 110], ['cone', 65], ['beam', 50], ['pipe', 45], ['wheelbarrow', 35], ['helmet', 30], ['bricks', 25], ['toolbox', 20], ['ladder', 15], ['cementbag', 20]],
      parkItems: [['beam', 3], ['pipe', 3], ['cone', 5], ['container', 4]], carsPerRoad: 2, vehicle: 'excavator',
      giants: [['bigbox', 1]], giantChance: 0.22, // a built lot now and then holds one big thing of the place instead
      towers: { n: 7, w: 14, h: [180, 240], color: '#f2c14e' },
      waterFrom: null, cranes: 0,
      eat: [['worker', 10, 60], ['cone', 6, 40], ['beam', 2, 16]],
    },
    beach: {
      look: { call: '야자 숲', grove: ['bigpalm', 'sandcastle'], bed: '#ecd9aa', wall: 'pastel', roof: 'gable', rise: 0.3 }, // building walls and roofs (render3d.js)
      theme: 'beach',
      streetTree: 'palm',
      street: { road: '#c99d6c', curb: '#f4e6c6' }, // wooden boardwalks over the sand (render3d.js)
      name: '해변 리조트',
      desc: '한여름 해가 높아서 그늘이 아주 짧아요. 파라솔 그늘을 콩콩 건너가요.',
      ground: ['#f2dfb0', '#f6e8c4', '#efb98a'], groundNight: '#2a2a48',
      water: ['#5ec4d6', '#6fd0df', '#5a8fb8'], waterNight: '#1b2c4c',
      roofs: ['#f4f1ea', '#e8f1f5', '#ffd25c', '#7fd1e8'],
      parkChance: 0.35, splitChance: 0.5, height: [40, 110],
      small: [['sunbather', 220], ['parasol', 150], ['sandcastle', 50], ['towel', 60], ['shell', 40], ['crab', 30]],
      waterSmall: [['surfer', 20], ['tube', 40], ['fish', 50], ['jelly', 25], ['octopus', 10], ['dolphin', 6], ['shark', 4]],
      parkItems: [['parasol', 9], ['towel', 3], ['sandcastle', 1]], carsPerRoad: 1, vehicle: 'foodtruck',
      giants: [['bigparasol', 1], ['bigpalm', 1]], giantChance: 0.22, // a built lot now and then holds one big thing of the place instead
      sunMax: 78 * Math.PI / 180,
      waterFrom: 0.66, cranes: 0,
      eat: [['sunbather', 10, 60], ['parasol', 3, 26], ['sandcastle', 2, 14]],
    },
    desert: {
      look: { call: '사암 바위', grove: ['mesa', 'arch'], bed: '#e0bd85', wall: 'adobe', roof: 'flat', mass: 'sand' }, // sandstone mounds where the blocks stood (render3d.js massGeometry)
      theme: 'desert',
      streetTree: 'palm', // trees along the curbs of built lots (index.html buildWorld)
      street: { road: '#d6ab72', curb: '#c49a64' }, // packed-sand tracks (render3d.js)
      name: '사막 오아시스',
      desc: '해가 머리 위에 있어서 그늘이 거의 없어요. 흙집과 야자수 그늘이 소중해요.',
      ground: ['#ecd3a0', '#f2ddb2', '#eaa874'], groundNight: '#2c2742',
      roofs: ['#d9a86c', '#c9955a', '#e3bb84'], plainWalls: true,
      parkChance: 0.35, splitChance: 0.6, height: [26, 70],
      // a Saharan / Arabian oasis (tester: "고증"): date palms, spices, a well; the cactus is American, so only a stray one is left
      small: [['traveler', 130], ['pot', 70], ['camel', 50], ['palm', 95], ['cactus', 4], ['carpet', 20], ['scorpion', 20], ['magiclamp', 15],
        ['dates', 30], ['spicesack', 20], ['oasiswell', 8], ['fennec', 20], ['falcon', 12], ['brasslamp', 15], ['tagine', 15]],
      parkItems: [['tent', 0.6, 'center'], ['palm', 9], ['tent', 1], ['camel', 1]], carsPerRoad: 1, vehicle: 'safarijeep',
      giants: [['bigtent', 1], ['bigpalm', 1]], giantChance: 0.22, // a built lot now and then holds one big thing of the place instead
      sunMax: 80 * Math.PI / 180,
      waterFrom: null, cranes: 0,
      eat: [['traveler', 8, 50], ['pot', 5, 36], ['camel', 2, 12]],
    },
    // Seasonal: only played through EVENTS below, never in the 150-level ladder.
    xmas: {
      look: { call: '선물 더미', grove: ['xtree', 'biggift'], bed: '#eef3f9', wall: 'planks', roof: 'gable', rise: 0.55, snow: true }, // building walls and roofs (render3d.js)
      theme: 'xmas', event: true,
      streetTree: 'pine',
      name: '크리스마스 마을',
      desc: '눈 내린 광장에 큰 트리랑 선물이 가득해요. 겨울 해라 그늘이 길어요.',
      ground: ['#eef3f8', '#f6f8fb', '#f6d9cf'], groundNight: '#1f2a4a',
      roofs: ['#c0392b', '#2f7d4a', '#f4f6fa', '#d9e2ec'],
      parkChance: 0.25, splitChance: 0.45, height: [25, 90],
      small: [['caroler', 125], ['gift', 75], ['snowman', 40], ['reindeer', 40], ['gingerbread', 35], ['candycane', 35], ['elf', 20], ['wreath', 20]],
      parkItems: [['xtree', 0.7, 'center'], ['gift', 6], ['pine', 4]], carsPerRoad: 2, vehicle: 'sleigh',
      giants: [['biggift', 1]], giantChance: 0.22, // a built lot now and then holds one big thing of the place instead
      sunMax: 30 * Math.PI / 180,
      waterFrom: null, cranes: 0,
      eat: [['gift', 6, 40], ['caroler', 6, 40], ['reindeer', 2, 14], ['snowman', 3, 16]],
    },
  };

  // Six more maps after the first fifteen (regions 16-21): each with things of its own to swallow and a rule of its own.
  const more = o => Object.assign({ waterFrom: null, cranes: 0, giantChance: 0.22 }, o);
  Object.assign(THEMES, {
    space: more({
      look: { call: '정거장 모듈', wall: 'module', roof: 'flat', deck: true, units: ['solar', 'radiodish', 'solar'] }, theme: 'space', name: '우주 정거장',
      desc: '은빛 모듈이 늘어선 정거장이에요. 낮게 뜬 해가 그림자를 아주 길게 늘여요.',
      ground: ['#c9d2e8', '#dfe5f2', '#9aa8d0'], groundNight: '#161a38', roofs: ['#e8ecf5', '#9fb0d8', '#6f7fb8', '#c8d0e8'],
      parkChance: 0.12, splitChance: 0.5, height: [30, 120], sunMax: 35 * Math.PI / 180,
      street: { road: '#a9b3cb', curb: '#d6dcea' }, streetFill: 0, // metal deck walkways: no asphalt, crosswalks, street lamps or green street trees aboard
      small: [['astronaut', 195], ['rocket', 28], ['vending', 12], ['crate', 80], ['alien', 70], ['moonrock', 75], ['satellite', 45], ['rover', 35], ['saucer', 30], ['spacefood', 40], ['spaceflag', 15], ['spacebot', 55]], // 28 rockets: 95 hid the station (tester, 2026-12-17)
      parkItems: [['rocket', 0.6, 'center'], ['crate', 4]], carsPerRoad: 1, vehicle: 'moonbuggy', giants: [['bigsupply', 1]],
      eat: [['astronaut', 10, 70], ['crate', 4, 30], ['rocket', 2, 12]],
    }),
    aquarium: more({
      look: { call: '수조 더미', grove: ['tank', 'coral'], bed: '#9fc4d6', wall: 'pastel', roof: 'flat' }, theme: 'aquarium', name: '수족관',
      desc: '커다란 수조와 펭귄 마당이 있는 수족관이에요. 물빛이 바닥까지 어른거려요.',
      ground: ['#bfe6f0', '#d8f1f6', '#7fc4d8'], groundNight: '#16304a', roofs: ['#4fb0c6', '#7fd6e8', '#e6f8ff', '#3a8fb0'],
      parkChance: 0.3, splitChance: 0.5, height: [25, 80],
      street: { road: '#cfe3ec', curb: '#f0f8fb' }, streetFill: 0, // tiled halls between the tanks, not city streets (indoors: no street trees)
      small: [['visitor', 160], ['penguin', 70], ['tank', 110], ['bench', 35], ['jellyfish', 60], ['turtle', 40], ['seal', 40], ['starfish', 30], ['clownfish', 30], ['diver', 20], ['seahorse', 25], ['coral', 20],
        ['beluga', 30], ['stingray', 20], ['otter', 20], ['aquakeeper', 15], ['touchpool', 25]],
      parkItems: [['tank', 0.6, 'center'], ['penguin', 5], ['bench', 2], ['touchpool', 1]], carsPerRoad: 1, vehicle: 'stroller', // no village tree indoors (tester: "고증")
      eat: [['visitor', 10, 70], ['penguin', 4, 26], ['tank', 2, 14]],
    }),
    onsen: more({
      look: { wall: 'planks', roof: 'gable', rise: 0.45 }, theme: 'onsen', streetTree: 'pine', name: '온천 마을',
      desc: '나무집 사이로 김이 모락모락 올라와요. 노천탕마다 느긋한 손님이 앉아 있어요.',
      ground: ['#e6d8c8', '#f0e8dc', '#c8a888'], groundNight: '#2a2438', roofs: ['#6a4a3a', '#8a6a52', '#4a3a34', '#a88a6a'],
      parkChance: 0.3, splitChance: 0.55, height: [24, 70],
      street: { road: '#b9aa96', curb: '#d9cdbb' }, // stone-paved lanes of an onsen town, no crosswalks
      small: [['bather', 150], ['bucket', 75], ['yukata', 60], ['pine', 70], ['monkey', 60], ['eggbasket', 50], ['geta', 60], ['milk', 30], ['stonelamp', 15], ['capybara', 25], ['raccoon', 20], ['pingpong', 10], ['ashiyu', 10], ['manju', 25]],
      parkItems: [['pine', 6], ['bucket', 3]], carsPerRoad: 1, giants: [['bigpine', 1]],
      // Hot springs (tester: "where steam rises there should be a spring, with people bathing in it"): a stone-ringed
      // pool in up to `n` open lots, `per` bathers sitting in each; the map's steam (RULES.onsen, mist) rises from them.
      springs: { n: 8, per: 4 },
      eat: [['bather', 10, 60], ['bucket', 5, 36], ['eggbasket', 3, 20]], // a Japanese onsen town: no Korean soy jars
    }),
    nightmarket: more({
      look: { wall: 'brick', roof: 'flat' }, theme: 'nightmarket', name: '야시장',
      desc: '해 질 무렵 문을 여는 시장이에요. 연등이 줄줄이 걸리고 먹거리 냄새가 가득해요.',
      ground: ['#d8b890', '#e8d0b0', '#e07a4a'], groundNight: '#2a1a30', roofs: ['#c0392b', '#e8a03a', '#3a2a4a', '#f0d890'],
      parkChance: 0.2, splitChance: 0.7, height: [22, 60], sunMax: 28 * Math.PI / 180,
      small: [['commuter', 170], ['lantern', 100], ['stall', 75], ['fruit', 40], ['skewer', 60], ['fishbread', 60], ['hotteok', 50], ['tteokbokki', 45], ['odeng', 40], ['gimbap', 35], ['dalgona', 35], ['sundae', 25], ['goldfish', 25]],
      parkItems: [['stall', 5], ['lantern', 6], ['foodtruck', 0.5, 'center']], carsPerRoad: 2, giants: [['bigstall', 1]],
      eat: [['commuter', 12, 80], ['lantern', 5, 34], ['stall', 3, 20]],
    }),
    airport: more({
      look: { wall: 'concrete', roof: 'flat' }, theme: 'airport', name: '공항',
      desc: '넓은 터미널과 활주로가 펼쳐진 공항이에요. 건물이 낮고 드물어 그늘이 귀해요.',
      ground: ['#d0d4dc', '#e2e5ea', '#a8b0c0'], groundNight: '#1c2238', roofs: ['#e8ecf2', '#8fa0c0', '#5a6a90', '#c8d0dc'],
      parkChance: 0.06, splitChance: 0.4, height: [20, 70],
      small: [['pilot', 120], ['officer', 100], ['suitcase', 125], ['trash', 25], ['passenger', 120], ['bagcart', 40], ['dutybag', 70], ['neckpillow', 30], ['attendant', 25], ['toyplane', 20], ['photocam', 20], ['backpacker', 20]],
      parkItems: [['suitcase', 6], ['bench', 2]], carsPerRoad: 5, giants: [['bigbox', 1]],
      eat: [['suitcase', 6, 44], ['officer', 8, 56], ['pilot', 3, 20]],
    }),
    playground: more({
      look: { call: '장난감 산', grove: ['teddy', 'junglegym', 'ball'], bed: '#f2c98a', wall: 'pastel', roof: 'gable', rise: 0.4 }, theme: 'playground', name: '놀이터',
      desc: '미끄럼틀과 공이 가득한 동네 놀이터예요. 아이들이 사방으로 뛰어다녀요.',
      ground: ['#f6e2a8', '#fbf0cc', '#f0a868'], groundNight: '#2a2848', roofs: ['#ff9ec4', '#9bd3f0', '#ffd25c', '#b6d98a'],
      parkChance: 0.45, splitChance: 0.45, height: [22, 70],
      small: [['kid', 180], ['ball', 90], ['slide', 50], ['balloon', 55], ['tree', 45], ['sandpail', 70], ['tricycle', 25], ['paperkite', 25], ['teddy', 30], ['skateboard', 20], ['hulahoop', 20]],
      parkItems: [['slide', 0.7, 'center'], ['tree', 5], ['bench', 2], ['ball', 3], ['seesaw', 1], ['junglegym', 0.5]], carsPerRoad: 2, vehicle: 'tricycle', giants: [['bigtree', 1]],
      eat: [['kid', 12, 80], ['ball', 5, 34], ['slide', 2, 12]],
    }),
    // The poles and the savanna (tester: "초원, 남극, 북극"), slipped into the ladder next to the maps they are like.
  // `look.mass` (tester: "블록이 어색해"): these maps, the desert and the moon have rock, ice or sand mounds in place of
  // buildings (render3d.js massGeometry); `huts` keeps that share as buildings (an Antarctic station's huts).
    arctic: more({
      look: { call: '얼음산', grove: ['iceblock'], bed: '#e6f1f8', wall: 'planks', roof: 'gable', rise: 0.5, snow: true, mass: 'ice' }, theme: 'arctic', name: '북극',
      desc: '해가 지평선 가까이 낮게 떠서 그림자가 아주 길어요. 북극곰과 개썰매가 다니는 얼음 마을이에요.',
      ground: ['#f2f7fb', '#fafcfe', '#cfe4f2'], groundNight: '#1c2848', roofs: ['#c84a3a', '#3a6a9a', '#f4f6fa', '#e8a03a'],
      parkChance: 0.3, splitChance: 0.4, height: [20, 55], sunMax: 25 * Math.PI / 180, streetTree: 'igloo', streetFill: 0.5,
      street: { road: '#dfe8f0', curb: '#f4f8fc' }, // packed-snow tracks: no asphalt, lane paint, crosswalks or street lamps on the ice
      small: [['parka', 120], ['husky', 60], ['iceblock', 70], ['igloo', 30], ['arcticfox', 35], ['snowowl', 25], ['harpseal', 35], ['walrus', 55],
        ['polarbear', 35], ['kayak', 40], ['icefishing', 15]],
      parkItems: [['igloo', 0.6, 'center'], ['iceblock', 4], ['husky', 2]], carsPerRoad: 2, vehicle: 'dogsled', giants: [['bigigloo', 1]],
      eat: [['parka', 8, 50], ['husky', 3, 24], ['iceblock', 3, 22]],
    }),
    antarctic: more({
      look: { call: '얼음산', grove: ['iceblock'], bed: '#e6f1f8', wall: 'corrugated', roof: 'flat', mass: 'ice', huts: 0.25, units: ['fan', 'solar'] }, theme: 'antarctic', name: '남극 기지',
      desc: '빨간 연구동이 늘어선 남극 기지예요. 황제펭귄이 줄지어 지나가고, 해는 하루 종일 낮게 맴돌아요.',
      ground: ['#eef4fa', '#f8fbfe', '#c4dcee'], groundNight: '#18243e', roofs: ['#d9472f', '#e8a03a', '#f4f6fa', '#4a6a8a'],
      parkChance: 0.28, splitChance: 0.45, height: [20, 60], sunMax: 22 * Math.PI / 180, streetTree: 'supplybox', streetFill: 0.5,
      street: { road: '#d6e0ea', curb: '#eef3f8' }, // snowcat tracks between the station huts, not city streets
      small: [['researcher', 120], ['emperor', 90], ['penguinchick', 45], ['supplybox', 60], ['skua', 25], ['leopardseal', 50], ['icecore', 45],
        ['weatherballoon', 20], ['meteorite', 20], ['iceblock', 20]],
      parkItems: [['supplybox', 4], ['emperor', 4], ['weatherballoon', 1]], carsPerRoad: 2, vehicle: 'snowcat', giants: [['bigsupply', 1]], // a stack of station supplies (bigbox is the harbor's)
      eat: [['researcher', 8, 50], ['emperor', 5, 34], ['supplybox', 3, 22]],
    }),
    savanna: more({
      look: { call: '바오밥 숲', grove: ['baobab', 'bigacacia'], bed: '#c99a5c', wall: 'adobe', roof: 'hip', mass: 'rock' }, theme: 'savanna', name: '사바나 초원',
      desc: '끝없는 풀밭에 우산 모양 아카시아가 드문드문 서 있어요. 기린과 얼룩말이 그 그늘에서 쉬어요.',
      ground: ['#e8d088', '#f0dca0', '#d8a868'], groundNight: '#2c2a40', roofs: ['#c9a05a', '#b8904a', '#d8b070'], plainWalls: true,
      street: { road: '#c9a070', curb: '#b89060' },
      parkChance: 0.45, splitChance: 0.6, height: [18, 45], streetTree: 'acacia', streetFill: 0.25,
      small: [['ranger', 120], ['zebra', 60], ['giraffe', 30], ['elephant', 15], ['lion', 20], ['meerkat', 45], ['wildebeest', 50], ['ostrich', 30],
        ['acacia', 50], ['baobab', 10], ['termite', 20]],
      parkItems: [['acacia', 0.6, 'center'], ['acacia', 4], ['zebra', 3], ['meerkat', 3]], carsPerRoad: 1, vehicle: 'safarijeep',
      giants: [['bigacacia', 1]],
      eat: [['ranger', 8, 50], ['zebra', 4, 30], ['acacia', 2, 14]],
    }),
    // The seabed village (tester: "해저 마을도 있으면 좋겠다"), right after the beach resort: Jeju's 해녀 diving for 전복,
    // 성게 and 소라 among kelp forests, coral reefs standing where blocks would be, a whale's shadow passing overhead, marine
    // snow drifting down and 용왕님 (the Dragon King of 별주부전) as its boss. Everything to eat here is its own (no aquarium
    // animals), so the book's pages stay where they were.
    seabed: more({
      look: { call: '말미잘 숲', grove: ['anemone', 'anemone2', 'coral'], bed: '#c9b68c', wall: 'pastel', roof: 'flat', mass: 'coral' }, theme: 'seabed', name: '해저 마을',
      desc: '해녀가 전복과 소라를 따는 바닷속 마을이에요. 산호초와 다시마 숲 그늘에 숨고, 머리 위로 고래가 지나가요.',
      ground: ['#d8d0b0', '#e6dfc4', '#9fc8c8'], groundNight: '#0c2240', roofs: ['#ff8a80', '#f7a072', '#c58fd8', '#ffb3c8'],
      parkChance: 0.35, splitChance: 0.5, height: [18, 55],
      street: { road: '#cfc39e', curb: '#b8ad8a' }, streetTree: 'kelp', streetFill: 0.5, // sandy lanes lined with kelp
      fall: ['#eaf7ff', '#bfe6f2'], // marine snow, drifting down through the water
      sea: true, // a sea-green water over the whole view (index.html #sea)
      small: [['haenyeo', 120], ['abalone', 80], ['seaurchin', 70], ['conch', 70], ['kelp', 45], ['clam', 35], ['seacucumber', 45],
        ['pufferfish', 45], ['anglerfish', 25], ['treasure', 20]],
      parkItems: [['clam', 0.6, 'center'], ['kelp', 4], ['conch', 3], ['seaurchin', 2]], carsPerRoad: 1, vehicle: 'submarine', giants: [['bigclam', 1]],
      eat: [['haenyeo', 8, 50], ['conch', 6, 40], ['kelp', 2, 14]],
    }),
    // The moon: a lunar base where the Korean moon story lives too (계수나무 한 나무, 토끼 한 마리 — the rabbit pounding rice cake)
    lunar: more({
      look: { call: '월면 바위', grove: ['moonrock', 'meteorite'], bed: '#a9a9b4', wall: 'glass', roof: 'flat', mass: 'moonrock' }, theme: 'lunar', name: '달',
      desc: '잿빛 모래 위에 기지가 서 있는 달이에요. 계수나무 아래에서 달토끼가 떡방아를 찧고, 해가 낮아 그림자가 길어요.',
      ground: ['#b8b8c0', '#cfcfd6', '#8e8e9a'], groundNight: '#14142a', roofs: ['#e8ecf5', '#c8d0e8', '#9aa4c0', '#f4f6fa'],
      parkChance: 0.3, splitChance: 0.45, height: [20, 70], sunMax: 30 * Math.PI / 180, streetTree: 'gyesu', streetFill: 0.45,
      street: { road: '#a4a4ae', curb: '#b8b8c2' }, // rover tracks in the regolith: no crosswalks or street lamps on the moon
      small: [['astronaut', 110], ['moonrabbit', 100], ['jeolgu', 40], ['gyesu', 30], ['lunarmodule', 35], ['moonhab', 45], ['regolith', 50],
        ['radiodish', 30], ['oxytank', 40], ['ricecake', 45]],
      parkItems: [['gyesu', 0.7, 'center'], ['moonrabbit', 4], ['jeolgu', 2]], carsPerRoad: 1, vehicle: 'moonbuggy', giants: [['biggyesu', 1]],
      eat: [['moonrabbit', 8, 50], ['astronaut', 6, 40], ['jeolgu', 3, 20]],
    }),
  });

  // Season maps: a ladder map dressed for the season (its name, ground and roofs, and what drifts down through the
  // air: `fall`, two colors of petals, leaves or confetti), played only through its event.
  // `theme` stays the map it is made of (`base`), so it is built, drawn, pictured and ruled exactly as that map is, and
  // what is swallowed there counts for that map's page of the book.
  const season = (base, o) => Object.assign({}, THEMES[base], o, { event: true, base });
  Object.assign(THEMES, {
    valentine: season('market', { name: '밸런타인 시장', desc: '분홍 리본과 초콜릿 가게가 늘어선 시장이에요. 달콤한 냄새가 골목마다 가득해요.',
      ground: ['#ffd6e4', '#ffe8f0', '#ff9ab8'], roofs: ['#ff8fb0', '#fff4f8', '#ffc2d4', '#d04f7a'], fall: ['#ff8fb0', '#ffd6e4'] }),
    cherry: season('oasis', { name: '벚꽃 정원', desc: '벚꽃이 활짝 핀 도심 정원이에요. 꽃그늘이 연분홍으로 물들었어요.',
      ground: ['#ffe1ec', '#fff0f5', '#f5b5cc'], roofs: ['#f7b8d0', '#fff4f8', '#e8a0c0', '#d9c6e8'], fall: ['#ffb7d5', '#fff0f5'] }),
    picnic: season('farm', { name: '봄소풍 들판', desc: '돗자리와 도시락이 펼쳐진 봄 들판이에요. 바람이 살랑살랑 불어요.',
      ground: ['#d8ecb0', '#eef6d8', '#f0d890'], roofs: ['#f0cf6a', '#fff8e0', '#b8e08a', '#e8a066'] }),
    summer: season('beach', { name: '여름휴가 해변', desc: '튜브와 파라솔이 가득한 한여름 바닷가예요. 해가 뜨거우니 그늘을 잘 골라요.',
      roofs: ['#7fd6ff', '#ffffff', '#ffd45e', '#ff9aa8'] }),
    autumn: season('campus', { name: '단풍 캠퍼스', desc: '은행잎과 단풍이 내려앉은 가을 캠퍼스예요. 낙엽 밟는 소리가 사박사박 나요.',
      ground: ['#f0c890', '#f6e2c0', '#e08a4a'], roofs: ['#b5562a', '#d98a3a', '#8a4a2a', '#e8c06a'], fall: ['#e8762a', '#f2c14e'] }),
    halloween: season('town', { name: '할로윈 마을', desc: '호박등이 켜진 보랏빛 마을이에요. 사탕을 든 아이들이 골목을 돌아다녀요.',
      ground: ['#b9a0d0', '#cdb8e0', '#e08a3a'], roofs: ['#4a2a7a', '#e8762a', '#2a2433', '#7a4fd0'], fall: ['#e8762a', '#b58cff'] }),
    newyear: season('city', { name: '새해 도심', desc: '새해 장식이 반짝이는 빌딩숲이에요. 밤이 오면 불꽃놀이가 시작될 것 같아요.',
      ground: ['#d8d0f0', '#e6e0f8', '#ffd45e'], roofs: ['#2a2a5a', '#ffd45e', '#5b4290', '#f4f1ea'], fall: ['#ffd45e', '#ffffff'] }),
  });

  // Limited-time events, judged by the device date. [month, day] bounds are inclusive and may wrap the new year.
  // Each gives its season's skin (shop.js, `reward` = the event's id) for 15 of its 30 stars.
  const EVENTS = [
    { id: 'xmas', theme: 'xmas', title: '크리스마스 이벤트', from: [12, 1], to: [1, 6], count: 10, reward: { skin: 'santa', stars: 15 } },
    { id: 'newyear', theme: 'newyear', title: '신년 이벤트', from: [1, 10], to: [1, 31], count: 10, reward: { skin: 'newyear', stars: 15 } },
    { id: 'valentine', theme: 'valentine', title: '밸런타인 이벤트', from: [2, 1], to: [2, 20], count: 10, reward: { skin: 'valentine', stars: 15 } },
    { id: 'cherry', theme: 'cherry', title: '벚꽃 이벤트', from: [3, 20], to: [4, 20], count: 10, reward: { skin: 'cherry', stars: 15 } },
    { id: 'picnic', theme: 'picnic', title: '봄소풍 이벤트', from: [4, 21], to: [5, 31], count: 10, reward: { skin: 'picnic', stars: 15 } },
    { id: 'summer', theme: 'summer', title: '여름휴가 이벤트', from: [7, 1], to: [8, 31], count: 10, reward: { skin: 'summer', stars: 15 } },
    { id: 'autumn', theme: 'autumn', title: '단풍 이벤트', from: [9, 20], to: [10, 14], count: 10, reward: { skin: 'autumn', stars: 15 } },
    { id: 'halloween', theme: 'halloween', title: '할로윈 이벤트', from: [10, 15], to: [11, 5], count: 10, reward: { skin: 'halloween', stars: 15 } },
  ];
  function eventActive(ev, date) {
    const md = (date.getMonth() + 1) * 100 + date.getDate(), a = ev.from[0] * 100 + ev.from[1], b = ev.to[0] * 100 + ev.to[1];
    return a <= b ? md >= a && md <= b : md >= a || md <= b;
  }
  const activeEvents = date => EVENTS.filter(ev => eventActive(ev, date));
  // Gifts on the way to an event's skin, the same in every event: [stars, gems] (paid once each, shop.js takeEventGifts)
  const EVENT_GIFTS = [[5, 50], [10, 100]];

  // COUNT: every region of ten (defined below REGIONS)
  const CURVE = 150; // the difficulty curve tops out at level 150 (the first fifteen maps): later levels hold that
  // The ladder is regions of ten levels, easiest map first. `score` is the first-star target at the region's first and
  // last level. Every map asks the same share of what can be scored on it: 1/120 of the greedy bot's median score at
  // the first level and 1/60 at the last (tools/qa/difficulty.py, 12-14 runs a map, December 2026). Before, the maps
  // had drifted apart: the city asked 5x its share (a third star of 78,400-195,200, a size star of 61 m), the hanok,
  // market and stadium half of theirs.
  const REGION_SIZE = 10;
  const REGIONS = [
    { theme: 'town', score: [1600, 3200] },
    { theme: 'city', score: [2300, 4600] },
    { theme: 'oasis', score: [1600, 3200] },
    { theme: 'hanok', score: [1300, 2600] },
    { theme: 'campus', score: [1100, 2200] },
    { theme: 'snow', score: [1600, 3200] },
    { theme: 'arctic', score: [1200, 2500], key: 'AR' }, // the poles and the savanna came later and sit where they belong
    { theme: 'antarctic', score: [900, 1700], key: 'AN' }, // (tester: "초원, 남극, 북극"); `key` gives their levels ids of their own
    { theme: 'market', score: [800, 1600] },
    { theme: 'crossing', score: [1800, 3600] },
    { theme: 'stadium', score: [800, 1500] },
    { theme: 'harbor', score: [1400, 2800] },
    { theme: 'construction', score: [900, 1800] },
    { theme: 'park', score: [1300, 2600] },
    { theme: 'beach', score: [1100, 2200] },
    { theme: 'seabed', score: [900, 1700], key: 'UW' }, // the seabed village (tester: "해저 마을"), right after the beach
    { theme: 'desert', score: [1400, 2700] },
    { theme: 'savanna', score: [1200, 2500], key: 'SV' },
    { theme: 'farm', score: [700, 1500] },
    { theme: 'playground', score: [1200, 2300] },
    { theme: 'aquarium', score: [800, 1600] },
    { theme: 'onsen', score: [1300, 2600] },
    { theme: 'nightmarket', score: [1500, 2900] },
    { theme: 'airport', score: [900, 1900] },
    { theme: 'space', score: [1300, 2500] },
    { theme: 'lunar', score: [1200, 2300], key: 'MO' }, // the moon (tester: "맵에 달 추가"), right after the space station
  ];
  const COUNT = 260; // 26 regions of ten
  // Level ids stay what they were when a region is slipped in between (saved stars and best scores are kept by id): the
  // first 21 regions keep L1..L210 in their old order, an added region's levels are its `key` and number (AR1..AR10).
  const levelId = n => {
    const r = regionOf(n), reg = REGIONS[r], local = (n - 1) % REGION_SIZE;
    if (reg.key) return reg.key + (local + 1);
    return 'L' + (REGIONS.slice(0, r).filter(x => !x.key).length * REGION_SIZE + local + 1);
  };
  const EVENT_SCORE = { xmas: [700, 16000] }; // events borrow a ladder level's difficulty instead
  // A map's own rule: something about its shade that only this map does, on every level of it (index.html ruleStart).
  // The twists below are the same on every map; this is what tells the maps apart in play, not only in looks.
  //   wheel    shade that turns in circles (the big wheel's shadow)        caravan  a row of shade crossing the map
  //   awning   patches of shade that open and fold away again              blizzard now and then the sun is hidden
  //   arm      a long arm of shade sweeping round a point (a crane, a clock tower's hand)
  //   blimp    one huge patch drifting slowly round the map                copter   two patches circling fast and wide
  //   traffic  rows going across and columns going down, like buses        mist     patches that swell and shrink
  //   kite     patches flying figures of eight                             beam     nothing new: it names what the map already has
  // `icon` (and `sky`: it flies) is what casts the shade, drawn on each patch by render3d (CASTER_ART); `tip`: only
  // the last patch of an arm carries a picture (the crane's hook, the clock, the swing's seat).
  // The first map has none: it is where the plain rules are learned.
  const RULES = {
    park: { kind: 'wheel', icon: 'car', name: '대관람차 그림자', text: '커다란 대관람차 그림자가 빙글빙글 돌아요. 그림자를 따라 같이 돌아요!' },
    desert: { kind: 'caravan', icon: 'camel', name: '낙타 행렬', text: '낙타 행렬이 긴 그림자를 끌고 지나가요. 그림자를 타고 사막을 건너요!' },
    farm: { kind: 'caravan', icon: 'cart', name: '건초 수레', text: '건초 수레가 줄지어 밭을 가로질러요. 수레 그림자에 숨어 따라가요!' },
    market: { kind: 'awning', icon: 'awning', name: '여닫는 차양', text: '가게 차양이 펼쳐졌다 접혔다 해요. 펼쳐진 차양 아래가 그늘이에요!' },
    beach: { kind: 'awning', icon: 'parasol', name: '파라솔', text: '파라솔이 펴졌다 접혔다 해요. 펴진 파라솔 밑으로 옮겨 다녀요!' },
    snow: { kind: 'blizzard', name: '눈보라', text: '가끔 눈보라가 몰아쳐 해를 가려요. 그동안은 어디든 갈 수 있어요!' },
    construction: { kind: 'arm', arms: 2, tip: 'hook', name: '크레인 팔', text: '크레인 두 대가 팔을 천천히 휘둘러요. 긴 팔 그림자를 따라 돌아요!' },
    campus: { kind: 'arm', arms: 1, tip: 'clock', name: '시계탑 그림자', text: '시계탑 그림자가 시곗바늘처럼 한 바퀴 돌아요. 바늘 그림자를 놓치지 말아요!' },
    stadium: { kind: 'blimp', icon: 'blimp', sky: true, name: '중계 비행선', text: '커다란 비행선이 광장 위를 천천히 돌아요. 비행선 그림자는 넓고 느긋해요!' },
    city: { kind: 'copter', icon: 'copter', sky: true, name: '방송 헬리콥터', text: '헬리콥터 두 대가 빌딩 위를 빠르게 돌아요. 재빨리 그림자에 올라타요!' },
    crossing: { kind: 'traffic', icon: 'bus', name: '버스 행렬', text: '버스가 가로로, 세로로 줄지어 지나가요. 버스 그림자를 갈아타며 건너요!' },
    oasis: { kind: 'mist', icon: 'steam', name: '분수 물안개', text: '분수 물안개가 커졌다 작아졌다 해요. 안개가 퍼질 때 멀리 나가요!' },
    hanok: { kind: 'kite', icon: 'kite', sky: true, name: '연 그림자', text: '하늘의 연이 8자를 그리며 날아요. 연 그림자를 따라 춤추듯 움직여요!' },
    playground: { kind: 'arm', arms: 2, tip: 'swing', name: '그네 그림자', text: '커다란 그네 두 개가 그림자를 크게 휘저어요. 그네 그림자에 맞춰 뛰어요!' },
    aquarium: { kind: 'caravan', icon: 'whale', sky: true, name: '고래 그림자', text: '머리 위 수조로 고래 떼가 헤엄쳐 지나가요. 고래 그림자를 타고 건너요!' },
    onsen: { kind: 'mist', icon: 'steam', name: '온천 김', text: '온천 김이 뭉게뭉게 피어올랐다 잦아들어요. 김이 짙을 때 멀리 나가요!' },
    nightmarket: { kind: 'awning', icon: 'lantern', name: '천막과 연등', text: '가게 천막이 펼쳐졌다 접혔다 해요. 연등 아래 천막 그늘로 옮겨 다녀요!' },
    airport: { kind: 'caravan', icon: 'plane', sky: true, v: 70, name: '비행기 그림자', text: '비행기가 줄지어 낮게 날아가요. 빠르게 지나가는 그림자를 놓치지 말아요!' },
    space: { kind: 'kite', icon: 'ufo', sky: true, name: '떠도는 위성', text: '위성이 8자를 그리며 정거장 위를 돌아요. 위성 그림자를 따라 움직여요!' },
    arctic: { kind: 'blizzard', name: '눈폭풍', text: '가끔 눈폭풍이 몰아쳐 해를 가려요. 그동안은 어디든 갈 수 있어요!' },
    antarctic: { kind: 'caravan', icon: 'penguin', name: '펭귄 행렬', text: '황제펭귄 무리가 줄지어 얼음판을 건너가요. 펭귄 그림자를 따라 걸어요!' },
    savanna: { kind: 'blimp', icon: 'hotair', sky: true, name: '사파리 열기구', text: '커다란 열기구가 초원 위를 천천히 떠다녀요. 열기구 그림자는 넓고 느긋해요!' },
    seabed: { kind: 'blimp', icon: 'whale', sky: true, name: '고래 그림자', text: '커다란 고래가 머리 위를 천천히 헤엄쳐 가요. 고래 그림자는 넓고 느긋해요!' },
    lunar: { kind: 'blimp', icon: 'earth', sky: true, name: '떠오른 지구', text: '커다란 지구가 달 하늘을 천천히 가로질러요. 지구 그림자는 넓고 느긋해요!' },
    harbor: { kind: 'beam', name: '등대와 크레인', text: '크레인의 긴 그림자가 다리가 되고, 등대 불빛은 밤에도 돌아요. 불빛을 피해 그림자를 건너요!' },
  };
  // Stage specials (Katamari-style): the 3rd, 6th and 9th level of every region, which have no twist, each change
  // what the stage asks, so the stages of a map differ too. Every region has all three, in an order that turns
  // with the region. Speed and size only change the third (optional) star, so a mistuned number never blocks.
  //   only  a picky eater: only the map's first kind to eat can be swallowed, and all three stars count it
  //   rush  the third star: the clear score's 0.8 within the first 60 s
  //   size  the third star: a size, worked out from a third-star score (SIZE3, see sizeFor)
  const SPECIAL_AT = [2, 5, 8], SPECIAL_ORDER = ['only', 'rush', 'size'];
  const SPECIALS = {
    only: { name: '편식 판', text: '이번 판은 한 가지만 먹을 수 있어요. 다른 건 입에 안 들어가요!' },
    rush: { name: '속공 판', text: '처음 60초가 승부예요. 빨리 먹을수록 별이 하나 더!' },
    size: { name: '쑥쑥 판', text: '점수보다 몸집! 정해진 크기까지 커지면 별이 하나 더!' },
  };
  // The size a player reaches by scoring `score`: each bite scores about r²/2 times the combo (about 1.3 on average)
  // and grows the body to √(R² + GROWTH·r²) (core.js grow), from the 14-unit start; in metres, a half step.
  const sizeFor = score => Math.round(Math.sqrt(14 * 14 + 0.45 * 2 * score / 1.3) / 4 * 2) / 2;
  // Twist per position inside a region (0-based): clouds 2, golden 5, eclipse 8, boss 10.
  const TWISTS = { 1: 'clouds', 4: 'golden', 7: 'eclipse', 9: 'boss' };
  const TWIST_INFO = {
    clouds: { name: '떠다니는 구름', text: '구름이 지나가며 움직이는 그늘을 만들어요. 구름 그늘을 타고 다녀요!',
      tips: ['땅에 비친 구름 그림자 안은 그늘이에요.', '구름은 바람 따라 천천히 흘러가요. 같이 움직여 봐요.', '경비원 불빛 안은 구름 아래여도 위험해요.'] },
    golden: { name: '황금 친구', text: '가끔 친구 하나가 금빛으로 변해요. 햇빛 속에 있어도 삼킬 수 있고, 점수는 5배!',
      tips: ['금빛으로 빛나며 통통 튀고, 위로 빛기둥이 올라가요.', '황금 친구만은 햇빛 속에서도 꿀꺽! 대신 내 몸은 햇빛에 줄어드니 빠르게 다녀와요.', '8초가 지나면 원래대로 돌아가요.', '근처에 9초마다 새로 나타나요.'] },
    eclipse: { name: '일식', text: '낮에 잠깐 일식이 와요. 그동안은 온 동네가 그늘이에요!',
      tips: ['판이 30%쯤 지나면 하늘이 어두워져요.', '6초 동안은 햇빛 걱정 없이 어디든 꿀꺽!', '큰 건물을 노려 두었다가 그때 달려가요.'] },
    // the boss card is filled per region from BOSSES (index.html go)
    boss: { name: '보스 등장', text: '보스가 큰 불빛을 비추며 돌아다녀요. 충분히 커진 뒤 그늘에서 삼켜요!',
      tips: ['불빛이 아주 넓으니 뒤나 옆으로 다가가요.', '화면 위 표시가 금색이 되면 삼킬 수 있는 크기예요.', '보스를 삼키면 판이 바로 끝나요. 세 번째 별!'] },
  };
  // The boss of each region's 10th level, in the map's own style (render3d.js draws `id`; the run ends once it is swallowed).
  // `text` is the intro card's line, `tip` how to approach it, `color` its main body color.
  // r: how big the boss is (to swallow it, the body must be r / EAT_RATIO). Without one a region's boss is 30 + 3 per
  // region. Six early maps grow so fast that the default could be swallowed in under 10 s, which ended a 90-second
  // level almost at once (difficulty bot, 2026-12-18); theirs are set so the bot can first swallow it at about 25 s.
  const BOSSES = {
    town: { id: 'keeper', r: 70, name: '거대 등불지기', color: '#5a2a6e', text: '거대 등불지기가 큰 불빛을 비추며 돌아다녀요. 충분히 커진 뒤 그늘에서 삼켜요!', tip: '불빛이 아주 넓으니 뒤나 옆으로 다가가요.' },
    city: { id: 'robot', r: 80, name: '네온 로봇', color: '#3a4a6a', text: '빌딩숲을 순찰하는 네온 로봇이에요. 전조등이 닿는 곳은 전부 밝아요.', tip: '로봇은 느리지만 전조등이 넓어요. 등 뒤로 돌아가요.' },
    oasis: { id: 'gardenking', r: 67, name: '정원 거인', color: '#7a9a4a', text: '밀짚모자를 쓴 거대 정원사가 큰 물뿌리개를 들고 정원을 돌봐요. 물안개에 비친 빛이 닿는 곳은 그늘이 아니에요!', tip: '정원사는 앞쪽 꽃밭만 봐요. 토피어리 그늘로 돌아서 뒤로 가요.' },
    hanok: { id: 'dokkaebi', r: 76, name: '도깨비', color: '#8a8270', text: '방망이를 든 도깨비가 "금 나와라 뚝딱!" 하며 마을을 돌아다녀요. 푸른 도깨비불이 비추는 곳은 그늘이 아니에요!', tip: '도깨비는 메밀묵을 좋아해요. 담장 뒤에 숨었다가 뒤에서 덮쳐요.' },
    campus: { id: 'tiger', name: '호랑이 선생님', color: '#f39c3a', text: '손전등을 든 호랑이 선생님이 캠퍼스를 순찰해요. 걸리면 혼나요!', tip: '손전등은 앞만 비춰요. 건물 그늘로 돌아서 뒤에서 다가가요.' },
    snow: { id: 'snowman', r: 61, name: '무서운 눈사람', color: '#f4f7fb', text: '눈이 빨갛게 빛나는 거대 눈사람이 마을을 어슬렁거려요. 커진 뒤 그늘에서 삼켜요!', tip: '빨간 눈빛이 닿는 곳은 피해요. 긴 겨울 그림자를 타고 옆으로 가요.' },
    market: { id: 'jangseung', name: '장승 거인', color: '#8b5a2b', text: '장터 입구의 장승이 살아나 눈에서 빛을 뿜어요. 충분히 커지면 삼킬 수 있어요.', tip: '장승은 느려요. 눈빛이 돌아간 틈에 뒤로 가요.' },
    crossing: { id: 'signal', r: 80, name: '신호등 거인', color: '#2f3640', text: '교차로의 신호등이 거인이 되어 걸어 다녀요. 불빛에 걸리면 몸이 줄어요!', tip: '신호등 불빛은 앞쪽 부채꼴이에요. 등 뒤의 그늘이 안전해요.' },
    stadium: { id: 'mascot', name: '거대 마스코트', color: '#2a7fff', text: '경기장의 마스코트 인형이 거대해져서 조명을 들고 뛰어다녀요.', tip: '마스코트는 조명을 앞으로 들어요. 옆으로 돌아가서 삼켜요.' },
    harbor: { id: 'lighthouse', name: '등대 거인', color: '#f4f1ea', text: '작은 등대가 걸어 다녀요. 머리의 불빛이 바다처럼 넓게 퍼져요.', tip: '등대 거인의 빛은 아주 넓어요. 뒤쪽 그늘로 바짝 붙어요.' },
    construction: { id: 'crane', name: '크레인 로봇', color: '#f1c40f', text: '공사장 크레인이 로봇이 되어 경광등을 번쩍여요. 커진 뒤 그늘에서 삼켜요!', tip: '경광등은 앞을 비춰요. 컨테이너 그늘에서 기다렸다가 뒤를 노려요.' },
    park: { id: 'clown', name: '풍선 광대', color: '#fff6f0', text: '풍선을 든 거대 광대가 손전등을 흔들며 돌아다녀요. 웃는 얼굴에 속지 마요!', tip: '광대의 불빛은 앞만 비춰요. 놀이기구 그늘로 돌아가요.' },
    beach: { id: 'crab', name: '거대 게', color: '#ff6a3d', text: '모래 속에서 나온 거대 게가 눈에서 빛을 뿜어요. 옆걸음이지만 빛은 넓어요.', tip: '게의 눈빛은 앞쪽이에요. 파라솔 그늘로 돌아서 뒤로 가요.' },
    desert: { id: 'mummy', name: '사막 미라', color: '#e8dcc0', text: '피라미드에서 나온 미라가 횃불을 들고 사막을 어슬렁거려요. 횃불 빛이 닿는 곳은 그늘이 아니에요.', tip: '미라는 느려요. 횃불이 비추지 않는 뒤쪽으로 다가가요.' },
    // the six later maps: each its own figure by name and color; they are drawn as the keeper (render3d has no model of their own yet)
    playground: { id: 'captain', name: '골목대장', color: '#5a8ad8', text: '놀이터를 주름잡는 골목대장이 손전등을 들고 돌아다녀요. 충분히 커진 뒤 그늘에서 삼켜요!', tip: '골목대장은 미끄럼틀 근처를 맴돌아요. 나무 그늘에서 뒤를 노려요.' },
    arctic: { id: 'polarking', name: '거대 북극곰', color: '#f4f1ea', text: '머리에 등불을 단 거대 북극곰이 얼음 마을을 어슬렁거려요. 등불이 비추는 곳은 그늘이 아니에요!', tip: '북극곰은 앞만 비춰요. 이글루 그늘에 숨었다가 뒤로 돌아가요.' },
    antarctic: { id: 'emperorking', name: '거대 황제펭귄', color: '#26262e', text: '헤드랜턴을 쓴 거대 황제펭귄이 뒤뚱뒤뚱 기지를 순찰해요. 랜턴 빛이 닿는 곳은 피해요!', tip: '펭귄은 느려요. 보급 상자 그늘에서 기다렸다가 뒤를 노려요.' },
    savanna: { id: 'bigtusk', name: '대장 코끼리', color: '#8a8a92', text: '코에 등불을 감아 든 대장 코끼리가 초원을 걸어 다녀요. 등불 빛이 닿는 곳은 그늘이 아니에요!', tip: '코끼리는 코 앞쪽만 비춰요. 아카시아 그늘로 돌아서 옆으로 가요.' },
    // the seabed boss is smaller than its place in the ladder would make it (75 asked 22 m; a bot reached 15-24 m), 62 asks 18 m
    seabed: { id: 'yongwang', name: '용왕님', color: '#2f6fb0', r: 62, text: '여의주를 든 용왕님이 바닷속 마을을 순찰해요. 여의주 빛이 닿는 곳은 그늘이 아니에요!', tip: '용왕님은 느릿느릿해요. 산호초 뒤에 숨었다가 충분히 커지면 꿀꺽!' },
    lunar: { id: 'okto', name: '거대 옥토끼', color: '#f4f1ea', text: '떡방아 공이를 든 거대 옥토끼가 달 기지를 깡충깡충 돌아다녀요. 귀에 단 등불이 비추는 곳은 그늘이 아니에요!', tip: '옥토끼는 떡 찧느라 앞만 봐요. 계수나무 그늘로 돌아서 뒤로 가요.' },
    aquarium: { id: 'squid', name: '대왕 오징어', color: '#d8647a', text: '수조에서 나온 대왕 오징어가 빛을 내며 떠다녀요. 커지면 오징어도 꿀꺽!', tip: '오징어의 빛은 앞쪽으로 뻗어요. 고래 그림자에 숨어 다가가요.' },
    onsen: { id: 'tanuki', name: '온천 너구리', color: '#8a6a4a', text: '등불을 든 너구리가 온천 골목을 순찰해요. 충분히 커진 뒤 그늘에서 삼켜요!', tip: '김이 짙게 피어오를 때가 다가갈 기회예요.' },
    nightmarket: { id: 'hawker', name: '야시장 대장', color: '#b83a2a', text: '야시장 대장이 커다란 등불을 들고 가게를 돌아요. 커진 뒤 그늘에서 삼켜요!', tip: '펼쳐진 천막 아래로 옮겨 다니며 뒤를 잡아요.' },
    // the airport is the map of scarce shade: the body grows slower there, so its boss is smaller than its place in the
    // ladder would make it (30 + 22 * 3 = 96 asked 28 m; a bot reached 10-18 m on that level), 66 asks 19.4 m
    airport: { id: 'marshal', name: '유도 요원', color: '#e8a03a', r: 66, text: '유도등을 흔드는 요원이 활주로를 지켜요. 불빛이 닿는 곳은 그늘이 아니에요!', tip: '비행기 그림자가 지나갈 때 함께 움직여요.' },
    space: { id: 'rover', name: '탐사 로봇', color: '#8fa0c8', text: '탐사 로봇이 탐조등을 켜고 정거장을 돌아다녀요. 충분히 커진 뒤 그늘에서 삼켜요!', tip: '긴 그림자가 많아요. 위성 그림자와 건물 그림자를 이어 다가가요.' },
    farm: { id: 'scarecrow', name: '허수아비', color: '#d9b24c', text: '밭의 허수아비가 등불을 들고 걸어 다녀요. 커진 뒤 그늘에서 삼켜요!', tip: '허수아비의 등불은 앞을 비춰요. 헛간 그늘에서 뒤를 노려요.' },
  };
  const TIME_SCALE = 0.85;
  // The third star's score is this many times the first's. The region scores were tuned with bots before combos (up to
  // x2), golden friends (x5), the last-minute rush (x2) and the level perks came in, and none of them was retuned: a
  // tester scored 17,019 on a level asking 1,900 (QA report, item 1). The first star stays as it was, because it opens
  // the next level; the third is doubled. A first pass: the play analytics (analytics.js) will show the real spread.
  // Raised to 8 (was 3.6) after a bot pass over levels 1, 5 and 10 of every map (tools/qa/difficulty.py): a greedy bot
  // beat the third star 10-100x over, and a tester had scored 9x a first-star score. The first star (which opens the
  // next level) is unchanged; only the third asks for good play now. Size stars keep the old multiple (SIZE3): at 8, the
  // city's size stage would ask for a 60 m body.
  const STAR3 = 8, SIZE3 = 3.6;
  const regionOf = n => Math.floor((n - 1) / REGION_SIZE);
  const themeOf = n => REGIONS[regionOf(n)].theme;
  const lerp = (a, b, t) => a + (b - a) * t;

  // `pick` rotates the eat target; event levels pass their own order so targets vary.
  function level(n, theme = themeOf(n), pick = n) {
    const t = THEMES[theme];
    const d = Math.min(1, Math.pow((n - 1) / (CURVE - 1), 1.3)); // 0 at level 1, 1 from level 150 on; flat early, steeper late
    const ramp = Math.min(1, (n - 1) / 60); // light damage reaches full strength by level 61
    const guards = n < 4 ? 0 : Math.min(5, 1 + Math.floor((n - 4) / 25));
    const local = (n - 1) % REGION_SIZE; // 0..24 inside the region
    const home = REGIONS.find(r => r.theme === t.theme), region = t.event ? null : home; // an event level is never a region's: no twist, not hard
    // a season map borrows its base map's targets, stretched so the event's last level (d about 0.41) lands on the region's last
    const [s0, s1] = region ? region.score : EVENT_SCORE[theme] || [home.score[0], home.score[0] + (home.score[1] - home.score[0]) / 0.41];
    // Targets were tuned for 120-second runs; runs are 90 s now, so they shrink by less than the time (15%) to get harder.
    const score = Math.round(lerp(s0, s1, region ? local / (REGION_SIZE - 1) : d) * TIME_SCALE / 100) * 100;
    const [what, lo, hi] = t.eat[(pick - 1) % t.eat.length];
    const goals = [
      { kind: 'score', n: score },
      // Ladder: each region restarts the count low and climbs halfway to `hi` by its last level.
      { kind: 'eat', what, n: Math.max(1, Math.round(lerp(lo, hi, region ? 0.5 * local / (REGION_SIZE - 1) : d) * TIME_SCALE)) },
    ];
    // Third star: a bigger score early on; later a guard to swallow or, in the harbor, staying out of the lighthouse.
    if (t.theme === 'harbor' && local >= 10 && n % 2 === 0) goals.push({ kind: 'noBeam' });
    else if (guards && n >= 8 && n % 3 === 0) goals.push({ kind: 'eat', what: 'guard', n: Math.min(guards, 1 + Math.floor(d * 3)) });
    else goals.push({ kind: 'score', n: Math.round(score * STAR3 / 100) * 100 });
    // Twists on the ladder: the 2nd, 5th and 8th level of every region add a new rule, the 10th a boss.
    const twist = region ? TWISTS[local] || null : null;
    let boss = null;
    if (twist === 'boss') {
      boss = Object.assign({ r: 30 + regionOf(n) * 3 }, BOSSES[t.theme] || BOSSES.town); // must be outgrown (and caught in shade) to swallow
      goals[2] = { kind: 'eat', what: 'boss', n: 1, name: boss.name };
    }
    // Hard levels: the 8th of a region needs two stars to clear, the boss (10th) needs the boss swallowed.
    const hard = region ? { 7: 'hard', 9: 'super' }[local] || null : null;
    // the stage's special (SPECIALS), on ladder levels only
    const at = region ? SPECIAL_AT.indexOf(local) : -1;
    const kind = at >= 0 ? SPECIAL_ORDER[(at + regionOf(n)) % SPECIAL_ORDER.length] : null;
    let special = null;
    if (kind === 'only') {
      const [what, lo, hi] = t.eat[0], a = Math.max(3, Math.round(lerp(lo, hi, 0.5 * local / (REGION_SIZE - 1)) * TIME_SCALE));
      special = Object.assign({ kind, what }, SPECIALS.only, { text: `이번 판은 ${NAMES[what][0]}만 먹을 수 있어요. 다른 건 입에 안 들어가요!` });
      goals.splice(0, 3, { kind: 'eat', what, n: a }, { kind: 'eat', what, n: Math.round(a * 1.5) }, { kind: 'eat', what, n: a * 2 });
    } else if (kind === 'rush') {
      special = Object.assign({ kind }, SPECIALS.rush);
      goals[2] = { kind: 'rush', n: Math.max(100, Math.round(score * 0.8 / 100) * 100), t: 60 };
    } else if (kind === 'size') {
      special = Object.assign({ kind }, SPECIALS.size);
      goals[2] = { kind: 'size', n: Math.max(5, sizeFor(score * SIZE3)) };
    }
    return Object.assign({}, t, {
      id: levelId(n), n, name: `${n}. ${t.name}`, goals, guards, twist, boss, hard, special, rule: RULES[t.theme] || null,
      sunDrain: lerp(0.4, 1.6, ramp), beamDrain: lerp(3, 7, ramp),
      lighthouse: t.theme === 'harbor' ? { x: 0.5, y: 0.87, range: lerp(380, 560, ramp), half: 0.16, speed: lerp(0.35, 0.55, ramp) } : null,
    });
  }

  // How each goal reads on screen; counters follow Korean usage.
  const NAMES = {
    person: ['사람', '명'], cat: ['고양이', '마리'], tree: ['나무', '그루'], car: ['자동차', '대'],
    astronaut: ['우주인', '명'], rocket: ['로켓', '대'], tank: ['수조', '개'], penguin: ['펭귄', '마리'], bather: ['온천 손님', '명'], bucket: ['나무통', '개'],
    lantern: ['연등', '개'], suitcase: ['여행 가방', '개'], pilot: ['조종사', '명'], kid: ['아이', '명'], slide: ['미끄럼틀', '개'],
    satellite: ['인공위성', '개'], alien: ['외계인', '명'], moonrock: ['월석', '개'], jellyfish: ['보름달물해파리', '마리'], turtle: ['바다거북', '마리'], seal: ['물범', '마리'],
    monkey: ['온천 원숭이', '마리'], eggbasket: ['온천 달걀', '바구니'], geta: ['나막신', '켤레'], skewer: ['떡꼬치', '개'], fishbread: ['붕어빵', '개'], hotteok: ['호떡', '개'],
    passenger: ['승객', '명'], bagcart: ['수하물 카트', '대'], dutybag: ['면세 쇼핑백', '개'], seesaw: ['시소', '개'], sandpail: ['모래 양동이', '개'], junglegym: ['정글짐', '개'],
    mailbox: ['우체통', '개'], kickboard: ['전동 킥보드', '대'], pigeon: ['비둘기', '마리'], books: ['책 더미', '개'], professor: ['교수님', '명'],
    stroller: ['유모차', '대'], dog: ['산책하는 강아지', '마리'], hydrant: ['소화전', '개'], mascot: ['마스코트', '명'], drum: ['응원 북', '개'],
    wheelbarrow: ['외바퀴 수레', '대'], tteokbokki: ['떡볶이', '접시'],
    haenyeo: ['해녀', '명'], abalone: ['전복', '개'], seaurchin: ['성게', '개'], conch: ['소라', '개'], kelp: ['다시마', '줄기'], clam: ['대왕조개', '개'], seacucumber: ['해삼', '마리'], pufferfish: ['복어', '마리'], anglerfish: ['아귀', '마리'], treasure: ['보물상자', '개'], submarine: ['잠수정', '대'],
    moonrabbit: ['달토끼', '마리'], jeolgu: ['떡방아 절구', '개'], gyesu: ['계수나무', '그루'], lunarmodule: ['달 착륙선', '대'], moonhab: ['달 기지 돔', '동'], regolith: ['월면 표본 상자', '상자'], radiodish: ['전파 망원경', '대'], oxytank: ['산소통', '개'], ricecake: ['달떡', '접시'], moonbuggy: ['월면차', '대'],
    parka: ['북극 탐험가', '명'], husky: ['허스키', '마리'], iceblock: ['얼음 덩어리', '개'], arcticfox: ['북극여우', '마리'], snowowl: ['흰올빼미', '마리'], harpseal: ['아기 하프물범', '마리'], walrus: ['바다코끼리', '마리'], polarbear: ['북극곰', '마리'], kayak: ['카약', '척'], icefishing: ['얼음낚시 구멍', '개'], dogsled: ['개썰매', '대'], researcher: ['월동대원', '명'], emperor: ['황제펭귄', '마리'], penguinchick: ['아기 펭귄', '마리'], supplybox: ['보급 상자', '개'], skua: ['도둑갈매기', '마리'], leopardseal: ['얼룩무늬물범', '마리'], icecore: ['얼음 시추기', '대'], weatherballoon: ['기상 관측 풍선', '개'], meteorite: ['운석', '개'], snowcat: ['설상차', '대'], ranger: ['사파리 가이드', '명'], zebra: ['얼룩말', '마리'], giraffe: ['기린', '마리'], elephant: ['코끼리', '마리'], lion: ['사자', '마리'], meerkat: ['미어캣', '마리'], wildebeest: ['누', '마리'], ostrich: ['타조', '마리'], acacia: ['아카시아', '그루'], baobab: ['바오밥나무', '그루'], termite: ['흰개미 둑', '개'], safarijeep: ['사파리 지프', '대'], cocoa: ['핫초코', '잔'], firewood: ['장작더미', '더미'],
    sprinkler: ['스프링클러', '개'], gardener: ['정원사', '명'], topiary: ['토피어리', '개'], bubbleman: ['비눗방울 공연자', '명'], picnicmat: ['돗자리', '장'], dates: ['대추야자 바구니', '바구니'], spicesack: ['향신료 자루', '자루'], oasiswell: ['오아시스 우물', '개'], fennec: ['사막여우', '마리'], falcon: ['매', '마리'], brasslamp: ['모로코 등불', '개'], tagine: ['타진 냄비', '개'], beluga: ['벨루가', '마리'], stingray: ['가오리', '마리'], otter: ['해달', '마리'], aquakeeper: ['사육사', '명'], touchpool: ['터치풀', '개'], yukata: ['유카타 손님', '명'], ashiyu: ['족욕탕', '개'], manju: ['온천 만주', '상자'],
    cottoncandy: ['솜사탕', '개'], churrocart: ['츄러스 수레', '대'], earband: ['동물 귀 머리띠', '개'], bumpercar: ['범퍼카', '대'],
    yangban: ['양반', '명'], meosum: ['머슴', '명'], anak: ['물동이 인 아낙', '명'], yeotjang: ['엿장수', '명'], memilmuk: ['메밀묵', '모'], sotdae: ['솟대', '개'], jangseungpole: ['장승', '쌍'], gama: ['가마', '채'],
    briefcase: ['서류 가방', '개'], phonebooth: ['공중전화', '대'], busstop: ['버스 정류장', '개'], busker: ['거리 악사', '명'], icecream: ['아이스크림', '개'],
    cafetable: ['카페 테이블', '개'], magpie: ['까치', '마리'], backpack: ['책가방', '개'], laptop: ['노트북', '대'], globe: ['지구본', '개'],
    snowboard: ['스노보드', '개'], igloo: ['이글루', '개'], snowball: ['눈덩이', '개'], cabbage: ['배추', '포기'], mackerel: ['고등어', '손'],
    ricesack: ['쌀 포대', '포대'], trafficlight: ['신호등', '개'], coffee: ['테이크아웃 커피', '잔'], courier: ['택배 기사', '명'], cheerleader: ['치어리더', '명'],
    popcorn: ['팝콘', '통'], trophy: ['트로피', '개'], helmet: ['안전모', '개'], bricks: ['벽돌 더미', '개'], toolbox: ['공구함', '개'],
    churro: ['츄러스', '개'], anchor: ['닻', '개'], cactus: ['선인장', '그루'], carpet: ['양탄자', '장'], pig: ['돼지', '마리'],
    scarecrow: ['허수아비', '개'], tricycle: ['세발자전거', '대'], paperkite: ['연', '개'], teddy: ['곰 인형', '개'], starfish: ['불가사리', '마리'],
    clownfish: ['흰동가리', '마리'], diver: ['다이버', '명'], milk: ['커피 우유', '병'], stonelamp: ['석등', '개'], capybara: ['카피바라', '마리'],
    odeng: ['어묵꼬치', '개'], gimbap: ['김밥', '줄'], dalgona: ['달고나', '개'], neckpillow: ['목베개', '개'], attendant: ['승무원', '명'],
    toyplane: ['장난감 비행기', '대'], rover: ['탐사 로버', '대'], saucer: ['비행접시', '대'], spacefood: ['우주 식량', '봉지'], gingerbread: ['진저브레드 쿠키', '개'],
    candycane: ['지팡이 사탕', '개'],
    newspaper: ['신문 뭉치', '개'], shoppingbag: ['쇼핑백', '개'], lemonade: ['레몬에이드', '잔'], sunhat: ['밀짚모자', '개'], gat: ['갓', '개'],
    songpyeon: ['송편', '접시'], graduate: ['졸업생', '명'], pizza: ['피자 박스', '판'], mittens: ['벙어리장갑', '켤레'], fox: ['붉은여우', '마리'],
    radish: ['무', '개'], shopcart: ['장바구니 카트', '대'], jogger: ['조깅하는 사람', '명'], manhole: ['맨홀 뚜껑', '개'], referee: ['심판', '명'],
    megaphone: ['메가폰', '개'], ladder: ['사다리', '개'], cementbag: ['시멘트 포대', '개'], hotdog: ['핫도그', '개'], magician: ['마술사', '명'],
    fishnet: ['그물', '개'], sailor: ['선원', '명'], scorpion: ['전갈', '마리'], magiclamp: ['요술 램프', '개'], duck: ['오리', '마리'],
    milkcan: ['우유 통', '개'], skateboard: ['스케이트보드', '개'], hulahoop: ['훌라후프', '개'], seahorse: ['해마', '마리'], coral: ['산호', '개'],
    raccoon: ['너구리', '마리'], pingpong: ['탁구대', '대'], sundae: ['순대', '접시'], goldfish: ['금붕어 봉지', '개'], photocam: ['카메라', '대'],
    backpacker: ['배낭여행객', '명'], spaceflag: ['깃발', '개'], spacebot: ['꼬마 로봇', '대'], elf: ['꼬마 요정', '명'], wreath: ['리스', '개'],
    worker: ['일꾼', '명'], crate: ['상자', '개'], container: ['컨테이너', '개'], gull: ['갈매기', '마리'],
    officer: ['직장인', '명'], vending: ['자판기', '대'], taxi: ['택시', '대'],
    visitor: ['관람객', '명'], balloon: ['풍선', '개'], candy: ['솜사탕 수레', '개'],
    skier: ['스키어', '명'], snowman: ['눈사람', '개'], sled: ['썰매', '개'], pine: ['전나무', '그루'],
    chicken: ['닭', '마리'], sheep: ['양', '마리'], cow: ['소', '마리'],
    parasol: ['파라솔', '개'], planter: ['화분', '개'], hanbok: ['마을 사람', '명'], jangdok: ['장독', '개'],
    persimmon: ['감나무', '그루'], student: ['학생', '명'], bicycle: ['자전거', '대'], bench: ['벤치', '개'],
    grandma: ['장보는 할머니', '명'], fruit: ['과일 상자', '개'], stall: ['노점', '개'], commuter: ['행인', '명'],
    umbrella: ['우산 쓴 사람', '명'], fan: ['응원하는 팬', '명'], ball: ['공', '개'],
    foodtruck: ['푸드트럭', '대'], trash: ['쓰레기통', '개'], cone: ['꼬깔콘', '개'], beam: ['철골', '개'], sunbather: ['피서객', '명'],
    sandcastle: ['모래성', '개'], traveler: ['여행자', '명'], pot: ['항아리', '개'], camel: ['낙타', '마리'],
    gift: ['선물 상자', '개'], caroler: ['캐럴 합창단', '명'], reindeer: ['순록', '마리'],
    shell: ['조개', '개'], crab: ['꽃게', '마리'], fish: ['물고기', '마리'], jelly: ['해파리', '마리'], octopus: ['문어', '마리'],
    dolphin: ['돌고래', '마리'], shark: ['상어', '마리'],
    bigtree: ['동네 큰 나무', '그루'], bigbox: ['컨테이너 탑', '개'], bigpine: ['거대 전나무', '그루'], bighay: ['큰 건초더미', '개'],
    bigparasol: ['대형 파라솔', '개'], bigpersimmon: ['큰 감나무', '그루'], bigstall: ['대형 천막 노점', '개'], bigacacia: ['큰 아카시아', '그루'], bigsupply: ['보급품 더미', '더미'], biggyesu: ['큰 계수나무', '그루'], bigclam: ['거대 대왕조개', '개'], bigigloo: ['큰 이글루', '채'], bigpalm: ['대형 야자수', '그루'],
    bigtent: ['대형 텐트', '개'], biggift: ['거대 선물 상자', '개'], wheel: ['관람차', '대'], coaster: ['롤러코스터', '대'], swing: ['회전그네', '대'],
    guard: ['경비원', '명'], boss: ['보스', '명'], // a level's boss goal carries its own `name` (BOSSES)
  };

  // the levels are built once the names they use exist (a picky-eater stage names its kind)
  const STAGES = Array.from({ length: COUNT }, (_, i) => level(i + 1));
  // Event level k borrows the ladder's difficulty at level 4 + 8(k - 1): gentle start, mid-ladder finish.
  const EVENT_LEVELS = Object.fromEntries(EVENTS.map(ev => [ev.id, Array.from({ length: ev.count }, (_, i) => {
    const k = i + 1, base = level(4 + 8 * i, ev.theme, k);
    return Object.assign(base, { id: `${ev.id}-${k}`, n: k, name: `${k}. ${base.name.replace(/^\d+\. /, '')}` });
  })]));

  // ---------- weekly cup ----------
  // One map a week for everyone (ranking: "주간 대회 맵"), the same on every phone. Weeks are ISO weeks in Korean time, so
  // the key matches the server's week_key() ('IYYY-"W"IW' at Asia/Seoul, supabase/migrations/0006_cup.sql).
  const KST = 9 * 3600e3, DAY = 86400e3;
  function cupWeek(date) {
    const d = new Date(date.getTime() + KST), day = (d.getUTCDay() + 6) % 7; // 0 = Monday, read in Korean time
    const thu = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - day + 3)); // the week's Thursday names its year
    const w = 1 + Math.floor((thu - Date.UTC(thu.getUTCFullYear(), 0, 1)) / DAY / 7);
    return `${thu.getUTCFullYear()}-W${String(w).padStart(2, '0')}`;
  }
  // Milliseconds left until next Monday 00:00 in Korea, when the week's board closes.
  function cupLeft(date) {
    const d = new Date(date.getTime() + KST), day = (d.getUTCDay() + 6) % 7;
    return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - day + 7) - d.getTime();
  }
  // Every ladder map comes round once before any comes again, in a fixed shuffled order; weeks count from 2026-W51.
  const CUP_ORDER = (() => {
    let x = 51; const r = () => ((x = (x * 1103515245 + 12345) >>> 0) / 4294967296);
    const o = REGIONS.map((_, k) => k);
    for (let k = o.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [o[k], o[j]] = [o[j], o[k]]; }
    return o;
  })();
  const CUP_START = Date.UTC(2026, 11, 14); // Monday of 2026-W51
  // The week's level: a plain level of that map's own region (no twist, boss, special or two-star rule), so it is
  // only the map and the score. Its id carries the week: 'cup-2026-W51' (12 characters; scores.level_id allows 16).
  function cupLevel(date) {
    const week = cupWeek(date), d = new Date(date.getTime() + KST);
    const n = Math.floor((Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - CUP_START) / DAY / 7);
    const r = CUP_ORDER[((n % CUP_ORDER.length) + CUP_ORDER.length) % CUP_ORDER.length], first = r * REGION_SIZE + 1;
    const plain = Array.from({ length: REGION_SIZE }, (_, k) => level(first + k)).filter(l => !l.twist && !l.special && !l.hard);
    const base = plain.reduce((a, l) => (Math.abs(l.n - first - 4) < Math.abs(a.n - first - 4) ? l : a));
    return Object.assign(base, { id: `cup-${week}`, week, n: 1, name: `주간 대회 · ${base.name.replace(/^\d+\. /, '')}`, cup: true });
  }

  function goalLabel(g) {
    if (g.kind === 'score') return `${g.n.toLocaleString()}점 달성`;
    if (g.kind === 'eat') { const [name, unit] = NAMES[g.what]; return `${g.name || name} ${g.n}${unit} 삼키기`; }
    if (g.kind === 'noBeam') return '불빛에 한 번도 안 걸리기';
    if (g.kind === 'size') return `${g.n}m까지 커지기`;
    if (g.kind === 'rush') return `${g.t}초 안에 ${g.n.toLocaleString()}점`;
    return g.kind;
  }

  const api = { EVENT_GIFTS, RULES, SPECIALS, THEMES, STAGES, NAMES, TWISTS, TWIST_INFO, BOSSES, TIME_SCALE, STAR3, goalLabel, themeOf, REGIONS, REGION_SIZE, regionOf, EVENTS, EVENT_LEVELS, eventActive, activeEvents, cupWeek, cupLeft, cupLevel };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DuskStages = api;
})(this);
