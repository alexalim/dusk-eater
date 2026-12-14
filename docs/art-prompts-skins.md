# 스킨 33종 새 화풍 프롬프트 (2026-12-14)

상점 스킨 33종을 새 화풍으로 다시 그리는 프롬프트입니다. **A. 3방향 시트 18장**과 **B. 앞모습 15장**, 합쳐 33장입니다.

## 쓰는 법

1. **새 대화 하나에 그림 하나.** 코드 블록 하나만 붙여 넣습니다.
2. **참고 이미지 2장 첨부**: `design/art/ref/luna-front.png`(새 루나 앞모습)와 `design/art/story/postman-dusk.png`(캐릭터 시트).
3. **투명 배경**으로 받습니다. 흰 배경으로 나오면 Claude가 지웁니다.
4. 받은 뒤 확인할 것:
   - 체크리스트(테두리 빛·반짝이·반질한 3D·오일 필터 질감·글자) 해당 없음
   - 앞모습은 **입을 벌린 웃는 얼굴과 두 눈이 또렷해야** 합니다. 게임이 그 자리에 입 벌리기·눈 감기를 덧그립니다.
   - A의 시트는 **세 칸이 같은 크기로 나란히**(왼쪽부터 앞·옆(오른쪽을 봄)·뒤) 있어야 합니다.
5. 다운로드 폴더에 받은 뒤 경로를 보내 주세요. Claude가 넣는 일:
   - 파일 이름 붙이기 (A → `design/art/turn/<이름>.png`, B → `design/art/skins/<이름>.png`)
   - 배경 정리, 얼굴 위치 확인
   - `tools/skins/pack.py` 실행

> 순서 추천: 플레이어가 가장 먼저 얻는 스킨부터 하면 좋습니다. 루나 시트 → 솜사탕(Lv.5) → 프로스트(Lv.10) → 나머지.

---

## A. 3방향 시트 18장 (가로 3:2, 앞·옆·뒤)

옆·뒤 모습은 게임에서 더스크가 옆으로 가거나 화면 안쪽으로 갈 때 보입니다. 시트의 앞모습이 상점과 게임의 스킨 그림이 됩니다.

### A1. ✅ 완료 — `luna` — 루나 (기본)

```
Create ONE character turnaround picture in landscape 3:2 format with a transparent background (if transparency is not possible, a plain flat white background). It shows the same character three times in three equal columns side by side: left column FRONT view, middle column SIDE view facing RIGHT, right column BACK view. All three the same size and standing on the same invisible line, with clear empty space between them. Nothing else in the picture: no labels, no arrows, no text, no extra poses.

Reference images: use the attached pictures ONLY to match Dusk's shape, face and painting style. Do not copy their layout, pose or outfit.

Skin: a small dark navy cape with a mustard-yellow trim and a crescent moon clasp at the neck, a small navy bow on the head tip.

Dusk's shape (keep exactly): a small round ghost shaped like a soft draped cloth with a wavy hem, the top of the head ending in one soft tip bent to one side, a small mustard-yellow crescent moon on the forehead, two simple dark oval eyes each with one tiny white dot, faint pink cheeks, two tiny stubby arms.

Body color: soft lavender purple, about #C8B4E6, evenly over the whole body; never white, never grey.

Face: in the front view, a happy open smile showing a small red-pink open mouth and both dark eyes clearly visible. In the side view one eye and the profile of the smile. The back view shows no face.

Style: hand-painted children's picture book, gouache with a little colored pencil, soft even paper grain, gentle brush strokes, slightly uneven hand-drawn outline, matte flat colors, simple bold shapes that still read when shrunk to the size of a fingertip.

Avoid: 3D render, glossy or plastic look, oil-paint filter texture, glowing outlines, rim light, bloom, sparkles, lens flare, star-shaped eye highlights, text, letters, a ground line, a cast shadow, any background.
```

### A2. ✅ 완료 — `cotton_candy` — 솜사탕

```
Create ONE character turnaround picture in landscape 3:2 format with a transparent background (if transparency is not possible, a plain flat white background). It shows the same character three times in three equal columns side by side: left column FRONT view, middle column SIDE view facing RIGHT, right column BACK view. All three the same size and standing on the same invisible line, with clear empty space between them. Nothing else in the picture: no labels, no arrows, no text, no extra poses.

Reference images: use the attached pictures ONLY to match Dusk's shape, face and painting style. Do not copy their layout, pose or outfit.

Skin: fluffy and soft like cotton candy, with two or three small pastel cloud puffs floating at its sides.

Dusk's shape (keep exactly): a small round ghost shaped like a soft draped cloth with a wavy hem, the top of the head ending in one soft tip bent to one side, a small mustard-yellow crescent moon on the forehead, two simple dark oval eyes each with one tiny white dot, faint pink cheeks, two tiny stubby arms.

Body color: soft pink melting into sky blue from top to bottom, like cotton candy. IMPORTANT: this skin is NOT lavender; do not copy the lavender color of the reference pictures. Only the shape, face and painting style come from the references.

Face: in the front view, a happy open smile showing a small red-pink open mouth and both dark eyes clearly visible. In the side view one eye and the profile of the smile. The back view shows no face.

Style: hand-painted children's picture book, gouache with a little colored pencil, soft even paper grain, gentle brush strokes, slightly uneven hand-drawn outline, matte flat colors, simple bold shapes that still read when shrunk to the size of a fingertip.

Avoid: 3D render, glossy or plastic look, oil-paint filter texture, glowing outlines, rim light, bloom, sparkles, lens flare, star-shaped eye highlights, text, letters, a ground line, a cast shadow, any background.
```

### A3. ✅ 완료 — `frost` — 프로스트

```
Create ONE character turnaround picture in landscape 3:2 format with a transparent background (if transparency is not possible, a plain flat white background). It shows the same character three times in three equal columns side by side: left column FRONT view, middle column SIDE view facing RIGHT, right column BACK view. All three the same size and standing on the same invisible line, with clear empty space between them. Nothing else in the picture: no labels, no arrows, no text, no extra poses.

Reference images: use the attached pictures ONLY to match Dusk's shape, face and painting style. Do not copy their layout, pose or outfit.

Skin: small ice crystals along the hem and a white snowflake on the head tip.

Dusk's shape (keep exactly): a small round ghost shaped like a soft draped cloth with a wavy hem, the top of the head ending in one soft tip bent to one side, a small mustard-yellow crescent moon on the forehead, two simple dark oval eyes each with one tiny white dot, faint pink cheeks, two tiny stubby arms.

Body color: pale icy blue with lighter frosty patches. IMPORTANT: this skin is NOT lavender; do not copy the lavender color of the reference pictures. Only the shape, face and painting style come from the references.

Face: in the front view, a happy open smile showing a small red-pink open mouth and both dark eyes clearly visible. In the side view one eye and the profile of the smile. The back view shows no face.

Style: hand-painted children's picture book, gouache with a little colored pencil, soft even paper grain, gentle brush strokes, slightly uneven hand-drawn outline, matte flat colors, simple bold shapes that still read when shrunk to the size of a fingertip.

Avoid: 3D render, glossy or plastic look, oil-paint filter texture, glowing outlines, rim light, bloom, sparkles, lens flare, star-shaped eye highlights, text, letters, a ground line, a cast shadow, any background.
```

