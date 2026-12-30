# 공유 미리보기 그림 원본

`../og-face-attendance.jpg` 는 Figma 에서 만든다 — 퇴직공제 장(card-reader-2027)과 같은 틀.

- 파일: 「김반장 소셜 공유 이미지 (OG)」 · 페이지 `OG` · 프레임 `OG / face-attendance`
  (옆의 `OG / card-reader-2027` 을 복제해 배경 · 문구만 바꿨다)
- 배경 `bg / hero-outdoor` 는 이 장 히어로를 실외 장면의 얼굴 인증 순간(`face-attendance.html?t=9.4`)에 멈춰
  문구 · 머리 메뉴를 숨기고 단말기 쪽을 확대해 뜬 그림이다. 글이 잘 읽히게 단말기 밖의 벽만 50% 밝혔고, 좌우 균형을 맞추려 사진을 오른쪽으로 142px(2400 기준) 밀고 빈 왼쪽은 벽을 거울로 이어 채웠다. 히어로가 바뀌면 `capture.js` 로 다시 떠 갈아 끼운다.

1. 프레임을 2× PNG(2400×1260)로 내보낸다
2. JPG 로 한 번만 저장한다
   `python3 -c "from PIL import Image; Image.open('export.png').convert('RGB').save('../og-face-attendance.jpg', quality=90, subsampling=0)"`
3. `face-attendance.html` 의 `og:image` `?v=` 를 올린다 — 카카오는 한 번 읽은 그림을 오래 붙들고 있다

모든 장의 공유 설정은 `og.html` 에서 한눈에 본다.
- 로고 · 문구는 왼쪽에서 110px — 글과 단말기가 양끝에 붙지 않고 안쪽으로 모이게(퇴직공제 틀은 68px).
