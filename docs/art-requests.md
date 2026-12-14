# 원화 요청서 — 이미지 AI 프롬프트 모음

게임에 넣을 그림 33장을 이미지 AI로 만들 때 쓰는 프롬프트입니다. 지금 게임 캐릭터(`design/art/ghost-*.png`)와 지도 그림을 만든 화풍에 맞췄습니다.

**넣는 방법**: 받은 그림을 아래 표의 **파일 이름**으로 `design/art/` 아래 해당 폴더에 넣고 Claude에게 "원화 넣었어"라고 말하면 됩니다. 크기 조정, 배경 지우기, 압축은 Claude가 합니다. 그림이 아직 없는 자리는 지금 쓰는 임시 그림이 그대로 나옵니다.

---

## 0. 공통 스타일 (모든 프롬프트 앞에 붙이기) — 2026-12-14 개정

테스터 의견: "그림이 너무 AI 같고 자연스럽지 않다." 예전 문구(아래 접어 둔 것)에는 이미지 AI 특유의 그림을 부르는 말이 몰려 있었습니다:
`glossy 3D`(반질한 플라스틱 질감), `sparkles`(반짝이), `glow`(테두리 빛), `high detail`(빈틈 없이 꽉 찬 묘사), `star-shaped highlights`(눈 속 별).
새 문구는 **손으로 그린 그림책**처럼 보이도록 질감, 붓자국, 제한된 색, 장면마다 다른 빛을 요구하고, 그 말들을 뺍니다.

```
hand-painted children's picture book illustration, gouache and colored pencil on textured watercolor paper,
visible brush strokes and paper grain, slightly uneven hand-drawn outlines, matte surfaces, a limited palette of
5 or 6 colors, natural light that fits the scene and the time of day, simple shapes with calm empty areas,
gentle cozy mood, no text, no letters, no watermark
```

**피할 것 (프롬프트 끝에 붙이기)** — 제외 칸이 따로 있는 도구면 그 칸에 넣습니다.

```
Do not use: 3D render, glossy or plastic look, glowing outlines, rim light, bloom, sparkles, lens flare,
star-shaped eye highlights, faces on objects, purple haze over the whole picture, hyper-detailed background
```

**주인공 더스크 설명 (더스크가 나오는 그림에 함께 붙이기)**

```
Dusk: a small round ghost like a soft draped cloth, its whole body clearly soft lavender purple (not white, not grey), a wavy bottom edge, the top of the head ending in a
small soft tip bent to one side, a small mustard-yellow crescent moon mark on the forehead, two simple dark oval eyes
with one small white dot each, faint pink cheeks, tiny stubby arms; flat matte color with soft painted shading, no glow
```

모자와 가방이 필요한 그림(캐릭터 시트, 장면 그림 14장, 오프닝 3·4, 로딩)에는 다음 문구를 더스크 설명 뒤에 붙입니다.

```
wearing a small navy postman cap with a yellow star badge and a worn brown leather mailbag across the body
```

**색과 빛**: 연보라는 더스크의 색으로만 씁니다. 배경은 장소의 색을 그대로 씁니다. 눈 마을은 차가운 흰색과 파란색, 사바나는 황토색, 야시장은 붉은 등불빛입니다. 해 질 녘 분위기는 노을빛 하늘 한쪽 정도로만 둡니다.

**장면 프롬프트 고쳐 쓰기**: 아래 표의 장면 프롬프트에 남은 다음 말은 바꿔서 넣습니다.

| 원래 말 | 바꿀 말 |
|---|---|
| `glowing envelope` | `a cream paper envelope with a red wax seal` |
| `sparkling eyes`, `sparkly trail` | 빼기 |
| `soft glow`, `warm lantern light` 의 glow | `warm lantern light` 만 남기기 |
| `cute smiling ...`(물건에 얼굴) | 얼굴 없이 물건 그대로 |
| `dreamy` | 빼기 |

> 게임 안 더스크(`ghost-*.png`)와 그림자 물체(`casters/`)도 결국 같은 화풍으로 바꿔야 그림끼리 따로 놀지 않습니다. 먼저 §10의 시험 그림 3장으로 방향을 확인한 뒤 순서대로 바꿉니다.

<details><summary>예전 공통 스타일 (2026-12-14 이전, 쓰지 않음)</summary>

```
cute chibi storybook illustration, soft glossy 3D cartoon style, pastel lavender purple and warm gold palette,
gentle dusk lighting, little stars and sparkles, rounded shapes, cozy and healing mood, high detail, no text, no letters, no watermark
```

</details>