### A4. ✅ 완료 — `midnight` — 은하수

```
Create ONE character turnaround picture in landscape 3:2 format with a transparent background (if transparency is not possible, a plain flat white background). It shows the same character three times in three equal columns side by side: left column FRONT view, middle column SIDE view facing RIGHT, right column BACK view. All three the same size and standing on the same invisible line, with clear empty space between them. Nothing else in the picture: no labels, no arrows, no text, no extra poses.

Reference images: use the attached pictures ONLY to match Dusk's shape, face and painting style. Do not copy their layout, pose or outfit.

Skin: a band of the Milky Way painted across the body with tiny dots of stars, matte paint, no glow.

Dusk's shape (keep exactly): a small round ghost shaped like a soft draped cloth with a wavy hem, the top of the head ending in one soft tip bent to one side, a small mustard-yellow crescent moon on the forehead, two simple dark oval eyes each with one tiny white dot, faint pink cheeks, two tiny stubby arms.

Body color: deep navy blue. IMPORTANT: this skin is NOT lavender; do not copy the lavender color of the reference pictures. Only the shape, face and painting style come from the references.

Face: in the front view, a happy open smile showing a small red-pink open mouth and both dark eyes clearly visible. In the side view one eye and the profile of the smile. The back view shows no face.

Style: hand-painted children's picture book, gouache with a little colored pencil, soft even paper grain, gentle brush strokes, slightly uneven hand-drawn outline, matte flat colors, simple bold shapes that still read when shrunk to the size of a fingertip.

Avoid: 3D render, glossy or plastic look, oil-paint filter texture, glowing outlines, rim light, bloom, sparkles, lens flare, star-shaped eye highlights, text, letters, a ground line, a cast shadow, any background.
```

### A5. ✅ 완료 — `ember` — 앰버

```
Create ONE character turnaround picture in landscape 3:2 format with a transparent background (if transparency is not possible, a plain flat white background). It shows the same character three times in three equal columns side by side: left column FRONT view, middle column SIDE view facing RIGHT, right column BACK view. All three the same size and standing on the same invisible line, with clear empty space between them. Nothing else in the picture: no labels, no arrows, no text, no extra poses.

Reference images: use the attached pictures ONLY to match Dusk's shape, face and painting style. Do not copy their layout, pose or outfit.

Skin: a soft painted flame rising from the head tip like a candle flame and a few small flame shapes along the hem, flat paint, no glow.

Dusk's shape (keep exactly): a small round ghost shaped like a soft draped cloth with a wavy hem, the top of the head ending in one soft tip bent to one side, a small mustard-yellow crescent moon on the forehead, two simple dark oval eyes each with one tiny white dot, faint pink cheeks, two tiny stubby arms.

Body color: warm peach orange. IMPORTANT: this skin is NOT lavender; do not copy the lavender color of the reference pictures. Only the shape, face and painting style come from the references.

Face: in the front view, a happy open smile showing a small red-pink open mouth and both dark eyes clearly visible. In the side view one eye and the profile of the smile. The back view shows no face.

Style: hand-painted children's picture book, gouache with a little colored pencil, soft even paper grain, gentle brush strokes, slightly uneven hand-drawn outline, matte flat colors, simple bold shapes that still read when shrunk to the size of a fingertip.

Avoid: 3D render, glossy or plastic look, oil-paint filter texture, glowing outlines, rim light, bloom, sparkles, lens flare, star-shaped eye highlights, text, letters, a ground line, a cast shadow, any background.
```

### A6. ✅ 완료 — `aurora` — 오로라

```
Create ONE character turnaround picture in landscape 3:2 format with a transparent background (if transparency is not possible, a plain flat white background). It shows the same character three times in three equal columns side by side: left column FRONT view, middle column SIDE view facing RIGHT, right column BACK view. All three the same size and standing on the same invisible line, with clear empty space between them. Nothing else in the picture: no labels, no arrows, no text, no extra poses.

Reference images: use the attached pictures ONLY to match Dusk's shape, face and painting style. Do not copy their layout, pose or outfit.

Skin: soft wavy bands of color flowing over the body like an aurora.

Dusk's shape (keep exactly): a small round ghost shaped like a soft draped cloth with a wavy hem, the top of the head ending in one soft tip bent to one side, a small mustard-yellow crescent moon on the forehead, two simple dark oval eyes each with one tiny white dot, faint pink cheeks, two tiny stubby arms.

Body color: teal and violet in flowing bands. IMPORTANT: this skin is NOT lavender; do not copy the lavender color of the reference pictures. Only the shape, face and painting style come from the references.

Face: in the front view, a happy open smile showing a small red-pink open mouth and both dark eyes clearly visible. In the side view one eye and the profile of the smile. The back view shows no face.

Style: hand-painted children's picture book, gouache with a little colored pencil, soft even paper grain, gentle brush strokes, slightly uneven hand-drawn outline, matte flat colors, simple bold shapes that still read when shrunk to the size of a fingertip.

Avoid: 3D render, glossy or plastic look, oil-paint filter texture, glowing outlines, rim light, bloom, sparkles, lens flare, star-shaped eye highlights, text, letters, a ground line, a cast shadow, any background.
```

### A7. ✅ 완료 — `black_hole` — 블랙홀

```
Create ONE character turnaround picture in landscape 3:2 format with a transparent background (if transparency is not possible, a plain flat white background). It shows the same character three times in three equal columns side by side: left column FRONT view, middle column SIDE view facing RIGHT, right column BACK view. All three the same size and standing on the same invisible line, with clear empty space between them. Nothing else in the picture: no labels, no arrows, no text, no extra poses.

Reference images: use the attached pictures ONLY to match Dusk's shape, face and painting style. Do not copy their layout, pose or outfit.

Skin: a flat golden ring circling around the middle of the body like a planet's ring. Paint the eyes as dark ovals with a thin pale outline so they show on the dark body.

Dusk's shape (keep exactly): a small round ghost shaped like a soft draped cloth with a wavy hem, the top of the head ending in one soft tip bent to one side, a small mustard-yellow crescent moon on the forehead, two simple dark oval eyes each with one tiny white dot, faint pink cheeks, two tiny stubby arms.

Body color: charcoal black. IMPORTANT: this skin is NOT lavender; do not copy the lavender color of the reference pictures. Only the shape, face and painting style come from the references.

Face: in the front view, a happy open smile showing a small red-pink open mouth and both dark eyes clearly visible. In the side view one eye and the profile of the smile. The back view shows no face.

Style: hand-painted children's picture book, gouache with a little colored pencil, soft even paper grain, gentle brush strokes, slightly uneven hand-drawn outline, matte flat colors, simple bold shapes that still read when shrunk to the size of a fingertip.

Avoid: 3D render, glossy or plastic look, oil-paint filter texture, glowing outlines, rim light, bloom, sparkles, lens flare, star-shaped eye highlights, text, letters, a ground line, a cast shadow, any background.
```

