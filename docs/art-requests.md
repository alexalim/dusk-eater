# 원화 요청서 — 이미지 AI 프롬프트 모음

게임에 넣을 그림 30장을 이미지 AI로 만들 때 쓰는 프롬프트입니다. 지금 게임 캐릭터(`design/art/ghost-*.png`)와 지도 그림을 만든 화풍에 맞췄습니다.

**넣는 방법**: 받은 그림을 아래 표의 **파일 이름**으로 `design/art/` 아래 해당 폴더에 넣고 Claude에게 "원화 넣었어"라고 말하면 됩니다. 크기 조정, 배경 지우기, 압축은 Claude가 합니다. 그림이 아직 없는 자리는 지금 쓰는 임시 그림이 그대로 나옵니다.

---

## 0. 공통 스타일 (모든 프롬프트 앞에 붙이기)

```
cute chibi storybook illustration, soft glossy 3D cartoon style, pastel lavender purple and warm gold palette,
gentle dusk lighting, little stars and sparkles, rounded shapes, cozy and healing mood, high detail, no text, no letters, no watermark
```

**주인공 더스크 설명 (더스크가 나오는 그림에 함께 붙이기)**

```
Dusk: a small round translucent lavender ghost with a wavy bottom edge and a soft pointed tip on the head curling to one side,
a small golden crescent moon mark on the forehead, big glossy dark-purple eyes with star-shaped highlights, pink blush cheeks,
tiny stubby arms, a soft golden glow; wearing a tiny navy postman cap with a gold star badge and a small brown leather mailbag across the body
```

> 이야기에서 더스크는 **우체부 유령**입니다. 모자와 우편 가방은 이야기 그림(2장)과 캐릭터 시트(1장)에만 넣습니다. 게임 안 캐릭터 그림에는 넣지 않습니다.

---

## 1. 캐릭터 시트 — 1장 (먼저 만들기)

다른 그림을 만들 때 참고 이미지로 넣으면 더스크 모습이 그림마다 같게 나옵니다.

| 파일 | 폴더 | 프롬프트 (공통 + 더스크 설명 뒤에) | 비율 |
|---|---|---|---|
| `postman-dusk.png` | `design/art/story/` | `character reference sheet of Dusk the postman ghost: front view, side view, happy pose holding a glowing envelope, plain white background` | 16:9 |

---

## 2. 이야기 그림 — 14장 (장마다 시작 1장 + 끝 1장)

게임 안 컷신의 첫 장면에 나옵니다. 가로 4:3, 배경까지 꽉 찬 그림입니다. **가운데 아래쪽을 비워 두면** 대사 칸에 가리지 않습니다.

| 파일 | 장면 | 프롬프트 (공통 + 더스크 설명 뒤에) |
|---|---|---|
| `s1-in.png` | 1장 시작: 우체부가 되는 더스크 | `Dusk putting on a tiny postman cap at dusk in a quiet Korean neighborhood street, little shadow friends of a cat, a bench and a tree peeking out and holding tiny envelopes toward Dusk` |
| `s1-out.png` | 1장 끝: 할머니께 첫 편지 | `a kind Korean grandmother with a shopping basket smiling warmly as Dusk hands her a glowing envelope, evening market street, warm lantern light` |
| `s2-in.png` | 2장 시작: 눈 나라 도착 | `Dusk shivering happily in a snowy village with an igloo and soft snowfall, envelopes tucked in the mailbag, pastel aurora sky` |
| `s2-out.png` | 2장 끝: 아기 펭귄 | `a fluffy baby penguin hugging a glowing envelope next to Dusk on an ice field under a starry polar sky` |
| `s3-in.png` | 3장 시작: 북적이는 거리 | `Dusk flying over a busy cheerful crossroads and a traditional Korean market at dusk, mailbag overflowing with glowing envelopes` |
| `s3-out.png` | 3장 끝: 떡집 사장님 | `a gentle middle-aged rice cake shop owner in an apron wiping a happy tear while reading a glowing letter, steaming rice cakes, early morning shop light, Dusk beside` |
| `s4-in.png` | 4장 시작: 바다로 | `Dusk at a sunset beach holding the mailbag above the waves, a seabed village with kelp and coral faintly glowing under the water` |
| `s4-out.png` | 4장 끝: 해녀 할머니 | `a smiling elderly Korean haenyeo diver in a black diving suit with an orange float, receiving a glowing letter from Dusk underwater among kelp and coral` |
| `s5-in.png` | 5장 시작: 먼 땅 | `Dusk resting in the small shade of an acacia tree on a golden savanna, giraffes and elephants far away, hot sun, heat shimmer` |
| `s5-out.png` | 5장 끝: 허수아비 | `a lonely friendly scarecrow in a golden farm field at sunset smiling as Dusk gives it a glowing letter, little birds perched on its arms` |
| `s6-in.png` | 6장 시작: 밤 축제 | `Dusk floating through a lively Korean night market festival with lanterns, an aquarium glow and onsen steam in the background` |
| `s6-out.png` | 6장 끝: 온천 너구리 | `a chubby raccoon dog relaxing in a steaming hot spring with a towel on its head, reading a glowing letter, Dusk floating nearby, starry night` |
| `s7-in.png` | 7장 시작: 하늘 너머 | `Dusk looking out of an airplane window at the stars, then a rocket and a big glowing full moon ahead, the mailbag holding one big golden envelope` |
| `s7-out.png` | 7장 끝: 옥토끼와 마지막 편지 | `the moon rabbit with a rice cake mortar on the moon surface hugging a big golden letter with Dusk, Earth glowing in the sky, hundreds of tiny shadow friends waving` |

