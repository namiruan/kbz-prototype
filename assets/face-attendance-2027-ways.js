/* 출퇴근 방식 스위치 — 앱 안면인식 ↔ 안면인식 단말기.
   화면에 보이면 4.5초마다 저절로 넘기고, 한 번 누르면 그 뒤로는 누른 대로 둔다.
   움직임 줄이기면 저절로 넘기지 않는다. */
(function () {
  var box = document.querySelector('.mode');
  if (!box) return;
  var tabs = box.querySelectorAll('[role="tab"]');
  var cur = 0, timer = null, touched = false;
  function go(i) {
    cur = i;
    box.setAttribute('data-i', i);
    tabs.forEach(function (t, k) {
      var on = k === i;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      var pane = document.getElementById(t.getAttribute('aria-controls'));
      pane.hidden = !on;
      pane.classList.toggle('is-on', on);
    });
  }
  tabs.forEach(function (t, k) {
    t.addEventListener('click', function () { touched = true; stop(); go(k); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault(); touched = true; stop();
        var n = (k + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
        go(n); tabs[n].focus();
      }
    });
  });
  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function start() { if (!timer && !touched) timer = setInterval(function () { go((cur + 1) % tabs.length); }, 4500); }
  go(0);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(function (es) { es[0].isIntersecting ? start() : stop(); }, { threshold: .35 }).observe(box);
})();
