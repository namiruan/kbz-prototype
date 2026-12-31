/* 한 흐름 — 스크롤을 따라 세로 시간선이 차오르고(--p), 선이 지나간 묶음의 점이 켜진다(.is-on).
   카드는 지금 묶음(.is-cur — 선을 마지막으로 지난 것)만 또렷하고 나머지는 흐리다.
   지금 묶음이 바뀌면 왼쪽 오브젝트에 알린다(#fdSym 에 fd:step — face-attendance-flow3d.js).
   묶음을 누르면(클릭 · Enter · Space) 그 묶음이 바로 지금 묶음이 되고, 화면도 「지금」 선까지 부드럽게 옮겨 스크롤과 어긋나지 않는다. */
(function () {
  var box = document.getElementById('fdDay');
  if (!box) return;
  var items = [].slice.call(box.querySelectorAll(':scope > .fd-dy'));
  var sym = document.getElementById('fdSym');
  var dots = [].slice.call(document.querySelectorAll('#fdProg > i'));
  var wrap = box.closest('.fd-wrap'), pin = box.closest('.fd-pin') || box, phone = matchMedia('(max-width: 980px)')   /* CSS 의 .fd-fit 한 칸 접힘(980)과 같은 값이어야 한다 */;
  var steps = wrap.querySelector('.fd-steps');
  var cur = -1;
  function set(n) {
    if (n === cur) return; cur = n;
    items.forEach(function (li, i) { li.classList.toggle('is-cur', i === n); });
    dots.forEach(function (d, i) { d.classList.toggle('is-cur', i === n); d.classList.toggle('is-on', i < n); });
    if (dots.length > 1) dots[0].parentNode.style.setProperty('--n', n / (dots.length - 1));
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
    if (phone.matches && steps) {                               // 폰: 묶음이 한 칸에 겹쳐 있다 — 빈 줄(.fd-steps)을 지나는 만큼을 셋으로 나눠 고른다
      var wr = wrap.getBoundingClientRect(), olr = pin.getBoundingClientRect();   // 고정 덩어리 아래 끝
      var sr = steps.getBoundingClientRect(), total = sr.height || 1;       // 묶음마다 하나씩 둔 빈 줄(.fd-steps i) 전체
      var left = sr.bottom - olr.bottom;
      var q = Math.min(.999, Math.max(0, 1 - left / total));
      n = Math.floor(q * items.length);
      items.forEach(function (li, i) { li.classList.toggle('is-on', i <= n); });
    } else {
      items.forEach(function (li, i) {
        if (li.getBoundingClientRect().top + 14 <= mark) { li.classList.add('is-on'); n = i; }
      });
    }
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
  /* ⚠ 폰에서 묶음마다 스크롤을 붙잡던 장치를 걷었다(2026-12-30).
        멈출 자리는 .fd-steps i 의 60vh 에서 잰다. iOS 는 주소창이 접히며 화면 높이가
        바뀌는데(660 → 760), 그때 멈출 자리가 30 · 90 · 150px 씩 움직인다. 코드는 2px만
        어긋나도 되돌리게 돼 있어서, 되돌림이 주소창을 다시 펴고 → 자리가 또 움직이고 →
        다시 되돌리는 고리가 된다. 빠져나가는 조건(양 끝에서 30vh)은 그 되돌림 때문에
        닿지 못한다. touchmove 를 preventDefault 하던 것도 같이 걷었다 — 붙잡힌 동안에는
        손가락으로 아예 스크롤되지 않았다.
        지금은 붙잡지 않는다. 고정(position:sticky)과 .fd-steps 의 길이는 그대로라
        제목 · 오브젝트는 멈춰 있고 글만 바뀐다 — 보이는 것은 같고, 갇히지 않는다. */
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  update();
})();
