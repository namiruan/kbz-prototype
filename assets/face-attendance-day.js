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

