/* 퇴직공제 전자카드 단말기 — 2027 시안(B)
   ─────────────────────────────────────────────────────────
   연출은 전부 「끝난 모습이 기본값」이다. 여기서는 gsap 이 그 상태에서
   거슬러 올라가 보여 줄 뿐이라(from), 스크립트가 안 실리거나 CDN 이
   막혀도 화면은 완성된 꼴 그대로 선다. 그래서 gsap 이 있는지부터 묻고,
   없으면 아무것도 하지 않는다. 자가진단만 gsap 과 무관하게 돈다. */
(function () {
  'use strict';

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  /* ── 시행일까지 남은 날 ───────────────────────────────
     보는 사람의 달력으로 센다. 숫자를 마크업에 박아 두면 하루 만에
     거짓말이 되므로, 채우는 것도 보이는 것도 여기서 한다 */
  var START = new Date(2027, 0, 8);          /* 2027-01-08 · 달은 0부터 */
  var nEl = document.getElementById('ddayN');
  if (nEl) {
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var days = Math.max(0, Math.round((START - today) / 86400000));
    nEl.textContent = days;
    var wrap = nEl.closest('.dday');
    if (wrap) wrap.setAttribute('data-ready', '');
    if (hasGsap && !reduce) roll(nEl, days, 1.1);
  }

  /* 숫자가 굴러 올라간다. 끝 값은 이미 들어가 있으니 실패해도 손해가 없다 */
  function roll(el, to, dur) {
    var o = { v: 0 };
    gsap.to(o, {
      v: to, duration: dur, ease: 'power2.out',
      onUpdate: function () { el.textContent = Math.round(o.v); },
      onComplete: function () { el.textContent = to; }
    });
  }

  /* ── 과태료 막대 ─────────────────────────────────────── */
  if (hasGsap && !reduce && document.querySelector('.bars')) {
    gsap.from('.bars .bar', {
      scaleX: 0, transformOrigin: 'left center',
      duration: .9, ease: 'power3.out', stagger: .14,
      scrollTrigger: { trigger: '.bars', start: 'top 78%' }
    });
    gsap.utils.toArray('.bars .val b').forEach(function (b) {
      var to = parseInt(b.textContent, 10);
      if (isNaN(to)) return;
      ScrollTrigger.create({
        trigger: b, start: 'top 90%', once: true,
        onEnter: function () { roll(b, to, .9); }
      });
    });
  }

  /* ── 찍기 → 집계 → 신고 ──────────────────────────────
     좁은 폭에서는 고정하지 않는다. 세로로 쌓인 단계가 화면보다 길어
     고정하면 오히려 읽기 어렵다 */
  if (hasGsap && !reduce && document.querySelector('.flow-stage')) {
    ScrollTrigger.matchMedia({
      '(min-width: 981px)': function () {
        var tl = gsap.timeline({
          scrollTrigger: {
            trigger: '.flow-stage', start: 'top top', end: '+=150%',
            pin: true, scrub: .4, anticipatePin: 1
          }
        });
        tl.from('.flow-fill', { scaleX: 0, ease: 'none' }, 0)
          .from('.flow .step:nth-child(2)', { opacity: .22, y: 12, ease: 'none' }, 0)
          .from('.flow .step:nth-child(3)', { opacity: .22, y: 12, ease: 'none' }, .45);
      }
    });
  }

  /* ── 자가진단 ─────────────────────────────────────────
     출입구가 없거나 공구가 나뉘면 들고 다녀야 하니 휴대형,
     그게 아니고 현장을 자주 옮기면 이동형, 둘 다 아니면 벽부형이다.
     식별자(W400·M400·T900)는 견적 화면이 읽는 내부 값이다 */
  var PICK = {
    T900: { name: '휴대형', why: '들고 다니며 그 자리에서 찍습니다. 출입구를 통제하지 않거나 인원이 흩어진 현장에 맞습니다.' },
    M400: { name: '이동형', why: '케이스에 담아 옮깁니다. 현장을 자주 바꾸는 공사에 맞습니다.' },
    W400: { name: '벽부형', why: '출입구에 고정합니다. 드나드는 길이 하나로 모이는 현장에 맞습니다.' }
  };
  var form = document.getElementById('diag');
  var res = document.getElementById('diagRes');
  if (form && res) {
    form.addEventListener('change', function () {
      var d = new FormData(form);
      var gate = d.get('gate'), split = d.get('split'), move = d.get('move');
      if (!gate || !split || !move) return;
      var id = (gate === 'no' || split === 'yes') ? 'T900' : (move === 'yes' ? 'M400' : 'W400');
      var p = PICK[id];
      res.setAttribute('data-state', 'done');
      res.querySelector('.k').textContent = '이 현장에 맞는 단말기';
      res.querySelector('.v').textContent = p.name;
      res.querySelector('.d').textContent = p.why;
      var btn = res.querySelector('.btn');
      btn.setAttribute('href', 'quote.html?dev=' + id);
    });
  }
})();