> 이야기에서 더스크는 **우체부 유령**입니다. 모자와 우편 가방은 캐릭터 시트, 챕터 컷신 14장, 오프닝 3·4, 로딩 그림에 넣습니다. 게임 플레이와 튜토리얼 속 더스크에는 모자·가방을 넣지 않습니다. 오프닝 1·2에는 더스크 자체가 등장하지 않습니다.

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

## 5. 오프닝 그림 — 4장

처음 "시작"을 누르면 1레벨 전에 나오는 그림책 첫 장면입니다. 화면 가운데에 그림 전체가 나오고, 아래에 자막이 한 줄 붙습니다. **가로 4:3**이고 배경까지 꽉 채운 그림입니다. 지금은 장(章) 그림을 빌려 쓰고 있어서 1·2컷에도 더스크가 보입니다. 이 그림들이 오면 **1·2컷에는 더스크가 나오지 않습니다.**

| 파일 | 폴더 | 자막 | 프롬프트 |
|---|---|---|---|
| `opening-1.png` | `design/art/story/` | 해가 질 무렵, 세상 모든 것에는 그림자 친구가 하나씩 생겨요. | 공통 뒤에: `a quiet Korean neighborhood at dusk seen from a low angle, long purple shadows stretching from a cat, a bench, a tree and a lamp post, each shadow with tiny cute eyes, no ghost, no people in focus` |
| `opening-2.png` | `design/art/story/` | 그림자 친구들은 늘 곁에 있었지만, 한 번도 "고마워"라고 말해 본 적이 없대요. | 공통 뒤에: `close-up of little shadow creatures with tiny eyes sitting quietly beside the things that cast them (a shopping basket, a bicycle, a potted plant), looking up a little shy and wistful, soft evening light, no ghost` |
| `opening-3.png` | `design/art/story/` | 그때 작은 유령 더스크가 우체부 모자를 썼어요. "내가 대신 전해 줄게!" | 공통 + 더스크 설명 뒤에: `Dusk floating up from the shade, putting the tiny postman cap on with both hands and smiling, the mailbag still empty, shadow friends gathering around with sparkling eyes` |
| `opening-4.png` | `design/art/story/` | 그늘을 냠냠 먹으면 그림자 친구가 편지를 맡겨 줘요. 자, 첫 배달을 떠나 볼까요? | 공통 + 더스크 설명 뒤에: `Dusk happily gulping a patch of purple shade while a small shadow friend hands over a glowing envelope, the road ahead winding into a warm sunset town` |

---

## 6. 로딩 그림 — 1장

앱을 켤 때 기다리는 동안 나오는 그림입니다. **세로 9:16**이고 배경까지 꽉 채웁니다. **아래쪽 4분의 1을 비워 두면** 진행 막대와 글자가 그 위에 들어갑니다.

| 파일 | 폴더 | 프롬프트 (공통 + 더스크 설명 뒤에) |
|---|---|---|
| `loading.png` | `design/art/story/` | `tall vertical poster: Dusk the postman ghost flying over a dreamy dusk sky above a tiny round town, a trail of glowing envelopes fluttering behind, big crescent moon, soft clouds, empty calm sky area at the bottom quarter` |

> 이 그림은 화면에 연결하는 작업이 따로 필요합니다. 그림을 넣어 주시면 Claude가 로딩 화면을 바꿉니다.

---

## 7. 날아가는 편지 — 1장

장이 끝날 때 다음 지역으로 편지가 날아가는 연출에 씁니다. **배경 없이(투명) 편지 하나만** 그립니다.

| 파일 | 폴더 | 프롬프트 (공통 뒤에) |
|---|---|---|
| `letter-fly.png` | `design/art/story/` | `a single glowing golden envelope with a small star seal, flying diagonally with a soft sparkly trail and two tiny paper wings, single object, transparent background` |

> 이 그림도 연출을 새로 만들어야 합니다. 그림을 넣어 주시면 Claude가 장 끝 장면에 연결합니다.

---

## 9. 다시 만들 설명 그림 — 2장 (2026-12-08)

