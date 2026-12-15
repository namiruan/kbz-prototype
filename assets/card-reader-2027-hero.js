/* 히어로 돋보기 점검 장면
   ─────────────────────────────────────────────────────────
   현장 세 곳(P0 앞 왼쪽 · P1 뒤 가운데 · P2 앞 오른쪽)이 제자리에서 저마다
   움직인다 — 작업자가 오가고, 단말기 있는 현장은 작업자가 카드를 대 화면에
   체크가 켜졌다 꺼진다. 확대 창이 지도 위 현장을 하나씩 옮겨 다니며 살펴보고(MOVE · SCAN)
   판정한다(JUDGE): 단말기 없는 현장은 확대 창이 떨린 뒤 「!」 오류 배지, 있는 현장은 체크 배지.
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
  var K = .64, KS = K / .9;      // 타일 그림 px → u · 처음 크기(.9) 대비 배율
  // 지도: 현장은 등각 격자(한 칸 GRID u)의 블록 위에 선다. 블록 (u,v) → 화면 = O + u·e1 + v·e2
  var GRID = 203, O = [500, 432], E1 = [.866, .5], E2 = [.866, -.5];
  var CELLS = [[0, -1], [-1, 1], [1, 0]];        // 앞 왼쪽 · 뒤 가운데 · 앞 오른쪽 — 서로 한 블록씩 떨어져 세모로 선다
  var PLATE = [212, 218];                        // 타일 그림에서 받침 가운데(그림 px)
  function iso(u, v) { return [O[0] + (u * E1[0] + v * E2[0]) * GRID, O[1] + (u * E1[1] + v * E2[1]) * GRID]; }
  var POS = CELLS.map(function (c) { var q = iso(c[0], c[1]); return [q[0] - PLATE[0] * K, q[1] - PLATE[1] * K]; });
  var LOUPE = 60, SHAKE = .55;     // 확대 창 반지름(u) · 적발 때 떨리는 시간(초)
  // 지도: 바퀴가 바뀔 때 지도 전체가 오른쪽에서 왼쪽으로 흘러가 다음 동네로 넘어간다(PAN 칸씩).
  // 세 바퀴면 (6,6) 칸 — 지도 무늬는 그 주기로 되풀이되므로 고리의 이음매가 보이지 않는다
  var PAN = 2, PERIOD = 6, PANX = (E1[0] + E2[0]) * GRID * PAN;   // 한 바퀴에 지도가 흐르는 거리(u)
  var GX = 1000, GY = 600, GW = 5000, GH = 2000;
  // 지도 부품(city-N): 그림 크기(px) · 지도에서의 폭(u) 그림 크기(px) · 지도에서의 폭(u)
  var PROPS = { 1: [214, 228, 118], 2: [144, 290, 80], 3: [221, 280, 122], 4: [234, 218, 130], 5: [206, 198, 98],
                6: [222, 227, 104], 7: [113, 165, 50], 8: [180, 146, 52], 9: [180, 146, 52], 10: [209, 219, 96] };   // 지도 그림: 무대 (0,0) = 그림 (GX,GY)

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
    { tiles: [1, 2, 3], ok: [false, true, false], sc: [1.12, .84, 1] },
    { tiles: [4, 5, 6], ok: [true, false, false], sc: [.88, 1.14, .96] },
    { tiles: [3, 1, 2], ok: [false, false, true], sc: [.94, 1.06, .82] }
  ];

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var q = /[?&]t=([\d.]+)/.exec(location.search);

  // 현장마다 크기가 다르다(sc). 받침 가운데를 중심으로 키우고 줄인다 — 현장 안 점(상자 기준 lx,ly)의 무대 자리
  function sitePt(p, r, lx, ly) {
    var T = TILES[ROUNDS[r].tiles[p]], s = ROUNDS[r].sc[p];
    var cx = POS[p][0] + PLATE[0] * K, cy = POS[p][1] + oy(T) + PLATE[1] * K;
    return [cx + (lx - PLATE[0] * K) * s, cy + (ly - PLATE[1] * K) * s];
  }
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
  var grounds = [ground(), ground()];
  scene.appendChild(grounds[0]); zscene.appendChild(grounds[1]);
  stage.appendChild(scene); stage.appendChild(zoom); stage.appendChild(lens); stage.appendChild(marks);

  // 지도 바닥 — 이어진 하나의 도시 지도: 흰 땅, 회색 길, 필지 선, 옅은 파랑 상자 건물
  var MAP = null;
  function hash(a, b, c) { var x = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return x - Math.floor(x); }
  function mapSVG() {
    if (MAP) return MAP;  // { svg, props }
    function S(a, b) { var q = iso(a, b); return (q[0] + GX).toFixed(1) + ',' + (q[1] + GY).toFixed(1); }
    function quad(u0, v0, u1, v1) { return S(u0, v0) + ' ' + S(u1, v0) + ' ' + S(u1, v1) + ' ' + S(u0, v1); }
    function lift(pts, z) { return pts.split(' ').map(function (q) { var xy = q.split(','); return xy[0] + ',' + (xy[1] - z).toFixed(1); }).join(' '); }
    function md(n, m) { return ((n % m) + m) % m; }
    var U0 = -12, U1 = 20, h = '<rect class="g-land" width="' + GW + '" height="' + GH + '"/>';
    // 길 — 블록 사이(반 칸 자리)마다 있지는 않다. 주기 6 안에서 큰길 · 골목을 섞는다
    var ROADU = { 0: 'main', 1: 'lane', 3: 'main', 4: 'lane' }, ROADV = { 0: 'lane', 2: 'main', 3: 'lane', 5: 'main' };
    var roads = '';
    for (var k = U0; k <= U1; k++) {
      var tu = ROADU[md(k, PERIOD)], tv = ROADV[md(k, PERIOD)];
      if (tu) roads += '<polyline class="g-' + tu + '" points="' + S(k + .5, U0) + ' ' + S(k + .5, U1) + '"/>';
      if (tv) roads += '<polyline class="g-' + tv + '" points="' + S(U0, k + .5) + ' ' + S(U1, k + .5) + '"/>';
    }
    h += '<g class="g-fill">' + roads + '</g><g class="g-dash">' + roads + '</g>';
    // 현장 자리(세 바퀴 · 주기마다)와 그 둘레에는 건물을 세우지 않는다
    function nearSite(u, v, rad) {
      for (var r = 0; r < 3; r++) for (var p = 0; p < 3; p++) {
        var a = u - CELLS[p][0] - r * PAN, b = v - CELLS[p][1] - r * PAN, kk = Math.round((a + b) / (2 * PERIOD));
        a -= kk * PERIOD; b -= kk * PERIOD;
        if (Math.abs(a) <= rad && Math.abs(b) <= rad) return true;
      }
      return false;
    }
    // 블록마다 현장과 같은 클레이 부품(건물 · 나무 · 컨테이너)을 세우고, 길 위에는 가끔 차를 둔다
    var props = [];
    for (var u = U0; u <= U1; u++) for (var v = U0; v <= U1; v++) {
      var q = iso(u, v);
      if (q[0] < -GX - 200 || q[0] > GW - GX + 200 || q[1] < -GY - 200 || q[1] > GH - GY + 300) continue;
      var key1 = u - v, key2 = md(u + v, 2 * PERIOD);       // (6,6) 만큼 옮겨도 같은 값 → 무늬가 되풀이된다
      var r2 = hash(key1, key2, 2), r3 = hash(key1, key2, 3);
      if (!nearSite(u, v, 0)) {
        var low = nearSite(u, v, 1);                         // 현장 바로 옆은 낮은 것만
        var pool = low ? [5, 6, 7, 10, 7, 6] : [1, 2, 3, 4, 5, 6, 7, 10, 1, 3, 6, 2];
        var nb = r2 < .12 ? 0 : r2 < .55 ? 1 : r2 < .85 ? 2 : 3;
        var OFF = [[0, 0], [-.22, .2], [.22, -.2]];
        if (nb === 1) OFF = [[0, 0]];
        for (var i = 0; i < nb; i++) {
          var id = pool[Math.floor(hash(key1, key2, 10 + i) * pool.length)];
          var o = OFF[i % OFF.length], jit = (hash(key1, key2, 20 + i) - .5) * .1;
          props.push([u + o[0] + jit, v + o[1] - jit, id, nb > 1 ? .82 : 1]);
        }
      }
      // 차 — 큰길 위 블록 모서리 쪽
      if (r3 > .78 && ROADU[md(u, PERIOD)] === 'main') props.push([u + .5, v + (r3 - .9) * 2, r3 > .89 ? 9 : 8, 1]);
    }
    props.sort(function (a, b) { return (a[0] - a[1]) - (b[0] - b[1]); });   // 뒤(위)에서 앞(아래)으로
    MAP = { svg: h, props: props };
    return MAP;
  }
  function ground() {
    var g = div('hx-ground'), gin = div('hx-gin'), M = mapSVG();
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 ' + GW + ' ' + GH);
    svg.innerHTML = M.svg;
    gin.appendChild(svg);
    M.props.forEach(function (pr) {
      var P = PROPS[pr[2]], w = P[2] * pr[3], hh = w * P[1] / P[0], q = iso(pr[0], pr[1]);
      var e = img('city-' + pr[2] + '.webp', P[0], P[1], 'prop');
      place(e, q[0] + GX - w / 2, q[1] + GY - hh + w * .22, w);    // 밑면 앞쪽이 그 자리에 오게
      gin.appendChild(e);
    });
    g.appendChild(gin);
    g.gin = gin;
    return g;
  }

  // 현장 무리 하나 = 타일 + (단말기) + 작업자들. 바닥용 · 확대용 두 벌을 같이 움직인다
  function buildSite(r, p) {
    var R = ROUNDS[r], T = TILES[R.tiles[p]], ok = R.ok[p];
    var g = { r: r, p: p, ok: ok, T: T, els: [], walkers: [], term: null, tapper: null };
    [scene, zscene].forEach(function (layer, li) {
      var box = div('hx-site');
      box.style.transformOrigin = cq(PLATE[0] * K) + ' ' + cq(PLATE[1] * K);
      place(box, POS[p][0], POS[p][1] + oy(T), T.w * K);
      box.style.zIndex = String(Math.round(POS[p][1] + PLATE[1] * K));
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
    var mp = sitePt(p, r, T.w * K / 2, 22 * KS);
    place(m, mp[0], mp[1]);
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
    return sitePt(p, r, T.term[0] * K, T.term[1] * K + 6);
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
    // 단말기 없는 현장: 판정하는 순간 확대 창이 좌우로 떨리고 테가 빨개진 뒤에 「!」 배지가 뜬다
    var cur = ROUNDS[r].ok[k], sj = ti - MOVE - SCAN, alert = !inSwap && !cur && sj >= 0;
    if (alert && sj < SHAKE) lx += Math.sin(sj / SHAKE * Math.PI * 7) * (1 - sj / SHAKE) * 9;
    stage.classList.toggle('is-alert', alert);
    stage.style.setProperty('--lx', lx.toFixed(1));
    stage.style.setProperty('--ly', ly.toFixed(1));
    stage.style.setProperty('--lr', (LOUPE * (.86 + .14 * zin)).toFixed(1));
    stage.style.setProperty('--lz', (1.2 + .7 * zin).toFixed(3));

    // 지도 흐름: 바꾸는 중에 다음 동네로 PAN 칸 흘러간다
    var cam = r + (inSwap ? inout(ts / SWAP) : 0);
    var gx = -mod(cam * PANX, 3 * PANX);
    grounds.forEach(function (G) { G.gin.style.transform = 'translateX(' + cq(gx) + ')'; });

    for (var i = 0; i < sites.length; i++) {
      var g = sites[i];
      // 현장은 지도와 함께 흐른다 — 이 바퀴 현장 기준으로 몇 바퀴 떨어졌는지(dd)만큼 옆에 있다
      var dd = g.r - cam; dd -= 3 * Math.round(dd / 3);
      var sx = dd * PANX, cx = sitePt(g.p, g.r, g.T.w * K / 2, 0)[0] + sx;
      // 다른 바퀴 현장은 지도가 흐를 때만 보이고, 글 쪽(왼쪽)으로 나가면 지도처럼 녹아 사라진다
      var vis = Math.abs(dd) < .999 ? clamp((cx - 40) / 260) : 0;
      var show = vis > .001;
      // 판정 배지 — 이 바퀴에서 돋보기가 지나간 현장에만 붙는다
      var pBadge = 0, pNote = 0, mo = 0;
      g.judging = false;
      if (g.r === r) {
        var since = -1;
        if (!inSwap && g.p === k && ti >= MOVE + SCAN) since = ti - MOVE - SCAN - (g.ok ? 0 : SHAKE);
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
        parts.box.style.transform = 'translateX(' + cq(sx) + ') scale(' + ROUNDS[g.r].sc[g.p] + ')';
        parts.box.style.opacity = vis.toFixed(3);
        // 판정이 난 현장은 받침이 빨갛게(적발) · 파랗게(통과) 빛난다
        parts.box.classList.toggle('is-caught', mo > 0 && !g.ok);
        parts.box.classList.toggle('is-pass', mo > 0 && g.ok);
        parts.walkers.forEach(function (w, wi) {
          var P = g.T.path, per = 5.2 + wi * 1.3, x = mod(t / per + ph * .23 + wi * .47, 1);
          var fwd = x < .5, f = fwd ? x * 2 : (1 - x) * 2;    // fwd: 뒤(B)로 · 아니면 앞(A)으로
          f = inout(f) * .7 + f * .3;
          var px = P[0][0] + (P[1][0] - P[0][0]) * f, py = P[0][1] + (P[1][1] - P[0][1]) * f;
          if (wi === 1) { px += 34; py += 22; }
          var step = Math.floor(t * 4.5 + wi) % 2;
          w.className = 'hx-man ' + (fwd ? 'is-back' : (step ? 'is-b' : 'is-a'));
          var hop = Math.abs(Math.sin(t * Math.PI * 4.5 + wi)) * 2.2;
          place(w, px * K - 16 * KS, py * K - (70 + hop) * KS, 32 * KS);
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
      ms.transform = 'translateX(' + cq(sx) + ')';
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
