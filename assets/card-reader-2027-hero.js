/* 히어로 돋보기 점검 장면
   ─────────────────────────────────────────────────────────
   현장 세 곳(P0 앞 왼쪽 · P1 뒤 가운데 · P2 앞 오른쪽)이 제자리에서 저마다
   움직인다 — 작업자가 오가고, 단말기 있는 현장은 작업자가 카드를 대 화면에
   체크가 켜졌다 꺼진다. 확대 창이 지도 위 현장을 하나씩 옮겨 다니며 살펴보고(MOVE · SCAN)
   판정한다(JUDGE): 단말기 없는 현장은 「!」 오류 배지, 있는 현장은 체크 배지.
   세 곳을 다 보면 배지가 걷히고 현장이 새 현장으로 바뀐다(SWAP). 세 바퀴가
   한 고리이고, 마지막 바퀴 뒤에 첫 바퀴 현장으로 바뀌므로 이음매 없이 돈다.
   모든 모습은 시각 t 하나로 정해진다(frame(t)). ?t=초 를 붙이면 그 순간에 멈춘다.
   움직임 줄이기면 판정 한 순간에 멈춘다. 스크립트가 없으면 HTML 의 정지 그림이 선다.
   자리 단위는 u — 무대 폭의 1/1000 (= .1cqw). 타일 그림 안 좌표는 그림 px 이고
   타일은 K 배로 줄여 놓는다. */
