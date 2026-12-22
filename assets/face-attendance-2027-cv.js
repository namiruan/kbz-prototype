/* 수기 명부 vs 김반장 카드 — 화면에 보일 때만 ✕ → 김반장 애니메이션을 돌린다.
   스크립트가 없거나 움직임 줄이기면 CSS 가 김반장 화면으로 세워 둔다. */
(function () {
  var g = document.querySelector('.bcs');
  if (!g) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  g.classList.add('is-anim');
  if (!('IntersectionObserver' in window)) { g.classList.add('is-play'); return; }
  new IntersectionObserver(function (es) {
    g.classList.toggle('is-play', es[0].isIntersecting);
  }, { threshold: .3 }).observe(g);
})();
