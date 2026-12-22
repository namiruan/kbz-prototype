/* 추천 조합 마퀴 — 자동으로 흐르고, 손가락 · 마우스로 끌어 빠르게 넘기며(관성),
   타일을 누르면 그 타일이 '선택됨' 표시와 함께 멈춘다. 다시 누르거나 바깥을 누르면 다시 흐른다. */
(function () {
  var mq = document.querySelector('.combo-mq');
  var tr = mq && mq.querySelector('.combo-track');
  if (!tr) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  mq.classList.add('is-js');

  var x = 0, v = 0, speed = 0.45, half = 0, last = performance.now();
  var drag = false, sx = 0, sxPos = 0, moved = 0, lx = 0, lt = 0, picked = null, hover = false;
  function measure() { half = tr.scrollWidth / 2; }
  measure(); window.addEventListener('resize', measure);
  function wrap() { if (half <= 0) return; while (x <= -half) x += half; while (x > 0) x -= half; }

  function tick(t) {
    var dt = Math.min(48, t - last); last = t;
    if (!drag) {
      if (Math.abs(v) > 0.02) { x += v * dt; v *= Math.pow(0.94, dt / 16); }
      else { v = 0; if (!picked && !hover) x -= speed * dt / 16; }
    }
    wrap();
    tr.style.transform = 'translate3d(' + x + 'px,0,0)';
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  mq.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hover = true; });
  mq.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hover = false; });

  mq.addEventListener('pointerdown', function (e) {
    drag = true; moved = 0; v = 0; sx = lx = e.clientX; sxPos = x; lt = performance.now();
    mq.setPointerCapture(e.pointerId); mq.classList.add('is-drag');
  });
  mq.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var now = performance.now(), dx = e.clientX - lx;
    if (now > lt) v = dx / (now - lt);
    lx = e.clientX; lt = now;
    x = sxPos + (e.clientX - sx); moved = Math.max(moved, Math.abs(e.clientX - sx));
  });
  function up(e) {
    if (!drag) return; drag = false; mq.classList.remove('is-drag');
    if (performance.now() - lt > 80) v = 0;
    v = Math.max(-3, Math.min(3, v));
    if (moved < 6) {                                   /* 탭 = 고르기 / 풀기 */
      v = 0;
      var el = document.elementFromPoint(e.clientX, e.clientY);
      var cc = el && el.closest('.cc');
      if (cc && cc !== picked) select(cc); else select(null);
    }
  }
  mq.addEventListener('pointerup', up);
  mq.addEventListener('pointercancel', up);
  document.addEventListener('pointerdown', function (e) { if (picked && !mq.contains(e.target)) select(null); });

  function select(cc) {
    if (picked) picked.classList.remove('is-picked');
    picked = cc;
    if (cc) cc.classList.add('is-picked');
    mq.classList.toggle('is-paused', !!cc);
  }
})();