### A8. ✅ 완료 — `eclipse` — 이클립스

```
Create ONE character turnaround picture in landscape 3:2 format with a transparent background (if transparency is not possible, a plain flat white background). It shows the same character three times in three equal columns side by side: left column FRONT view, middle column SIDE view facing RIGHT, right column BACK view. All three the same size and standing on the same invisible line, with clear empty space between them. Nothing else in the picture: no labels, no arrows, no text, no extra poses.

Reference images: use the attached pictures ONLY to match Dusk's shape, face and painting style. Do not copy their layout, pose or outfit.

Skin: a thin pale crescent where the two halves meet, like a solar eclipse.

Dusk's shape (keep exactly): a small round ghost shaped like a soft draped cloth with a wavy hem, the top of the head ending in one soft tip bent to one side, a small mustard-yellow crescent moon on the forehead, two simple dark oval eyes each with one tiny white dot, faint pink cheeks, two tiny stubby arms.

Body color: split down the middle: the left half warm gold, the right half deep indigo. IMPORTANT: this skin is NOT lavender; do not copy the lavender color of the reference pictures. Only the shape, face and painting style come from the references.

Face: in the front view, a happy open smile showing a small red-pink open mouth and both dark eyes clearly visible. In the side view one eye and the profile of the smile. The back view shows no face.

Style: hand-painted children's picture book, gouache with a little colored pencil, soft even paper grain, gentle brush strokes, slightly uneven hand-drawn outline, matte flat colors, simple bold shapes that still read when shrunk to the size of a fingertip.

Avoid: 3D render, glossy or plastic look, oil-paint filter texture, glowing outlines, rim light, bloom, sparkles, lens flare, star-shaped eye highlights, text, letters, a ground line, a cast shadow, any background.
```

### A9. ✅ 완료 — `solaris` — 솔라리스

```
Create ONE character turnaround picture in landscape 3:2 format with a transparent background (if transparency is not possible, a plain flat white background). It shows the same character three times in three equal columns side by side: left column FRONT view, middle column SIDE view facing RIGHT, right column BACK view. All three the same size and standing on the same invisible line, with clear empty space between them. Nothing else in the picture: no labels, no arrows, no text, no extra poses.

Reference images: use the attached pictures ONLY to match Dusk's shape, face and painting style. Do not copy their layout, pose or outfit.

Skin: small rounded sun rays around the top of the head like a little crown.

Dusk's shape (keep exactly): a small round ghost shaped like a soft draped cloth with a wavy hem, the top of the head ending in one soft tip bent to one side, a small mustard-yellow crescent moon on the forehead, two simple dark oval eyes each with one tiny white dot, faint pink cheeks, two tiny stubby arms.

Body color: warm golden yellow. IMPORTANT: this skin is NOT lavender; do not copy the lavender color of the reference pictures. Only the shape, face and painting style come from the references.

Face: in the front view, a happy open smile showing a small red-pink open mouth and both dark eyes clearly visible. In the side view one eye and the profile of the smile. The back view shows no face.

Style: hand-painted children's picture book, gouache with a little colored pencil, soft even paper grain, gentle brush strokes, slightly uneven hand-drawn outline, matte flat colors, simple bold shapes that still read when shrunk to the size of a fingertip.

Avoid: 3D render, glossy or plastic look, oil-paint filter texture, glowing outlines, rim light, bloom, sparkles, lens flare, star-shaped eye highlights, text, letters, a ground line, a cast shadow, any background.
```

### A10. ✅ 완료 — `bloom` — 블룸

```
Create ONE character turnaround picture in landscape 3:2 format with a transparent background (if transparency is not possible, a plain flat white background). It shows the same character three times in three equal columns side by side: left column FRONT view, middle column SIDE view facing RIGHT, right column BACK view. All three the same size and standing on the same invisible line, with clear empty space between them. Nothing else in the picture: no labels, no arrows, no text, no extra poses.

Reference images: use the attached pictures ONLY to match Dusk's shape, face and painting style. Do not copy their layout, pose or outfit.

Skin: a body made of overlapping soft petals and a five-petal flower on the head tip.

Dusk's shape (keep exactly): a small round ghost shaped like a soft draped cloth with a wavy hem, the top of the head ending in one soft tip bent to one side, a small mustard-yellow crescent moon on the forehead, two simple dark oval eyes each with one tiny white dot, faint pink cheeks, two tiny stubby arms.

Body color: soft pink and peach. IMPORTANT: this skin is NOT lavender; do not copy the lavender color of the reference pictures. Only the shape, face and painting style come from the references.

Face: in the front view, a happy open smile showing a small red-pink open mouth and both dark eyes clearly visible. In the side view one eye and the profile of the smile. The back view shows no face.

Style: hand-painted children's picture book, gouache with a little colored pencil, soft even paper grain, gentle brush strokes, slightly uneven hand-drawn outline, matte flat colors, simple bold shapes that still read when shrunk to the size of a fingertip.

Avoid: 3D render, glossy or plastic look, oil-paint filter texture, glowing outlines, rim light, bloom, sparkles, lens flare, star-shaped eye highlights, text, letters, a ground line, a cast shadow, any background.
```

### A11. ✅ 완료 — `moss` — 모스

```
Create ONE character turnaround picture in landscape 3:2 format with a transparent background (if transparency is not possible, a plain flat white background). It shows the same character three times in three equal columns side by side: left column FRONT view, middle column SIDE view facing RIGHT, right column BACK view. All three the same size and standing on the same invisible line, with clear empty space between them. Nothing else in the picture: no labels, no arrows, no text, no extra poses.

Reference images: use the attached pictures ONLY to match Dusk's shape, face and painting style. Do not copy their layout, pose or outfit.

Skin: patches of moss, tiny green sprouts and one small red-capped mushroom on the head.

Dusk's shape (keep exactly): a small round ghost shaped like a soft draped cloth with a wavy hem, the top of the head ending in one soft tip bent to one side, a small mustard-yellow crescent moon on the forehead, two simple dark oval eyes each with one tiny white dot, faint pink cheeks, two tiny stubby arms.

Body color: soft leaf green. IMPORTANT: this skin is NOT lavender; do not copy the lavender color of the reference pictures. Only the shape, face and painting style come from the references.

Face: in the front view, a happy open smile showing a small red-pink open mouth and both dark eyes clearly visible. In the side view one eye and the profile of the smile. The back view shows no face.

Style: hand-painted children's picture book, gouache with a little colored pencil, soft even paper grain, gentle brush strokes, slightly uneven hand-drawn outline, matte flat colors, simple bold shapes that still read when shrunk to the size of a fingertip.

Avoid: 3D render, glossy or plastic look, oil-paint filter texture, glowing outlines, rim light, bloom, sparkles, lens flare, star-shaped eye highlights, text, letters, a ground line, a cast shadow, any background.
```

