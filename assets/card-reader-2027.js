/* 퇴직공제 전자카드 단말기 — 2027 과태료 대비
   ─────────────────────────────────────────────────────────
   움직임은 kbz-brand · DESIGN.md 6 이 허락한 것만 쓴다 — 아래에서 살짝
   떠오르며 나타나기, 숫자 카운트업, 단계 흐름이 순서대로 채워지기.
   흔들기·번쩍임·회전·파티클은 없고, 강한 연출은 두 곳(히어로의
   현장 영상 네 장면 · card-reader-2027-hero.js, 과태료 숫자 띠)뿐이다.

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

  /* ── 강한 연출 · 과태료 숫자 띠 ─────────────────────── */
  if (hasGsap && !reduce && document.querySelector('.nums')) {
    ScrollTrigger.create({
      trigger: '.nums', start: 'top 82%', once: true,
      onEnter: function () {
        // 막대가 차례로 솟고, 그 위 금액이 따라 오르며 굴러 올라간다 — 위반할수록 커진다는 계단
        gsap.from('.num .bar', { scaleY: 0, duration: .7, ease: 'power3.out', stagger: .15 });
        gsap.from('.num .n, .num .t', { opacity: 0, duration: .4, ease: 'power2.out', stagger: .075 });
        gsap.utils.toArray('.num .n b').forEach(function (b, i) {
          var to = parseInt(b.getAttribute('data-to'), 10);
          if (!isNaN(to)) { b.textContent = '0'; gsap.delayedCall(i * .15, function () { roll(b, to, .8); }); }
        });
      }
    });
  }

  /* ── 적용 대상 카드 — 조건 줄이 차례로 떠오르고, 숫자는 슬롯처럼 돌다 멈춘다 ──
     자리마다 0~9 숫자 띠를 세로로 세워 위로 굴린다. 3 처럼 작은 수를 세면 0·1·2·3 네 번만 바뀌어
     뚝뚝 끊기고, 소수로 세면 3.0 같은 없는 값이 보여서 — 띠는 늘 정수만 지나간다.
     끝 값은 HTML 에 있다. 띠는 다 돌면 걷어 내 원래 글자로 돌려놓는다 */
  function reel(el, delay) {
    var to = el.textContent, cells = [];
    el.setAttribute('aria-label', to);
    el.textContent = '';
    to.split('').forEach(function (ch, k) {
      var cell = document.createElement('span'), ghost = document.createElement('span'), col = document.createElement('span');
      cell.className = 'reel'; ghost.className = 'reel-g'; col.className = 'reel-c';
      ghost.textContent = ch; ghost.setAttribute('aria-hidden', 'true'); col.setAttribute('aria-hidden', 'true');
      var d = parseInt(ch, 10), list = [], turns = 1 + k;   // 뒤 자리일수록 한 바퀴 더 돌고 늦게 멈춘다
      for (var r = 0; r < turns; r++) for (var x = 0; x < 10; x++) list.push(x);
      for (var y = 0; y <= d; y++) list.push(y);
      col.innerHTML = list.map(function (v) { return '<span class="reel-d">' + v + '</span>'; }).join('');   // i 는 .gate-v i(단위 글자) 꼴을 물려받는다
      cell.appendChild(ghost); cell.appendChild(col); el.appendChild(cell);
      cells.push(cell);
      gsap.fromTo(col, { yPercent: 0 }, { yPercent: -100 * (list.length - 1) / list.length, duration: .7 + k * .15,
        ease: 'power3.out', delay: delay + k * .05 });
    });
    gsap.delayedCall(delay + 1.2, function () { el.textContent = to; el.removeAttribute('aria-label'); });
  }
  if (hasGsap && !reduce && document.querySelector('.gate-list')) {
    ScrollTrigger.create({
      trigger: '.gate-card', start: 'top 82%', once: true,
      onEnter: function () {
        gsap.utils.toArray('.gate-list li').forEach(function (li, i) {
          var d = .15 + i * .3, n = li.querySelector('[data-to]');
          gsap.from(li, { opacity: 0, y: 14, duration: .5, ease: 'power3.out', delay: d });
          gsap.from(li, { '--chk': 0, duration: .35, ease: 'back.out(2.4)', delay: d + .1 });
          if (n) reel(n, d);
        });
      }
    });
  }

  /* ── 근로자가 찍으면, 김반장이 매달 돌린다 ─────────────────
     화면에 들어오면 2.6초마다 다음 단계로 넘어간다. --k 는 줄곧 늘려서 원 위의 점이
     마지막 다음에도 앞으로(시계 방향) 돈다. 한 바퀴를 새로 시작할 때(첫 단계로 돌아올 때)
     위의 1단계가 한 번 찍힌다. 단계를 누르면 그 단계로 앞으로 돌아가 잠시 멈췄다 이어 간다.
     좁은 폭에서는 원 옆 글이 숨으니 가운데 글을 지금 단계로 바꿔 쓴다 */
  var cyc = document.getElementById('cycle');
  if (cyc) {
    var rows = document.querySelectorAll('.cyc-row'), N = rows.length, rowBox = document.querySelector('.cyc-rows');
    var tapEl = document.querySelector('.cyc-in');
    // 오른쪽 3D 심볼(card-reader-2027-symbol.js)에 단계와 한 바퀴를 알린다
    function tell(type, n) { cyc.dispatchEvent(new CustomEvent(type, { detail: n })); }
    var k = 0, timer = null, hold = 0;
    function tap() {
      if (!tapEl || reduce) return;
      tapEl.classList.remove('is-tap'); void tapEl.offsetWidth; tapEl.classList.add('is-tap');
    }
    function paint() {
      var n = ((k % N) + N) % N;
      Array.prototype.forEach.call(rows, function (li, i) {
        li.classList.toggle('is-on', i === n);
        li.querySelector('.cyc-rb').setAttribute('aria-pressed', i === n ? 'true' : 'false');
      });
      tell('cyc:step', n);
    }
    function tick() { if (hold > Date.now()) return; k++; if (k % N === 0) { tap(); tell('cyc:lap', 0); } paint(); }
    function play() { if (!timer && !reduce) { timer = setInterval(tick, 3600); tap(); } }
    function stop() { clearTimeout(timer); clearInterval(timer); timer = null; }
    Array.prototype.forEach.call(rows, function (li, i) {
      li.querySelector('.cyc-rb').addEventListener('click', function () {
        k += (i - (k % N) + N) % N;      // 언제나 앞으로 돈다
        hold = Date.now() + 6000; paint();
      });
    });
    if (rowBox) {
      rowBox.addEventListener('mouseenter', function () { hold = Date.now() + 1e9; });
      rowBox.addEventListener('mouseleave', function () { hold = Date.now() + 1200; });
    }
    paint();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { cyc.classList.add('is-seen'); play(); } else stop(); });
      }, { threshold: .35 }).observe(cyc);
    } else { cyc.classList.add('is-seen'); play(); }
  }

  /* ── 자가진단 ─────────────────────────────────────────
     출입구가 없거나 공구가 나뉘면 들고 다녀야 하니 휴대형, 그게 아니고
     현장을 자주 옮기면 이동형, 둘 다 아니면 벽부형이다. 휴대형 조건이면서
     현장도 자주 옮기면 이동형도 맞으니 둘을 함께 추천한다. 식별자(W400·
     M400·T900)는 견적 화면이 읽는 내부 값이다 */
  // 보이는 단말기(data-view)와 진단 결과(data-pick)만 붙인다 — 보이고 숨기는 것은 CSS 몫이다
  var form = document.getElementById('diag');
  var res = document.getElementById('diagRes');
  var title = document.getElementById('pkTitle');
  var NAME = { W400: '벽부형', T900: '휴대형', M400: '이동형' };
  if (form && res) {
    var tabs = res.querySelectorAll('.pk-tab');
    function view(id) {
      res.setAttribute('data-view', id);
      Array.prototype.forEach.call(tabs, function (t) {
        var on = t.getAttribute('data-id') === id;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
      });
    }
    view(res.getAttribute('data-view') || 'T900');
    Array.prototype.forEach.call(tabs, function (t, i) {
      t.addEventListener('click', function () { view(t.getAttribute('data-id')); });
      t.addEventListener('keydown', function (e) {    // 탭 목록은 좌우 화살표로 옮긴다
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return;
        var n = tabs[(i + d + tabs.length) % tabs.length];
        view(n.getAttribute('data-id')); n.focus(); e.preventDefault();
      });
    });
    form.addEventListener('change', function () {
      var d = new FormData(form);
      var gate = d.get('gate'), split = d.get('split'), move = d.get('move');
      if (!gate || !split || !move) return;
      var ids = (gate === 'no' || split === 'yes') ? (move === 'yes' ? ['T900', 'M400'] : ['T900'])
              : [move === 'yes' ? 'M400' : 'W400'];
      res.setAttribute('data-pick', ids.join(' '));
      view(ids[0]);
      // 추천 단말기가 한 번 통 튄다 — 클래스를 다시 붙여야 답을 바꿀 때마다 다시 돈다
      res.classList.remove('is-pick'); void res.offsetWidth; res.classList.add('is-pick');
      clearTimeout(res._pk); res._pk = setTimeout(function () { res.classList.remove('is-pick'); }, 1000);
      // 제목도 결과로 바꾼다 — 둘이면 「휴대형 또는 이동형」
      if (title) title.innerHTML = '해당 현장은<br><b class="pk-rec">' + ids.map(function (k) { return '<span class="pk-dev">' + NAME[k] + '</span>'; }).join(' 또는 ') + ' 단말기를 추천합니다!</b>';
      // 좁은 폭에서는 결과가 질문 아래에 있으니 거기까지 내려 보여 준다
      if (window.innerWidth <= 980) res.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    });
  }

  /* ── 견적신청 모달 — 넓은 화면(861px~)에서만. card-reader.html 의 것과 같은 짜임.
     링크 href 는 그대로 두어 좁은 화면 · 새 탭 · 스크립트가 죽었을 때는 견적 화면으로 이동한다.
     진단 결과 버튼은 href 가 바뀌므로(quote.html?dev=…) 문서에 한 번 걸어 받는다 ── */
  (function () {
    var dlg = document.getElementById('quoteModal');
    if (!dlg || typeof dlg.showModal !== 'function') return;
    var frame = document.getElementById('quoteFrame'), xBtn = document.getElementById('quoteModalClose');
    var wide = window.matchMedia('(min-width:861px)'), opener = null, loaded = '';
    function close() { dlg.close(); }
    function fit() {                // 완료 화면은 몇 줄뿐이라 모달을 내용에 맞춘다. 폼일 때는 CSS 기본값
      var d; try { d = frame.contentDocument; } catch (err) { return; }
      var card = d && d.getElementById('doneCard'), main = d && d.querySelector('.q-main');
      var on = !!(card && main && card.classList.contains('on'));
      if (!on) { dlg.style.width = dlg.style.height = ''; return; }
      var h = Math.ceil(main.getBoundingClientRect().bottom + (d.defaultView.scrollY || 0)), r = card.getBoundingClientRect();
      dlg.style.width = 'min(' + Math.ceil(r.width + r.left * 2) + 'px, calc(100vw - 40px))';
      dlg.style.height = 'min(' + h + 'px, 88vh, 900px)';
    }
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="quote.html"]');
      if (!a || !wide.matches || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      opener = a;
      var page = a.getAttribute('href');
      if (loaded !== page) { frame.src = page; loaded = page; }
      dlg.showModal(); fit();
      document.body.style.overflow = 'hidden';
    });
    xBtn.addEventListener('click', close);
    addEventListener('resize', fit);
    addEventListener('message', function (e) {        // 완료 화면의 '닫기'가 보내는 신호
      if (e.source === frame.contentWindow && e.data && e.data.kbz === 'close') close();
    });
    dlg.addEventListener('close', function () {
      document.body.style.overflow = '';
      if (opener) { opener.focus(); opener = null; }
    });
    dlg.addEventListener('click', function (e) {      // 배경 클릭으로 닫기
      var r = dlg.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
    });
    frame.addEventListener('load', function () {      // iframe 안에서 누른 Esc 는 부모에 닿지 않는다
      try {
        frame.contentDocument.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); close(); } });
        var card = frame.contentDocument.getElementById('doneCard');
        if (card && window.MutationObserver) new MutationObserver(fit).observe(card, { attributes: true, attributeFilter: ['class'] });
        fit();
      } catch (err) {}
    });
  })();

  /* 커피쿠폰 이벤트 알약 — ×로 닫으면 이번 방문 동안은 다시 띄우지 않는다 */
  (function () {
    var ev = document.getElementById('evFloat'), x = document.getElementById('evFloatX');
    if (!ev || !x) return;
    try { if (sessionStorage.getItem('evFloatOff')) ev.classList.add('is-off'); } catch (e) {}
    x.addEventListener('click', function () {
      ev.classList.add('is-off');
      try { sessionStorage.setItem('evFloatOff', '1'); } catch (e) {}
    });
  })();

  /* ── 사이트 푸터 — 메인 리뉴얼 시안(index.html)의 것과 같다 ── */
