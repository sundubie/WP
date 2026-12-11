/* 시공 사례: 사진 사례 + 영상을 왼쪽 필터로 함께 거른다. 조건은 주소(?part=roof&building=apt)에 남긴다.
   위의 공법 탭(2026-12-11): 사진 사례는 적용 공법으로, 영상은 제목에 공법 이름이 나오는 것만 */
(function () {
  'use strict';
  var root = document.querySelector('[data-cases]'); if (!root || !window.PT) return;
  var $ = PT.$, $$ = PT.$$, esc = PT.esc, T = PT.T, EN = PT.EN;
  var L = EN ? {
    building: { apt: 'Apartment', house: 'House', public: 'Church/School/Public', biz: 'Shop/Factory', etc: 'Other' },
    method: { roofguard: 'Roof Guard', wallterguard: 'Wallter Guard', penterguard: 'Penter Guard', roadguard: 'Road Guard', polyurea: 'Polyurea' }, allm: 'All methods',
    count: function (c, v) { return c + ' projects, ' + v + ' videos'; }, photo: 'Project',
    empty: 'No projects match these filters yet. Remove a filter, or ask us directly.', reset: 'Clear filters', ask: 'Request a Quote',
    ask2: 'Ask about this method', names: null,
    head: { case: 'Projects', video: 'Videos' }, unit: { case: '', video: '' }, more: { case: 'See all projects', video: 'See all videos' },
    chosen: 'Filters', note: function (p) { return 'The form opens with “' + p + '” already selected.'; }
  } : {
    building: { apt: '아파트', house: '주택·펜션', public: '교회·학교·공공', biz: '상가·공장', etc: '기타' },
    method: { roofguard: '루프가드', wallterguard: '월터가드', penterguard: '펜터가드', roadguard: '로드가드', polyurea: '폴리우레아' }, allm: '전체 공법',
    count: function (c, v) { return '사례 ' + c + '건 · 영상 ' + v + '편'; }, photo: '사진 사례',
    empty: '이 조건의 사례가 아직 없습니다. 조건을 하나 줄이거나 바로 문의해 보세요.', reset: '조건 초기화', ask: '시공 문의',
    ask2: '이 공법으로 시공 문의',
    head: { case: '사진 사례', video: '영상' }, unit: { case: '건', video: '편' }, more: { case: '사진 사례 모두 보기', video: '영상 모두 보기' },
    chosen: '고른 조건', note: function (p) { return '신청서에 「' + p + '」이 미리 골라져 있습니다.'; }
  };
  var CASES = (window.PT_CASES || []).map(function (c, i) { return { kind: 'case', i: i, part: c.part, building: c.building, method: c.method, name: (EN && c.en) || c.name, img: c.img }; });
  var MNAME = { roofguard: '루프가드', wallterguard: '월터가드', penterguard: '펜터가드', roadguard: '로드가드', polyurea: '폴리우레아' };
  var VIDS = (window.PT_VIDEOS || []).map(function (v) {
    return { kind: 'video', id: v.id, part: v.topic, building: v.building, type: v.type, title: v.title, topic: v.topic,
      methods: Object.keys(MNAME).filter(function (k) { return v.title.indexOf(MNAME[k]) > -1; }) };
  });
  var ALL = CASES.concat(VIDS);
  var state = { view: 'all', method: '', part: [], building: [], type: [] };

  /* 주소에서 조건 읽기 */
  var qs = new URLSearchParams(location.search);
  if (qs.get('view') === 'video' || qs.get('view') === 'case') state.view = qs.get('view');
  ['part', 'building', 'type'].forEach(function (k) { if (qs.get(k)) state[k] = qs.get(k).split(','); });
  if (MNAME[qs.get('method')]) state.method = qs.get('method');

  function writeUrl() {
    var p = new URLSearchParams();
    if (state.view !== 'all') p.set('view', state.view);
    if (state.method) p.set('method', state.method);
    ['part', 'building', 'type'].forEach(function (k) { if (state[k].length) p.set(k, state[k].join(',')); });
    var s = p.toString(); history.replaceState(null, '', location.pathname + (s ? '?' + s : ''));
  }
  function byMethod(item, m) { return item.kind === 'case' ? item.method === m : item.methods.indexOf(m) > -1; }
  function match(item, skip) {
    if (skip !== 'method' && state.method && !byMethod(item, state.method)) return false;
    if (state.view === 'case' && item.kind !== 'case') return false;
    if (state.view === 'video' && item.kind !== 'video') return false;
    if (skip !== 'part' && state.part.length && state.part.indexOf(item.part) < 0) return false;
    if (skip !== 'building' && state.building.length && state.building.indexOf(item.building) < 0) return false;
    if (skip !== 'type' && state.type.length && (item.kind !== 'video' || state.type.indexOf(item.type) < 0)) return false;
    return true;
  }
  function caseCard(c) {
    return '<button class="card" type="button" data-case="' + c.i + '"><span class="card__img"><img src="' + PT.BASE + c.img + '" alt="" width="378" height="272" loading="lazy"></span>' +
      '<span class="card__body"><span class="card__title">' + esc(c.name) + '</span><span class="card__tags"><span class="tag">' + T.topic[c.part] + '</span><span class="tag">' + L.method[c.method] + '</span><span class="tag">' + L.building[c.building] + '</span></span></span></button>';
  }
  function render() {
    var list = ALL.filter(function (x) { return match(x); });
    /* 사진 사례를 먼저, 같은 종류 안에서는 원래 순서 */
    list.sort(function (a, b) { return (a.kind === b.kind) ? 0 : (a.kind === 'case' ? -1 : 1); });
    var box = $('[data-results]');
    var card = function (x) { return x.kind === 'case' ? caseCard(x) : PT.videoCard(PT_VIDEOS.filter(function (v) { return v.id === x.id; })[0]); };
    /* 전체 보기에서는 사진 사례와 영상을 따로 묶고, 묶음마다 6개까지만 보인 뒤 '모두 보기' */
    var group = function (kind, items) {
      if (!items.length) return '';
      var more = state.view === 'all' && items.length > 6;
      return '<div class="cards__head"><h2>' + L.head[kind] + ' <span class="num">' + items.length + L.unit[kind] + '</span></h2>' +
        (more ? '<button class="btn btn--line btn--sm" type="button" data-view="' + kind + '">' + L.more[kind] + '</button>' : '') + '</div>' +
        (state.view === 'all' ? items.slice(0, 6) : items).map(card).join('');
    };
    var cs = list.filter(function (x) { return x.kind === 'case'; }), vs = list.filter(function (x) { return x.kind === 'video'; });
    box.innerHTML = list.length ? group('case', cs) + group('video', vs)
      : '<div class="empty" style="grid-column:1/-1"><p>' + L.empty + '</p><button class="btn btn--line btn--sm" type="button" data-reset>' + L.reset + '</button><a class="btn btn--action btn--sm" href="contact.html#form">' + L.ask + '</a></div>';
    var nc = list.filter(function (x) { return x.kind === 'case'; }).length;
    $('[data-count-total]').textContent = L.count(nc, list.length - nc);
    /* 선택지 옆 개수 (그 조건을 고르면 몇 개가 되는지) */
    $$('[data-count]').forEach(function (em) {
      var kv = em.dataset.count.split(':'), k = kv[0], v = kv[1];
      em.textContent = ALL.filter(function (x) { return match(x, k) && (k === 'type' ? x.type === v : x[k] === v); }).length;
    });
    $$('input[type=checkbox]', root).forEach(function (inp) { inp.checked = state[inp.name].indexOf(inp.value) > -1; });
    $$('[data-view]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.view === state.view); });
    $$('[data-only="video"]').forEach(function (f) { f.hidden = state.view === 'case'; });
    /* 공법 탭: 다른 조건은 그대로 둔 채 공법만 바꾸면 몇 개가 되는지 */
    var mt = $('[data-mtabs]');
    if (mt) mt.innerHTML = [''].concat(Object.keys(MNAME)).map(function (k) {
      var c = ALL.filter(function (x) { return match(x, 'method') && (!k || byMethod(x, k)); }).length;
      return '<button type="button" data-method="' + k + '" aria-pressed="' + (state.method === k) + '">' + (k ? L.method[k] : L.allm) + '<small class="num">' + c + '</small></button>';
    }).join('');
    var n = state.part.length + state.building.length + state.type.length;
    $$('[data-filter-n]').forEach(function (s) { s.textContent = n ? '(' + n + ')' : ''; });
    var names = { part: T.topic, building: L.building, type: T.type };
    $('[data-chips]').innerHTML = (n ? '<span class="chips__label">' + L.chosen + '</span>' : '') + ['part', 'building', 'type'].map(function (k) {
      return state[k].map(function (v) { return '<button type="button" data-chip="' + k + ':' + v + '">' + esc(names[k][v]) + ' ×</button>'; }).join('');
    }).join('');
    var cta = $('[data-cases-cta]');
    if (cta) {
      var q = state.part.length === 1 ? (state.part[0] === 'ai' ? 'type=aireka' : 'part=' + state.part[0]) : '';
      if (state.method) q += (q ? '&' : '') + 'method=' + state.method;
      cta.href = 'contact.html' + (q ? '?' + q : '') + '#form';
    }
    var note = $('[data-cases-note]');
    if (note) { note.hidden = state.part.length !== 1; note.textContent = state.part.length === 1 ? L.note(T.topic[state.part[0]]) : ''; }
    writeUrl();
  }
  root.addEventListener('change', function (e) {
    var inp = e.target; if (inp.type !== 'checkbox') return;
    var arr = state[inp.name], i = arr.indexOf(inp.value);
    if (inp.checked && i < 0) arr.push(inp.value); if (!inp.checked && i > -1) arr.splice(i, 1);
    render();
  });
  root.addEventListener('click', function (e) {
    var v = e.target.closest('[data-view]'); if (v) { state.view = v.dataset.view; if (state.view === 'case') state.type = []; render(); }
    var c = e.target.closest('[data-chip]'); if (c) { var kv = c.dataset.chip.split(':'); state[kv[0]].splice(state[kv[0]].indexOf(kv[1]), 1); render(); }
    if (e.target.closest('[data-reset]')) { state.method = ''; state.part = []; state.building = []; state.type = []; render(); }
    var cc = e.target.closest('[data-case]');
    if (cc) {
      var it = CASES[+cc.dataset.case];
      PT.openModal(it.name, '<img src="' + PT.BASE + it.img + '" alt="' + esc(it.name) + '">',
        '<span>' + T.topic[it.part] + ' / ' + L.method[it.method] + '</span><a class="btn btn--action btn--sm" href="contact.html?part=' + it.part + '&method=' + it.method + '#form">' + L.ask2 + '</a>');
    }
    if (e.target.closest('[data-side-open]')) { $('[data-filter-side]').classList.add('is-open'); }
    if (e.target.closest('[data-side-close]')) { $('[data-filter-side]').classList.remove('is-open'); }
  });
  var mtBox = $('[data-mtabs]'); /* 공법 탭은 목록 위 전체 폭이라 root 밖에 있다 */
  if (mtBox) mtBox.addEventListener('click', function (e) { var b = e.target.closest('[data-method]'); if (b) { state.method = b.dataset.method; render(); } });
  render();
})();
