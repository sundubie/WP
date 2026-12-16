// 펜테크 리뉴얼 — 현업 수준 QA 감사 스크립트
// 사용: node audit.js [기준URL] [출력폴더]
//   기준URL 기본값 http://localhost:8765/  (site/ 폴더를 python3 -m http.server 8765 로 띄운 상태)
// 결과: <출력폴더>/audit.json, <출력폴더>/audit.md, <출력폴더>/shots/*.png
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = (process.argv[2] || 'http://localhost:8765/').replace(/\/?$/, '/');
const OUT = path.resolve(process.argv[3] || 'qa-out');
const PAGES = ['index', 'technology', 'cases', 'about', 'partner', 'partner-inquiry', 'contact', 'faq', 'docs', 'project50'];
const KO_ONLY = ['gloss']; // 영어판 없는 쪽 (2026-12-16)
const ALL = [...PAGES.map(p => p + '.html'), ...KO_ONLY.map(p => p + '.html'), ...PAGES.map(p => 'en/' + p + '.html')];
const WIDTHS = [1440, 1280, 390, 360];
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

// 페이지 안에서 돌리는 검사. 규칙은 CLAUDE.md·docs/handoff.md 4장 「디자인 방향」 그대로.
function inspect() {
  const vw = innerWidth;
  const vis = el => {
    const r = el.getBoundingClientRect(), s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0;
  };
  const txt = el => (el.textContent || '').trim().replace(/\s+/g, ' ');
  const out = { overflowX: document.documentElement.scrollWidth - vw, rules: [], warn: [] };
  const push = (arr, kind, el, extra) => arr.length < 400 && arr.push({ kind, sel: sel(el), text: el ? txt(el).slice(0, 40) : '', ...extra });
  function sel(el) {
    if (!el || !el.tagName) return '';
    let s = el.tagName.toLowerCase();
    if (el.id) return s + '#' + el.id;
    if (el.classList.length) s += '.' + [...el.classList].slice(0, 2).join('.');
    return s;
  }
  const all = [...document.querySelectorAll('body *')];

  // 규칙 5: 둥근 알약 버튼·둥근 카드 (모서리 0/2/4px만)
  document.querySelectorAll('a,button,.btn,[class*=card],input,select,textarea,label').forEach(el => {
    if (!vis(el)) return;
    const r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
    const h = el.getBoundingClientRect().height;
    if (r > 4 && !(r >= h / 2 - 1 && el.getBoundingClientRect().width <= h + 2)) push(out.rules, 'radius>4px', el, { radius: r });
  });
  // 규칙 5: 그라데이션
  all.forEach(el => { if (/gradient/.test(getComputedStyle(el).backgroundImage) && vis(el)) push(out.rules, 'gradient', el); });
  // 규칙 2: 로고 filter·opacity, 어두운 바탕 위 로고
  document.querySelectorAll('img[src*="logo"]').forEach(el => {
    const s = getComputedStyle(el);
    if (s.filter !== 'none' || +s.opacity < 1) push(out.rules, 'logo-filter/opacity', el);
    let p = el.parentElement, bg = '';
    while (p && (!bg || bg === 'rgba(0, 0, 0, 0)')) { bg = getComputedStyle(p).backgroundColor; p = p.parentElement; }
    const m = bg.match(/\d+/g);
    if (m && (+m[0] + +m[1] + +m[2]) / 3 < 200) push(out.rules, 'logo-on-dark', el, { bg });
  });
  // 규칙 3: 서버 전송
  document.querySelectorAll('form[action]').forEach(f => { if (f.getAttribute('action')) push(out.rules, 'form-action', f); });
  // 금지 목록: 영어 대문자 라벨, 버튼 끝 화살표, 이모지
  all.forEach(el => {
    if (!vis(el) || el.children.length) return;
    const t = txt(el), s = getComputedStyle(el);
    if (/^[A-Z][A-Z0-9 &·\-]{3,}$/.test(t) && !/^(KR|EN|AI|ALC|MMA|LH|KC|ESG|CEO|FAQ|PDF)$/.test(t)) push(out.rules, 'uppercase-en-label', el);
    else if (s.textTransform === 'uppercase' && /[a-z]/i.test(t)) push(out.rules, 'uppercase-en-label', el);
    if (/\p{Extended_Pictographic}/u.test(t.replace(/[©®™]/g, ''))) push(out.rules, 'emoji', el);
  });
  document.querySelectorAll('a.btn,button.btn,.btn').forEach(el => { if (vis(el) && /[→›»>]\s*$/.test(txt(el))) push(out.rules, 'arrow-at-button-end', el); });
  // 장식 애니메이션 (사용자 조작 없이 도는 것)
  if (document.getAnimations) document.getAnimations().forEach(a => {
    const t = a.effect && a.effect.target;
    // 예외 하나: 메인 사진 위 번호의 맥동 테두리(pt-pulse). 2026-12-11 사용자가 「계속 맥동」을 골라 CLAUDE.md 규칙 5에 예외로 적음
    if (a.animationName === 'pt-pulse') return;
    if (a.playState === 'running' && (a.effect.getTiming().iterations === Infinity)) push(out.rules, 'infinite-animation', t);
  });
  document.querySelectorAll('video[autoplay], iframe[src*="autoplay=1"]').forEach(el => push(out.rules, 'autoplay-media', el));

  // 40~50대 가독성: 15px 미만 본문, 48px 미만 누르는 영역
  all.forEach(el => {
    if (!vis(el) || !el.childNodes.length) return;
    const own = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 3);
    if (own && parseFloat(getComputedStyle(el).fontSize) < 15) push(out.warn, 'text<15px', el, { fs: getComputedStyle(el).fontSize });
  });
  document.querySelectorAll('a,button,input,select,summary,[role=button]').forEach(el => {
    if (!vis(el)) return;
    const r = el.getBoundingClientRect();
    if (getComputedStyle(el).display === 'inline' && el.closest('p,li,td,dd')) return; // 문장 안 링크는 제외
    if (r.height < 44 || r.width < 44) push(out.warn, 'tap<44px', el, { w: Math.round(r.width), h: Math.round(r.height) });
  });
  // 이미지: alt, 크기 지정(CLS), 화면 밖 이미지 lazy
  document.querySelectorAll('img').forEach(el => {
    if (!el.hasAttribute('alt')) push(out.rules, 'img-no-alt', el);
    if (!el.getAttribute('width') && !getComputedStyle(el).aspectRatio.includes('/')) push(out.warn, 'img-no-size', el);
    if (el.getBoundingClientRect().top > innerHeight * 1.5 && el.loading !== 'lazy') push(out.warn, 'img-not-lazy', el);
  });
  // 떠 있는 요소(position:fixed, 폭 60% 미만: 사이드 탭·챗봇 버튼 등)가 제목·본문·버튼을 가리는지.
  // 헤더·하단 바처럼 그 자신이 고정된 곳 안의 글자는 제외한다.
  const inFixed = el => { for (let p = el; p && p !== document.body; p = p.parentElement) if (/fixed|sticky/.test(getComputedStyle(p).position)) return true; return false; };
  const fixed = all.filter(el => vis(el) && getComputedStyle(el).position === 'fixed' && el.getBoundingClientRect().width < vw * 0.6);
  const texts = fixed.length ? [...document.querySelectorAll('h1,h2,h3,p,li,a.btn,button')].filter(t => vis(t) && !inFixed(t)) : [];
  fixed.forEach(f => {
    const a = f.getBoundingClientRect();
    texts.forEach(t => {
      if (f.contains(t) || t.contains(f)) return;
      const b = t.getBoundingClientRect();
      const ix = Math.min(a.right, b.right) - Math.max(a.left, b.left), iy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (ix > 4 && iy > 4) push(out.warn, 'fixed-covers-text', f, { covers: sel(t), what: txt(t).slice(0, 30) });
    });
  });
  // 구조
  out.h1 = document.querySelectorAll('h1').length;
  out.skip = !!document.querySelector('a[href="#main"], .skip');
  out.lang = document.documentElement.lang;
  out.title = document.title;
  out.desc = !!document.querySelector('meta[name=description]');
  out.og = !!document.querySelector('meta[property="og:title"]');
  return out;
}

