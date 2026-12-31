# face-attendance.html 히어로 사진 — 프롬프트 · 합성 기록

제품 광고 사진형 히어로. 벽에 설치된 단말기를 가까이서 찍은 사진 두 장(실내 · 실외)과,
그 화면 자리에 띄우는 카메라 화면 세 장(근로자 얼굴 · 눈 감은 얼굴 · 사원증을 든 손).

## 결과 파일 — `images/face-attendance/terminal/`

| 파일 | 크기 | 쓰임 |
|---|---|---|
| `shot-in.webp` | 2688×1152 | 실내 — 현장 컨테이너 사무실 안 샌드위치 패널 벽(스위치 · 전선 몰딩) |
| `shot-out.webp` | 2688×1152 | 실외 노출 콘크리트 벽(햇빛) |
| `cam-face.webp` · `cam-blink.webp` | 864×1548 | 화면 — 컨테이너 안에서 비친 근로자 얼굴(가상의 인물) · 같은 얼굴 눈 감음 |
| `cam-badge.webp` | 864×1548 | 화면 — 컨테이너 안, 카메라 앞에 사원증을 든 손 |
| `cam-face-out.webp` · `cam-blink-out.webp` | 864×1548 | 화면 — 실외 장면용, 바깥에서 비친 같은 얼굴 |

- 두 벽 사진의 단말기는 **같은 자리 · 같은 크기**다. 원본 3584×1536 기준
  단말기 1995~2417 × 326~1203px, **화면 2064, 499, 283×491px**.
  `assets/face-attendance-hero.js` 의 `SX · SY · SW · SH` 가 이 값이다. 사진을 바꾸면 함께 고친다.
- 크기 기준: 단말기 약 22cm(성인 남자 손보다 조금 큼). 실내 사진의 스위치판(8.6cm)이 단말기 높이의 약 40%.

## 만든 순서

1. 실내 — 단말기 그림(`images/face-attendance/ways/terminal.webp`, 흰 바탕)을 참고로 넣어 제품 사진을 생성(16:9)
2. 왼쪽 글 자리를 넓히려고, 창 가장자리와 단말기 사이의 민무늬 벽 띠(가로 960~1060px)를 832px 늘여 3584×1536 으로
3. 실외 — 빈 콘크리트 벽을 21:9 로 생성해 같은 크기로 맞추고, 실내 사진의 단말기를 같은 자리에 오려 붙인 뒤
   햇빛(왼쪽 위) 그림자를 오른쪽 아래로 그렸다
4. 얼굴 생성 → 화면에 끼어 든 글자를 지우는 편집 → 그 그림으로 눈 감은 편집 → 사원증 장면(얼굴 그림을 참고로)

## 생성 기록 (2026-12-29, 이 방향에서 6장)

| 그림 | 판정 |
|---|---|
| 실내 제품 사진 | 통과 |
| 실외 빈 콘크리트 벽 | 통과 |
| 근로자 얼굴 | 아래에 글자(ACCESS GRANTED)가 끼어 들어 편집으로 지움 |
| 얼굴 글자 지우기 편집 | 통과 |
| 눈 감은 편집 | 통과(눈 둘레만 잘라 씀) |
| 사원증을 든 손 | 통과 |

## 프롬프트 — 실내 제품 사진

```
Premium product advertising photograph: the face recognition terminal from the reference image, mounted on a wall at a modern office entrance, photographed close-up.
Composition (critical):
- 16:9 frame. The terminal is upright and seen perfectly straight-on (camera axis perpendicular to the wall, no perspective tilt, no visible side). Its center is at 68% of the frame width and 50% of the frame height. Its height is 60% of the frame height.
- A plain white wall light-switch plate (real size 8.6 cm square, the terminal is 22 cm tall, so the plate is about 40% of the terminal's height) is mounted on the same wall to the right of the terminal, its center at about 88% of the frame width and 58% of the frame height. It gives a natural sense of the terminal's real, hand-sized scale.
- The left half of the frame is calm, softly lit empty wall for headline text.
Wall: fine warm-white matte plaster with subtle texture. Lighting: soft daylight from a window at the left, a gentle falloff to the right, the terminal casts a soft, realistic shadow on the wall toward the lower right; a soft gradient reflection on its glass.
Terminal design faithful to the reference: black glass front, white light bar at the top, two camera lenses with tiny IR dots, small logo under the cameras, a large display that is switched off (uniform deep black), card-reader mark and small blue LED near the bottom, slim silver side frame.
Photorealistic, high-end commercial product photography, crisp detail, natural color. No people, no added text, no other objects.
```

