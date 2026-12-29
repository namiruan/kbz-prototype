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
