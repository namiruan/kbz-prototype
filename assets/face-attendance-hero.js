/* face-attendance.html 히어로 — 벽에 설치된 단말기 사진. 그 화면 자리에서 기능 셋을 차례로 해 보인다.
   docs/visual/iso-scene-guide.md 를 따른다: 모든 모습은 시각 t 하나로 정하고(frame(t)),
   ?t=초 로 그 순간에 멈춘다. 움직임은 transform · opacity 를 그 요소에 바로 쓴다.
   한 바퀴 14초 = 4초 · 4초 · 6초. 장면마다 제목 셋째 줄(.fd-rot)이 그 기능 이름으로 바뀐다.
     0  빠른 얼굴 인증  — 틀이 얼굴을 잡고 스캔선이 훑고, 한 번 깜빡이면 출근 기록
     1  위조 얼굴 차단  — 카메라 앞에 사원증을 들이대면 사원증 속 사진을 빨간 틀이 잡고 막는다
     2  실내 · 외 대응  — 사진이 실외 콘크리트 벽으로 바뀌고 낮 → 밤 → 비 오는 날 2초씩, 화면 속 얼굴도
                          그 날씨의 것으로 바뀌며 날씨마다 다시 인증
   화면 자리: 사진(2688×1152 · 원본 3584×1536)에서 잰 화면 사각형의 비율. 네 사진이 같다. */