## 프롬프트 — 실외 빈 벽 (21:9)

```
Premium commercial photograph, close-up of an empty exposed architectural concrete wall at the entrance of a Korean construction site, in clear sunny daytime.
Scale is critical: the frame shows only about 38 cm of wall vertically, so the concrete surface fills the whole frame in close-up: fine air pores, subtle form-board grain, one faint horizontal formwork joint line crossing the frame at about 78% height, and a single round formwork tie hole (about 2.5 cm wide) near the right edge at about 25% height.
Camera perfectly straight-on to the wall (perpendicular), no perspective tilt. Even framing, 21:9.
Lighting: warm direct sunlight from the upper left, grazing slightly so the concrete texture reads, gently brighter toward the left. The middle-right of the frame (around 55%-70% across) must be clean, evenly lit wall with nothing on it, because a device will be added there later.
No objects, no devices, no cables, no stains that look like text, no people, no text.
Photorealistic, crisp detail, natural color.
```

## 프롬프트 — 근로자 얼굴 (9:16)

```
Photorealistic portrait as seen by the front camera of a face recognition terminal at a construction site entrance in the early morning.
A fictional Korean male construction worker in his 40s (not resembling any real or famous person), friendly calm expression, looking straight into the camera, eyes open. He wears a white hard hat and a cobalt-blue work vest with reflective silver stripes over a navy t-shirt.
Framing: vertical 9:16, head and shoulders, face centered horizontally with the face center at about 42% from the top, the face occupying about 45% of the frame width. Slight wide-angle camera feel, natural soft morning light, softly blurred entrance background in cool blue-grey tones.
High quality, natural skin texture, no text, no logos, no watermark.
```

## 프롬프트 — 편집: 글자 지우기 · 눈 감기

```
Edit this photo: remove the green "ACCESS GRANTED" text and its thin green rectangle overlay near the bottom completely, restoring the cobalt-blue vest, the silver reflective stripes and the navy t-shirt underneath naturally. Keep everything else exactly the same: same person, same face, same expression, same framing, same lighting, same background. No text anywhere. Vertical 9:16.
```

```
Edit this photo: the man closes both eyes naturally, as in the middle of a blink. Change nothing else at all: same face, same head position, same hard hat, same vest, same framing, same lighting, same background. No text. Vertical 9:16.
```

## 프롬프트 — 사원증을 든 손 (9:16, 얼굴 그림 참고)

```
Photorealistic image as seen by the front camera of a face recognition terminal at a construction site entrance: someone is trying to cheat the terminal by holding an employee ID card up to the camera instead of showing a real face.
- A hand (fingers at the bottom edge of the card) holds a vertical employee ID card close to the camera, filling about 62% of the frame width, centered, slightly tilted (about 4 degrees).
- The ID card is white plastic with a cobalt-blue band at the top, and a printed passport-style photo of the man from the reference image (same face, white hard hat, cobalt-blue vest) in the middle of the card. Below the photo only a few short grey placeholder bars and a small barcode pattern. Absolutely no readable letters or words anywhere on the card.
- Behind the card, the same early-morning construction site entrance, strongly blurred, with a person's body out of focus.
Vertical 9:16, natural light, slight glare on the card's plastic surface, high quality, no text, no logos, no watermark.
```

## 고침 — 실내를 현장 컨테이너 사무실로 (2026-12-29, 생성 3장 + 버린 2장)

화면 속 얼굴이 실외 배경이라 실내 장면과 맞지 않았고, 실내 벽도 집 안처럼 보였다.

- 컨테이너 안 벽(샌드위치 패널 · 스위치 · 전선 몰딩)을 21:9 빈 벽으로 생성하고, 같은 단말기를 같은 자리에 붙였다.
  그림자는 형광등 아래라 짧고 부드럽게. 글 뒤를 지나던 알루미늄 이음매 띠는 양옆 판 결로 메웠다.
