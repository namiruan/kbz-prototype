/* 히어로 얼굴 인증 장면 — 광고 촬영처럼 움직이는 카메라
   ─────────────────────────────────────────────────────────
   팔 없이 떠 있는 목장갑이 든 휴대폰(3D 그림 한 장, Figma 1326:4973). 손은 움직이지 않고 카메라가 움직인다.
   화면에는 실제 근로자 앱(face-attendance-worker.html)의 얼굴 인증 화면 두 장(w-cam · w-cam-ok)을 화면 네 모서리에 맞춰 비틀어 얹고,
   화면 모양 마스크로 둥근 모서리와 카메라 홈을 살린다: 넓게 열고 → 스캔 동안 화면 속 얼굴 칸으로 밀고 들어가 →
   인증(초록 칸 · 출근이 등록되었습니다) → 장갑 쪽으로 돌아 나와 → 휩 팬으로 오브젝트 영상(출퇴근 세 방식 · 17:00 · 공수 · 4대보험 · 계약서 · 급여)으로
   넘어가 → 다시 근로자로. 영상은 docs/visual/blender/anim_obj.py 로 승인된 오브젝트를 공용 조명 그대로 렌더한 것. 빛망울이 앞뒤로 시차를 두고 움직여 입체감이 나고,
   손은 들고 있는 것처럼 조금씩 흔들린다. 인증 순간 유리 위로 빛이 한 번 지나간다.
   모든 모습은 시각 t 하나로 정해진다(frame(t)). ?t=초 를 붙이면 그 순간에 멈춘다.
   움직임 줄이기면 인증된 한 순간에 멈춘다. 스크립트가 없으면 HTML 의 정지 그림이 선다.
   자리 단위는 u — 무대 폭의 1/1000. 무대는 1000 × 800 u. 원본 그림 1px = .82u */
