/* 근로자의 하루 — 스크롤을 따라 세로 시간선이 차오르고(--p), 선이 지나간 시각의 카드가 켜진다(.is-on) */
(function () {
  var box = document.getElementById('fdDay');
  if (!box) return;
  var items = [].slice.call(box.querySelectorAll('.fd-dy'));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    box.style.setProperty('--p', 1);
    items.forEach(function (li) { li.classList.add('is-on'); });
    return;
  }
  var ticking = false;
  function update() {
    ticking = false;
    var vh = innerHeight, mark = vh * 0.62;            // 화면 위에서 62% 높이가 「지금」 선
    var r = box.getBoundingClientRect();
    var p = Math.min(1, Math.max(0, (mark - r.top) / r.height));
    box.style.setProperty('--p', p.toFixed(4));
    items.forEach(function (li) {
      if (li.getBoundingClientRect().top + 14 <= mark) li.classList.add('is-on');   // 한 번 켜지면 그대로
    });
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  update();
})();

/* 수기 명부 vs 안면인식 — 화면에 들어오면 한 번 켜고(.is-in), 현장 인원 숫자를 센다 */
(function () {
  var box = document.getElementById('fdCmp');
  if (!box) return;
  var num = document.getElementById('fdCmpN'), TARGET = 23;
  function run() {
    box.classList.add('is-in');
    if (!num) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { num.textContent = TARGET; return; }
    var t0 = performance.now();
    (function step(t) {
      var k = Math.min(1, (t - t0) / 1100);
      num.textContent = Math.round(TARGET * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }
  if (!('IntersectionObserver' in window)) { run(); return; }
  var io = new IntersectionObserver(function (es) {
    if (es[0].isIntersecting) { run(); io.disconnect(); }
  }, { threshold: 0.35 });
  io.observe(box);
})();