### A12. ✅ 완료 — `opal` — 오팔

```
Create ONE character turnaround picture in landscape 3:2 format with a transparent background (if transparency is not possible, a plain flat white background). It shows the same character three times in three equal columns side by side: left column FRONT view, middle column SIDE view facing RIGHT, right column BACK view. All three the same size and standing on the same invisible line, with clear empty space between them. Nothing else in the picture: no labels, no arrows, no text, no extra poses.

Reference images: use the attached pictures ONLY to match Dusk's shape, face and painting style. Do not copy their layout, pose or outfit.

Skin: soft pastel rainbow patches painted over the body like an opal stone, matte paint, no shine.

Dusk's shape (keep exactly): a small round ghost shaped like a soft draped cloth with a wavy hem, the top of the head ending in one soft tip bent to one side, a small mustard-yellow crescent moon on the forehead, two simple dark oval eyes each with one tiny white dot, faint pink cheeks, two tiny stubby arms.

Body color: pale milky white-lilac with pastel patches. IMPORTANT: this skin is NOT lavender; do not copy the lavender color of the reference pictures. Only the shape, face and painting style come from the references.

Face: in the front view, a happy open smile showing a small red-pink open mouth and both dark eyes clearly visible. In the side view one eye and the profile of the smile. The back view shows no face.

Style: hand-painted children's picture book, gouache with a little colored pencil, soft even paper grain, gentle brush strokes, slightly uneven hand-drawn outline, matte flat colors, simple bold shapes that still read when shrunk to the size of a fingertip.

Avoid: 3D render, glossy or plastic look, oil-paint filter texture, glowing outlines, rim light, bloom, sparkles, lens flare, star-shaped eye highlights, text, letters, a ground line, a cast shadow, any background.
```

### A13. ✅ 완료 — `wizard` — 마법사

```
Create ONE character turnaround picture in landscape 3:2 format with a transparent background (if transparency is not possible, a plain flat white background). It shows the same character three times in three equal columns side by side: left column FRONT view, middle column SIDE view facing RIGHT, right column BACK view. All three the same size and standing on the same invisible line, with clear empty space between them. Nothing else in the picture: no labels, no arrows, no text, no extra poses.

Reference images: use the attached pictures ONLY to match Dusk's shape, face and painting style. Do not copy their layout, pose or outfit.

Skin: a tall blue pointed wizard hat with small yellow stars and a short wooden wand in one hand.

Dusk's shape (keep exactly): a small round ghost shaped like a soft draped cloth with a wavy hem, the top of the head ending in one soft tip bent to one side, a small mustard-yellow crescent moon on the forehead, two simple dark oval eyes each with one tiny white dot, faint pink cheeks, two tiny stubby arms.

Body color: soft lavender purple, about #C8B4E6, evenly over the whole body; never white, never grey.

Face: in the front view, a happy open smile showing a small red-pink open mouth and both dark eyes clearly visible. In the side view one eye and the profile of the smile. The back view shows no face.

Style: hand-painted children's picture book, gouache with a little colored pencil, soft even paper grain, gentle brush strokes, slightly uneven hand-drawn outline, matte flat colors, simple bold shapes that still read when shrunk to the size of a fingertip.

Avoid: 3D render, glossy or plastic look, oil-paint filter texture, glowing outlines, rim light, bloom, sparkles, lens flare, star-shaped eye highlights, text, letters, a ground line, a cast shadow, any background.
```

### A14. ✅ 완료 — `astronaut` — 우주비행사

```
Create ONE character turnaround picture in landscape 3:2 format with a transparent background (if transparency is not possible, a plain flat white background). It shows the same character three times in three equal columns side by side: left column FRONT view, middle column SIDE view facing RIGHT, right column BACK view. All three the same size and standing on the same invisible line, with clear empty space between them. Nothing else in the picture: no labels, no arrows, no text, no extra poses.

Reference images: use the attached pictures ONLY to match Dusk's shape, face and painting style. Do not copy their layout, pose or outfit.

Skin: a white space suit collar and a round glass helmet drawn as a simple clear outline with one soft white curve.

Dusk's shape (keep exactly): a small round ghost shaped like a soft draped cloth with a wavy hem, the top of the head ending in one soft tip bent to one side, a small mustard-yellow crescent moon on the forehead, two simple dark oval eyes each with one tiny white dot, faint pink cheeks, two tiny stubby arms.

Body color: soft lavender purple, about #C8B4E6, evenly over the whole body; never white, never grey.

Face: in the front view, a happy open smile showing a small red-pink open mouth and both dark eyes clearly visible. In the side view one eye and the profile of the smile. The back view shows no face.

Style: hand-painted children's picture book, gouache with a little colored pencil, soft even paper grain, gentle brush strokes, slightly uneven hand-drawn outline, matte flat colors, simple bold shapes that still read when shrunk to the size of a fingertip.

Avoid: 3D render, glossy or plastic look, oil-paint filter texture, glowing outlines, rim light, bloom, sparkles, lens flare, star-shaped eye highlights, text, letters, a ground line, a cast shadow, any background.
```

### A15. ✅ 완료 — `ghostcar` — 붕붕

```
Create ONE character turnaround picture in landscape 3:2 format with a transparent background (if transparency is not possible, a plain flat white background). It shows the same character three times in three equal columns side by side: left column FRONT view, middle column SIDE view facing RIGHT, right column BACK view. All three the same size and standing on the same invisible line, with clear empty space between them. Nothing else in the picture: no labels, no arrows, no text, no extra poses.

Reference images: use the attached pictures ONLY to match Dusk's shape, face and painting style. Do not copy their layout, pose or outfit.

Skin: riding in a small round red toy car with four black wheels; only the upper body shows above the car.

Dusk's shape (keep exactly): a small round ghost shaped like a soft draped cloth with a wavy hem, the top of the head ending in one soft tip bent to one side, a small mustard-yellow crescent moon on the forehead, two simple dark oval eyes each with one tiny white dot, faint pink cheeks, two tiny stubby arms.

Body color: soft lavender purple, about #C8B4E6, evenly over the whole body; never white, never grey.

Face: in the front view, a happy open smile showing a small red-pink open mouth and both dark eyes clearly visible. In the side view one eye and the profile of the smile. The back view shows no face.

Style: hand-painted children's picture book, gouache with a little colored pencil, soft even paper grain, gentle brush strokes, slightly uneven hand-drawn outline, matte flat colors, simple bold shapes that still read when shrunk to the size of a fingertip.

Avoid: 3D render, glossy or plastic look, oil-paint filter texture, glowing outlines, rim light, bloom, sparkles, lens flare, star-shaped eye highlights, text, letters, a ground line, a cast shadow, any background.
```

### A16. ✅ 완료 — `bunny` — 토끼 후드