게임에 넣어 보니 두 장이 작은 설명 카드에서 뜻이 잘 전해지지 않습니다. 설명 카드의 그림 칸은 **높이 약 120px**(가로 약 190px)로 작습니다. 그래서 **큰 모양 3~4개만** 두고, 칸 나누기나 도표는 쓰지 않습니다. 나머지 조건은 §3과 같습니다: 가로 16:10, 연보라 단색 배경(#efe6ff), 모자·가방 없는 게임 속 더스크.

| 파일 | 폴더 | 무엇이 문제였나 | 알려 줄 내용 |
|---|---|---|---|
| `pinch.png` | `design/art/tut/` | 작은 더스크 → 큰 더스크로만 보여서 `grow.png`(먹을수록 커져요)와 거의 같음 | 손가락으로 **화면을 확대**하는 것. 더스크만 커지는 게 아니라 주변까지 함께 커져야 함 |
| `day.png` | `design/art/tut/` | 여러 칸짜리 도표라 작은 카드에서 안 보임 | 해가 움직이면 **그림자도 움직인다**는 것 하나만 |

**pinch.png** (공통 + 더스크 설명에서 모자·가방 빼고 뒤에)

```
two identical cute cartoon smartphones side by side. Left phone: a zoomed-out top-down view of a tiny lavender town with
small houses, round trees and a tiny Dusk on the road. Right phone: the exact same scene zoomed in, so the houses, the trees
and Dusk all look bigger together and fill the screen, Dusk the same size compared to the houses in both phones.
Two cartoon fingers spreading apart on the right phone's screen with small outward arrows, a big golden arrow from the left
phone to the right phone, a small magnifying glass with a plus sign above. Large simple shapes, few elements, readable at a
very small size, plain lavender background
```

**day.png** (공통 + 더스크 설명에서 모자·가방 빼고 뒤에)

```
one simple scene, no panels and no diagram: a single cute lavender house standing on the ground with a long purple shadow
stretching to the right, a big friendly cartoon sun in the upper left with a curved golden dotted arrow arcing to the upper
right to show where the sun moves next, a faint see-through outline of the same shadow pointing to the left to show the shadow
swinging around, Dusk happily hiding inside the purple shadow. Large simple shapes, very few elements, readable at a very
small size, plain lavender background
```

> 확인 방법: 그림을 가로 190px 정도로 줄여 봤을 때도 무엇을 알려 주는지 바로 보이면 됩니다.

---

## 10. 덜 AI처럼 — 시험 그림 3장 (2026-12-14)

새 공통 스타일(§0)이 맞는지 먼저 3장만 만들어 봅니다. 세 장 모두 **공통 + 더스크 설명 + 모자·가방 + 아래 장면 + 피할 것** 순서로 붙입니다.

| 순서 | 파일 | 폴더 | 비율 | 장면 |
|---|---|---|---|---|
| 1 | `postman-dusk.png` | `design/art/story/` | 16:9 | `character reference sheet of Dusk: front view, side view, and holding a cream paper envelope with a red wax seal, plain off-white paper background` |
| 2 | `loading.png` | `design/art/story/` | 9:16 | `tall vertical picture: Dusk flying low over the rooftops of a small Korean town at sunset, a few envelopes tucked under one arm, a pale crescent moon in a peach and blue sky, the bottom quarter left as plain calm sky` |
| 3 | `s1-in.png` | `design/art/story/` | 4:3 | `Dusk putting on the postman cap in a quiet Korean alley in late afternoon, stone walls and tiled roofs, a real tabby cat sitting by a doorway looking up at Dusk, long soft shadows, the lower middle left open for a speech box` |

**받은 그림 확인하기** — 하나라도 해당하면 다시 만듭니다.

- [ ] 물체 테두리가 빛나거나, 빛 번짐·반짝이가 있다
- [ ] 표면이 반질반질한 플라스틱이나 3D 렌더처럼 보인다
- [ ] 눈 속에 별 모양 반사광이 있다
- [ ] 그림 전체가 보라색 안개에 덮여 있다
- [ ] 화면 구석구석까지 빈틈없이 꽉 차 있다(쉴 공간이 없다)
- [ ] 벤치, 나무, 해처럼 얼굴이 없어야 할 물건에 얼굴이 있다
- [ ] 글자나 서명이 들어가 있다

> **2026-12-14 결과**: 세 장 모두 체크리스트를 통과해 게임에 들어갔습니다(`loading.webp`, `story/s1-in.webp`; 캐릭터 시트는 참고용). 이 방향으로 확정합니다. 다음 그림부터는 이 캐릭터 시트를 참고 이미지로 함께 넣어 주세요. 남은 그림의 바로 붙여 넣을 프롬프트는 `docs/art-prompts-v2.md`에 있습니다(한 대화에 한 장씩).

세 장이 괜찮으면 "원화 넣었어"라고 말해 주세요. Claude가 게임에 넣습니다. 그다음 같은 방식으로 이야기 그림 14장, 오프닝 4장, 게임 속 더스크 3장 순으로 바꿉니다.

---

## 만들 때 팁

- **새 화풍(§0, 2026-12-14)으로 만들 때도 캐릭터 시트를 먼저** 만들고, 이후 그림마다 그 시트를 참고 이미지로 넣으면 더스크가 그림마다 같게 나옵니다.
- 이미지 AI가 글자를 넣으면 다시 만들어 주세요. 게임 안에 한국어 대사가 따로 나오기 때문입니다.
- 마음에 드는 그림부터 몇 장씩 넣어도 됩니다. 없는 그림은 임시 그림이 계속 나옵니다.


---

## 8. 제작 후 검토 및 추가 명세

### 우선 보완 사항

- **P0 — 먹기 규칙:** eat.png는 원문대로 고양이를 먹는 듯 표현되었다. 게임 스토리가 그림자를 먹는 설정이라면, 실제 동물은 그대로 두고 바닥의 보라색 그림자만 흡수하도록 아트를 수정한다. opening-4.png도 독립된 그림자 영역을 흡수하는 방향으로 보완한다. 실제 게임 동작과 일치하는지 먼저 확인할 것.
- **P0 — 확대와 성장 구분:** pinch.png는 카메라 확대인지 캐릭터 크기 변화인지 혼동될 수 있다. 동일한 배경 오브젝트와 화면 프레임도 함께 확대/축소하여 카메라 조작임을 드러낸다.
- **P1 — 뱉기:** 최초 이미지의 경비원이 유령과 유사하여 사람 경비원과 녹색 좀비를 구분하는 수정본으로 대체했다. 실제 게임 버튼과 색상 및 모양 검증 필요.
- **P1 — 그림자 친구:** 물체에 붙어 있는 보라색 실루엣 상태와 독립 캐릭터 상태를 별도로 정의한다. 더스크의 초승달·금테·우체부 모자와 구별한다.
- **P1 — 지역 구별:** 한국 골목·전통시장·야시장의 장소 차이를 실제 지도 오브젝트 및 NPC 배치와 확인한다. 사바나에서 농장으로 이동하는 서사 연결도 검토한다.
- **P2 — 반짝임:** 그림자 생성 오브젝트의 장식과 광채가 충돌 판정 또는 그림자 실루엣에 반영되지 않도록 별도의 충돌 마스크를 사용한다.

### 인게임 적용 권장 기준 (기존 코드 확인 전 제안)

| 자산 | 원화 비율 | 권장 런타임 크기 | 검수 기준 |
|---|---|---|---|
| 캐릭터 시트 | 16:9 | 원화 보관 | 정면·측면·편지 포즈 |
| 컷신/오프닝 | 4:3 | 1280×960 | 하단 중앙 25% 대사 안전 영역 |
| 튜토리얼 | 16:10 | 960×600 | 작은 카드에서도 조작 인지 가능, #efe6ff 계열 배경 |
| 오브젝트 | 정사각 | 512×512 또는 1024×1024 | RGBA, 본체 전체 노출, 바닥 그림자 없음 |
| 로딩 | 9:16 | 1080×1920 목표 | 하단 25% UI 안전 영역 |
| 편지 | 정사각 권장 | 512×512 또는 1024×1024 | RGBA, 날개와 빛 궤적 보존 |

위 크기는 원화 변경 요구가 아니라 배포용 제안이다. 원화 PNG는 그대로 보존하고, 크기 조정 시 비율 유지 및 투명 패딩을 사용한다. 단색 배경은 생성 이미지의 미세한 그라데이션이 있으므로 정확한 #efe6ff가 필요한 경우 별도 후처리한다.

### 구현 체크리스트
- [ ] 원본 ghost-*.png 및 기존 casters 17종과 실제 인게임 외형 비교
- [ ] 파일 경로와 대소문자 확인, 기존 파일 백업 후 교체
- [ ] 컷신 14장/오프닝 4장 재생 순서 및 대사 연결
- [ ] 튜토리얼 8개 이미지와 실제 버튼/조작 일치
- [ ] 로딩 화면 safe area와 프로그레스 UI 연결
- [ ] 편지 비행 연출 앵커 및 경로, 다음 지역 전환 연결
- [ ] 투명 오브젝트의 알파와 그림자·충돌 마스크 분리
- [ ] 모바일 해상도 테스트, 메모리 및 로딩 시간 확인

제작에는 기본 이미지 생성 기능을 사용했다. 원래 요청서의 장면별 프롬프트를 유지하면서 컷신 대사 여백, 튜토리얼 가시성, 투명 오브젝트 여백을 추가로 지시했다. 기존 게임 소스 및 원본 캐릭터 이미지는 제공되지 않아 실제 게임 연결 상태는 검증하지 않았다.
