# 공유 미리보기 그림 원본

`../og-estimate.jpg` 는 Figma 에서 만든다 — 단말기 두 장과 같은 틀.

- 파일: 「김반장 소셜 공유 이미지 (OG)」 <https://www.figma.com/design/52qiWm8FB7mAqxxsu3yXmp> → 페이지 `OG` → 프레임 `OG / estimate`
- 로고는 `OG / card-reader-2027` 의 `logo` 인스턴스를 그대로 복제한 것이다(라이브러리 「김반장 3.0 신규 디자인 스타일 가이드」의 `logo`)
- 글은 세 줄로 같다 — `eyebrow`(Bold 30 · #2064B9) · `headline`(ExtraBold 76 · #07357A) · `question`(Light 44 · #07357A), 세로 오토레이아웃 간격 18
- 왼쪽을 비우는 `fade` 는 card-reader 와 같은 가로 그라데이션(#F4F8FC, 0 → 0.64 에서 투명)

⚠ 단말기 두 장은 오른쪽에 **히어로 장면 사진**을 깐다. 이 장에는 그런 장면이 없어
   `card / 요금 요약` 을 Figma 안에서 직접 그렸다 — 월납 · 연납 토글, 총 예상 견적,
   VAT 별도, 「김반장 3.0 이용료 포함」까지 이 장의 요약 카드와 같은 차례다.
   화면을 캡처한 것이 아니므로 히어로가 바뀌어도 다시 뜰 일이 없다.

⚠ 카드에 적힌 「월 150,000원~」 은 지어낸 수가 아니라 연 매출 70억 구간의 실제 값이다
   (`assets/plan-quote.js` 의 TIERS). 요금표가 바뀌면 이 숫자도 같이 본다.

1. 프레임을 2× PNG(2400×1260)로 내보낸다 — 프레임에 그 내보내기 설정이 걸려 있다
2. JPG 로 한 번만 저장한다

```
python3 -c "from PIL import Image; Image.open('export.png').convert('RGB').save('../og-estimate.jpg', quality=90, subsampling=0)"
```

3. `estimate.html` 의 `og:image` `?v=` 를 올린다 — 카카오는 한 번 읽은 그림을 오래 붙들고 있다

모든 장의 공유 설정은 `og.html` 에서 한눈에 본다.