```
Create ONE character turnaround picture in landscape 3:2 format with a transparent background (if transparency is not possible, a plain flat white background). It shows the same character three times in three equal columns side by side: left column FRONT view, middle column SIDE view facing RIGHT, right column BACK view. All three the same size and standing on the same invisible line, with clear empty space between them. Nothing else in the picture: no labels, no arrows, no text, no extra poses.

Reference images: use the attached pictures ONLY to match Dusk's shape, face and painting style. Do not copy their layout, pose or outfit.

Skin: a soft white bunny hood with two long ears and pink inner ears.

Dusk's shape (keep exactly): a small round ghost shaped like a soft draped cloth with a wavy hem, the top of the head ending in one soft tip bent to one side, a small mustard-yellow crescent moon on the forehead, two simple dark oval eyes each with one tiny white dot, faint pink cheeks, two tiny stubby arms.

Body color: soft lavender purple, about #C8B4E6, evenly over the whole body; never white, never grey.

Face: in the front view, a happy open smile showing a small red-pink open mouth and both dark eyes clearly visible. In the side view one eye and the profile of the smile. The back view shows no face.

Style: hand-painted children's picture book, gouache with a little colored pencil, soft even paper grain, gentle brush strokes, slightly uneven hand-drawn outline, matte flat colors, simple bold shapes that still read when shrunk to the size of a fingertip.

Avoid: 3D render, glossy or plastic look, oil-paint filter texture, glowing outlines, rim light, bloom, sparkles, lens flare, star-shaped eye highlights, text, letters, a ground line, a cast shadow, any background.
```

### A17. ✅ 완료 — `pirate` — 해적

```
Create ONE character turnaround picture in landscape 3:2 format with a transparent background (if transparency is not possible, a plain flat white background). It shows the same character three times in three equal columns side by side: left column FRONT view, middle column SIDE view facing RIGHT, right column BACK view. All three the same size and standing on the same invisible line, with clear empty space between them. Nothing else in the picture: no labels, no arrows, no text, no extra poses.

Reference images: use the attached pictures ONLY to match Dusk's shape, face and painting style. Do not copy their layout, pose or outfit.

Skin: a black pirate tricorn hat with a small white skull and a black eye patch over one eye.

Dusk's shape (keep exactly): a small round ghost shaped like a soft draped cloth with a wavy hem, the top of the head ending in one soft tip bent to one side, a small mustard-yellow crescent moon on the forehead, two simple dark oval eyes each with one tiny white dot, faint pink cheeks, two tiny stubby arms.

Body color: soft lavender purple, about #C8B4E6, evenly over the whole body; never white, never grey.

Face: in the front view, a happy open smile showing a small red-pink open mouth and both dark eyes clearly visible. In the side view one eye and the profile of the smile. The back view shows no face.

Style: hand-painted children's picture book, gouache with a little colored pencil, soft even paper grain, gentle brush strokes, slightly uneven hand-drawn outline, matte flat colors, simple bold shapes that still read when shrunk to the size of a fingertip.

Avoid: 3D render, glossy or plastic look, oil-paint filter texture, glowing outlines, rim light, bloom, sparkles, lens flare, star-shaped eye highlights, text, letters, a ground line, a cast shadow, any background.
```

### A18. ✅ 완료 — `sports` — 운동복

```
Create ONE character turnaround picture in landscape 3:2 format with a transparent background (if transparency is not possible, a plain flat white background). It shows the same character three times in three equal columns side by side: left column FRONT view, middle column SIDE view facing RIGHT, right column BACK view. All three the same size and standing on the same invisible line, with clear empty space between them. Nothing else in the picture: no labels, no arrows, no text, no extra poses.

Reference images: use the attached pictures ONLY to match Dusk's shape, face and painting style. Do not copy their layout, pose or outfit.

Skin: a red headband and a blue-and-white track jacket.

Dusk's shape (keep exactly): a small round ghost shaped like a soft draped cloth with a wavy hem, the top of the head ending in one soft tip bent to one side, a small mustard-yellow crescent moon on the forehead, two simple dark oval eyes each with one tiny white dot, faint pink cheeks, two tiny stubby arms.

Body color: soft lavender purple, about #C8B4E6, evenly over the whole body; never white, never grey.

Face: in the front view, a happy open smile showing a small red-pink open mouth and both dark eyes clearly visible. In the side view one eye and the profile of the smile. The back view shows no face.

Style: hand-painted children's picture book, gouache with a little colored pencil, soft even paper grain, gentle brush strokes, slightly uneven hand-drawn outline, matte flat colors, simple bold shapes that still read when shrunk to the size of a fingertip.

Avoid: 3D render, glossy or plastic look, oil-paint filter texture, glowing outlines, rim light, bloom, sparkles, lens flare, star-shaped eye highlights, text, letters, a ground line, a cast shadow, any background.
```

---

## B. 앞모습 15장 (정사각 1:1)

### B1. ✅ 완료 — `knight` — 기사

```
Create ONE single character picture in square 1:1 format with a transparent background (if transparency is not possible, a plain flat white background). One picture only: one pose, not a sheet, no text.

Reference images: use the attached pictures ONLY to match Dusk's shape, face and painting style. Do not copy their layout, pose or outfit.

Skin: a small silver knight helmet with the visor up and a small round shield with a yellow star.

Dusk's shape (keep exactly): a small round ghost shaped like a soft draped cloth with a wavy hem, the top of the head ending in one soft tip bent to one side, a small mustard-yellow crescent moon on the forehead, two simple dark oval eyes each with one tiny white dot, faint pink cheeks, two tiny stubby arms.

Body color: soft lavender purple, about #C8B4E6, evenly over the whole body; never white, never grey.

Face: a happy open smile showing a small red-pink open mouth; the two dark eyes clearly visible (the game animates the mouth and eyes, so they must be easy to find).

Pose and framing: front view, Dusk alone and centered, the whole body visible with empty space around it, arms slightly out.

Style: hand-painted children's picture book, gouache with a little colored pencil, soft even paper grain, gentle brush strokes, slightly uneven hand-drawn outline, matte flat colors, simple bold shapes that still read when shrunk to the size of a fingertip.

Avoid: 3D render, glossy or plastic look, oil-paint filter texture, glowing outlines, rim light, bloom, sparkles, lens flare, star-shaped eye highlights, text, letters, a ground line, a cast shadow, any background.
```

### B2. ✅ 완료 — `chef` — 요리사

```
Create ONE single character picture in square 1:1 format with a transparent background (if transparency is not possible, a plain flat white background). One picture only: one pose, not a sheet, no text.

Reference images: use the attached pictures ONLY to match Dusk's shape, face and painting style. Do not copy their layout, pose or outfit.

Skin: a tall white chef hat, a white neckerchief and a small frying pan in one hand.

Dusk's shape (keep exactly): a small round ghost shaped like a soft draped cloth with a wavy hem, the top of the head ending in one soft tip bent to one side, a small mustard-yellow crescent moon on the forehead, two simple dark oval eyes each with one tiny white dot, faint pink cheeks, two tiny stubby arms.

Body color: soft lavender purple, about #C8B4E6, evenly over the whole body; never white, never grey.

Face: a happy open smile showing a small red-pink open mouth; the two dark eyes clearly visible (the game animates the mouth and eyes, so they must be easy to find).

Pose and framing: front view, Dusk alone and centered, the whole body visible with empty space around it, arms slightly out.

Style: hand-painted children's picture book, gouache with a little colored pencil, soft even paper grain, gentle brush strokes, slightly uneven hand-drawn outline, matte flat colors, simple bold shapes that still read when shrunk to the size of a fingertip.

Avoid: 3D render, glossy or plastic look, oil-paint filter texture, glowing outlines, rim light, bloom, sparkles, lens flare, star-shaped eye highlights, text, letters, a ground line, a cast shadow, any background.
```

