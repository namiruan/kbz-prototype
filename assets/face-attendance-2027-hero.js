/* 히어로 얼굴 인증 장면 — 광고 촬영처럼 움직이는 카메라
   ─────────────────────────────────────────────────────────
   팔 없이 떠 있는 목장갑이 든 휴대폰(3D 그림 한 장, Figma 1326:4973). 손은 움직이지 않고 카메라가 움직인다.
   화면에는 실제 근로자 앱(face-attendance-worker.html)의 얼굴 인증 화면 두 장(w-cam · w-cam-ok)을 화면 네 모서리에 맞춰 비틀어 얹고,
   화면 모양 마스크로 둥근 모서리와 카메라 홈을 살린다. 앱 화면은 어둠 · 글자만 남긴 투명 판이고, 그 밑에 화면 전체를 채우는
   근로자 셀피(Figma 1338:4973)가 카메라에 비친 것처럼 흔들리고 눈을 깜빡인다.
   흐름: 스캔 동안 화면 속 얼굴 칸으로 밀고 들어가 → 인증(초록 칸 · 출근이 등록되었습니다) → 한 번에 넓게 빠져나오면
   손 둘레에서 출근 뒤의 일이 하나씩 끝난다 — 공수(시간표가 차오르는 시계) · 4대보험(네 조각 방패) · 근로계약(펜이 서명) ·
   임금명세서(급여봉투). 오브젝트는 docs/visual/blender/anim_obj.py 로 승인된 모델 · 공용 조명 그대로, 카메라를 고정해
   투명 배경 프레임으로 렌더한 것을 한 장의 판(10×7칸)으로 묶었다. 이름표는 평면 글자로 웹에서 얹는다.
   모든 모습은 시각 t 하나로 정해진다(frame(t)). ?t=초 를 붙이면 그 순간에 멈춘다.
   움직임 줄이기면 모두 끝난 한 순간에 멈춘다. 스크립트가 없으면 HTML 의 정지 그림이 선다.
   자리 단위는 u — 무대 폭의 1/1000. 무대는 1000 × 800 u. 원본 그림 1px = .82u */
