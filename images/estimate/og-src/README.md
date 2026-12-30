# 공유 미리보기 그림 원본

`../og-estimate.jpg` 는 **이 장을 브라우저로 떠서** 만든다.

⚠ 안면인식·퇴직공제 장은 Figma 의 「김반장 소셜 공유 이미지 (OG)」 틀로 만들었다
   (`../../face-attendance/og-src/README.md`). 이 장은 그 틀 없이 화면을 그대로 떴다 —
   Figma 로 옮길 때는 `OG / card-reader-2027` 을 복제해 배경만 갈아 끼우면 된다.

## 뜨는 법

1. 이 저장소를 띄운다 — `python3 -m http.server 8899`
2. 1200×630 · 2배 배율로 열어 머리 메뉴를 숨기고 맨 위에서 뜬다.
   히어로 여백을 96px 로 올리는 것은 아래 잘리는 자리를 입력칸 한가운데가 아니라
   항목 이름 줄에 두기 위해서다.

```js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2 });
  const p = await c.newPage();
  await p.goto('http://localhost:8899/estimate.html', { waitUntil: 'networkidle' });
  await p.addStyleTag({ content: '#gnb{display:none!important}.es-hero{padding-top:96px;padding-bottom:52px}' });
  await p.evaluate(() => document.fonts.ready);          /* 글꼴이 다 뜬 뒤에 찍는다 */
  await p.waitForTimeout(900);
  await p.screenshot({ path: 'images/estimate/og-src/export.png' });   /* 2400×1260 */
  await b.close();
})();
```

⚠ 글꼴(Wanted Sans · SUITE)은 cdn.jsdelivr.net 에서 온다. 막힌 망에서 뜨면
   글꼴이 바뀐 채로 찍히므로, 찍기 전에 `document.fonts.check()` 로 확인한다.

3. JPG 로 한 번만 저장한다

```
python3 -c "from PIL import Image; Image.open('export.png').convert('RGB').save('../og-estimate.jpg', quality=90, subsampling=0)"
```

4. `estimate.html` 의 `og:image` `?v=` 를 올린다 — 카카오는 한 번 읽은 그림을 오래 붙들고 있다

모든 장의 공유 설정은 `og.html` 에서 한눈에 본다.
