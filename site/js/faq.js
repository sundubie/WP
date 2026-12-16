/* 자주 묻는 질문 (2026-12-11 새 시안 이식)
   - faq.html: 문제 위치별 묶음 + 질문 검색. 방수 용어 풀이는 왼쪽 탭 하나(?cat=gloss, 2026-12-11 사용자 요청: 아래 고정 칸 대신).
     조건은 주소(?cat=roof, ?q=냄새)에 남긴다.
     시방서·자료도 왼쪽 탭 하나(?cat=docs, 2026-12-12 사용자 요청: 따로 있던 시방서·자료 쪽을 합침). 내용은 faq.html에 있는 [data-faq-docs]를
     보였다 숨겼다 하고, 이 탭에서는 질문 검색 칸을 숨긴다. faq.html?cat=docs#roofguard-spec처럼 자료 위치로 바로 열 수 있다(#만 와도 됨).
   - contact.html: 상담 전에 많이 묻는 질문 5가지 (비용·생활·수명·통행·냄새)
   질문·답은 pentech.kr 자주 묻는 질문 원문(data.js PT_FAQ). 비용·기간 4개는 새 시안에서 옮겼고, 펜테크 확인이 필요한 값(○)은 2026-12-12 사용자 요청으로 지웠다. */
(function () {
  'use strict';
  if (!window.PT) return;
  var $ = PT.$, $$ = PT.$$, esc = PT.esc, EN = PT.EN;
  var FAQ = (EN ? window.PT_FAQ_EN : window.PT_FAQ) || [];
  var COST = (EN ? window.PT_FAQ_COST_EN : window.PT_FAQ_COST) || [];
  var GROUPS = ((EN ? window.PT_FAQ_GROUPS_EN : window.PT_FAQ_GROUPS) || []).map(function (g) {
    return { key: g[0], name: g[1], items: g[0] === 'cost' ? COST : g[2].map(function (i) { return FAQ[i]; }) };
  });
  var TOTAL = GROUPS.reduce(function (s, g) { return s + g.items.length; }, 0);
  var L = EN ? {
    all: 'All', search: 'Search questions', ph: 'e.g. odor, winter, slope, traffic', count: function (n, t) { return (t ? '“' + t + '”: ' : '') + n + ' questions'; },
    none: 'No question matches. Call us at ', unit: '', isNew: 'New', glossT: 'Waterproofing terms', docsT: 'Specs & documents', terms: function (n, t) { return (t ? '“' + t + '”: ' : '') + n + ' terms'; }
  } : {
    all: '전체', search: '질문 검색', ph: '예: 냄새, 겨울, 경사, 통행', count: function (n, t) { return (t ? '「' + t + '」 검색 결과 ' : '') + n + '개 질문'; },
    none: '찾는 질문이 없습니다. 전화로 물어보세요: ', unit: '개', isNew: '신설', glossT: '방수 용어 풀이', docsT: '시방서·자료', terms: function (n, t) { return (t ? '「' + t + '」 검색 결과 ' : '') + '용어 ' + n + '개'; }
  };
  /* 원문 답에 붙어 있는 회사 주소 꼬리를 떼고, " - " 목록은 줄을 바꾼다 */
  function cleanA(a) { var i = a.indexOf('본사 & 기업부설연구소'); if (i > 0) a = a.slice(0, i); return esc(a.trim()).replace(/ - /g, '\n- '); }
  function item(f, open) {
    return '<details class="qa"' + (open ? ' open' : '') + '><summary>' + esc(f.q) + '</summary><div class="qa__a">' + (f.html ? f.a : cleanA(f.a)) + '</div></details>';
  }
  function plain(f) { return (f.q + ' ' + f.a).replace(/<[^>]+>/g, ''); }

  /* ---------- 상담 전에 많이 묻는 질문 5가지 (시공 문의) ---------- */
  var cbox = $('[data-cfaq]');
  if (cbox) {
    var five = EN ? [COST[0], COST[2], COST[3], FAQ[3], FAQ[4]] : [COST[0], COST[2], COST[3], FAQ[21], FAQ[22]];
    cbox.innerHTML = five.filter(Boolean).map(function (f, i) { return item(f, i === 0); }).join('');
    $$('[data-faq-total]').forEach(function (s) { s.textContent = TOTAL; });
  }

  /* ---------- 자주 묻는 질문 쪽 ---------- */
  var root = $('[data-faqp]');
  if (!root) return;
  var qs = new URLSearchParams(location.search);
  /* 방수 용어 풀이: 원문 '용어' 질문 3개의 " - 용어 : 설명"을 표로 (한국어판만) */
  var TERMS = [];
  (EN ? [] : (window.PT_FAQ_GLOSS || [])).forEach(function (i) {
    (FAQ[i].a.split(/(?:^|\s)- /)).forEach(function (seg) {
      var m = seg.match(/^(.+?)\s:\s([\s\S]+)$/); if (!m) return;
      var d = m[2], j = d.indexOf('본사 & 기업부설연구소'); if (j > 0) d = d.slice(0, j);
      TERMS.push([m[1].trim(), d.trim()]);
    });
  });
  var docs = $('[data-faq-docs]'), docCards = docs ? $$('.dcard', docs) : [];
  var hashId = location.hash.slice(1), hashDoc = null;
  docCards.forEach(function (c) { if (c.id === hashId) hashDoc = c; });
  var st = { cat: hashDoc ? 'docs' : qs.get('cat') || (location.hash === '#gloss' ? 'gloss' : ''), q: qs.get('q') || '' };
  if (st.cat && !(st.cat === 'gloss' && TERMS.length) && !(st.cat === 'docs' && docs) && !GROUPS.some(function (g) { return g.key === st.cat; })) st.cat = '';
  var cats = $('[data-faq-cats]'), input = $('[data-faq-q]'), out = $('[data-faq-out]'), cnt = $('[data-faq-count]');
  var form = $('[data-faq-form]'), srcNote = $('[data-faq-src]');
  cats.innerHTML = '<button type="button" data-cat="">' + L.all + ' <small>' + TOTAL + '</small></button>' + GROUPS.map(function (g) {
    return '<button type="button" data-cat="' + g.key + '">' + esc(g.name) + ' <small>' + g.items.length + '</small></button>';
  }).join('') + (TERMS.length ? '<button type="button" data-cat="gloss">' + L.glossT + ' <small>' + TERMS.length + '</small></button>' : '') +
    (docs ? '<button type="button" data-cat="docs">' + L.docsT + ' <small>' + docCards.length + '</small></button>' : '');
  input.value = st.q;

  function writeUrl() {
    var p = new URLSearchParams();
    if (st.cat) p.set('cat', st.cat); if (st.q.trim() && st.cat !== 'docs') p.set('q', st.q.trim());
    var s = p.toString(); history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + (st.cat === 'docs' && hashDoc ? '#' + hashDoc.id : ''));
  }
  function hit(text, t) { return !t || t.split(/\s+/).every(function (w) { return text.toLowerCase().indexOf(w) > -1; }); }
  function render() {
    var t = st.q.trim().toLowerCase(), n = 0, h = '';
    $$('button', cats).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.cat === st.cat); });
    var isDocs = st.cat === 'docs';
    if (docs) docs.hidden = !isDocs;
    form.hidden = cnt.hidden = out.hidden = isDocs; if (srcNote) srcNote.hidden = isDocs;
    if (isDocs) { out.innerHTML = ''; writeUrl(); return; }
    if (st.cat === 'gloss') {
      var terms = TERMS.filter(function (x) { return hit(x[0] + ' ' + x[1], t); });
      out.innerHTML = terms.length ? '<section class="fq-grp gloss"><h2>' + L.glossT + ' <small>' + terms.length + L.unit + '</small></h2><dl>' +
        terms.map(function (x) { return '<div><dt>' + esc(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd></div>'; }).join('') + '</dl></section>'
        : '<p class="fq-empty">' + L.none + '<a class="link num" href="tel:15997041">1599-7041</a></p>';
      cnt.textContent = L.terms(terms.length, st.q.trim());
      writeUrl(); return;
    }
    GROUPS.forEach(function (g) {
      if (st.cat && st.cat !== g.key) return;
      var items = g.items.filter(function (f) { return hit(plain(f), t); });
      n += items.length;
      if (items.length) h += '<section class="fq-grp" id="cat-' + g.key + '"><h2>' + esc(g.name) + (g.key === 'cost' ? ' <span class="badge-new">' + L.isNew + '</span>' : '') +
        ' <small>' + items.length + L.unit + '</small></h2>' + items.map(function (f) { return item(f, !!t); }).join('') + '</section>';
    });
    out.innerHTML = h || '<p class="fq-empty">' + L.none + '<a class="link num" href="tel:15997041">1599-7041</a></p>';
    cnt.textContent = L.count(n, st.q.trim());
    writeUrl();
  }
  cats.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; st.cat = b.dataset.cat; hashDoc = null; render(); });
  input.addEventListener('input', function () { st.q = input.value; render(); });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  render();
  /* 자료 위치(#roofguard-spec)로 열었으면, 칸을 보인 뒤 그 자료로 바로 옮긴다 */
  if (hashDoc) requestAnimationFrame(function () {
    var pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    window.scrollTo({ top: hashDoc.getBoundingClientRect().top + window.pageYOffset - pad, behavior: 'instant' });
  });

})();