- 얼굴 · 사원증은 배경을 컨테이너 안으로 바꾸는 편집. 눈 감은 얼굴은 생성 없이 바깥 눈 감은 그림의 눈 둘레만 옮겼다.
- 실외 장면(벽이 콘크리트로 바뀔 때)에는 바깥 얼굴(`cam-face-out`)로 함께 바뀐다.
- 버린 2장: 배경을 「일반 사무실 출입구」로 바꾼 얼굴 · 사원증 — 컨테이너가 아니어서.

### 프롬프트 — 컨테이너 안 빈 벽 (21:9)

```
Premium commercial photograph, close-up of the inside wall of a Korean construction site container office (prefab site office), right next to the entrance door.
Scale is critical: the frame shows only about 38 cm of wall vertically, so the wall fills the whole frame in close-up.
Wall: white painted steel sandwich panel typical of site containers, with very fine horizontal micro-ribs across the surface and one vertical panel joint with a thin aluminium cover strip crossing the frame at about 30% from the left. A plain white rectangular light-switch plate (real size 8.6 cm, so about 23% of the frame height tall) is screwed onto the panel at 86% across and 60% down, with a short grey surface-mounted cable duct running up from it to the top edge, as is typical in site containers.
Camera perfectly straight-on to the wall (perpendicular), no perspective tilt. 21:9.
Lighting: slightly cool white light from a fluorescent ceiling fixture above and a little daylight from the door at the left, gentle falloff. The area from 52% to 72% across and 15% to 85% down must be clean, evenly lit panel with nothing on it, because a device will be added there later.
No people, no text, no stickers, no signs, no other objects. Photorealistic, crisp detail, natural color.
```

### 프롬프트 — 편집: 얼굴 배경을 컨테이너 안으로

```
Edit this photo: move the scene inside a Korean construction site container office (prefab site office). Replace the whole background with its blurred interior: white steel sandwich panel walls, an aluminium-framed sliding window, a fluorescent ceiling light, a grey metal desk with documents and a monitor, white hard hats hanging on wall hooks, all softly out of focus. Relight the man to match: even, slightly cool fluorescent indoor light, no daylight sky.
Keep the man exactly the same: same face, same expression, eyes open, same head position and size in the frame, same white hard hat, same cobalt-blue vest and navy t-shirt, same framing. No text anywhere. Vertical 9:16.
```

### 프롬프트 — 편집: 사원증 장면 배경을 컨테이너 안으로

```
Edit this photo: move the scene inside a Korean construction site container office (prefab site office). Replace the whole background with its blurred interior: white steel sandwich panel walls, an aluminium-framed sliding window, a fluorescent ceiling light, a grey metal desk, white hard hats hanging on wall hooks, all softly out of focus. Relight the hand, the ID card and the out-of-focus person to match even, slightly cool fluorescent light.
Keep the hand, the ID card (its photo, grey bars and barcode) and its position, size and tilt exactly the same. No readable text anywhere. Vertical 9:16.
```

## 고침 — 화면 속을 3D 캐릭터로 (2026-12-29, 생성 5장)

실사 근로자는 정지 사진이라 어색했고, 영상 생성은 이 환경에서 쓸 수 없었다.
벽 · 단말기 사진은 그대로 두고 화면 속만 2027 페이지 히어로의 근로자 캐릭터(`images/face-attendance/hero/cam-feed.webp`)
스타일로 다시 만들었다. 실외 장면의 화면도 같은 캐릭터가 맑은 날 현장에 선 그림으로 바뀐다.

| 파일 | 내용 |
|---|---|
| `cam-face.webp` · `cam-blink.webp` | 컨테이너 안 캐릭터 · 같은 그림 눈 감음(편집) |
| `cam-face-out.webp` · `cam-blink-out.webp` | 맑은 날 현장 캐릭터 · 눈 감음(편집) |
| `cam-badge.webp` | 컨테이너 안, 캐릭터 사진이 든 사원증을 든 손 |

인증 틀: 얼굴 `left 26% · top 33% · width 48%`, 사원증 사진 `left 34% · top 39% · width 27%` (화면 상자 기준).
실사판 실외 얼굴을 위해 만든 1장(맑은 날 현장 실사)은 이번에 쓰지 않게 되었다.

### 프롬프트 — 컨테이너 안 캐릭터 (참고: cam-feed, 실사판 구도)

