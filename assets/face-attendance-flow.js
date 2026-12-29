/* 단말기 앞에서는 이렇게 — 오른쪽 네 단계 중 하나를 고르면 왼쪽 단말기 화면이 그 단계로 바뀐다.
   화면에 보이면 4초마다 저절로 넘기고, 한 번 누르면 그 뒤로는 누른 대로 둔다.
   움직임 줄이기면 저절로 넘기지 않는다. (face-attendance-2027-ways.js 와 같은 방식) */
(function () {
  var box = document.querySelector('.fd-flow');
  if (!box) return;
  var its = box.querySelectorAll('.fd-flow-list li'), scr = box.querySelectorAll('.fd-fs');
  var cur = 0, timer = null, touched = false, seen = false;
  function go(i, replay) {
    var same = i === cur && !replay;
    cur = i;
    box.classList.remove('is-tick'); void box.offsetWidth; if (timer) box.classList.add('is-tick');
    its.forEach(function (el, k) { el.classList.toggle('is-on', k === i); el.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    if (same) return;
    scr.forEach(function (el, k) {
      if (k === i && replay) { el.classList.remove('is-on'); void el.offsetWidth; }   // 보이기 시작할 때 처음부터 다시
      el.classList.toggle('is-on', k === i);
    });
  }
  function pick(k) { touched = true; stop(); go(k); }
  its.forEach(function (el, k) {
    el.addEventListener('click', function () { pick(k); });
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(k); } });
  });
  function stop() { if (timer) { clearInterval(timer); timer = null; } box.classList.remove('is-tick'); }
  function start() { if (!timer && !touched) { timer = setInterval(function () { go((cur + 1) % its.length); }, 4000); go(cur, seen ? false : (seen = true)); } }
  go(0, true);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(function (es) { es[0].isIntersecting ? start() : stop(); }, { threshold: .35 }).observe(box);
})();
