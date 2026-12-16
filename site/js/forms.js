/* 문의서: 시공 문의(4단계)와 협약 문의(한 화면). 서버로 보내지 않는다 — 완료 화면만 보여 준다. */
(function () {
  'use strict';
  if (!window.PT) return;
  var $ = PT.$, $$ = PT.$$, esc = PT.esc, EN = PT.EN;
  var PHONE = /^0\d{1,2}-?\d{3,4}-?\d{4}$/;
  var M = EN ? {
    pick: 'Choose one option.', name: 'Enter your name.', phone: 'Enter your phone number, e.g. 010-0000-0000.', email: 'Enter your email, e.g. name@example.com.',
    agree: 'Agree to the use of your personal information.', group: 'Choose at least one.', text: 'Fill in this field.',
    labels: { type: 'Inquiry', part: 'Problem area', symptom: 'Symptoms', building: 'Building', region: 'Region', size: 'Size', photo: 'Photos', name: 'Name', phone: 'Phone', email: 'Email', org: 'Complex / company', time: 'Best time', msg: 'Message', method: 'Method you viewed' },
    none: 'Not entered', step: function (n) { return 'Step ' + n + ' of 4'; }, photos: function (n) { return n + (n > 1 ? ' photos' : ' photo'); }
  } : {
    pick: '하나를 골라 주세요.', name: '이름을 입력해 주세요.', phone: '휴대폰 번호를 010-0000-0000 형식으로 입력해 주세요.', email: '',
    agree: '개인정보 수집·이용에 동의해 주세요.', group: '하나 이상 골라 주세요.', text: '이 칸을 입력해 주세요.',
    labels: { type: '문의 종류', part: '문제 부위', symptom: '증상', building: '건물 종류', region: '지역', size: '규모', photo: '사진', name: '이름', phone: '휴대폰', email: '이메일', org: '단지명·소속', time: '연락받기 편한 시간', msg: '남길 말', method: '보고 계신 공법' },
    none: '입력 안 함', step: function (n) { return n + ' / 4단계'; }, photos: function (n) { return n + '장'; }
  };

  function showErr(field, msg) {
    var wrap = field.closest('.q') || field.parentNode, p = $('.err', wrap);
    if (!p) { p = document.createElement('p'); p.className = 'err'; wrap.appendChild(p); }
    p.textContent = msg; p.hidden = !msg;
    $$('input, select, textarea', wrap).forEach(function (i) { if (i.type !== 'radio' && i.type !== 'checkbox') i.setAttribute('aria-invalid', msg ? 'true' : 'false'); });
  }
  /* 칸 하나 확인 — [다음]을 눌렀을 때만 부른다 (입력 중에는 빨간 글씨를 띄우지 않는다) */
  function check(el) {
    var kind = el.dataset.required, form = el.closest('form'), v, msg = '';
    if (el.tagName === 'FIELDSET' || el.classList.contains('q')) {
      var inputs = $$('input', el);
      var any = inputs.some(function (i) { return i.checked; });
      if (!any) msg = kind === 'agree' || kind === 'check' ? M.agree : (kind === 'group' ? M.group : M.pick);
      showErr(inputs[0], msg);
      return !msg;
    }
    v = el.value.trim();
    if (kind === 'phone' && !PHONE.test(v.replace(/\s/g, ''))) msg = M.phone;
    else if (kind === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) msg = M.email;
    else if (!v) msg = kind === 'name' ? M.name : M.text;
    showErr(el, msg);
    return !msg;
  }
  function checkAll(scope) {
    var bad = $$('[data-required]', scope).filter(function (el) { return !check(el); });
    if (bad.length) { var f = bad[0].matches('input, select, textarea') ? bad[0] : $('input', bad[0]); if (f) f.focus(); }
    return !bad.length;
  }

  /* 개인정보 동의 옆 「상세 내용 확인」: 누르면 아래에 수집·이용 내용을 펼친다 (2026-12-16) */
  $$('[data-more]').forEach(function (b) {
    var box = document.getElementById(b.getAttribute('aria-controls'));
    if (!box) return;
    b.addEventListener('click', function () {
      var open = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', open); box.hidden = !open;
    });
  });

  /* ---------- 시공 문의 4단계: 한 번에 한 단계, 위에 진행 막대 n/4 (2026-12-11 새 시안 형식) ---------- */
  var form = $('[data-consult]');
  if (form) {
    var steps = $$('[data-step]', form);
    var qs = new URLSearchParams(location.search);
    var setRadio = function (name, value) { var r = $('input[name="' + name + '"][value="' + value + '"]', form); if (r) r.checked = true; };
    if (qs.get('type')) setRadio('type', qs.get('type'));
    if (qs.get('part')) setRadio('part', qs.get('part'));
    if (qs.get('method')) form.elements.method.value = qs.get('method');
    if (qs.get('type') === 'project50' || qs.get('type') === 'aireka') setRadio('part', 'wall');
    if (!qs.get('type') && (qs.get('part') || qs.get('method'))) setRadio('type', 'construct');

    var label = function (input) { var l = input.closest('label'); return l ? l.textContent.trim() : input.value; };
    var valueOf = function (name) {
      var els = $$('[name="' + name + '"]', form);
      if (!els.length) return '';
      if (els[0].type === 'radio' || els[0].type === 'checkbox') return els.filter(function (e) { return e.checked; }).map(label).join(', ');
      return els[0].value.trim();
    };
    var go = function (n, quiet) {
      steps.forEach(function (s) { s.classList.toggle('is-open', +s.dataset.step === n); });
      $('[data-prog-fill]', form).style.width = (n * 25) + '%';
      $('[data-prog-text]', form).textContent = M.step(n);
      if (n === 4) {
        var keys = ['type', 'part', 'symptom', 'building', 'region', 'size', 'photo', 'name', 'phone', 'org', 'email', 'time', 'msg'];
        var meth = form.elements.method.value;
        var val = function (k) { if (k !== 'photo') return valueOf(k); var f = form.elements.photo; return f && f.files && f.files.length ? M.photos(f.files.length) : ''; };
        $('[data-review]', form).innerHTML = keys.filter(function (k) { return form.elements[k]; }).map(function (k) { return '<dt>' + M.labels[k] + '</dt><dd>' + (val(k) ? esc(val(k)) : '<span class="review__none">' + M.none + '</span>') + '</dd>'; }).join('') +
          (meth ? '<dt>' + M.labels.method + '</dt><dd>' + esc(meth) + '</dd>' : '');
      }
      var cur = steps[n - 1]; var h = $('h2', cur);
      if (h && !quiet) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); PT.scrollToY(PT.landY(form)); }
    };
    form.addEventListener('click', function (e) {
      var s = e.target.closest('[data-step]'); if (!s) return; var n = +s.dataset.step;
      if (e.target.closest('[data-next]')) { if (checkAll(s)) go(n + 1); }
      if (e.target.closest('[data-prev]')) go(n - 1);
    });
    /* 다른 쪽 버튼으로 들어와도 1단계부터 연다. 주소로 넘어온 문의 종류·부위는 1단계에 골라 둔다 (2026-12-16 사용자 요청) */
    form.addEventListener('submit', function (e) {
      e.preventDefault(); /* 서버로 보내지 않는다 */
      form.hidden = true; var done = $('[data-done]'); done.hidden = false; done.focus();
    });
    var again = $('[data-again]');
    if (again) again.addEventListener('click', function () { form.reset(); form.hidden = false; $('[data-done]').hidden = true; go(1); });
  }

  /* ---------- 협약 문의 (한 화면) ---------- */
  $$('[data-simple-form]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault(); /* 서버로 보내지 않는다 */
      if (!checkAll(f)) return;
      f.hidden = true; var done = f.parentNode.querySelector('[data-done]'); done.hidden = false; done.focus();
    });
  });
})();
