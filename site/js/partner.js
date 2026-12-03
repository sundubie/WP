/* 협력기업: 지역 사이드 필터 + 목록 */
(function () {
  'use strict';
  var root = document.querySelector('[data-partners]'); if (!root || !window.PT || !window.PT_PARTNERS) return;
  var $ = PT.$, $$ = PT.$$, esc = PT.esc, EN = PT.EN;
  var REG_EN = { '서울': 'Seoul', '경기도': 'Gyeonggi', '인천': 'Incheon', '부산': 'Busan', '대구': 'Daegu', '대전': 'Daejeon', '울산': 'Ulsan', '충청북도': 'Chungbuk', '충청남도': 'Chungnam', '경상북도': 'Gyeongbuk', '경상남도': 'Gyeongnam', '전라북도': 'Jeonbuk' };
  var name = function (r) { return EN ? (REG_EN[r] || r) : r; };
  var regions = PT_PARTNERS.map(function (p) { return p.region; }).filter(function (r, i, a) { return a.indexOf(r) === i; });
  regions.sort(function (a, b) { return cnt(b) - cnt(a); });
  function cnt(r) { return PT_PARTNERS.filter(function (p) { return p.region === r; }).length; }
  var picked = [];
  $('[data-region-list]').innerHTML = regions.map(function (r) {
    return '<label class="check"><input type="checkbox" value="' + esc(r) + '">' + esc(name(r)) + '<em>' + cnt(r) + '</em></label>';
  }).join('');
  function render() {
    var list = PT_PARTNERS.filter(function (p) { return !picked.length || picked.indexOf(p.region) > -1; });
    $('[data-plist]').innerHTML = list.map(function (p) { return '<li><b>' + esc(p.name) + '</b><span>' + esc(name(p.region)) + '</span></li>'; }).join('');
    $('[data-count-total]').textContent = EN ? list.length + ' partners' : list.length + '곳';
    $$('[data-filter-n]').forEach(function (s) { s.textContent = picked.length ? '(' + picked.length + ')' : ''; });
  }
  root.addEventListener('change', function (e) {
    var i = e.target; if (i.type !== 'checkbox') return;
    var k = picked.indexOf(i.value); if (i.checked && k < 0) picked.push(i.value); if (!i.checked && k > -1) picked.splice(k, 1);
    render();
  });
  root.addEventListener('click', function (e) {
    if (e.target.closest('[data-reset]')) { picked = []; $$('input', root).forEach(function (i) { i.checked = false; }); render(); }
    if (e.target.closest('[data-side-open]')) $('[data-filter-side]', root).classList.add('is-open');
    if (e.target.closest('[data-side-close]')) $('[data-filter-side]', root).classList.remove('is-open');
  });
  render();
})();
