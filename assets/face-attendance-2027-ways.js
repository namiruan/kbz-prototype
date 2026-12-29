/* 출퇴근 방식 — 그림 한 장이 앱 ↔ 단말기로 바뀌고, 옆 두 설명 중 지금 쪽이 켜진다.
   화면에 보이면 4초마다 저절로 넘기고, 설명을 한 번 누르면 그 뒤로는 누른 대로 둔다.
   움직임 줄이기면 저절로 넘기지 않는다. */
(function () {
  var box = document.querySelector('.mode');
  if (!box) return;
  var its = box.querySelectorAll('.mode-it'), imgs = box.querySelectorAll('.mode-img');
  var cur = 0, timer = null, touched = false;
  function go(i) {
    cur = i;
    box.classList.remove('is-tick'); void box.offsetWidth; if (timer) box.classList.add('is-tick');
    its.forEach(function (el, k) { el.classList.toggle('is-on', k === i); el.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    imgs.forEach(function (el, k) { el.classList.toggle('is-on', k === i); });
  }
  function pick(k) { touched = true; stop(); go(k); }
  its.forEach(function (el, k) {
    el.addEventListener('click', function () { pick(k); });
    el.addEventListener('keydown', function (e) { if (e.target.closest('a')) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(k); } });
  });
  function stop() { if (timer) { clearInterval(timer); timer = null; } box.classList.remove('is-tick'); }
  function start() { if (!timer && !touched) { timer = setInterval(function () { go((cur + 1) % its.length); }, 4000); go(cur); } }
  go(0);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(function (es) { es[0].isIntersecting ? start() : stop(); }, { threshold: .35 }).observe(box);
})();