```
Image 1 is our brand's 3D character style (glossy clay, soft Pixar-like render, light-blue hard hat, cobalt polo, light-blue safety vest with white reflective stripes). Image 2 shows the camera framing and setting only.
Create a new vertical 9:16 image: the same 3D cartoon construction worker character as image 1, seen from a face recognition terminal's front camera, framed exactly like image 2 (head and shoulders, face centered in the upper-middle, hard hat fully visible, looking straight into the camera with a gentle friendly smile, eyes open).
Background: the inside of a construction site container office, rendered in the same soft 3D clay illustration style and softly blurred: white corrugated panel walls, a long fluorescent ceiling light, a small window, a desk with papers, hard hats hanging on hooks. Blue-and-white monotone palette, soft even light, no harsh shadows.
No text, no logos, no UI overlays, no frame.
```

### 프롬프트 — 편집: 실외 현장으로

```
Image 1 is our brand's 3D character in a construction container office. Create a new vertical 9:16 image with exactly the same character, same pose, same framing, same expression, same size in frame, but outdoors at a sunny construction site entrance, in the same soft 3D clay illustration style: softly blurred background with simple scaffolding, a building frame under construction, a small tower crane, clear bright blue sky. Warm direct sunlight from the upper left gives brighter highlights on the hard hat and face and a crisp but soft shadow side. Keep the blue-and-white monotone palette. No text, no logos, no UI overlays.
```

### 프롬프트 — 편집: 눈 감음 (실내 · 실외 각각)

```
Edit this image: the character gently closes both eyes in a natural blink (eyelids closed, soft curved lid lines, relaxed calm smile). Change nothing else at all: same character, same hard hat, same pose, same framing, same background, same light, same colors. No text.
```

### 프롬프트 — 사원증 (참고: 컨테이너 캐릭터, 실사판 구도)

```
Image 1 is our 3D character style and setting (container office, seen from a face recognition terminal's front camera). Image 2 shows the composition only.
Create a new vertical 9:16 image in exactly the style of image 1, composed like image 2: seen from the terminal's front camera, a 3D cartoon hand (same skin tone, cobalt sleeve cuff) holds an employee ID card up close to the camera so it fills the middle of the frame, slightly tilted. The card is a white rounded plastic card on a blue lanyard: a blue band at the top, a small square portrait photo of the same character (light-blue hard hat, smiling) on the left, two or three short grey bars as placeholder lines instead of text, and a simple barcode-like stripe pattern. Behind the card the same softly blurred container office as image 1, the worker partly hidden behind the card. Soft even light, blue-and-white palette. No readable text, no letters, no logos, no UI overlays.
```

## 고침 — 실외를 낮 · 밤 · 비 오는 날로 (2026-12-29, 생성 4장)

「실내 · 외 대응」 장면을 6초로 늘려 낮 → 밤 → 비 2초씩. 날씨마다 틀이 다시 잡고 기록한다
(출근 07:04 · 퇴근 19:10 · 출근 07:06). 눈 감은 실외 짝(`cam-blink-out`)은 쓰지 않아 지웠다.

| 파일 | 내용 |
|---|---|
| `shot-night.webp` · `shot-rain.webp` | `shot-out` 을 밤 · 비로 편집. 단말기 자리 · 크기가 그대로인지 겹쳐 확인 |
| `cam-face-night.webp` · `cam-face-rain.webp` | 화면 속 캐릭터 — 밤 현장 · 우비 입은 비 오는 날 |
| `drops.webp` | 비 사진의 화면 자리에서 물방울만 떼어 낸 것(주변 흐림을 빼 밝은 점만). 화면 위에 screen 으로 얹는다 |

### 프롬프트 — 편집: 벽을 밤으로

```
Edit this photograph: the same outdoor exposed concrete wall at a Korean construction site entrance, but at night. Keep the camera, framing, wall texture, the black face recognition terminal and its exact position and size completely unchanged.
Night lighting: deep blue night ambience, the wall lit softly by a warm security floodlight from the upper left outside the frame, gentle falloff toward the right and bottom, the terminal's glossy front catching a small highlight, its blue status light glowing. Natural, photorealistic, calm, not too dark (the wall is still clearly visible). No people, no text, no new objects.
```

### 프롬프트 — 편집: 벽을 비 오는 날로

