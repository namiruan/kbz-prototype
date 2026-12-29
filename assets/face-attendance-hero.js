/* face-attendance.html 히어로 — 벽에 설치된 단말기가 기능 셋을 차례로 해 보인다.
   docs/visual/iso-scene-guide.md 를 따른다: 모든 모습은 시각 t 하나로 정하고(frame(t)),
   ?t=초 로 그 순간에 멈춘다. 움직임은 transform · opacity 를 그 요소에 바로 쓴다.
   한 바퀴 12초 = 장면 셋 × 4초. 장면마다 오른쪽 기능 하나가 켜진다.
     0  빠른 얼굴 인증  — 틀이 얼굴을 잡고 스캔선이 훑고, 눈을 한 번 깜빡이면 출근 기록
     1  위조 얼굴 차단  — 카메라 앞에 사원증을 갖다 대면, 화면에 비친 사원증 사진을 빨간 틀이 잡고 차단
     2  실내 · 외 대응  — 배경 사진이 실외(현장 콘크리트 벽 · 햇빛)로 바뀌고 빛줄기가 지나가도 인증 */
(function () {
  var stage = document.getElementById('fdStage');
  if (!stage) return;
  var $ = function (s) { return stage.querySelector(s); };
  var scr = $('.fd-scr'), brk = $('.fd-brk'), scan = $('.fd-scan'),
      feed = $('.fd-feed'), blink = $('.fd-blink'), glare = $('.fd-glare i'),
      real = $('.fd-id.is-real'), seen = $('.fd-seen'), seenId = $('.fd-id.is-seen'), seenBrk = $('.fd-id-brk'),
      out = $('.fd-bg.is-out'), shIn = $('.fd-wallshade.is-in'), shOut = $('.fd-wallshade.is-out'), plIn = $('.fd-place .is-in'), plOut = $('.fd-place .is-out'),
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

    if (k !== curK) {
      curK = k;
      for (var i = 0; i < calls.length; i++) calls[i].classList.toggle('is-on', i === k);
    }

    /* 화면 켜짐 — 장면 처음에 켜고 끝에 끈다 */
    scr.style.opacity = win(p, .15, 3.6, .3).toFixed(3);

    /* 얼굴 틀 — 잡을 때 조여 든다 (위조 장면에서는 숨긴다) */
    var grab = ease((p - .25) / .5);
    brk.style.transform = 'scale(' + (1.25 - grab * .25).toFixed(3) + ')';
    brk.style.opacity = k === 1 ? '0' : '1';

    /* 스캔선 — 위에서 아래로 한 번 (결과 전까지) */
    scan.style.transform = 'translateY(' + (clamp((p - .55) / 1.1) * 520).toFixed(1) + '%)';
    scan.style.opacity = (k === 1 ? 0 : win(p, .6, 1.5, .15)).toFixed(3);

    /* 결과 알약 — 장면 k 의 것만 */
    var rb = back((p - 1.75) / .45);
    for (var j = 0; j < 3; j++) {
      res[j].style.opacity = (j === k ? win(p, 1.75, 3.4, .25) : 0).toFixed(3);
      res[j].style.transform = 'translateY(' + ((1 - rb) * 40).toFixed(1) + '%) scale(' + (.9 + .1 * rb).toFixed(3) + ')';
    }

    /* 장면 1 — 사원증이 오른쪽 아래에서 올라와 두 렌즈 사이 앞에 멈췄다가 내려간다.
       화면에는 카메라에 비친 사원증이 뜨고, 빨간 틀이 사원증 속 사진을 잡는다 */
    if (k === 1) {
      var inn = ease((p - .15) / .75), off = ease((p - 3.1) / .6);
      var go = 1 - inn + off;                                       // 0 = 카메라 앞
      var sway = Math.sin(p * 2.6) * (1 - go) * 1.2;                // 손에 든 듯 살짝 흔들림
      real.style.opacity = (inn * (1 - off)).toFixed(3);
      real.style.transform = 'translate3d(' + (go * 70).toFixed(1) + '%,' + (go * 120).toFixed(1) + '%,70px) rotate(' + (go * 16 + sway - 4).toFixed(2) + 'deg)';
      var sv = ease((p - .55) / .4) * (1 - ease((p - 3.2) / .35));
      seen.style.opacity = sv.toFixed(3);
      seenId.style.transform = 'rotate(' + (4 - sway).toFixed(2) + 'deg) scale(' + (1.04 - .04 * sv).toFixed(3) + ')';
      seenBrk.style.transform = 'scale(' + (1.3 - .3 * ease((p - .9) / .5)).toFixed(3) + ')';
      feed.style.opacity = (1 - sv).toFixed(3);
      blink.style.opacity = '0';
    } else {
      real.style.opacity = '0';
      seen.style.opacity = '0';
      feed.style.opacity = '1';
      blink.style.opacity = win(p, 1.3, 1.42, .05).toFixed(3);       // 스캔이 끝날 즈음 한 번 깜빡 — 살아 있는 얼굴
    }

    /* 장면 2 — 배경이 실외로 바뀌고, 햇빛 줄기가 단말기를 가로지른다 */
    var o = k === 2 ? win(p, .05, 3.55, .45) : 0;
    out.style.opacity = o.toFixed(3);
    shOut.style.opacity = o.toFixed(3);
    shIn.style.opacity = (1 - o).toFixed(3);
    plOut.style.opacity = o.toFixed(3);
    plIn.style.opacity = (1 - o).toFixed(3);
    if (k === 2) {
      glare.style.opacity = (win(p, .5, 2.3, .3) * .65).toFixed(3);
      glare.style.transform = 'translateX(' + (-110 + clamp((p - .4) / 2.1) * 300).toFixed(1) + '%)';
    } else glare.style.opacity = '0';
  }

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var q = /[?&]t=([\d.]+)/.exec(location.search);
  stage.classList.add('fd-stage-on');
  for (var n = 0; n < 3; n++) res[n].style.opacity = '0';
  if (q) stage.frame = frame;                                        // 검수용 — ?t= 로 열면 다른 시각도 그릴 수 있다
  if (q || reduce) { frame(q ? parseFloat(q[1]) : 2.6); return; }   // 멈춘 한 장면

  /* 화면에 보일 때만 돈다 */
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
})();
