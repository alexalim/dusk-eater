# 먹히는 물체 손그림 프롬프트 (2026-12-15)

게임에서 가장 자주 나오는 물체 20종을 3D 모형 대신 손그림으로 바꿉니다. 그림이 들어온 물체부터 게임에서 그림으로 바뀌고, 아직 없는 물체는 지금의 3D 모형 그대로입니다.

## 쓰는 법

1. **새 대화 하나에 블록 하나.** 참고 이미지는 첨부하지 않습니다(연보라·금색을 따라 칠합니다).
2. 그림자 물체(`casters`)를 만들 때와 같은 대화나 같은 도구에서 만들면 화풍이 맞습니다.
3. 투명 배경으로 받습니다. 흰 배경, 별 워터마크가 있어도 Claude가 지웁니다.
4. 게임에서는 손가락 한 마디 크기로 작게 보입니다. 큰 모양과 또렷한 색이 중요합니다.
5. 받은 파일 경로(또는 이미지)를 보내 주세요. 여러 장을 한 번에 보내도 됩니다.

> 자동차와 택시는 길을 따라 네 방향으로 달려서, 한 장짜리 그림으로는 방향이 맞지 않습니다. 이번에는 3D 모형 그대로 두고 외곽선만 씁니다.

### O1. ✅ 완료 — `person` — 마을 사람 (1맵에서 가장 많음)

```
ONE single picture, square 1:1, transparent background (or plain flat white). One subject only, centered, whole body visible, seen from the front and slightly above (three-quarter view), feet or base on the bottom edge. No ground, no cast shadow, no scenery, no text.
Subject: an ordinary Korean townsperson in a plain sweater and trousers. A small cute picture-book person with a round head about one third of the body height, simple dot eyes and a small smile, standing still, arms at the sides.
Style: hand-painted children's picture book gouache with a little colored pencil, soft paper grain, matte flat colors, slightly uneven hand-drawn outline, bold simple shapes that read when shrunk to the size of a fingertip. Avoid: 3D render, glossy or plastic look, glowing edges, rim light, sparkles, gold trim or stars added as decoration, lavender-and-gold color scheme, text, letters.
```

### O2. ✅ 완료 — `commuter` — 행인

```
ONE single picture, square 1:1, transparent background (or plain flat white). One subject only, centered, whole body visible, seen from the front and slightly above (three-quarter view), feet or base on the bottom edge. No ground, no cast shadow, no scenery, no text.
Subject: a passer-by in a light coat carrying a small shoulder bag. A small cute picture-book person with a round head about one third of the body height, simple dot eyes and a small smile, standing still, arms at the sides.
Style: hand-painted children's picture book gouache with a little colored pencil, soft paper grain, matte flat colors, slightly uneven hand-drawn outline, bold simple shapes that read when shrunk to the size of a fingertip. Avoid: 3D render, glossy or plastic look, glowing edges, rim light, sparkles, gold trim or stars added as decoration, lavender-and-gold color scheme, text, letters.
```

### O3. ✅ 완료 — `officer` — 직장인

```
ONE single picture, square 1:1, transparent background (or plain flat white). One subject only, centered, whole body visible, seen from the front and slightly above (three-quarter view), feet or base on the bottom edge. No ground, no cast shadow, no scenery, no text.
Subject: an office worker in a white shirt, dark tie and grey trousers, holding a thin briefcase. A small cute picture-book person with a round head about one third of the body height, simple dot eyes and a small smile, standing still, arms at the sides.
Style: hand-painted children's picture book gouache with a little colored pencil, soft paper grain, matte flat colors, slightly uneven hand-drawn outline, bold simple shapes that read when shrunk to the size of a fingertip. Avoid: 3D render, glossy or plastic look, glowing edges, rim light, sparkles, gold trim or stars added as decoration, lavender-and-gold color scheme, text, letters.
```

### O4. ✅ 완료 — `student` — 학생

