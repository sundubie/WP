/* 협력기업: 왼쪽 고정 지도(Leaflet)에 핀 89개 + 오른쪽 목록. 핀과 목록이 서로 표시된다. */
(function () {
  'use strict';
  var root = document.querySelector('[data-partners]'); if (!root || !window.PT || !window.PT_PARTNERS) return;
  var $ = PT.$, esc = PT.esc, EN = PT.EN;
  var REG_EN = { '서울': 'Seoul', '경기도': 'Gyeonggi', '인천': 'Incheon', '부산': 'Busan', '대구': 'Daegu', '대전': 'Daejeon', '울산': 'Ulsan', '충청북도': 'Chungbuk', '충청남도': 'Chungnam', '경상북도': 'Gyeongbuk', '경상남도': 'Gyeongnam', '전라북도': 'Jeonbuk' };
  var P = PT_PARTNERS;

  /* 지역별 개수 (필터가 아닌 요약) */
  var counts = {};
  P.forEach(function (p) { counts[p.region] = (counts[p.region] || 0) + 1; });
  $('[data-region-sum]').innerHTML = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; })
    .map(function (r) { return '<span class="tag">' + esc(EN ? (REG_EN[r] || r) : r) + ' ' + counts[r] + '</span>'; }).join('');

  /* 카카오맵 검색 링크: 도로명 주소만 남긴다(쉼표·괄호 뒤 동·호수는 검색을 흐리게 한다) (2026-12-10) */
  var kakao = function (p) {
    var a = p.addr.split(',')[0].split('(')[0].trim();
    /* 지번 주소(예: 하단동 1157-7 리버타운 301)는 번지 뒤 건물·호수를 뗀다 */
    if (!/(로|길)\s*\d/.test(a)) { var m = a.match(/^.*?(동|리|가)\s*\d+(-\d+)?/); if (m) a = m[0]; }
    return 'https://map.kakao.com/link/search/' + encodeURIComponent(a);
  };
  var PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>';

  /* 목록: 업체당 2줄 (업체명 / 연한 색 주소) */
  var tbody = $('[data-ptable]');
  tbody.innerHTML = P.map(function (p, i) {
    return '<tr data-i="' + i + '" tabindex="0"><td>' + (i + 1) + '</td><td><b>' + esc(p.name) + '</b><small>' + esc(p.addr) + '</small></td>' +
      '<td>' + (EN ? esc(p.phone) : '<a href="tel:' + p.phone.replace(/[^0-9]/g, '').slice(0, 11) + '" style="color:inherit">' + esc(p.phone) + '</a>') + '</td>' +
      '<td><a class="pmap-link" href="' + kakao(p) + '" target="_blank" rel="noopener" aria-label="' + esc(p.name) + (EN ? ' on Kakao Map (new window)' : ' 카카오맵에서 보기 (새 창)') + '" title="' + (EN ? 'Kakao Map' : '카카오맵에서 보기') + '">' + PIN + '</a></td></tr>';
  }).join('');

  function mark(i, fromMap) {
    Array.prototype.forEach.call(tbody.children, function (tr) { tr.classList.toggle('is-on', +tr.dataset.i === i); });
    if (fromMap) { var row = tbody.children[i]; if (row) row.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  }

  /* 지도: Leaflet이 없으면(오프라인 등) 목록만 보인다 */
  var el = document.getElementById('partner-map');
  if (!window.L) { el.innerHTML = '<p style="padding:1rem">' + (EN ? 'The map could not load. The list on the right shows all partners.' : '지도를 불러오지 못했습니다. 오른쪽 목록에서 모든 협력기업을 볼 수 있습니다.') + '</p>'; return; }
  var map = L.map(el, { scrollWheelZoom: false, zoomControl: true, attributionControl: true });
  /* 키가 필요 없는 OpenStreetMap 타일(한글 지명). CSS에서 회색으로 눌러 핀이 돋보이게 한다 */
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);
  var base = { radius: 7, color: '#fff', weight: 2, fillColor: '#181C61', fillOpacity: 0.9 };
  var on = { radius: 10, color: '#fff', weight: 2, fillColor: (getComputedStyle(document.documentElement).getPropertyValue('--pt-action').trim() || '#FFB81C'), fillOpacity: 1 }; /* 포인트색은 tokens.css에서만 */
  var markers = P.map(function (p, i) {
    var m = L.circleMarker([p.lat, p.lng], base).addTo(map);
    m.bindTooltip(p.name, { className: 'pt-tip', direction: 'top', offset: [0, -6] });
    m.on('click', function () { select(i, true); });
    return m;
  });
  var current = -1;
  function select(i, fromMap) {
    if (current > -1) markers[current].setStyle(base);
    current = i; markers[i].setStyle(on).bringToFront().openTooltip();
    if (!fromMap) map.flyTo(markers[i].getLatLng(), Math.max(map.getZoom(), 11), { duration: 0.5 });
    mark(i, fromMap);
  }
  var bounds = L.featureGroup(markers).getBounds();
  var fit = function () { map.invalidateSize(); if (current < 0) map.fitBounds(bounds, { padding: [24, 24] }); };
  fit();
  /* 글꼴·CSS가 늦게 적용돼 지도 크기가 바뀌면 다시 맞춘다 */
  requestAnimationFrame(fit); window.addEventListener('load', fit);
  /* 지도 위에서 휠은 페이지 스크롤로 두고, 지도를 누른 뒤에만 휠 확대 */
  map.on('click', function () { map.scrollWheelZoom.enable(); });
  el.addEventListener('mouseleave', function () { map.scrollWheelZoom.disable(); });

  tbody.addEventListener('click', function (e) { var tr = e.target.closest('tr'); if (tr && !e.target.closest('a')) select(+tr.dataset.i, false); });
  tbody.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var tr = e.target.closest('tr'); if (tr) select(+tr.dataset.i, false); } });
  tbody.addEventListener('mouseover', function (e) { var tr = e.target.closest('tr'); if (tr) markers[+tr.dataset.i].openTooltip(); });
  window.addEventListener('resize', function () { map.invalidateSize(); });
})();
