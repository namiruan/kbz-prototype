/* 퇴직공제 전자카드 단말기 — 2027 과태료 대비
   ─────────────────────────────────────────────────────────
   움직임은 kbz-brand · DESIGN.md 6 이 허락한 것만 쓴다 — 아래에서 살짝
   떠오르며 나타나기, 숫자 카운트업, 단계 흐름이 순서대로 채워지기.
   흔들기·번쩍임·회전·파티클은 없고, 강한 연출은 두 곳(히어로의
   현장별 과태료, 과태료 숫자 띠)뿐이다.

   연출은 전부 「끝난 모습이 CSS 기본값」이다. gsap 은 거기서 거슬러
   올라가 보여 줄 뿐이라(from), 스크립트가 안 실리거나 CDN 이 막혀도
   화면은 완성된 꼴 그대로 선다. */
(function () {
  'use strict';

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  /* 숫자가 굴러 올라간다. 끝 값은 이미 들어가 있으니 실패해도 손해가 없다 */
  function roll(el, to, dur, from) {
    var o = { v: from || 0 };
    gsap.to(o, {
      v: to, duration: dur, ease: 'power2.out',
      onUpdate: function () { el.textContent = Math.round(o.v); },
      onComplete: function () { el.textContent = to; }
    });
  }

  /* ── 강한 연출 · 히어로의 현장별 과태료 ─────────────────
     현장이 한 줄씩 들어오고, 걸린 현장은 금액이 굴러 올라간다. 같은
     현장이 또 걸리면 100에서 200으로 오른다. 맨 아래 「0원」이 마지막에
     들어와 겁준 다음 줄에 바로 해법이 붙는다(voice.md). 한 번만 돈다 */
  /* 폰에서는 점검표가 첫 화면 아래에 있다. 로드 때 돌리면 보기 전에
     끝나 버리니 화면에 들어올 때 돌린다. 숫자 띠와 같은 까닭으로
     from 은 onEnter 안에서 만든다 */
  if (hasGsap && !reduce && document.querySelector('.board')) {
    ScrollTrigger.create({
      trigger: '.board', start: 'top 88%', once: true,
      onEnter: function () {
        var tl = gsap.timeline({ delay: .25 });
        tl.from('.board', { opacity: 0, y: 18, duration: .7, ease: 'power3.out' });
        gsap.utils.toArray('.bd-row').forEach(function (row, i) {
          var at = .55 + i * .7;
          tl.from(row, { opacity: 0, y: 12, duration: .5, ease: 'power2.out' }, at);
          var tag = row.querySelector('.bd-tag');
          tl.from(tag, { opacity: 0, x: 8, duration: .4, ease: 'power2.out' }, at + .3);
          var b = tag.querySelector('b[data-to]');
          if (b) {
            var to = parseInt(b.getAttribute('data-to'), 10);
            var from = parseInt(b.getAttribute('data-from'), 10) || 0;
            b.textContent = from;
            tl.call(function () { roll(b, to, .7, from); }, null, at + .3);
          }
        });
        tl.from('.bd-foot', { opacity: 0, y: 12, duration: .6, ease: 'power3.out' }, '+=.5');
      }
    });
  }

  /* ── 강한 연출 · 과태료 숫자 띠 ─────────────────────── */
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