```
ONE single picture, square 1:1, transparent background (or plain flat white). One subject only, centered, whole body visible, seen from the front and slightly above (three-quarter view), feet or base on the bottom edge. No ground, no cast shadow, no scenery, no text.
Subject: a Korean school student in a navy school uniform with a backpack. A small cute picture-book person with a round head about one third of the body height, simple dot eyes and a small smile, standing still, arms at the sides.
Style: hand-painted children's picture book gouache with a little colored pencil, soft paper grain, matte flat colors, slightly uneven hand-drawn outline, bold simple shapes that read when shrunk to the size of a fingertip. Avoid: 3D render, glossy or plastic look, glowing edges, rim light, sparkles, gold trim or stars added as decoration, lavender-and-gold color scheme, text, letters.
```

### O5. ✅ 완료 — `grandma` — 장보는 할머니

```
ONE single picture, square 1:1, transparent background (or plain flat white). One subject only, centered, whole body visible, seen from the front and slightly above (three-quarter view), feet or base on the bottom edge. No ground, no cast shadow, no scenery, no text.
Subject: a kind Korean grandmother with grey permed hair, a flowered vest and a shopping cart bag. A small cute picture-book person with a round head about one third of the body height, simple dot eyes and a small smile, standing still, arms at the sides.
Style: hand-painted children's picture book gouache with a little colored pencil, soft paper grain, matte flat colors, slightly uneven hand-drawn outline, bold simple shapes that read when shrunk to the size of a fingertip. Avoid: 3D render, glossy or plastic look, glowing edges, rim light, sparkles, gold trim or stars added as decoration, lavender-and-gold color scheme, text, letters.
```

### O6. ✅ 완료 — `kid` — 아이

```
ONE single picture, square 1:1, transparent background (or plain flat white). One subject only, centered, whole body visible, seen from the front and slightly above (three-quarter view), feet or base on the bottom edge. No ground, no cast shadow, no scenery, no text.
Subject: a small child in a yellow raincoat-style jacket and red boots. A small cute picture-book person with a round head about one third of the body height, simple dot eyes and a small smile, standing still, arms at the sides.
Style: hand-painted children's picture book gouache with a little colored pencil, soft paper grain, matte flat colors, slightly uneven hand-drawn outline, bold simple shapes that read when shrunk to the size of a fingertip. Avoid: 3D render, glossy or plastic look, glowing edges, rim light, sparkles, gold trim or stars added as decoration, lavender-and-gold color scheme, text, letters.
```

### O7. ✅ 완료 — `worker` — 일꾼

```
ONE single picture, square 1:1, transparent background (or plain flat white). One subject only, centered, whole body visible, seen from the front and slightly above (three-quarter view), feet or base on the bottom edge. No ground, no cast shadow, no scenery, no text.
Subject: a construction worker in a yellow hard hat, orange safety vest and work boots. A small cute picture-book person with a round head about one third of the body height, simple dot eyes and a small smile, standing still, arms at the sides.
Style: hand-painted children's picture book gouache with a little colored pencil, soft paper grain, matte flat colors, slightly uneven hand-drawn outline, bold simple shapes that read when shrunk to the size of a fingertip. Avoid: 3D render, glossy or plastic look, glowing edges, rim light, sparkles, gold trim or stars added as decoration, lavender-and-gold color scheme, text, letters.
```

### O8. ✅ 완료 — `visitor` — 관람객

```
ONE single picture, square 1:1, transparent background (or plain flat white). One subject only, centered, whole body visible, seen from the front and slightly above (three-quarter view), feet or base on the bottom edge. No ground, no cast shadow, no scenery, no text.
Subject: an amusement park visitor in a striped T-shirt holding a small ticket. A small cute picture-book person with a round head about one third of the body height, simple dot eyes and a small smile, standing still, arms at the sides.
Style: hand-painted children's picture book gouache with a little colored pencil, soft paper grain, matte flat colors, slightly uneven hand-drawn outline, bold simple shapes that read when shrunk to the size of a fingertip. Avoid: 3D render, glossy or plastic look, glowing edges, rim light, sparkles, gold trim or stars added as decoration, lavender-and-gold color scheme, text, letters.
```

### O9. ✅ 완료 — `sunbather` — 피서객

