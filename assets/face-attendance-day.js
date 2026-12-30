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
  var wrap = box.closest('.fd-wrap'), pin = box.closest('.fd-pin') || box, phone = matchMedia('(max-width: 860px)');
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
  // 폰: 묶음마다 멈춘다 — 빠르게 튕겨도 한 번에 한 묶음씩. 셋째 묶음에서 한 번 더 넘기면(첫째에서 거꾸로 넘기면) 그대로 빠져나간다
  if (steps && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var idx = -1, lastY = scrollY, busy = 0, busySnap = false, acc = 0, ty = null;
    var pass = 0;                                      // 페이지 안 링크(#quote 등)로 이동하는 중에는 붙잡지 않고 지나간다
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (a && a.getAttribute('href').length > 1) { pass = Date.now() + 2500; idx = -1; }
    }, true);
    addEventListener('hashchange', function () { pass = Date.now() + 2500; idx = -1; });
    if ('onscrollend' in window) addEventListener('scrollend', function () { if (pass) { pass = 0; lastY = scrollY; } });
    function stops() {                                 // 묶음 k 구간 한가운데에 해당하는 스크롤 위치
      var is = steps.querySelectorAll('i'), out = [];
      var top = parseFloat(getComputedStyle(pin).top) || 0, pinH = pin.offsetHeight;
      for (var k = 0; k < is.length; k++) {
        var r = is[k].getBoundingClientRect();
        out.push(Math.round(scrollY + r.top - (top + pinH) + r.height / 2));
      }
      return out;
    }
    function go(y, smooth, hold) { busy = Date.now() + (hold || (smooth ? 650 : 80)); scrollTo({ top: y, behavior: smooth ? 'smooth' : 'instant' }); }   // html 이 scroll-behavior:smooth 라 auto 는 부드럽게 간다 — instant 로
    function step(dir, touch) {
      if (Date.now() < busy) return;
      busySnap = false;
      var P = stops(), n = idx + dir;
      if (n < 0 || n >= P.length) {                    // 빠져나간다 — 손가락이면 그대로 손가락을 따라가게 놓아 준다
        idx = -1;
        if (!touch) go(P[dir > 0 ? P.length - 1 : 0] + dir * Math.round(innerHeight * .35), true);
        return;
      }
      idx = n; go(P[n], false, 420);                 // 화면은 고정돼 있어 바로 옮긴다 — 보이는 변화는 글 · 애니메이션 교차뿐
    }
    addEventListener('scroll', function () {
      if (!phone.matches || Date.now() < pass) { idx = -1; lastY = scrollY; return; }
      var y = scrollY, P = stops();
      if (idx < 0) {                                   // 들어오는 순간 가장 가까운 끝 묶음에서 붙잡는다
        var jump = Math.abs(y - lastY) > innerHeight * 1.5;   // 한 번에 멀리 건너뛴 경우(링크 · 맨 위로)는 붙잡지 않는다
        if (jump) {}
        else if (lastY < P[0] && y >= P[0]) { idx = 0; busySnap = true; moved = true; go(P[0], false, 700); }          // 붙잡은 뒤 같은 튕김의 나머지는 흘려보낸다
        else if (lastY > P[P.length - 1] && y <= P[P.length - 1]) { idx = P.length - 1; busySnap = true; moved = true; go(P[idx], false, 700); }
      } else if (Math.abs(y - P[idx]) > 2 && (Date.now() > busy || busySnap)) {
        if (y < P[0] - innerHeight * .3 || y > P[P.length - 1] + innerHeight * .3) idx = -1;   // 스크롤바 등으로 멀리 나갔다
        else scrollTo({ top: P[idx], behavior: 'instant' });
      }
      lastY = scrollY;
    }, { passive: true });
    addEventListener('wheel', function (e) {
      if (idx < 0 || !phone.matches) return;
      e.preventDefault(); acc += e.deltaY;
      if (Math.abs(acc) > 40) { step(acc > 0 ? 1 : -1); acc = 0; }
    }, { passive: false });
    // 손가락이 조금만 움직여도(18px) 그 자리에서 바로 넘긴다 — 떼기를 기다리지 않는다. 한 번 쓸 때 한 묶음
    var moved = false;
    addEventListener('touchstart', function (e) { ty = e.touches[0].clientY; moved = false; }, { passive: true });
    addEventListener('touchmove', function (e) {
      if (idx < 0 || !phone.matches || ty == null) return;
      e.preventDefault();
      var dy = ty - e.touches[0].clientY;
      if (!moved && Math.abs(dy) > 18) { moved = true; busy = 0; step(dy > 0 ? 1 : -1, true); }
    }, { passive: false });
    addEventListener('touchend', function () { ty = null; }, { passive: true });
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  update();
})();
