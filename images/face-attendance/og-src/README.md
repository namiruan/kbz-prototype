# 공유 미리보기 그림 원본

`../og-face-attendance.jpg` 는 이 장의 히어로를 그대로 떠서 만든다(그림을 따로 그리지 않는다 — 히어로 문구 · 사진이 바뀌면 다시 뜨기만 하면 된다).

1. 저장소 맨 위에서 `npx http-server -p 8767 -c-1 -s .`
2. `node images/face-attendance/og-src/capture.js` → `og-face-attendance.png`(2400×1260)
   - `face-attendance.html?t=2.8` — 히어로를 얼굴 인증 · 「김○○ 님 출근 07:02」 순간에 멈춘다
   - 1000×525 창 × 2.4 — 1200×630 보다 글자가 20% 크게 보여 작은 미리보기에서도 읽힌다
   - 머리 메뉴는 로고만 남기고, 히어로 버튼(견적받기 · 소개서)은 숨긴다
3. JPG 로 한 번만 저장한다
   `python3 -c "from PIL import Image; Image.open('og-face-attendance.png').convert('RGB').save('../og-face-attendance.jpg', quality=90, subsampling=0, optimize=True)"`
4. `face-attendance.html` 의 `og:image` `?v=` 를 올린다 — 카카오는 한 번 읽은 그림을 오래 붙들고 있다

모든 장의 공유 설정은 `og.html` 에서 한눈에 본다.