(async () => {
  const b = await chromium.launch();
  const rows = [];
  for (const w of WIDTHS) {
    const ctx = await b.newContext({ viewport: { width: w, height: w > 500 ? 900 : 844 } });
    for (const pg of ALL) {
      const p = await ctx.newPage();
      const errs = [], posts = [];
      let bytes = 0;
      p.on('console', m => m.type() === 'error' && errs.push(m.text().slice(0, 140)));
      p.on('pageerror', e => errs.push('pageerror: ' + String(e).slice(0, 140)));
      p.on('request', r => { if (r.method() !== 'GET') posts.push(r.method() + ' ' + r.url()); });
      p.on('response', r => { const l = r.headers()['content-length']; if (l) bytes += +l; });
      const t0 = Date.now();
      await p.goto(BASE + pg, { waitUntil: 'load' });
      const load = Date.now() - t0;
      await p.waitForTimeout(600);
      const top = await p.evaluate(inspect);
      // 중간·끝까지 스크롤하면서 고정 요소 가림을 다시 본다
      const h = await p.evaluate(() => document.documentElement.scrollHeight);
      let cover = [];
      for (const y of [h * 0.33, h * 0.66, h]) {
        await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(250);
        const r = await p.evaluate(inspect);
        cover = cover.concat(r.warn.filter(x => x.kind === 'fixed-covers-text'));
      }
      await p.evaluate(() => scrollTo(0, 0));
      if (w === 1440 || w === 390) await p.screenshot({ path: path.join(OUT, 'shots', `${pg.replace(/\//g, '_').replace('.html', '')}-${w}.png`) });
      rows.push({ page: pg, w, load, kb: Math.round(bytes / 1024), errs, posts, ...top, warn: top.warn.concat(cover) });
      await p.close();
      process.stdout.write('.');
    }
    await ctx.close();
  }
  await b.close();
  fs.writeFileSync(path.join(OUT, 'audit.json'), JSON.stringify(rows, null, 1));

  // 요약 표
  const count = (r, arr, k) => r[arr].filter(x => x.kind === k).length;
  const kinds = { rules: new Set(), warn: new Set() };
  rows.forEach(r => { r.rules.forEach(x => kinds.rules.add(x.kind)); r.warn.forEach(x => kinds.warn.add(x.kind)); });
  let md = `# QA 감사 결과\n\n기준: ${BASE} · ${new Date().toISOString().slice(0, 16)} · ${ALL.length}쪽 × ${WIDTHS.join('/')}px\n\n`;
  const fails = rows.filter(r => r.errs.length || r.overflowX > 0 || r.posts.length || r.rules.length || r.h1 !== 1);
  md += `## 합격 기준 (CLAUDE.md 규칙 7 + 금지 목록)\n\n- 콘솔 오류 0 · 가로 넘침 0 · 서버 전송 0 · 규칙 위반 0 · h1 한 개\n- 결과: **${fails.length === 0 ? '전부 통과' : fails.length + '건 확인 필요'}**\n\n`;
  md += `| 쪽 | 폭 | 로드ms | KB | 오류 | 넘침 | 전송 | 규칙 위반 | 경고 |\n|---|---|---|---|---|---|---|---|---|\n`;
  rows.forEach(r => {
    const rv = [...kinds.rules].map(k => count(r, 'rules', k) ? `${k} ${count(r, 'rules', k)}` : '').filter(Boolean).join(', ');
    const wv = [...kinds.warn].map(k => count(r, 'warn', k) ? `${k} ${count(r, 'warn', k)}` : '').filter(Boolean).join(', ');
    md += `| ${r.page} | ${r.w} | ${r.load} | ${r.kb} | ${r.errs.length} | ${r.overflowX} | ${r.posts.length} | ${rv || '-'} | ${wv || '-'} |\n`;
  });
  md += `\n## 상세 (처음 몇 개만)\n\n`;
  rows.forEach(r => {
    const items = r.rules.concat(r.warn.filter(x => x.kind !== 'tap<44px' || r.w < 500)).slice(0, 8);
    if (!items.length && !r.errs.length) return;
    md += `### ${r.page} @${r.w}\n`;
    r.errs.forEach(e => md += `- 콘솔: ${e}\n`);
    items.forEach(x => md += `- ${x.kind}: \`${x.sel}\` ${x.text ? '「' + x.text + '」' : ''} ${x.covers ? '→ ' + x.covers + ' 「' + x.what + '」' : ''}${x.radius ? ' r=' + x.radius : ''}${x.fs ? ' ' + x.fs : ''}${x.h ? ` ${x.w}×${x.h}` : ''}\n`);
    md += '\n';
  });
  fs.writeFileSync(path.join(OUT, 'audit.md'), md);
  console.log(`\n${OUT}/audit.md · 확인 필요 ${fails.length}건`);
})();
