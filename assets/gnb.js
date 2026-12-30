/* ═══ 공통 머리 메뉴 — 리뉴얼 화면이 모두 함께 쓴다 ═══
   화면에는 <header class="gnb" id="gnb"></header> 만 두고 assets/gnb.css 와 이 파일을 부른다.
   메뉴는 라이브 kbz.co.kr 메뉴(구성 · 펼침 방식 · 모바일 패널)를 그대로 옮기고 「단말기」 묶음을 더했다. 내용은 여기 한 곳에만 있다.
   고치면 부르는 화면 전부의 ?v= 를 올린다:  grep -l "assets/gnb.js" *.html

   라이브와 같은 움직임
   - 넓은 화면: 「김반장 3.0」 · 「단말기」를 누르면 머리 아래에 카드 판이 열린다(다시 누르거나, 바깥을 누르거나, Esc 면 닫힘)
   - 860px 미만: ☰ 로 아래 패널을 연다. 묶음은 눌러서 타일을 펼친다. 아래에 데모 · 상담 신청, 전화번호, 운영시간
   - 900px 미만: 김반장 3.0 로그인 버튼을 숨긴다
   라이브에 없는 것: 「단말기」 묶음, 1단 「견적받기」(estimate.html — estimate-prototype.html 에 끼우는 견적 화면).
   단말기 화면에서 누르면 그 단말기 탭으로 열리게 ?type= 을 붙인다(QUOTE_TYPE).
   메뉴는 두 무리 — 서비스(프리미엄 · 3.0 · 단말기 · 견적받기) | 보조(이용후기 · 블로그). 사이에 세로선, 보조는 작고 옅게
   지금 화면은 주소의 파일 이름으로 찾아 표시한다(해당 1단 메뉴에 is-current · 링크에 aria-current) */
