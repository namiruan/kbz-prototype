# 공유 미리보기 그림 원본

`../og-attendance-access.jpg` 는 Figma 에서 만든다 — 다른 장과 같은 틀.

- 파일: 「김반장 소셜 공유 이미지 (OG)」 <https://www.figma.com/design/52qiWm8FB7mAqxxsu3yXmp>
- 프레임: `OG / attendance-access` (70:74)

## 짜임 — 형제 둘과 같다

| | |
|---|---|
| 틀 | 1200 × 630 (내보낼 때 2배 → 2400 × 1260) |
| 바탕 | `#EFF5FC` 한 색 — 그 장 히어로와 같다 |
| 로고 | 110 · 79, 형제 프레임의 인스턴스를 복제해 쓴다 |
| 글 묶음 | 왼쪽 110, 세로 가운데 342 |
| 머리글 | Pretendard ExtraBold 62 / 줄높이 84 / `--navy` |
| 서브 | Pretendard Light 32 — **물음이거나 범위**다. 쓰는 법을 적지 않는다 |
| 그림 | 오른쪽 736 · 40, 359 × 560, FIT |

## 오른쪽 그림

「제목 없음」 파일의 `1362:4974` 「목장갑 + 휴대폰(출근 인증 완료 화면)」 원본이다.
1397 × 2178, 투명 배경, 비율 0.641.

**영상 정지 장면에서 자르지 않는다.** 그렇게 하면 손가락이나 손목이 잘리고,
바탕을 벗기고 구멍을 메우는 일이 따라붙는다. 원본 비율이 틀과 같아 FIT 으로
앉히면 손목 띠까지 온전하다.

`download_assets` 의 **내보내기(export)는 페이지 바탕을 구워 넣는다.**
같이 딸려 오는 `rawImages` 쪽이 투명한 원본이다 — 그쪽을 쓴다.

## 고쳐 쓰는 차례

```
# Figma 에서 OG / attendance-access 를 고친다
# 2배로 내보내 images/attendance-access/og-attendance-access.jpg 로 바꾼다
# attendance-access.html 의 og:image ?v= 를 올린다
# og-admin.js 의 checks() 와 같은 열 가지를 다시 센다
```
