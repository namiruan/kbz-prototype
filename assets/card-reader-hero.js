/* 히어로 지도 점검 장면
   ─────────────────────────────────────────────────────────
   한 장의 도시 지도(길 · 블록 · 클레이 건물) 위에 크기와 모양이 제각각인 현장(네모 · 긴 네모 · ㄱ자)이
   흩어져 있다. 확대 창은 무대의 한 자리에 머물고, 지도가 위아래 · 좌우로 빠르게 움직여
   다음 현장을 확대 창 아래로 데려온다(MOVE). 살펴본 뒤(SCAN) 판정한다(JUDGE):
   단말기 없는 현장은 확대 창이 떨리고 테가 빨개진 뒤 「!」 오류 배지, 있는 현장은 체크 배지.
   마지막 현장 다음에는 첫 현장으로 그대로 움직여 가므로 이음매 없이 돈다.
   모든 모습은 시각 t 하나로 정해진다(frame(t)). ?t=초 를 붙이면 그 순간에 멈춘다.
   움직임 줄이기면 판정 한 순간에 멈춘다. 스크립트가 없으면 HTML 의 정지 그림이 선다.
   자리 단위는 u — 무대 폭의 1/1000 (= .1cqw). 지도 칸 (u,v) 은 등각 격자(한 칸 GRID u). */