(function () {
  var gnb = document.getElementById('gnb');
  if (!gnb || gnb.childElementCount) return;
  var BASE = '';   /* 화면이 하위 폴더로 가면 여기에 '../' 처럼 */
  gnb.innerHTML = '<div class="gnb-bar"><a class="gnb-logo" href="https://www.kbz.co.kr/" aria-label="김반장 홈"><img src="'+BASE+'images/favicon/favicon.svg?v=2" alt="" width="32" height="25"><svg viewBox="0 0 92 28" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><path d="M15.1846 2.51313e-07L15.1846 2.24332C15.1846 6.36993 13.207 9.30564 9.25181 11.0781C6.87317 12.1306 3.78923 12.7399 4.22972e-08 12.8783L2.94261e-08 8.95944C3.04245 8.87636 5.51789 8.40554 7.41251 7.53313C9.52839 6.57764 10.5794 5.30366 10.5794 3.71118L0.401051 3.71118L0.401051 0.013848L15.1707 0.0138479L15.1846 2.51313e-07ZM1.46591 14.6924L24.5885 14.6924L24.5885 23.4303C24.5885 24.6766 24.3949 25.4797 23.9938 25.8536C23.579 26.2275 22.6939 26.4075 21.3525 26.4075L3.59562 26.4075C2.8765 26.4075 2.33715 26.2413 2.01908 25.909C1.64569 25.5628 1.46591 24.9397 1.46591 24.0811L1.46591 14.6924ZM20.2461 18.4866L5.78065 18.4866L5.78065 22.5856L20.2461 22.5856L20.2461 18.4866ZM20.2184 2.3478e-07L24.5885 2.20427e-07L24.5885 13.1137L20.2184 13.1137L20.2184 2.3478e-07Z"/><path d="M47.4072 11.7151C47.4072 12.5875 47.2274 13.2107 46.8541 13.5846C46.5222 13.9169 45.9966 14.0831 45.2637 14.0831L33.8683 14.0831C33.163 14.0831 32.6514 13.9169 32.3195 13.5846C31.9737 13.2107 31.7939 12.5875 31.7939 11.7151L31.7939 3.01185e-07L36.164 2.86832e-07L36.164 3.10188L43.051 3.10188L43.051 2.64212e-07L47.3934 2.4995e-07L47.3934 11.7151L47.4072 11.7151ZM33.2598 16.7834L37.6299 16.7834L37.6299 22.5302L56.6037 22.5302L56.6037 26.4075L35.4034 26.4075C34.6843 26.4075 34.1449 26.2552 33.8268 25.9367C33.4535 25.5628 33.2737 24.9397 33.2737 24.0673L33.2737 16.7557L33.2598 16.7834ZM36.1778 10.2196L43.0648 10.2196L43.0648 6.8269L36.1778 6.8269L36.1778 10.2196ZM56.3825 9.38872L56.3825 18.182L52.0124 18.182L52.0124 2.3478e-07L56.3825 2.20427e-07L56.3825 5.46983L59.9228 5.46983L59.9228 9.38872L56.3825 9.38872Z"/><path d="M79.2836 2.49224e-07L79.2836 3.79426L73.6966 3.79426C73.9455 4.97132 74.4572 5.9545 75.2455 6.71612C76.2135 7.67161 77.6103 8.29476 79.4081 8.61325L79.4081 12.6568C77.7762 12.5737 76.2273 12.1167 74.7891 11.2859C73.3232 10.455 72.203 9.40257 71.4424 8.11474C70.6541 9.40257 69.4648 10.4688 67.8744 11.3136C66.3809 12.1167 64.915 12.5737 63.4629 12.6568L63.4629 8.61325C65.2607 8.32245 66.6298 7.69931 67.5564 6.74382C68.317 5.9545 68.801 4.97132 68.9808 3.79426L63.5735 3.79426L63.5735 3.00821e-07L79.2836 2.49224e-07ZM84.2622 13.64C86.143 15.2324 87.0834 17.2404 87.0834 19.6637C87.0834 22.087 86.143 24.1088 84.2622 25.729C82.5197 27.2384 80.4868 28 78.1496 28C75.8125 28 73.7519 27.2384 72.0371 25.729C70.1978 24.1088 69.2712 22.087 69.2712 19.6637C69.2712 17.2404 70.1978 15.2324 72.0371 13.64C73.7519 12.1306 75.7986 11.3689 78.1496 11.3689C80.5006 11.3689 82.5058 12.1306 84.2622 13.64ZM75.1348 16.6311C74.2221 17.4619 73.7657 18.4728 73.7657 19.6775C73.7657 20.8823 74.2221 21.8932 75.1348 22.724C76.0061 23.5272 77.0156 23.9426 78.1773 23.9426C79.3389 23.9426 80.3761 23.5411 81.2474 22.724C82.1601 21.8932 82.6165 20.8823 82.6165 19.6775C82.6165 18.4728 82.1601 17.4619 81.2474 16.6311C80.3761 15.8417 79.3528 15.454 78.1773 15.454C77.0018 15.454 76.0061 15.8417 75.1348 16.6311ZM88.162 8.32245L88.162 12.6429L83.7781 12.6429L83.7781 2.34462e-07L88.162 2.20064e-07L88.162 4.4451L91.7023 4.4451L91.7023 8.3363L88.162 8.3363L88.162 8.32245Z"/></svg></a><nav class="gnb-nav" aria-label="주 메뉴"><a class="gnb-1" href="https://www.kbz.co.kr/service/premium">김반장 프리미엄</a><button type="button" class="gnb-1" data-panel="gnbPanelKbz3" aria-expanded="false" aria-controls="gnbPanelKbz3">김반장 3.0<svg class="gnb-chev" viewBox="0 0 16 16" aria-hidden="true"><path fill-rule="evenodd" clip-rule="evenodd" d="M11.9 6.156a.434.434 0 0 1-.056.61l-4 3.334a.434.434 0 0 1-.555 0l-4-3.334a.434.434 0 1 1 .555-.666L7.567 9.203l3.722-3.102a.434.434 0 0 1 .611.055Z" fill="currentColor"/></svg></button><button type="button" class="gnb-1" data-panel="gnbPanelDev" data-group="dev" aria-expanded="false" aria-controls="gnbPanelDev">단말기<svg class="gnb-chev" viewBox="0 0 16 16" aria-hidden="true"><path fill-rule="evenodd" clip-rule="evenodd" d="M11.9 6.156a.434.434 0 0 1-.056.61l-4 3.334a.434.434 0 0 1-.555 0l-4-3.334a.434.434 0 1 1 .555-.666L7.567 9.203l3.722-3.102a.434.434 0 0 1 .611.055Z" fill="currentColor"/></svg></button><span class="gnb-sep" aria-hidden="true"></span><a class="gnb-1 gnb-aux" href="https://www.kbz.co.kr/review/index">이용후기</a><a class="gnb-1 gnb-aux" href="https://blog.naver.com/econkms" target="_blank" rel="noopener">블로그</a><div class="gnb-btns"><a class="gnb-btn gnb-quote" href="'+BASE+'estimate.html" data-track="cta_quote" data-track-pos="gnb">견적받기</a><a data-track="login_kbz3" data-track-pos="gnb" class="gnb-btn gnb-login" href="https://kplus.kbz.co.kr/login/index.sgn" target="_blank" rel="noopener"><span class="gnb-login-spin" aria-hidden="true"><i></i></span><span class="gnb-login-face" aria-hidden="true"></span><span class="gnb-login-t">김반장 3.0 로그인</span></a></div></nav><button type="button" class="gnb-burger" id="gnbBurger" aria-expanded="false" aria-controls="gnbMobile" aria-label="메뉴 열기"><span></span><span></span><span></span></button></div><div class="gnb-panel" id="gnbPanelKbz3" role="region" aria-label="김반장 3.0 메뉴"><div class="gnb-panel-in"><div class="gnb-cards"><a class="gnb-card" href="https://www.kbz.co.kr/service/kbz/kbz_ta_manager"><span class="gnb-card-h"><b>근태관리</b><img src="'+BASE+'images/gnb/sub-category-time.png" alt="" width="30" height="30"></span><span class="gnb-card-d">출퇴근, 근로자 정보, 팀 운영 등<br>현장 인력 관리를 견고하게!</span></a><a class="gnb-card" href="https://www.kbz.co.kr/service/kbz/kbz_social_insurances"><span class="gnb-card-h"><b>4대보험 신고</b><img src="'+BASE+'images/gnb/sub-category-calculator.png" alt="" width="30" height="30"></span><span class="gnb-card-d">고용, 산재, 건강, 국민연금!<br>모든 파일을 한 번에 관리하세요</span></a><a class="gnb-card" href="https://www.kbz.co.kr/service/kbz/kbz_management"><span class="gnb-card-h"><b>현장관리</b><img src="'+BASE+'images/gnb/sub-category-labacorn.png" alt="" width="30" height="30"></span><span class="gnb-card-d">현장의 모든 정보를<br>체계적으로 관리하는 강력함</span></a><a class="gnb-card" href="https://www.kbz.co.kr/service/kbz/kbz_document"><span class="gnb-card-h"><b>원클릭 서류교부</b><img src="'+BASE+'images/gnb/sub-category-paper.png" alt="" width="30" height="30"></span><span class="gnb-card-d">근로계약서, 임금명세서는 기본!<br>건설 노무 서류 간편 다운로드</span></a></div><a class="gnb-card gnb-card-big" href="https://www.kbz.co.kr/service/kbz/kbz_regular_worker"><span class="gnb-card-h"><b>상용직관리</b><svg class="gnb-new" aria-label="NEW" width="37" height="18" viewBox="0 0 37 18" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="37" height="18" rx="4" fill="#115AC6"/><path d="M5.09961 13V4.51562H6.81055L10.8301 10.6211H10.877V4.51562H12.377V13H10.6895L6.6582 6.85938H6.59961V13H5.09961ZM13.9473 13V4.51562H19.3496V5.92188H15.4473V7.96094H19.0215V9.27344H15.4473V11.5938H19.4434V13H13.9473ZM22.9473 13L20.2285 4.51562H21.834L23.791 11.0547H23.8379L25.6191 4.51562H27.0605L28.8418 11.0547H28.9004L30.834 4.51562H32.4512L29.7324 13H28.0215L26.3574 7.19922H26.3105L24.6582 13H22.9473Z" fill="white"/></svg></span><span class="gnb-card-d">건설업에 특화된 김반장으로<br>상용 인사 관리도 한 번에!</span></a></div><div class="gnb-panel-foot"><a href="https://www.kbz.co.kr/">15일 무료! 데모 신청하기<svg class="gnb-go" viewBox="0 0 6 9" aria-hidden="true"><path d="M.94.94 4.69 4.38.94 7.81" fill="none" stroke="currentColor" stroke-width="1.875" stroke-linecap="round" stroke-linejoin="round"/></svg></a><a href="https://www.kbz.co.kr/">상담 신청하기<svg class="gnb-go" viewBox="0 0 6 9" aria-hidden="true"><path d="M.94.94 4.69 4.38.94 7.81" fill="none" stroke="currentColor" stroke-width="1.875" stroke-linecap="round" stroke-linejoin="round"/></svg></a></div></div><div class="gnb-panel gnb-panel-dev" id="gnbPanelDev" role="region" aria-label="단말기 메뉴"><div class="gnb-panel-in"><div class="gnb-cards gnb-cards-2"><a class="gnb-card gnb-card-dev" href="'+BASE+'card-reader-2027.html"><span class="gnb-card-h"><b>퇴직공제 전자카드 단말기</b><img src="'+BASE+'images/gnb/device-card-reader.png" alt="" width="30" height="30"></span><span class="gnb-card-d">2027년 1월 8일 의무화!<br>현장에 알맞은 단말기 찾기</span></a><a class="gnb-card gnb-card-dev" href="'+BASE+'face-attendance.html"><span class="gnb-card-h"><b>안면인식 출퇴근 단말기</b><img src="'+BASE+'images/gnb/device-face.png" alt="" width="30" height="30"></span><span class="gnb-card-d">휴대폰 없이 얼굴만 비추면<br>출퇴근 · 출입 관리 끝</span></a></div></div><div class="gnb-panel-foot"><a href="'+BASE+'estimate.html?type=ecard" data-track="cta_quote" data-track-pos="gnb_dev">단말기 견적받기<svg class="gnb-go" viewBox="0 0 6 9" aria-hidden="true"><path d="M.94.94 4.69 4.38.94 7.81" fill="none" stroke="currentColor" stroke-width="1.875" stroke-linecap="round" stroke-linejoin="round"/></svg></a><a href="tel:1588-3818">전화 상담 1588-3818<svg class="gnb-go" viewBox="0 0 6 9" aria-hidden="true"><path d="M.94.94 4.69 4.38.94 7.81" fill="none" stroke="currentColor" stroke-width="1.875" stroke-linecap="round" stroke-linejoin="round"/></svg></a></div></div><div class="gnb-mobile" id="gnbMobile"><div class="gnb-m-list"><a class="gnb-m-1" href="https://www.kbz.co.kr/service/premium">김반장 프리미엄</a><button type="button" class="gnb-m-1" data-msub="gnbMSubKbz3" aria-expanded="false" aria-controls="gnbMSubKbz3">김반장 3.0<svg class="gnb-chev" viewBox="0 0 16 16" aria-hidden="true"><path fill-rule="evenodd" clip-rule="evenodd" d="M11.9 6.156a.434.434 0 0 1-.056.61l-4 3.334a.434.434 0 0 1-.555 0l-4-3.334a.434.434 0 1 1 .555-.666L7.567 9.203l3.722-3.102a.434.434 0 0 1 .611.055Z" fill="currentColor"/></svg></button><div class="gnb-m-sub" id="gnbMSubKbz3"><a class="gnb-tile" href="https://www.kbz.co.kr/service/kbz/kbz_ta_manager"><b>근태관리</b><img src="'+BASE+'images/gnb/sub-category-time.png" alt="" width="25" height="25"></a><a class="gnb-tile" href="https://www.kbz.co.kr/service/kbz/kbz_social_insurances"><b>4대보험<br>신고</b><img src="'+BASE+'images/gnb/sub-category-calculator.png" alt="" width="25" height="25"></a><a class="gnb-tile" href="https://www.kbz.co.kr/service/kbz/kbz_management"><b>현장관리</b><img src="'+BASE+'images/gnb/sub-category-labacorn.png" alt="" width="25" height="25"></a><a class="gnb-tile" href="https://www.kbz.co.kr/service/kbz/kbz_document"><b>원클릭<br>서류교부</b><img src="'+BASE+'images/gnb/sub-category-paper.png" alt="" width="25" height="25"></a><a class="gnb-tile" href="https://www.kbz.co.kr/service/kbz/kbz_regular_worker"><b>상용직관리</b><svg class="gnb-new" aria-label="NEW" width="37" height="18" viewBox="0 0 37 18" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="37" height="18" rx="4" fill="#115AC6"/><path d="M5.09961 13V4.51562H6.81055L10.8301 10.6211H10.877V4.51562H12.377V13H10.6895L6.6582 6.85938H6.59961V13H5.09961ZM13.9473 13V4.51562H19.3496V5.92188H15.4473V7.96094H19.0215V9.27344H15.4473V11.5938H19.4434V13H13.9473ZM22.9473 13L20.2285 4.51562H21.834L23.791 11.0547H23.8379L25.6191 4.51562H27.0605L28.8418 11.0547H28.9004L30.834 4.51562H32.4512L29.7324 13H28.0215L26.3574 7.19922H26.3105L24.6582 13H22.9473Z" fill="white"/></svg></a></div><button type="button" class="gnb-m-1" data-msub="gnbMSubDev" data-group="dev" aria-expanded="false" aria-controls="gnbMSubDev">단말기<svg class="gnb-chev" viewBox="0 0 16 16" aria-hidden="true"><path fill-rule="evenodd" clip-rule="evenodd" d="M11.9 6.156a.434.434 0 0 1-.056.61l-4 3.334a.434.434 0 0 1-.555 0l-4-3.334a.434.434 0 1 1 .555-.666L7.567 9.203l3.722-3.102a.434.434 0 0 1 .611.055Z" fill="currentColor"/></svg></button><div class="gnb-m-sub" id="gnbMSubDev"><a class="gnb-tile" href="'+BASE+'card-reader-2027.html"><b>퇴직공제<br>전자카드 단말기</b><img src="'+BASE+'images/gnb/device-card-reader.png" alt="" width="25" height="25"></a><a class="gnb-tile" href="'+BASE+'face-attendance.html"><b>안면인식<br>출퇴근 단말기</b><img src="'+BASE+'images/gnb/device-face.png" alt="" width="25" height="25"></a></div><a class="gnb-m-1 gnb-quote" href="'+BASE+'estimate.html" data-track="cta_quote" data-track-pos="gnb_mobile">견적받기</a><span class="gnb-m-sep" aria-hidden="true"></span><a class="gnb-m-1 gnb-aux" href="https://www.kbz.co.kr/review/index">이용후기</a><a class="gnb-m-1 gnb-aux" href="https://blog.naver.com/econkms" target="_blank" rel="noopener">블로그</a></div><div class="gnb-m-cta"><a href="https://www.kbz.co.kr/">15일 무료! 데모 신청하기<svg class="gnb-go" viewBox="0 0 6 9" aria-hidden="true"><path d="M.94.94 4.69 4.38.94 7.81" fill="none" stroke="currentColor" stroke-width="1.875" stroke-linecap="round" stroke-linejoin="round"/></svg></a><a href="https://www.kbz.co.kr/">상담 신청하기<svg class="gnb-go" viewBox="0 0 6 9" aria-hidden="true"><path d="M.94.94 4.69 4.38.94 7.81" fill="none" stroke="currentColor" stroke-width="1.875" stroke-linecap="round" stroke-linejoin="round"/></svg></a></div><div class="gnb-m-contact"><p><span>김반장 프리미엄 이용문의</span><a class="gnb-tel gnb-tel-1" href="tel:1588-3818">1588-3818</a></p><p><span>김반장 고객지원</span><a class="gnb-tel gnb-tel-2" href="tel:1688-8688">1688-8688</a></p><div class="gnb-m-hours"><p><span>고객센터 운영시간</span> <small>(공휴일 / 주말 제외)</small></p><table><tr><th>오전</th><td>09:00 ~ 12:30</td></tr><tr><th>오후</th><td>13:30 ~ 18:00</td></tr></table></div></div></div>';

  /* 견적받기 — 단말기 화면에서는 그 단말기 탭으로 연다(estimate.html 이 ?type= 을 읽는다) */
  var QUOTE_TYPE = { 'card-reader-2027.html': 'ecard', 'face-attendance.html': 'face' };
  var qt = QUOTE_TYPE[(location.pathname.split('/').pop() || '').toLowerCase()];
  if (qt) gnb.querySelectorAll('a.gnb-quote').forEach(function (a) { a.setAttribute('href', BASE + 'estimate.html?type=' + qt); });

  var mqMobile = window.matchMedia('(max-width:859px)');
  var here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  gnb.querySelectorAll('a[href]').forEach(function (a) {
    var h = a.getAttribute('href');
    if (/^(https?:|tel:)/.test(h)) return;
    if (h.split(/[?#]/)[0].split('/').pop().toLowerCase() !== here) return;
    a.setAttribute('aria-current', 'page');
    if (a.classList.contains('gnb-1') || a.classList.contains('gnb-m-1')) a.classList.add('is-current');
    var panel = a.closest('.gnb-panel, .gnb-m-sub');
    if (panel) gnb.querySelectorAll('[data-panel="' + panel.id + '"], [data-msub="' + panel.id + '"]').forEach(function (b) { b.classList.add('is-current'); });
  });

  /* 넓은 화면 — 카드 판 */
  var btns = gnb.querySelectorAll('[data-panel]');
  function closePanels(except) {
    btns.forEach(function (b) {
      if (b === except) return;
      b.setAttribute('aria-expanded', 'false');
      document.getElementById(b.getAttribute('data-panel')).classList.remove('on');
    });
  }
  btns.forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      var p = document.getElementById(b.getAttribute('data-panel'));
      var on = !p.classList.contains('on');
      closePanels(b);
      p.classList.toggle('on', on);
      b.setAttribute('aria-expanded', on ? 'true' : 'false');
    });
  });
  gnb.querySelectorAll('.gnb-panel').forEach(function (p) { p.addEventListener('click', function (e) { e.stopPropagation(); }); });
  document.addEventListener('click', function () { closePanels(); });

  /* 860px 미만 — ☰ 패널 */
  var burger = document.getElementById('gnbBurger');
  function setMobile(on) {
    gnb.classList.toggle('is-open', on);
    document.documentElement.classList.toggle('gnb-lock', on);
    burger.setAttribute('aria-expanded', on ? 'true' : 'false');
    burger.setAttribute('aria-label', on ? '메뉴 닫기' : '메뉴 열기');
    if (on) gnb.style.setProperty('--gnb-top', Math.max(0, gnb.getBoundingClientRect().bottom) + 'px');
  }
  burger.addEventListener('click', function () { setMobile(!gnb.classList.contains('is-open')); });
  gnb.querySelectorAll('[data-msub]').forEach(function (b) {
    b.addEventListener('click', function () {
      var on = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', on ? 'true' : 'false');
      document.getElementById(b.getAttribute('data-msub')).classList.toggle('on', on);
    });
  });
  /* 지금 화면이 든 묶음은 모바일 패널에서 처음부터 펼쳐 둔다 */
  gnb.querySelectorAll('[data-msub].is-current').forEach(function (b) { b.click(); });

  gnb.querySelectorAll('.gnb-panel a, .gnb-mobile a').forEach(function (a) {
    a.addEventListener('click', function () { closePanels(); if (gnb.classList.contains('is-open')) setMobile(false); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    closePanels();
    if (gnb.classList.contains('is-open')) { setMobile(false); burger.focus(); }
  });
  var onMq = function () { closePanels(); if (!mqMobile.matches && gnb.classList.contains('is-open')) setMobile(false); };
  if (mqMobile.addEventListener) mqMobile.addEventListener('change', onMq); else mqMobile.addListener(onMq);
})();