```
Edit this photograph: the same outdoor exposed concrete wall at a Korean construction site entrance, but on a rainy day. Keep the camera, framing, wall texture, the black face recognition terminal and its exact position and size completely unchanged.
Rain: overcast grey-blue daylight, the concrete darker and wet with streaks of running water and a subtle sheen, a few water droplets beading on the terminal's glossy glass front and frame, soft diffuse light with no hard shadows, light rain streaks in the air, slightly blurred. Photorealistic, calm. No people, no text, no new objects.
```

### 프롬프트 — 편집: 화면 속 캐릭터를 밤으로

```
Edit this image: same 3D character, same pose, same framing, same expression, same size in frame, same soft 3D clay illustration style, but at night at the construction site. Background: dark navy night sky, the softly blurred scaffolding and building frame silhouetted, a few warm work lights glowing. The character's face is lit softly and evenly from the front by the cool white glow of the terminal screen, with a gentle warm rim light from a floodlight behind. Face still clearly visible and friendly. Blue monotone palette. No text, no logos, no UI overlays.
```

### 프롬프트 — 편집: 화면 속 캐릭터를 비 오는 날로

```
Edit this image: same 3D character, same pose, same framing, same expression, same size in frame, same soft 3D clay illustration style, but on a rainy day at the construction site. He wears a clear, slightly bluish transparent rain poncho over his vest (the vest still visible through it), raindrops beading on the hard hat and poncho. Background: overcast grey-blue sky, softly blurred wet site with light rain streaks. Soft diffuse light. Face clearly visible and friendly. Blue monotone palette. No text, no logos, no UI overlays.
```

## 고침 — 실내 벽을 컨테이너답게 (2026-12-29, 생성 1장)

이음매를 지운 흰 패널 벽이 하늘색 그라데이션처럼 보였다. `shot-in` 을 편집해 골이 또렷한 샌드위치 패널,
오른쪽 패널 이음매, 바닥 걸레받이를 넣었다. 단말기 · 스위치 자리는 그대로인지 겹쳐 확인.

```
Edit this photograph so it clearly reads as the inside wall of a Korean construction site container office (a prefab site office), not a plain smooth wall. Keep the camera, framing, the black face recognition terminal and the white light switch with its grey conduit exactly where they are and exactly the same size.
Make the wall itself a white steel sandwich panel with clearly visible fine vertical corrugated ribs across the whole wall, panel joints as thin vertical aluminium strips only to the right of the switch and at the far right, a horizontal steel floor trim along the very bottom edge with a hint of the dark grey vinyl floor, slight real-world wear (faint scuffs, a few screw heads on the trim). Cool fluorescent ceiling light from above, gentle falloff toward the bottom, the terminal casting its soft short shadow as now. The left half of the wall stays calm and evenly lit (only the fine ribs, no strips, no objects), because a headline sits there. Photorealistic. No people, no text, no posters, no new objects on the wall.
```

### 보정 — 실내 벽 골을 눕히고 밝게 (생성 없음)

세로 골이 글자를 흐렸다. 가로로만 흐린 그림을 70% 섞어 골의 명암을 낮추고, 흰 쪽으로 28% 끌어올렸다.
단말기 몸체는 원래대로, 그림자 · 스위치 · 전선은 흐리지 않고 밝게만 했다(가장자리는 부드럽게 섞음).

### 보정 — 실외 벽 결을 눅이기 (생성 없음)

콘크리트 구멍 · 결이 글자를 흐렸다. 세 장 모두 흐린 그림을 65% 섞어 결을 눅이고(단말기 몸체는 원래대로),
낮은 흰 쪽으로 20% 밝혔다. 비 오는 날은 흰 글자가 읽히게 16% 어둡게 했다.
밤 · 비 오는 날에는 히어로에 `.is-dark` 가 붙어 제목이 흰 글자로 바뀐다.

### 보정 — 글자색은 그대로, 밤 · 비 벽을 밝게 (생성 없음)

글자색을 바꾸는 대신 벽을 글자에 맞췄다(`.is-dark` 는 지웠다).
밤: 글이 앉는 왼쪽 벽에 작업등 빛이 고이게 — 중심 (800, 420) · 반경 1050×950 의 가우스 웅덩이에서
흰 쪽으로 70% 끌어올리고 아주 옅게 따뜻하게. 오른쪽은 밤빛 그대로. 비: 전체를 흰 쪽으로 38% 끌어올렸다.

## 고침 — 절제된 벽으로 다시 (2026-12-29, 생성 6장 · 쓴 것 4장)