```
ONE single picture, square 1:1, transparent background (or plain flat white). One subject only, centered, whole body visible, seen from the front and slightly above (three-quarter view), feet or base on the bottom edge. No ground, no cast shadow, no scenery, no text.
Subject: a beachgoer in a swimsuit and sun hat holding a small towel. A small cute picture-book person with a round head about one third of the body height, simple dot eyes and a small smile, standing still, arms at the sides.
Style: hand-painted children's picture book gouache with a little colored pencil, soft paper grain, matte flat colors, slightly uneven hand-drawn outline, bold simple shapes that read when shrunk to the size of a fingertip. Avoid: 3D render, glossy or plastic look, glowing edges, rim light, sparkles, gold trim or stars added as decoration, lavender-and-gold color scheme, text, letters.
```

### O10. ✅ 완료 — `cat` — 고양이

```
ONE single picture, square 1:1, transparent background (or plain flat white). One subject only, centered, whole body visible, seen from the front and slightly above (three-quarter view), feet or base on the bottom edge. No ground, no cast shadow, no scenery, no text.
Subject: a real orange tabby cat sitting, three-quarter view, no clothes, no accessories.
Style: hand-painted children's picture book gouache with a little colored pencil, soft paper grain, matte flat colors, slightly uneven hand-drawn outline, bold simple shapes that read when shrunk to the size of a fingertip. Avoid: 3D render, glossy or plastic look, glowing edges, rim light, sparkles, gold trim or stars added as decoration, lavender-and-gold color scheme, text, letters.
```

### O11. ✅ 완료 — `chicken` — 닭

```
ONE single picture, square 1:1, transparent background (or plain flat white). One subject only, centered, whole body visible, seen from the front and slightly above (three-quarter view), feet or base on the bottom edge. No ground, no cast shadow, no scenery, no text.
Subject: a real white farm chicken with a red comb, standing.
Style: hand-painted children's picture book gouache with a little colored pencil, soft paper grain, matte flat colors, slightly uneven hand-drawn outline, bold simple shapes that read when shrunk to the size of a fingertip. Avoid: 3D render, glossy or plastic look, glowing edges, rim light, sparkles, gold trim or stars added as decoration, lavender-and-gold color scheme, text, letters.
```

### O12. ✅ 완료 — `trash` — 쓰레기통

```
ONE single picture, square 1:1, transparent background (or plain flat white). One subject only, centered, whole body visible, seen from the front and slightly above (three-quarter view), feet or base on the bottom edge. No ground, no cast shadow, no scenery, no text.
Subject: a green round metal street trash bin with a lid.
Style: hand-painted children's picture book gouache with a little colored pencil, soft paper grain, matte flat colors, slightly uneven hand-drawn outline, bold simple shapes that read when shrunk to the size of a fingertip. Avoid: 3D render, glossy or plastic look, glowing edges, rim light, sparkles, gold trim or stars added as decoration, lavender-and-gold color scheme, text, letters.
```

### O13. ✅ 완료 — `bench` — 벤치

```
ONE single picture, square 1:1, transparent background (or plain flat white). One subject only, centered, whole body visible, seen from the front and slightly above (three-quarter view), feet or base on the bottom edge. No ground, no cast shadow, no scenery, no text.
Subject: a wooden park bench with a black iron frame, seen from the front and slightly above.
Style: hand-painted children's picture book gouache with a little colored pencil, soft paper grain, matte flat colors, slightly uneven hand-drawn outline, bold simple shapes that read when shrunk to the size of a fingertip. Avoid: 3D render, glossy or plastic look, glowing edges, rim light, sparkles, gold trim or stars added as decoration, lavender-and-gold color scheme, text, letters.
```

### O14. ✅ 완료 — `tree` — 가로수

```
ONE single picture, square 1:1, transparent background (or plain flat white). One subject only, centered, whole body visible, seen from the front and slightly above (three-quarter view), feet or base on the bottom edge. No ground, no cast shadow, no scenery, no text.
Subject: a small round street tree with a brown trunk and a full green crown.
Style: hand-painted children's picture book gouache with a little colored pencil, soft paper grain, matte flat colors, slightly uneven hand-drawn outline, bold simple shapes that read when shrunk to the size of a fingertip. Avoid: 3D render, glossy or plastic look, glowing edges, rim light, sparkles, gold trim or stars added as decoration, lavender-and-gold color scheme, text, letters.
```

### O15. ✅ 완료 — `vending` — 자판기

