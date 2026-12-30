/* face-attendance.html — 안면인식 단말기 소개 */
(function () {
  /* ── 견적신청 — 이용요금 아래(#quote)에 face-quote.html 을 끼운다. estimate.js 의 mount() 와 같은 짜임.
     화면 가까이 오면 한 번만 싣고, 안쪽 body 높이에 맞춰 틀을 늘린다(안쪽에 스크롤 창이 생기지 않게) ── */
  var fr = document.getElementById('quoteFrame');
  if (!fr || !fr.dataset.src) return;
  function fresh(src) {                       // 프로토타입 뷰어의 _t 를 안쪽까지 물려준다
    var t = (new URLSearchParams(location.search)).get('_t');
    return t ? src + (src.indexOf('?') < 0 ? '?' : '&') + '_t=' + t : src;
  }
  function fit() {
    try {
      var d = fr.contentDocument;
      if (!d || !d.body) return;
      fr.style.minHeight = '0';
      fr.style.height = Math.ceil(d.body.getBoundingClientRect().height) + 'px';
    } catch (e) {}
  }
  fr.addEventListener('load', function () {
    setTimeout(function () { box && box.classList.add('is-ready'); }, 1200);   // 무슨 일이 있어도 폼은 보이게
    var d;
    try { d = fr.contentDocument; } catch (e) { return; }
    if (!d || !d.body) return;
    d.body.classList.add('is-panel');           // 머리말(q-hero)은 이 장의 이용요금 제목이 대신한다
    var home = d.getElementById('btnHome');     // '메인으로/닫기'는 모달에서 온 버튼 — 여기엔 닫을 것이 없다
    if (home) home.hidden = true;
    var main = d.querySelector('.q-main');     // 따로 열 때의 바닥 여백(128px)은 여기선 판 안에 빈 띠가 된다 — 위 여백과 같게
    if (main) main.style.paddingBottom = d.defaultView.getComputedStyle(main).paddingTop;
    fit();
    if (window.ResizeObserver) new ResizeObserver(fit).observe(d.body);
    (d.fonts && d.fonts.ready ? d.fonts.ready : Promise.resolve()).then(function () { fit(); box && box.classList.add('is-ready'); });
  });
  var box = document.getElementById('quote');
  function mount() { if (!fr.getAttribute('src')) fr.setAttribute('src', fresh(fr.dataset.src)); }
  // 폰: 폼은 윗부분만 보이다가 「견적 작성하기」(또는 접힌 폼 아무 곳)를 누르면 전체가 열린다. #quote 로 오면 처음부터 연다
  var more = document.getElementById('quoteMore');
  function open() { if (box) box.classList.add('is-open'); mount(); }
  if (more) more.addEventListener('click', open);
  if (box) box.addEventListener('click', function (e) { if (!box.classList.contains('is-open') && e.target !== more) open(); });
  if (location.hash === '#quote') open();
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a[href="#quote"]')) open(); });
  // 다 실린 뒤 쉬는 틈에 미리 싣는다 — 내려왔을 때 흰 판이 먼저 보이지 않게(가까이 오면 그 전에라도 싣는다)
  function early() { (window.requestIdleCallback || function (f) { setTimeout(f, 600); })(mount, { timeout: 2500 }); }
  if (document.readyState === 'complete') early(); else addEventListener('load', early);
  if (location.hash === '#quote' || !('IntersectionObserver' in window)) { mount(); return; }
  var io = new IntersectionObserver(function (es) {
    if (es[0].isIntersecting) { mount(); io.disconnect(); }
  }, { rootMargin: '800px 0px' });
  io.observe(fr);
  document.addEventListener('click', function (e) {   // 견적받기 → 아래로 내려가는 길에 미리 싣는다
    if (e.target.closest && e.target.closest('a[href="#quote"]')) mount();
  });
})();

/* ── 사이트 푸터 — 퇴직공제 장(card-reader-2027.js)과 같다 ── */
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