배경 벽이 촌스럽다는 말에 벽을 모두 다시 만들었다. 단말기 자리 · 크기는 네 장 모두 겹쳐 확인했다.

| 파일 | 내용 |
|---|---|
| `shot-in.webp` | 현장 사무실 안 — 매끈한 무광 흰 강판 벽, 이음매 둘(글 뒤 하나는 지움), 스위치 판 |
| `shot-out.webp` | 구멍 없는 고운 노출 콘크리트, 부드러운 낮빛 |
| `shot-night.webp` | 같은 벽, 왼쪽 위 따뜻한 벽 조명 · 오른쪽 끝만 밤빛 |
| `shot-rain.webp` | 같은 벽, 밝은 흐린 날 · 젖은 결 · 단말기 물방울 |

쓰지 않은 2장: 매끈한 회벽(공사 현장으로 안 보여서), 비계 그림자를 드리운 노을빛 낮(그림자가 글을 가리고 색이 글자와 안 맞아서).

크기 — 단말기는 남자 손바닥보다 조금 큰 약 22cm. 생성된 안전모와 비계관이 그에 비해 너무 작아 단말기가 커 보였다.
안전모는 지우고, 스위치 판은 실제 비율(약 7×12cm, 단말기 높이의 55%)로 1.8배 키웠다. 새로 생성하지 않았다.

### 프롬프트 — 실내 (현장 사무실 · 매끈한 강판)

```
Edit this photograph so it reads as the inside of a tidy, modern construction site office (a prefab site container), while staying a restrained, premium product advertising shot. Keep the camera, framing, the black face recognition terminal and the white light switch plate exactly where they are and exactly the same size.
The wall becomes clean, flat, matte off-white steel wall panels (smooth, no corrugation) with only two or three thin vertical panel joints spaced about one metre apart, none of them on the left third of the image where a headline will sit. To the right of the switch, a single white safety hard hat hangs on a small steel hook on the wall, casting a soft shadow. Soft cool-neutral daylight from the upper left, gentle falloff. Minimal, calm, elegant, photorealistic. No text, no logos, no people, no other objects.
```

### 프롬프트 — 실외 낮 (고운 노출 콘크리트)

```
Edit this photograph into a premium, restrained product advertising shot. Keep the camera, framing and the black face recognition terminal exactly where it is and exactly the same size.
Replace the wall with a refined, smooth architectural fair-faced concrete wall: fine even grey texture, no tie holes, no pits, no stains, at most one faint straight horizontal formwork line near the top. Soft natural daylight from the upper left with a gentle wide falloff, the terminal casting a soft natural shadow toward the lower right. Calm, minimal, elegant, high-end, photorealistic. No text, no people, no other objects.
```

### 프롬프트 — 밤

```
Edit this photograph: the same smooth fair-faced concrete wall and the same black face recognition terminal, at exactly the same position and size, but at night. Keep camera and framing unchanged.
Night lighting in a restrained, premium product advertising style: a soft warm architectural wall-washer light grazing the wall from above on the left, so the left two thirds of the wall stay fairly light and evenly lit (a calm, bright pool of warm-neutral light), falling off gently into a deep blue night tone only toward the right edge. The terminal's blue status light glows, its glass shows a small soft highlight. Photorealistic, minimal, elegant. No text, no people, no other objects.
```

### 프롬프트 — 비

```
Edit this photograph: the same smooth fair-faced concrete wall and the same black face recognition terminal, at exactly the same position and size, but on a rainy day. Keep camera and framing unchanged.
Restrained, premium product advertising style: soft bright overcast daylight, the concrete slightly darker and evenly damp with a subtle sheen and a few fine thin vertical water trails, many small water droplets beading on the terminal's glass and frame, fine light rain streaks in the air, softly blurred. The wall stays light and calm overall (light grey), not dark. Photorealistic, minimal, elegant. No text, no people, no other objects.
```

### 고침 — 단말기가 깨져 보이던 것 (생성 없음)

- 벽 사진을 2688px 로 줄여 두어 폰(배율 3)에서 단말기가 두 배쯤 늘어나 흐렸다. 생성 원본(3168px)에서 3584×1536 으로 다시 뽑았다.
- 새 벽 생성 때 단말기 글자가 「CMCIO」처럼 뭉개졌다. 원래 단말기 사진(`out-ref-full`)의 「UBio」·「CARD」 자리만 옮겨 붙였다.
- 단말기 둘레만 살짝 또렷하게(언샤프 마스크) 했다.

