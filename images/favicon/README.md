# 파비콘

원본은 Figma 「김반장 소셜 공유 이미지 (OG)」 → `Favicon` 페이지
(https://www.figma.com/design/52qiWm8FB7mAqxxsu3yXmp).

- `favicon / symbol (transparent)` — 라이브러리 「김반장 3.0 신규 디자인 스타일 가이드」의
  `logo` 컴포넌트, `layout=only symbol, background=light` 인스턴스. 512×512, 바탕 없음. 심볼을 프레임 가로 끝까지 채운다 — 라이브 kbz.co.kr 파비콘(32px 폭을 꽉 채움)과 크기를 맞춘 것.
  → `favicon.svg`(SVG 내보내기에서 Figma 가 깔아 주는 #F5F5F5 바탕 사각형만 지움)
  → `favicon.ico`(16 · 32 · 48)
- `apple-touch-icon.png` — 같은 심볼을 흰 바탕 180×180 에 여백 22px. iOS 는 투명 부분을 검게 채운다.
- `favicon / tile (cobalt)` 은 비교용 시안. 작은 크기에서 심볼의 파란 판이 바탕에 묻혀 쓰지 않았다.

바꾸면 부르는 화면의 `?v=` 를 올린다: `grep -l "images/favicon" *.html`