### B3. ✅ 완료 — `detective` — 탐정

```
Create ONE single character picture in square 1:1 format with a transparent background (if transparency is not possible, a plain flat white background). One picture only: one pose, not a sheet, no text.

Reference images: use the attached pictures ONLY to match Dusk's shape, face and painting style. Do not copy their layout, pose or outfit.

Skin: a brown checked deerstalker cap and a magnifying glass in one hand.

Dusk's shape (keep exactly): a small round ghost shaped like a soft draped cloth with a wavy hem, the top of the head ending in one soft tip bent to one side, a small mustard-yellow crescent moon on the forehead, two simple dark oval eyes each with one tiny white dot, faint pink cheeks, two tiny stubby arms.

Body color: soft lavender purple, about #C8B4E6, evenly over the whole body; never white, never grey.

Face: a happy open smile showing a small red-pink open mouth; the two dark eyes clearly visible (the game animates the mouth and eyes, so they must be easy to find).

Pose and framing: front view, Dusk alone and centered, the whole body visible with empty space around it, arms slightly out.

Style: hand-painted children's picture book, gouache with a little colored pencil, soft even paper grain, gentle brush strokes, slightly uneven hand-drawn outline, matte flat colors, simple bold shapes that still read when shrunk to the size of a fingertip.

Avoid: 3D render, glossy or plastic look, oil-paint filter texture, glowing outlines, rim light, bloom, sparkles, lens flare, star-shaped eye highlights, text, letters, a ground line, a cast shadow, any background.
```

### B4. ✅ 완료 — `vampire` — 뱀파이어

```
Create ONE single character picture in square 1:1 format with a transparent background (if transparency is not possible, a plain flat white background). One picture only: one pose, not a sheet, no text.

Reference images: use the attached pictures ONLY to match Dusk's shape, face and painting style. Do not copy their layout, pose or outfit.

Skin: a dark red and black cape with a high collar and two tiny white fangs in the smile.

Dusk's shape (keep exactly): a small round ghost shaped like a soft draped cloth with a wavy hem, the top of the head ending in one soft tip bent to one side, a small mustard-yellow crescent moon on the forehead, two simple dark oval eyes each with one tiny white dot, faint pink cheeks, two tiny stubby arms.

Body color: soft lavender purple, about #C8B4E6, evenly over the whole body; never white, never grey.

Face: a happy open smile showing a small red-pink open mouth; the two dark eyes clearly visible (the game animates the mouth and eyes, so they must be easy to find).

Pose and framing: front view, Dusk alone and centered, the whole body visible with empty space around it, arms slightly out.

Style: hand-painted children's picture book, gouache with a little colored pencil, soft even paper grain, gentle brush strokes, slightly uneven hand-drawn outline, matte flat colors, simple bold shapes that still read when shrunk to the size of a fingertip.

Avoid: 3D render, glossy or plastic look, oil-paint filter texture, glowing outlines, rim light, bloom, sparkles, lens flare, star-shaped eye highlights, text, letters, a ground line, a cast shadow, any background.
```

### B5. ✅ 완료 — `royal` — 왕족

```
Create ONE single character picture in square 1:1 format with a transparent background (if transparency is not possible, a plain flat white background). One picture only: one pose, not a sheet, no text.

Reference images: use the attached pictures ONLY to match Dusk's shape, face and painting style. Do not copy their layout, pose or outfit.

Skin: a small golden crown and a red cape with white fur trim.

Dusk's shape (keep exactly): a small round ghost shaped like a soft draped cloth with a wavy hem, the top of the head ending in one soft tip bent to one side, a small mustard-yellow crescent moon on the forehead, two simple dark oval eyes each with one tiny white dot, faint pink cheeks, two tiny stubby arms.

Body color: soft lavender purple, about #C8B4E6, evenly over the whole body; never white, never grey.

Face: a happy open smile showing a small red-pink open mouth; the two dark eyes clearly visible (the game animates the mouth and eyes, so they must be easy to find).

Pose and framing: front view, Dusk alone and centered, the whole body visible with empty space around it, arms slightly out.

Style: hand-painted children's picture book, gouache with a little colored pencil, soft even paper grain, gentle brush strokes, slightly uneven hand-drawn outline, matte flat colors, simple bold shapes that still read when shrunk to the size of a fingertip.

Avoid: 3D render, glossy or plastic look, oil-paint filter texture, glowing outlines, rim light, bloom, sparkles, lens flare, star-shaped eye highlights, text, letters, a ground line, a cast shadow, any background.
```

### B6. ✅ 완료 — `archer` — 궁수

```
Create ONE single character picture in square 1:1 format with a transparent background (if transparency is not possible, a plain flat white background). One picture only: one pose, not a sheet, no text.

Reference images: use the attached pictures ONLY to match Dusk's shape, face and painting style. Do not copy their layout, pose or outfit.

Skin: a green cap with a long feather and a small wooden bow on the back.

Dusk's shape (keep exactly): a small round ghost shaped like a soft draped cloth with a wavy hem, the top of the head ending in one soft tip bent to one side, a small mustard-yellow crescent moon on the forehead, two simple dark oval eyes each with one tiny white dot, faint pink cheeks, two tiny stubby arms.

Body color: soft lavender purple, about #C8B4E6, evenly over the whole body; never white, never grey.

Face: a happy open smile showing a small red-pink open mouth; the two dark eyes clearly visible (the game animates the mouth and eyes, so they must be easy to find).

Pose and framing: front view, Dusk alone and centered, the whole body visible with empty space around it, arms slightly out.

Style: hand-painted children's picture book, gouache with a little colored pencil, soft even paper grain, gentle brush strokes, slightly uneven hand-drawn outline, matte flat colors, simple bold shapes that still read when shrunk to the size of a fingertip.

Avoid: 3D render, glossy or plastic look, oil-paint filter texture, glowing outlines, rim light, bloom, sparkles, lens flare, star-shaped eye highlights, text, letters, a ground line, a cast shadow, any background.
```

### B7. ✅ 완료 — `santa` — 산타

