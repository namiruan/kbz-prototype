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

  // 휴대폰 그림(510×733 px) 안의 화면 네 모서리 — Blender 렌더에서 잰 값(왼쪽 위부터 시계 방향)
  var PH = { x: 400, y: 8, w: 560, px: 510 };
  var SCR = [[168.3, 27.8], [399.5, 45.8], [393.1, 633.9], [174.8, 582.8]];
  // 근로자 그림(200×330 px, 발 중심 85 · 322) — 발이 무대 (MX, MY) 에 서게
  var MK = 1.71, MX = 395, MY = 772;

  // 한 바퀴(초) — 돌아보며 웃음 → 휴대폰 바라봄 → 올려다봄(스캔) → 인증 · 끄덕 → 손 흔들기 → 바라봄
  var LOOP = 8;
  var POSE = [[0, 'turn'], [1.1, 'look'], [1.5, 'up'], [3.5, 'nod'], [4.0, 'wave1'], [4.2, 'wave2'], [4.4, 'wave3'],
    [4.6, 'wave4'], [4.8, 'wave1'], [5.0, 'wave2'], [5.2, 'wave3'], [5.4, 'wave4'], [5.6, 'wave1'], [5.8, 'look'], [7.1, 'turn']];
  var SCAN0 = 1.8, SCAN1 = 3.3, OK0 = 3.4, OK1 = 7.6;

  function div(c) { var d = document.createElement('div'); d.className = c; return d; }
  function el(c, html) { var d = div(c); d.innerHTML = html; return d; }
  function at(n, x, y) { n.style.transform = 'translate(calc(var(--u)*' + x + '),calc(var(--u)*' + y + '))'; }

  var shadow = div('fh-l fh-shadow'); at(shadow, MX - 115, MY - 23);
  var pshadow = div('fh-l fh-pshadow'); at(pshadow, 600, 682);   // 휴대폰 밑동 그림자 — 그림에 굽지 않고 따로 깐다
  var phone = document.createElement('img'); phone.className = 'fh-l fh-phone'; phone.src = DIR + 'phone.webp'; phone.alt = '';
  at(phone, PH.x, PH.y);

  // 화면 판
  var scr = div('fh-l fh-scr');
  scr.innerHTML = '<img class="fh-body" src="' + DIR + 'face.webp" alt="">' +
    '<div class="fh-cam"><img src="' + DIR + 'face.webp" alt=""><div class="fh-scan"></div></div>' +
    '<i class="fh-br tl"></i><i class="fh-br tr"></i><i class="fh-br bl"></i><i class="fh-br br"></i>' +
    '<div class="fh-notch"></div><div class="fh-pill">07:00 출근</div>' +
    '<div class="fh-badge"><svg viewBox="0 0 84 84"><path d="M24 43l12 12 25-27" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg></div>';
  var scan = scr.querySelector('.fh-scan'), pill = scr.querySelector('.fh-pill'), badge = scr.querySelector('.fh-badge');

  var man = div('fh-l fh-man'), imgs = {};
  POSE.forEach(function (p) {
    if (imgs[p[1]]) return;
    var im = document.createElement('img'); im.src = DIR + 'man-' + p[1] + '.webp'; im.alt = '';
    imgs[p[1]] = im; man.appendChild(im);
  });
  at(man, MX - 85 * MK, MY - 322 * MK);

  [pshadow, shadow, phone, scr, man].forEach(function (n) { stage.appendChild(n); });

  // 375×812 판을 화면 네 모서리로 옮기는 matrix3d (무대 폭 px 기준)
  function fit() {
    var W = stage.clientWidth, k = W / 1000 * PH.w / PH.px;
    var q = SCR.map(function (p) { return [(PH.x * W / 1000) + p[0] * k, (PH.y * W / 1000) + p[1] * k]; });
    scr.style.transform = quad(375, 812, q);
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
  var cur = null;
  function frame(t) {
    t = ((t % LOOP) + LOOP) % LOOP;
    var name = POSE[0][1];
    for (var i = 0; i < POSE.length; i++) if (t >= POSE[i][0]) name = POSE[i][1];
    if (name !== cur) { if (cur) imgs[cur].classList.remove('on'); imgs[name].classList.add('on'); cur = name; }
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
  }

  stage.classList.add('fh-on');
  fit(); window.addEventListener('resize', fit);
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
