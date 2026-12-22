/* 수기 명부 vs 김반장 — 세 항목(근태 · 공수 · 인원)을 차례로 돌며, 항목마다 수기 → 김반장으로 바꾼다.
   왼쪽 줄을 누르면 그 항목부터 다시 돈다. 화면 밖이면 멈춘다.
   움직임 줄이기면 저절로 돌지 않고 김반장 쪽을 보여 준다(줄을 누르면 그 항목으로). */
(function () {
  var sec = document.querySelector('.cv-sec[data-i]');
  if (!sec) return;
  var rows = sec.querySelectorAll('.cv-list li');
  var bars = sec.querySelectorAll('.cv-prog');
  var N = rows.length, T_B = 2000, T_A = 2800;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var i = 0, phase = 'before', t0 = 0, raf = 0, on = false;

  function show(n, ph) {
    i = n; phase = ph;
    sec.setAttribute('data-i', n);
    sec.setAttribute('data-ba', ph);
    for (var k = 0; k < rows.length; k++) rows[k].querySelector('.cv-row').setAttribute('aria-current', k === n ? 'true' : 'false');
  }
  function tick(now) {
    if (!on) return;
    var el = now - t0, all = T_B + T_A;
    if (phase === 'before' && el >= T_B) show(i, 'after');
    if (el >= all) { show((i + 1) % N, 'before'); t0 = now; el = 0; }
    for (var k = 0; k < bars.length; k++) bars[k].style.width = k === i ? (Math.min(el / all, 1) * 100).toFixed(1) + '%' : (k < i ? '100%' : '0');
    raf = requestAnimationFrame(tick);
  }
  function play() { if (on || reduce) return; on = true; t0 = performance.now(); show(i, 'before'); raf = requestAnimationFrame(tick); }
  function stop() { on = false; cancelAnimationFrame(raf); }

  for (var k = 0; k < rows.length; k++) (function (n) {
    rows[n].querySelector('.cv-row').addEventListener('click', function () {
      if (reduce) { show(n, 'after'); return; }
      show(n, 'before'); t0 = performance.now();
      if (!on) play();
    });
  })(k);

  if (reduce) { show(0, 'after'); return; }
  show(0, 'before');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { es[0].isIntersecting ? play() : stop(); }, { threshold: .4 }).observe(sec);
  } else play();
})();
