/* 한 흐름 — 스크롤을 따라 세로 시간선이 차오르고(--p), 선이 지나간 묶음의 점이 켜진다(.is-on).
   카드는 지금 묶음(.is-cur — 선을 마지막으로 지난 것)만 또렷하고 나머지는 흐리다.
   지금 묶음이 바뀌면 왼쪽 오브젝트에 알린다(#fdSym 에 fd:step — face-attendance-flow3d.js). */
(function () {
  var box = document.getElementById('fdDay');
  if (!box) return;
  var items = [].slice.call(box.querySelectorAll(':scope > .fd-dy'));
  var sym = document.getElementById('fdSym');
  var cur = -1;
  function set(n) {
    if (n === cur) return; cur = n;
    items.forEach(function (li, i) { li.classList.toggle('is-cur', i === n); });
    if (sym) sym.dispatchEvent(new CustomEvent('fd:step', { detail: n }));
  }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    box.style.setProperty('--p', 1);
    items.forEach(function (li) { li.classList.add('is-on'); });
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
      if (li.getBoundingClientRect().top + 14 <= mark) { li.classList.add('is-on'); n = i; }
    });
    set(n);
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  update();
})();
