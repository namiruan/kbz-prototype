/* face-attendance.html 히어로 — 벽에 설치된 단말기 사진. 그 화면 자리에서 기능 셋을 차례로 해 보인다.
   docs/visual/iso-scene-guide.md 를 따른다: 모든 모습은 시각 t 하나로 정하고(frame(t)),
   ?t=초 로 그 순간에 멈춘다. 움직임은 transform · opacity 를 그 요소에 바로 쓴다.
   한 바퀴 12초 = 장면 셋 × 4초. 장면마다 아래 기능 하나가 켜진다.
     0  빠른 얼굴 인증  — 틀이 얼굴을 잡고 스캔선이 훑고, 눈을 한 번 깜빡이면 출근 기록
     1  위조 얼굴 차단  — 카메라 앞에 사원증을 들이대면 사원증 속 사진을 빨간 틀이 잡고 막는다
     2  실내 · 외 대응  — 사진이 실외 콘크리트 벽으로 바뀌고(화면 속 얼굴도 바깥 것으로) 그래도 인증
   화면 자리: 사진(2688×1152 · 원본 3584×1536)에서 잰 화면 사각형의 비율. 두 사진이 같다. */
(function () {
  var stage = document.getElementById('fdStage');
  if (!stage) return;
  var $ = function (s) { return stage.querySelector(s); };
  var shot = $('.fd-shot'), img = $('.fd-shot-img.is-in'), out = $('.fd-shot-img.is-out'), scr = $('.fd-scr'),
      face = $('.fd-cam.is-face'), blink = $('.fd-cam.is-blink'), badge = $('.fd-cam.is-badge'),
      faceOut = $('.fd-cam.is-face-out'), blinkOut = $('.fd-cam.is-blink-out'),
      brF = $('.fd-brk.is-face'), brC = $('.fd-brk.is-card'), scan = $('.fd-scan'),
      res = [$('.fd-res.is-ok'), $('.fd-res.is-no'), $('.fd-res.is-lt')],
      feats = stage.querySelectorAll('.fd-feats li'), bars = stage.querySelectorAll('.fd-feat-bar i');
  var IW = 3584, IH = 1536, SX = 2064, SY = 499, SW = 283, SH = 491;
  var LOOP = 12, PH = 4;

  /* 사진 배치를 따라 화면 자리를 둔다 — object-fit:cover · object-position 계산 */
  function place() {
    var cw = shot.clientWidth, ch = shot.clientHeight;
    if (!cw || !ch) return;
    var k = Math.max(cw / IW, ch / IH), iw = IW * k, ih = IH * k;
    var pos = getComputedStyle(img).objectPosition.split(' ');
    var px = parseFloat(pos[0]) / 100, py = parseFloat(pos[1] || '50') / 100;
    var ox = (cw - iw) * px, oy = (ch - ih) * py;
    scr.style.left = (ox + SX * k).toFixed(1) + 'px';
    scr.style.top = (oy + SY * k).toFixed(1) + 'px';
    scr.style.width = (SW * k).toFixed(1) + 'px';
    scr.style.height = (SH * k).toFixed(1) + 'px';
  }

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function back(v) { v = clamp(v); var c = 1.7; return 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2); }
  function win(p, a, b, f) { return ease((p - a) / f) * (1 - ease((p - b) / f)); }

  var curK = -1;
  function frame(t) {
    t = ((t % LOOP) + LOOP) % LOOP;
    var k = Math.floor(t / PH), p = t - k * PH;
    if (k !== curK) {
      curK = k;
      for (var i = 0; i < feats.length; i++) feats[i].classList.toggle('is-on', i === k);
    }
    for (var j = 0; j < bars.length; j++) bars[j].style.transform = 'scaleX(' + (j === k ? clamp(p / PH) : 0).toFixed(3) + ')';

    /* 사원증 — 장면 1 에 카메라 앞으로 들어왔다가 빠진다 */
    var bd = k === 1 ? win(p, .2, 3.5, .35) : 0;
    badge.style.opacity = bd.toFixed(3);
    face.style.opacity = (1 - bd).toFixed(3);
    /* 실외 장면에서는 화면 속 얼굴도 바깥에서 찍힌 것으로 바꾼다 — 사진이 바뀌는 것과 함께 */
    var o = k === 2 ? win(p, .05, 3.55, .45) : 0;
    var bk = k === 1 ? 0 : win(p, 1.3, 1.42, .05);
    faceOut.style.opacity = o.toFixed(3);
    blink.style.opacity = (bk * (1 - o)).toFixed(3);
    blinkOut.style.opacity = (bk * o).toFixed(3);

    /* 인증 틀 — 잡을 때 조여 든다 */
    var grab = ease((p - .3) / .5), sc = (1.18 - grab * .18).toFixed(3);
    var on = win(p, .25, 3.5, .25);
    brF.style.opacity = (k === 1 ? 0 : on).toFixed(3);
    brF.style.transform = 'scale(' + sc + ')';
    var cg = ease((p - .7) / .5);
    brC.style.opacity = (k === 1 ? win(p, .65, 3.4, .2) : 0).toFixed(3);
    brC.style.transform = 'scale(' + (1.25 - cg * .25).toFixed(3) + ')';

    /* 스캔선 */
    scan.style.opacity = (k === 1 ? 0 : win(p, .6, 1.5, .15)).toFixed(3);
    scan.style.transform = 'translateY(' + (clamp((p - .55) / 1.1) * 760).toFixed(1) + '%)';

    /* 결과 */
    var rb = back((p - 1.75) / .45);
    for (var n = 0; n < 3; n++) {
      res[n].style.opacity = (n === k ? win(p, 1.75, 3.45, .25) : 0).toFixed(3);
      res[n].style.transform = 'translateY(' + ((1 - rb) * 30).toFixed(1) + '%)';
    }

    /* 장면 2 — 실외 사진으로 */
    out.style.opacity = o.toFixed(3);
  }

  place();
  window.addEventListener('resize', place);
  if (!img.complete) img.addEventListener('load', place);

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var q = /[?&]t=([\d.]+)/.exec(location.search);
  if (q) stage.frame = frame;                                        // 검수용
  if (q || reduce) { frame(q ? parseFloat(q[1]) : 2.6); return; }   // 멈춘 한 장면

  var t0 = null, acc = 0, raf = 0;
  function tick(now) {
    if (t0 === null) t0 = now - acc * 1000;
    acc = (now - t0) / 1000;
    frame(acc);
    raf = requestAnimationFrame(tick);
  }
  function play() { if (!raf) { t0 = null; raf = requestAnimationFrame(tick); } }
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }
  frame(0);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { es[0].isIntersecting ? play() : stop(); }).observe(stage);
  } else play();
  document.addEventListener('visibilitychange', function () { document.hidden ? stop() : play(); });
})();