```
ONE single picture, square 1:1, transparent background (or plain flat white). One subject only, centered, whole body visible, seen from the front and slightly above (three-quarter view), feet or base on the bottom edge. No ground, no cast shadow, no scenery, no text.
Subject: a red drink vending machine with rows of colorful cans behind glass and no text.
Style: hand-painted children's picture book gouache with a little colored pencil, soft paper grain, matte flat colors, slightly uneven hand-drawn outline, bold simple shapes that read when shrunk to the size of a fingertip. Avoid: 3D render, glossy or plastic look, glowing edges, rim light, sparkles, gold trim or stars added as decoration, lavender-and-gold color scheme, text, letters.
```

### O16. ✅ 완료 — `mailbox` — 우체통

```
ONE single picture, square 1:1, transparent background (or plain flat white). One subject only, centered, whole body visible, seen from the front and slightly above (three-quarter view), feet or base on the bottom edge. No ground, no cast shadow, no scenery, no text.
Subject: a red Korean street mailbox, round-topped, no text.
Style: hand-painted children's picture book gouache with a little colored pencil, soft paper grain, matte flat colors, slightly uneven hand-drawn outline, bold simple shapes that read when shrunk to the size of a fingertip. Avoid: 3D render, glossy or plastic look, glowing edges, rim light, sparkles, gold trim or stars added as decoration, lavender-and-gold color scheme, text, letters.
```

### O17. ✅ 완료 — `bicycle` — 자전거

```
ONE single picture, square 1:1, transparent background (or plain flat white). One subject only, centered, whole body visible, seen from the front and slightly above (three-quarter view), feet or base on the bottom edge. No ground, no cast shadow, no scenery, no text.
Subject: a parked city bicycle with a front basket, seen from the side and slightly above.
Style: hand-painted children's picture book gouache with a little colored pencil, soft paper grain, matte flat colors, slightly uneven hand-drawn outline, bold simple shapes that read when shrunk to the size of a fingertip. Avoid: 3D render, glossy or plastic look, glowing edges, rim light, sparkles, gold trim or stars added as decoration, lavender-and-gold color scheme, text, letters.
```

### O18. ✅ 완료 — `crate` — 상자

```
ONE single picture, square 1:1, transparent background (or plain flat white). One subject only, centered, whole body visible, seen from the front and slightly above (three-quarter view), feet or base on the bottom edge. No ground, no cast shadow, no scenery, no text.
Subject: a closed cardboard delivery box with brown tape.
Style: hand-painted children's picture book gouache with a little colored pencil, soft paper grain, matte flat colors, slightly uneven hand-drawn outline, bold simple shapes that read when shrunk to the size of a fingertip. Avoid: 3D render, glossy or plastic look, glowing edges, rim light, sparkles, gold trim or stars added as decoration, lavender-and-gold color scheme, text, letters.
```

### O19. ✅ 완료 — `fruit` — 과일 상자

```
ONE single picture, square 1:1, transparent background (or plain flat white). One subject only, centered, whole body visible, seen from the front and slightly above (three-quarter view), feet or base on the bottom edge. No ground, no cast shadow, no scenery, no text.
Subject: a wooden crate full of red apples and oranges.
Style: hand-painted children's picture book gouache with a little colored pencil, soft paper grain, matte flat colors, slightly uneven hand-drawn outline, bold simple shapes that read when shrunk to the size of a fingertip. Avoid: 3D render, glossy or plastic look, glowing edges, rim light, sparkles, gold trim or stars added as decoration, lavender-and-gold color scheme, text, letters.
```

### O20. ✅ 완료 — `stall` — 노점

```
ONE single picture, square 1:1, transparent background (or plain flat white). One subject only, centered, whole body visible, seen from the front and slightly above (three-quarter view), feet or base on the bottom edge. No ground, no cast shadow, no scenery, no text.
Subject: a small street food stall cart with a striped awning and a steaming pot, no text.
Style: hand-painted children's picture book gouache with a little colored pencil, soft paper grain, matte flat colors, slightly uneven hand-drawn outline, bold simple shapes that read when shrunk to the size of a fingertip. Avoid: 3D render, glossy or plastic look, glowing edges, rim light, sparkles, gold trim or stars added as decoration, lavender-and-gold color scheme, text, letters.
```
