/* 한 흐름 — 스크롤을 따라 세로 시간선이 차오르고(--p), 선이 지나간 묶음의 점이 켜진다(.is-on).
   카드는 지금 묶음(.is-cur — 선을 마지막으로 지난 것)만 또렷하고 나머지는 흐리다.
   지금 묶음이 바뀌면 왼쪽 오브젝트에 알린다(#fdSym 에 fd:step — face-attendance-flow3d.js).
   묶음을 누르면(클릭 · Enter · Space) 그 묶음이 바로 지금 묶음이 되고, 화면도 「지금」 선까지 부드럽게 옮겨 스크롤과 어긋나지 않는다. */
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
  var ticking = false, hold = 0;
  function update() {
    ticking = false;
    if (Date.now() < hold) return;                     // 누른 직후 부드러운 스크롤 동안은 누른 묶음을 지킨다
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
  items.forEach(function (li, i) {
    li.setAttribute('tabindex', '0'); li.setAttribute('role', 'button');
    function pick() {
      items.forEach(function (x, k) { if (k <= i) x.classList.add('is-on'); });
      set(i); hold = Date.now() + 900;
      var y = scrollY + li.getBoundingClientRect().top - innerHeight * 0.62 + 30;
      scrollTo({ top: Math.max(0, y), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    li.addEventListener('click', pick);
    li.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
  });
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  update();
})();
