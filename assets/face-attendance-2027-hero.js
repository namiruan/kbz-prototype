/* 히어로 얼굴 인증 장면 — 광고 촬영처럼 움직이는 카메라
   ─────────────────────────────────────────────────────────
   근로자와 큰 휴대폰은 한 장의 3D 그림(레퍼런스 1118:5222)을 두 층으로 나눈 것이다. 인물은 움직이지 않고,
   카메라가 움직인다: 넓게 열고 → 스캔 동안 화면 속 얼굴로 밀고 들어가 → 인증(초록 꺾쇠 · 체크 · 07:00 출근) →
   손 든 근로자 쪽으로 빠져나와 → 다시 넓게. 앞의 근로자가 뒤의 휴대폰보다 더 움직여(시차) 입체감이 나고,
   초점이 화면과 근로자 사이를 오간다. 인증 순간 유리 위로 빛이 한 번 지나간다.
   모든 모습은 시각 t 하나로 정해진다(frame(t)). ?t=초 를 붙이면 그 순간에 멈춘다.
   움직임 줄이기면 인증된 한 순간에 멈춘다. 스크립트가 없으면 HTML 의 정지 그림이 선다.
   자리 단위는 u — 무대 폭의 1/1000. 무대는 1000 × 800 u. 원본 그림 1px = .88u */
