/* 협력기업: 왼쪽 고정 지도(Leaflet)에 핀 89개 + 오른쪽 목록. 핀과 목록이 서로 표시된다. */
(function () {
  'use strict';
  var root = document.querySelector('[data-partners]'); if (!root || !window.PT || !window.PT_PARTNERS) return;
  var $ = PT.$, esc = PT.esc, EN = PT.EN;
  var REG_EN = { '서울': 'Seoul', '경기도': 'Gyeonggi', '인천': 'Incheon', '부산': 'Busan', '대구': 'Daegu', '대전': 'Daejeon', '울산': 'Ulsan', '충청북도': 'Chungbuk', '충청남도': 'Chungnam', '경상북도': 'Gyeongbuk', '경상남도': 'Gyeongnam', '전라북도': 'Jeonbuk' };
  var P = PT_PARTNERS;

  /* 표 머리줄 아래 선을 왼쪽 남색 상자(협약 문의) 아래 선에 맞춘다 (2026-12-10 사용자 요청).
     두 칸으로 나란히 있을 때만. 글자 크기 [가+]·창 크기·글꼴 로딩이 바뀌면 다시 잰다. */
  var cta = $('.pmap__cta'), head = $('.ptable thead th') && $('.ptable thead'), ttl = $('.pmap h2');
  function alignHead() {
    if (!cta || !head) return;
    var ths = PT.$$('th', head);
    ths.forEach(function (th) { th.style.height = ''; });
    if (cta.getBoundingClientRect().left === ttl.getBoundingClientRect().left) return; /* 한 칸(좁은 화면) */
    var gap = cta.getBoundingClientRect().bottom - head.getBoundingClientRect().bottom;
    if (gap) { var h = head.getBoundingClientRect().height + gap; ths.forEach(function (th) { th.style.height = Math.max(28, h) + 'px'; }); }
  }
  alignHead();
  window.addEventListener('resize', alignHead);
  if ('ResizeObserver' in window) new ResizeObserver(alignHead).observe(cta);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(alignHead);


  /* 목록: 업체당 2줄 (업체명 / 연한 색 주소) */
  var tbody = $('[data-ptable]');
  tbody.innerHTML = P.map(function (p, i) {
    return '<tr data-i="' + i + '" tabindex="0"><td>' + (i + 1) + '</td><td><b>' + esc(p.name) + '</b><small>' + esc(p.addr) + '</small></td>' +
      '<td>' + (EN ? esc(p.phone) : '<a href="tel:' + p.phone.replace(/[^0-9]/g, '').slice(0, 11) + '" style="color:inherit">' + esc(p.phone) + '</a>') + '</td></tr>';
  }).join('');

  function mark(i, fromMap) {
    Array.prototype.forEach.call(tbody.children, function (tr) { tr.classList.toggle('is-on', +tr.dataset.i === i); });
    if (fromMap) { var row = tbody.children[i]; if (row) row.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  }

  /* 지도: 카카오맵 JavaScript 키가 있으면 카카오맵, 없거나 불러오지 못하면 OpenStreetMap(Leaflet) (2026-12-10 사용자 결정: 화면 지도는 카카오맵).
     키는 developers.kakao.com 앱의 「JavaScript 키」. 그 앱의 플랫폼 → Web에 사이트 주소를 등록해야 지도가 뜬다. */
  var KAKAO_KEY = '';
  var el = document.getElementById('partner-map');
  var ON_COLOR = getComputedStyle(document.documentElement).getPropertyValue('--pt-action').trim() || '#FFB81C'; /* 포인트색은 tokens.css에서만 */
  var api = null, current = -1;
  function select(i, fromMap) {
    if (!api) return;
    if (current > -1) api.off(current);
    current = i; api.on(i, fromMap);
    mark(i, fromMap);
  }

  function useKakao() {
    kakao.maps.load(function () {
      var K = kakao.maps;
      var map = new K.Map(el, { center: new K.LatLng(36.3, 127.8), level: 13 });
      map.addControl(new K.ZoomControl(), K.ControlPosition.RIGHT);
      map.setZoomable(false); /* 지도 위 휠은 페이지 스크롤로, 지도를 누른 뒤에만 휠 확대 */
      K.event.addListener(map, 'click', function () { map.setZoomable(true); });
      el.addEventListener('mouseleave', function () { map.setZoomable(false); });
      var tipEl = document.createElement('span'); tipEl.className = 'kmap-tip';
      var tip = new K.CustomOverlay({ content: tipEl, xAnchor: 0.5, yAnchor: 1, zIndex: 20 });
      var bounds = new K.LatLngBounds();
      var pins = P.map(function (p, i) {
        var pos = new K.LatLng(p.lat, p.lng); bounds.extend(pos);
        var dot = document.createElement('span'); dot.className = 'kmap-pin';
        dot.addEventListener('click', function () { select(i, true); });
        dot.addEventListener('mouseenter', function () { showTip(i); });
        var ov = new K.CustomOverlay({ position: pos, content: dot, xAnchor: 0.5, yAnchor: 0.5, zIndex: 1 });
        ov.setMap(map);
        return { ov: ov, dot: dot, pos: pos };
      });
      function showTip(i) { tipEl.textContent = P[i].name; tip.setPosition(pins[i].pos); tip.setMap(map); }
      api = {
        on: function (i, fromMap) {
          pins[i].dot.classList.add('is-on'); pins[i].ov.setZIndex(10); showTip(i);
          if (!fromMap) { if (map.getLevel() > 8) map.setLevel(8); map.panTo(pins[i].pos); }
        },
        off: function (i) { pins[i].dot.classList.remove('is-on'); pins[i].ov.setZIndex(1); },
        tip: showTip
      };
      var fit = function () { map.relayout(); if (current < 0) map.setBounds(bounds, 24, 24, 24, 24); };
      fit(); window.addEventListener('load', fit); window.addEventListener('resize', function () { map.relayout(); });
    });
  }

  function useLeaflet() {
    if (!window.L) { el.innerHTML = '<p style="padding:1rem">' + (EN ? 'The map could not load. The list on the right shows all partners.' : '지도를 불러오지 못했습니다. 오른쪽 목록에서 모든 협력기업을 볼 수 있습니다.') + '</p>'; return; }
    var map = L.map(el, { scrollWheelZoom: false, zoomControl: true, attributionControl: true });
    /* 키가 필요 없는 OpenStreetMap 타일(한글 지명). CSS에서 회색으로 눌러 핀이 돋보이게 한다 */
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
    var base = { radius: 7, color: '#fff', weight: 2, fillColor: '#181C61', fillOpacity: 0.9 };
    var on = { radius: 10, color: '#fff', weight: 2, fillColor: ON_COLOR, fillOpacity: 1 };
    var markers = P.map(function (p, i) {
      var m = L.circleMarker([p.lat, p.lng], base).addTo(map);
      m.bindTooltip(p.name, { className: 'pt-tip', direction: 'top', offset: [0, -6] });
      m.on('click', function () { select(i, true); });
      return m;
    });
    api = {
      on: function (i, fromMap) { markers[i].setStyle(on).bringToFront().openTooltip(); if (!fromMap) map.flyTo(markers[i].getLatLng(), Math.max(map.getZoom(), 11), { duration: 0.5 }); },
      off: function (i) { markers[i].setStyle(base); },
      tip: function (i) { markers[i].openTooltip(); }
    };
    var bounds = L.featureGroup(markers).getBounds();
    var fit = function () { map.invalidateSize(); if (current < 0) map.fitBounds(bounds, { padding: [24, 24] }); };
    fit();
    /* 글꼴·CSS가 늦게 적용돼 지도 크기가 바뀌면 다시 맞춘다 */
    requestAnimationFrame(fit); window.addEventListener('load', fit);
    map.on('click', function () { map.scrollWheelZoom.enable(); });
    el.addEventListener('mouseleave', function () { map.scrollWheelZoom.disable(); });
    window.addEventListener('resize', function () { map.invalidateSize(); });
  }

  if (KAKAO_KEY) {
    var sdk = document.createElement('script');
    sdk.src = 'https://dapi.kakao.com/v2/maps/sdk.js?appkey=' + encodeURIComponent(KAKAO_KEY) + '&autoload=false';
    sdk.onload = function () { try { useKakao(); } catch (e) { useLeaflet(); } };
    sdk.onerror = useLeaflet;
    document.head.appendChild(sdk);
  } else {
    useLeaflet();
  }

  tbody.addEventListener('click', function (e) { var tr = e.target.closest('tr'); if (tr && !e.target.closest('a')) select(+tr.dataset.i, false); });
  tbody.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var tr = e.target.closest('tr'); if (tr) select(+tr.dataset.i, false); } });
  tbody.addEventListener('mouseover', function (e) { var tr = e.target.closest('tr'); if (tr && api) api.tip(+tr.dataset.i); });
})();
