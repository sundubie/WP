/* 펜테크 리뉴얼 공통 스크립트
   띠 배너, 헤더(메가메뉴), 모바일 메뉴, 검색, 글자 크기, 탭, 영상 카드·창, 시즌 팝업 (자주 묻는 질문은 faq.js) */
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
  /* ---- 다른 쪽 버튼으로 #form(시공 문의)·공법 탭에 들어올 때 도착 자리 (2026-12-14 사용자 요청)
     브라우저가 쪽을 다 읽은 뒤 # 자리로 한 번 더 내리거나, 앞 쪽에서 굴리던 관성 스크롤이 이어져 너무 내려간 채 열리던 것을 고친다.
     머리 바로 아래 24px에 시작 줄(신청서 단계 막대, 공법 목록)이 오게 맞추고, 다 읽힐 때까지 다시 맞춘다. 사용자가 손대면 멈춘다. ---- */
  PT.landY = function (el) {
    var cs = getComputedStyle(html), hh = (parseFloat(cs.getPropertyValue('--pt-header-h-small')) || 72) + (parseFloat(cs.getPropertyValue('--pt-stick')) || 0);
    return Math.max(0, Math.round(el.getBoundingClientRect().top + window.pageYOffset - hh - 24));
  };
  (function () {
    var id = decodeURIComponent(location.hash.slice(1)), el = id && document.getElementById(id);
    if (!el) return;
    if (el.getAttribute('role') === 'tabpanel') el = el.closest('.sl') || el;
    else if (id !== 'form') return;
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    var t0 = Date.now(), done = false;
    var land = function () { if (!done) window.scrollTo({ top: PT.landY(el), behavior: 'instant' }); };
    var quit = function () {
      done = true; window.removeEventListener('wheel', wheel);
      ['touchstart', 'keydown', 'mousedown'].forEach(function (ev) { window.removeEventListener(ev, quit); });
    };
    /* 열리고 0.5초 안의 휠은 앞 쪽에서 이어진 관성으로 본다 */
    var wheel = function (e) { if (Date.now() - t0 < 500) { e.preventDefault(); land(); } else quit(); };
    window.addEventListener('wheel', wheel, { passive: false });
    ['touchstart', 'keydown', 'mousedown'].forEach(function (ev) { window.addEventListener(ev, quit, { passive: true }); });
    land();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(land);
    window.addEventListener('load', function () { setTimeout(land, 0); setTimeout(land, 250); });
  })();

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

  /* 글자 크기 단추·띠 배너 닫기는 버전 2(2026-12-14)에서 뺐다. 예전에 고른 글자 크기가 남아 있지 않게 지운다 */
  try { localStorage.removeItem('pt-fs'); localStorage.removeItem('pt-strip-hide'); } catch (e) {}

  /* ---- 헤더: 스크롤 시 is-small (2026-12-17부터 높이는 그대로, tokens.css --pt-header-h-small = 80px) ---- */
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
  function closeMega() { header.classList.remove('is-open'); setActive(-1); }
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

  /* ---- 메인 버전 2 (2026-12-14): 지붕·외벽·바닥 장면 ----
     넓고 높은 화면(1024px·700px 이상)에서는 장면 세 개가 화면에 고정된 채 스크롤한 만큼 옆으로 넘어간다.
     그 밖에는 세로로 쌓이고, 화면 가운데를 지나는 장면을 고른다. 고른 장면의 단어만 남색, 시공 문의 버튼 글자·주소가 따라 바뀐다 */
  var vt = $('[data-vt]');
  if (vt) {
    var vtPin = $('[data-vt-pin]', vt), vtRail = $('[data-vt-rail]', vt), vtTrack = $('[data-vt-track]', vt), vtCta = $('[data-vt-cta]', vt);
    var vtScenes = $$('[data-vt-scene]', vt), vtWords = $$('[data-vt-word]', vt), vtN = vtScenes.length, vtCur = -1;
    var vtMq = window.matchMedia('(min-width: 1024px) and (min-height: 700px)');
    var hSmall = function () { var cs = getComputedStyle(html); return (parseFloat(cs.getPropertyValue('--pt-header-h-small')) || 72) + (parseFloat(cs.getPropertyValue('--pt-stick')) || 0); }; /* 붙어 있는 띠 포함 */
    var vtOn = function (i) {
      if (i === vtCur) return; vtCur = i;
      vtWords.forEach(function (w) { w.classList.toggle('is-on', +w.dataset.vtWord === i); });
      var s = vtScenes[i]; s.classList.add('is-seen');
      vtScenes.forEach(function (x) { x.classList.toggle('is-cur', x === s); }); /* 장면이 바뀔 때 새 장면 글이 차례로 올라옴(CSS 움직임 묶음) */
      if (vtCta) { vtCta.textContent = s.dataset.cta; vtCta.setAttribute('href', s.dataset.href); }
    };
    var vtPinned = function () { return vt.classList.contains('is-pinned'); };
    /* 옆으로 흐르는 구간. 끝(바닥 장면)에 화면 높이 70%만큼 더 머문 뒤 다음 구역으로 넘어간다 (2026-12-17 사용자 요청 「바닥 보는 시간 부족」) */
    var vtRange = function () { return Math.max(1, vt.offsetHeight - vtPin.offsetHeight * 1.7); };
    /* 스크롤한 만큼 옆으로 흐른다. 멈춤·맞춤 없이, 따라가는 움직임만 부드럽게(매 프레임 남은 거리의 14%씩) (2026-12-17 사용자 요청) */
    var vtX = -1, vtGoal = 0, vtRaf = 0;
    var vtFrame = function () {
      vtX += (vtGoal - vtX) * 0.14;
      if (Math.abs(vtGoal - vtX) < 0.0005) vtX = vtGoal;
      vtRail.style.setProperty('--vt-p', vtX.toFixed(4));
      vtRaf = vtX === vtGoal ? 0 : requestAnimationFrame(vtFrame);
    };
    var vtUpdate = function () {
      if (!vtPinned()) return;
      var p = Math.min(1, Math.max(0, (hSmall() - vt.getBoundingClientRect().top) / Math.max(1, vtRange())));
      vtOn(Math.round(p * (vtN - 1)));
      vtGoal = p;
      if (vtX < 0 || matchMedia('(prefers-reduced-motion: reduce)').matches) { vtX = p; vtRail.style.setProperty('--vt-p', p.toFixed(4)); return; }
      if (!vtRaf) vtRaf = requestAnimationFrame(vtFrame);
    };
    /* 외벽 사진의 균열 상자: 사진이 잘린 만큼 계산해 원본 사진 기준 자리(왼쪽 16%, 위 34%, 폭 9%, 높이 36%)에 둔다 */
    var vtBox = function () {
      $$('.vs__box', vt).forEach(function (b) {
        var ph = b.parentNode, img = $('img', ph), W = ph.clientWidth, H = ph.clientHeight;
        var iw = img.naturalWidth || +img.getAttribute('width'), ih = img.naturalHeight || +img.getAttribute('height');
        var k = Math.max(W / iw, H / ih), dw = iw * k, dh = ih * k, ox = (W - dw) / 2, oy = (H - dh) / 2;
        b.style.left = (ox + 0.16 * dw) + 'px'; b.style.top = (oy + 0.34 * dh) + 'px';
        b.style.width = (0.09 * dw) + 'px'; b.style.height = (0.36 * dh) + 'px';
      });
    };
    var vtMode = function () {
      vt.classList.toggle('is-pinned', vtMq.matches);
      if (!vtMq.matches) vtRail.style.setProperty('--vt-p', '0');
      vtUpdate(); vtBox();
    };
    var vtGo = function (i, smooth) {
      var y = vt.getBoundingClientRect().top + window.scrollY - hSmall() + vtRange() * i / (vtN - 1) + 1;
      window.scrollTo({ top: y, behavior: smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'auto' });
    };
    if ('IntersectionObserver' in window) {
      var vtIo = new IntersectionObserver(function (es) {
        if (vtPinned()) return;
        es.forEach(function (e) { if (e.isIntersecting) vtOn(+e.target.dataset.vtScene); });
      }, { rootMargin: '-45% 0px -45% 0px' });
      vtScenes.forEach(function (s) { vtIo.observe(s); });
    }
    vtWords.forEach(function (w) {
      w.addEventListener('click', function (e) { if (!vtPinned()) return; e.preventDefault(); vtGo(+w.dataset.vtWord, true); });
    });
    /* 고정된 동안 Tab으로 옆 장면의 링크에 가면 그 장면이 보이는 자리로 스크롤 */
    vt.addEventListener('focusin', function (e) {
      if (!vtPinned()) return;
      var s = e.target.closest('[data-vt-scene]'); if (!s) return;
      vtTrack.scrollLeft = 0;
      if (+s.dataset.vtScene !== vtCur) vtGo(+s.dataset.vtScene, false);
    });
    window.addEventListener('scroll', vtUpdate, { passive: true });
    window.addEventListener('resize', function () { vtUpdate(); vtBox(); });
    window.addEventListener('load', vtBox);
    if (vtMq.addEventListener) vtMq.addEventListener('change', vtMode); else vtMq.addListener(vtMode);
    vtMode(); vtOn(0);
  }

  /* ---- 메인 「대표 솔루션」: 왼쪽 공법 목록에 마우스를 올리거나 초점을 주면 오른쪽이 그 공법으로 바뀐다.
     누르면 기술공법의 그 공법 탭으로 간다(링크 그대로). 자동으로 넘어가지 않는다 ---- */
  $$('[data-sol]').forEach(function (box) {
    var picks = $$('[data-sol-pick]', box), items = $$('[data-sol-item]', box);
    var canHover = window.matchMedia('(hover: hover)').matches;
    function pick(i) {
      picks.forEach(function (a, k) { a.classList.toggle('is-on', k === i); if (k === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      items.forEach(function (it, k) { it.classList.toggle('is-on', k === i); });
    }
    picks.forEach(function (a, i) {
      if (canHover) a.addEventListener('mouseenter', function () { pick(i); });
      a.addEventListener('focus', function () { pick(i); });
    });
  });

  /* ---- 특허증·인증서·상표등록증: 누르면 창에서 크게 ---- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-cert]'); if (!b || !PT.openModal) return;
    var src = BASE + b.dataset.cert, title = b.dataset.certTitle || '';
    PT.openModal(title,
      '<img class="modal__cert" src="' + esc(src) + '" alt="' + esc(title) + '">',
      '<a class="link" href="' + esc(src) + '" target="_blank" rel="noopener">' + (EN ? 'Open full size' : '원본 크기로 보기') + '</a>');
  });

  /* ---- 스크롤 움직임: 화면에 들어오면 한 번만 부드럽게 올라온다. 움직임 줄이기 설정이면 하지 않는다 ---- */
  var rvEls = $$('.rv');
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

  /* ---- 메인 움직임·상호작용 (2026-12-17 사용자 요청). CSS 「메인 움직임·상호작용」 묶음과 짝.
     사용자 PC가 움직임 줄이기 상태라 그 설정으로 끄지 않는다(4장 「움직임」). 무한 반복 없음 ---- */
  /* 방향을 따라가는 밑줄: 들어온 쪽에서 그어지고, 나간 쪽으로 빠진다 (모든 쪽 헤더·바닥글 + 메인 링크) */
  var hlSide = function (el, e) { var r = el.getBoundingClientRect(); el.style.setProperty('--hl-o', e.clientX < r.left + r.width / 2 ? 'left' : 'right'); };
  $$('.gnb__link, .footer__nav a, .vs__more, .vg__aw a, .vs__rows li').forEach(function (el) {
    el.addEventListener('mouseenter', function (e) { hlSide(el, e); });
    el.addEventListener('mouseleave', function (e) { hlSide(el, e); });
  });
  /* 메가메뉴 칸 안 링크가 차례로 내려오게 순번 */
  $$('.mega__col').forEach(function (c) { $$(':scope > a, li', c).forEach(function (a, i) { a.style.setProperty('--i', i); }); });

  if (document.body.dataset.page === 'index' && 'IntersectionObserver' in window) {
    html.classList.add('mo-on');
    /* 첫 화면 제목: 낱말마다 가림막(.sw)으로 싸서 하나씩 올라오게. 줄바꿈(<br>)은 그대로 */
    $$('[data-split]').forEach(function (t) {
      var k = 0;
      Array.prototype.slice.call(t.childNodes).forEach(function (n) {
        if (n.nodeType !== 3) return;
        var frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function (w) {
          if (!w) return;
          if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(' ')); return; }
          var o = document.createElement('span'), i = document.createElement('span');
          o.className = 'sw'; i.textContent = w; i.style.setProperty('--i', k++);
          o.appendChild(i); frag.appendChild(o);
        });
        t.replaceChild(frag, n);
      });
      setTimeout(function () { t.classList.add('is-done'); }, 250 + k * 90 + 1200); /* 다 올라오면 가림막을 풀어 글자 그림자가 잘리지 않게 */
    });

    /* 화면에 들어오면 한 번: 지붕·외벽·바닥 머리 */
    var moIo = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); moIo.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -10% 0px' });
    /* 실적 칸은 들어올 때마다 다시(2026-12-17 「일회용으로 쓰이지 않게」): 화면 밖으로 완전히 나가면 처음 자리로 */
    var vgIo = new IntersectionObserver(function (es) {
      var k = 0;
      es.forEach(function (en) { if (en.isIntersecting && !en.target.classList.contains('is-in')) { en.target.style.setProperty('--i', k++); en.target.classList.add('is-in'); } });
    }, { rootMargin: '0px 0px -10% 0px' });
    var vgOut = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (!en.isIntersecting) en.target.classList.remove('is-in'); });
    });
    $$('.vg > li').forEach(function (li) { vgIo.observe(li); vgOut.observe(li); });
    var vtEl = $('[data-vt]');
    if (vtEl) {
      moIo.observe(vtEl);
      /* 장면 안 글·특허증의 순번 */
      $$('.vs', vtEl).forEach(function (s) {
        $$('.vs__text > *', s).forEach(function (c, i) { c.style.setProperty('--i', i); });
        $$('.vs__certs li', s).forEach(function (c, i) { c.style.setProperty('--i', i + 2); });
      });
    }

    /* 스크롤에 붙는 움직임: 첫 화면 사진이 덮이는 정도(--vhp)와 스카이라인 건물이 솟는 정도(--skp) */
    var vh = $('.vh'), vr = $('.vr'), moTick = false;
    var moScroll = function () {
      moTick = false;
      var H = window.innerHeight;
      if (vh && vr) {
        var top = vr.getBoundingClientRect().top, hh = vh.offsetHeight;
        var vhp = Math.min(1, Math.max(0, (vh.getBoundingClientRect().bottom - top) / (hh * 0.9)));
        vh.style.setProperty('--vhp', vhp.toFixed(4));
        vr.style.setProperty('--skp', Math.min(1, Math.max(0, (H - top) / (H * 0.95))).toFixed(4));
      }
    };
    var moReq = function () { if (!moTick) { moTick = true; requestAnimationFrame(moScroll); } };
    window.addEventListener('scroll', moReq, { passive: true });
    window.addEventListener('resize', moReq);
    moScroll();
  }

  /* ---- 바닥글 큰 「시공 문의 →」: 화면에 들어오면 한 자씩 한 번 내려앉는다. 움직임 줄이기 설정이면 하지 않는다 ---- */
  var bigTxt = $('.footer__big [data-chars]');
  if (bigTxt && 'IntersectionObserver' in window && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    var bigA = bigTxt.parentNode, word = bigTxt.textContent;
    bigTxt.textContent = '';
    Array.prototype.forEach.call(word, function (c, i) {
      var o = document.createElement('span'), n = document.createElement('span');
      o.className = 'ch'; n.className = 'ci';
      n.textContent = c === ' ' ? '\u00a0' : c;
      n.style.setProperty('--i', i);
      o.appendChild(n); bigTxt.appendChild(o);
    });
    bigA.classList.add('is-armed');
    var bigIo = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      bigA.classList.add('is-in');
      bigIo.disconnect();
    }, { rootMargin: '0px 0px -12% 0px' });
    bigIo.observe(bigA);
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
      /* 탭 줄은 sticky라 offsetTop이 붙은 자리를 돌려준다 → 탭+본문 묶음(.sl) 바로 위 머리(.phead) 끝으로 원래 자리를 잰다 */
      var box = tabs.closest('.sl'), head = (box || tabs).previousElementSibling;
      var tabTop = box ? PT.landY(box) : (head ? head.offsetTop + head.offsetHeight : tabs.offsetTop) - 64;
      if (focusPanel) { if (smooth) PT.scrollToY(tabTop); else window.scrollTo({ top: tabTop, behavior: 'instant' }); }
    };
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { var id = b.getAttribute('aria-controls'); history.replaceState(null, '', '#' + id); select(id, true, true); });
      b.addEventListener('keydown', function (e) {
        var k = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!k) return; e.preventDefault();
        var n = btns[(i + k + btns.length) % btns.length]; n.focus(); n.click();
      });
    });
    var fromHash = function (smooth) {
      var id = location.hash.slice(1), el = id && document.getElementById(id);
      /* 탭 안쪽 자리(#press 등): 그 탭을 열고 그 자리로 */
      var pane = el && el.getAttribute('role') !== 'tabpanel' && el.closest('[role="tabpanel"]');
      if (pane) { select(pane.id, false); requestAnimationFrame(function () { window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - (hSmall ? hSmall() : 80) - 64, behavior: 'instant' }); }); return; }
      select(id, !!el, smooth === true);
    };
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
      ['technology.html#aireka', 'AIREKA', 'AI drone crack inspection 50 project 2027'],
      ['technology.html#patent', 'Patents, certifications & press', 'patent certification press news award MOU'],
      ['cases.html', 'Projects', 'cases photos videos'], ['about.html#history', 'History', 'history 2007'],
      ['faq.html', 'FAQ', 'faq questions cost time'], ['docs.html', 'Specifications & documents', 'specification spec catalog proposal pdf download'],
      ['partner.html', 'Partners', 'partner map'], ['partner-inquiry.html', 'Partnership inquiry', 'partnership inquiry'], ['contact.html#form', 'Request a Quote', 'quote contact consult']
    ] : [
      ['technology.html#roofguard', '루프가드 · 지붕·옥상 방수', '옥상 지붕 누수 탑층 슬라브 슁글 기와 칼라강판 파라펫'],
      ['technology.html#wallterguard', '월터가드 · 외벽 보수·방수', '외벽 균열 재도장 ALC 적벽돌 드라이비트 타일 백화'],
      ['technology.html#penterguard', '펜터가드 · 지하주차장 바닥', '지하주차장 바닥 분진 냄새 타이어 에폭시'],
      ['technology.html#roadguard', '로드가드 · 미끄럼방지 포장', '미끄럼 결빙 횡단보도 어린이 보호구역 경사로'],
      ['technology.html#polyurea', '폴리우레아 · 친환경 방수재', '폴리우레아 긴급 누수 관급 수영장'],
      ['technology.html#aireka', '에어레카 · AI 균열 진단', '에어레카 AI 드론 균열 진단 50 프로젝트 무료 진단'],
      ['technology.html#patent', '특허·인증·언론', '특허 인증 환경표지 KC LH 언론 보도 뉴스 기사 수상 MOU'],
      ['cases.html', '시공 사례', '사례 시공 영상'], ['about.html#history', '연혁', '연혁 2007'],
      ['faq.html', '자주 묻는 질문', '질문 비용 기간 수명 용어'], ['gloss.html', '방수 용어 풀이', '용어 방수용어 뜻'],
      ['partner.html', '협약사 목록', '협력기업 협약사 지도 목록'], ['partner-inquiry.html', '협약 문의', '협약 문의 협력 파트너'], ['contact.html#form', '시공 문의', '문의 견적 상담 신청 전화'],
      ['docs.html', '시방서·자료 (시방서·카탈로그·제안서)', '자료 다운로드 카탈로그 시방서 제안서 PDF']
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
      var fq = ((EN ? window.PT_FAQ_EN : window.PT_FAQ) || []).concat((EN ? window.PT_FAQ_COST_EN : window.PT_FAQ_COST) || [])
        .filter(function (f) { return hit(f.q + ' ' + f.a.replace(/<[^>]+>/g, '') + ' ' + (f.cat || '')); }).slice(0, 5)
        .map(function (f) { return ['faq.html?q=' + encodeURIComponent(f.q), f.q, f.cat || '']; });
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
})();

/* 특허·인증·언론: 전체 / 특허·인증 / 보도자료 단추로 묶음을 보였다 숨겼다 (2026-12-16 사용자 요청, 시공 사례 보기 단추와 같은 모양) */
(function () {
  'use strict';
  var bar = document.querySelector('[data-kind-filter]');
  if (!bar) return;
  var scope = bar.parentNode, blocks = scope.querySelectorAll('[data-kind]:not(button)');
  bar.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var k = b.dataset.kind;
    bar.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    blocks.forEach(function (el) { el.hidden = !!k && el.dataset.kind !== k; });
  });
})();
