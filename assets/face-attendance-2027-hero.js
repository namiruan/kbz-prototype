/* 히어로 얼굴 인증 장면 — 광고 촬영처럼 움직이는 카메라
   ─────────────────────────────────────────────────────────
   근로자와 큰 휴대폰은 한 장의 3D 그림(레퍼런스 1118:5222)을 두 층으로 나눈 것이다. 인물은 움직이지 않고,
   카메라가 움직인다: 넓게 열고 → 스캔 동안 화면 속 얼굴로 밀고 들어가 → 인증(초록 꺾쇠 · 체크 · 07:00 출근) →
   손 든 근로자 쪽으로 빠져나와 → 휩 팬으로 오브젝트 영상(출퇴근 세 방식 · 17:00 · 공수 · 4대보험 · 계약서 · 급여)으로
   넘어가 → 다시 근로자로. 영상은 docs/visual/blender/anim_obj.py 로 승인된 오브젝트를 공용 조명 그대로 렌더한 것. 앞의 근로자가 뒤의 휴대폰보다 더 움직여(시차) 입체감이 나고,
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
  // 뒤이은 장면은 Blender 로 움직인 3D 오브젝트 영상 한 편(시계 · 세 방식 · 공수 · 4대보험 · 계약서 · 급여봉투).
  // 영상은 같은 바닥 오른쪽(x=2000)에 놓이고, 카메라가 휩 팬으로 넘어가면 재생된다.
  // 카메라에서 먼 장면은 옅어져, 지나간 장면이 왼쪽 글 뒤에 남지 않는다
  var SX = [0, 500, 2000];
  var V0 = 5.2, VL = 12.1;                               // 영상이 시작하는 시각, 길이(초)
  var LOOP = V0 + VL + .7;
  var SCAN0 = 1.0, SCAN1 = 2.0, OK0 = 2.1, OK1 = 4.9;
  // 카메라 [시각, 화면 가운데에 올 무대 자리 x, y, 배율, 기울기(도)] — 마지막 값이 처음 값과 같아 이음매가 없다
  // 템포가 빠른 광고 카메라 — 짧게 열고 바로 화면으로 밀고 들어가, 인증 뒤 근로자로 크게 돌아 나온 뒤 휩 팬
  var CAM = [[0, 470, 430, .96, -1.2], [.9, 560, 350, 1.22, .6], [1.9, 600, 258, 1.78, 1.0], [2.7, 604, 250, 1.84, .7],
    [3.7, 430, 455, 1.32, -1.1], [4.7, 470, 425, 1.18, -.6],
    [5.25, SX[2], 400, 1.35, 0], [V0 + VL, SX[2], 400, 1.35, 0],
    [LOOP, 470, 430, .96, -1.2]];
  // 층마다 깊이 — 가까운 것일수록 카메라를 따라 더 크게 움직인다
  var DEPTH = { back: .78, glow: .85, phone: 1, man: 1.13, front: 1.42 };

  function div(c) { var d = document.createElement('div'); d.className = c; return d; }
  function img(c, src) { var i = document.createElement('img'); i.className = c; i.src = DIR + src; i.alt = ''; return i; }
  var rig = div('fh-rig'), layers = [];
  function at(n, x, y, d, k) { n._x = x; n._y = y; n._d = d; n._k = k || 1; layers.push(n); rig.appendChild(n); return n; }

  at(div('fh-l fh-glow'), 300, 40, DEPTH.glow);
  var bokeh = [];
  [[150, 150, 26, 'back'], [860, 120, 18, 'back'], [930, 520, 30, 'back'], [210, 560, 16, 'back'], [760, 40, 12, 'back'],
   [80, 330, 46, 'front'], [960, 300, 60, 'front'], [880, 760, 40, 'front']].forEach(function (b, i) {
    var n = at(div('fh-l fh-bokeh fh-' + b[3]), b[0], b[1], DEPTH[b[3]]);
    n.style.width = n.style.height = 'calc(var(--u)*' + b[2] + ')'; n._ph = i * 1.7; n._o = b[3] === 'back' ? .55 : .5; bokeh.push(n);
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
      var tr = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px) scale(' + (n._s ? zz * n._s * U : zz).toFixed(5) + ')';
      n.style.transform = n === scr ? tr + ' ' + QUAD : tr;
      if (n !== sweep) {   // 빛 줄기는 frame() 이 따로 켜고 끈다
        var far = Math.abs(c[0] - SX[n._k]), base = n._o || 1;
        n.style.opacity = far > 600 ? (base * (1 - ease((far - 600) / 450))).toFixed(3) : '';
      }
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
    var s1 = (t - .1) / 1.0, s2 = (t - OK0 + .05) / 1.1, two = s2 >= 0 && s2 <= 1, sw = two ? s2 : s1;
    sweep.style.opacity = (sw >= 0 && sw <= 1 ? (two ? .9 : .45) * Math.sin(sw * Math.PI) : 0).toFixed(3);
    sweep.style.backgroundPosition = (-60 + sw * 220).toFixed(1) + '% 0';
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
    // 초점: 화면으로 밀고 들어가면 앞의 근로자가 흐려지고, 빠져나와 근로자를 잡으면 뒤의 휴대폰이 살짝 흐려진다
    var bm = 5 * ease((t - .9) / .6) * (1 - ease((t - 2.6) / .6));
    var bp = 1.6 * ease((t - 3.1) / .5) * (1 - ease((t - 4.7) / .4));
    blur(man, bm); blur(phone, bp); blur(scr, bp); blur(sweep, bp);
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
