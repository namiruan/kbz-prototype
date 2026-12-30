/* 공유 미리보기 그림(../og-estimate.jpg) 만들기 — 이 장의 맨 위를 그대로 뜬다.
   쓰는 법: 저장소 맨 위에서  python3 -m http.server 8899  을 띄운 뒤
            node images/estimate/og-src/capture.js
   1200×630 창을 2배로 → 2400×1260 PNG(비율 1.91:1). 머리 메뉴는 숨긴다 — 공유 그림은
   어느 장인지만 보이면 되고, 메뉴가 들어가면 제목이 그만큼 밀려 내려간다.
   히어로 여백을 96px 로 올리는 것은 아래 잘리는 자리를 입력칸 한가운데가 아니라
   항목 이름 줄에 두기 위해서다.
   ⚠ 글꼴(Wanted Sans · SUITE)은 cdn.jsdelivr.net 에서 온다. 막힌 망에서 뜨면 글꼴이
      바뀐 채로 찍히므로 찍기 전에 확인한다 — 아래 fonts.check() 가 false 면 멈춘다.
   JPG 로 바꾸는 건 README 의 한 줄(Pillow, 품질 90 · 크로마 서브샘플링 없이).
   바꾸면 estimate.html 의 og:image ?v= 를 올린다 */
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2 });
  const p = await c.newPage();
  await p.goto('http://localhost:8899/estimate.html', { waitUntil: 'networkidle' });
  await p.waitForTimeout(1200);
  await p.addStyleTag({ content: '#gnb{display:none!important}.es-hero{padding-top:96px;padding-bottom:52px}' });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(900);

  const ok = await p.evaluate(() => ({
    SUITE: document.fonts.check('800 36px "SUITE Variable"'),
    Wanted: document.fonts.check('400 16px "Wanted Sans Variable"')
  }));
  if (!ok.SUITE || !ok.Wanted) {
    console.error('글꼴이 안 떴습니다 — 망에서 cdn.jsdelivr.net 이 열리는지 보세요.', ok);
    await b.close();
    process.exit(1);
  }

  await p.evaluate(() => window.scrollTo(0, 0));
  await p.waitForTimeout(300);
  const out = path.join(__dirname, 'export.png');
  await p.screenshot({ path: out });
  console.log('떴습니다 →', out, '(2400×1260). 다음은 README 의 JPG 한 줄)');
  await b.close();
})();