## 고침 — Figma 로 빈 벽을 새로 만들고 단말기 하나를 같은 자리에 (2026-12-29, Figma AI 4장)

Gemini API 가 402(결제 필요)로 막혀 Figma `generate_image`(gemini-3.1-flash-image)로 빈 벽 넷을 만들었다.
결과는 1584×672 라 3584×1536 으로 키우고 결을 살짝 살렸다. 파일: Figma 「안면인식 단말기 히어로 벽 배경」.
단말기는 실외 낮 사진의 것 하나를 네 장 모두 같은 자리(1993,323 – 2419,1209)에 넣고, 그림자는 조명마다 새로 그렸다.
실내는 단말기 오른쪽 이음매를 지우고 스위치 판(실제 비율)을 붙였다. 비 장면 물방울은 옛 유리에서 옮겨 왔다.

공통 끝맺음: Camera perfectly parallel to the wall, eye level, no floor/ground and no ceiling/sky visible. Calm, minimal, premium product advertising photography. No text, no logos, no people.

- 실내: empty interior wall inside a tidy, modern Korean construction site office (prefab site container). Flat, matte off-white steel wall panels, two thin vertical panel joints in the right half. Soft cool-neutral daylight from the upper left.
- 낮: empty refined fair-faced concrete wall at a construction site entrance, fine even light grey texture, no tie holes, one faint horizontal formwork line near the top. Soft daylight from the upper left.
- 밤: same wall at night, warm wall-washer light from above left keeping the left two thirds light, deep blue only toward the right edge.
- 비: same wall on a rainy day, evenly damp with subtle sheen and thin water trails, fine rain streaks, bright overcast, light grey overall.

### 모바일 세로 배경 (Figma AI 4장) · 누런 기 빼기

좁은 화면(980px 이하)은 `<picture>` 로 세로 사진 `m-shot-*.webp`(1400×2508)를 쓴다. 벽은 Figma `generate_image`
(gemini-3.1-flash-image, 9:16)로 넓은 화면과 같은 말로 만들되 "tall vertical framing"을 붙였다. 단말기는 넓은
사진과 같은 크기 · 해상도로 (487,1257 – 913,2143) 에 넣었다. 실내는 왼쪽 이음매를, 비는 오른쪽 젖은 얼룩을 지웠다.
위아래를 뒤집어 잇던 조각(.fd-ext)과 가장자리 흐림은 없앴다.

벽 평균색을 무채색(살짝 차갑게) 쪽으로 옮겨 누런 기를 뺐다. 밤은 조명의 따뜻함을 40% 남겼다.
- 모바일 세로 사진 좌우를 400px 씩 거울로 이어 2200×2508 로 넓혔다. 밤 사진은 오른쪽 끝 검푸른 모서리와 위 천장 경계를 잘라 냈다.
- 히어로는 641px 부터 글 옆에 단말기(가로 사진), 640px 이하만 글 아래(세로 사진).
- 모바일 실내 벽은 생성 사진 대신 그려 넣었다: 넓은 화면 실내와 같은 색 · 왼쪽 위 빛, 같은 간격의 패널 이음매 둘. 거울 이음과 이음매 지운 자국이 번져 보였기 때문이다.
- 실내 벽은 색기를 아예 빼고(밝기만 남김) 아주 살짝 차갑게 했다.

### 2구역 01 — 컨테이너 벽 QR 을 찍는 근로자 (Figma AI 1장)