```
Create ONE single character picture in square 1:1 format with a transparent background (if transparency is not possible, a plain flat white background). One picture only: one pose, not a sheet, no text.

Reference images: use the attached pictures ONLY to match Dusk's shape, face and painting style. Do not copy their layout, pose or outfit.

Skin: a red Santa hat with a white pompom, a short red cape and a small golden bell.

Dusk's shape (keep exactly): a small round ghost shaped like a soft draped cloth with a wavy hem, the top of the head ending in one soft tip bent to one side, a small mustard-yellow crescent moon on the forehead, two simple dark oval eyes each with one tiny white dot, faint pink cheeks, two tiny stubby arms.

Body color: soft lavender purple, about #C8B4E6, evenly over the whole body; never white, never grey.

Face: a happy open smile showing a small red-pink open mouth; the two dark eyes clearly visible (the game animates the mouth and eyes, so they must be easy to find).

Pose and framing: front view, Dusk alone and centered, the whole body visible with empty space around it, arms slightly out.

Style: hand-painted children's picture book, gouache with a little colored pencil, soft even paper grain, gentle brush strokes, slightly uneven hand-drawn outline, matte flat colors, simple bold shapes that still read when shrunk to the size of a fingertip.

Avoid: 3D render, glossy or plastic look, oil-paint filter texture, glowing outlines, rim light, bloom, sparkles, lens flare, star-shaped eye highlights, text, letters, a ground line, a cast shadow, any background.
```

### B8. ✅ 완료 — `christmas` — 크리스마스

```
Create ONE single character picture in square 1:1 format with a transparent background (if transparency is not possible, a plain flat white background). One picture only: one pose, not a sheet, no text.

Reference images: use the attached pictures ONLY to match Dusk's shape, face and painting style. Do not copy their layout, pose or outfit.

Skin: a hat decorated with holly leaves and red berries, holding a small red gift box with a green ribbon.

Dusk's shape (keep exactly): a small round ghost shaped like a soft draped cloth with a wavy hem, the top of the head ending in one soft tip bent to one side, a small mustard-yellow crescent moon on the forehead, two simple dark oval eyes each with one tiny white dot, faint pink cheeks, two tiny stubby arms.

Body color: soft lavender purple, about #C8B4E6, evenly over the whole body; never white, never grey.

Face: a happy open smile showing a small red-pink open mouth; the two dark eyes clearly visible (the game animates the mouth and eyes, so they must be easy to find).

Pose and framing: front view, Dusk alone and centered, the whole body visible with empty space around it, arms slightly out.

Style: hand-painted children's picture book, gouache with a little colored pencil, soft even paper grain, gentle brush strokes, slightly uneven hand-drawn outline, matte flat colors, simple bold shapes that still read when shrunk to the size of a fingertip.

Avoid: 3D render, glossy or plastic look, oil-paint filter texture, glowing outlines, rim light, bloom, sparkles, lens flare, star-shaped eye highlights, text, letters, a ground line, a cast shadow, any background.
```

### B9. ✅ 완료 — `cherry_blossom` — 벚꽃

```
Create ONE single character picture in square 1:1 format with a transparent background (if transparency is not possible, a plain flat white background). One picture only: one pose, not a sheet, no text.

Reference images: use the attached pictures ONLY to match Dusk's shape, face and painting style. Do not copy their layout, pose or outfit.

Skin: a small cherry blossom sprig tucked in the head tip and a few pink petals around it.

Dusk's shape (keep exactly): a small round ghost shaped like a soft draped cloth with a wavy hem, the top of the head ending in one soft tip bent to one side, a small mustard-yellow crescent moon on the forehead, two simple dark oval eyes each with one tiny white dot, faint pink cheeks, two tiny stubby arms.

Body color: soft lavender purple, about #C8B4E6, evenly over the whole body; never white, never grey.

Face: a happy open smile showing a small red-pink open mouth; the two dark eyes clearly visible (the game animates the mouth and eyes, so they must be easy to find).

Pose and framing: front view, Dusk alone and centered, the whole body visible with empty space around it, arms slightly out.

Style: hand-painted children's picture book, gouache with a little colored pencil, soft even paper grain, gentle brush strokes, slightly uneven hand-drawn outline, matte flat colors, simple bold shapes that still read when shrunk to the size of a fingertip.

Avoid: 3D render, glossy or plastic look, oil-paint filter texture, glowing outlines, rim light, bloom, sparkles, lens flare, star-shaped eye highlights, text, letters, a ground line, a cast shadow, any background.
```

### B10. ✅ 완료 — `halloween` — 할로윈

```
Create ONE single character picture in square 1:1 format with a transparent background (if transparency is not possible, a plain flat white background). One picture only: one pose, not a sheet, no text.

Reference images: use the attached pictures ONLY to match Dusk's shape, face and painting style. Do not copy their layout, pose or outfit.

Skin: a purple witch hat with a small pumpkin decoration, holding a little pumpkin candy bucket.

Dusk's shape (keep exactly): a small round ghost shaped like a soft draped cloth with a wavy hem, the top of the head ending in one soft tip bent to one side, a small mustard-yellow crescent moon on the forehead, two simple dark oval eyes each with one tiny white dot, faint pink cheeks, two tiny stubby arms.

Body color: soft lavender purple, about #C8B4E6, evenly over the whole body; never white, never grey.

Face: a happy open smile showing a small red-pink open mouth; the two dark eyes clearly visible (the game animates the mouth and eyes, so they must be easy to find).

Pose and framing: front view, Dusk alone and centered, the whole body visible with empty space around it, arms slightly out.

Style: hand-painted children's picture book, gouache with a little colored pencil, soft even paper grain, gentle brush strokes, slightly uneven hand-drawn outline, matte flat colors, simple bold shapes that still read when shrunk to the size of a fingertip.

Avoid: 3D render, glossy or plastic look, oil-paint filter texture, glowing outlines, rim light, bloom, sparkles, lens flare, star-shaped eye highlights, text, letters, a ground line, a cast shadow, any background.
```

### B11. ✅ 완료 — `picnic` — 봄소풍

```
Create ONE single character picture in square 1:1 format with a transparent background (if transparency is not possible, a plain flat white background). One picture only: one pose, not a sheet, no text.

Reference images: use the attached pictures ONLY to match Dusk's shape, face and painting style. Do not copy their layout, pose or outfit.

Skin: a straw hat with small flowers and a little picnic basket on one arm.

Dusk's shape (keep exactly): a small round ghost shaped like a soft draped cloth with a wavy hem, the top of the head ending in one soft tip bent to one side, a small mustard-yellow crescent moon on the forehead, two simple dark oval eyes each with one tiny white dot, faint pink cheeks, two tiny stubby arms.

Body color: soft lavender purple, about #C8B4E6, evenly over the whole body; never white, never grey.

Face: a happy open smile showing a small red-pink open mouth; the two dark eyes clearly visible (the game animates the mouth and eyes, so they must be easy to find).

Pose and framing: front view, Dusk alone and centered, the whole body visible with empty space around it, arms slightly out.

Style: hand-painted children's picture book, gouache with a little colored pencil, soft even paper grain, gentle brush strokes, slightly uneven hand-drawn outline, matte flat colors, simple bold shapes that still read when shrunk to the size of a fingertip.

Avoid: 3D render, glossy or plastic look, oil-paint filter texture, glowing outlines, rim light, bloom, sparkles, lens flare, star-shaped eye highlights, text, letters, a ground line, a cast shadow, any background.
```

