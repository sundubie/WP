/* 펜테크 리뉴얼 공통 스크립트
   띠 배너, 헤더(메가메뉴), 모바일 메뉴, 검색, 글자 크기, 탭, 영상 카드·창, 시즌 팝업, FAQ */
(function () {
  'use strict';
  var html = document.documentElement;
  var EN = html.lang === 'en';
  var BASE = EN ? '../' : '';
  var T = EN ? {
    play: 'Play video', ytOpen: 'Watch on YouTube', ask: 'Ask about this', korean: 'Korean audio',
    topic: { roof: 'Roof', wall: 'Wall', floor: 'Floor', ai: 'AI check' },
    type: { cause: 'Why it leaks', process: 'How it is done', result: 'Before & after', voice: 'Customer voice', news: 'News' },
    groups: { page: 'Pages', video: 'Videos', faq: 'FAQ', case: 'Projects' }, none: 'No results. Try a shorter word, or call us.',
    all: 'All'
  } : {
    play: '영상 재생', ytOpen: '유튜브에서 보기', ask: '이 내용으로 시공 문의', korean: '',
    topic: { roof: '지붕·옥상', wall: '외벽', floor: '바닥·주차장', ai: 'AI 진단' },
    type: { cause: '왜 새나요', process: '시공 과정', result: '시공 전후', voice: '고객 증언', news: '회사 소식' },
    groups: { page: '페이지', video: '영상', faq: '자주 묻는 질문', case: '시공 사례' }, none: '찾는 내용이 없습니다. 더 짧은 말로 검색하거나 1599-7041로 전화 주세요.',
    all: '전체'
  };
  window.PT = { EN: EN, BASE: BASE, T: T };

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  PT.$ = $; PT.$$ = $$; PT.esc = esc;

  /* ---- 같은 쪽 안 이동: 순간이동 대신 천천히 스크롤 (2026-12-10 사용자 요청)
     브라우저 기본 부드러운 스크롤은 빠르고, 컴퓨터의 '애니메이션 효과'가 꺼져 있으면 아예 건너뛰어서 직접 움직인다.
     거리에 따라 0.8~1.5초, 처음과 끝이 느린 곡선. 사용자가 휠·터치·키를 쓰면 바로 멈춘다. ---- */
  var scrollRun = 0;
  PT.scrollToY = function (y) {
    var from = window.pageYOffset, max = document.documentElement.scrollHeight - window.innerHeight;
    var to = Math.max(0, Math.min(y, max)), dist = to - from;
    if (Math.abs(dist) < 2) return;
    var dur = Math.max(800, Math.min(1500, 500 + Math.abs(dist) * 0.35)), t0 = null, run = ++scrollRun;
    var ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    var stop = function () { scrollRun++; off(); };
    var off = function () { ['wheel', 'touchstart', 'keydown'].forEach(function (ev) { window.removeEventListener(ev, stop); }); };
    ['wheel', 'touchstart', 'keydown'].forEach(function (ev) { window.addEventListener(ev, stop, { passive: true }); });
    (function step(now) {
      if (run !== scrollRun) return;
      if (t0 === null) t0 = now;
      var k = Math.min(1, (now - t0) / dur);
      window.scrollTo({ top: from + dist * ease(k), behavior: 'instant' });
      if (k < 1) requestAnimationFrame(step); else off();
    })(performance.now());
  };
  PT.scrollToEl = function (el) {
    var pad = parseFloat(getComputedStyle(html).scrollPaddingTop) || 0;
    PT.scrollToY(el.getBoundingClientRect().top + window.pageYOffset - pad);
  };
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest('a[href^="#"]'); if (!a || a.classList.contains('skip')) return;
    var id = decodeURIComponent(a.getAttribute('href').slice(1)), el = id && document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    /* 기술공법 탭 패널은 탭 코드가 열고 탭 줄까지 천천히 올라간다 */
    if (el.getAttribute('role') === 'tabpanel') window.dispatchEvent(new HashChangeEvent('hashchange'));
    else PT.scrollToEl(el);
  });

  /* ---- 글자 크기 [가+][가-]: 지금 크기 쪽 버튼은 눌린 상태(더 누를 수 없음) ---- */
  if (store('pt-fs') === 'lg') html.classList.add('fs-lg');
  function syncFs() {
    var lg = html.classList.contains('fs-lg');
    $$('[data-fs]').forEach(function (b) { b.setAttribute('aria-pressed', (b.dataset.fs === 'lg') === lg); });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-fs]'); if (!b) return;
    html.classList.toggle('fs-lg', b.dataset.fs === 'lg'); store('pt-fs', b.dataset.fs); syncFs();
  });

  /* ---- 띠 배너 ---- */
  var strip = $('[data-strip]');
  if (strip) {
    if (store('pt-strip-hide') === today()) strip.hidden = true;
    $('[data-strip-close]', strip).addEventListener('click', function () { strip.hidden = true; });
    $('[data-strip-today]', strip).addEventListener('click', function () { store('pt-strip-hide', today()); strip.hidden = true; });
  }

  /* ---- 헤더: 스크롤 시 높이 줄이기 ---- */
  var header = $('[data-header]');
  var onScroll = function () { header.classList.toggle('is-small', window.scrollY > 40); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---- 메가메뉴: 어느 메뉴든 전체 펼침, 고른 열만 밝게 ---- */
  var mega = $('[data-mega]'), closeTimer;
  var gnbLinks = $$('.gnb__link'), cols = $$('.mega__col[data-col]');
  function setActive(i) {
    gnbLinks.forEach(function (a) { a.classList.toggle('is-active', a.dataset.col === String(i)); });
    cols.forEach(function (c) { c.classList.toggle('is-active', c.dataset.col === String(i)); });
  }
  function openMega(i) { clearTimeout(closeTimer); header.classList.add('is-open'); setActive(i); }
  function closeMega() { header.classList.remove('is-open'); setActive(-1); showSide('default'); }
  function laterClose() { clearTimeout(closeTimer); closeTimer = setTimeout(closeMega, 300); }
  gnbLinks.forEach(function (a) {
    a.addEventListener('mouseenter', function () { openMega(a.dataset.col); });
    a.addEventListener('focus', function () { openMega(a.dataset.col); });
  });
  cols.forEach(function (c) {
    c.addEventListener('mouseenter', function () { openMega(c.dataset.col); });
    c.addEventListener('focusin', function () { openMega(c.dataset.col); });
  });
  if (mega) {
    mega.addEventListener('mouseenter', function () { clearTimeout(closeTimer); });
    mega.addEventListener('mouseleave', laterClose);
    $('[data-gnb]').addEventListener('mouseleave', laterClose);
    header.addEventListener('focusout', function (e) { if (!header.contains(e.relatedTarget)) closeMega(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && header.classList.contains('is-open')) {
        var cur = $('.gnb__link.is-active'); closeMega(); if (cur) cur.focus();
      }
    });
    $$('.gnb__link').forEach(function (a) {
      a.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown') { e.preventDefault(); var first = $('.mega__col[data-col="' + a.dataset.col + '"] a'); if (first) first.focus(); }
      });
    });
  }
  /* 영상으로 보기에 올리면 오른쪽 칸을 썸네일로 바꾼다 */
  function showSide(which) { $$('[data-side]').forEach(function (s) { s.hidden = s.dataset.side !== which; }); }
  var pv = $('[data-preview="videos"]'), pvList = $('[data-mega-videos]'), pvFilled = false;
  function fillPreview() {
    if (pvFilled || !pvList || !window.PT_VIDEOS) return; pvFilled = true;
    ['uxeToRFAPY8', '9_C5nbqkTNU', '36cPU5Ue2kc'].map(videoById).filter(Boolean).forEach(function (v) {
      var li = document.createElement('li');
      li.innerHTML = '<a href="https://www.youtube.com/watch?v=' + v.id + '" data-video="' + v.id + '"><img src="https://i.ytimg.com/vi/' + v.id + '/mqdefault.jpg" alt="" width="112" height="63" loading="lazy"><span>' + esc(v.title) + '</span></a>';
      pvList.appendChild(li);
    });
  }
  if (pv) {
    ['mouseenter', 'focus'].forEach(function (ev) { pv.addEventListener(ev, function () { fillPreview(); showSide('videos'); }); });
    $$('.mega__col a').forEach(function (a) { if (a !== pv) a.addEventListener('mouseenter', function () { showSide('default'); }); });
  }

  /* ---- 모바일 메뉴 ---- */
  var mnav = $('[data-mnav]'), mOpen = $('[data-mnav-open]');
  if (mnav && mOpen) {
    mOpen.addEventListener('click', function () { mnav.hidden = false; mOpen.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden'; $('[data-mnav-close]').focus(); });
    $('[data-mnav-close]').addEventListener('click', function () { mnav.hidden = true; mOpen.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; mOpen.focus(); });
    mnav.addEventListener('click', function (e) { if (e.target.closest('a')) { mnav.hidden = true; document.body.style.overflow = ''; } });
  }

  /* ---- 언어 전환: 지금 보는 위치(#, ?)를 그대로 넘긴다 ---- */
  $$('[data-lang-link], .mnav__tools a[hreflang]').forEach(function (a) {
    a.addEventListener('click', function () { a.href = a.getAttribute('href').split(/[?#]/)[0] + location.search + location.hash; });
  });

  /* ---- 영상 카드 / 영상 창 ---- */
  function videoById(id) { return (window.PT_VIDEOS || []).filter(function (v) { return v.id === id; })[0]; }
  PT.videoCard = function (v) {
    return '<button class="card" type="button" data-video="' + v.id + '">' +
      '<span class="card__img"><img src="https://i.ytimg.com/vi/' + v.id + '/mqdefault.jpg" alt="" width="320" height="180" loading="lazy">' +
      '<span class="card__play" aria-hidden="true"><svg viewBox="0 0 10 12"><path d="M0 0v12l10-6z"/></svg></span></span>' +
      '<span class="card__body"><span class="card__title">' + esc(v.title) + '</span><span class="card__tags">' +
      '<span class="tag">' + T.topic[v.topic] + '</span><span class="tag tag--data">' + T.type[v.type] + '</span>' +
      (EN ? '<span class="tag">' + T.korean + '</span>' : '') + '</span></span>' +
      '<span class="sr-only">' + T.play + '</span></button>';
  };
  $$('[data-video-cards]').forEach(function (box) {
    box.innerHTML = box.dataset.videoCards.split(',').map(videoById).filter(Boolean).map(PT.videoCard).join('');
  });
  var feat = $('[data-featured-videos]');
  if (feat && window.PT_VIDEOS) feat.innerHTML = ['uxeToRFAPY8', '9_C5nbqkTNU', '36cPU5Ue2kc'].map(videoById).filter(Boolean).map(PT.videoCard).join('');

  var modal = $('[data-modal]'), lastFocus;
  PT.openModal = function (title, mediaHtml, footHtml) {
    lastFocus = document.activeElement;
    $('[data-modal-title]').textContent = title;
    $('[data-modal-media]').innerHTML = mediaHtml;
    $('[data-modal-foot]').innerHTML = footHtml || '';
    modal.hidden = false; document.body.style.overflow = 'hidden';
    $('[data-modal-close]').focus();
  };
  function closeModal() { modal.hidden = true; $('[data-modal-media]').innerHTML = ''; document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); }
  if (modal) {
    $('[data-modal-close]').addEventListener('click', closeModal);
    modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
    document.addEventListener('keydown', function (e) {
      if (modal.hidden) return;
      if (e.key === 'Escape') closeModal();
      if (e.key === 'Tab') { /* 창 안에서만 초점 이동 */
        var f = $$('button, a[href], iframe', modal); var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }
  var partToQuery = function (topic) { return topic === 'ai' ? 'type=aireka' : 'part=' + topic; };
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-video]'); if (!b || !modal) return;
    e.preventDefault();
    var id = b.dataset.video, v = videoById(id) || { title: '', topic: 'roof' };
    closeMega();
    PT.openModal(v.title,
      '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0" title="' + esc(v.title) + '" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>',
      '<a class="link" href="https://www.youtube.com/watch?v=' + id + '" target="_blank" rel="noopener">' + T.ytOpen + '</a>' +
      '<a class="btn btn--action btn--sm" href="contact.html?' + partToQuery(v.topic) + '#form">' + T.ask + '</a>');
  });

  /* ---- 메인 건물 단면: 층 표시판(지금 층만 켬) + 시공 전후 비교선 ---- */
  var lift = $('[data-lift]');
  if (lift) {
    var liftLinks = $$('[data-lift-link]', lift), liftNow = $('[data-lift-now]', lift);
    var floorEls = liftLinks.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
    var liftAt = -1;
    var pickFloor = function () {
      var line = window.innerHeight * 0.4, cur = 0;
      floorEls.forEach(function (f, k) { if (f && f.getBoundingClientRect().top <= line) cur = k; });
      if (cur === liftAt) return;
      liftAt = cur;
      liftLinks.forEach(function (a, k) { if (k === cur) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
      if (liftNow) liftNow.textContent = liftLinks[cur].dataset.code;
    };
    window.addEventListener('scroll', pickFloor, { passive: true });
    window.addEventListener('resize', pickFloor);
    pickFloor();
  }
  $$('[data-ba]').forEach(function (box) {
    var range = $('input', box);
    var setPos = function () { box.style.setProperty('--pos', range.value + '%'); };
    range.addEventListener('input', setPos);
    setPos();
  });

  /* ---- 특허증: 누르면 창에서 크게 ---- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-cert]'); if (!b || !PT.openModal) return;
    var src = BASE + b.dataset.cert, title = b.dataset.certTitle || '';
    PT.openModal(title,
      '<img class="modal__cert" src="' + esc(src) + '" alt="' + esc(title) + ' ' + (EN ? 'certificate' : '특허증') + '">',
      '<a class="link" href="' + esc(src) + '" target="_blank" rel="noopener">' + (EN ? 'Open full size' : '원본 크기로 보기') + '</a>');
  });

  /* ---- 스크롤 움직임: 화면에 들어오면 한 번만 부드럽게 올라온다. 움직임 줄이기 설정이면 하지 않는다 ---- */
  var rvEls = $$('.rv, .fl');
  if (rvEls.length && 'IntersectionObserver' in window && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    html.classList.add('rv-on');
    var rvIo = new IntersectionObserver(function (entries) {
      var k = 0;
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        if (el.classList.contains('rv')) el.style.transitionDelay = Math.min(k++, 4) * 90 + 'ms';
        el.classList.add('is-in');
        rvIo.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    rvEls.forEach(function (el) { rvIo.observe(el); });
  }

  /* ---- 탭 (기술공법, 회사 소개): 주소의 #에 맞는 탭을 연다 ---- */
  var tabs = $('[data-tabs]');
  if (tabs) {
    var btns = $$('[role="tab"]', tabs);
    var panels = btns.map(function (b) { return document.getElementById(b.getAttribute('aria-controls')); });
    var select = function (id, focusPanel, smooth) {
      var found = false;
      btns.forEach(function (b, i) {
        var on = b.getAttribute('aria-controls') === id; if (on) found = true;
        b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; panels[i].hidden = !on;
      });
      if (!found) return select(btns[0].getAttribute('aria-controls'));
      /* 탭을 누르면 탭 줄까지 천천히, 주소로 처음 열 때는 바로 */
      /* 탭 줄은 sticky라 offsetTop이 붙은 자리를 돌려준다 → 바로 위 머리(.phead) 끝으로 원래 자리를 잰다 */
      var head = tabs.previousElementSibling, tabTop = (head ? head.offsetTop + head.offsetHeight : tabs.offsetTop) - 64;
      if (focusPanel) { if (smooth) PT.scrollToY(tabTop); else window.scrollTo({ top: tabTop, behavior: 'instant' }); }
    };
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { var id = b.getAttribute('aria-controls'); history.replaceState(null, '', '#' + id); select(id, true, true); });
      b.addEventListener('keydown', function (e) {
        var k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!k) return;
        var n = btns[(i + k + btns.length) % btns.length]; n.focus(); n.click();
      });
    });
    var fromHash = function (smooth) { var id = location.hash.slice(1); select(id, !!id && !!document.getElementById(id), smooth === true); };
    window.addEventListener('hashchange', function () { fromHash(true); }); fromHash();
  }

  /* ---- 같은 쪽 목차 (회사 소개): 지금 읽는 절을 목차에 표시 ---- */
  var anchors = $('[data-anchors]');
  if (anchors && 'IntersectionObserver' in window) {
    var aLinks = $$('a[href^="#"]', anchors);
    var aSecs = aLinks.map(function (l) { return document.getElementById(l.getAttribute('href').slice(1)); });
    var aSeen = {};
    var aMark = function (id) { aLinks.forEach(function (l) { if (l.getAttribute('href') === '#' + id) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current'); }); };
    var aIo = new IntersectionObserver(function (es) {
      es.forEach(function (e) { aSeen[e.target.id] = e.isIntersecting; });
      for (var i = 0; i < aSecs.length; i++) { if (aSecs[i] && aSeen[aSecs[i].id]) { aMark(aSecs[i].id); break; } }
    }, { rootMargin: '-30% 0px -60% 0px' });
    aSecs.forEach(function (sec) { if (sec) aIo.observe(sec); });
  }

  /* ---- 시즌 안내 사이드바 (메인): 접으면 세로 탭으로 남고, 오늘 하루 숨기면 사라진다 ---- */
  var popup = $('[data-popup]');
  if (popup && store('pt-popup-hide') !== today()) {
    var md = function (s) { var p = s.split('-'); return +p[0] * 100 + +p[1]; };
    var now = new Date(), cur = (now.getMonth() + 1) * 100 + now.getDate();
    var s = md(popup.dataset.start), e2 = md(popup.dataset.end);
    var inRange = s <= e2 ? (cur >= s && cur <= e2) : (cur >= s || cur <= e2);
    var tab = $('[data-popup-tab]', popup);
    var setOpen = function (on) { popup.classList.toggle('is-open', on); tab.setAttribute('aria-expanded', on); store('pt-popup-fold', on ? '' : today()); };
    if (inRange) { popup.hidden = false; popup.classList.remove('is-open'); tab.setAttribute('aria-expanded', 'false'); } /* 첫 화면 정보량을 줄이려고 처음에는 늘 접힌 탭으로 시작 */
    tab.addEventListener('click', function () { setOpen(true); var b = $('.btn', popup); if (b) b.focus(); });
    $('[data-popup-close]', popup).addEventListener('click', function () { setOpen(false); tab.focus(); });
    $('[data-popup-today]', popup).addEventListener('click', function () { store('pt-popup-hide', today()); popup.hidden = true; });
  }

  /* ---- FAQ (시공 문의) ---- */
  var faqBox = $('[data-faq]');
  var FAQ = EN ? window.PT_FAQ_EN : window.PT_FAQ;
  if (faqBox && FAQ) {
    var pins = EN ? [] : ['겨울', '냄새', '통행', '폐기물', '개인주택'];
    var cats = [T.all].concat(FAQ.map(function (f) { return f.cat; }).filter(function (c, i, a) { return a.indexOf(c) === i; }));
    var catBox = $('[data-faq-cats]'), list = $('[data-faq-list]');
    var render = function (cat) {
      var items = FAQ.slice();
      if (cat === T.all) {
        items.sort(function (a, b) { var pa = pins.some(function (p) { return a.q.indexOf(p) > -1; }) ? 0 : 1, pb = pins.some(function (p) { return b.q.indexOf(p) > -1; }) ? 0 : 1; return pa - pb; });
      } else items = items.filter(function (f) { return f.cat === cat; });
      list.innerHTML = items.map(function (f) { return '<details class="qa"><summary>' + esc(f.q) + ' <small>' + esc(f.cat) + '</small></summary><p>' + esc(f.a) + '</p></details>'; }).join('');
      $$('button', catBox).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.cat === cat); });
    };
    catBox.innerHTML = cats.map(function (c) { return '<button type="button" data-cat="' + esc(c) + '">' + esc(c) + '</button>'; }).join('');
    catBox.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) render(b.dataset.cat); });
    render(T.all);
  }

  /* ---- 검색 ---- */
  var sBox = $('[data-search]');
  if (sBox) {
    var input = $('[data-search-input]'), out = $('[data-search-results]'), sOpenBtn;
    var pages = EN ? [
      ['technology.html#roofguard', 'Roof Guard', 'roof leak waterproofing slab shingle tile'],
      ['technology.html#wallterguard', 'Wallter Guard', 'wall cracks repainting ALC brick'],
      ['technology.html#penterguard', 'Penter Guard', 'parking garage floor dust odor'],
      ['technology.html#roadguard', 'Road Guard', 'anti-slip crosswalk ice'],
      ['technology.html#polyurea', 'Polyurea', 'fast curing coating emergency'],
      ['technology.html#aireka', 'AIREKA', 'AI drone crack inspection project 50'],
      ['technology.html#patent', 'Patents & certifications', 'patent certification'],
      ['cases.html', 'Projects', 'cases photos videos'], ['about.html#history', 'History', 'history 2007'],
      ['partner.html', 'Partners', 'partner map'], ['partner-inquiry.html', 'Partnership inquiry', 'partnership inquiry'], ['contact.html#form', 'Request a Quote', 'quote contact consult']
    ] : [
      ['technology.html#roofguard', '루프가드 · 지붕·옥상 방수', '옥상 지붕 누수 탑층 슬라브 슁글 기와 칼라강판 파라펫'],
      ['technology.html#wallterguard', '월터가드 · 외벽 보수·방수', '외벽 균열 재도장 ALC 적벽돌 드라이비트 타일 백화'],
      ['technology.html#penterguard', '펜터가드 · 지하주차장 바닥', '지하주차장 바닥 분진 냄새 타이어 에폭시'],
      ['technology.html#roadguard', '로드가드 · 미끄럼방지 포장', '미끄럼 결빙 횡단보도 어린이 보호구역 경사로'],
      ['technology.html#polyurea', '폴리우레아 · 친환경 방수재', '폴리우레아 긴급 누수 관급 수영장'],
      ['technology.html#aireka', '에어레카 · AI 균열 진단', '에어레카 AI 드론 균열 진단 프로젝트 50'],
      ['technology.html#patent', '특허·인증', '특허 인증 환경표지 KC LH'],
      ['cases.html', '시공 사례', '사례 시공 영상'], ['about.html#history', '연혁', '연혁 2007'],
      ['partner.html', '협력기업', '협력기업 협약사 지도'], ['partner-inquiry.html', '협약 문의', '협약 문의 협력 파트너'], ['contact.html#form', '시공 문의', '문의 견적 상담 신청 전화'],
      ['contact.html#docs', '자료 내려받기 (카탈로그·제안서·시방서)', '자료 다운로드 카탈로그 시방서 제안서']
    ];
    var open = function () { sOpenBtn = document.activeElement; closeMega(); sBox.hidden = false; document.body.style.overflow = 'hidden'; input.focus(); };
    var close = function () { sBox.hidden = true; document.body.style.overflow = ''; if (sOpenBtn) sOpenBtn.focus(); };
    $$('[data-search-open]').forEach(function (b) { b.addEventListener('click', open); });
    $('[data-search-close]').addEventListener('click', close);
    sBox.addEventListener('click', function (e) { if (e.target === sBox) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !sBox.hidden) close(); });
    var run = function (q) {
      q = q.trim().toLowerCase(); if (!q) { out.innerHTML = ''; return; }
      var words = q.split(/\s+/);
      var hit = function (text) { text = text.toLowerCase(); return words.every(function (w) { return text.indexOf(w) > -1; }); };
      var groups = [];
      var pg = pages.filter(function (p) { return hit(p[1] + ' ' + p[2]); }).map(function (p) { return [p[0], p[1], '']; });
      if (pg.length) groups.push([T.groups.page, pg]);
      var vd = (window.PT_VIDEOS || []).filter(function (v) { return hit(v.title + ' ' + T.topic[v.topic]); }).slice(0, 6)
        .map(function (v) { return ['cases.html?view=video', v.title, T.topic[v.topic] + ' / ' + T.type[v.type], v.id]; });
      if (vd.length) groups.push([T.groups.video, vd]);
      var fq = ((EN ? window.PT_FAQ_EN : window.PT_FAQ) || []).filter(function (f) { return hit(f.q + ' ' + f.a + ' ' + f.cat); }).slice(0, 5)
        .map(function (f) { return ['contact.html#faq', f.q, f.cat]; });
      if (fq.length) groups.push([T.groups.faq, fq]);
      out.innerHTML = groups.length ? groups.map(function (g) {
        return '<div><h3>' + g[0] + ' (' + g[1].length + ')</h3><ul>' + g[1].map(function (r) {
          return '<li><a href="' + r[0] + '"' + (r[3] ? ' data-video="' + r[3] + '"' : '') + '>' + esc(r[1]) + (r[2] ? '<span>' + esc(r[2]) + '</span>' : '') + '</a></li>';
        }).join('') + '</ul></div>';
      }).join('') : '<p class="search__empty">' + T.none + '</p>';
    };
    input.addEventListener('input', function () { run(input.value); });
    $('[data-search-form]').addEventListener('submit', function (e) { e.preventDefault(); run(input.value); });
    $$('[data-q]', sBox).forEach(function (b) { b.addEventListener('click', function () { input.value = b.dataset.q; run(b.dataset.q); input.focus(); }); });
    out.addEventListener('click', function (e) { if (e.target.closest('a') && !e.target.closest('[data-video]')) close(); else if (e.target.closest('[data-video]')) { sBox.hidden = true; document.body.style.overflow = 'hidden'; } });
  }
  syncFs();
})();