(function () {
  'use strict';
  var stage = document.querySelector('.hero .fh-stage');
  if (!stage) return;
  var DIR = 'images/face-attendance/hero/';
  var K = .82, OX = 150, OY = -10;                       // 원본 그림(1024px) → 무대
  function P(x, y) { return [OX + x * K, OY + y * K]; }
  var LOOP = 10.2;
  var SCAN0 = 1.0, SCAN1 = 2.0, OK0 = 2.1, OK1 = 9.75;
  // 카메라 [시각, 화면 가운데에 올 무대 자리 x, y, 배율, 기울기(도)] — 마지막 값이 처음 값과 같아 이음매가 없다
  // 화면 속 얼굴 칸에서 시작해, 인증 뒤 한 번에 넓게 빠져나와 손 둘레를 보여 주고, 다시 화면으로
  // 밀고 들어가기 · 빠져나오기는 짧고 세게(지수 곡선), 그 사이는 천천히 흐른다
  // 한 바퀴의 이음매에서는 확대가 한 번만 — 9.2초에 넓게 잡은 데서 다음 바퀴 0.75초의 얼굴 칸까지 한 번에 밀고 들어간다
  // (그래서 첫 자리는 0.75초에서 시작하고, 마지막 자리는 한 바퀴 뒤의 같은 자리다)
  var CAM = [[.75, 548, 288, 1.92, .8], [2.75, 542, 270, 2.2, .6],
    [3.25, 560, 405, .92, -1.4], [8.3, 574, 398, .99, 1.1], [9.2, 562, 392, 1.03, .4],
    [LOOP + .75, 548, 288, 1.92, .8]];
  // 층마다 깊이 — 가까운 것일수록 카메라를 따라 더 크게 움직인다
  var DEPTH = { back: .74, phone: 1, obj: 1.06, front: 1.45 };
  // 손 둘레에서 끝나는 일 — [그림, 이름표, 무대 x, y, 나타나는 시각]
  // 한 번에 하나씩: 휴대폰에서 선이 차오르고 → 오브젝트가 나와 제 움직임 → 이름표 게이지가 차고 ✓ → 다음 일. 끝난 일은 흐려진다
  var STEP0 = 3.35, STEP = 1.2, FIN = 8.2;
  var RG = { x: 565, y: 390, rx: 480, ry: 310 };   // 손 뒤 진행 링(타원) — 9시에서 시작해 시계 방향으로 찬다
  var JOBS = [['sign', '근로계약 서명', 226, 171], ['clock', '공수 1.0', 904, 171],
    ['shield', '4대보험 신고', 904, 609], ['pay', '임금명세서 발송', 226, 609, 1.15]]   // 다섯째 값: 판 확대(종이비행기는 고리를 돌 자리가 필요해 판 안에서 작다);   // 일의 순서: 계약 → 공수 → 4대보험 → 임금명세서
  var PH = [540, 300];                                   // 선이 나가는 휴대폰 가운데
  var SPR = { cols: 10, rows: 7, n: 67, fps: 30 };       // 오브젝트 판: 400×320 칸, 67장(2.2초)
  var DONE = 1.0;                                        // 시작부터 이름표가 '완료' 로 바뀌기까지
  var OUT0 = 8.5;                                       // 모두 휴대폰으로 빨려 들기 시작하는 시각
  var SUCK = .5, STAG = .07;                             // 한 개가 빨려 드는 시간 · 순서대로 어긋나는 간격
  // 빨려 들기 — 잠깐 바깥으로 물러섰다가(예비 동작) 점점 빨라지며 휴대폰 가운데로. 0 → 1, 앞부분은 음수
  function suck(x) { return x <= 0 ? 0 : x < .28 ? -.14 * Math.sin(x / .28 * Math.PI) : x >= 1 ? 1 : Math.pow((x - .28) / .72, 2.6); }

  function div(c) { var d = document.createElement('div'); d.className = c; return d; }
  function img(c, src) { var i = document.createElement('img'); i.className = c; i.src = DIR + src; i.alt = ''; return i; }
  var rig = div('fh-rig'), layers = [];
  function at(n, x, y, d) { n._x = x; n._y = y; n._d = d; layers.push(n); rig.appendChild(n); return n; }

  var bokeh = [];
  [[150, 150, 26, 'back'], [860, 120, 18, 'back'], [930, 520, 30, 'back'], [210, 560, 16, 'back'], [760, 40, 12, 'back'],
   [80, 330, 46, 'front'], [960, 300, 60, 'front'], [880, 760, 40, 'front']].forEach(function (b, i) {
    var n = at(div('fh-l fh-bokeh fh-' + b[3]), b[0], b[1], DEPTH[b[3]]);
    n.style.width = n.style.height = 'calc(var(--u)*' + b[2] + ')'; n._ph = i * 1.7; n._o = b[3] === 'back' ? .55 : .5; bokeh.push(n);
  });
  // 인증 순간 휴대폰에서 퍼져 나가는 고리
  var ring = at(div('fh-l fh-ring'), 540, 300, DEPTH.phone);
  // 진행 링 — 네 일이 한 칸(1/4)씩 맡아 시계 방향으로 채운다. 손 뒤에 놓인다
  var prog = at(div('fh-l fh-prog'), RG.x, RG.y, .97);
  (function () {
    var w = RG.rx * 2 + 40, h = RG.ry * 2 + 40, cx = w / 2, cy = h / 2;
    var d = 'M' + (cx - RG.rx) + ',' + cy + ' A' + RG.rx + ',' + RG.ry + ' 0 1 1 ' + (cx + RG.rx) + ',' + cy + ' A' + RG.rx + ',' + RG.ry + ' 0 1 1 ' + (cx - RG.rx) + ',' + cy;
    var seg = '';
    for (var i = 0; i < 4; i++) seg += '<path class="fh-prog-s" d="' + d + '" pathLength="100" stroke-dasharray="0 100" stroke-dashoffset="' + (-25 * i) + '"/>';
    prog.innerHTML = '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:calc(var(--u)*' + w + ');height:calc(var(--u)*' + h + ');left:calc(var(--u)*' + (-cx) + ');top:calc(var(--u)*' + (-cy) + ')">' +
      '<path class="fh-prog-t" d="' + d + '"/>' + seg + '<circle class="fh-prog-h" r="11" cx="-99" cy="-99"/></svg>';
  })();
  var progS = [].slice.call(prog.querySelectorAll('.fh-prog-s')), progT = prog.querySelector('.fh-prog-t'), progH = prog.querySelector('.fh-prog-h');
  var progL = 0;
  // 손과 휴대폰 — 원본 1024px 그림을 그대로 깔고 K 배로 줄인다(_s)
  var g0 = P(0, 0);
  var hand = at(img('fh-l fh-hand', 'glove.webp'), g0[0], g0[1], DEPTH.phone); hand._s = K; hand._rc = [470, 520];
  // 화면: 화면 모양 마스크 안에 실제 앱 화면(390×858)을 네 모서리에 맞춰 비튼다
  var scr = at(div('fh-l fh-scr'), g0[0], g0[1], DEPTH.phone); scr._s = K; scr._rc = [470, 520];
  // 맨 아래 카메라에 비친 근로자(화면 전체), 그 위에 실제 앱의 어둠 · 글자(투명 판 두 장: 인증 전 · 후)
  scr.innerHTML = '<div class="fh-ui"><div class="fh-feed"><img src="' + DIR + 'cam-feed.webp" alt="">' +
    '<img class="fh-blink" src="' + DIR + 'cam-feed-blink.webp" alt=""></div>' +
    '<img class="fh-ui-a" src="' + DIR + 'cam-ui-scan.webp" alt=""><img class="fh-ui-b" src="' + DIR + 'cam-ui-ok.webp" alt="">' +
    '<div class="fh-box"><div class="fh-scan"></div></div>' +
    '<div class="fh-okglow"></div><div class="fh-glare"></div></div>';
  var ui = scr.firstChild, uiOk = scr.querySelector('.fh-ui-b'), uiScan = scr.querySelector('.fh-ui-a'), scan = scr.querySelector('.fh-scan'),
    glow = scr.querySelector('.fh-okglow'), glare = scr.querySelector('.fh-glare'),
    face = scr.querySelector('.fh-feed'), blink = scr.querySelector('.fh-blink');
  var BLINK = [.45, 2.95, 6.4, 8.6];   // 눈 깜빡이는 시각(초) — 한 번에 0.2초쯤
  var SCREEN = [[337, 95], [603, 79], [609, 643], [354, 649]];   // 원본 그림의 화면 네 모서리(왼쪽 위부터 시계 방향)
  ui.style.transform = quad(390, 858, SCREEN);
  // 손 둘레의 일 — 오브젝트 판 + 이름표(처리 중 → ✓ 완료)
  var jobs = JOBS.map(function (j, i) {
    var t0 = STEP0 + i * STEP;
    var n = at(div('fh-l fh-job'), j[2], j[3], DEPTH.obj);
    n.innerHTML = '<div class="fh-spr" style="background-image:url(' + DIR + 'job-' + j[0] + '.webp?v=9)"></div>' +
      '<div class="fh-tag"><span class="fh-tag-i"><svg viewBox="0 0 20 20"><path d="M5 10.5l3.2 3.2L15 7" fill="none" stroke="#fff" ' +
      'stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="fh-tag-t">' + j[1] + '</span></div>';
    return { n: n, spr: n.firstChild, tag: n.lastChild, t0: t0, ph: i * 1.3, k: j[4] || 1 };
  });
  stage.appendChild(rig);

  var U = 1;
  function fit() { U = stage.clientWidth / 1000; }
  // 카메라: 무대 자리 (cx, cy) 를 가운데에 두고 z 배 — 깊이 d 인 층은 움직임 · 확대가 d 배
  function camera(c) {
    var z = c[2];
    layers.forEach(function (n) {
      var d = n._d, cx = 500 + (c[0] - 500) * d, cy = 400 + (c[1] - 400) * d, zz = 1 + (z - 1) * d;
      var x = (500 + (n._x + (n._bx || 0) - cx) * zz) * U, y = (400 + (n._y + (n._by || 0) - cy) * zz) * U;
      n.style.transform = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px) scale(' + (n._s ? zz * n._s * U : zz).toFixed(5) + ')' +
        (n._r ? ' translate(' + n._rc[0] + 'px,' + n._rc[1] + 'px) rotate(' + n._r.toFixed(3) + 'deg) translate(' + (-n._rc[0]) + 'px,' + (-n._rc[1]) + 'px)' : '');
    });
    rig.style.transform = 'rotate(' + c[3].toFixed(3) + 'deg)';
  }
  function camAt(t) {
    if (t < CAM[0][0]) t += LOOP;
    for (var i = 0; i < CAM.length - 1; i++) if (t < CAM[i + 1][0]) break;
    var a = CAM[i], b = CAM[Math.min(i + 1, CAM.length - 1)], k = b[0] > a[0] ? (t - a[0]) / (b[0] - a[0]) : 0;
    if (b[0] - a[0] < .9) k = k <= 0 ? 0 : k >= 1 ? 1 : k < .5 ? Math.pow(2, 20 * k - 10) / 2 : (2 - Math.pow(2, -20 * k + 10)) / 2;   // 짧은 이동은 세게
    else k = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;   // 긴 이동은 짐벌처럼 천천히
    var r = [];
    for (var j = 1; j < 5; j++) r.push(a[j] + (b[j] - a[j]) * k);
    // 손에 든 카메라의 아주 작은 흔들림(한 바퀴에 맞물리는 주기)
    var w = Math.PI * 2 / LOOP;
    r[0] += 2.2 * Math.sin(t * w * 9); r[1] += 1.6 * Math.sin(t * w * 13 + 1);
    return r;
  }
  function quad(w, h, q) {
    // 단위 정사각형 → 사각형 q 의 투영 변환을 구해 w×h 판에 맞춘다
    var x0 = q[0][0], y0 = q[0][1], x1 = q[1][0], y1 = q[1][1], x2 = q[2][0], y2 = q[2][1], x3 = q[3][0], y3 = q[3][1];
    var dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
    var den = dx1 * dy2 - dx2 * dy1;
    var g = (sx * dy2 - dx2 * sy) / den, hh = (dx1 * sy - sx * dy1) / den;
    var a = x1 - x0 + g * x1, b = x3 - x0 + hh * x3, c = x0, d = y1 - y0 + g * y1, e = y3 - y0 + hh * y3, f = y0;
    var m = [a / w, d / w, 0, g / w, b / h, e / h, 0, hh / h, 0, 0, 1, 0, c, f, 0, 1];
    return 'matrix3d(' + m.map(function (v) { return +v.toFixed(8); }).join(',') + ')';
  }

  function ease(x) { return x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x); }
  function blur(n, v) { n.style.filter = v > .05 ? 'blur(' + (v * U).toFixed(2) + 'px)' : ''; }
  var last = 0, frozen = false;
  function frame(t) {
    last = t;
    t = ((t % LOOP) + LOOP) % LOOP;
    var hw = Math.PI * 2 / LOOP;
    // 스캔선: 얼굴 칸을 위에서 아래로, 다시 위로
    var sOn = t >= SCAN0 && t < SCAN1, sp = (t - SCAN0) / (SCAN1 - SCAN0);
    scan.style.opacity = sOn ? Math.min(1, Math.min(sp, 1 - sp) * 8).toFixed(3) : 0;
    scan.style.top = ((sp < .5 ? sp * 2 : 2 - sp * 2) * 100).toFixed(2) + '%';
    // 인증: 실제 앱의 성공 화면으로 넘어가고, 초록 칸에서 빛이 한 번 번진다
    var ok = t >= OK0 && t < OK1, out = ok ? ease((OK1 - t) / .35) : 0, inn = ok ? ease((t - OK0) / .16) : 0;
    uiOk.style.opacity = (inn * out).toFixed(3);
    uiScan.style.opacity = (1 - inn * out).toFixed(3);   // 완료 화면이 뜨면 「얼굴을 맞춰주세요」 판은 사라진다
    var gk = ok ? (t - OK0) / .9 : 1;
    glow.style.opacity = (gk < 1 ? (1 - gk) * inn : 0).toFixed(3);
    glow.style.transform = 'scale(' + (1 + Math.min(1, gk) * .12).toFixed(3) + ')';
    // 유리 위를 지나가는 빛 — 처음 열 때 옅게, 인증 순간 또렷하게
    var s1 = (t - .1) / 1.0, s2 = (t - OK0 + .05) / 1.1, two = s2 >= 0 && s2 <= 1, sw = two ? s2 : s1;
    glare.style.opacity = (sw >= 0 && sw <= 1 ? (two ? .55 : .3) * Math.sin(sw * Math.PI) : 0).toFixed(3);
    glare.style.transform = 'translateX(' + (-120 + sw * 240).toFixed(1) + '%)';
    // 휴대폰에서 퍼져 나가는 고리 — 빠져나오는 카메라와 함께 손 둘레로 번진다
    var rk = (t - 2.8) / 1.0;
    ring.style.opacity = (rk > 0 && rk < 1 ? .7 * (1 - rk) : 0).toFixed(3);
    ring.style.setProperty('--k', (rk > 0 && rk < 1 ? .2 + rk * 1.6 : 0).toFixed(3));
    // 손에 든 휴대폰 — 느린 흔들림 + 잔떨림 + 기울기. 화면 속 얼굴은 이 움직임 하나로만 움직인다
    var hx = 4 * Math.sin(t * hw * 3) + 1.6 * Math.sin(t * hw * 11 + 1) + .7 * Math.sin(t * hw * 19 + 2),
      hy = 5 * Math.sin(t * hw * 2 + .6) + 1.4 * Math.sin(t * hw * 13 + .4) + .6 * Math.sin(t * hw * 23 + 1.3),
      hr = 1.1 * Math.sin(t * hw * 2 + 1.9) + .35 * Math.sin(t * hw * 9 + .7);
    // 일이 하나씩 휴대폰에 빨려 들어올 때마다 폰이 툭 밀리고 화면이 번쩍인다
    var hit = 0;
    for (var k = 0; k < 4; k++) { var ha = t - (OUT0 + k * STAG + SUCK * .97); if (ha > 0 && ha < .3) hit = Math.max(hit, Math.sin(Math.min(1, ha / .3) * Math.PI) * (1 - ha / .3 * .4)); }
    hy += 7 * hit; hr += 1.2 * hit;
    if (hit > 0) { glow.style.opacity = Math.max(+glow.style.opacity || 0, hit * .9).toFixed(3); glow.style.transform = 'scale(' + (1 + hit * .1).toFixed(3) + ')'; }
    hand._bx = scr._bx = hx; hand._by = scr._by = hy; hand._r = scr._r = hr;
    // 전면 카메라: 폰이 오른쪽으로 가면 얼굴은 화면에서 왼쪽으로 · 폰이 기울면 얼굴은 반대로 기운다
    face.style.transform = 'translate(' + (-hx * 3).toFixed(2) + 'px,' + (-hy * 2.6).toFixed(2) + 'px) rotate(' + (-hr * 1.4).toFixed(3) + 'deg) scale(1.1)';
    // 눈 깜빡임 — 빠르게 감고 조금 천천히 뜬다
    var bo = 0;
    BLINK.forEach(function (b0) { var d = t - b0; if (d >= 0 && d < .22) bo = Math.max(bo, d < .06 ? d / .06 : d < .1 ? 1 : 1 - (d - .1) / .12); });
    blink.style.opacity = bo.toFixed(3);
    // 손 둘레의 일 — 튀어나와 제 움직임(판)을 한 번 하고, 이름표가 처리 중 → ✓ 완료. 끝에는 모두 휴대폰 쪽으로 물러난다
    var back = ease((t - OUT0) / (SUCK + STAG * 3)), fin = ease((t - FIN) / .3);
    jobs.forEach(function (j, i) {
      var d = t - j.t0, alive = d >= 0 && t < OUT0 + SUCK + STAG * 3 + .05;
      var sx = (t - OUT0 - i * STAG) / SUCK, sk = suck(sx), skp = Math.max(0, sk);   // 이 일의 빨려 들기
      var nextOn = i < jobs.length - 1 && t >= jobs[i + 1].t0;   // 다음 일이 시작됐으면 이 일은 뒤로 물러선다
      var dim = nextOn ? ease((t - jobs[i + 1].t0) / .3) * (1 - fin) : 0;
      if (!alive || d < .22) { j.n.style.opacity = 0; return; }
      var e = d - .22, pk = Math.min(1, e / .34), pop = e < .34 ? ease(pk) * (1 + .18 * Math.sin(pk * Math.PI)) : 1;
      var fp = fin > 0 && fin < 1 ? 1 + .16 * Math.sin(fin * Math.PI) * (1 - fin * .5) : 1;   // 마지막에 모두 함께 크게 한 번 들썩
      j.n.style.opacity = (Math.min(1, e / .1) * (1 - ease((sx - .78) / .22))).toFixed(3);
      j.tag.classList.toggle('is-dim', dim > .5);
      var f = Math.min(SPR.n - 1, Math.floor(e * SPR.fps)), col = f % SPR.cols, row = Math.floor(f / SPR.cols);
      j.spr.style.backgroundPosition = (col / (SPR.cols - 1) * 100).toFixed(3) + '% ' + (row / (SPR.rows - 1) * 100).toFixed(3) + '%';
      j.spr.style.transform = 'scale(' + (j.k * pop * fp * (1 - dim * .14) * (1 - skp * .82) * (1 - Math.min(0, sk) * .6)).toFixed(3) + ') rotate(' + (skp * (i % 2 ? -40 : 40)).toFixed(1) + 'deg)';
      // 비활성: 투명하게 하지 않는다(뒤 링이 비친다) — 색을 빼고 대비를 낮춰 바탕 쪽으로 물린다
      var mb = skp > 0 && skp < 1 ? 7 * skp * (1 - skp) * 4 * U : 0;   // 빨려 드는 동안의 움직임 번짐
      j.spr.style.filter = (dim > .01 ? 'saturate(' + (1 - dim * .75).toFixed(3) + ') contrast(' + (1 - dim * .45).toFixed(3) + ') brightness(' + (1 + dim * .18).toFixed(3) + ')' : '') + (mb > .2 ? ' blur(' + mb.toFixed(1) + 'px)' : '');
      // 이름표: 나오자마자 게이지가 차고(처리 중), 다 차면 ✓ 완료
      var tg = ease((e - .05) / .2);
      j.tag.style.opacity = (tg * (1 - ease(sx / .3))).toFixed(3);   // 이름표는 예비 동작 동안 먼저 사라진다
      j.tag.classList.toggle('is-done', d >= DONE);
      var dp = d >= DONE ? Math.min(1, (d - DONE) / .3) : 0;
      j.tag.style.transform = 'translate(-50%,' + ((1 - tg) * 10).toFixed(1) + 'px) scale(' + ((1 + .1 * Math.sin(dp * Math.PI)) * (1 - dim * .1)).toFixed(3) + ')';
      // 둥실 — 휴대폰 쪽으로 물러날 때는 끌려 들어간다
      j.n._bx = (PH[0] - JOBS[i][2]) * sk;
      j.n._by = 6 * Math.sin(t * hw * 3 + j.ph) * (1 - skp) + (PH[1] - JOBS[i][3]) * sk;
    });
    // 진행 링: 일마다 제 칸(1/4)을 처리 시간 동안 시계 방향으로 채우고, 끝난 칸은 초록으로 가라앉는다
    var ringOn = ease((t - (STEP0 - .25)) / .3) * (1 - back);
    progT.style.opacity = (ringOn * .9).toFixed(3);
    var tot = 0, moving = false;
    jobs.forEach(function (j, i) {
      var d = t - j.t0, gk = Math.max(0, Math.min(1, (d - .35) / (DONE - .35)));
      if (d > .35 && d < DONE) moving = true;
      gk = gk * gk * (3 - 2 * gk);
      var p = progS[i];
      p.setAttribute('stroke-dasharray', (25 * gk).toFixed(2) + ' 100');
      p.classList.toggle('is-done', d >= DONE);
      var nextOn = i < jobs.length - 1 && t >= jobs[i + 1].t0;
      var dim = nextOn ? ease((t - jobs[i + 1].t0) / .3) * (1 - fin) : 0;
      p.style.opacity = ((1 - dim * .5) * ringOn).toFixed(3);
      tot += gk;
    });
    // 채워지는 끝의 빛나는 점
    if (!progL) progL = progT.getTotalLength();
    var pt = progT.getPointAtLength(progL * Math.min(.9999, tot / 4));
    progH.setAttribute('cx', pt.x.toFixed(1)); progH.setAttribute('cy', pt.y.toFixed(1));
    progH.style.opacity = (moving ? ringOn : 0).toFixed(3);
    prog.style.filter = fin > 0 && fin < 1 ? 'drop-shadow(0 0 ' + (10 * Math.sin(fin * Math.PI) * U).toFixed(1) + 'px rgba(47,107,224,.55))' : '';
    bokeh.forEach(function (n) {
      n.style.marginTop = 'calc(var(--u)*' + (10 * Math.sin(t / LOOP * Math.PI * 2 + n._ph)).toFixed(2) + ')';
    });
    var c = camAt(t), c2 = camAt(t + 1 / 60);
    camera(c);
    // 세게 밀고 · 빠져나올 때 화면이 살짝 번진다(카메라 속도에 비례)
    var sp = Math.abs(Math.log(c2[2] / c[2])) * 60 * 6 + Math.hypot(c2[0] - c[0], c2[1] - c[1]) * 60 / 220;
    rig.style.filter = sp > 1.2 ? 'blur(' + (Math.min(5, (sp - 1.2) * .9) * U).toFixed(2) + 'px)' : '';
    // 초점: 화면으로 밀고 들어가면 앞 빛망울이 더 흐려져 깊이가 난다
    var bf = 6 * ease((t - .9) / .6) * (1 - ease((t - 2.8) / .6));
    bokeh.forEach(function (n) { if (n._d > 1) blur(n, 6 + bf * 2); });
  }

  stage.classList.add('fh-on');
  stage.fhFrame = function (t) { frozen = true; frame(t); };   // 검수 · 녹화용: 원하는 시각을 그대로 그린다
  fit(); window.addEventListener('resize', function () { fit(); frame(last); });
  var q = /[?&]t=([\d.]+)/.exec(location.search);
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (q || still) { frozen = true; frame(q ? parseFloat(q[1]) : 7.6); return; }
  var t0 = null;
  function loop(ts) {
    if (t0 === null) t0 = ts;
    frame((ts - t0) / 1000);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
