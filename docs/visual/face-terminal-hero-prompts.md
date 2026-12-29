# face-attendance.html 히어로 벽 사진 — 프롬프트 · 합성 기록

벽에 실물 크기로 설치된 안면인식 단말기 장면의 사진 두 장(실내 · 실외).
화면 속 애니메이션은 사진 속 작은 단말기가 아니라 옆의 확대 창에서 돈다(확대 창은 `images/face-attendance/ways/terminal.webp`).

- 결과: `images/face-attendance/terminal/wall-in.webp` · `wall-out.webp` (2752×1536, WebP q82)
- 두 사진의 단말기는 **같은 자리 · 같은 크기**다: 중심 (1596, 693)px, 56×112px.
  페이지(`assets/face-attendance.css` 의 `.fd-photo`)는 이 점(가로 57.99% · 세로 45.12%)을 무대 기준점에 맞춰 깐다.
  사진을 바꾸면 이 값과 1/13.714(단말기 높이 ÷ 사진 높이)를 함께 고친다.
- 크기 기준: 단말기 높이 약 22cm(성인 남자 손보다 조금 큼), 중심 높이 약 1.45m.
  실내는 천장 2.6m = 1308px, 실외는 거푸집 한 단 60cm = 264px 로 잡아 맞췄다.

## 만든 순서

1. 빈 벽 사진 두 장 생성 — 아래 프롬프트 (`gemini-3-pro-image`, 16:9, 2K)
2. 실내 벽에 단말기를 넣는 편집을 생성 — 단말기가 실물보다 두 배쯤 크게 나와 크기는 버리고, **정면으로 선 단말기 모습만** 썼다
3. 그 단말기를 잘라 실물 비율로 줄여(112px) 두 벽의 같은 자리에 합성, 그림자는 따로 그렸다
   - 실내: 천장 조명 — 짧고 부드럽게 (2,5)px · (4,14)px
   - 실외: 왼쪽 위 햇빛 — 오른쪽 아래로 또렷하게 (7,10)px · (10,16)px
   - 실외 벽은 1.155배 키우고 오른쪽 출입문이 빠지게 잘랐다

## 생성 기록 (2026-12-29)

| 그림 | 쓰임 | 판정 |
|---|---|---|
| 실내 빈 벽 | 실내 배경 | 통과 |
| 실외 빈 벽 1회차 | — | 탈락: 비워 둘 자리에 회색 판 |
| 실외 빈 벽 2회차 | 실외 배경 | 통과 |
| 단말기 넣은 벽(크게) 실내 1 · 실외 3 | — | 탈락: 화면을 꽉 채우는 크기, 실외는 그림자 방향 · 모양이 틀림 |
| 단말기 실물 크기 장면 실내 · 실외 | — | 탈락: 벽 높이의 30% 크기 |
| 실내 벽 편집(실물 크기 지시) | 단말기 모습만 잘라 씀 | 크기는 탈락, 모습은 통과 |
| 실외 벽 편집(실물 크기 지시) | — | 탈락: 크기 · 그림자 방향 |

## 프롬프트 — 실내 빈 벽

```
Photorealistic interior photograph of a clean entrance wall inside a modern construction company site office building, near the entrance where workers check in. Light warm-white matte wall made of large wall panels with thin vertical seams, a slim baseboard and a narrow strip of light grey polished floor at the very bottom of the frame, a soft glow from a ceiling light near the top edge. Bright, clean, calm indoor mood. Camera at eye level, perfectly frontal: the wall plane is parallel to the image plane, no perspective convergence, no tilt. The right-center third of the frame (horizontally 55% to 85%, vertically 20% to 85%) must be plain, evenly lit, uninterrupted wall surface, because a wall-mounted face recognition terminal will be composited there later. The left half is calm and simple, slightly brighter, suitable for dark headline text overlaid later. Main light comes softly from the upper left. Absolutely no people, no text, no letters, no logos, no signs, no posters, no devices, switches or objects mounted on the wall. Realistic professional architectural photography, natural colors, subtle, high resolution, 16:9.
```

## 프롬프트 — 실외 빈 벽 (2회차)

```
Photorealistic outdoor photograph of a long exposed formwork concrete wall beside the entrance gate of a Korean construction site, clear daytime. The same concrete texture with regular panel joints and small round tie holes continues uniformly across the entire wall from left edge to right edge, with no patches, no rectangles, no panels of different color, no openings. A narrow strip of clear blue sky at the very top of the frame and a narrow strip of grey asphalt ground at the very bottom. Warm direct sunlight from the upper left creates a soft gradual light falloff across the wall, brighter on the left. Camera at eye level, perfectly frontal: the wall plane is parallel to the image plane, no perspective convergence, no tilt. Absolutely no people, no text, no letters, no logos, no signs, no posters, no devices or objects mounted on the wall. Realistic professional architectural photography, natural colors, high resolution, 16:9.
```

## 프롬프트 — 실내 벽 편집 (단말기 모습을 잘라 쓴 것)

벽 사진과 `terminal.webp`(흰 바탕)를 함께 넣었다.

```
Image 1 is a 2752x1536 photograph of an indoor entrance wall, floor to ceiling (ceiling about 2.6 m). Image 2 is a product photo of a wall-mounted face recognition terminal.
Edit image 1 by adding ONLY the terminal from image 2, mounted on the wall at its true real-world size. Keep everything else in image 1 exactly unchanged: same framing, same wall, same panels and seams, same ceiling light, same floor.
- True size: the terminal is about 22 cm tall, just slightly larger than an adult man's hand. In this photo it must be SMALL: about 110 pixels tall and 46 pixels wide, i.e. only about 7% of the image height. Do not make it bigger.
- Position: its center at about x=1596, y=700 pixels (face height, about 1.45 m above the floor).
- Seen perfectly straight-on (frontal), upright, mounted flush. Faithful design: black glass front, small white light bar at the top, two tiny camera lenses, black display switched off, tiny blue LED at the bottom, slim silver side frame.
- A small soft contact shadow on the wall just below and to the right of it, matching the ceiling light.
No other changes, no text, no people. Output 16:9.
```
