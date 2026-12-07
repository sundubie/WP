// 한 화면씩 스크롤하며 찍는다. 스크롤 연출(전체 화면 넘김·나타나기·숫자 올라가기)이 있는 사이트도 실제 보이는 대로 찍힌다.
// 사용: node capture.js <이름> <URL> [폭=1440] [화면 수=14]  → ./shots/scr-<이름>-<폭>-NN.png
const fs = require("fs"); fs.mkdirSync("shots", { recursive: true });
const { chromium } = require('playwright');
const [name, url, w = '1440', max = '14'] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch();
  const W = +w, H = W > 500 ? 900 : 844;
  const p = await b.newPage({ viewport: { width: W, height: H } });
  await p.goto(url, { waitUntil: 'load', timeout: 60000 });
  await p.waitForTimeout(2500);
  let last = '';
  for (let i = 0; i < +max; i++) {
    await p.screenshot({ path: `shots/scr-${name}-${W}-${String(i).padStart(2, '0')}.png` });
    await p.mouse.move(W / 2, H / 2);
    await p.mouse.wheel(0, H * 0.9);
    await p.waitForTimeout(1600);
    const sig = await p.evaluate(() => scrollY + '|' + (document.querySelector('[aria-current], .is-active, .active') || {}).className);
    if (sig === last && i > 2) { await p.keyboard.press('PageDown'); await p.waitForTimeout(1400); }
    last = sig;
  }
  await b.close();
})();