### B12. ✅ 완료 — `summer` — 여름휴가

```
Create ONE single character picture in square 1:1 format with a transparent background (if transparency is not possible, a plain flat white background). One picture only: one pose, not a sheet, no text.

Reference images: use the attached pictures ONLY to match Dusk's shape, face and painting style. Do not copy their layout, pose or outfit.

Skin: swimming goggles pushed up on the forehead, sitting in a red and white striped swim ring.

Dusk's shape (keep exactly): a small round ghost shaped like a soft draped cloth with a wavy hem, the top of the head ending in one soft tip bent to one side, a small mustard-yellow crescent moon on the forehead, two simple dark oval eyes each with one tiny white dot, faint pink cheeks, two tiny stubby arms.

Body color: soft lavender purple, about #C8B4E6, evenly over the whole body; never white, never grey.

Face: a happy open smile showing a small red-pink open mouth; the two dark eyes clearly visible (the game animates the mouth and eyes, so they must be easy to find).

Pose and framing: front view, Dusk alone and centered, the whole body visible with empty space around it, arms slightly out.

Style: hand-painted children's picture book, gouache with a little colored pencil, soft even paper grain, gentle brush strokes, slightly uneven hand-drawn outline, matte flat colors, simple bold shapes that still read when shrunk to the size of a fingertip.

Avoid: 3D render, glossy or plastic look, oil-paint filter texture, glowing outlines, rim light, bloom, sparkles, lens flare, star-shaped eye highlights, text, letters, a ground line, a cast shadow, any background.
```

### B13. ✅ 완료 — `autumn` — 단풍

```
Create ONE single character picture in square 1:1 format with a transparent background (if transparency is not possible, a plain flat white background). One picture only: one pose, not a sheet, no text.

Reference images: use the attached pictures ONLY to match Dusk's shape, face and painting style. Do not copy their layout, pose or outfit.

Skin: a red and brown checked scarf and one orange maple leaf in a hand.

Dusk's shape (keep exactly): a small round ghost shaped like a soft draped cloth with a wavy hem, the top of the head ending in one soft tip bent to one side, a small mustard-yellow crescent moon on the forehead, two simple dark oval eyes each with one tiny white dot, faint pink cheeks, two tiny stubby arms.

Body color: soft lavender purple, about #C8B4E6, evenly over the whole body; never white, never grey.

Face: a happy open smile showing a small red-pink open mouth; the two dark eyes clearly visible (the game animates the mouth and eyes, so they must be easy to find).

Pose and framing: front view, Dusk alone and centered, the whole body visible with empty space around it, arms slightly out.

Style: hand-painted children's picture book, gouache with a little colored pencil, soft even paper grain, gentle brush strokes, slightly uneven hand-drawn outline, matte flat colors, simple bold shapes that still read when shrunk to the size of a fingertip.

Avoid: 3D render, glossy or plastic look, oil-paint filter texture, glowing outlines, rim light, bloom, sparkles, lens flare, star-shaped eye highlights, text, letters, a ground line, a cast shadow, any background.
```

### B14. ✅ 완료 — `new_year` — 신년

```
Create ONE single character picture in square 1:1 format with a transparent background (if transparency is not possible, a plain flat white background). One picture only: one pose, not a sheet, no text.

Reference images: use the attached pictures ONLY to match Dusk's shape, face and painting style. Do not copy their layout, pose or outfit.

Skin: a Korean hanbok jacket with rainbow-striped saekdong sleeves and a small red lucky pouch in one hand.

Dusk's shape (keep exactly): a small round ghost shaped like a soft draped cloth with a wavy hem, the top of the head ending in one soft tip bent to one side, a small mustard-yellow crescent moon on the forehead, two simple dark oval eyes each with one tiny white dot, faint pink cheeks, two tiny stubby arms.

Body color: soft lavender purple, about #C8B4E6, evenly over the whole body; never white, never grey.

Face: a happy open smile showing a small red-pink open mouth; the two dark eyes clearly visible (the game animates the mouth and eyes, so they must be easy to find).

Pose and framing: front view, Dusk alone and centered, the whole body visible with empty space around it, arms slightly out.

Style: hand-painted children's picture book, gouache with a little colored pencil, soft even paper grain, gentle brush strokes, slightly uneven hand-drawn outline, matte flat colors, simple bold shapes that still read when shrunk to the size of a fingertip.

Avoid: 3D render, glossy or plastic look, oil-paint filter texture, glowing outlines, rim light, bloom, sparkles, lens flare, star-shaped eye highlights, text, letters, a ground line, a cast shadow, any background.
```

### B15. ✅ 완료 — `valentine` — 밸런타인

```
Create ONE single character picture in square 1:1 format with a transparent background (if transparency is not possible, a plain flat white background). One picture only: one pose, not a sheet, no text.

Reference images: use the attached pictures ONLY to match Dusk's shape, face and painting style. Do not copy their layout, pose or outfit.

Skin: a pink ribbon bow on the head tip, hugging a heart-shaped chocolate box.

Dusk's shape (keep exactly): a small round ghost shaped like a soft draped cloth with a wavy hem, the top of the head ending in one soft tip bent to one side, a small mustard-yellow crescent moon on the forehead, two simple dark oval eyes each with one tiny white dot, faint pink cheeks, two tiny stubby arms.

Body color: soft lavender purple, about #C8B4E6, evenly over the whole body; never white, never grey.

Face: a happy open smile showing a small red-pink open mouth; the two dark eyes clearly visible (the game animates the mouth and eyes, so they must be easy to find).

Pose and framing: front view, Dusk alone and centered, the whole body visible with empty space around it, arms slightly out.

Style: hand-painted children's picture book, gouache with a little colored pencil, soft even paper grain, gentle brush strokes, slightly uneven hand-drawn outline, matte flat colors, simple bold shapes that still read when shrunk to the size of a fingertip.

Avoid: 3D render, glossy or plastic look, oil-paint filter texture, glowing outlines, rim light, bloom, sparkles, lens flare, star-shaped eye highlights, text, letters, a ground line, a cast shadow, any background.
```
---

## 넣을 때 주의 (Claude용)

- A의 새 시트는 옆모습이 **오른쪽**을 봅니다. 그래서 새 시트를 넣을 때는 `tools/skins/pack.py`의 `SIDE_LEFT` 목록에서 그 이름을 뺍니다. 예전 시트는 왼쪽을 봐서 뒤집어 쓰고 있었습니다.
- 얼굴 위치가 어긋나면 `FACE_AT`에 실제로 잰 값을 넣습니다. 그림이 바뀌면 여름휴가(`summer`)의 기존 값도 다시 잽니다.
- 다른 스킨도 시트를 받기 전까지는 예전 시트를 그대로 둡니다. 예전 시트를 지우면 옆·뒤 모습이 사라집니다.
- 몸에서 떨어진 장식(솜사탕의 구름 등)은 `clean()`이 가장 큰 덩어리만 남기기 때문에 빠집니다.
