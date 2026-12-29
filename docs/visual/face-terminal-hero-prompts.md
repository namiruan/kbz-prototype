# face-attendance.html 히어로 배경 사진 — 프롬프트 기록

벽에 설치된 안면인식 단말기 장면의 배경 두 장. 단말기 그림(`images/face-attendance/ways/terminal.webp`)은
사진에 넣지 않고 코드로 얹는다 — 화면 속 애니메이션을 돌려야 해서다.

- 모델: `gemini-3-pro-image` · 16:9 · 2K (2752×1536)
- 2026-12-29 생성 3회 — 실내 1회(통과), 실외 2회(1회차는 비워 둘 자리를 회색 사각형 판으로 그려 탈락)
- 웹용: `images/face-attendance/terminal/wall-in.webp` · `wall-out.webp` (WebP q80)
- 페이지에서는 단말기(실물 높이 약 30cm)와 벽의 크기가 맞도록 키워 깐다 — 실내 ×1.3, 실외 ×1.4 (`assets/face-attendance.css` 의 `.fd-bg`)

## 실내 — wall-in

출입구 근처, 밝은 벽 패널과 천장 간접조명이 있는 현장 사무동 실내 벽.

```
Photorealistic interior photograph of a clean entrance wall inside a modern construction company site office building, near the entrance where workers check in. Light warm-white matte wall made of large wall panels with thin vertical seams, a slim baseboard and a narrow strip of light grey polished floor at the very bottom of the frame, a soft glow from a ceiling light near the top edge. Bright, clean, calm indoor mood. Camera at eye level, perfectly frontal: the wall plane is parallel to the image plane, no perspective convergence, no tilt. The right-center third of the frame (horizontally 55% to 85%, vertically 20% to 85%) must be plain, evenly lit, uninterrupted wall surface, because a wall-mounted face recognition terminal will be composited there later. The left half is calm and simple, slightly brighter, suitable for dark headline text overlaid later. Main light comes softly from the upper left. Absolutely no people, no text, no letters, no logos, no signs, no posters, no devices, switches or objects mounted on the wall. Realistic professional architectural photography, natural colors, subtle, high resolution, 16:9.
```

## 실외 — wall-out (2회차)

현장 출입문 옆 노출 콘크리트 벽. 오른쪽 끝에 출입문과 장비가 조금 보인다.

```
Photorealistic outdoor photograph of a long exposed formwork concrete wall beside the entrance gate of a Korean construction site, clear daytime. The same concrete texture with regular panel joints and small round tie holes continues uniformly across the entire wall from left edge to right edge, with no patches, no rectangles, no panels of different color, no openings. A narrow strip of clear blue sky at the very top of the frame and a narrow strip of grey asphalt ground at the very bottom. Warm direct sunlight from the upper left creates a soft gradual light falloff across the wall, brighter on the left. Camera at eye level, perfectly frontal: the wall plane is parallel to the image plane, no perspective convergence, no tilt. Absolutely no people, no text, no letters, no logos, no signs, no posters, no devices or objects mounted on the wall. Realistic professional architectural photography, natural colors, high resolution, 16:9.
```

## 검수

| | 정면 | 빛(왼쪽 위) | 오른쪽 가운데 빈 벽 | 글자 · 로고 · 사람 없음 | 판정 |
|---|---|---|---|---|---|
| 실내 | ○ | ○ | ○ | ○ | 통과 |
| 실외 1회차 | ○ | ○ | ✕ 회색 사각형 판 | ○ | 탈락 |
| 실외 2회차 | ○ | ○ | ○ | ○ | 통과 |
