/* 수기 명부 vs 김반장 — 스위치로 같은 자리의 전후를 바꾼다.
   보이면 저절로 번갈아 바뀌다가, 누가 스위치를 누르면 그 뒤로는 멈춘다. 움직임 줄이기면 저절로 바뀌지 않는다. */
(function () {
  var sec = document.querySelector('[data-ba]');
  if (!sec) return;
  var btns = sec.querySelectorAll('.ba-b');
  function set(v) {
    sec.setAttribute('data-ba', v);
    for (var i = 0; i < btns.length; i++) btns[i].setAttribute('aria-pressed', btns[i].getAttribute('data-to') === v ? 'true' : 'false');
  }
  var timer = null, touched = false;
  for (var i = 0; i < btns.length; i++) btns[i].addEventListener('click', function () {
    touched = true; clearInterval(timer); set(this.getAttribute('data-to'));
  });
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  function play() {
    if (touched || timer) return;
    set('before');
    timer = setInterval(function () { set(sec.getAttribute('data-ba') === 'before' ? 'after' : 'before'); }, 3200);
  }
  function stop() { clearInterval(timer); timer = null; if (!touched) set('after'); }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { es[0].isIntersecting ? play() : stop(); }, { threshold: .45 }).observe(sec);
  }
})();
