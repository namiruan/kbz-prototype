/* 퇴직공제 전자카드 단말기 — 히어로 배경 · 현장 지도
   ─────────────────────────────────────────────────────────
   히어로 뒤 전체가 아이소메트릭 현장 지도다(DESIGN.md 4 ② 의 하늘색
   미니어처). 날짜가 2027년 1월 8일부터 흐르고, 현장들이 저마다 착공한다.
   단말기 없이 착공한 현장은 그날 1차 100만 원이 붙고, 그 뒤로도 안 달면
   2차 200만 원·3차 300만 원으로 오른다. 누적 금액은 오른쪽 아래 띠에
   쌓인다. 현장을 누르면 단말기가 달려 그 뒤로는 더 붙지 않는다.

   빨강 대신 남색 면으로 위반을 칠한다(DESIGN.md 2). 현장과 날짜는 예시,
   금액만 입법예고안의 1~3차 금액이다.

   움직임을 줄인 기기에서는 시간이 흐르지 않는다 — 두 달쯤 지난 한 장면을
   멈춘 채 그리고, 누르면 그 자리에서만 바뀐다. 화면 밖이거나 탭이 숨으면
   멈춘다. */
(function () {
  'use strict';

  var hero = document.querySelector('.hero');
  var cv = hero && hero.querySelector('.hx-cv');
  if (!cv || !cv.getContext) return;
  var ctx = cv.getContext('2d');
  var hud = hero.querySelector('.hx-hud');
  var elDate = hero.querySelector('.hx-date b');
  var elSum = hero.querySelector('.hx-sum b');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var C = {
    grid: 'rgba(146,193,225,.38)', plate: '#E5F7FD', plateLine: '#D5E7F2',
    top: '#FFFFFF', left: '#D5E7F2', right: '#A9CDE6',
    fTop: '#E5F7FD', fLeft: '#2064B9', fRight: '#07357A',
    navy: '#07357A', cobalt: '#004299', royal: '#2064B9', sky: '#5397CD', ink: '#1B2333'
  };
  var FONT = '"Pretendard Variable","Pretendard",-apple-system,sans-serif';
  var FINES = [100, 200, 300];
  var FINE_GAP = 21;           /* 다시 걸리기까지의 날 수 — 예시 */
  var DAYS = 96;               /* 한 바퀴. 끝나면 지도를 새로 깐다 */
  var DAY0 = new Date(2027, 0, 8);

  var W = 0, H = 0, dpr = 1, TW = 72, TH = 36, ox = 0, oy = 0, narrow = false;
  var sites = [], rings = [], day = 0, total = 0, shown = 0, lastDay = -1;
  var fade = 1, fading = 0, running = false, visible = true, last = 0, hover = null;

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function easeBack(t) { var c = 1.7; t -= 1; return 1 + (c + 1) * t * t * t + c * t * t; }
  function mix(a, b, t) {
    var pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    var r = (pa >> 16) + ((pb >> 16) - (pa >> 16)) * t;
    var g = (pa >> 8 & 255) + ((pb >> 8 & 255) - (pa >> 8 & 255)) * t;
    var bl = (pa & 255) + ((pb & 255) - (pa & 255)) * t;
    return 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (bl | 0) + ')';
  }
  function iso(gx, gy) { return { x: ox + (gx - gy) * TW / 2, y: oy + (gx + gy) * TH / 2 }; }

  /* ── 자리 잡기 ─────────────────────────────────────────
     글 덩어리와 아래 띠 둘레는 비우고, 남은 땅에 세 칸마다 현장을 앉힌다 */
  function rectOf(el, pad) {
    var h = hero.getBoundingClientRect(), r = el.getBoundingClientRect();
    return { l: r.left - h.left - pad, t: r.top - h.top - pad, r: r.right - h.left + pad, b: r.bottom - h.top + pad };
  }
  function inRect(x, y, q) { return x > q.l && x < q.r && y > q.t && y < q.b; }

  function layout() {
    var r = hero.getBoundingClientRect();
    W = r.width; H = r.height; dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    narrow = W < 621;
    TW = narrow ? 54 : 72; TH = TW / 2;
    ox = W / 2; oy = H / 2;

    var keep = [];
    var inner = hero.querySelector('.hero-in');
    Array.prototype.forEach.call(inner.children, function (c) { keep.push(rectOf(c, narrow ? 18 : 34)); });
    keep.push(rectOf(hud, 26));

    var n = Math.ceil(W / TW + H / TH) + 2, spots = [];
    for (var gx = -n; gx <= n; gx += 3) {
      for (var gy = -n; gy <= n; gy += 3) {
        var p = iso(gx + 1, gy + 1);
        if (p.x < 56 || p.x > W - 56 || p.y < (narrow ? 60 : 150) || p.y > H - 30) continue;
        /* 건물은 위로 솟고 꼬리표는 그 위에 붙는다 — 그만큼 위도 비운다 */
        var bad = keep.some(function (q) { return inRect(p.x, p.y, q) || inRect(p.x, p.y - 90, q); });
        if (!bad) spots.push({ gx: gx, gy: gy, x: p.x, y: p.y });
      }
    }
    spots.sort(function (a, b) { return a.y - b.y; });   /* 뒤에서 앞으로 그린다 */
    var cap = narrow ? 8 : 14;
    while (spots.length > cap) spots.splice(Math.floor(Math.random() * spots.length), 1);
    sites = spots.map(function (s) { return { gx: s.gx, gy: s.gy, x: s.x, y: s.y }; });
    deal();
  }

  /* 착공일과 단말기 여부를 새로 나눠 준다. 셋 중 하나쯤만 미리 달려 있다 */
  function deal() {
    var order = sites.slice().sort(function () { return Math.random() - .5; });
    order.forEach(function (s, i) {
      s.start = Math.round(3 + i * (52 / Math.max(order.length, 1)) + rnd(-2, 2));
      s.h = rnd(.9, 2.1) * TH;
      s.crane = Math.random() < .5;
      s.term = Math.random() < .3;
      s.fines = 0; s.popAt = -9; s.colAt = -9; s.instAt = -9;
    });
    rings = []; day = 0; total = 0; shown = 0; lastDay = -1;
  }

  /* ── 시간이 흐른다 ─────────────────────────────────── */
  function tick(now) {
    sites.forEach(function (s) {
      if (s.term || day < s.start || s.fines >= FINES.length) return;
      var due = s.start + s.fines * FINE_GAP;
      if (day >= due) {
        total += FINES[s.fines];
        s.fines++; s.popAt = now;
        if (s.fines === 1) s.colAt = now;
        rings.push({ x: s.x, y: s.y, t: now, c: C.navy });
      }
    });
  }

  function setDate(d) {
    var dt = new Date(DAY0.getTime() + d * 864e5);
    elDate.textContent = dt.getFullYear() + '. ' + (dt.getMonth() + 1) + '. ' + dt.getDate() + '.';
  }

  /* ── 그리기 ────────────────────────────────────────── */
  function diamond(cx, cy, w, h) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - h / 2); ctx.lineTo(cx + w / 2, cy);
    ctx.lineTo(cx, cy + h / 2); ctx.lineTo(cx - w / 2, cy); ctx.closePath();
  }

  function drawGrid() {
    var n = Math.ceil(W / TW + H / TH) + 2, a, b;
    ctx.strokeStyle = C.grid; ctx.lineWidth = 1;
    ctx.beginPath();
    for (var k = -n; k <= n; k++) {
      a = iso(k, -n); b = iso(k, n); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
      a = iso(-n, k); b = iso(n, k); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
    }
    ctx.stroke();
  }

  function box(cx, cy, w, hgt, top, left, right) {
    var hw = w / 2, hh = w / 4;
    ctx.fillStyle = left;
    ctx.beginPath(); ctx.moveTo(cx - hw, cy); ctx.lineTo(cx, cy + hh); ctx.lineTo(cx, cy + hh - hgt); ctx.lineTo(cx - hw, cy - hgt); ctx.closePath(); ctx.fill();
    ctx.fillStyle = right;
    ctx.beginPath(); ctx.moveTo(cx + hw, cy); ctx.lineTo(cx, cy + hh); ctx.lineTo(cx, cy + hh - hgt); ctx.lineTo(cx + hw, cy - hgt); ctx.closePath(); ctx.fill();
    ctx.fillStyle = top;
    diamond(cx, cy - hgt, w, w / 2); ctx.fill();
    /* 층 줄 */
    ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 1;
    for (var y = 10; y < hgt - 4; y += 10) {
      ctx.beginPath();
      ctx.moveTo(cx - hw + 3, cy - y + 1.5); ctx.lineTo(cx - 2, cy + hh - y - .5);
      ctx.moveTo(cx + 2, cy + hh - y - .5); ctx.lineTo(cx + hw - 3, cy - y + 1.5);
      ctx.stroke();
    }
  }

  function pill(x, y, text, sub, bg, fg, sc) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(sc, sc);
    ctx.font = '800 ' + (narrow ? 12 : 13) + 'px ' + FONT;
    var tw = ctx.measureText(text).width, sw = 0;
    if (sub) { ctx.font = '700 10.5px ' + FONT; sw = ctx.measureText(sub).width + 5; }
    var w = tw + sw + 18, h = narrow ? 22 : 24;
    ctx.shadowColor = 'rgba(7,53,122,.18)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
    ctx.fillStyle = bg;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(-w / 2, -h, w, h, 7); else ctx.rect(-w / 2, -h, w, h);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    /* 꼬리 */
    ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(0, 5); ctx.lineTo(5, 0); ctx.fill();
    ctx.textBaseline = 'middle'; ctx.fillStyle = fg;
    var lx = -w / 2 + 9;
    if (sub) { ctx.globalAlpha *= .72; ctx.font = '700 10.5px ' + FONT; ctx.fillText(sub, lx, -h / 2 + .5); ctx.globalAlpha /= .72; lx += sw; }
    ctx.font = '800 ' + (narrow ? 12 : 13) + 'px ' + FONT;
    ctx.fillText(text, lx, -h / 2 + .5);
    ctx.restore();
  }

  function drawSite(s, now) {
    var started = day >= s.start;
    var grow = started ? easeOut(clamp((day - s.start) / 6, 0, 1)) : 0;
    var col = s.fines ? clamp((now - s.colAt) / 600, 0, 1) : 0;
    if (s.term && s.fines) col = Math.max(0, 1 - clamp((now - s.instAt) / 600, 0, 1)) * 1;
    var lift = (hover === s) ? -3 : 0;

    /* 대지 */
    ctx.fillStyle = C.plate; diamond(s.x, s.y, TW * 2, TH * 2); ctx.fill();
    ctx.strokeStyle = s.fines && !s.term ? 'rgba(7,53,122,.45)' : C.plateLine;
    ctx.setLineDash(started ? [] : [4, 4]); ctx.lineWidth = 1.2;
    diamond(s.x, s.y, TW * 2, TH * 2); ctx.stroke(); ctx.setLineDash([]);

    var cx = s.x, cy = s.y + lift, bw = TW * 1.15, hgt = Math.max(3, s.h * grow);
    if (started) {
      box(cx, cy, bw, hgt, mix(C.top, C.fTop, col), mix(C.left, C.fLeft, col), mix(C.right, C.fRight, col));
      /* 짓는 동안 크레인 */
      if (s.crane && grow < 1) {
        var mx = cx + bw * .42, my = cy - 2, top = cy - s.h - 22;
        ctx.strokeStyle = C.sky; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx, top);
        ctx.moveTo(mx - bw * .7, top + 4); ctx.lineTo(mx + 12, top); ctx.stroke();
        ctx.lineWidth = 1; ctx.beginPath();
        ctx.moveTo(mx - bw * .55, top + 3.5); ctx.lineTo(mx - bw * .55, cy - hgt - 6); ctx.stroke();
      }
    } else {
      /* 착공 전 — 깃발 하나 */
      ctx.strokeStyle = C.sky; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - 18); ctx.stroke();
      ctx.fillStyle = C.sky; ctx.beginPath(); ctx.moveTo(cx, cy - 18); ctx.lineTo(cx + 9, cy - 15); ctx.lineTo(cx, cy - 12); ctx.fill();
    }

    /* 출입구 옆 단말기 기둥 */
    if (s.term) {
      var tx = cx - bw * .62, ty = cy + TH * .42;
      box(tx, ty, 9, 16, '#FFFFFF', C.royal, C.cobalt);
    }

    s.by = cy - (started ? hgt : 18) - TW / 4 - 8;
    s.cx = cx; s.started = started;
    s.hit = { l: cx - TW, r: cx + TW, t: s.by - 30, b: s.y + TH };
  }

  /* 꼬리표는 건물을 다 그린 뒤에 얹는다 — 앞 건물이 뒤 현장의 금액을
     가리지 않게 */
  function drawTag(s, now) {
    var cx = s.cx, by = s.by, started = s.started;
    if (s.term && (started || s.instAt > 0)) {
      var k = s.instAt > 0 ? easeBack(clamp((now - s.instAt) / 420, 0, 1)) : 1;
      pill(cx, by, '✓ 단말기 설치', '', '#FFFFFF', C.royal, k);
    } else if (s.fines) {
      var sc = easeBack(clamp((now - s.popAt) / 450, 0, 1));
      pill(cx, by, FINES[s.fines - 1] + '만 원', s.fines + '차', C.navy, '#FFFFFF', sc);
    }
  }

  function drawRings(now) {
    rings = rings.filter(function (r) { return now - r.t < 1100; });
    rings.forEach(function (r) {
      var t = (now - r.t) / 1100;
      ctx.globalAlpha = fade * (1 - t) * .55;
      ctx.strokeStyle = r.c; ctx.lineWidth = 2;
      diamond(r.x, r.y, TW * (2 + t * 2.4), TH * (2 + t * 2.4)); ctx.stroke();
    });
    ctx.globalAlpha = fade;
  }

  function draw(now) {
    ctx.clearRect(0, 0, W, H);
    ctx.globalAlpha = 1;
    drawGrid();
    ctx.globalAlpha = fade;
    drawRings(now);
    sites.forEach(function (s) { drawSite(s, now); });
    sites.forEach(function (s) { drawTag(s, now); });
    ctx.globalAlpha = 1;
  }

  function showSum(dt) {
    shown += (total - shown) * Math.min(1, dt / 220);
    if (Math.abs(total - shown) < .5) shown = total;
    elSum.textContent = Math.round(shown).toLocaleString('ko-KR');
  }

  /* ── 돌리기 ────────────────────────────────────────── */
  function frame(now) {
    if (!running) return;
    var dt = last ? Math.min(now - last, 60) : 16; last = now;
    if (!fading) {
      day += dt / (narrow ? 150 : 135);
      if (day >= DAYS) fading = now;
    } else {
      var f = (now - fading) / 900;
      fade = f < 1 ? 1 - f : f < 2 ? f - 1 : 1;
      if (f >= 1 && lastDay !== -2) { deal(); lastDay = -2; }
      if (f >= 2) { fading = 0; fade = 1; lastDay = -1; }
    }
    var d = Math.floor(day);
    if (d !== lastDay && lastDay !== -2) { lastDay = d; setDate(d); }
    tick(now);
    showSum(dt);
    draw(now);
    requestAnimationFrame(frame);
  }
  function play() {
    if (running || reduce || !visible || document.hidden) return;
    running = true; last = 0; requestAnimationFrame(frame);
  }
  function stop() { running = false; }

  /* 움직이지 않는 한 장면 — 두 달쯤 흐른 뒤 */
  function still() {
    var now = performance.now() - 5000;
    for (var d = 0; d <= 62; d++) { day = d; tick(now); }
    shown = total; elSum.textContent = total.toLocaleString('ko-KR'); setDate(day);
    draw(performance.now());
  }

  /* ── 누르기 ────────────────────────────────────────── */
  function at(e) {
    var r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    for (var i = sites.length - 1; i >= 0; i--) {
      var h = sites[i].hit;
      if (h && x > h.l && x < h.r && y > h.t && y < h.b) return sites[i];
    }
    return null;
  }
  hero.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    var s = at(e);
    if (s !== hover) { hover = s; hero.style.cursor = s && !s.term ? 'pointer' : ''; if (reduce) draw(performance.now()); }
  });
  hero.addEventListener('pointerleave', function () { hover = null; hero.style.cursor = ''; });
  hero.addEventListener('click', function (e) {
    if (e.target.closest('a,button')) return;
    var s = at(e);
    if (!s || s.term) return;
    var now = performance.now();
    s.term = true; s.instAt = now;
    rings.push({ x: s.x, y: s.y, t: now, c: C.cobalt });
    hud.classList.add('is-used');
    hero.style.cursor = '';
    if (reduce) draw(now + 2000);
  });

  /* ── 크기와 보임 ───────────────────────────────────── */
  var lastW = 0;
  function onResize() {
    var w = hero.getBoundingClientRect().width;
    if (Math.abs(w - lastW) < 2) return;   /* 폰 주소창이 줄었다 늘었다 하는 건 무시 */
    lastW = w; layout();
    if (reduce) still(); else draw(performance.now());
  }
  var rt;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(onResize, 120); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting; visible ? play() : stop();
    }).observe(hero);
  }
  document.addEventListener('visibilitychange', function () { document.hidden ? stop() : play(); });

  function boot() { onResize(); play(); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(boot); else boot();
})();