`images/face-attendance/terminal/reg-qr.webp` (1024×1280). 1장째(gemini-3.1-flash-image)는 질감이 거칠고, 2장째(gpt-image-2.5-sunburst)는 인물이 기존 캐릭터와 달라(진한 파랑 안전모 · 회색 반사띠) 3장째를 썼다: 같은 모델에 「파스텔 하늘색 안전모 · 연한 하늘색 반사띠 · 클레이 토이풍 · 아이스블루 단색」을 못박았다.
프롬프트 요지: 브랜드 3D 클레이 스타일, 하늘색 안전모 · 코발트 셔츠 · 흰 조끼 근로자가 뒤에서 본 3/4 각도로
휴대폰을 들어 컨테이너 골강판 벽에 붙은 흰 A4 안내문을 찍는다. 안내문은 위에 빈 코발트 띠, 가운데 빈 흰 사각형, 글자 없음.
안내문 띠 · QR · 휴대폰 화면은 HTML 로 얹었다(자리: 띠 306–616 × 139–214, 사각형 341–582 × 247–534,
휴대폰 화면 중심 513,648 · 약 78×165 · −9°).
- 이어서 4장째는 성인 비율로 고쳤으나 팔을 높이 뻗은 포즈가 어색했고, 5장째(최종)는 근로자 세 명이 컨테이너 앞에서 각자 휴대폰으로 QR 을 찍는 장면이다. 팔꿈치를 몸에 붙이고 턱 높이에서 휴대폰을 드는 자연스러운 자세를 못박았다. 겹친 요소 자리: 안내문 띠 502–779 × 74–195, 흰 칸 아래 515 까지, 앞사람 휴대폰 화면 중심 713,623 · 약 60×125 · −7°.
- 안내문 글자 · QR 은 사진 속 안내문 모서리(501,116 · 779,74 · 779,508 · 501,518)에 맞춰 원근 변형해 그림에 박았다. QR 은 이 페이지 주소를 담은 실제 코드(버전 4, 33칸). 인식 틀도 같은 각도로 그린 투명 그림 reg-qr-brk.webp 를 겹친다.
- 안내문은 실제 현장 안내문을 참고해 단순하게 새로 그렸다: 현장명 · 실제 QR(29칸, 오류정정 H) · 가운데 받은 로고 그대로 · 「휴대폰 카메라로 찍어 주세요」 한 줄. 사진 속 종이 모서리(500,113 · 782,70 · 782,508 · 500,518)에 맞춰 원근 변형. 휴대폰 화면 속 QR 도 같은 그림.
- (이후) 2구역은 「근로자의 하루」 타임라인으로 바뀌어 QR 장면 그림(reg-*.webp)은 지웠다.

## 고침 — 비 오는 날은 방수 박스 안에 (2026-12-31, Figma 생성 1장)

실외에 비를 맞는 자리에는 단말기를 회색 방수 박스(투명 문)에 넣어 단다. `shot-rain` · `m-shot-rain` 에
박스를 합성했다. 글이 왼쪽에 앉으니 문은 오른쪽으로 열린다(생성 그림을 좌우로 뒤집음).

- 박스는 Figma 이미지 생성(gpt-image-2.5-flare)으로 정면 · 초록 배경에 따로 뽑고, 초록을 알파로 빼서 붙였다.
  투명 문은 색을 거의 빼 뒤 벽이 비친다. 박스 크기는 단말기 높이의 약 1.2배(배율 1.68).
- 박스 안은 비를 안 맞으니 단말기는 맑은 날 그림(`shot-out`)의 같은 자리에서 떼어 흐린 날 톤으로 맞췄다 —
  물방울은 박스 바깥 · 문에만. 화면 위 물방울(`drops.webp`)도 비 장면에서 끈다(face-attendance-hero.js).
- 단말기 자리 · 크기는 그대로라 화면 속 시연 위치는 바뀌지 않는다.

```
Photorealistic product photo, perfectly straight-on front view (camera exactly perpendicular, no perspective tilt), of an outdoor weatherproof electrical enclosure box, OPEN. The box body is light grey-white polycarbonate with rounded corners, about 3:4 (width:height) proportions, on the right half of the image. Its clear transparent hinged front door is swung fully open flat to the LEFT side, attached by small hinges on the box's left edge, the door seen face-on as a clear plastic panel with a thin dark rubber gasket around its edge, same size as the box. Inside the open box: a flat light grey mounting back plate held by four small silver screws, and in its centre a vertical dark charcoal perforated vent plate (fine grid of small holes) roughly 45% of the box width and 70% of its height — this centre area is empty (no device). The inside of the box is completely dry. A short black cable exits the bottom of the box. It is a rainy day: water droplets bead only on the OUTSIDE surfaces — on the clear door and on the top rim and outer sides of the box, the outer plastic slightly wet with soft sheen. Soft overcast diffuse daylight, no hard shadows. The whole object (box and open door together) sits isolated on a perfectly flat, uniform, pure chroma green (#00FF00) background with no shadow on the background, no wall texture, no floor. No text, no logos, no labels, no people.
```
