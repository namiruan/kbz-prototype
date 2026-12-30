# 소개서 표지

맨 아래 소개서 띠(`.es-docs`)에 쓰는 표지다. **모두 소개서 첫 장을 떠서 만든다** —
그린 표지는 하나도 없다.

```
pdftoppm -f 1 -l 1 -r 110 -png files/<소개서>.pdf out
python3 -c "from PIL import Image; im=Image.open('out-01.png').convert('RGB'); im.thumbnail((800,800), Image.LANCZOS); im.save('cover-<키>.jpg', quality=86, subsampling=0)"
```

| 표지 | 소개서 | 어디서 왔나 |
|---|---|---|
| `cover-kbz30.jpg` | `files/kbz30-brochure.pdf` | 라이브 `kbz.co.kr/resources/static/download/김반장3.0.pdf` |
| `cover-prem.jpg` | `files/premium-brochure.pdf` | 라이브 `…/김반장프리미엄소개서.pdf` |
| `cover-face.jpg` | `files/face-attendance-brochure.pdf` | 저장소에 이미 있던 것 |

⚠ **퇴직공제 전자카드 단말기는 세우지 않는다.** 소개서가 없어서다. 한때 표지를 그려
   세워 두었는데, 없는 것을 「준비중」으로 세우면 받으러 왔다가 빈손으로 가는 자리가
   하나 생긴다. 소개서가 나오면 `estimate.js` 의 `DOCS` 에 줄을 하나 더하고 위 두 줄로
   표지를 뜬다.
