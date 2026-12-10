/* 퇴직공제 전자카드 단말기 — 2027 과태료 대비 (리뉴얼)
   ─────────────────────────────────────────────────────────
   연출은 전부 「끝난 모습이 기본값」이다. gsap 은 그 상태에서 거슬러
   올라가 보여 줄 뿐이라(from), 스크립트가 안 실리거나 CDN 이 막혀도
   화면은 완성된 꼴 그대로 선다. 그래서 gsap 이 있는지부터 묻고, 없으면
   연출만 건너뛴다. 날짜 축과 자가진단은 gsap 과 무관하게 돈다. */
(function () {
  'use strict';

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  /* ── 날짜 축 ──────────────────────────────────────────
     남은 날도 오늘 날짜도 보는 사람의 달력으로 센다. 마크업에 박아 두면
     하루 만에 거짓말이 되므로 채우는 것도 보이는 것도 여기서 한다 */
  var START = new Date(2027, 0, 8);          /* 2027-01-08 · 달은 0부터 */
  var railIn = document.getElementById('rail');
  var nEl = document.getElementById('ddayN');
  var days = 0;

  if (railIn && nEl) {
    var today = new Date(); today.setHours(0, 0, 0, 0);
    days = Math.max(0, Math.round((START - today) / 86400000));
    nEl.textContent = days;

    /* 날짜 꼴은 손으로 짜지 않고 Intl 에 맡긴다 — 옆칸의 「2027. 1. 8.」과
       같은 꼴이 나온다. Intl 이 없는 기기에서는 같은 꼴로 직접 짠다 */
    var td = document.getElementById('railToday');
    if (td) {
      td.setAttribute('datetime', iso(today));
      var f = (window.Intl && Intl.DateTimeFormat)
        ? new Intl.DateTimeFormat('ko-KR', { year: 'numeric', month: 'numeric', day: 'numeric' })
        : null;
      td.textContent = f ? f.format(today)
        : today.getFullYear() + '. ' + (today.getMonth() + 1) + '. ' + today.getDate() + '.';
    }
    ticks(document.getElementById('railTicks'), days);
    railIn.setAttribute('data-ready', '');
  }

  function iso(d) {
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* 눈금은 남은 날수를 그대로 그린다 — 날이 줄면 눈금도 준다. 다만 70일이
     넘어가면 하루 눈금이 뭉개지므로 그때는 이레 단위로 센다 */
  function ticks(box, n) {
    if (!box) return;
    var step = n > 70 ? 7 : 1;
    var count = Math.min(Math.max(Math.ceil(n / step), 2), 140);
    var every = step === 1 ? 7 : 4;            /* 이레마다 · 네 주마다 한 칸 길게 */
    var html = '';
    for (var i = 0; i <= count; i++) {
      html += '<i' + (i % every === 0 ? ' class="w"' : '') + '></i>';
    }
    box.innerHTML = html;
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

  /* ── 이 장의 한 번뿐인 큰 몸짓 ───────────────────────
     열리자마자 축이 그어지고 남은 날이 올라간다. 기기는 그 축 위에 선다 */
  if (hasGsap && !reduce && railIn) {
    var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from('.rail-fill', { scaleX: 0, duration: 1.05 }, 0)
      .from('.rail-ticks i', { opacity: 0, duration: .5, stagger: { each: .006, from: 'start' } }, .12)
      .from('.rail-marks p', { opacity: 0, y: 8, duration: .5, stagger: .08 }, .08)
      .from('.rail-d', { opacity: 0, y: 10, duration: .6 }, .45)
      .from('.hero-dev', { opacity: 0, y: 22, duration: .8 }, .1);
    roll(nEl, days, 1.05);
  }

  /* ── 과태료 계단 ─────────────────────────────────────
     올라오는 모양이 곧 뜻이라 여기만 연출을 하나 더 둔다 */
  if (hasGsap && !reduce && document.querySelector('.stair-stage')) {
    ScrollTrigger.create({
      trigger: '.stair-stage', start: 'top 80%', once: true,
      onEnter: function () {
        gsap.from('.st .blk', {
          scaleY: 0, transformOrigin: 'bottom center',
          duration: .8, ease: 'power3.out', stagger: .13
        });
        gsap.from('.st .amt', { opacity: 0, y: 10, duration: .5, ease: 'power2.out', stagger: .13, delay: .16 });
        gsap.utils.toArray('.st .amt b').forEach(function (b, i) {
          var to = parseInt(b.textContent, 10);
          if (!isNaN(to)) gsap.delayedCall(.16 + i * .13, function () { roll(b, to, .7); });
        });
      }
    });
  }

  /* ── 자가진단 ─────────────────────────────────────────
     출입구가 없거나 공구가 나뉘면 들고 다녀야 하니 휴대형, 그게 아니고
     현장을 자주 옮기면 이동형, 둘 다 아니면 벽부형이다. 식별자(W400·
     M400·T900)는 견적 화면이 읽는 내부 값이다 */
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
      res.setAttribute('data-pick', id);
      res.querySelector('.k').textContent = '이 현장에 맞는 단말기';
      res.querySelector('.v').textContent = p.name;
      res.querySelector('.d').textContent = p.why;
      res.querySelector('.btn').setAttribute('href', 'quote.html?dev=' + id);
    });
  }
})();
