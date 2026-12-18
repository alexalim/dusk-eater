# 세로 오프닝 그림 프롬프트 (2026-12-18)

지금 오프닝 그림 4장은 가로(4:3) 그림입니다. 휴대폰을 세워서 보면 그림의 가로 35%만 보입니다.
그래서 지금은 카메라가 그림 위를 옆으로 천천히 흐르게 해 두었습니다(`www/story.js`의 `OPENING`에 있는 `pan`).
같은 장면을 세로 구도로 다시 그리면 두 가지가 좋아집니다.
- 화면 전체에 그림이 선명하게 찹니다. 지금은 1086픽셀 높이의 원본을 아이폰 화면 높이만큼 약 2.4배 늘려서, 가까이 보면 조금 부드럽습니다.
- 인물이 잘리지 않습니다.

## 쓰는 법

`docs/art-prompts-v2.md`의 "쓰는 법"과 같습니다.
1. 새 대화 하나에 그림 하나만 만듭니다. 아래 코드 블록 하나만 붙여 넣습니다.
2. 참고 이미지를 함께 넣습니다.
   - `design/art/story/postman-dusk.png`(캐릭터 시트)
   - 지금의 같은 장면 그림 `www/img/story/opening-N.webp`(구도와 색을 맞추려고 넣습니다)
3. 받은 그림에 아래 중 하나라도 있으면 새 대화에서 다시 만듭니다: 콜라주, 흰색 더스크, 테두리 빛, 반질한 3D, 글자.
4. 다운로드 폴더에 받은 뒤 경로를 보내 주세요. 크기를 맞추고, 파일 이름을 붙이고, `pan`을 `[50, 50]`으로 바꾸는 일은 Claude가 합니다.

**세로 구도에서 지킬 것:** 자막이 그림 아래 40%를 덮습니다. 그래서 인물과 중요한 물건은 위쪽 60% 안에 둡니다.

---

### 1. ✅ 완료 — `opening-1` — 해가 질 무렵, 세상 모든 것에는 그림자 친구가 하나씩 생겨요.

```
Create ONE single illustration in tall portrait 9:16 format. One picture only: not a collage, not a grid, not a storyboard, no panels, no borders, no text or letters anywhere.

Reference images: use the attached character sheet ONLY to match the style of the shadow friends; use the attached landscape painting ONLY to match the place, colors and light. Recompose it for a tall frame; do not copy its layout.

Scene: A quiet Korean hanok alley at sunset seen from low, looking up the lane. A big yellow ginkgo tree and an old street lamp stand tall in the middle distance; a tabby cat sits on the stone wall at one side, a wooden bench below it. Every object casts a long soft purple shadow toward the viewer, and each shadow has two small round white eyes, as if it had just woken up. The setting sun and a far hill with a slim tower sit near the top of the frame.

Light and colors: warm late-afternoon sun, long soft shadows reaching down the picture, honey yellow, peach and apricot sky, lavender shadows.

Composition: the tree, the lamp, the cat and the shadows' eyes all in the upper 60% of the frame; the lower 40% is calm ground with only the shadows' long tails (subtitles will cover it).

Style: hand-painted children's picture book, gouache with a little colored pencil on watercolor paper, soft even paper grain, gentle visible brush strokes, slightly uneven hand-drawn outlines, matte colors, a limited palette of 5 or 6 colors, simple shapes, calm empty areas.

Avoid: 3D render, glossy or plastic look, oil-paint filter or heavy impasto texture, glowing outlines, rim light, bloom, sparkles, lens flare, faces on objects, a purple haze over everything, crowded detail.
```

### 2. ✅ 완료 — `opening-2` — 그림자 친구들은 늘 곁에 있었지만, 한 번도 "고마워"라고 말해 본 적이 없대요.

```
Create ONE single illustration in tall portrait 9:16 format. One picture only: not a collage, not a grid, not a storyboard, no panels, no borders, no text or letters anywhere.

Reference images: use the attached character sheet ONLY to match the style of the shadow friends; use the attached landscape painting ONLY to match the place, colors and light. Recompose it for a tall frame; do not copy its layout.

Scene: Against a sunlit stone wall with ivy at the top, a blue bicycle with a wicker basket leans on the wall; below it a picnic basket with a checked cloth and a clay pot with a leafy plant stand side by side. Each one has its own purple shadow friend lying on the ground beside it, with two small round white eyes, glancing up shyly at its object as if wanting to say something but not daring to. A few ginkgo leaves on the ground.

Light and colors: warm late-afternoon sun, honey yellow and peach, lavender shadows, quiet and a little wistful.

Composition: the bicycle high in the frame, the basket and pot below it, all three shadows' eyes within the upper 60%; the lower 40% is calm sunlit ground.

Style: hand-painted children's picture book, gouache with a little colored pencil on watercolor paper, soft even paper grain, gentle visible brush strokes, slightly uneven hand-drawn outlines, matte colors, a limited palette of 5 or 6 colors, simple shapes, calm empty areas.

Avoid: 3D render, glossy or plastic look, oil-paint filter or heavy impasto texture, glowing outlines, rim light, bloom, sparkles, lens flare, faces on objects, a purple haze over everything, crowded detail.
```