(function () {
  'use strict';
  var stage = document.querySelector('.hero .fh-stage');
  if (!stage) return;
  var DIR = 'images/face-attendance/hero/';
  var K = .82, OX = 150, OY = -10;                       // 원본 그림(1024px) → 무대
  function P(x, y) { return [OX + x * K, OY + y * K]; }
  // 뒤이은 장면은 Blender 로 움직인 3D 오브젝트 영상 한 편(시계 · 세 방식 · 공수 · 4대보험 · 계약서 · 급여봉투).
  // 영상은 같은 바닥 오른쪽(x=2000)에 놓이고, 카메라가 휩 팬으로 넘어가면 재생된다.
  // 카메라에서 먼 장면은 옅어져, 지나간 장면이 왼쪽 글 뒤에 남지 않는다
  var SX = [0, 500, 2000];
  var V0 = 5.2, VL = 12.1;                               // 영상이 시작하는 시각, 길이(초)
  var LOOP = V0 + VL + .7;
  var SCAN0 = 1.0, SCAN1 = 2.0, OK0 = 2.1, OK1 = 4.9;
  // 카메라 [시각, 화면 가운데에 올 무대 자리 x, y, 배율, 기울기(도)] — 마지막 값이 처음 값과 같아 이음매가 없다
  // 템포가 빠른 광고 카메라 — 짧게 열고 바로 화면으로 밀고 들어가, 인증 뒤 근로자로 크게 돌아 나온 뒤 휩 팬
  // 짧게 열고 바로 화면 속 얼굴 칸으로 밀고 들어가, 인증 뒤 장갑 쪽으로 크게 돌아 나온 뒤 휩 팬
  var CAM = [[0, 585, 395, 1.14, -1.5], [.9, 560, 322, 1.42, .5], [1.9, 540, 274, 2.05, 1.0], [2.7, 542, 270, 2.15, .6],
    [3.7, 615, 430, 1.34, -1.6], [4.7, 590, 405, 1.24, -.8],
    [5.25, SX[2], 400, 1.35, 0], [V0 + VL, SX[2], 400, 1.35, 0],
    [LOOP, 585, 395, 1.14, -1.5]];
  // 층마다 깊이 — 가까운 것일수록 카메라를 따라 더 크게 움직인다
  var DEPTH = { back: .74, phone: 1, front: 1.45 };

  function div(c) { var d = document.createElement('div'); d.className = c; return d; }
  function img(c, src) { var i = document.createElement('img'); i.className = c; i.src = DIR + src; i.alt = ''; return i; }
  var rig = div('fh-rig'), layers = [];
  function at(n, x, y, d, k) { n._x = x; n._y = y; n._d = d; n._k = k || 1; layers.push(n); rig.appendChild(n); return n; }

  var bokeh = [];
  [[150, 150, 26, 'back'], [860, 120, 18, 'back'], [930, 520, 30, 'back'], [210, 560, 16, 'back'], [760, 40, 12, 'back'],
   [80, 330, 46, 'front'], [960, 300, 60, 'front'], [880, 760, 40, 'front']].forEach(function (b, i) {
    var n = at(div('fh-l fh-bokeh fh-' + b[3]), b[0], b[1], DEPTH[b[3]]);
    n.style.width = n.style.height = 'calc(var(--u)*' + b[2] + ')'; n._ph = i * 1.7; n._o = b[3] === 'back' ? .55 : .5; bokeh.push(n);
  });
  // 손과 휴대폰 — 원본 1024px 그림을 그대로 깔고 K 배로 줄인다(_s)
  var g0 = P(0, 0);
  var hand = at(img('fh-l fh-hand', 'glove.webp'), g0[0], g0[1], DEPTH.phone); hand._s = K;
  // 화면: 화면 모양 마스크 안에 실제 앱 화면(390×858)을 네 모서리에 맞춰 비튼다
  var scr = at(div('fh-l fh-scr'), g0[0], g0[1], DEPTH.phone); scr._s = K;
  scr.innerHTML = '<div class="fh-ui"><img class="fh-ui-a" src="' + DIR + 'ui-scan.webp" alt="">' +
    '<img class="fh-ui-b" src="' + DIR + 'ui-ok.webp" alt=""><div class="fh-box"><div class="fh-face">' +
    '<img src="' + DIR + 'face-open.webp" alt=""><img class="fh-blink" src="' + DIR + 'face-blink.webp" alt=""></div>' +
    '<div class="fh-tint"></div><div class="fh-scan"></div></div>' +
    '<div class="fh-okglow"></div><div class="fh-glare"></div></div>';
  var ui = scr.firstChild, uiOk = scr.querySelector('.fh-ui-b'), scan = scr.querySelector('.fh-scan'),
    glow = scr.querySelector('.fh-okglow'), glare = scr.querySelector('.fh-glare'),
    face = scr.querySelector('.fh-face'), blink = scr.querySelector('.fh-blink'), tint = scr.querySelector('.fh-tint');
  var BLINK = [.55, 3.15, 4.35];   // 눈 깜빡이는 시각(초) — 한 번에 0.2초쯤
  var SCREEN = [[337, 95], [603, 79], [609, 643], [354, 649]];   // 원본 그림의 화면 네 모서리(왼쪽 위부터 시계 방향)
  ui.style.transform = quad(390, 858, SCREEN);
  // 오브젝트 영상
  var vid = document.createElement('video');
  vid.className = 'fh-vid'; vid.muted = true; vid.playsInline = true; vid.preload = 'auto';
  vid.setAttribute('muted', ''); vid.setAttribute('playsinline', '');
  // WebM(VP9) 을 먼저 — H.264 를 못 트는 브라우저도 있다. Safari 는 MP4 로
  [['objects.webm', 'video/webm'], ['objects.mp4', 'video/mp4']].forEach(function (f) {
    var so = document.createElement('source'); so.src = DIR + f[0]; so.type = f[1]; vid.appendChild(so);
  });
  var vl = at(div('fh-l fh-vbox'), SX[2] - 500, 0, 1, 2); vl.appendChild(vid);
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
        (n._r ? ' rotate(' + n._r.toFixed(3) + 'deg)' : '');
      var far = Math.abs(c[0] - SX[n._k]), base = n._o || 1;
      n.style.opacity = far > 600 ? (base * (1 - ease((far - 600) / 450))).toFixed(3) : '';
    });
    rig.style.transform = 'rotate(' + c[3].toFixed(3) + 'deg)';
    // 휩 팬 동안 가로로 번진다 — 카메라가 빠를수록 세게
    var v = Math.abs(c[4] || 0);
    rig.style.filter = v > 600 ? 'blur(' + (Math.min(14, (v - 600) / 300) * U).toFixed(2) + 'px)' : '';
  }
  function camAt(t) {
    for (var i = 0; i < CAM.length - 1; i++) if (t < CAM[i + 1][0]) break;
    var a = CAM[i], b = CAM[Math.min(i + 1, CAM.length - 1)], k = b[0] > a[0] ? (t - a[0]) / (b[0] - a[0]) : 0;
    k = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;   // 짐벌처럼 천천히 출발해 천천히 멈춘다
    var r = [];
    for (var j = 1; j < 5; j++) r.push(a[j] + (b[j] - a[j]) * k);
    var dk = b[0] > a[0] ? (1 / (b[0] - a[0])) : 0, kk = b[0] > a[0] ? (t - a[0]) * dk : 0;
    r.push((b[1] - a[1]) * dk * (kk < .5 ? 12 * kk * kk : 12 * (1 - kk) * (1 - kk)));   // 가로 속도(u/초)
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
    // 스캔선: 얼굴 칸을 위에서 아래로, 다시 위로
    var sOn = t >= SCAN0 && t < SCAN1, sp = (t - SCAN0) / (SCAN1 - SCAN0);
    scan.style.opacity = sOn ? Math.min(1, Math.min(sp, 1 - sp) * 8).toFixed(3) : 0;
    scan.style.top = ((sp < .5 ? sp * 2 : 2 - sp * 2) * 100).toFixed(2) + '%';
    // 인증: 실제 앱의 성공 화면으로 넘어가고, 초록 칸에서 빛이 한 번 번진다
    var ok = t >= OK0 && t < OK1, out = ok ? ease((OK1 - t) / .35) : 0, inn = ok ? ease((t - OK0) / .16) : 0;
    uiOk.style.opacity = (inn * out).toFixed(3);
    tint.style.opacity = (inn * out).toFixed(3);
    var gk = ok ? (t - OK0) / .9 : 1;
    glow.style.opacity = (gk < 1 ? (1 - gk) * inn : 0).toFixed(3);
    glow.style.transform = 'scale(' + (1 + Math.min(1, gk) * .12).toFixed(3) + ')';
    // 유리 위를 지나가는 빛 — 처음 열 때 옅게, 인증 순간 또렷하게
    var s1 = (t - .1) / 1.0, s2 = (t - OK0 + .05) / 1.1, two = s2 >= 0 && s2 <= 1, sw = two ? s2 : s1;
    glare.style.opacity = (sw >= 0 && sw <= 1 ? (two ? .55 : .3) * Math.sin(sw * Math.PI) : 0).toFixed(3);
    glare.style.transform = 'translateX(' + (-120 + sw * 240).toFixed(1) + '%)';
    // 손에 들고 있는 휴대폰 — 아주 조금씩 흔들린다(한 바퀴에 맞물리는 주기)
    var hw = Math.PI * 2 / LOOP;
    hand._bx = scr._bx = 3 * Math.sin(t * hw * 3);
    hand._by = scr._by = 5 * Math.sin(t * hw * 2 + .6);
    // 화면 속 얼굴 — 실제 카메라에 비친 것처럼: 휴대폰이 흔들리면 얼굴은 반대로 밀리고, 손의 잔떨림이 더해진다
    var jx = -hand._bx * 1.6 + 1.3 * Math.sin(t * hw * 23) + .8 * Math.sin(t * hw * 37 + 2),
      jy = -hand._by * 1.2 + 1.1 * Math.sin(t * hw * 29 + 1) + .7 * Math.sin(t * hw * 41),
      jr = .6 * Math.sin(t * hw * 5 + .3), jz = 1 + .012 * Math.sin(t * hw * 4);
    face.style.transform = 'translate(' + jx.toFixed(2) + 'px,' + jy.toFixed(2) + 'px) rotate(' + jr.toFixed(3) + 'deg) scale(' + jz.toFixed(4) + ')';
    // 눈 깜빡임 — 빠르게 감고 조금 천천히 뜬다
    var bo = 0;
    BLINK.forEach(function (b0) { var d = t - b0; if (d >= 0 && d < .22) bo = Math.max(bo, d < .06 ? d / .06 : d < .1 ? 1 : 1 - (d - .1) / .12); });
    blink.style.opacity = bo.toFixed(3);
    bokeh.forEach(function (n) {
      n.style.marginTop = 'calc(var(--u)*' + (10 * Math.sin(t / LOOP * Math.PI * 2 + n._ph)).toFixed(2) + ')';
    });
    // 영상: 휩 팬이 시작되면 처음부터 재생, 멈춘 화면(?t=)이면 그 자리로 감는다
    var vt = t - V0;
    if (vt >= -.1 && vt < VL) {
      if (frozen) { if (Math.abs(vid.currentTime - Math.max(0, vt)) > .02) vid.currentTime = Math.max(0, vt); }
      else if (vid.paused) { vid.currentTime = Math.max(0, vt); vid.play().catch(function () {}); }
    } else if (!vid.paused) vid.pause();
    camera(camAt(t));
    // 초점: 화면으로 밀고 들어가면 손 쪽 가장자리가 흐려진다 — 손은 한 장이라 앞 빛망울을 더 흐려 깊이를 낸다
    var bf = 6 * ease((t - .9) / .6) * (1 - ease((t - 2.8) / .6));
    bokeh.forEach(function (n) { if (n._d > 1) blur(n, 6 + bf * 2); });
  }

  stage.classList.add('fh-on');
  stage.fhFrame = function (t) { frozen = true; frame(t); };   // 검수 · 녹화용: 원하는 시각을 그대로 그린다
  fit(); window.addEventListener('resize', function () { fit(); frame(last); });
  var q = /[?&]t=([\d.]+)/.exec(location.search);
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (q || still) { frozen = true; frame(q ? parseFloat(q[1]) : 2.9); return; }
  var t0 = null;
  function loop(ts) {
    if (t0 === null) t0 = ts;
    frame((ts - t0) / 1000);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
