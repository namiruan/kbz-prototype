/* face-attendance.html — 안면인식 단말기 소개 */
(function () {
  /* ── 견적신청 모달 — 넓은 화면(861px~)에서만. card-reader-2027.js 의 것과 같은 짜임.
     링크 href 는 그대로 두어 좁은 화면 · 새 탭 · 스크립트가 죽었을 때는 견적 화면으로 이동한다 ── */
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
      var a = e.target.closest && e.target.closest('a[href^="face-quote.html"]');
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
})();
