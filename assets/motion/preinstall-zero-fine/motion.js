/* preinstall-zero-fine — 비트 시트: docs/motion/preinstall-zero-fine-brief.md (5.6초 반복)
 * 관절(svgOrigin)은 Figma pivot 좌표: docs/motion/preinstall-zero-fine-review.md
 * 엄지가 따로 없는 손이라 「엄지로 옆 버튼 누름」은 손 전체가 손목 기준 -2.5° 눌러 주고
 * reader-button 이 2px 들어갔다 나오는 것으로 대신한다. */
(function () {
  'use strict';
  if (!window.gsap) return;

  var NAVY = '#07357A', COBALT = '#004299';
  var LOOP = 5.6;
  var FINAL = 4.9;            // 멈춤 구간 = 움직임 줄이기 정지 화면
  // 손이 단말기를 받쳐 든 자리: part-hand 자리(빠진 뒤)에서 왼쪽으로 70
  var HOLD_X = -70;
  // 들어오기 전: 단말기·손이 화면 오른쪽 아래 밖
  var IN_X = 780, IN_Y = 600;

  function won(v) {
    var n = Math.round(v);
    if (n <= 0) return '0원';
    if (n >= 10000) return Math.ceil(n / 10000) + '만 원';
    return n.toLocaleString('ko-KR') + '원';
  }

  function build(root) {
    var $ = function (id) { return root.querySelector('#pzf-' + id); };
    var calPage = $('cal-page'), calNext = $('cal-page-next');
    var carry = $('carry'), reader = $('reader'), hand = $('hand');
    var button = $('reader-button'), screenOn = $('reader-screen-on');
    var screenText = $('reader-screen-text');
    var notice = $('notice'), amount = $('notice-amount'), stamp = $('notice-stamp');

    var count = { v: 3000000 };
    function renderAmount() { amount.textContent = won(count.v); }

    // 들고 오는 동안 회전 중심 = 받쳐 든 손의 손목 (1060 + HOLD_X, 994)
    var CARRY_O = (1060 + HOLD_X) + ' 994';

    function reset() {
      gsap.set(calPage, { opacity: 1, scaleY: 1, skewX: 0, svgOrigin: '246 160' });
      gsap.set(calNext, { scaleY: 1, svgOrigin: '246 160' });
      gsap.set(carry, { x: IN_X, y: IN_Y, rotation: -8, svgOrigin: CARRY_O });
      gsap.set(reader, { opacity: 1, scaleX: 1, scaleY: 1, svgOrigin: '600 720' });
      gsap.set(hand, { x: HOLD_X, y: 0, rotation: 0, svgOrigin: '1060 994' });
      gsap.set(button, { x: 0 });
      gsap.set(screenOn, { opacity: 0, scale: 0.9, svgOrigin: '595 481' });
      gsap.set(screenText, { opacity: 0 });
      gsap.set(notice, { rotation: 0, svgOrigin: '980 112' });
      gsap.set(amount, { fill: NAVY, opacity: 1 });
      gsap.set(stamp, { opacity: 0, scale: 1.3, svgOrigin: '1034 334' });
      count.v = 3000000; renderAmount();
    }
    reset();

    var tl = gsap.timeline({ repeat: -1, paused: true, defaults: { ease: 'power2.out' } });

    // 0.00–0.40 시작 멈춤
    // 0.40–0.90 달력 넘김: 끝이 들림(예비) → 넘어감 → 아래 장 착지
    tl.to(calPage, { scaleY: 0.96, skewX: 3, duration: 0.1, ease: 'sine.out' }, 0.40)
      .to(calPage, { scaleY: 0.03, skewX: -6, duration: 0.3, ease: 'power2.in' }, 0.50)
      .set(calPage, { opacity: 0 }, 0.80)
      .fromTo(calNext, { scaleY: 0.97 }, { scaleY: 1, duration: 0.25, ease: 'back.out(3)' }, 0.78);

    // 0.90–1.30 멈춤 — 「착공 전날」 읽는 시간
    // 1.30–2.10 손이 단말기를 받쳐 들고 오른쪽 아래에서 들어옴
    //   이동은 power3.out(넘어가면 소매 끝이 화면 안으로 들어오므로 되튐 없음), 손목 회전만 back.out
    tl.to(carry, { x: 0, y: 0, duration: 0.8, ease: 'power3.out' }, 1.30)
      .to(carry, { rotation: 0, duration: 0.8, ease: 'back.out(1.4)' }, 1.30);

    // 2.10–2.40 브래킷에 걸기: 살짝 들었다가(예비) 아래로 딸깍, 단말기 찌그러짐 → 복원
    tl.to(carry, { y: -16, duration: 0.12, ease: 'power2.out' }, 2.10)
      .to(carry, { y: 0, duration: 0.08, ease: 'power2.in' }, 2.22)
      .to(reader, { scaleX: 1.04, scaleY: 0.94, duration: 0.05, ease: 'power1.out' }, 2.30)
      .to(reader, { scaleX: 1, scaleY: 1, duration: 0.15, ease: 'back.out(2.5)' }, 2.35);

    // 2.40–2.70 손 전체로 눌러 줌(엄지 대신) → 버튼 들어감 → 화면 켜짐
    tl.to(hand, { rotation: -2.5, duration: 0.1, ease: 'power2.in' }, 2.42)
      .to(button, { x: -2, duration: 0.06, ease: 'power1.in' }, 2.48)
      .to(button, { x: 0, duration: 0.14, ease: 'back.out(3)' }, 2.56)
      .to(hand, { rotation: 0, duration: 0.16, ease: 'power2.out' }, 2.52)
      .to(screenOn, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(1.8)' }, 2.52)
      .to(screenText, { opacity: 1, duration: 0.2, ease: 'power1.out' }, 2.62);

    // 2.70–3.10 손이 손목 기준으로 빠짐, 손목이 2° 넘어갔다 돌아옴(잔여)
    tl.to(hand, { x: 0, duration: 0.32, ease: 'power2.inOut' }, 2.70)
      .to(hand, { rotation: 2, duration: 0.2, ease: 'sine.out' }, 2.74)
      .to(hand, { rotation: 0, duration: 0.2, ease: 'sine.inOut' }, 2.94);

    // 3.10–3.50 멈춤 — 「설치됨」
    // 3.50–4.30 금액 카운트다운 300만 → 0원, Navy → Cobalt, 끝에서 고지서가 핀 기준 흔들림
    tl.fromTo(count, { v: 3000000 }, { v: 0, duration: 0.8, ease: 'power3.out', onUpdate: renderAmount }, 3.50)
      .to(amount, { fill: COBALT, duration: 0.3, ease: 'power1.inOut' }, 4.00)
      .to(notice, { rotation: 3, duration: 0.12, ease: 'power2.out' }, 4.22)
      .to(notice, { rotation: -1.2, duration: 0.18, ease: 'sine.inOut' }, 4.34)
      .to(notice, { rotation: 0, duration: 0.22, ease: 'sine.out' }, 4.52);

    // 4.30–4.50 도장: 1.3 → 0.92(찌그러짐) → 1(복원)
    tl.to(stamp, { opacity: 0.92, scale: 0.92, duration: 0.1, ease: 'power2.in' }, 4.30)
      .to(stamp, { scale: 1, duration: 0.12, ease: 'back.out(3)' }, 4.40);

    // 4.50–5.20 멈춤(마지막 장면)
    // 5.20–5.60 되감기: 단말기·도장 사라짐, 손은 오른쪽 아래로 빠져나감, 달력 D-2·금액 300만 원 복귀
    tl.to([reader, stamp], { opacity: 0, duration: 0.4, ease: 'power1.inOut' }, 5.20)
      .to(hand, { x: 560, y: 600, duration: 0.4, ease: 'power2.in' }, 5.20)
      .set(calPage, { scaleY: 1, skewX: 0 }, 5.20)
      .to(calPage, { opacity: 1, duration: 0.3, ease: 'power1.inOut' }, 5.25)
      .to(amount, { opacity: 0, duration: 0.15, ease: 'power1.in' }, 5.20)
      .call(function () { count.v = 3000000; renderAmount(); }, null, 5.36)
      .set(amount, { fill: NAVY }, 5.36)
      .to(amount, { opacity: 1, duration: 0.2, ease: 'power1.out' }, 5.38)
      // 처음 상태로 (모두 보이지 않는 사이에)
      .call(reset, null, LOOP - 0.001)
      .set({}, {}, LOOP);

    return tl;
  }

  function start(root) {
    var tl = build(root);
    root.pzfTimeline = tl;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { tl.seek(FINAL, false); tl.pause(); return; }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { e.isIntersecting ? tl.play() : tl.pause(); });
      }, { threshold: 0.25 }).observe(root);
    } else {
      tl.play();
    }
  }

  var roots = document.querySelectorAll('[data-pzf]');
  for (var i = 0; i < roots.length; i++) start(roots[i]);
  window.pzfLoop = LOOP;
})();