### 3. ✅ 완료 — `opening-3` — 그때 작은 유령 더스크가 우체부 모자를 썼어요. "내가 대신 전해 줄게!"

```
Create ONE single illustration in tall portrait 9:16 format. One picture only: not a collage, not a grid, not a storyboard, no panels, no borders, no text or letters anywhere.

Reference images: use the attached character sheet ONLY to match how Dusk looks; use the attached landscape painting ONLY to match the place, colors and light. Recompose it for a tall frame; do not copy its layout.

Scene: In a quiet Korean hanok alley with stone walls and ivy, Dusk rises out of a patch of shade and puts the postman cap on with both hands, smiling, determined. The mailbag is still flat and empty. Three shadow friends on the ground around Dusk look up at it, hopeful.

Dusk (the main character): a small round ghost shaped like a soft draped cloth with a wavy hem. Body color: soft lavender purple, about #C8B4E6, evenly over the whole body; never white, never grey, never pink. The top of the head ends in one soft tip bent to one side. A small mustard-yellow crescent moon on the forehead. Two simple dark oval eyes, each with one tiny white dot. Faint pink cheeks. Two tiny stubby arms. Flat matte paint, no glow, no shine. Dusk wears a small navy postman cap with a yellow star badge and a worn brown leather mailbag on a strap across the body.

Light and colors: warm late-afternoon sun, long soft shadows, honey yellow and peach with lavender only on Dusk and the shadows.

Composition: Dusk large, centered, its head about one fifth from the top; Dusk and the three shadows all within the upper 60%; the lower 40% is calm alley floor.

Style: hand-painted children's picture book, gouache with a little colored pencil on watercolor paper, soft even paper grain, gentle visible brush strokes, slightly uneven hand-drawn outlines, matte colors, a limited palette of 5 or 6 colors, simple shapes, calm empty areas.

Avoid: 3D render, glossy or plastic look, oil-paint filter or heavy impasto texture, glowing outlines, rim light, bloom, sparkles, lens flare, star-shaped eye highlights, faces on objects, a purple haze over everything, crowded detail.
```

### 4. ✅ 완료 — `opening-4` — 그늘을 냠냠 먹으면 그림자 친구가 편지를 맡겨 줘요. 자, 첫 배달을 떠나 볼까요?

```
Create ONE single illustration in tall portrait 9:16 format. One picture only: not a collage, not a grid, not a storyboard, no panels, no borders, no text or letters anywhere.

Reference images: use the attached character sheet ONLY to match how Dusk looks; use the attached landscape painting ONLY to match the place, colors and light. Recompose it for a tall frame; do not copy its layout.

Scene: At the bottom of a hanok alley that winds up toward a far hill with a slim tower, Dusk happily slurps up a patch of shade, eyes closed in joy. Right in front of Dusk, a shadow friend rises from the ground holding up a small envelope with a red wax seal, handing it over. Small white daisies by the wall, ginkgo leaves on the road. The winding road leads the eye up toward the evening sky: the journey ahead.

Dusk (the main character): a small round ghost shaped like a soft draped cloth with a wavy hem. Body color: soft lavender purple, about #C8B4E6, evenly over the whole body; never white, never grey, never pink. The top of the head ends in one soft tip bent to one side. A small mustard-yellow crescent moon on the forehead. Two simple dark oval eyes, each with one tiny white dot. Faint pink cheeks. Two tiny stubby arms. Flat matte paint, no glow, no shine. Dusk wears a small navy postman cap with a yellow star badge and a worn brown leather mailbag on a strap across the body.

Light and colors: warm sunset, honey yellow, peach and apricot sky, lavender only on Dusk and the shadows.

Composition: Dusk, the letter and the shadow friend in the middle band of the frame (from about 25% to 60% down); the road and sky above; the lower 40% is calm road.

Style: hand-painted children's picture book, gouache with a little colored pencil on watercolor paper, soft even paper grain, gentle visible brush strokes, slightly uneven hand-drawn outlines, matte colors, a limited palette of 5 or 6 colors, simple shapes, calm empty areas.

Avoid: 3D render, glossy or plastic look, oil-paint filter or heavy impasto texture, glowing outlines, rim light, bloom, sparkles, lens flare, star-shaped eye highlights, faces on objects, a purple haze over everything, crowded detail.
```