(function () {
  var stage = document.getElementById('fdStage');
  if (!stage) return;
  var $ = function (s) { return stage.querySelector(s); };
  var shot = $('.fd-shot'), img = $('.fd-shot-img.is-in'), out = $('.fd-shot-img.is-out'), scr = $('.fd-scr'),
      face = $('.fd-cam.is-face'), blink = $('.fd-cam.is-blink'), badge = $('.fd-cam.is-badge'),
      faceOut = $('.fd-cam.is-face-out'), faceNight = $('.fd-cam.is-face-night'), faceRain = $('.fd-cam.is-face-rain'),
      night = $('.fd-shot-img.is-night'), rain = $('.fd-shot-img.is-rain'), drops = $('.fd-drops'),
      cams = stage.querySelectorAll('.fd-cam'), shots = stage.querySelectorAll('.fd-shot-img'),
      brF = $('.fd-brk.is-face'), brC = $('.fd-brk.is-card'), scan = $('.fd-scan'),
      res = [$('.fd-res.is-ok'), $('.fd-res.is-no')], wres = [$('.fd-res.is-lt'), $('.fd-res.is-nt'), $('.fd-res.is-rn')],
      words = stage.querySelectorAll('.fd-rot > span'),
      chars = Array.prototype.map.call(words, function (w) { return w.querySelectorAll('i'); });
  var IW = 3584, IH = 1536, SX = 2064, SY = 499, SW = 283, SH = 491;

  /* 사진마다 겹(.fd-layer)으로 싸고, 좁은 화면에서 위아래를 이을 벽 조각(.fd-ext) 둘을 붙인다.
     켜고 끄는 opacity 는 겹에 준다 — 이은 벽도 함께 바뀌게. */
  var layers = Array.prototype.map.call(shots, function (el) {
    var L = document.createElement('div'); L.className = 'fd-layer';
    el.parentNode.insertBefore(L, el); L.appendChild(el);
    var top = document.createElement('i'), bot = document.createElement('i');
    top.className = bot.className = 'fd-ext';
    top.style.backgroundImage = bot.style.backgroundImage = 'url("' + el.getAttribute('src') + '")';
    L.insertBefore(bot, el); L.insertBefore(top, el);               // 사진 아래에 깔린다
    return { el: el, L: L, top: top, bot: bot };
  });
  out = layers[1].L; night = layers[2].L; rain = layers[3].L;
  var LOOP = 14, START = [0, 4, 8], DUR = [4, 4, 6], WX = 2;   // WX — 날씨 하나의 길이

  /* 사진 배치 — 넓은 화면에서는 글 + 단말기 한 덩어리를 가운데에, 좁은 화면에서는 단말기를 글 아래 가운데에.
     사진(두 장 같은 배치)의 object-position 을 px 로 정하고, 같은 값으로 화면 자리를 둔다. 창 크기가 바뀔 때만. */
  var DL = 1995, DR = 2417, DT = 329, DB = 1192, copy = $('.fd-hero-copy'), gapEl = $('.fd-gap'),
      wideQ = window.matchMedia('(min-width:981px)');
  function place() {
    var cw = shot.clientWidth, ch = shot.clientHeight;
    if (!cw || !ch) return;
    var wide = wideQ.matches, sr = shot.getBoundingClientRect(), k, ox, oy;
    if (wide) {
      /* 글과 단말기를 한 덩어리로 보고 화면 가운데에 — 둘 사이는 gp, 좌우 여백은 같다.
         글은 transform 으로 옮긴다(글 폭은 가장 긴 줄). 사진이 모자라면 조금 키운다. */
      copy.style.transform = '';
      var cr = copy.getBoundingClientRect(), cwid = cr.width, gp = Math.min(160, Math.max(72, cw * .07)), R;
      k = Math.max(cw / IW, ch / IH);
      for (var it = 0; it < 2; it++) {
        R = (cw + cwid + gp + (DR - DL) * k) / 2;                    // 단말기 오른쪽 끝
        k = Math.max(k, (cw - R) / (IW - DR));
      }
      ox = Math.min(0, Math.max(cw - IW * k, R - DR * k));
      oy = (ch - IH * k) / 2;
      var L = (ox + DR * k) - (DR - DL) * k - gp - cwid;             // 글 왼쪽 끝
      copy.style.transform = 'translateX(' + (L - (cr.left - sr.left)).toFixed(1) + 'px)';
    } else {
      /* 좁은 화면 — 단말기가 글과 기능 셋 사이 자리(.fd-gap)에 꽉 차게, 가로 가운데 */
      copy.style.transform = '';
      var g = gapEl.getBoundingClientRect(), gt = g.top - sr.top, gh = g.height;
      k = Math.max(gh * .9 / (DB - DT), cw / IW);
      ox = Math.min(0, Math.max(cw - IW * k, cw / 2 - (DL + DR) / 2 * k));
      oy = gt + gh / 2 - (DT + DB) / 2 * k;
    }
    var iw = IW * k, ih = IH * k;
    /* cover 를 넘어 키울 때도 있으니 크기와 자리를 직접 준다 (object-fit 에 맡기면 확대가 빠진다) */
    layers.forEach(function (o) {
      var st = o.el.style;
      st.inset = 'auto'; st.objectFit = 'fill'; st.maxWidth = 'none';
      st.width = iw.toFixed(1) + 'px'; st.height = ih.toFixed(1) + 'px';
      st.left = ox.toFixed(1) + 'px'; st.top = oy.toFixed(1) + 'px';
      if (wide) return;
      /* 위아래 이음 — 단말기 왼쪽의 빈 벽 줄을 뒤집어 붙인다. 이음매는 사진 가장자리를 흐려 감춘다 */
      var bx = -Math.max(0, DL * k - cw - 24), size = iw.toFixed(1) + 'px ' + ih.toFixed(1) + 'px';
      var th = Math.max(0, Math.min(ih, oy + 70)), bh = Math.max(0, Math.min(ih, ch - (oy + ih) + 70));
      o.top.style.cssText += ';top:0;height:' + th.toFixed(1) + 'px;background-size:' + size +
        ';background-position:' + bx.toFixed(1) + 'px 0';
      o.bot.style.cssText += ';top:' + (ch - bh).toFixed(1) + 'px;height:' + bh.toFixed(1) + 'px;background-size:' + size +
        ';background-position:' + bx.toFixed(1) + 'px ' + (-(ih - bh)).toFixed(1) + 'px';
    });
    scr.style.left = (ox + SX * k).toFixed(1) + 'px';
    scr.style.top = (oy + SY * k).toFixed(1) + 'px';
    scr.style.width = (SW * k).toFixed(1) + 'px';
    scr.style.height = (SH * k).toFixed(1) + 'px';
  }

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function back(v) { v = clamp(v); var c = 1.7; return 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2); }
  function win(p, a, b, f) { return ease((p - a) / f) * (1 - ease((p - b) / f)); }

  function frame(t) {
    t = ((t % LOOP) + LOOP) % LOOP;
    var k = t < START[1] ? 0 : t < START[2] ? 1 : 2, p = t - START[k];
    /* 제목 셋째 줄 — 지금 장면의 말이 한 글자씩 줄 아래(가려진 곳)에서 튀어 올라 통통 튀며 앉고
       (감쇠 스프링), 장면 끝에 말 전체가 조금 떠오르며 사라진다. 줄 아래는 .fd-rot 이 잘라 낸다 —
       윗줄 · 아랫줄 글자와 겹치지 않게 */
    for (var i = 0; i < words.length; i++) {
      var wo = i === k ? ease((p - (DUR[k] - .35)) / .35) : 0, chs = chars[i];
      words[i].style.opacity = (i === k ? 1 - wo : 0).toFixed(3);
      for (var c2 = 0; c2 < chs.length; c2++) {
        var x = i === k ? p - c2 * .045 : -1;
        var y = x < 0 ? 100 : 100 * Math.exp(-7 * x) * Math.cos(13 * x);
        chs[c2].style.opacity = (x < 0 ? 0 : ease(x / .12)).toFixed(3);
        chs[c2].style.transform = 'translateY(' + y.toFixed(1) + '%)';
      }
      words[i].style.transform = 'translateY(' + (-wo * 12).toFixed(1) + '%)';
    }

    /* 사원증 — 장면 1 에 카메라 앞으로 들어왔다가 빠진다 */
    var bd = k === 1 ? win(p, .2, 3.5, .35) : 0;
    badge.style.opacity = bd.toFixed(3);
    face.style.opacity = (1 - bd).toFixed(3);

    /* 장면 2 — 실외: 낮(o) 위에 밤(nt), 그 위에 비(rn). 화면 속 얼굴도 같은 겹으로 바뀐다 */
    var o = k === 2 ? win(p, .05, 5.55, .45) : 0;
    var nt = k === 2 ? win(p, 2, 4.25, .35) : 0;              // 비가 다 덮은 뒤에 걷힌다
    var rn = k === 2 ? ease((p - 3.9) / .35) * o : 0;
    /* 완전히 0 으로 두지 않는다 — 브라우저가 큰 사진의 디코딩을 버렸다가 처음 보일 때 다시 풀며 한 번 끊긴다 */
    out.style.opacity = Math.max(o, .002).toFixed(3); night.style.opacity = Math.max(nt, .002).toFixed(3); rain.style.opacity = Math.max(rn, .002).toFixed(3);
    faceOut.style.opacity = o.toFixed(3); faceNight.style.opacity = nt.toFixed(3); faceRain.style.opacity = rn.toFixed(3);
    drops.style.opacity = (rn * .9).toFixed(3);

    /* 스캔이 끝날 무렵 한 번 깜빡 — 살아 있는 얼굴 (장면 0) */
    blink.style.opacity = (k === 0 ? win(p, 1.3, 1.42, .05) : 0).toFixed(3);

    /* 실시간 카메라처럼 — 화면 속 그림이 아주 조금 떠돈다 (한 바퀴에 정수 번 돌아 이음매가 없다) */
    var dx = Math.sin(t / LOOP * 2 * Math.PI * 3) * .7, dy = Math.cos(t / LOOP * 2 * Math.PI * 2) * .5;
    var cam = 'translate(' + dx.toFixed(2) + '%,' + dy.toFixed(2) + '%) scale(1.035)';
    for (var c = 0; c < cams.length; c++) cams[c].style.transform = cam;

    /* 장면 2 는 날씨마다(2초) 다시 잡고 · 훑고 · 기록한다 */
    var q = k === 2 ? p % WX : p, w = k === 2 ? Math.min(2, Math.floor(p / WX)) : -1;

    /* 인증 틀 — 잡을 때 조여 든다 */
    var grab = k === 2 ? ease((q - .1) / .4) : ease((p - .3) / .5), sc = (1.18 - grab * .18).toFixed(3);
    var on = k === 2 ? win(p, .2, DUR[2] - .5, .25) : win(p, .25, 3.5, .25);
    brF.style.opacity = (k === 1 ? 0 : on).toFixed(3);
    brF.style.transform = 'scale(' + sc + ')';
    var cg = ease((p - .7) / .5);
    brC.style.opacity = (k === 1 ? win(p, .65, 3.4, .2) : 0).toFixed(3);
    brC.style.transform = 'scale(' + (1.25 - cg * .25).toFixed(3) + ')';

    /* 스캔선 */
    var sa = k === 2 ? win(q, .2, .9, .12) : k === 1 ? 0 : win(p, .6, 1.5, .15);
    var sy = k === 2 ? clamp((q - .15) / .8) : clamp((p - .55) / 1.1);
    scan.style.opacity = sa.toFixed(3);
    scan.style.transform = 'translateY(' + (sy * 760).toFixed(1) + '%)';

    /* 결과 */
    var rb = back((p - 1.75) / .45);
    for (var n = 0; n < 2; n++) {
      res[n].style.opacity = (n === k ? win(p, 1.75, 3.45, .25) : 0).toFixed(3);
      res[n].style.transform = 'translateY(' + ((1 - rb) * 30).toFixed(1) + '%)';
    }
    var wb = back((q - 1) / .4);
    for (var m = 0; m < 3; m++) {
      wres[m].style.opacity = (m === w ? win(q, 1, 1.85, .15) : 0).toFixed(3);
      wres[m].style.transform = 'translateY(' + ((1 - wb) * 30).toFixed(1) + '%)';
    }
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
  Array.prototype.forEach.call(shots, function (im) { if (im.decode) im.decode().catch(function () {}); });
  function play() { if (!raf) { t0 = null; raf = requestAnimationFrame(tick); } }
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }
  frame(0);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { es[0].isIntersecting ? play() : stop(); }).observe(stage);
  } else play();
  document.addEventListener('visibilitychange', function () { document.hidden ? stop() : play(); });
})();
