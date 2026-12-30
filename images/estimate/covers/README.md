# 소개서 표지

맨 아래 소개서 띠(`.es-docs`)에 쓰는 표지다. **소개서 첫 장을 떠서 만든다.**

```
pdftoppm -f 1 -l 1 -r 110 -png files/<소개서>.pdf out
python3 -c "from PIL import Image; im=Image.open('out-01.png').convert('RGB'); im.thumbnail((800,800), Image.LANCZOS); im.save('cover-<키>.jpg', quality=86, subsampling=0)"
```

| 표지 | 소개서 | 어디서 왔나 |
|---|---|---|
| `cover-kbz30.jpg` | `files/kbz30-brochure.pdf` | 라이브 `kbz.co.kr/resources/static/download/김반장3.0.pdf` |
| `cover-prem.jpg` | `files/premium-brochure.pdf` | 라이브 `…/김반장프리미엄소개서.pdf` |
| `cover-face.jpg` | `files/face-attendance-brochure.pdf` | 저장소에 이미 있던 것 |
| `cover-ecard.jpg` | **없음** | ⚠ 소개서가 아직 없어 Figma 에서 그린 표지다 |

⚠ `cover-ecard.jpg` 만 **실제 표지가 아니다.** 「김반장 소셜 공유 이미지 (OG)」 파일의
   `소개서 표지` 페이지 → `cover / ecard` 프레임에서 그렸고, 적힌 말은 card-reader-2027
   장의 OG 문구를 그대로 가져왔다. 퇴직공제 전자카드 소개서가 나오면 위 두 줄로 첫 장을
   떠서 갈아 끼우고, `estimate.js` 의 `DOCS` href 도 그 파일로 바꾼다.