/* 푸터 지점 주소 토글 + 복사 */
(function(){
  var tabs=document.querySelector('.ft-addr-tabs');
  var out=document.querySelector('.ft-addr-text');
  var copy=document.querySelector('.ft-addr-copy');
  if(!tabs||!out)return;
  tabs.addEventListener('click',function(e){
    var b=e.target.closest('button[data-addr]');
    if(!b)return;
    tabs.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b?'true':'false');});
    out.textContent=b.getAttribute('data-addr');
  });
  if(copy){
    var timer;
    copy.addEventListener('click',function(){
      var text=out.textContent;
      function done(){copy.classList.add('copied');copy.setAttribute('title','복사됨');clearTimeout(timer);timer=setTimeout(function(){copy.classList.remove('copied');copy.setAttribute('title','주소 복사');},1600);}
      if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(done).catch(function(){fallback(text);done();});}
      else{fallback(text);done();}
    });
    function fallback(text){var ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy');}catch(e){}document.body.removeChild(ta);}
  }
})();

/* 머리 메뉴 — 넓은 화면: 묶음 버튼을 누르면(터치 · 키보드) 펼침, 바깥을 누르거나 Esc 면 닫힘(마우스는 CSS :hover).
     좁은 화면: ☰ 로 패널을 열고 닫는다. 패널은 머리 바로 아래부터 덮는다(수상 띠가 보이는 동안에도 맞게 top 을 잰다) */
  (function(){
    var gnb=document.getElementById('gnb'),tg=document.getElementById('gnbToggle');
    if(!gnb||!tg)return;
    var subs=gnb.querySelectorAll('.has-sub');
    function closeSubs(except){subs.forEach(function(li){if(li!==except){li.classList.remove('open');li.querySelector('.gnb-1').setAttribute('aria-expanded','false');}});}
    subs.forEach(function(li){
      var b=li.querySelector('.gnb-1');
      b.addEventListener('click',function(e){
        if(window.matchMedia('(max-width:980px)').matches)return;
        e.stopPropagation();var on=li.classList.toggle('open');b.setAttribute('aria-expanded',on?'true':'false');closeSubs(li);
      });
    });
    function setOpen(on){
      gnb.classList.toggle('is-open',on);document.body.classList.toggle('gnb-lock',on);
      tg.setAttribute('aria-expanded',on?'true':'false');tg.setAttribute('aria-label',on?'메뉴 닫기':'메뉴 열기');
      if(on)gnb.style.setProperty('--gnb-top',Math.max(0,gnb.getBoundingClientRect().bottom)+'px');
    }
    tg.addEventListener('click',function(){setOpen(!gnb.classList.contains('is-open'));});
    gnb.querySelectorAll('.gnb-menu a').forEach(function(a){a.addEventListener('click',function(){setOpen(false);});});
    document.addEventListener('click',function(e){if(!gnb.contains(e.target))closeSubs();});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'){closeSubs();if(gnb.classList.contains('is-open')){setOpen(false);tg.focus();}}});
    window.addEventListener('resize',function(){if(!window.matchMedia('(max-width:980px)').matches&&gnb.classList.contains('is-open'))setOpen(false);});
  })();

  /* 푸터 패밀리사이트 드롭다운 */
(function(){
  var fam=document.querySelector('.ft-family');
  if(!fam)return;
  var btn=fam.querySelector('.ft-family-btn');
  function close(){fam.classList.remove('open');btn.setAttribute('aria-expanded','false');}
  btn.addEventListener('click',function(e){
    e.stopPropagation();
    var open=fam.classList.toggle('open');
    btn.setAttribute('aria-expanded',open?'true':'false');
  });
  document.addEventListener('click',function(e){if(!fam.contains(e.target))close();});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')close();});
})();
})();
