/* 한 흐름 — 스크롤을 따라 세로 시간선이 차오르고(--p), 선이 지나간 묶음이 켜진다(.is-on).
   지금 묶음(선에 가장 가까이 지나간 것)의 그림을 왼쪽에 띄운다(.fd-dy-art.is-cur).
   그림 안의 오브젝트 판(.fd-spr, 10×7 칸 67장)은 묶음이 바뀔 때마다 처음부터 한 번 재생하고 마지막 장에 선다. */
(function () {
  var box = document.getElementById('fdDay');
  if (!box) return;
  var items = [].slice.call(box.querySelectorAll(':scope > .fd-dy'));
  var arts = [].slice.call(document.querySelectorAll('.fd-dy-art'));
  var SPR = { cols: 10, rows: 7, n: 67, fps: 30 };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function frame(el, f) {
    var c = f % SPR.cols, r = Math.floor(f / SPR.cols);
    el.style.backgroundPosition = (c / (SPR.cols - 1) * 100).toFixed(3) + '% ' + (r / (SPR.rows - 1) * 100).toFixed(3) + '%';
  }
  var cur = -1, playing = 0;
  function show(n) {
    if (n === cur) return; cur = n;
    arts.forEach(function (a, i) { a.classList.toggle('is-cur', i === n); });
    var sp = arts[n] ? [].slice.call(arts[n].querySelectorAll('.fd-spr')) : [];
    if (!sp.length) return;
    if (reduce) { sp.forEach(function (e) { frame(e, SPR.n - 1); }); return; }
    var id = ++playing, t0 = performance.now();
    (function step(t) {
      if (id !== playing) return;
      var f = Math.min(SPR.n - 1, Math.floor((t - t0) / 1000 * SPR.fps));
      sp.forEach(function (e) { frame(e, f); });
      if (f < SPR.n - 1) requestAnimationFrame(step);
    })(t0);
  }
  if (reduce) {
    box.style.setProperty('--p', 1);
    items.forEach(function (li) { li.classList.add('is-on'); });
    show(0);
    return;
  }
  var ticking = false;
  function update() {
    ticking = false;
    var vh = innerHeight, mark = vh * 0.62;            // 화면 위에서 62% 높이가 「지금」 선
    var r = box.getBoundingClientRect();
    var p = Math.min(1, Math.max(0, (mark - r.top) / r.height));
    box.style.setProperty('--p', p.toFixed(4));
    var n = 0;
    items.forEach(function (li, i) {
      if (li.getBoundingClientRect().top + 14 <= mark) { li.classList.add('is-on'); n = i; }   // 한 번 켜지면 그대로
    });
    show(n);
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  update();
})();
