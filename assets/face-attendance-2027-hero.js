/* 히어로 얼굴 인증 장면
   ─────────────────────────────────────────────────────────
   근로자가 큰 휴대폰 앞에 서서 화면을 올려다보면 스캔선이 얼굴을 훑고, 인증되면 테가 초록으로
   바뀌며 체크 배지 · 「07:00 출근」 이 뜬다. 근로자는 끄덕이고 손을 흔든 뒤 돌아보며 웃는다.
   자세 그림(한 시트에서 만든 같은 인물)을 시간에 맞춰 갈아 끼운다 — 퇴직공제 히어로와 같은 방식.
   모든 모습은 시각 t 하나로 정해진다(frame(t)). ?t=초 를 붙이면 그 순간에 멈춘다.
   움직임 줄이기면 인증된 한 순간에 멈춘다. 스크립트가 없으면 HTML 의 정지 그림이 선다.
   자리 단위는 u — 무대 폭의 1/1000. 무대는 1000 × 800 u. */
(function () {
  'use strict';
  var stage = document.querySelector('.hero .fh-stage');
  if (!stage) return;
  var DIR = 'images/face-attendance/hero/';

  // 휴대폰 그림(850×1222 px) 안의 화면 네 모서리 — Blender 렌더에서 잰 값(왼쪽 위부터 시계 방향)
  var PH = { x: 400, y: -24, w: 560, px: 850 };
  var SCR = [[280.5, 46.3], [665.8, 76.4], [655.2, 1056.4], [291.3, 971.4]];
  // 근로자 그림(200×330 px, 발 중심 85 · 322) — 발이 무대 (MX, MY) 에 서게
  var MK = 1.71, MX = 395, MY = 740;

  // 한 바퀴(초) — 돌아보며 웃음 → 휴대폰 바라봄 → 올려다봄(스캔) → 인증 · 끄덕 → 손 흔들기 → 바라봄
  var LOOP = 8;
  var POSE = [[0, 'turn'], [1.1, 'look'], [1.5, 'up'], [3.5, 'nod'], [4.0, 'wave1'], [4.3, 'wave2'], [4.6, 'wave3'],
    [4.9, 'wave2'], [5.2, 'wave1'], [5.5, 'wave2'], [5.8, 'wave3'], [6.1, 'look'], [7.1, 'turn']];
  var XF = .16;   // 자세 사이를 겹쳐 바꾸는 시간(초) — 그림이 뚝 바뀌지 않게
  var SCAN0 = 1.8, SCAN1 = 3.3, OK0 = 3.4, OK1 = 7.6;

  // 카메라 — 광고 촬영처럼 짐벌로 움직인다. [시각, 화면 가운데에 올 무대 자리 x, y, 배율]
  // 넓게 열고 천천히 흐르다 → 스캔 동안 화면으로 밀고 들어가 → 인증 순간 살짝 더 당기고 →
  // 손 흔드는 근로자 쪽으로 빠르게 돌아 나와 → 다시 넓게. 마지막 값이 처음 값과 같아 이음매가 없다.
  var CAM = [[0, 520, 420, 1], [1.4, 548, 410, 1.05], [3.0, 700, 300, 1.5], [3.55, 704, 292, 1.58],
    [4.7, 548, 430, 1.16], [6.2, 512, 440, 1.1], [8, 520, 420, 1]];
  // 층마다 깊이 — 앞에 있는 근로자가 더 많이 움직여 입체감(시차)이 난다
  var DEPTH = { man: 1.14, phone: 1 };

  function div(c) { var d = document.createElement('div'); d.className = c; return d; }
  function el(c, html) { var d = div(c); d.innerHTML = html; return d; }
  var layers = [];
  function at(n, x, y, depth) { n._x = x; n._y = y; n._d = depth; layers.push(n); }

  var shadow = div('fh-l fh-shadow'); at(shadow, MX - 115, MY - 23, DEPTH.man);
  var pshadow = div('fh-l fh-pshadow'); at(pshadow, 600, 650, DEPTH.phone);   // 휴대폰 밑동 그림자 — 그림에 굽지 않고 따로 깐다
  var phone = document.createElement('img'); phone.className = 'fh-l fh-phone'; phone.src = DIR + 'phone.webp'; phone.alt = '';
  at(phone, PH.x, PH.y, DEPTH.phone);

  // 화면 판
  var scr = div('fh-l fh-scr');
  scr.innerHTML = '<img class="fh-body" src="' + DIR + 'face.webp" alt="">' +
    '<div class="fh-cam"><img src="' + DIR + 'face.webp" alt=""><div class="fh-scan"></div></div>' +
    '<i class="fh-br tl"></i><i class="fh-br tr"></i><i class="fh-br bl"></i><i class="fh-br br"></i>' +
    '<div class="fh-notch"></div><div class="fh-pill">07:00 출근</div>' +
    '<div class="fh-badge"><svg viewBox="0 0 84 84"><path d="M24 43l12 12 25-27" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg></div>';
  at(scr, PH.x, PH.y, DEPTH.phone);
  var scan = scr.querySelector('.fh-scan'), pill = scr.querySelector('.fh-pill'), badge = scr.querySelector('.fh-badge');

  var man = div('fh-l fh-man'), body = div('fh-mb'), imgs = {};
  man.appendChild(body);
  POSE.forEach(function (p) {
    if (imgs[p[1]]) return;
    var im = document.createElement('img'); im.src = DIR + 'man-' + p[1] + '.webp'; im.alt = '';
    imgs[p[1]] = im; body.appendChild(im);
  });
  at(man, MX - 85 * MK, MY - 322 * MK, DEPTH.man);

  [pshadow, shadow, phone, scr, man].forEach(function (n) { stage.appendChild(n); });

  // 375×812 판을 화면 네 모서리로 옮기는 matrix3d (무대 폭 px 기준)
  var U = 1, QUAD = '';
  function fit() {
    var W = stage.clientWidth, k = W / 1000 * PH.w / PH.px; U = W / 1000;
    var q = SCR.map(function (p) { return [p[0] * k, p[1] * k]; });   // 휴대폰 그림 왼쪽 위 기준
    QUAD = quad(375, 812, q);
  }
  // 카메라: 무대 자리 (cx, cy) 를 가운데에 두고 z 배 — 깊이 d 인 층은 가운데에서 d 배 더 밀린다
  function camera(c) {
    var z = c[2];
    layers.forEach(function (n) {
      var d = n._d, cx = 500 + (c[0] - 500) * d, cy = 400 + (c[1] - 400) * d;
      var x = (500 + (n._x - cx) * z) * U, y = (400 + (n._y - cy) * z) * U;
      var tr = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px) scale(' + z.toFixed(4) + ')';
      n.style.transform = n === scr ? tr + ' ' + QUAD : tr;
    });
  }
  function camAt(t) {
    for (var i = 0; i < CAM.length - 1; i++) if (t < CAM[i + 1][0]) break;
    var a = CAM[i], b = CAM[Math.min(i + 1, CAM.length - 1)], k = b[0] > a[0] ? (t - a[0]) / (b[0] - a[0]) : 0;
    k = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;   // 짐벌처럼 천천히 출발해 천천히 멈춘다
    return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, a[3] + (b[3] - a[3]) * k];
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
  var cur = null, last = 0;
  function frame(t) {
    last = t;
    t = ((t % LOOP) + LOOP) % LOOP;
    // 지금 자세와 다음 자세 — 바뀌기 XF 초 전부터 다음 자세를 위에 겹쳐 서서히 드러낸다
    var i = 0;
    for (var j = 0; j < POSE.length; j++) if (t >= POSE[j][0]) i = j;
    var nx = (i + 1) % POSE.length, tn = i + 1 < POSE.length ? POSE[i + 1][0] : LOOP;
    var a = POSE[i][1], b = POSE[nx][1], k = ease((t - (tn - XF)) / XF);
    for (var n in imgs) {
      var o = n === a ? 1 : 0, z = 1;
      if (n === b && b !== a) { o = k; z = 2; }
      imgs[n].style.opacity = o; imgs[n].style.zIndex = z;
    }
    // 숨쉬기 · 무게 옮기기 — 그림이 바뀌지 않는 동안에도 몸이 살아 있게(발끝을 축으로)
    body.style.transform = 'rotate(' + (.6 * Math.sin(t / LOOP * Math.PI * 4)).toFixed(3) + 'deg) scaleY(' +
      (1 + .008 * Math.sin(t / LOOP * Math.PI * 6)).toFixed(4) + ')';
    // 스캔선: 위아래로 한 번 오간다
    var sOn = t >= SCAN0 && t < SCAN1, sp = (t - SCAN0) / (SCAN1 - SCAN0);
    scan.style.opacity = sOn ? 1 : 0;
    scan.style.top = (sOn ? (sp < .5 ? sp * 2 : 2 - sp * 2) * 100 : 0) + '%';
    var ok = t >= OK0 && t < OK1;
    scr.classList.toggle('fh-ok', ok);
    var pop = ok ? ease((t - OK0) / .25) * (1 + .15 * Math.sin(Math.min(1, (t - OK0) / .45) * Math.PI)) : 0;
    var out = t >= OK1 - .3 && ok ? ease((OK1 - t) / .3) : 1;
    badge.style.transform = 'scale(' + (pop * out).toFixed(3) + ')';
    pill.style.opacity = ok ? (ease((t - OK0 - .15) / .3) * out).toFixed(3) : 0;
    camera(camAt(t));
    // 초점 이동: 화면으로 밀고 들어갈 때는 앞의 근로자가 흐려지고, 손 흔들 때는 뒤의 휴대폰이 살짝 흐려진다
    var bm = 3.2 * ease((t - 2.1) / .7) * (1 - ease((t - 3.7) / .5));
    var bp = 1.4 * ease((t - 4.4) / .5) * (1 - ease((t - 6.2) / .8));
    man.style.filter = bm > .05 ? 'blur(' + (bm * U).toFixed(2) + 'px)' : '';
    shadow.style.filter = man.style.filter;
    var fp = bp > .05 ? 'blur(' + (bp * U).toFixed(2) + 'px)' : '';
    phone.style.filter = fp; scr.style.filter = fp;
  }

  stage.classList.add('fh-on');
  stage.fhFrame = frame;   // 검수 · 녹화용: 원하는 시각을 그대로 그린다
  fit(); window.addEventListener('resize', function () { fit(); frame(last); });
  var q = /[?&]t=([\d.]+)/.exec(location.search);
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (q || still) { frame(q ? parseFloat(q[1]) : 4.4); return; }
  var t0 = null;
  function loop(ts) {
    if (t0 === null) t0 = ts;
    frame((ts - t0) / 1000);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
