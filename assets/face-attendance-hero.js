/* face-attendance.html 히어로 — 떠 있는 단말기가 기능 셋을 차례로 해 보인다.
   docs/visual/iso-scene-guide.md 를 따른다: 모든 모습은 시각 t 하나로 정하고(frame(t)),
   ?t=초 로 그 순간에 멈춘다. 움직임은 transform · opacity 를 그 요소에 바로 쓴다.
   한 바퀴 12초 = 장면 셋 × 4초. 장면마다 오른쪽 기능 하나가 켜진다.
     0  빠른 얼굴 인증  — 틀이 얼굴을 잡고 스캔선이 훑고, 눈을 한 번 깜빡이면 출근 기록
     1  위조 얼굴 차단  — 사진 한 장이 화면 앞에 들어오면 틀이 빨개지고 차단
     2  실내 · 외 대응  — 빛줄기가 단말기를 가로질러도 인증 */
(function () {
  var stage = document.getElementById('fdStage');
  if (!stage) return;
  var $ = function (s) { return stage.querySelector(s); };
  var body = $('.fd-body'), scr = $('.fd-scr'), brk = $('.fd-brk'), scan = $('.fd-scan'),
      feed = $('.fd-feed'), blink = $('.fd-blink'), glare = $('.fd-glare i'), photo = $('.fd-photo'),
      ring = $('.fd-ring'), shade = $('.fd-shade'),
      res = [$('.fd-res.is-ok'), $('.fd-res.is-no'), $('.fd-res.is-lt')],
      calls = stage.querySelectorAll('.fd-call li');
  var LOOP = 12, PH = 4;

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }          // smoothstep
  function back(v) { v = clamp(v); var c = 1.7; return 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2); }
  function win(p, a, b, f) { return ease((p - a) / f) * (1 - ease((p - b) / f)); }   // a~b 동안 1, 앞뒤 f 초로 오르내림

  var curK = -1;
  function frame(t) {
    t = ((t % LOOP) + LOOP) % LOOP;
    var k = Math.floor(t / PH), p = t - k * PH;

    /* 떠 있기 — 위아래 4초, 좌우 돌기 12초 */
    var lift = Math.sin(t / PH * Math.PI * 2);                 // -1 ~ 1
    /* 그림이 이미 오른쪽 옆면이 보이게 그려져 있다 — 같은 쪽으로 조금만 돈다(크게 돌리면 그려진 옆면과 어긋난다) */
    var y = -lift * 10, ry = -4 + Math.sin(t / LOOP * Math.PI * 2) * 3, rx = 2 + lift * 1;
    body.style.transform = 'translate3d(0,' + y.toFixed(2) + 'px,0) rotateY(' + ry.toFixed(2) + 'deg) rotateX(' + rx.toFixed(2) + 'deg)';
    var hi = (lift + 1) / 2;                                    // 높이 0 ~ 1
    shade.style.transform = 'scale(' + (1.08 - hi * .22).toFixed(3) + ')';
    shade.style.opacity = (.95 - hi * .35).toFixed(3);
    ring.style.transform = 'scale(' + (1 + hi * .06).toFixed(3) + ')';
    ring.style.opacity = (.75 + hi * .25).toFixed(3);

    /* 화면 켜짐 — 장면 처음에 켜고 끝에 끈다 */
    scr.style.opacity = win(p, .15, 3.6, .3).toFixed(3);
    if (k !== curK) {
      curK = k;
      scr.classList.toggle('is-no', k === 1);
      for (var i = 0; i < calls.length; i++) calls[i].classList.toggle('is-on', i === k);
    }

    /* 틀 — 잡을 때 조여 든다 */
    var grab = ease((p - .25) / .5);
    brk.style.transform = 'scale(' + (1.25 - grab * .25).toFixed(3) + ')';
    brk.style.transformOrigin = '50% 50%';

    /* 스캔선 — 위에서 아래로 한 번 (결과 전까지) */
    var sp = clamp((p - .55) / 1.1);
    scan.style.transform = 'translateY(' + (sp * 520).toFixed(1) + '%)';
    scan.style.opacity = (k === 1 ? 0 : win(p, .6, 1.5, .15)).toFixed(3);

    /* 결과 알약 — 장면 k 의 것만 */
    for (var j = 0; j < 3; j++) {
      var on = j === k ? win(p, 1.75, 3.4, .25) : 0;
      res[j].style.opacity = on.toFixed(3);
      res[j].style.transform = 'translateY(' + ((1 - back((p - 1.75) / .45)) * 40).toFixed(1) + '%) scale(' + (.9 + .1 * back((p - 1.75) / .45)).toFixed(3) + ')';
    }

    /* 장면 1 — 사진이 오른쪽에서 들어와 화면 앞에 멈췄다가 나간다 */
    if (k === 1) {
      var inn = ease((p - .2) / .8), out = ease((p - 3.1) / .6);
      var px = (1 - inn) * 140 + out * 140, rot = (1 - inn) * 18 - 6 + out * 14;
      photo.style.opacity = (inn * (1 - out)).toFixed(3);
      photo.style.transform = 'translate3d(' + (px - 50).toFixed(1) + '%,' + (y * .6).toFixed(1) + 'px,80px) rotateY(' + ry.toFixed(2) + 'deg) rotate(' + rot.toFixed(1) + 'deg)';
      feed.style.opacity = (1 - inn * .7 + out * .7).toFixed(3);     // 사진이 가리면 뒤 화면은 어둑하게
      blink.style.opacity = '0';
    } else {
      photo.style.opacity = '0';
      feed.style.opacity = '1';
      blink.style.opacity = win(p, 1.3, 1.42, .05).toFixed(3);       // 스캔이 끝날 즈음 한 번 깜빡 — 살아 있는 얼굴
    }

    /* 장면 2 — 빛줄기가 왼쪽에서 오른쪽으로 */
    if (k === 2) {
      var gp = clamp((p - .2) / 2.2);
      glare.style.opacity = win(p, .3, 2.2, .3).toFixed(3);
      glare.style.transform = 'translateX(' + (-110 + gp * 300).toFixed(1) + '%)';
    } else glare.style.opacity = '0';
  }

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var q = /[?&]t=([\d.]+)/.exec(location.search);
  stage.classList.add('fd-stage-on');
  for (var n = 0; n < 3; n++) res[n].style.opacity = '0';
  if (q) stage.frame = frame;                                        // 검수용 — ?t= 로 열면 다른 시각도 그릴 수 있다
  if (q || reduce) { frame(q ? parseFloat(q[1]) : 2.6); return; }   // 멈춘 한 장면

  /* 화면에 보일 때만 돈다 */
  var t0 = null, acc = 0, raf = 0, last = 0;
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
