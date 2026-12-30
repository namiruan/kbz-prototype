/* ═══ 공통 사이트 푸터 — 회사정보 띠. 부르는 화면이 모두 함께 쓴다 ═══
   화면에는 <footer class="site-footer" id="siteFooter"></footer> 만 두고
   assets/footer.css 와 이 파일을 부른다. 내용(전화 · 운영시간 · 지점 주소 ·
   약관 · 패밀리사이트 · 사업자 정보)은 여기 한 곳에만 있다 — 주소나 번호가
   바뀌면 고칠 자리가 하나다. 머리 메뉴(assets/gnb.js)와 같은 방식이다.
   고치면 부르는 화면 전부의 ?v= 를 올린다:  grep -l "assets/footer.js" *.html

   ⚠ card-reader.html · face-attendance.html 은 아직 제 마크업과 CSS 를 따로
      들고 있다. 보이는 꼴은 이것과 같지만 고칠 자리가 셋으로 나뉜다.
      index.html 은 2026-12-30 에 옮겼다 — 그 장은 남색이 #0A2540 에 글자 13px
      이라 옮기면서 #07357A · 14px 로 바뀌었다. 나머지 둘을 옮길 때도 화면을
      보고 옮긴다.

   움직임 셋
   - 지점: 글자 탭을 클릭하면 그 지점 주소로 바뀐다
   - 복사: 주소 옆 단추를 클릭하면 클립보드로, 1.6초 동안 체크 표시
   - 패밀리사이트: 클릭하면 위로 열린다(다시 클릭 · 바깥 클릭 · Esc 면 닫힘) */