(function () {
  'use strict';
  var stage = document.querySelector('.hero .fh-stage');
  if (!stage) return;
  var DIR = 'images/face-attendance/hero/';
  var K = .88, OX = 68, OY = -46;                       // 원본 그림(1024px) → 무대
  function P(x, y) { return [OX + x * K, OY + y * K]; }
  var LOOP = 9;
  var SCAN0 = 2.3, SCAN1 = 3.9, OK0 = 4.0, OK1 = 8.2;
  // 카메라 [시각, 화면 가운데에 올 무대 자리 x, y, 배율, 기울기(도)] — 마지막 값이 처음 값과 같아 이음매가 없다
  var CAM = [[0, 520, 400, 1, -.4], [2.0, 556, 372, 1.1, .2], [3.5, 596, 262, 1.62, .6], [4.3, 600, 256, 1.7, .5],
    [5.8, 455, 440, 1.24, -.5], [7.5, 500, 410, 1.05, -.2], [9, 520, 400, 1, -.4]];
  // 층마다 깊이 — 가까운 것일수록 카메라를 따라 더 크게 움직인다
  var DEPTH = { back: .78, glow: .85, phone: 1, man: 1.13, front: 1.42 };

  function div(c) { var d = document.createElement('div'); d.className = c; return d; }
  function img(c, src) { var i = document.createElement('img'); i.className = c; i.src = DIR + src; i.alt = ''; return i; }
  var rig = div('fh-rig'), layers = [];
  function at(n, x, y, d) { n._x = x; n._y = y; n._d = d; layers.push(n); rig.appendChild(n); return n; }

  at(div('fh-l fh-glow'), 300, 40, DEPTH.glow);
  var bokeh = [];
  [[150, 150, 26, 'back'], [860, 120, 18, 'back'], [930, 520, 30, 'back'], [210, 560, 16, 'back'], [760, 40, 12, 'back'],
   [80, 330, 46, 'front'], [960, 300, 60, 'front'], [880, 760, 40, 'front']].forEach(function (b, i) {
    var n = at(div('fh-l fh-bokeh fh-' + b[3]), b[0], b[1], DEPTH[b[3]]);
    n.style.width = n.style.height = 'calc(var(--u)*' + b[2] + ')'; n._ph = i * 1.7; bokeh.push(n);
  });
  // 바닥 그림자 — 휴대폰 밑동, 근로자 발
  at(div('fh-l fh-pshadow'), 440, 660, DEPTH.phone);
  at(div('fh-l fh-shadow'), 285, 772, DEPTH.man);
  var p0 = P(439, 39);
  var phone = at(img('fh-l fh-phone', 'v2-phone.webp'), p0[0], p0[1], DEPTH.phone);
  var sweep = at(div('fh-l fh-sweep'), p0[0], p0[1], DEPTH.phone);
  // 화면 속 얼굴 칸 위의 연출 — 300×300 판을 꺾쇠 네 모서리에 맞춰 비튼다
  var scr = at(div('fh-l fh-scr'), 0, 0, DEPTH.phone);
  scr.innerHTML = '<div class="fh-scan"></div><div class="fh-okglow"></div>' +
    '<svg class="fh-gbr" viewBox="0 0 300 300" fill="none" stroke="#22B36B" stroke-width="7" stroke-linecap="round">' +
    '<path d="M4 52V24Q4 4 24 4H52"/><path d="M248 4H276Q296 4 296 24V52"/><path d="M296 248V276Q296 296 276 296H248"/><path d="M52 296H24Q4 296 4 276V248"/></svg>' +
    '<div class="fh-badge"><svg viewBox="0 0 84 84"><path d="M24 43l12 12 25-27" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg></div>' +
    '<div class="fh-pill">07:00 출근</div>';
  var scan = scr.querySelector('.fh-scan'), gbr = scr.querySelector('.fh-gbr'), glow = scr.querySelector('.fh-okglow'),
    badge = scr.querySelector('.fh-badge'), pill = scr.querySelector('.fh-pill');
  var m0 = P(252, 379);
  var man = at(img('fh-l fh-man', 'v2-worker.webp'), m0[0], m0[1], DEPTH.man);
  stage.appendChild(rig);

  var FACE = [P(481, 201), P(709, 227), P(710, 476), P(483, 448)];   // 꺾쇠 바깥 모서리(왼쪽 위부터 시계 방향)
  var U = 1, QUAD = '';
  function fit() {
    U = stage.clientWidth / 1000;
    QUAD = quad(300, 300, FACE.map(function (p) { return [p[0] * U, p[1] * U]; }));
  }
  // 카메라: 무대 자리 (cx, cy) 를 가운데에 두고 z 배 — 깊이 d 인 층은 움직임 · 확대가 d 배
  function camera(c) {
    var z = c[2];
    layers.forEach(function (n) {
      var d = n._d, cx = 500 + (c[0] - 500) * d, cy = 400 + (c[1] - 400) * d, zz = 1 + (z - 1) * d;
      var x = (500 + (n._x - cx) * zz) * U, y = (400 + (n._y - cy) * zz) * U;
      var tr = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px) scale(' + zz.toFixed(4) + ')';
      n.style.transform = n === scr ? tr + ' ' + QUAD : tr;
    });
    rig.style.transform = 'rotate(' + c[3].toFixed(3) + 'deg)';
  }
  function camAt(t) {
    for (var i = 0; i < CAM.length - 1; i++) if (t < CAM[i + 1][0]) break;
    var a = CAM[i], b = CAM[Math.min(i + 1, CAM.length - 1)], k = b[0] > a[0] ? (t - a[0]) / (b[0] - a[0]) : 0;
    k = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;   // 짐벌처럼 천천히 출발해 천천히 멈춘다
    var r = [];
    for (var j = 1; j < 5; j++) r.push(a[j] + (b[j] - a[j]) * k);
    // 손에 든 카메라의 아주 작은 흔들림(한 바퀴에 맞물리는 주기)
    var w = Math.PI * 2 / LOOP;
    r[0] += 1.6 * Math.sin(t * w * 2); r[1] += 1.2 * Math.sin(t * w * 3 + 1);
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
  var last = 0;
  function frame(t) {
    last = t;
    t = ((t % LOOP) + LOOP) % LOOP;
    // 스캔선: 위에서 아래로, 다시 위로
    var sOn = t >= SCAN0 && t < SCAN1, sp = (t - SCAN0) / (SCAN1 - SCAN0);
    scan.style.opacity = sOn ? Math.min(1, Math.min(sp, 1 - sp) * 8).toFixed(3) : 0;
    scan.style.transform = 'translateY(' + ((sp < .5 ? sp * 2 : 2 - sp * 2) * 300).toFixed(1) + 'px)';
    // 인증: 초록 꺾쇠 · 번지는 빛 · 체크 배지 · 07:00 출근
    var ok = t >= OK0 && t < OK1, out = ok ? ease((OK1 - t) / .35) : 0, inn = ok ? ease((t - OK0) / .22) : 0;
    gbr.style.opacity = (inn * out).toFixed(3);
    glow.style.opacity = (ok ? Math.max(0, 1 - (t - OK0) / .9) * inn : 0).toFixed(3);
    glow.style.transform = 'scale(' + (1 + (ok ? (t - OK0) * .25 : 0)).toFixed(3) + ')';
    var pk = (t - OK0 - .08) / .45;
    var pop = ok ? ease((t - OK0 - .08) / .22) * (1 + .18 * Math.sin(Math.max(0, Math.min(1, pk)) * Math.PI)) : 0;
    badge.style.transform = 'scale(' + Math.max(0, pop * out).toFixed(3) + ')';
    var pin = ok ? ease((t - OK0 - .3) / .35) * out : 0;
    pill.style.opacity = pin.toFixed(3);
    pill.style.transform = 'translate(-50%,' + ((1 - pin) * 14).toFixed(1) + 'px)';
    // 유리 위를 지나가는 빛 — 처음 열 때 옅게, 인증 순간 또렷하게
    var s1 = (t - .6) / 1.6, s2 = (t - OK0 + .05) / 1.1, two = s2 >= 0 && s2 <= 1, sw = two ? s2 : s1;
    sweep.style.opacity = (sw >= 0 && sw <= 1 ? (two ? .9 : .45) * Math.sin(sw * Math.PI) : 0).toFixed(3);
    sweep.style.backgroundPosition = (-60 + sw * 220).toFixed(1) + '% 0';
    bokeh.forEach(function (n) {
      n.style.marginTop = 'calc(var(--u)*' + (10 * Math.sin(t / LOOP * Math.PI * 2 + n._ph)).toFixed(2) + ')';
    });
    camera(camAt(t));
    // 초점: 화면으로 밀고 들어가면 앞의 근로자가 흐려지고, 빠져나와 근로자를 잡으면 뒤의 휴대폰이 살짝 흐려진다
    var bm = 5 * ease((t - 2.2) / .9) * (1 - ease((t - 4.5) / .9));
    var bp = 1.6 * ease((t - 5.0) / .7) * (1 - ease((t - 7.2) / .9));
    blur(man, bm); blur(phone, bp); blur(scr, bp); blur(sweep, bp);
  }

  stage.classList.add('fh-on');
  stage.fhFrame = frame;   // 검수 · 녹화용: 원하는 시각을 그대로 그린다
  fit(); window.addEventListener('resize', function () { fit(); frame(last); });
  var q = /[?&]t=([\d.]+)/.exec(location.search);
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (q || still) { frame(q ? parseFloat(q[1]) : 4.7); return; }
  var t0 = null;
  function loop(ts) {
    if (t0 === null) t0 = ts;
    frame((ts - t0) / 1000);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
