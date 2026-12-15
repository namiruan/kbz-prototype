/* 히어로 돋보기 점검 장면 — 끝없이 도는 현장 타일
   ─────────────────────────────────────────────────────────
   현장 타일 여섯 개(없음A · 있음 · 없음B 를 두 벌)가 대각선 길 위의 자리 --s 를
   따라 앞(0)에서 뒤(2)로 흐른다. 한 칸 움직이고(MOVE) 돋보기 밑(자리 1)에서
   멈춰(STEP-MOVE) 판정한다. 단말기 없는 현장은 「!」 배지와 고지서, 있는 현장은
   체크 배지. 판정은 타일이 뒤로 빠져 사라질 때까지 붙어 있고, 다시 앞에서
   들어올 때 떼어진다 — 그래서 이음매 없이 돈다(세 칸 = 한 바퀴).
   모든 모습은 시각 t 하나로 정해진다(frame(t)). ?t=초 를 붙이면 그 순간에 멈춘다.
   움직임 줄이기면 HTML 에 적어 둔 한 장면이 그대로 선다. */
(function () {
  'use strict';
  var hero = document.querySelector('.hero');
  var stage = hero && hero.querySelector('.hx-stage');
  if (!stage) return;

  var STEP = 3.0, MOVE = 1.1, N = 6;
  var T0 = MOVE + 1.0;                     // 첫 화면: 없음B 가 막 적발된 뒤
  var DIR = 'images/card-reader/hero/';
  var KINDS = [
    { img: 'site-none-a.webp', h: 372, ok: false },
    { img: 'site-ok.webp',     h: 365, ok: true  },
    { img: 'site-none-b.webp', h: 370, ok: false }
  ];
  var steps = hero.querySelectorAll('.hx-steps li');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var q = /[?&]t=([\d.]+)/.exec(location.search);
  if (reduce && !q) return;

  function el(tag, cls, src, w, h) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (src) { e.src = DIR + src; e.alt = ''; e.width = w; e.height = h; e.decoding = 'async'; }
    return e;
  }
  // 무대를 비우고 타일 여섯 벌(바닥 · 확대 · 배지)을 새로 놓는다
  var belts = stage.querySelectorAll('.hx-belt');
  var marks = stage.querySelector('.hx-marks');
  var items = [];
  [belts[0], belts[1], marks].forEach(function (b) { b.textContent = ''; });
  for (var i = 0; i < N; i++) {
    var k = KINDS[i % 3], it = { kind: k, nodes: [] };
    for (var b = 0; b < 2; b++) {
      var site = el('div', 'hx-site');
      site.appendChild(el('img', '', k.img, 426, k.h));
      belts[b].appendChild(site);
      it.nodes.push(site);
    }
    var mark = el('div', 'hx-mark ' + (k.ok ? 'is-ok' : 'is-no'));
    mark.appendChild(k.ok ? el('img', 'bdg', 'badge-ok.webp', 220, 221) : el('img', 'bdg', 'badge-warn.webp', 217, 246));
    if (!k.ok) mark.appendChild(el('img', 'ntc', 'notice.webp', 291, 270));
    marks.appendChild(mark);
    it.mark = mark;
    items.push(it);
  }

  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function inout(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function backOut(x) { var c = 1.7; x = clamp(x); return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }
  function mod(a, n) { return ((a % n) + n) % n; }

  var lastOn = -1;
  function frame(t) {
    var c = Math.floor(t / STEP), f = t - c * STEP;
    var m = f < MOVE ? inout(f / MOVE) : 1;
    var held = f >= MOVE ? f - MOVE : -1;     // 멈춘 뒤 지난 시간 (움직이는 중이면 -1)
    var judged = null;
    for (var i = 0; i < N; i++) {
      var it = items[i];
      var s = mod(i + c + m, N) - 2;          // -2 ~ 4, 보이는 곳은 -0.8 ~ 2.8
      var o = clamp((s + .8) / .5) * clamp((2.8 - s) / .5);
      var z = String(Math.round(100 - s * 10));
      it.nodes.forEach(function (n) {
        n.style.setProperty('--s', s.toFixed(4));
        n.style.setProperty('--o', o.toFixed(3));
        n.style.zIndex = z;
      });
      var ms = it.mark.style;
      ms.setProperty('--s', s.toFixed(4));
      ms.setProperty('--o', o.toFixed(3));
      ms.zIndex = z;
      // 판정: 자리 1 에 닿은 뒤로 붙어 있다. 막 닿았으면 튀어나오는 중
      var p = 0, qn = 0;
      if (s >= .9999) {
        var since = (s < 1.0001 && held >= 0) ? held : 9;
        p = backOut((since - .15) / .45);
        qn = clamp((since - .5) / .5);
        if (s < 2) judged = it;
      }
      ms.setProperty('--p', p.toFixed(3));
      ms.setProperty('--q', qn.toFixed(3));
    }
    // 돋보기는 6초 주기로 둥실 뜬다
    stage.style.setProperty('--by', (Math.sin(t * Math.PI / 3) * 6).toFixed(2));
    stage.style.setProperty('--br', (Math.sin(t * Math.PI / 3 + 1) * 1.2).toFixed(2));
    var on = judged ? (judged.kind.ok ? 1 : 0) : lastOn;
    if (on !== lastOn && on >= 0) {
      for (var k = 0; k < steps.length; k++) steps[k].classList.toggle('on', k === on);
      lastOn = on;
    }
  }

  if (q) { frame(T0 + parseFloat(q[1])); return; }

  var visible = true, running = false, t = T0, last = 0;
  function tick(now) {
    if (!running) return;
    if (last) t += Math.min(.1, (now - last) / 1000);   // 탭이 쉬다 와도 건너뛰지 않는다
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
