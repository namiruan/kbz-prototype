/* 공유 미리보기 관리(og.html)
   화면마다 그 HTML 을 불러와 <head> 의 og · twitter · 파비콘 · canonical 을 그대로 읽고 점검한다. 값을 여기 따로 적지 않는다.
   화면 목록: GitHub 저장소의 맨 위 *.html 을 읽는다(새 화면이 생기면 저절로 들어온다). 못 읽으면 아래 PAGES 를 쓴다. */
(function () {
  var REPO = 'namiruan/kbz-prototype', BRANCH = 'main';
  var SITE = 'https://namiruan.github.io/kbz-prototype/';
  var PAGES = ['card-reader-2027.html', 'face-attendance.html', 'face-attendance-2027.html', 'index.html', 'estimate.html', 'quote.html',
    'face-quote.html', 'plan-quote.html', 'plan-picker.html', 'login.html', 'face-attendance-app.html', 'face-attendance-worker.html',
    'face-attendance-review.html', 'estimate-prototype.html', 'quote-prototype.html', 'face-attendance-app-prototype.html',
    'face-attendance-worker-prototype.html', 'prototype.html', 'safe-check.html', 'safe-check-b.html'];
  var SKIP = { 'og.html': 1 };
  var NOT_SHARED = /prototype|face-attendance-(app|worker|review)/;   // 프로토타입 뷰어(…-prototype.html · prototype.html)와 앱 화면(현장소장 앱 · 근로자 앱 · 앱에서 여는 후기 작성)은 링크로 공유하지 않아 목록에서 뺀다
  var FIRST = ['card-reader-2027.html', 'face-attendance.html'];   // 실제로 공유하는 단말기 장을 맨 위에
  var TITLE_MAX = 40, DESC_MAX = 80;

  var list = document.getElementById('oaList'), sum = document.getElementById('oaSum');
  var cards = [];

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function meta(doc, key) {
    var e = doc.querySelector('meta[property="' + key + '"]') || doc.querySelector('meta[name="' + key + '"]');
    return e ? (e.getAttribute('content') || '').trim() : '';
  }
  /* 이 관리 화면을 프로토타입 뷰어 · 로컬에서 열어도 그림이 보이게 — 사이트 절대 주소를 지금 위치 기준 상대 주소로 */
  function local(u) { return u && u.indexOf(SITE) === 0 && location.href.indexOf(SITE) !== 0 ? u.slice(SITE.length) : u; }
  function size(u) {
    return new Promise(function (res) {
      if (!u) return res(null);
      var im = new Image(); im.onload = function () { res({ w: im.naturalWidth, h: im.naturalHeight }); }; im.onerror = function () { res(null); }; im.src = local(u);
    });
  }

  function pages() {
    return fetch('https://api.github.com/repos/' + REPO + '/contents/?ref=' + BRANCH, { headers: { Accept: 'application/vnd.github+json' } })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (a) { var f = a.filter(function (x) { return x.type === 'file' && /\.html$/.test(x.name) && !SKIP[x.name] && !NOT_SHARED.test(x.name); }).map(function (x) { return x.name; }); if (!f.length) throw 0; return f; })
      .catch(function () { return PAGES.filter(function (f) { return !NOT_SHARED.test(f); }); })
      .then(function (f) { return f.sort(function (a, b) { var ia = FIRST.indexOf(a), ib = FIRST.indexOf(b); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b); }); });
  }

  function read(file) {
    return fetch(file + '?_=' + Date.now(), { cache: 'no-store' }).then(function (r) { if (!r.ok) throw r.status; return r.text(); })
      .then(function (html) {
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var icon = doc.querySelector('link[rel="icon"][type="image/svg+xml"]') || doc.querySelector('link[rel~="icon"]');
        var d = {
          file: file, title: (doc.querySelector('title') || {}).textContent || '',
          desc: meta(doc, 'description'), canonical: (doc.querySelector('link[rel="canonical"]') || { getAttribute: function () { return ''; } }).getAttribute('href') || '',
          ogTitle: meta(doc, 'og:title'), ogDesc: meta(doc, 'og:description'), ogUrl: meta(doc, 'og:url'), ogImage: meta(doc, 'og:image'),
          ogW: +meta(doc, 'og:image:width') || 0, ogH: +meta(doc, 'og:image:height') || 0, ogAlt: meta(doc, 'og:image:alt'),
          ogType: meta(doc, 'og:type'), ogSite: meta(doc, 'og:site_name'), tw: meta(doc, 'twitter:card'),
          icon: icon ? icon.getAttribute('href') : '', touch: !!doc.querySelector('link[rel="apple-touch-icon"]')
        };
        return size(d.ogImage).then(function (s) { d.real = s; return d; });
      })
      .catch(function () { return { file: file, error: true }; });
  }

  function checks(d) {
    var c = [], url = SITE + d.file;
    function add(ok, good, bad) { c.push({ ok: ok, t: ok ? good : bad }); }
    add(!!d.ogTitle, '제목(og:title) ' + d.ogTitle.length + '자' + (d.ogTitle.length > TITLE_MAX ? '' : ''), '제목(og:title)이 없어요 — 카카오는 <title> 로 대신 보여요');
    if (d.ogTitle && d.ogTitle.length > TITLE_MAX) add(false, '', '제목이 ' + d.ogTitle.length + '자 — 카카오 말풍선에서 ' + TITLE_MAX + '자쯤부터 잘려요');
    add(!!d.ogDesc, '설명(og:description) ' + d.ogDesc.length + '자', '설명(og:description)이 없어요');
    if (d.ogDesc && d.ogDesc.length > DESC_MAX) add(false, '', '설명이 ' + d.ogDesc.length + '자 — ' + DESC_MAX + '자 넘으면 뒤가 잘려요');
    add(!!d.ogImage, '그림(og:image) 있음', '그림(og:image)이 없어요 — 링크만 회색 칸으로 떠요');
    if (d.ogImage) {
      add(/^https:\/\//.test(d.ogImage), '그림 주소가 절대 주소', '그림 주소가 상대 주소 — 스크래퍼가 못 읽어요');
      add(/[?&]v=/.test(d.ogImage), '그림 주소에 ?v= 있음(바꿀 때 올리기)', '그림 주소에 ?v= 가 없어요 — 바꿔도 카카오가 옛 그림을 보여 줘요');
      add(!!d.real, '그림이 열려요' + (d.real ? ' · ' + d.real.w + '×' + d.real.h : ''), '그림을 열 수 없어요 — 주소를 확인하세요');
      if (d.real) {
        add(!d.ogW || (d.ogW === d.real.w && d.ogH === d.real.h), '적어 둔 크기와 실제 크기가 같아요', '적어 둔 크기(' + d.ogW + '×' + d.ogH + ')와 실제(' + d.real.w + '×' + d.real.h + ')가 달라요');
        var r = d.real.w / d.real.h; add(Math.abs(r - 1.91) < .06, '비율 1.91:1', '비율이 ' + r.toFixed(2) + ':1 — 1.91:1(예: 2400×1260)이 아니면 잘려 보여요');
      }
      add(!!d.ogAlt, '그림 설명(og:image:alt) 있음', '그림 설명(og:image:alt)이 없어요');
    }
    add(!!d.ogUrl && d.ogUrl === url, 'og:url 이 이 화면 주소', d.ogUrl ? 'og:url 이 이 화면 주소(' + url + ')와 달라요' : 'og:url 이 없어요');
    add(!!d.canonical && d.canonical === (d.ogUrl || url), 'canonical 이 og:url 과 같아요', d.canonical ? 'canonical 이 og:url 과 달라요' : 'canonical 이 없어요');
    add(d.tw === 'summary_large_image', 'X(트위터) 큰 그림 카드', 'twitter:card 가 summary_large_image 가 아니에요');
    add(!!d.icon && d.touch, '파비콘 · 홈 화면 아이콘 있음', !d.icon ? '파비콘이 없어요' : '홈 화면 아이콘(apple-touch-icon)이 없어요');
    return c;
  }

  function card(d) {
    var li = document.createElement('li'); li.className = 'oa-card';
    var url = SITE + d.file;
    if (d.error) { li.dataset.s = 'none'; li.innerHTML = '<div class="oa-top"><p class="oa-file">' + esc(d.file) + '</p><span class="oa-badge is-none">읽지 못함</span></div>'; return li; }
    var c = checks(d), bad = c.filter(function (x) { return !x.ok; }).length;
    var none = !d.ogImage && !d.ogTitle;
    li.dataset.s = none ? 'none' : bad ? 'warn' : 'ok';
    /* 점검 결과는 상태 배지 자리에 — 다 맞으면 배지 옆 한 줄, 고칠 게 있으면 머리 줄 바로 아래 목록 */
    var badge = '<div class="oa-state">' + (none ? '<span class="oa-badge is-none">설정 없음</span>' : bad ? '<span class="oa-badge is-warn">보완 ' + bad + '</span>' : '<span class="oa-badge">설정됨</span><span class="oa-pass">점검 ' + c.length + '개 모두 맞아요</span>') + '</div>';
    var fav = d.icon ? '<img class="oa-fav" src="' + esc(d.icon) + '" alt="">' : '<span class="oa-fav" aria-hidden="true"></span>';
    var top = '<div class="oa-top">' + fav + '<p class="oa-file"><a href="' + esc(d.file) + '" target="_blank" rel="noopener">' + esc(d.file) + '</a></p><p class="oa-ttl">' + esc(d.title) + '</p>' + badge + '</div>' + chkHtml(c);
    var t = d.ogTitle || d.title, ds = d.ogDesc || d.desc;
    var img = d.ogImage && d.real ? '<img src="' + esc(local(d.ogImage)) + '" alt="' + esc(d.ogAlt) + '" loading="lazy">' : (d.ogImage ? '그림을 열 수 없어요' : '그림 없음');
    var prev = '<div class="oa-prev"><div class="oa-kk"><div class="oa-kk-img">' + img + '</div><div class="oa-kk-body"><p class="oa-kk-t">' + esc(t) + '</p><p class="oa-kk-d">' + esc(ds) + '</p><p class="oa-kk-u">namiruan.github.io</p></div></div>'
      + '<div class="oa-tools"><a href="' + esc(url) + '" target="_blank" rel="noopener">화면 열기</a>'
      + (d.ogImage ? '<a href="' + esc(local(d.ogImage)) + '" target="_blank" rel="noopener">그림 원본</a>' : '')
      + '<a href="https://developers.kakao.com/tool/debugger/sharing" target="_blank" rel="noopener" title="주소 ' + esc(url) + ' 를 넣고 캐시 초기화">카카오 캐시 비우기</a>'
      + '<a href="https://developers.facebook.com/tools/debug/?q=' + encodeURIComponent(url) + '" target="_blank" rel="noopener">페이스북 다시 읽기</a></div></div>';
    if (none) { li.innerHTML = top + prev + '<div><p class="oa-none">이 화면에는 공유 설정이 없어요. 링크를 붙이면 <code>&lt;title&gt;</code> 과 <code>description</code> 만 보이고 그림 칸은 비어요.</p></div>'; return li; }
    function row(k, v, s) { return '<tr><th>' + k + '</th><td>' + (v ? esc(v) + (s ? '<small>' + s + '</small>' : '') : '<span class="v-empty">없음</span>') + '</td></tr>'; }
    var tbl = '<table class="oa-tbl">' + row('og:title', d.ogTitle, d.ogTitle.length + '자') + row('og:description', d.ogDesc, d.ogDesc.length + '자') + row('og:image', d.ogImage, d.ogW ? d.ogW + '×' + d.ogH : '')
      + row('og:image:alt', d.ogAlt) + row('og:url', d.ogUrl) + row('canonical', d.canonical) + row('og:type · site', [d.ogType, d.ogSite].filter(Boolean).join(' · ')) + row('twitter:card', d.tw) + row('파비콘', d.icon) + '</table>';
    li.innerHTML = top + prev + '<div>' + tbl + '</div>';
    return li;
  }
  /* 통과한 항목은 늘어놓지 않는다 — 고칠 것만 안내하고, 다 맞으면 한 줄로 */
  function chkHtml(c) {
    var bad = c.filter(function (x) { return !x.ok; });
    if (!bad.length) return '';
    return '<div class="oa-fix"><p class="oa-fix-h">이것만 보완하세요</p><ul class="oa-chk">' + bad.map(function (x) { return '<li class="is-bad">' + esc(x.t) + '</li>'; }).join('') + '</ul></div>';
  }


  function tally() {
    var n = { ok: 0, warn: 0, none: 0 };
    cards.forEach(function (li) { n[li.dataset.s]++; });
    sum.innerHTML = '<p><b>' + cards.length + '</b>화면</p><p><b>' + n.ok + '</b>설정됨</p><p><b>' + n.warn + '</b>보완 필요</p><p><b>' + n.none + '</b>설정 없음</p>';
  }
  document.getElementById('oaTabs').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-f]'); if (!b) return;
    this.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
    cards.forEach(function (li) { li.hidden = b.dataset.f !== 'all' && li.dataset.s !== b.dataset.f; });
  });

  sum.innerHTML = '<p>화면 목록을 읽는 중…</p>';
  pages().then(function (files) {
    return Promise.all(files.map(read));
  }).then(function (ds) {
    ds.forEach(function (d) { var li = card(d); cards.push(li); list.appendChild(li); });
    tally();
  });
})();