(function () {
  var ft = document.getElementById('siteFooter');
  if (!ft || ft.childElementCount) return;
  if (!ft.hasAttribute('data-track-section')) ft.setAttribute('data-track-section', 'footer');

  /* 상품 꼬리는 그 장이 프리미엄 이야기만 할 때만 붙인다. 요금안내처럼 3.0 · 프리미엄 ·
     단말기를 한자리에서 다루는 장에서는 그냥 '김반장' 이다.
     붙이려면 <footer ... data-brand="프리미엄"> 로 적는다 */
  var brandTail = ft.getAttribute('data-brand') || '';

  ft.innerHTML =
    '<div class="inner">' +
    '  <div class="ft-main">' +
    '  <div class="ft-top">' +
    '    <p class="ft-logo" aria-label="김반장"><svg viewBox="0 0 92 28" role="img" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><path d="M15.1846 2.51313e-07L15.1846 2.24332C15.1846 6.36993 13.207 9.30564 9.25181 11.0781C6.87317 12.1306 3.78923 12.7399 4.22972e-08 12.8783L2.94261e-08 8.95944C3.04245 8.87636 5.51789 8.40554 7.41251 7.53313C9.52839 6.57764 10.5794 5.30366 10.5794 3.71118L0.401051 3.71118L0.401051 0.013848L15.1707 0.0138479L15.1846 2.51313e-07ZM1.46591 14.6924L24.5885 14.6924L24.5885 23.4303C24.5885 24.6766 24.3949 25.4797 23.9938 25.8536C23.579 26.2275 22.6939 26.4075 21.3525 26.4075L3.59562 26.4075C2.8765 26.4075 2.33715 26.2413 2.01908 25.909C1.64569 25.5628 1.46591 24.9397 1.46591 24.0811L1.46591 14.6924ZM20.2461 18.4866L5.78065 18.4866L5.78065 22.5856L20.2461 22.5856L20.2461 18.4866ZM20.2184 2.3478e-07L24.5885 2.20427e-07L24.5885 13.1137L20.2184 13.1137L20.2184 2.3478e-07Z"/><path d="M47.4072 11.7151C47.4072 12.5875 47.2274 13.2107 46.8541 13.5846C46.5222 13.9169 45.9966 14.0831 45.2637 14.0831L33.8683 14.0831C33.163 14.0831 32.6514 13.9169 32.3195 13.5846C31.9737 13.2107 31.7939 12.5875 31.7939 11.7151L31.7939 3.01185e-07L36.164 2.86832e-07L36.164 3.10188L43.051 3.10188L43.051 2.64212e-07L47.3934 2.4995e-07L47.3934 11.7151L47.4072 11.7151ZM33.2598 16.7834L37.6299 16.7834L37.6299 22.5302L56.6037 22.5302L56.6037 26.4075L35.4034 26.4075C34.6843 26.4075 34.1449 26.2552 33.8268 25.9367C33.4535 25.5628 33.2737 24.9397 33.2737 24.0673L33.2737 16.7557L33.2598 16.7834ZM36.1778 10.2196L43.0648 10.2196L43.0648 6.8269L36.1778 6.8269L36.1778 10.2196ZM56.3825 9.38872L56.3825 18.182L52.0124 18.182L52.0124 2.3478e-07L56.3825 2.20427e-07L56.3825 5.46983L59.9228 5.46983L59.9228 9.38872L56.3825 9.38872Z"/><path d="M79.2836 2.49224e-07L79.2836 3.79426L73.6966 3.79426C73.9455 4.97132 74.4572 5.9545 75.2455 6.71612C76.2135 7.67161 77.6103 8.29476 79.4081 8.61325L79.4081 12.6568C77.7762 12.5737 76.2273 12.1167 74.7891 11.2859C73.3232 10.455 72.203 9.40257 71.4424 8.11474C70.6541 9.40257 69.4648 10.4688 67.8744 11.3136C66.3809 12.1167 64.915 12.5737 63.4629 12.6568L63.4629 8.61325C65.2607 8.32245 66.6298 7.69931 67.5564 6.74382C68.317 5.9545 68.801 4.97132 68.9808 3.79426L63.5735 3.79426L63.5735 3.00821e-07L79.2836 2.49224e-07ZM84.2622 13.64C86.143 15.2324 87.0834 17.2404 87.0834 19.6637C87.0834 22.087 86.143 24.1088 84.2622 25.729C82.5197 27.2384 80.4868 28 78.1496 28C75.8125 28 73.7519 27.2384 72.0371 25.729C70.1978 24.1088 69.2712 22.087 69.2712 19.6637C69.2712 17.2404 70.1978 15.2324 72.0371 13.64C73.7519 12.1306 75.7986 11.3689 78.1496 11.3689C80.5006 11.3689 82.5058 12.1306 84.2622 13.64ZM75.1348 16.6311C74.2221 17.4619 73.7657 18.4728 73.7657 19.6775C73.7657 20.8823 74.2221 21.8932 75.1348 22.724C76.0061 23.5272 77.0156 23.9426 78.1773 23.9426C79.3389 23.9426 80.3761 23.5411 81.2474 22.724C82.1601 21.8932 82.6165 20.8823 82.6165 19.6775C82.6165 18.4728 82.1601 17.4619 81.2474 16.6311C80.3761 15.8417 79.3528 15.454 78.1773 15.454C77.0018 15.454 76.0061 15.8417 75.1348 16.6311ZM88.162 8.32245L88.162 12.6429L83.7781 12.6429L83.7781 2.34462e-07L88.162 2.20064e-07L88.162 4.4451L91.7023 4.4451L91.7023 8.3363L88.162 8.3363L88.162 8.32245Z"/></svg></p>' +
    '    <p class="ft-logo-sub">4대보험 · 퇴직공제 해결사</p>' +
    '  </div>' +
    '  <dl class="ft-info">' +
    '    <div><dt>고객지원</dt><dd class="ft-tels"><span class="ft-tel-item"><span class="ft-tel-note">김반장 프리미엄</span><a class="ft-tel" href="tel:1588-3818">1588-3818</a></span><span class="ft-tel-item"><span class="ft-tel-note">김반장 3.0</span><a class="ft-tel" href="tel:1688-8688">1688-8688</a></span></dd></div>' +
    '    <div><dt>운영시간</dt><dd>평일 09:00 ~ 12:30, 13:30 ~ 18:00 (주말 · 공휴일 휴무)</dd></div>' +
    '    <div><dt>지점</dt><dd>' +
    '      <div class="ft-addr-tabs"><button type="button" class="on" aria-pressed="true" data-addr="(61246) 전남광주통합특별시 북구 금남로 41 (임동) 에스빌딩 9층">본사</button><button type="button" aria-pressed="false" data-addr="(07222) 서울 영등포구 양평로12가길 14 (양평동4가, 르네상스 한강 오피스텔) 903호">서울</button><button type="button" aria-pressed="false" data-addr="(48508) 부산 남구 수영로 312 (대연동) 21센츄리시티오피스텔 627호">부산</button><button type="button" aria-pressed="false" data-addr="(34186) 대전 유성구 대학로 28 (봉명동) 홍인오피스텔 2002호">대전</button><button type="button" aria-pressed="false" data-addr="(41958) 대구 중구 봉산문화길 49 (봉산동) 봉성빌딩 2층">대구</button></div>' +
    '      <div class="ft-addr-body">' +
    '        <p class="ft-addr-text">(61246) 전남광주통합특별시 북구 금남로 41 (임동) 에스빌딩 9층</p>' +
    '        <button type="button" class="ft-addr-copy" aria-label="주소 복사" title="주소 복사">' +
    '          <svg class="ic-copy" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>' +
    '          <svg class="ic-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12.5l5 5 11-11"/></svg>' +
    '        </button>' +
    '      </div>' +
    '    </dd></div>' +
    '  </dl>' +
    '  </div>' +
    '  <div class="ft-bottom">' +
    '    <nav class="ft-links" aria-label="회사 정보">' +
    '      <a href="#" class="strong">회사소개</a>' +
    '      <a href="#">이용약관</a>' +
    '      <a href="#" class="strong">개인정보처리방침</a>' +
    '      <div class="ft-family">' +
    '        <button type="button" class="ft-family-btn" aria-expanded="false">패밀리사이트<span class="caret" aria-hidden="true">▾</span></button>' +
    '        <ul class="ft-family-menu">' +
    '        <li><a href="http://www.bizpoll.net" target="_blank" rel="noopener">㈜한국경영원</a></li>' +
    '        <li><a href="http://www.taewonsoft.co.kr" target="_blank" rel="noopener">㈜태원소프트</a></li>' +
    '        <li><a href="https://www.econ.co.kr" target="_blank" rel="noopener">건설업무포털 · 이콘</a></li>' +
    '        <li><a href="https://www.bizsee.net" target="_blank" rel="noopener">사회보험관리 · 비즈씨</a></li>' +
    '        <li><a href="https://www.ossem.co.kr" target="_blank" rel="noopener">원격평생교육원 · 오쌤</a></li>' +
    '      </ul>' +
    '      </div>' +
    '    </nav>' +
    '    <p class="ft-legal"><span class="ft-name">㈜한국기업진흥원</span><span>대표자 김태균</span><span>사업자등록번호 409-81-65683</span><span>통신판매업신고 2017-광주-북구-690호</span></p>' +
    '    <p class="ft-copy">©Copyright 2026. All Rights Reserved.</p>' +
    '  </div>' +
    '</div>';

  if (brandTail) {
    var lg = ft.querySelector('.ft-logo');
    if (lg) {
      lg.setAttribute('aria-label', '김반장 ' + brandTail);
      var sp = document.createElement('span');
      sp.className = 'ft-logo-pr';
      sp.setAttribute('aria-hidden', 'true');
      sp.textContent = brandTail;
      lg.appendChild(sp);
    }
  }

  /* ── 지점 주소 탭 + 복사 ── */
  var tabs = ft.querySelector('.ft-addr-tabs');
  var out  = ft.querySelector('.ft-addr-text');
  var copy = ft.querySelector('.ft-addr-copy');
  if (tabs && out) {
    tabs.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-addr]');
      if (!b) return;
      tabs.querySelectorAll('button').forEach(function (x) {
        x.classList.toggle('on', x === b);
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
      });
      out.textContent = b.getAttribute('data-addr');
    });
  }
  if (copy && out) {
    var timer;
    /* 클립보드가 막힌 자리(비보안 맥락 · 권한 거부)에서는 숨은 textarea 로 떨어뜨린다 */
    var fallback = function (text) {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
    };
    var done = function () {
      copy.classList.add('copied');
      copy.setAttribute('title', '복사됨');
      clearTimeout(timer);
      timer = setTimeout(function () {
        copy.classList.remove('copied');
        copy.setAttribute('title', '주소 복사');
      }, 1600);
    };
    copy.addEventListener('click', function () {
      var text = out.textContent;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function () { fallback(text); done(); });
      } else { fallback(text); done(); }
    });
  }

  /* ── 패밀리사이트 ── */
  var fam = ft.querySelector('.ft-family');
  if (!fam) return;
  var btn = fam.querySelector('.ft-family-btn');
  if (!btn) return;
  function close() { fam.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    btn.setAttribute('aria-expanded', fam.classList.toggle('open') ? 'true' : 'false');
  });
  document.addEventListener('click', function (e) { if (!fam.contains(e.target)) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
})();
