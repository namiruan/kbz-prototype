/* 퇴직공제 전자카드 단말기 — 2027 과태료 대비
   ─────────────────────────────────────────────────────────
   움직임은 kbz-brand · DESIGN.md 6 이 허락한 것만 쓴다 — 아래에서 살짝
   떠오르며 나타나기, 숫자 카운트업, 단계 흐름이 순서대로 채워지기.
   흔들기·번쩍임·회전·파티클은 없고, 강한 연출은 두 곳(남은 날 띠,
   과태료 숫자 띠)뿐이다.

   연출은 전부 「끝난 모습이 CSS 기본값」이다. gsap 은 거기서 거슬러
   올라가 보여 줄 뿐이라(from), 스크립트가 안 실리거나 CDN 이 막혀도
   화면은 완성된 꼴 그대로 선다. */
(function () {
  'use strict';

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  /* ── 남은 날 ──────────────────────────────────────────
     남은 날도 오늘 날짜도 보는 사람의 달력으로 센다. 마크업에 박아 두면
     하루 만에 거짓말이 되므로 채우는 것도 보이는 것도 여기서 한다 */
  var FROM  = new Date(2026, 6, 7);          /* 2026-07-07 공포 · 달은 0부터 */
  var START = new Date(2027, 0, 8);          /* 2027-01-08 시행 */
  var runway = document.getElementById('runway');
  var nEl = document.getElementById('ddayN');
  var days = 0;

  if (runway && nEl) {
    var today = new Date(); today.setHours(0, 0, 0, 0);
    days = Math.max(0, Math.round((START - today) / 86400000));
    nEl.textContent = days;

    /* 막대는 공포일에서 시행일까지의 길이다. 늘 가득 찬 막대는 아무것도
       말하지 않으므로, 지나온 만큼만 채운다 — 양 끝의 두 날짜가 그 길이다 */
    var fill = document.getElementById('runFill');
    if (fill) {
      var gone = (today - FROM) / (START - FROM);
      gone = Math.max(0, Math.min(1, gone));
      fill.style.transform = 'scaleX(' + gone.toFixed(4) + ')';
    }

    /* 날짜 꼴은 손으로 짜지 않고 Intl 에 맡긴다 — 옆의 「2027. 1. 8.」과
       같은 꼴이 나온다. Intl 이 없는 기기에서는 같은 꼴로 직접 짠다 */
    var td = document.getElementById('runToday');
    if (td) {
      td.setAttribute('datetime', iso(today));
      var f = (window.Intl && Intl.DateTimeFormat)
        ? new Intl.DateTimeFormat('ko-KR', { year: 'numeric', month: 'numeric', day: 'numeric' })
        : null;
      td.textContent = f ? f.format(today)
        : today.getFullYear() + '. ' + (today.getMonth() + 1) + '. ' + today.getDate() + '.';
    }
    runway.setAttribute('data-ready', '');
  }

  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* 숫자가 굴러 올라간다. 끝 값은 이미 들어가 있으니 실패해도 손해가 없다 */
  function roll(el, to, dur) {
    var o = { v: 0 };
    gsap.to(o, {
      v: to, duration: dur, ease: 'power2.out',
      onUpdate: function () { el.textContent = Math.round(o.v); },
      onComplete: function () { el.textContent = to; }
    });
  }

  /* ── 강한 연출 ① 남은 날 띠 ─────────────────────────── */
  if (hasGsap && !reduce && runway) {
    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .from('#runFill', { scaleX: 0, duration: 1.05 }, 0)
      .from('.runway-d', { opacity: 0, y: 12, duration: .6 }, 0)
      .from('.runway-ends', { opacity: 0, y: 8, duration: .5 }, .25)
      .from('.hero-dev', { opacity: 0, y: 18, duration: .8 }, 0);
    roll(nEl, days, 1.05);
  }

  /* ── 강한 연출 ② 과태료 숫자 띠 ─────────────────────── */
  if (hasGsap && !reduce && document.querySelector('.nums')) {
    ScrollTrigger.create({
      trigger: '.nums', start: 'top 82%', once: true,
      onEnter: function () {
        gsap.from('.num', { opacity: 0, y: 18, duration: .6, ease: 'power3.out', stagger: .12 });
        gsap.utils.toArray('.num .n b').forEach(function (b, i) {
          var to = parseInt(b.getAttribute('data-to'), 10);
          if (!isNaN(to)) gsap.delayedCall(i * .12, function () { roll(b, to, .8); });
        });
      }
    });
  }

  /* ── 단계 흐름이 순서대로 채워진다 ───────────────────
     from 을 ScrollTrigger 와 같이 걸면 만들어지는 즉시 opacity 0 을 먹인다.
     방아쇠가 안 당겨지면 그대로 숨은 채 남아 「끝 모습이 기본값」이 깨진다.
     그래서 onEnter 안에서 비로소 from 을 만든다 — 숫자 띠와 같은 꼴이다.
     잇는 선은 좁은 폭에서 없다(세로로 쌓인다) */
  if (hasGsap && !reduce && document.querySelector('.flow')) {
    ScrollTrigger.create({
      trigger: '.flow', start: 'top 80%', once: true,
      onEnter: function () {
        if (window.innerWidth >= 981) {
          gsap.from('.flow-line', { scaleX: 0, duration: 1, ease: 'none' });
        }
        gsap.from('.flow .step', { opacity: 0, y: 14, duration: .5, ease: 'power2.out', stagger: .16 });
      }
    });
  }

  /* ── 자가진단 ─────────────────────────────────────────
     출입구가 없거나 공구가 나뉘면 들고 다녀야 하니 휴대형, 그게 아니고
     현장을 자주 옮기면 이동형, 둘 다 아니면 벽부형이다. 식별자(W400·
     M400·T900)는 견적 화면이 읽는 내부 값이다 */
  var PICK = {
    T900: { name: '휴대형', why: '들고 다니며 그 자리에서 찍어요. 출입구를 통제하지 않거나 인원이 흩어진 현장에 맞습니다.' },
    M400: { name: '이동형', why: '케이스에 담아 옮겨요. 현장을 자주 바꾸는 공사에 맞습니다.' },
    W400: { name: '벽부형', why: '출입구에 고정해요. 드나드는 길이 하나로 모이는 현장에 맞습니다.' }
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
      res.setAttribute('data-pick', id);
      res.querySelector('.k').textContent = '이 현장에 맞는 단말기';
      res.querySelector('.v').textContent = p.name;
      res.querySelector('.d').textContent = p.why;
      res.querySelector('.btn').setAttribute('href', 'quote.html?dev=' + id);
    });
  }
})();