(function () {
  'use strict';
  var hero = document.querySelector('.hero');
  var stage = hero && hero.querySelector('.hx-stage');
  if (!stage) return;

  var DIR = 'images/card-reader/hero/';
  var MOVE = 1.1, SCAN = .6, JUDGE = 1.1, INSPECT = MOVE + SCAN + JUDGE, SWAP = 1.2;
  var ROUND = INSPECT * 3 + SWAP, LOOP = ROUND * 3;
  var K = .9;                    // 타일 그림 px → u
  // 지도: 현장은 등각 격자(한 칸 GRID u)의 블록 위에 선다. 블록 (u,v) → 화면 = O + u·e1 + v·e2
  var GRID = 285, O = [241, 520], E1 = [.866, .5], E2 = [.866, -.5];
  var CELLS = [[0, 0], [0, 1], [1, 1]];          // 앞 왼쪽 · 뒤 가운데 · 앞 오른쪽
  var PLATE = [212, 218];                        // 타일 그림에서 받침 가운데(그림 px)
  function iso(u, v) { return [O[0] + (u * E1[0] + v * E2[0]) * GRID, O[1] + (u * E1[1] + v * E2[1]) * GRID]; }
  var POS = CELLS.map(function (c) { var q = iso(c[0], c[1]); return [q[0] - PLATE[0] * K, q[1] - PLATE[1] * K]; });
  var LOUPE = 78;      // 확대 창 반지름(u)

  // 타일마다: 그림 크기, 단말기 자리(벽 가운데, 그림 px)와 벽 방향, 작업자 길(A 앞 → B 뒤)
  var TILES = {
    1: { w: 426, h: 343, cy: 218, term: [212, 155, 1], path: [[178, 292], [318, 214]] },
    2: { w: 425, h: 343, cy: 218, term: [214, 196, 1], path: [[196, 322], [300, 262]] },
    3: { w: 426, h: 341, cy: 217, term: [118, 157, 0], path: [[192, 300], [330, 222]] },
    4: { w: 427, h: 282, cy: 154, term: [192, 98, 1],  path: [[172, 228], [300, 158]] },
    5: { w: 427, h: 272, cy: 144, term: [226, 110, 1], path: [[166, 236], [250, 190]] },
    6: { w: 428, h: 279, cy: 151, term: [222, 95, 1],  path: [[168, 222], [256, 176]] }
  };
  // 바퀴마다 세 자리의 현장과 단말기 유무
  var ROUNDS = [
    { tiles: [1, 2, 3], ok: [false, true, false] },
    { tiles: [4, 5, 6], ok: [true, false, false] },
    { tiles: [3, 1, 2], ok: [false, false, true] }
  ];

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var q = /[?&]t=([\d.]+)/.exec(location.search);

  function oy(T) { return (PLATE[1] - T.cy) * K; }   // 받침 높이가 다른 타일도 같은 블록에 앉힌다
  function cq(u) { return (u * .1).toFixed(3) + 'cqw'; }
  function img(src, w, h, cls) {
    var e = document.createElement('img');
    e.src = DIR + src; e.alt = ''; e.width = w; e.height = h; e.decoding = 'async';
    if (cls) e.className = cls;
    return e;
  }
  function div(cls) { var e = document.createElement('div'); e.className = cls; return e; }
  function place(e, x, y, w) { e.style.left = cq(x); e.style.top = cq(y); if (w) e.style.width = cq(w); }

  // ── 무대 짓기 ─────────────────────────────────────────
  stage.textContent = '';
  var scene = div('hx-scene'), zoom = div('hx-zoom'), zscene = div('hx-scene'), marks = div('hx-marks');
  var lens = div('hx-loupe');
  zoom.appendChild(zscene);
  scene.appendChild(ground()); zscene.appendChild(ground());
  stage.appendChild(scene); stage.appendChild(zoom); stage.appendChild(lens); stage.appendChild(marks);

  // 지도 바닥 — 흰 길 사이로 블록이 놓이고, 빈 블록에는 낮은 건물이 흐리게 선다
  function ground() {
    var NS = 'http://www.w3.org/2000/svg', h = '', u, v;
    function pt(a, b) { var q = iso(a, b); return q[0].toFixed(1) + ',' + q[1].toFixed(1); }
    function quad(u0, v0, u1, v1) { return pt(u0, v0) + ' ' + pt(u1, v0) + ' ' + pt(u1, v1) + ' ' + pt(u0, v1); }
    var R0 = -3, R1 = 4, half = 118 / GRID;
    h += '<polygon class="g-road" points="' + quad(R0 - .5, R0 - .5, R1 + .5, R1 + .5) + '"/>';
    for (u = R0; u <= R1; u++) {
      h += '<line class="g-lane" x1="' + pt(u + .5, R0 - .5).split(',')[0] + '" y1="' + pt(u + .5, R0 - .5).split(',')[1] +
           '" x2="' + pt(u + .5, R1 + .5).split(',')[0] + '" y2="' + pt(u + .5, R1 + .5).split(',')[1] + '"/>';
      h += '<line class="g-lane" x1="' + pt(R0 - .5, u + .5).split(',')[0] + '" y1="' + pt(R0 - .5, u + .5).split(',')[1] +
           '" x2="' + pt(R1 + .5, u + .5).split(',')[0] + '" y2="' + pt(R1 + .5, u + .5).split(',')[1] + '"/>';
    }
    var BLD = { '1,0': [.55, .5, 26], '-1,1': [.6, .45, 40], '-1,0': [.5, .6, 22], '1,2': [.5, .5, 34], '0,2': [.6, .4, 28],
                '2,1': [.45, .6, 30], '2,2': [.55, .5, 24], '-1,2': [.5, .5, 30], '2,0': [.5, .5, 20], '1,-1': [.5, .55, 26], '0,-1': [.55, .5, 32] };
    for (u = R0; u <= R1; u++) for (v = R0; v <= R1; v++) {
      h += '<polygon class="g-block" points="' + quad(u - half, v - half, u + half, v + half) + '"/>';
      var b = BLD[u + ',' + v];
      if (b) {   // 낮은 상자 건물: 윗면 · 왼쪽 면 · 오른쪽 면
        var a0 = u - b[0] / 2, a1 = u + b[0] / 2, c0 = v - b[1] / 2, c1 = v + b[1] / 2, z = b[2];
        function up(s) { return s.split(' ').map(function (q) { var xy = q.split(','); return xy[0] + ',' + (xy[1] - z).toFixed(1); }).join(' '); }
        h += '<polygon class="g-side-l" points="' + pt(a0, c0) + ' ' + pt(a1, c0) + ' ' + up(pt(a1, c0)) + ' ' + up(pt(a0, c0)) + '"/>';
        h += '<polygon class="g-side-r" points="' + pt(a1, c0) + ' ' + pt(a1, c1) + ' ' + up(pt(a1, c1)) + ' ' + up(pt(a1, c0)) + '"/>';
        h += '<polygon class="g-top" points="' + up(quad(a0, c0, a1, c1)) + '"/>';
      }
    }
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'hx-ground'); svg.setAttribute('viewBox', '0 0 1000 720'); svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = h;
    return svg;
  }

  // 현장 무리 하나 = 타일 + (단말기) + 작업자들. 바닥용 · 확대용 두 벌을 같이 움직인다
  function buildSite(r, p) {
    var R = ROUNDS[r], T = TILES[R.tiles[p]], ok = R.ok[p];
    var g = { r: r, p: p, ok: ok, T: T, els: [], walkers: [], term: null, tapper: null };
    [scene, zscene].forEach(function (layer, li) {
      var box = div('hx-site');
      place(box, POS[p][0], POS[p][1] + oy(T), T.w * K);
      box.appendChild(img('tile-' + R.tiles[p] + '.webp', T.w, T.h, 'tile'));
      var parts = { box: box, walkers: [] };
      var nw = ok ? 1 : 2;
      for (var i = 0; i < nw; i++) {
        var w = div('hx-man');
        w.appendChild(img('man-walk-a.webp', 115, 260, 'f0'));
        w.appendChild(img('man-walk-b.webp', 114, 260, 'f1'));
        w.appendChild(img('man-back.webp', 118, 261, 'f2'));
        box.appendChild(w); parts.walkers.push(w);
      }
      var tx = T.term[0], ty = T.term[1], flip = T.term[2];
      if (!ok) {
        // 단말기가 있어야 할 자리 — 적발되면 빈 단말기 윤곽이 빨갛게 깜빡인다
        var ghost = div('hx-ghost' + (flip ? ' is-flip' : ''));
        ghost.appendChild(img('term.webp', 186, 245));
        place(ghost, (tx - 26) * K, (ty - 34) * K, 52 * K);
        ghost.style.zIndex = String(ty);
        box.appendChild(ghost);
        parts.ghost = ghost;
      }
      if (ok) {
        var term = div('hx-term' + (flip ? ' is-flip' : ''));
        term.appendChild(img('term.webp', 186, 245, 'off'));
        term.appendChild(img('term-ok.webp', 185, 245, 'on'));
        place(term, (tx - 26) * K, (ty - 34) * K, 52 * K);
        term.style.zIndex = String(ty);
        // 카드 대는 작업자: 벽 앞(오른쪽 아래 벽이면 오른쪽 아래, 왼쪽 아래 벽이면 왼쪽 아래)에 선다
        var man = div('hx-man is-tap' + (flip ? '' : ' is-flip'));
        man.appendChild(img('man-card.webp', 140, 258, 'f3'));
        place(man, (flip ? tx + 18 : tx - 58) * K, (ty + 4) * K, 40 * K);
        man.style.zIndex = String(ty + 60);
        box.appendChild(term); box.appendChild(man);
        parts.term = term; parts.tapper = man;
      }
      layer.appendChild(box);
      g.els.push(parts);
    });
    var m = div('hx-mark ' + (ok ? 'is-ok' : 'is-no'));
    place(m, POS[p][0] + T.w * K / 2, POS[p][1] + oy(T) + 22);
    m.appendChild(ok ? img('badge-ok.webp', 231, 247, 'bdg') : img('badge-warn.webp', 248, 265, 'bdg'));
    marks.appendChild(m);
    g.mark = m;
    return g;
  }
  var sites = [];
  for (var r = 0; r < 3; r++) for (var p = 0; p < 3; p++) sites.push(buildSite(r, p));

  // ── 시간 함수 ─────────────────────────────────────────
  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function inout(x) { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function backOut(x) { var c = 1.7; x = clamp(x); return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }
  function mod(a, n) { return ((a % n) + n) % n; }
  function lensAt(p, r) {     // 렌즈가 멈출 곳 = 그 현장 벽 가운데
    var T = TILES[ROUNDS[r].tiles[p]];
    return [POS[p][0] + T.term[0] * K, POS[p][1] + oy(T) + T.term[1] * K + 6];
  }

  function frame(t) {
    t = mod(t, LOOP);
    var r = Math.floor(t / ROUND), tr = t - r * ROUND;
    var k = Math.min(2, Math.floor(tr / INSPECT)), ti = tr - k * INSPECT;
    var inSwap = tr >= INSPECT * 3, ts = tr - INSPECT * 3;   // 바꾸는 중 · 바꾼 뒤 지난 시간

    // 돋보기: 앞 현장에서 이 현장으로 옮겨 와(MOVE) 동그랗게 살피고(SCAN) 머문다
    var from, to, lx, ly, lift = 0, zin = 1;   // zin: 확대 정도 (0 이동 중 → 1 도착)
    if (inSwap) {
      to = lensAt(2, r); lx = to[0]; ly = to[1]; lift = Math.sin(clamp(ts / SWAP) * Math.PI) * 6;
      zin = 1 - Math.sin(clamp(ts / SWAP) * Math.PI) * .6;
    } else {
      to = lensAt(k, r);
      from = k === 0 ? lensAt(2, mod(r - 1, 3)) : lensAt(k - 1, r);
      var m = inout(ti / MOVE);
      lx = from[0] + (to[0] - from[0]) * m;
      ly = from[1] + (to[1] - from[1]) * m;
      zin = ti < MOVE ? 1 - Math.sin(m * Math.PI) : 1;    // 옮기는 동안 확대를 풀었다가 도착하면 다시 당긴다
      if (ti > MOVE && ti < MOVE + SCAN) {
        var a = (ti - MOVE) / SCAN * Math.PI * 2, e = Math.sin((ti - MOVE) / SCAN * Math.PI);
        lx += Math.cos(a) * 3 * e; ly += Math.sin(a) * 2 * e;
      }
    }
    ly -= lift;
    stage.style.setProperty('--lx', lx.toFixed(1));
    stage.style.setProperty('--ly', ly.toFixed(1));
    stage.style.setProperty('--lr', (LOUPE * (.86 + .14 * zin)).toFixed(1));
    stage.style.setProperty('--lz', (1.12 + .53 * zin).toFixed(3));

    for (var i = 0; i < sites.length; i++) {
      var g = sites[i];
      // 이 바퀴 현장은 서 있고, 바꾸는 중에는 내려앉아 사라진다. 다음 바퀴 현장은 위에서 내려온다
      var vis = 0, dy = 0;
      if (g.r === r) {
        vis = 1;
        if (inSwap) { var d = clamp((ts - .3 - g.p * .08) / .4); vis = 1 - d; dy = d * 22; }
      } else if (g.r === mod(r + 1, 3) && inSwap) {
        var u = clamp((ts - .55 - g.p * .08) / .5);
        vis = clamp(u * 2.5); dy = (1 - backOut(u)) * -46;
      }
      var show = vis > .001;
      // 판정 배지 — 이 바퀴에서 돋보기가 지나간 현장에만 붙는다
      var pBadge = 0, pNote = 0, mo = 0;
      g.judging = false;
      if (g.r === r) {
        var since = -1;
        if (!inSwap && g.p === k && ti >= MOVE + SCAN) since = ti - MOVE - SCAN;
        else if (inSwap || g.p < k) since = 9;
        if (since >= 0) {
          pBadge = backOut(since / .45); pNote = clamp((since - .35) / .5); mo = 1;
          if (!inSwap && g.p === k) g.judging = true;
        }
        if (inSwap) mo = 1 - clamp(ts / .3);
      }
      // 현장 안의 움직임 (시각에 따라 저마다)
      var ph = g.p * 1.7 + g.r * .9;
      g.els.forEach(function (parts) {
        parts.box.style.display = show ? '' : 'none';
        if (!show) return;
        parts.box.style.opacity = vis.toFixed(3);
        parts.box.style.transform = 'translateY(' + cq(dy) + ')';
        // 판정이 난 현장은 받침이 빨갛게(적발) · 파랗게(통과) 빛난다
        parts.box.classList.toggle('is-caught', mo > 0 && !g.ok);
        parts.box.classList.toggle('is-pass', mo > 0 && g.ok);
        if (parts.ghost) {
          var blink = g.judging ? (Math.sin(t * Math.PI * 4) > -.2) : true;
          parts.ghost.classList.toggle('is-show', mo > 0 && blink);
        }
        parts.walkers.forEach(function (w, wi) {
          var P = g.T.path, per = 5.2 + wi * 1.3, x = mod(t / per + ph * .23 + wi * .47, 1);
          var fwd = x < .5, f = fwd ? x * 2 : (1 - x) * 2;    // fwd: 뒤(B)로 · 아니면 앞(A)으로
          f = inout(f) * .7 + f * .3;
          var px = P[0][0] + (P[1][0] - P[0][0]) * f, py = P[0][1] + (P[1][1] - P[0][1]) * f;
          if (wi === 1) { px += 34; py += 22; }
          var step = Math.floor(t * 4.5 + wi) % 2;
          w.className = 'hx-man ' + (fwd ? 'is-back' : (step ? 'is-b' : 'is-a'));
          var hop = Math.abs(Math.sin(t * Math.PI * 4.5 + wi)) * 2.2;
          place(w, px * K - 16, py * K - 70 - hop, 32);
          w.style.zIndex = String(Math.round(py));
        });
        if (parts.term) {
          // 카드를 댈 때마다 화면에 체크. 판정 중에는 계속 켠다
          var c = mod(t + ph, 2.4), on = c > 1.2 && c < 1.9;
          parts.term.classList.toggle('is-on', on || g.judging);
          parts.tapper.style.transform = 'translateY(' + cq(c > 1 && c < 1.3 ? -2 : 0) + ')';
        }
      });
      var ms = g.mark.style;
      ms.display = mo > .001 ? '' : 'none';
      ms.opacity = mo.toFixed(3);
      ms.setProperty('--p', pBadge.toFixed(3));
      ms.setProperty('--q', pNote.toFixed(3));
    }
  }

  stage.classList.add('is-live');
  var T0 = MOVE + SCAN + .9;                       // 첫 현장이 막 적발된 순간
  if (q) { frame(T0 + parseFloat(q[1])); return; }
  if (reduce) { frame(T0 + .6); return; }

  var visible = true, running = false, t = T0, last = 0;
  function tick(now) {
    if (!running) return;
    if (last) t += Math.min(.1, (now - last) / 1000);
    last = now;
    frame(t);
    requestAnimationFrame(tick);
  }
  function go() {
    var want = visible && !document.hidden;
    if (want && !running) { running = true; last = 0; requestAnimationFrame(tick); }
    if (!want) running = false;
  }
  frame(t);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; go(); }).observe(stage);
  }
  document.addEventListener('visibilitychange', go);
  go();
})();