(function () {
  'use strict';
  var hero = document.querySelector('.hero');
  var stage = hero && hero.querySelector('.hx-stage');
  if (!stage) return;

  var DIR = 'images/card-reader/hero/';
  var MOVE = 1.3, SCAN = .45, JUDGE = 2.1, SEG = MOVE + SCAN + JUDGE;
  var LOUPE = 205, SHAKE = .55;                 // 확대 창 반지름(u) · 적발 때 떨리는 시간(초)
  var MZ = 1.25;                               // 지도 배율 — 사람이 보이도록 당겨 본다
  var LX = 540, LY = 410;                      // 확대 창이 머무는 무대 자리
  var GRID = 203, E1 = [.894, .447], E2 = [.894, -.447], KS = .33;   // 2:1 투영(부품 그림 각도 25~27°에 맞춤) · KS: 작업자 배율
  function iso(u, v) { return [(u * E1[0] + v * E2[0]) * GRID, (u * E1[1] + v * E2[1]) * GRID]; }

  // 길: 블록 사이(반 칸 자리)마다 있지는 않다 — 6칸 주기로 큰길 · 골목을 섞어 블록이 1×1 · 1×2 · 2×2 칸이 된다
  var PERIOD = 6, ROADU = { 0: 'main', 1: 'lane', 3: 'main', 4: 'lane' }, ROADV = { 0: 'lane', 2: 'main', 3: 'lane', 5: 'main' };
  var HALF = { main: .14, lane: .085 };          // 길 반 폭(칸)
  function md(n, m) { return ((n % m) + m) % m; }

  // 현장: 칸 목록(블록 안에 맞춘다) · 단말기 유무 · 올려 둔 부품 [그림, 칸 u, 칸 v, 폭 u] ·
  // 단말기를 댈 컨테이너(부품 번호) · 작업자 길(칸). 도는 차례대로 적는다 — 이어지는 현장끼리
  // 지도가 움직이는 방향이 위 · 오른쪽 · 아래 · 왼쪽으로 바뀌게
  // 비율 — 블록 한 변을 약 25m(1m ≈ 8u)로 본다. 사람은 보이도록 1.5배만 키우고(키 약 24u),
  // 컨테이너(6m) 약 62u · 승용차 약 44u · 버스 약 88u · 건물은 블록을 채우고 크레인은 건물보다 높다.
  // 현장마다 단말기를 댈(또는 비어 있는) 컨테이너 하나만 적고, 나머지(크레인 · 컨테이너 · 자재 · 작업자)는 채워 넣는다
  // 단말기는 세 종류다: 벽부형(컨테이너 벽 또는 현장 출입구 기둥에 고정) · 이동형(가방째 거치대에) · 휴대형(관리자가 들고 다닌다).
  // kind — cont: 컨테이너 벽 · gate: 출입구 기둥 · port: 이동형 · hand: 휴대형. ok:false 는 그 자리에 단말기가 없는 현장
  // items[0] 이 확대 창이 들여다볼 자리다(출입구는 현장 앞 가장자리 v − .42 에 선다. hand 는 단말기를 든 관리자 자리)
  var SITES = [
    { cells: [[1, 3]], ok: false, kind: 'cont', items: [['site-5', 1.05, 2.95, 62]] },
    { cells: [[4, 4], [4, 5]], ok: true, kind: 'cont', items: [['site-3t', 4.05, 4.3, 62]] },
    { cells: [[8, 3], [9, 3]], ok: false, kind: 'gate', items: [['gate', 8.5, 2.72, 90]] },
    { cells: [[8, 0], [9, 0]], ok: true, kind: 'gate', items: [['gate-t', 8.5, -.28, 90]] },
    { cells: [[5, -2], [6, -2], [5, -1], [6, -1]], ok: false, kind: 'cont', items: [['site-2', 5.95, -1.7, 64]] },
    { cells: [[1, -2], [1, -1]], ok: true, kind: 'hand', items: [['hand', 1.1, -1.4, 13.7]] },
    { cells: [[-4, 1], [-3, 1], [-3, 2]], ok: false, kind: 'gate', items: [['gate', -3.5, .72, 90]] },
    { cells: [[2, 1], [3, 1], [2, 2]], ok: true, kind: 'port', items: [['portable', 2.55, .95, 20.45]] }
  ];
  SITES.forEach(function (S, si) { S.wall = 0; });
  var N = SITES.length, LOOP = SEG * N;
  // 현장 부품 그림 크기(px). 컨테이너는 긴 벽(앞 오른쪽) 가운데에 단말기를 단다(그림 비율 WALL)
  var SPR = {
    'site-1t': [706, 645], 'site-3t': [705, 645], 'gate-t': [459, 418], 'gate': [459, 417], 'portable': [317, 543], 'hand': [155, 269],
    'cx-1': [475, 398], 'cx-2': [453, 403], 'cx-3': [473, 409], 'cx-4': [486, 382], 'cx-5': [467, 488], 'cx-6': [268, 431],
    'cx-7': [324, 363], 'cx-8': [444, 315], 'cx-9': [456, 353], 'cx-10': [446, 360], 'cx-11': [457, 339], 'cx-12': [452, 357],
    'site-1': [458, 415], 'site-2': [459, 423], 'site-3': [463, 416], 'site-4': [461, 469], 'site-5': [459, 419],
    'site-6': [463, 410], 'site-7': [418, 341], 'site-8': [469, 403], 'site-9': [420, 491], 'site-10': [482, 412]
  };
  var WALL = [.6, .6];
  // 단말기가 벽에 붙어 있는 컨테이너 — 화면 자리(그림 비율)
  var TERMAT = { 'site-1t': [.623, .545], 'site-3t': [.628, .535], 'gate-t': [.68, .585], 'portable': [.538, .33], 'hand': [.25, .28] };
  // 단말기 화면의 네 모서리 중 셋(왼쪽 위 · 오른쪽 위 · 왼쪽 아래, 그림 비율) — 켜지는 화면을 그 면 그대로 비스듬히 얹는다
  var TERMON = { 'site-3t': 1, 'gate-t': 1, 'portable': 1 };   // 켜진 화면 그림이 있는 단말기
  var TWF = { 'gate-t': .035, 'portable': .196, 'hand': .16 };       // 화면 폭(그림 폭 대비)
  // 작업자 그림(걷기 8장 · 카드 대기 2장 · 휴대형 들기 2장)은 모두 같은 캔버스 155×269, 발끝이 맨 아래
  var MW = 41.5 * KS, MH = MW * 269 / 155;
  var WALKV = .14;                                                 // 걷는 속도(칸/초)
  // 배경 부품(city-N): 그림 크기(px) · 지도 폭(u)
  var CITY = {
    1: [449, 383, 124], 2: [243, 446, 98], 3: [221, 280, 122], 4: [234, 217, 128], 5: [424, 386, 96],
    6: [397, 448, 100], 7: [276, 397, 48], 8: [180, 145, 52], 9: [180, 146, 52], 10: [209, 218, 94],
    11: [361, 473, 119], 12: [246, 213, 140], 13: [228, 229, 110], 14: [235, 541, 111], 15: [229, 246, 124],
    16: [466, 352, 223], 17: [431, 400, 154], 18: [479, 320, 250], 19: [84, 170, 46], 20: [245, 171, 112],
    21: [204, 144, 96], 22: [386, 460, 100], 23: [135, 458, 42], 24: [176, 201, 82], 25: [217, 173, 96],
    26: [188, 167, 76], 27: [170, 177, 74], 28: [160, 224, 84], 29: [177, 150, 78], 30: [145, 178, 62],
    // 31~42: 고해상도로 더 만든 건물. 39~42 는 처음부터 작은 건물(편의점 · 차고 · 2층 집 · 매점)
    31: [311, 488, 216], 32: [468, 413, 184], 33: [376, 461, 169], 34: [428, 405, 118],
    35: [480, 367, 133], 36: [404, 475, 325], 37: [478, 429, 250], 38: [436, 382, 142],
    39: [441, 409, 61], 40: [438, 403, 57], 41: [374, 453, 68], 42: [413, 401, 51]
  };
  // 37 · 38 은 그림 각도가 지도(2:1)와 달라 밑선이 2:1 이 되게 비스듬히 밀어 다시 저장했다. 42(매점)는 거의 정면이라 뺐다.
  // 빛은 모든 부품이 왼쪽에서 받는다. 어떤 부품도 좌우로 뒤집지 않는다 —
  // 뒤집으면 그림에 칠해진 밝은 면이 반대로 가서 그림자와 어긋난다. 반대로 칠해진 그림(4·20·21·24·25·28)은 쓰지 않는다
  var TREE = { 7: .45, 19: .4, 21: .7, 22: .6, 23: .35, 24: .55, 25: .8, 28: .3 };   // 나무 · 크레인처럼 바닥이 좁은 부품
  // 블록 채우기 — 칸마다 배치 하나: 큰 건물 하나 · 건물 넷 · 건물 둘 + 나무 · 공원. 앞쪽 가장자리엔 가로수
  // 레퍼런스처럼 단순한 상자형 건물 · 둥근 나무만 쓴다(집 · 창고 · 자재 같은 잔부품은 지도에 두지 않는다)
  var TREES = [[7, 40], [23, 21], [6, 48], [22, 52], [6, 56], [7, 34], [23, 26]];   // 광장 나무 — 모양 · 크기를 섞는다
  // 건물은 줄이거나 키우지 않는다 — 크기는 건물마다 정한 지도 폭(CITY 세 번째 값) 그대로.
  // 그 폭은 층높이가 모두 같도록(한 층 ≈ 22u, 컨테이너 높이와 비슷) 층수와 그림 비율로 정했다. 쌍둥이 타워(36)는 칸에 안 들어가 뺐다
  // 큰 블록엔 큰 건물 하나, 둘 블록엔 처음부터 작은 건물 둘
  var BIG = [1, 2, 11, 14, 16, 17, 18, 31, 32, 33, 35, 37], LOWB = [5, 34, 38, 39, 40, 41], TREE1 = [7], TREEG = [6, 22];
  var TALL = [1, 2, 3, 4, 11, 12, 13, 14, 15, 16, 17, 18, 28];           // 현장 바로 옆에는 세우지 않는다
  var LOW = [5, 6, 7, 10, 19, 20, 21, 22, 23, 24, 25, 29, 30];

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var q = /[?&]t=([\d.]+)/.exec(location.search);

  function cq(u) { return (u * .1).toFixed(3) + 'cqw'; }
  function img(src, w, h, cls) {
    var e = document.createElement('img');
    e.src = DIR + src; e.alt = ''; e.width = w; e.height = h; e.decoding = 'async';
    if (cls) e.className = cls;
    return e;
  }
  function div(cls) { var e = document.createElement('div'); e.className = cls; return e; }
  // 그림자 — 빛은 왼쪽 앞 위에서. 부품을 바닥 마름모 × 높이의 상자로 보고, 그 상자가 바닥에 드리우는
  // 그림자(마름모와 오른쪽 뒤로 밀린 마름모를 잇는 모양)를 지도 위에 그린다. 가장자리는 살짝 흐리게
  var SHDIR = [E2[0], E2[1]], SHLEN = .85;
  function hull(pts) {
    pts.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    function cross(o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }
    var lo = [], up = [], i;
    for (i = 0; i < pts.length; i++) { while (lo.length > 1 && cross(lo[lo.length - 2], lo[lo.length - 1], pts[i]) <= 0) lo.pop(); lo.push(pts[i]); }
    for (i = pts.length - 1; i >= 0; i--) { while (up.length > 1 && cross(up[up.length - 2], up[up.length - 1], pts[i]) <= 0) up.pop(); up.push(pts[i]); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }
  function boxShadow(sp, foot) {
    var c = foot * sp.w / (2 * E1[0] * GRID), dh = 2 * E1[1] * GRID * c;            // 바닥 마름모 크기(칸) · 화면 높이
    var cx = sp.x + sp.w / 2, cy = sp.y + sp.h - sp.w * .06 - dh / 2;
    var H = Math.max(0, sp.h - dh - sp.w * .06), L = H * SHLEN, dx = SHDIR[0] * L, dy = SHDIR[1] * L;
    var hw = E1[0] * GRID * c, hh = dh / 2, pts = [];
    [[0, -hh], [hw, 0], [0, hh], [-hw, 0]].forEach(function (q) {
      pts.push([cx + q[0], cy + q[1]]); pts.push([cx + q[0] + dx, cy + q[1] + dy]);
    });
    return '<polygon points="' + hull(pts).map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' ') + '"/>';
  }
  var SHDEF = '<filter id="hxShd" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter>';
  function place(e, x, y, w) { e.style.left = cq(x); e.style.top = cq(y); if (w) e.style.width = cq(w); }
  // 매 프레임 움직이는 것(차 · 작업자)은 left/top 대신 transform 으로 — 자리를 다시 재지(layout) 않게
  function move(e, x, y, tail) { e.style.transform = 'translate(' + cq(x) + ',' + cq(y) + ')' + (tail || ''); }
  function hash(a, b, c) { var x = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return x - Math.floor(x); }
  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function inout(x) { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function backOut(x) { var c = 1.7; x = clamp(x); return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }
  function mod(a, n) { return ((a % n) + n) % n; }

  // 부품 하나: 밑면 앞쪽이 칸 자리 (u,v) 에 오게 놓을 때의 왼쪽 위 · 크기
  function spot(name, u, v, w) {
    var S = SPR[name] || CITY[name], hgt = w * S[1] / S[0], p = iso(u, v);
    return { x: p[0] - w / 2, y: p[1] - hgt + w * .2, w: w, h: hgt, base: p[1] };
  }
  // 현장마다: 단말기 자리(컨테이너 긴 벽 가운데) · 배지 자리(그 컨테이너 위)
  // 현장 부품 바닥 크기(그림 폭 대비) — 그림자 길이가 배경 부품과 같은 비례가 되도록
  var SFOOT = { 'site-9': .3, 'site-6': .45, 'site-7': .6, 'site-8': .6, 'site-10': .6, 'gate': .5, 'gate-t': .5, 'portable': .45,
    'cx-5': .9, 'cx-1': .7, 'cx-2': .7, 'cx-3': .7, 'cx-4': .7, 'cx-6': .7, 'cx-7': .8, 'cx-8': .8, 'cx-9': .8, 'cx-10': .8, 'cx-11': .8, 'cx-12': .6 };
  var CONT = ['site-1', 'site-2', 'site-3', 'site-5', 'site-4'], MATS = [['site-7', 26], ['site-8', 32], ['site-10', 36], ['site-6', 44]];
  // 공사 현장 부품(cx-N) [그림, 지도 폭]. 한 현장 안에서는 같은 것을 두 번 쓰지 않는다
  var CXBLD = ['cx-5', 112];                                                  // 짓고 있는 건물 — 칸 하나를 다 쓴다
  var CXVEH = [['cx-1', 66], ['cx-2', 62], ['cx-3', 62], ['cx-4', 52]];       // 굴착기 · 덤프트럭 · 레미콘 · 로더
  var CXMID = [['cx-6', 32], ['cx-7', 26], ['cx-8', 30]];                     // 비계 · 간이 화장실 · 발전기와 물탱크
  var CXMAT = [['cx-9', 44], ['cx-10', 34], ['cx-11', 44], ['cx-12', 24], ['site-7', 26], ['site-8', 32]];   // 철근 · 모래 · H빔 · 라바콘 · 자재
  function hh(a, b, c) { var x = Math.sin(a * 91.3 + b * 47.7 + c * 13.1) * 24634.6345; return x - Math.floor(x); }
  SITES.forEach(function (S, si) {
    var W = S.items[0], spots = [];
    S.cells.forEach(function (c) { [[-.22, .22], [-.22, -.22], [.22, .22], [.22, -.22]].forEach(function (o) { spots.push([c[0] + o[0], c[1] + o[1]]); }); });
    // 단말기 벽(컨테이너 오른쪽 앞) 앞자리와 컨테이너 자리는 비운다 — 확대 창이 볼 곳
    // 컨테이너는 오른쪽 앞(+u), 출입구 · 이동형 · 휴대형은 왼쪽 앞(−v)을 본다 — 그 앞도 비운다
    var fu = S.kind === 'cont';
    spots = spots.filter(function (q) {
      if (Math.hypot(q[0] - W[1], q[1] - W[2]) <= (S.kind === 'gate' ? .45 : .3)) return false;
      return fu ? !(q[0] > W[1] && Math.abs(q[1] - W[2]) < .35) : !(q[1] < W[2] + .1 && Math.abs(q[0] - W[1]) < .4);
    });
    spots.sort(function (a, b) { return (b[1] - b[0]) - (a[1] - a[0]); });          // 뒤쪽(화면 위)부터
    // 타워크레인 — 칸이 둘 이상인 현장에만, 단말기 컨테이너와 떨어진 맨 뒤 자리에(확대 창을 가리지 않게)
    var ci = S.cells.length > 1 ? spots.findIndex(function (q) {
      if (Math.hypot(q[0] - W[1], q[1] - W[2]) <= .6) return false;
      // 다른 현장의 단말기 자리(확대 창이 볼 곳)를 크레인 몸통이 가리면 안 된다
      var p = iso(q[0], q[1]);
      return SITES.every(function (O) {
        if (O === S) return true;
        var o = O.items[0], op = iso(o[1], o[2]);
        return !(Math.abs(op[0] - p[0]) < 140 && op[1] < p[1] + 20 && op[1] > p[1] - 260);
      });
    }) : -1;
    if (ci >= 0) { var cq0 = spots.splice(ci, 1)[0]; S.items.push(['site-9', cq0[0] - .05, cq0[1] + .05, 120]); }
    // 칸이 둘 이상이면 단말기 자리에서 먼 칸 하나에 짓고 있는 건물을 세운다(그 칸의 자리는 비운다)
    function shuf(arr, salt) { return arr.map(function (x, i) { return [hh(si, i, salt), x]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; }); }
    if (S.cells.length > 2) {
      var bc = S.cells.filter(function (c) { return Math.hypot(c[0] - W[1], c[1] - W[2]) > .8; })
        .sort(function (a, b) { return (b[1] - b[0]) - (a[1] - a[0]); })[0];      // 가장 뒤쪽 칸
      if (bc) {
        S.items.push([CXBLD[0], bc[0] + .05, bc[1] - .05, CXBLD[1]]);
        spots = spots.filter(function (q) { return Math.abs(q[0] - bc[0]) > .4 || Math.abs(q[1] - bc[1]) > .4; });
      }
    }
    // 남은 자리에 차례로: 장비 하나(칸이 넓으면 둘) · 컨테이너 하나 · 비계/화장실/발전기 · 자재(작은 것은 둘씩)
    var veh = shuf(CXVEH, 21), mid = shuf(CXMID, 22), mat = shuf(CXMAT, 23), cont = shuf(CONT, 24);
    var deck = [veh[0], [cont[0], cont[0] === 'site-4' ? 70 : 62], mid[0], mat[0], S.cells.length > 2 ? veh[1] : mat[1], mid[1], mat[2], mat[3], mid[2], mat[4]];
    spots.forEach(function (q, i) {
      var D = deck[i % deck.length];
      if (D[1] < 30 && i < deck.length) {                       // 작은 자재는 둘을 나란히
        var D2 = mat[(i + 5) % mat.length];
        S.items.push([D[0], q[0] - .07, q[1] + .06, D[1]]);
        if (D2[0] !== D[0]) S.items.push([D2[0], q[0] + .08, q[1] - .07, D2[1]]);
      } else S.items.push([D[0], q[0], q[1], D[1]]);
    });
    // 작업자 길 — 현장 칸 안의 두 점 사이를 오간다. 부품(컨테이너 · 자재 · 크레인)을 뚫고 지나가지 않게 고른다
    S.walks = [];
    function inSiteCells(Q) { return S.cells.some(function (c) { return Math.abs(Q[0] - c[0]) < .38 && Math.abs(Q[1] - c[1]) < .38; }); }
    function segDist(P, Q, X) {
      var dx = Q[0] - P[0], dy = Q[1] - P[1], L = dx * dx + dy * dy || 1, t = clamp(((X[0] - P[0]) * dx + (X[1] - P[1]) * dy) / L);
      return Math.hypot(P[0] + dx * t - X[0], P[1] + dy * t - X[1]);
    }
    function clear(P, Q) {
      return S.items.every(function (it) {
        if (it[0] === 'hand') return true;
        var r = it[3] / (2 * E1[0] * GRID) * (SFOOT[it[0]] || .62) + .08;
        var dx = Q[0] - P[0], dy = Q[1] - P[1], L = dx * dx + dy * dy || 1;
        var t = clamp(((it[1] - P[0]) * dx + (it[2] - P[1]) * dy) / L);
        return Math.hypot(P[0] + dx * t - it[1], P[1] + dy * t - it[2]) > r;
      });
    }
    for (var w = 0, n = 0; w < 3 && n < 400; n++) {
      var c0 = S.cells[Math.floor(hh(si, n, 5) * S.cells.length)], c1 = S.cells[Math.floor(hh(si, n, 6) * S.cells.length)];
      var P = [c0[0] + (hh(si, n, 7) - .5) * .7, c0[1] + (hh(si, n, 8) - .5) * .7], Q = [P[0] + (hh(si, n, 9) - .5) * .12, c1[1] + (hh(si, n, 10) - .5) * .7];
      if (Math.abs(Q[1] - P[1]) < .3 || !inSiteCells(Q) || !clear(P, Q)) continue;
      if (S.ok && segDist(P, Q, [W[1] - (fu ? -.15 : 0), W[2] - (fu ? 0 : .15)]) < .32) continue;
      S.walks.push([P, Q]); w++;
    }
    while (S.walks.length < 3) S.walks.push(S.walks[0] || [[S.cells[0][0] + .3, S.cells[0][1] + .3], [S.cells[0][0] + .3, S.cells[0][1] + .3]]);
  });
  SITES.forEach(function (S) {
    var c = S.items[S.wall], sp = spot(c[0], c[1], c[2], c[3]);
    var at = TERMAT[c[0]] || WALL;
    S.term = [sp.x + sp.w * at[0], sp.y + sp.h * at[1]]; S.tw = sp.w * (TWF[c[0]] || .036);
    // 배지 — 그 부품 위. 사람 · 이동형처럼 낮은 것은 머리 위로 띄워 가리지 않게
    S.mark = S.kind === 'hand' || S.kind === 'port' ? [S.term[0] + 4, S.term[1] - 34] : S.kind === 'gate' ? [sp.x + sp.w * .42, sp.y - 6] : [sp.x + sp.w / 2, sp.y + 6];
  });

  // ── 지도 바닥 ─────────────────────────────────────────
  // 길 색 바닥 위에 블록마다 살짝 도톰한 흰 클레이 판, 판 위에 아주 연한 파랑 · 흰 부품
  var B0 = -9, B1 = 17;                          // 그릴 칸 범위
  function inSite(u, v, rad) {
    for (var i = 0; i < N; i++) for (var j = 0; j < SITES[i].cells.length; j++) {
      var c = SITES[i].cells[j];
      if (Math.abs(u - c[0]) <= rad && Math.abs(v - c[1]) <= rad) return true;
    }
    return false;
  }
  function edges(R, lo, hi) {                    // 길이 지나는 반 칸 자리들
    var out = [];
    for (var k = lo; k <= hi; k++) if (R[md(k, PERIOD)]) out.push([k + .5, R[md(k, PERIOD)]]);
    return out;
  }
  function P(a, b, z) { var p = iso(a, b); return p[0].toFixed(1) + ',' + (p[1] + (z || 0)).toFixed(1); }
  var BOUND = (function () {
    var xs = [], ys = [];
    [[B0, B0], [B0, B1], [B1, B0], [B1, B1]].forEach(function (c) { var p = iso(c[0], c[1]); xs.push(p[0]); ys.push(p[1]); });
    var x0 = Math.min.apply(0, xs), y0 = Math.min.apply(0, ys) - 200;
    return [x0, y0, Math.max.apply(0, xs) - x0, Math.max.apply(0, ys) - y0 + 200];
  })();
  // 블록은 칸 좌표(u,v)의 둥근 네모를 등각 행렬로 눕혀 그린다 — 모서리가 둥글게 눕는다.
  // 맨 아래 보도(옅은 판) 위에 살짝 도톰한 흰 블록. 길은 그 사이의 옅은 바닥
  var ISO = 'matrix(' + [E1[0] * GRID, E1[1] * GRID, E2[0] * GRID, E2[1] * GRID, 0, 0].map(function (n) { return n.toFixed(3); }).join(' ') + ')';
  function rr(cls, u0, v0, u1, v1, r) {
    return '<rect class="' + cls + '" x="' + u0.toFixed(3) + '" y="' + v0.toFixed(3) + '" width="' + (u1 - u0).toFixed(3) + '" height="' + (v1 - v0).toFixed(3) + '" rx="' + r + '"/>';
  }
  function FACE(id, lit, shade) {
    // 칸 좌표 상자 기준: v0 쪽 모서리(왼쪽 앞) t∈[0,.5], u1 쪽 모서리(오른쪽 앞) t∈[.5,1]
    return '<linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + lit + '"/><stop offset=".47" stop-color="' + lit + '"/><stop offset=".53" stop-color="' + shade + '"/><stop offset="1" stop-color="' + shade + '"/></linearGradient>';
  }
  function mapSVG(keep, bx) {                 // keep(u, v): 그 자리 블록 · 횡단보도를 넣을지(확대 창은 현장 둘레만) · bx: 길 바닥 영역
    keep = keep || function () { return true; }; bx = bx || BOUND;
    var h = '<rect class="g-road" x="' + bx[0] + '" y="' + bx[1] + '" width="' + bx[2] + '" height="' + bx[3] + '"/>';
    var eu = edges(ROADU, B0 - 1, B1), ev = edges(ROADV, B0 - 1, B1), walk = '', top = '', zebra = '';
    for (var i = 0; i + 1 < eu.length; i++) for (var j = 0; j + 1 < ev.length; j++) {
      var u0 = eu[i][0] + HALF[eu[i][1]], u1 = eu[i + 1][0] - HALF[eu[i + 1][1]];
      var v0 = ev[j][0] + HALF[ev[j][1]], v1 = ev[j + 1][0] - HALF[ev[j + 1][1]];
      if (!keep((u0 + u1) / 2, (v0 + v1) / 2)) continue;
      walk += rr('', u0, v0, u1, v1, .1);
      top += rr('', u0 + .06, v0 + .06, u1 - .06, v1 - .06, .08);
    }
    // 횡단보도 — 큰길끼리 만나는 곳마다 네 갈래
    eu.forEach(function (a) { ev.forEach(function (b) {
      if (a[1] !== 'main' || b[1] !== 'main') return;
      var U = a[0], V = b[0], hu = HALF.main, n, q;
      if (!keep(U, V)) return;
      for (n = 0; n < 5; n++) {
        q = -hu + .012 + n * (2 * hu - .02) / 5;
        zebra += rr('', U + q, V + hu + .03, U + q + .018, V + hu + .1, 0) + rr('', U + q, V - hu - .1, U + q + .018, V - hu - .03, 0);
        zebra += rr('', U + hu + .03, V + q, U + hu + .1, V + q + .018, 0) + rr('', U - hu - .1, V + q, U - hu - .03, V + q + .018, 0);
      }
    }); });
    h += '<g class="g-walk" transform="' + ISO + '">' + walk + '</g><g class="g-block" transform="' + ISO + '">' + top + '</g><g class="g-zebra" transform="' + ISO + '">' + zebra + '</g>';
    edges(ROADU, B0, B1).forEach(function (e) { if (e[1] === 'main') h += '<polyline class="g-dash" points="' + P(e[0], B0) + ' ' + P(e[0], B1) + '"/>'; });
    edges(ROADV, B0, B1).forEach(function (e) { if (e[1] === 'main') h += '<polyline class="g-dash" points="' + P(B0, e[0]) + ' ' + P(B1, e[0]) + '"/>'; });
    return h;
  }
  // 달리는 차 — 큰길마다 두 차로. 그림이 모두 앞쪽(화면 아래)을 보고 있어 아래로 내려오는 방향으로만 달린다:
  // u 쪽 큰길은 v 가 줄어드는 쪽(왼쪽 아래), v 쪽 큰길은 u 가 느는 쪽(오른쪽 아래, 그림을 뒤집는다).
  // 한 고리(LOOP)에 길 하나를 꼭 한 번 지나므로 이음매 없이 돈다
  // 차 — 앞모습(car-1~4, 왼쪽 아래로 온다) · 뒷모습(car-5~8, 오른쪽 위로 간다). 둘 다 뒤집지 않아 빛이 그대로다.
  // 그래서 u 쪽 길(화면 오른쪽 위 ↔ 왼쪽 아래)에서만 달린다. 우측통행: 내려오는 차는 길 왼쪽 위 차로, 올라가는 차는 오른쪽 아래 차로.
  // 차로마다 여러 대가 같은 속도 · 같은 간격으로 — 한 고리(LOOP)에 길 하나를 꼭 한 번 지나 이음매 없이 돈다
  var CARIMG = [[457, 340, 44], [442, 364, 44], [485, 385, 88], [453, 411, 66], [438, 314, 44], [410, 316, 44], [467, 379, 88], [434, 379, 66]];
  var CARSPD = .3;   // 칸/초 — 약 시속 27km. 한 고리와 따로 계속 흐른다
  var ROUTES = (function () {
    var out = [];
    for (var k = -5; k <= 10; k++) {
      var kind = ROADU[md(k, PERIOD)];
      if (!kind) continue;
      var off = kind === 'main' ? .07 : .042, cnt = kind === 'main' ? 4 : 1;
      [0, 1].forEach(function (dir) {                 // 0: 내려옴(−v), 1: 올라감(+v)
        for (var c = 0; c < cnt; c++) {
          var h = hash(k, dir, c), pool = h < .55 ? [0, 1] : h < .8 ? [3] : [2];
          var im = pool[Math.floor(hash(c, k, dir) * pool.length)] + dir * 4;
          out.push({ fix: k + .5 + (dir ? off : -off), a: dir ? -7 : 10, b: dir ? 10 : -7, alongV: true, img: im,
                     ph: md(c / cnt + (hash(k, dir, 70) - .5) * .08 + dir * .13 + k * .07, 1) });
        }
      });
    }
    return out;
  })();
  // 카메라가 지나는 곳 둘레만 부품을 세운다(보이지 않는 곳까지 세우면 그림이 수천 장이 된다)
  var VIEW = (function () {
    var xs = SITES.map(function (S) { return S.term[0]; }), ys = SITES.map(function (S) { return S.term[1]; });
    return [Math.min.apply(0, xs) - 720, Math.max.apply(0, xs) + 580, Math.min.apply(0, ys) - 1060, Math.max.apply(0, ys) + 640];
  })();
  function seen(u, v) { var p = iso(u, v); return p[0] > VIEW[0] && p[0] < VIEW[1] && p[1] > VIEW[2] && p[1] < VIEW[3]; }
  function pick(a, h) { return a[Math.floor(h * a.length) % a.length]; }
  // 블록마다 부품을 세운다. 건물은 바닥 크기(그림에서 앞 모서리 자리 FX 로 잰 u · v 길이)가 블록 안쪽(보도 안)에
  // 들어갈 때만 쓴다 — 그래야 도로 위로 삐져나가지 않는다. 들어갈 건물이 없으면 작은 건물 둘 · 나무 광장 · 빈 블록
  var FX = { 1: .60, 2: .60, 5: .53, 6: .52, 7: .50, 11: .62, 14: .62, 16: .26, 17: .52, 18: .82, 22: .56, 23: .50,
    31: .58, 32: .61, 33: .50, 34: .51, 35: .64, 37: .73, 38: .71, 39: .60, 40: .59, 41: .60 };
  var CU = E1[0] * GRID;                         // 칸 하나가 화면에서 차지하는 가로(u 또는 v 쪽)
  function foot(id, w) {                         // 바닥 크기(칸): a = u 쪽, b = v 쪽
    var f = FX[id] || .5, t = TREE[id];
    if (t) { var c = w * t / (2 * CU); return [c, c]; }
    return [f * w / CU, (1 - f) * w / CU];
  }
  function lot(id, uc, vc, w) {                  // 바닥 가운데 (uc, vc) 에 세울 때의 그림 자리 · 그림자
    var C = CITY[id], h = w * C[1] / C[0], ab = foot(id, w), a = ab[0], b = ab[1];
    var u0 = uc - a / 2, u1 = uc + a / 2, v0 = vc - b / 2, v1 = vc + b / 2, fr = iso(u1, v0), f = TREE[id] ? .5 : (FX[id] || .5);
    var r = { id: id, x: fr[0] - f * w, y: fr[1] - h, w: w, h: h, base: fr[1] };
    // 그림자 — 바닥 네 모서리와, 그 모서리를 오른쪽 뒤로 민 네 점을 잇는다. 미는 길이는 벽 높이에 비례
    var top = (a + b) * E1[1] * GRID, H = Math.max(0, h - top), L = H * SHLEN, pts = [];
    [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].forEach(function (q) { var p = iso(q[0], q[1]); pts.push(p, [p[0] + SHDIR[0] * L, p[1] + SHDIR[1] * L]); });
    r.shd = '<polygon points="' + hull(pts).map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' ') + '"/>';
    return r;
  }
  function cityProps() {
    var list = [], eu = edges(ROADU, B0 - 1, B1 + 1), ev = edges(ROADV, B0 - 1, B1 + 1), M = .09;
    function fits(id, du, dv) { var ab = foot(id, CITY[id][2]); return ab[0] <= du && ab[1] <= dv; }
    function fill(U0, V0, du, dv, front) {          // 필지 하나: 큰 건물 · 작은 건물 둘 · 나무 광장 · 빈 필지
      var U1 = U0 + du, V1 = V0 + dv, uc = (U0 + U1) / 2, vc = (V0 + V1) / 2;
      var r = hash(uc, vc, 1), k = front ? (r < .5 ? 1 : 2) : (r < .5 ? 0 : r < .62 ? 1 : r < .8 ? 2 : 3);
      if (k === 0) {                             // 큰 건물 하나 — 블록에 들어가는 것 가운데서
        var ok = BIG.filter(function (id) { return fits(id, du, dv); });
        if (ok.length) { var id = pick(ok, hash(uc, vc, 2)); list.push(lot(id, uc, vc, CITY[id][2])); return; }
        k = 3;
      }
      if (k === 3) {                             // 작은 건물 둘 — 블록의 긴 쪽으로 반씩 나눠
        var alongU = du >= dv, hd = (alongU ? du : dv) / 2 - .03, pool = LOWB.filter(function (id) { return alongU ? fits(id, hd, dv) : fits(id, du, hd); });
        if (pool.length) {
          var x0 = Math.floor(hash(uc, vc, 3) * pool.length), x1 = (x0 + 1 + Math.floor(hash(uc, vc, 4) * Math.max(1, pool.length - 1))) % pool.length, o = hd / 2 + .015;
          [[pool[x0], -o], [pool[x1], o]].forEach(function (q) { list.push(lot(q[0], alongU ? uc + q[1] : uc, alongU ? vc : vc + q[1], CITY[q[0]][2])); });
          return;
        }
        k = 2;
      }
      if (k === 2) {                             // 나무 광장 — 뒤쪽(화면 위) 가장자리에 서로 띄워
        var n = Math.max(2, Math.min(4, Math.round(du / .25)));
        for (var t = 0; t < n; t++) {
          var T = TREES[Math.floor(hash(uc + t, vc, 31) * TREES.length)], tw = T[1] * (.85 + hash(t, uc, vc) * .3);
          list.push(lot(T[0], U0 + (t + .5) * du / n, V1 - .14, tw));
        }
      }
      // k === 1: 빈 필지
    }
    for (var i = 0; i + 1 < eu.length; i++) for (var j = 0; j + 1 < ev.length; j++) {
      var U0 = eu[i][0] + HALF[eu[i][1]] + M, U1 = eu[i + 1][0] - HALF[eu[i + 1][1]] - M;
      var V0 = ev[j][0] + HALF[ev[j][1]] + M, V1 = ev[j + 1][0] - HALF[ev[j + 1][1]] - M;
      var uc = (U0 + U1) / 2, vc = (V0 + V1) / 2, du = U1 - U0, dv = V1 - V0, cells = [];
      for (var u = Math.ceil(U0); u <= U1; u++) for (var v = Math.ceil(V0); v <= V1; v++) cells.push([u, v]);
      if (!cells.length || !seen(uc, vc) || cells.some(function (c) { return inSite(c[0], c[1], 0); })) continue;
      // 현장 앞쪽(화면 아래) 블록에는 높은 건물을 세우지 않는다. 왼쪽 앞을 보는 단말기 현장 앞은 비운다
      var front = cells.some(function (c) { return inSite(c[0] - 1, c[1], 0) || inSite(c[0], c[1] + 1, 0) || inSite(c[0] - 1, c[1] + 1, 0); });
      var faceL = cells.some(function (c) { return SITES.some(function (S) { return S.kind !== 'cont' && S.cells.some(function (q) { return Math.abs(q[0] - c[0]) <= 1 && q[1] === c[1] + 1; }); }); });
      if (faceL) continue;
      // 넓은 블록은 필지(칸 하나 크기)로 나눈다. 가끔은 필지 둘을 다 쓰는 긴 건물 하나
      var nu = du > 1 ? 2 : 1, nv = dv > 1 ? 2 : 1, G = .06, lu = (du - (nu - 1) * G) / nu, lv = (dv - (nv - 1) * G) / nv;
      if (!front && nu * nv === 2 && hash(uc, vc, 7) < .35) {
        var wide = BIG.filter(function (id) { return fits(id, du, dv) && !fits(id, lu, lv); });
        if (wide.length) { var wd = pick(wide, hash(uc, vc, 8)); list.push(lot(wd, uc, vc, CITY[wd][2])); continue; }
      }
      for (var pu = 0; pu < nu; pu++) for (var pv = 0; pv < nv; pv++)
        fill(U0 + pu * (lu + G), V0 + pv * (lv + G), lu, lv, front);
    }
    return list;
  }
  // 현장 바닥: 칸 모양대로(ㄱ자 · 긴 네모 · 네모) 색만 바꾼다
  function plateSVG(S) {
    // 현장은 바닥 색만 바꾼다(입체 판 없음): 테두리 띠 위에 옅은 하늘색. 이웃 칸 쪽은 겹쳐 이음매가 없다
    var set = {}, m = .42, r = .08, ov = .25, ring = '', fill = '';
    S.cells.forEach(function (c) { set[c[0] + ',' + c[1]] = 1; });
    S.cells.forEach(function (c) {
      var u = c[0], v = c[1];
      var u0 = u - (set[(u - 1) + ',' + v] ? .5 + ov : m), u1 = u + (set[(u + 1) + ',' + v] ? .5 + ov : m);
      var v0 = v - (set[u + ',' + (v - 1)] ? .5 + ov : m), v1 = v + (set[u + ',' + (v + 1)] ? .5 + ov : m);
      ring += rr('', u0, v0, u1, v1, r);
      fill += rr('', u0 + .03, v0 + .03, u1 - .03, v1 - .03, r * .7);
    });
    return '<g class="p-ring" transform="' + ISO + '">' + ring + '</g><g class="p-top" transform="' + ISO + '">' + fill + '</g>';
  }
  function svgEl(cls, html, bx) {             // bx: [x, y, w, h] 그릴 영역. 없으면 지도 전체
    bx = bx || BOUND;
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('class', cls); s.setAttribute('viewBox', bx.join(' '));
    s.innerHTML = html;
    place(s, bx[0], bx[1], bx[2]); s.style.height = cq(bx[3]);
    return s;
  }
  // 확대 창은 현장 하나 둘레만 그린다 — 지도 전체 크기 그림을 3.7배로 들고 있으면 폰이 매 프레임 큰 판을 다시 붙여 끊겼다
  var ZR = [430, 390];
  function zbox(i) { var T = SITES[i].term; return [T[0] - ZR[0], T[1] - ZR[1], ZR[0] * 2, ZR[1] * 2]; }
  function nearSite(i) { return function (u, v) { var p = iso(u, v), T = SITES[i].term; return Math.abs(p[0] - T[0]) < 420 && Math.abs(p[1] - T[1]) < 380; }; }
  function nearTermI(i, sp) { var T = SITES[i].term; return Math.abs(sp.x + sp.w / 2 - T[0]) < 260 && Math.abs(sp.base - T[1]) < 300; }

  // 지도 바닥은 요소 수천 개(블록 · 보도 · 횡단보도 · 그림자)라, 한 장의 그림(<img>)으로 묶어 넣는다 — 폰에서 매 프레임
  // 스타일 · 그리기에 드는 몫이 크게 준다. 그림 안에는 바깥 CSS 가 닿지 않아 색을 그림 안에 적는다
  var MAPCSS = '.g-road{fill:#E4EBF2}.g-walk{fill:#F3F6F9}.g-zebra{fill:#fff}.g-block{fill:#FBFCFE}' +
    '.g-dash{fill:none;stroke:#fff;stroke-width:2.4;stroke-linecap:round;stroke-dasharray:10 16}.g-shd{fill:#3F6491;opacity:.22}';
  function mapImg(html) {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + BOUND.join(' ') + '" width="' + BOUND[2] + '" height="' + BOUND[3] + '"><style>' + MAPCSS + '</style>' + html + '</svg>';
    var e = document.createElement('img');
    e.className = 'g-map'; e.alt = ''; e.decoding = 'async';
    e.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    place(e, BOUND[0], BOUND[1], BOUND[2]); e.style.height = cq(BOUND[3]);
    return e;
  }

  // ── 무대 짓기 ─────────────────────────────────────────
  // 바닥용 · 확대용 두 벌. 지도 전체(.hx-world)를 옮겨 현장을 확대 창 아래로 데려온다
  stage.textContent = '';
  var scene = div('hx-scene'), zoom = div('hx-zoom'), zscene = div('hx-scene'), marks = div('hx-marks'), lens = div('hx-loupe');
  zoom.appendChild(zscene);
  var ZM = 3.7, ZS = ZM * MZ;                    // 확대 창 배율(바깥 지도 대비)과, 지도 그림 기준의 전체 배율
  // 확대 장면은 배율(transform: scale)로 키우지 않고, 처음부터 ZS 배 넓은 「크기 기준 상자」로 만든다.
  // 안쪽의 모든 자리 · 크기가 cqw 라서 이 상자 너비를 따라 ZS 배로 커진다 — 진짜 크기로 배치되니 그 크기로 그려진다.
  // scale 로 키우면 iOS 사파리가 안쪽 지도가 움직이는 동안 작은 해상도로 그린 그림을 늘려 써서, 확대 창 안만 간헐적으로 픽셀처럼 깨졌다
  zscene.style.right = zscene.style.bottom = 'auto'; zscene.style.width = (100 * ZS).toFixed(3) + 'cqw';
  zscene.style.height = '0'; zscene.style.containerType = 'inline-size';
  // 확대 창 · 테는 크기를 한 번 정해 두고 매 프레임 transform 으로만 옮기고 줄인다 — 자리를 다시 재거나 칠하지 않게
  zoom.style.width = zoom.style.height = cq(LOUPE * 2);
  lens.style.left = lens.style.top = '0'; lens.style.width = lens.style.height = cq(LOUPE * 2);
  var MAP = mapSVG(), PROPS = cityProps(),
    SHMAP = '<defs>' + SHDEF + '</defs><g class="g-shd" filter="url(#hxShd)">' + PROPS.map(function (pr) { return pr.shd; }).join('') + '</g>', worlds = [], zgroups = [], carEls = [], sitesEls = SITES.map(function () { return []; });
  [scene, zscene].forEach(function (layer) {
    var wrap = div('hx-ground'), world = div('hx-world');
    // 바깥 지도는 한 장 그림으로. 확대 창은 3.7배라 같은 그림이면 폰(iOS)이 감당 못 할 만큼 커져 비거나 깨졌다 —
    // 현장 둘레 바닥만 담은 벡터(SVG)로 넣어 보이는 자리만 그리게 한다
    function prop(pr, to) {
      var C = CITY[pr.id], e = img('city-' + pr.id + '.webp', C[0], C[1], 'prop');
      place(e, pr.x, pr.y, pr.w);
      e.style.zIndex = String(Math.round(pr.base + 3000));
      to.appendChild(e);
    }
    if (layer === scene) { world.appendChild(mapImg(MAP + SHMAP)); PROPS.forEach(function (pr) { prop(pr, world); }); }
    else SITES.forEach(function (S, si) {
      // 확대 창 — 현장마다 한 묶음(바닥 · 그림자 · 둘레 건물 · 현장). 지금 현장(과 떠나는 현장)만 켠다
      var g = div('hx-zs'), bx = zbox(si), near = PROPS.filter(function (pr) { return nearTermI(si, pr); });
      g.appendChild(svgEl('g-map', mapSVG(nearSite(si), bx) + '<defs>' + SHDEF.replace('hxShd', 'hxShdZ' + si) + '</defs><g class="g-shd" filter="url(#hxShdZ' + si + ')">' +
        near.map(function (pr) { return pr.shd; }).join('') + '</g>', bx));
      near.forEach(function (pr) { prop(pr, g); });
      world.appendChild(g); zgroups.push(g);
    });
    var cl = ROUTES.map(function (R) {
      var C = CARIMG[R.img], e = img('car-' + (R.img + 1) + '.webp', C[0], C[1], 'car' + (R.alongV ? '' : ' is-flip'));
      e.style.width = cq(C[2]);
      var sh = div('car-shd');
      sh.style.width = cq(C[2] * 1.05); sh.style.height = cq(C[2] * .5); sh.style.zIndex = '1000';
      world.appendChild(sh); world.appendChild(e);
      return [e, sh];
    });
    carEls.push(cl);
    SITES.forEach(function (S, si) {
      var box = div('hx-site'), parts = { box: box, walkers: [] }, zb = layer === zscene ? zbox(si) : null;
      // 바닥 판(판정 때 빛이 번진다)과 부품 그림자(배경 부품과 똑같이 기울어진 상자 그림자)를 따로 둔다
      box.appendChild(svgEl('plate', plateSVG(S), zb));
      box.appendChild(svgEl('plate is-shd', '<defs>' + SHDEF.replace('hxShd', 'hxShdS' + si) + '</defs><g class="g-shd" filter="url(#hxShdS' + si + ')">' + S.items.filter(function (it) { return it[0] !== 'hand'; }).map(function (it) {
        return boxShadow(spot(it[0], it[1], it[2], it[3]), SFOOT[it[0]] || .62);
      }).join('') + '</g>', zb));
      S.items.forEach(function (it) {
        if (it[0] === 'hand') return;
        var sp = spot(it[0], it[1], it[2], it[3]), e = img(it[0] + '.webp', SPR[it[0]][0], SPR[it[0]][1], 'it');
        place(e, sp.x, sp.y, sp.w);
        e.style.zIndex = String(Math.round(sp.base + 3000));
        box.appendChild(e);
      });
      function man(cls, names) {
        var w = div('hx-man ' + cls);
        names.forEach(function (n) { w.appendChild(img('man-' + n + '.webp', 155, 269, n)); });
        return w;
      }
      for (var i = 0; i < 3; i++) {
        var w = man('', ['wf1', 'wf2', 'wf3', 'wf4', 'wb1', 'wb2', 'wb3', 'wb4']);
        place(w, 0, 0, MW);
        box.appendChild(w); parts.walkers.push(w);
      }
      var wc = S.items[S.wall], wsp = spot(wc[0], wc[1], wc[2], wc[3]), wz = Math.round(wsp.base + 3000);
      if (S.kind === 'hand') {                  // 휴대형 — 단말기를 든 관리자
        var hold = man('is-hold1', ['hold1', 'hold2']);
        place(hold, wsp.x, wsp.y, wsp.w); hold.style.zIndex = String(wz);
        box.appendChild(hold); parts.holder = hold;
      }
      if (S.ok) {
        // 단말기는 그림에 그려져 있다(컨테이너 벽 · 출입구 기둥 · 이동형 가방 · 관리자 손). 카드를 대면 그 화면만 켜진다
        // 켜진 화면은 단말기 그림에서 화면 자리만 오려 만든 같은 크기 그림 — 단말기 그림과 똑같이 놓아 어느 기기에서도 화면에 붙는다
        // (화면 사각형을 계산으로 비틀어 얹으면 확대 창 3.7배에서 반올림 차이가 커져 어긋났다)
        var term = TERMON[wc[0]] ? img(wc[0] + '-on.webp', SPR[wc[0]][0], SPR[wc[0]][1], 'hx-term') : div('hx-term');
        if (TERMON[wc[0]]) place(term, wsp.x, wsp.y, wsp.w);
        else term.style.display = 'none';       // 관리자 손 단말기는 화면이 이쪽을 보지 않는다 — 배지만
        term.style.zIndex = String(wz + 1);
        var tap;
        if (S.kind === 'cont') {                // 컨테이너 벽(오른쪽 앞을 본다) — 왼쪽 위를 보고 카드를 드는 그림
          tap = div('hx-man is-card'); tap.appendChild(img('man-card.webp', 140, 258, 'card'));
          place(tap, S.term[0] + 1, S.term[1] - 6, 12); tap.style.zIndex = String(wz + 2);
        } else {                                // 왼쪽 앞을 보는 단말기 — 오른쪽 위를 보고 카드를 드는 그림을 그 앞에
          tap = man('is-tap1', ['tap1', 'tap2']);
          var tx = S.term[0] - .871 * MW, ty = S.term[1] - .138 * MH, tz;
          if (S.kind === 'port') {                // 이동형 가방은 화면이 가운데 — 몸이 가방을 가리지 않게 왼쪽 옆에 서서 뚜껑 너머로 손을 뻗는다
            tx -= wsp.w * .2; ty -= 1.5; tz = wz - 1;
          } else tz = Math.round(ty + MH + 3000);
          place(tap, tx, ty, MW); tap.style.zIndex = String(tz);
        }
        box.appendChild(term); box.appendChild(tap);
        parts.term = term; parts.tapper = tap;
      }
      (zb ? zgroups[si] : world).appendChild(box);
      sitesEls[si].push(parts);
    });
    wrap.appendChild(world); layer.appendChild(wrap);
    worlds.push(world);
  });
  var markEls = SITES.map(function (S) {
    var m = div('hx-mark ' + (S.ok ? 'is-ok' : 'is-no'));
    // 통과 · 적발 배지는 한 장에서 함께 만든 짝 — 같은 말풍선 모양 · 각도 · 재질, 기호도 같은 크기 · 굵기. 적발은 「-₩」(가로줄 하나)
    m.appendChild(img(S.ok ? 'badge-ok.webp' : 'badge-won.webp', S.ok ? 408 : 412, S.ok ? 415 : 416, 'bdg'));
    marks.appendChild(m);
    return m;
  });
  // 확대 창 안 그림은 비동기 해독(decoding=async)을 끈다 — 폰(iOS)이 확대된 크기로 다시 해독하는 동안 작은 그림을
  // 늘려 보여 줘서, 몇 프레임마다 계단처럼 깨져 보였다(사용자 녹화). 미리 한 번 해독해 두기도 한다
  Array.prototype.forEach.call(zscene.querySelectorAll('img'), function (e) {
    e.decoding = 'sync';
    if (e.decode) e.decode().catch(function () {});
  });
  stage.appendChild(scene); stage.appendChild(zoom); stage.appendChild(lens); stage.appendChild(marks);

  // ── 한 순간 ───────────────────────────────────────────
  function frame(t) {
    var traw = t;
    t = mod(t, LOOP);
    var k = Math.floor(t / SEG), ti = t - k * SEG, prev = mod(k - 1, N);
    // 찾는 움직임 — 멈추지 않고 곧장 다음 현장으로 가되, 지도는 길 옆으로 휘어 돌아가고 확대 창도 반대쪽으로 기웃했다 돌아온다
    var A = SITES[prev].term, B = SITES[k].term, dx = B[0] - A[0], dy = B[1] - A[1], dl = Math.hypot(dx, dy) || 1;
    var sd = k % 2 ? 1 : -1, px = -dy / dl * 60 * sd, py = dx / dl * 34 * sd;
    var m = inout(ti / MOVE), arc = ti < MOVE ? Math.sin(m * Math.PI) : 0;
    var zin = ti < MOVE ? 1 - arc * .9 : 1;                                          // 옮기는 동안 확대 창을 조금 줄였다가 도착하면 다시 키운다
    var cx = A[0] + dx * m + px * arc, cy = A[1] + dy * m + py * arc;
    var lx = LX - px * .8 * arc, ly = LY - py * .5 * arc;
    if (ti > MOVE && ti < MOVE + SCAN) {
      var a = (ti - MOVE) / SCAN * Math.PI * 2, e = Math.sin((ti - MOVE) / SCAN * Math.PI);
      lx += Math.cos(a) * 3 * e; ly += Math.sin(a) * 2 * e;
    }
    var sj = ti - MOVE - SCAN, alert = !SITES[k].ok && sj >= 0;
    if (alert && sj < SHAKE) lx += Math.sin(sj / SHAKE * Math.PI * 7) * (1 - sj / SHAKE) * 9;
    stage.classList.toggle('is-alert', alert);
    // 현장 묶음은 하나만 켠다. 바꾸는 건 확대 창이 다 사라진 옮김 한가운데에서
    for (var zi = 0; zi < N; zi++) {
      var zon = zi === (ti < MOVE * .5 ? prev : k);
      if (zgroups[zi].hidden === zon) zgroups[zi].hidden = !zon;
    }
    var ox = LX - cx * MZ, oy = LY - cy * MZ;      // 지도 → 무대 옮김(확대 창 자리를 중심으로 MZ 배)
    worlds[0].style.transform = 'translate(' + cq(ox + 1000) + ',' + cq(oy + 600) + ') scale(' + MZ + ')';
    // 확대 창 자리 · 크기 · 배율은 그 요소에만 바로 쓴다. 무대(--lx 같은 변수)에 걸면 물려받는 수천 개 요소의
    // 스타일을 매 프레임 다시 계산해서, 폰에서 프레임이 끊겼다
    var lr = LOUPE * (.8 + .2 * zin), lt = 'translate(' + cq(lx - LOUPE) + ',' + cq(ly - LOUPE) + ') scale(' + (lr / LOUPE).toFixed(4) + ')';
    // 확대 장면의 배율 · 기준점은 처음 한 번 정해 두고 다시 건드리지 않는다(아래 ZS). 기준점(확대 창 자리)을 매 프레임 바꾸면
    // iOS 사파리가 그 층을 「움직이는 중」으로 보고 낮은 해상도로 그려 늘려 써서, 확대 창 안만 간헐적으로 픽셀처럼 깨졌다.
    // 대신 확대 창 자리만큼의 차이를 안쪽 지도의 옮김(translate)에 접어 넣는다 — 바깥 지도의 L + 3.7 × (점 - L) 과 같은 자리
    // (지도는 .hx-ground 안에 있어 -1000u · -600u 만큼 밀려 있다 — 그 몫은 배율 밖에서 되돌린다)
    // 확대 창 상자가 (lx - LOUPE, ly - LOUPE) 에 놓이므로 그만큼 안쪽 지도를 되돌린다
    var zx = (LOUPE - ZM * lx + ZM * ox) / ZS + 1000, zy = (LOUPE - ZM * ly + ZM * oy) / ZS + 600;
    worlds[1].style.transform = 'translate(' + cq(zx) + ',' + cq(zy) + ')';
    // 옮겨 가는 동안은 확대 장면을 걷어 렌즈 너머 바깥 지도가 비치게 — 현장 둘레 밖은 확대 장면에 담지 않아 비어 보이므로
    var zo = clamp((zin - .35) / .6);
    zoom.style.opacity = zo.toFixed(3); zoom.style.visibility = zo > 0 ? '' : 'hidden'; zoom.style.transform = lt;
    lens.style.transform = lt;

    ROUTES.forEach(function (R, ri) {
      var f = mod(traw * CARSPD / Math.abs(R.b - R.a) + R.ph, 1), along = R.a + (R.b - R.a) * f;
      var p = R.alongV ? iso(R.fix, along) : iso(along, R.fix), C = CARIMG[R.img], hgt = C[2] * C[1] / C[0];
      var op = Math.min(1, f / .06, (1 - f) / .06).toFixed(3), z = String(Math.round(p[1] + 3000));
      // 확대 창의 차는 지금 현장 둘레에 있을 때만 — 멀리 있는 차까지 들고 있으면 확대 층이 지도 전체 크기로 커진다
      var T = SITES[k].term, zfar = Math.abs(p[0] - T[0]) > ZR[0] + 40 || Math.abs(p[1] - T[1]) > ZR[1] + 40;
      carEls.forEach(function (L, li) {
        var e = L[ri][0], sh = L[ri][1];
        if (li === 1) { var hd = zfar; if (e.hidden !== hd) { e.hidden = sh.hidden = hd; } if (hd) return; }
        move(e, p[0] - C[2] / 2, p[1] - hgt * .78, e.classList.contains('is-flip') ? ' scaleX(-1)' : ''); e.style.zIndex = z; e.style.opacity = op;
        move(sh, p[0] - C[2] * .42, p[1] - C[2] * .3); sh.style.opacity = op;
      });
    });
    for (var i = 0; i < N; i++) {
      var S = SITES[i];
      // 판정 — 지금 현장은 판정 뒤부터, 바로 앞 현장은 지도가 떠나는 동안 잦아든다
      var pB = 0, pQ = 0, mo = 0, judging = false;
      if (i === k && sj >= 0) {
        var since = sj - (S.ok ? 0 : SHAKE);
        if (since >= 0) { pB = backOut(since / .45); pQ = S.ok ? clamp((since - .35) / .5) : backOut((since - .15) / .55); mo = 1; }   // 적발: 배지 뒤 빨간 빛이 잦아든다
        judging = true;
      } else if (i === prev && ti < MOVE) { pB = 1; pQ = 1; mo = 1 - clamp(ti / (MOVE * .35)); }
      var ph = i * 1.7;
      sitesEls[i].forEach(function (parts) {
        parts.box.classList.toggle('is-caught', mo > 0 && !S.ok);
        parts.box.classList.toggle('is-pass', mo > 0 && S.ok);
        parts.walkers.forEach(function (w, wi) {
          // 끝에서 잠깐 섰다가 되돌아온다. 걸음 그림(4장)은 걸은 거리로 넘긴다 — 발이 미끄러지지 않게
          var W = S.walks[wi], du = W[1][0] - W[0][0], dv = W[1][1] - W[0][1], d = Math.hypot(du, dv) || .01;
          var go = d / WALKV, rest = .7 + wi * .3, per = 2 * (go + rest), x = mod(t + ph * 1.3 + wi * 2.1, per);
          var fwd, f, moving = true, along;
          if (x < rest) { fwd = true; f = 0; moving = false; along = 0; }
          else if (x < rest + go) { fwd = true; f = (x - rest) / go; along = x - rest; }
          else if (x < 2 * rest + go) { fwd = false; f = 1; moving = false; along = 0; }
          else { fwd = false; f = 1 - (x - 2 * rest - go) / go; along = x - 2 * rest - go; }
          var pu = W[0][0] + du * f, pv = W[0][1] + dv * f, p = iso(pu, pv);
          var up = (du - dv) < 0;                                   // 끝점 B 가 화면 위쪽이면 B 로 갈 때 뒷모습
          var back = up ? fwd : !fwd;
          if (!moving) back = up ? !fwd : fwd;                      // 서 있을 땐 다음에 갈 쪽을 본다
          var fi = moving ? Math.floor(along * WALKV * GRID / 5.5) % 4 : 1;
          w.className = 'hx-man is-' + (back ? 'wb' : 'wf') + (fi + 1);
          move(w, p[0] - MW * .52, p[1] - MH + KS);
          w.style.zIndex = String(Math.round(p[1] + 3000));
        });
        if (parts.term) {
          var c = mod(t + ph, 2.4), on = c > 1.2 && c < 1.9;
          parts.term.classList.toggle('is-on', on || judging);
          var lift = (c > .95 && c < 1.9) || judging;
          if (S.kind === 'cont') parts.tapper.style.transform = 'translateY(' + cq(c > 1 && c < 1.3 ? -2 : 0) + ')';
          else parts.tapper.className = 'hx-man is-tap' + (lift ? 2 : 1);
          if (parts.holder) parts.holder.className = 'hx-man is-hold' + ((c > .7 && c < 2) || judging ? 2 : 1);
        }
      });
      var ms = markEls[i].style;
      ms.display = mo > .001 ? '' : 'none';
      if (mo > .001) {
        place(markEls[i], S.mark[0] * MZ + ox, S.mark[1] * MZ + oy);
        ms.opacity = mo.toFixed(3);
        ms.setProperty('--p', pB.toFixed(3));
        ms.setProperty('--q', pQ.toFixed(3));
      }
    }
  }

  stage.classList.add('is-live');
  var T0 = MOVE + SCAN + SHAKE + .5;              // 첫 현장이 막 적발된 순간
  if (q) { frame(T0 + parseFloat(q[1])); return; }
  if (reduce) { frame(T0 + .4); return; }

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