---

## 3. 1스테이지 설명 그림 — 8장

설명 카드 가운데에 나옵니다. 가로 16:10, **배경은 연보라 단색(#efe6ff)**, 화면 요소(화살표, 고리)는 그림 안에 크게 그립니다. 우체부 모자와 가방은 빼고 **게임 속 더스크 모습**으로 그립니다.

| 파일 | 폴더 | 알려 줄 내용 | 프롬프트 (공통 + 더스크 설명에서 모자·가방 빼고) |
|---|---|---|---|
| `move.png` | `design/art/tut/` | 화면을 끌면 움직여요 | `a cartoon finger swiping on the screen, Dusk gliding along a row of big golden arrows toward a little flag, plain lavender background` |
| `shade.png` | `design/art/tut/` | 햇빛에선 줄고 그늘에 숨어요 | `left: Dusk shrinking and sweating under a bright cartoon sun; right: Dusk happy and big inside a purple building shadow, plain lavender background` |
| `eat.png` | `design/art/tut/` | 주황 고리는 먹을 수 있어요 | `a cute orange cat standing in a glowing orange ring on the ground, Dusk opening its mouth wide to gulp it, plain lavender background` |
| `grow.png` | `design/art/tut/` | 먹을수록 커져요 | `three Dusks in a row growing from small to medium to big, each one happier, plain lavender background` |
| `spit.png` | `design/art/tut/` | 뱉기로 좀비와 등불을 | `Dusk spitting a little dark-violet blob that blows out a guard's lantern and makes a goofy green zombie bounce away, a round spit button glowing, plain lavender background` |
| `day.png` | `design/art/tut/` | 해가 움직이면 그늘도 움직여요 | `a sun moving along a top bar from left to right while a building's purple shadow swings underneath, Dusk following the shadow, plain lavender background` |
| `mission.png` | `design/art/tut/` | 미션 3개를 하면 밤이 일찍 와요 | `three cute checkmark cards and a big golden crescent moon rising, Dusk cheering, plain lavender background` |
| `pinch.png` | `design/art/tut/` | 두 손가락으로 크게·작게 | `two cartoon fingers pinching outward with a small and a big view of Dusk, plain lavender background` |

---

## 4. 그림자를 드리우는 것들 — 4장

하늘에 떠서 그림자를 만드는 물체입니다. **배경 없이(투명) 물체 하나만**, 3/4 각도로 그립니다. 기존 17종(`design/art/casters/`)과 같은 화풍입니다.

| 파일 | 폴더 | 어디 | 프롬프트 (공통 뒤에) |
|---|---|---|---|
| `penguin.png` | `design/art/casters/` | 남극 | `a cheerful emperor penguin marching, wearing a tiny gold star badge and a lavender scarf, single object, transparent background` |
| `hotair.png` | `design/art/casters/` | 사바나 | `a safari hot air balloon with lavender and gold stripes, a woven basket, small star flags, floating, single object, transparent background` |
| `earth.png` | `design/art/casters/` | 달 | `a cute smiling planet Earth with blue oceans and green continents, a soft glow and a gold star orbiting it, single object, transparent background` |
| `cloud.png` | `design/art/casters/` | 구름 판 (모든 지도) | `a fluffy cute white cloud with a sleepy smile, soft lavender shading, small sparkles, floating, single object, transparent background` |

> `cloud.png`는 지금 Claude가 3D로 만든 임시 그림이 들어 있습니다. 새 그림으로 덮어쓰면 됩니다.

---

## 만들 때 팁

- **캐릭터 시트를 먼저** 만들고, 이후 그림마다 그 시트를 참고 이미지로 넣으면 더스크가 그림마다 같게 나옵니다.
- 이미지 AI가 글자를 넣으면 다시 만들어 주세요. 게임 안에 한국어 대사가 따로 나오기 때문입니다.
- 마음에 드는 그림부터 몇 장씩 넣어도 됩니다. 없는 그림은 임시 그림이 계속 나옵니다.
