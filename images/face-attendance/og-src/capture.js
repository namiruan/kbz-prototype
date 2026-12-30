/* 공유 미리보기 그림(../og-face-attendance.jpg) 만들기 — 히어로를 그 순간에 멈춰(?t=2.8: 얼굴 인증 · 「김○○ 님 출근」) 그대로 뜬다.
   쓰는 법: 저장소 맨 위에서  npx http-server -p 8767 -c-1 -s .  을 띄운 뒤
            node images/face-attendance/og-src/capture.js
   1000×525 창을 2.4배로 → 2400×1260 PNG. 머리 메뉴는 로고만 남기고, 히어로 버튼은 숨긴다.
   JPG 로 바꾸는 건 README 의 한 줄(Pillow, 품질 90 · 크로마 서브샘플링 없이). 바꾸면 face-attendance.html 의 og:image ?v= 를 올린다 */
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1000, height: 525 }, deviceScaleFactor: 2.4 });
  await p.goto('http://localhost:8767/face-attendance.html?t=2.8');
  await p.waitForTimeout(900);
  await p.addStyleTag({ content: [
    '.gnb{position:absolute!important;left:0;right:0;top:0;background:transparent!important;border:0!important}',
    '.gnb-bar{max-width:none;padding:0 40px;height:84px}',
    '.gnb-nav,.gnb-burger{display:none!important}',
    '.gnb-logo svg{height:24px}.gnb-logo img{width:36px}',
    '.fd-hero .fd-cta{display:none!important}'
  ].join('') });
  await p.waitForTimeout(400);
  await p.screenshot({ path: path.join(__dirname, 'og-face-attendance.png') });
  await b.close();
})();
