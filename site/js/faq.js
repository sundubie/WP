/* 자주 묻는 질문 (2026-12-11 새 시안 이식)
   - faq.html: 문제 위치별 묶음 + 질문 검색. 조건은 주소(?cat=roof, ?q=냄새)에 남긴다.
   - gloss.html: 방수 용어 풀이 (한국어판만). docs.html: 시방서·자료 (정적 HTML).
     둘 다 2026-12-16 사용자 요청으로 자주 묻는 질문 쪽 왼쪽 탭에서 따로 쪽으로 냈다. 예전 주소 faq.html?cat=gloss / ?cat=docs#자료는 새 쪽으로 보낸다.
     검색 칸 밑 「n개 질문」「용어 n개」 줄도 같은 날 지웠다.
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
  var L = EN ? { all: 'All', none: 'No question matches. Call us at ', unit: '', isNew: 'New' }
    : { all: '전체', none: '찾는 질문이 없습니다. 전화로 물어보세요: ', unit: '개', isNew: '신설' };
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

  /* ---------- 방수 용어 풀이 쪽 (gloss.html, 2026-12-16 자주 묻는 질문 쪽에서 따로 냄) ---------- */
  /* 원문 '용어' 질문 3개의 " - 용어 : 설명"을 표로 (한국어판만) */
  function terms() {
    var T = [];
    (EN ? [] : (window.PT_FAQ_GLOSS || [])).forEach(function (i) {
      (FAQ[i].a.split(/(?:^|\s)- /)).forEach(function (seg) {
        var m = seg.match(/^(.+?)\s:\s([\s\S]+)$/); if (!m) return;
        var d = m[2], j = d.indexOf('본사 & 기업부설연구소'); if (j > 0) d = d.slice(0, j);
        T.push([m[1].trim(), d.trim()]);
      });
    });
    return T;
  }
  function hit(text, t) { return !t || t.split(/\s+/).every(function (w) { return text.toLowerCase().indexOf(w) > -1; }); }
  var none = '<p class="fq-empty">' + L.none + '<a class="link num" href="tel:15997041">1599-7041</a></p>';

  var groot = $('[data-gloss]');
  if (groot) {
    var TERMS = terms(), gin = $('[data-gloss-q]', groot), gout = $('[data-gloss-out]', groot);
    gin.value = new URLSearchParams(location.search).get('q') || '';
    var gRender = function () {
      var q = gin.value.trim(), t = q.toLowerCase();
      var list = TERMS.filter(function (x) { return hit(x[0] + ' ' + x[1], t); });
      gout.innerHTML = list.length ? '<dl class="gloss">' + list.map(function (x) { return '<div><dt>' + esc(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd></div>'; }).join('') + '</dl>' : none;
      history.replaceState(null, '', location.pathname + (q ? '?q=' + encodeURIComponent(q) : ''));
    };
    gin.addEventListener('input', gRender);
    $('[data-gloss-form]', groot).addEventListener('submit', function (e) { e.preventDefault(); });
    gRender();
    return;
  }

  /* ---------- 자주 묻는 질문 쪽 ---------- */
  var root = $('[data-faqp]');
  if (!root) return;
  var qs = new URLSearchParams(location.search);
  /* 예전 주소(faq.html?cat=gloss, ?cat=docs#자료)는 따로 낸 쪽으로 보낸다 */
  var DOC_IDS = ['roofguard-spec', 'penterguard-spec', 'catalog', 'proposal'];
  if (!EN && (qs.get('cat') === 'gloss' || location.hash === '#gloss')) { location.replace('gloss.html'); return; }
  if (qs.get('cat') === 'docs' || DOC_IDS.indexOf(location.hash.slice(1)) > -1) { location.replace('docs.html' + location.hash); return; }
  var st = { cat: qs.get('cat') || '', q: qs.get('q') || '' };
  if (st.cat && !GROUPS.some(function (g) { return g.key === st.cat; })) st.cat = '';
  var cats = $('[data-faq-cats]'), input = $('[data-faq-q]'), out = $('[data-faq-out]'), form = $('[data-faq-form]');
  cats.innerHTML = '<button type="button" data-cat="">' + L.all + ' <small>' + TOTAL + '</small></button>' + GROUPS.map(function (g) {
    return '<button type="button" data-cat="' + g.key + '">' + esc(g.name) + ' <small>' + g.items.length + '</small></button>';
  }).join('');
  input.value = st.q;

  function writeUrl() {
    var p = new URLSearchParams();
    if (st.cat) p.set('cat', st.cat); if (st.q.trim()) p.set('q', st.q.trim());
    var s = p.toString(); history.replaceState(null, '', location.pathname + (s ? '?' + s : ''));
  }
  function render() {
    var t = st.q.trim().toLowerCase(), h = '';
    $$('button', cats).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.cat === st.cat); });
    GROUPS.forEach(function (g) {
      if (st.cat && st.cat !== g.key) return;
      var items = g.items.filter(function (f) { return hit(plain(f), t); });
      if (items.length) h += '<section class="fq-grp" id="cat-' + g.key + '"><h2>' + esc(g.name) + (g.key === 'cost' ? ' <span class="badge-new">' + L.isNew + '</span>' : '') +
        ' <small>' + items.length + L.unit + '</small></h2>' + items.map(function (f) { return item(f, !!t); }).join('') + '</section>';
    });
    out.innerHTML = h || none;
    writeUrl();
  }
  cats.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; st.cat = b.dataset.cat; render(); });
  input.addEventListener('input', function () { st.q = input.value; render(); });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  render();

})();
