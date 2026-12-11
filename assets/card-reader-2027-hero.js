/* 히어로 현장 영상 — 장면 칸 맞추기
   ─────────────────────────────────────────────────────────
   영상은 Blender(Cycles)로 미리 그린 11.6초 한 바퀴다. 이 스크립트는
   ① 움직임 줄이기가 아니면 재생하고 ② 화면 밖·숨은 탭에서는 멈추고
   ③ 지금 장면에 맞춰 .hx-steps 의 칸에 .on 을 붙인다.
   스크립트가 없거나 움직임 줄이기면 포스터(④ 장면)가 그대로 선다. */
(function () {
  'use strict';
  var hero = document.querySelector('.hero');
  var v = hero && hero.querySelector('.hx-video');
  if (!v) return;
  var steps = hero.querySelectorAll('.hx-steps li');
  var SCENES = [0, 2.4, 5.0, 7.0];   // 장면 시작 초 — 렌더 대본(scene.py)과 같다
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function mark(i) {
    for (var k = 0; k < steps.length; k++) steps[k].classList.toggle('on', k === i);
  }
  if (reduce || !v.play) { mark(3); hero.classList.add('is-video'); return; }

  var visible = true;
  function sync() {
    var t = v.currentTime, i = 0;
    for (var k = 0; k < SCENES.length; k++) if (t >= SCENES[k]) i = k;
    mark(i);
    if (!v.paused) requestAnimationFrame(sync);
  }
  function go() {
    if (!visible || document.hidden) { v.pause(); return; }
    var p = v.play();
    if (p && p.catch) p.catch(function () { mark(3); });
  }
  v.addEventListener('playing', function () { hero.classList.add('is-video'); requestAnimationFrame(sync); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; go(); }).observe(v);
  }
  document.addEventListener('visibilitychange', go);
  go();
})();
