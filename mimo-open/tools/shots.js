// 사이트의 주요 화면을 폰 폭과 노트북 폭으로 찍는다. 쓰기: node tools/shots.js <저장할 폴더>
// 먼저 python3 tools/rangeserver.py <사이트 폴더> 로 시험 서버를 켠다.
const { chromium } = require('playwright');
const out = process.argv[2];
const SCREENS = [['works', '#works'], ['how', '#how'], ['sheet', '#sheet'], ['steps', '.steps'], ['about', '#about'], ['contact', '#contact']];
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const sets = { phone: { viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }, pc: { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 } };
  for (const [name, opt] of Object.entries(sets)) {
    const pg = await (await b.newContext(opt)).newPage();
    const errs = []; pg.on('pageerror', e => errs.push(String(e)));
    const freeze = () => pg.evaluate(() => document.querySelectorAll('video').forEach(v => { v.pause(); if (v.readyState) v.currentTime = Math.min(1, (v.duration || 2) / 2); }));
    const shot = async n => { await freeze(); await pg.waitForTimeout(500); await pg.screenshot({ path: `${out}/${name}-${n}.png` }); };
    await pg.goto('http://127.0.0.1:8791/index.html'); await pg.waitForTimeout(2500);
    await pg.screenshot({ path: `${out}/${name}-shutter.png` });
    await pg.click('#pull'); await pg.waitForTimeout(12500);
    await pg.evaluate(() => { const vd = document.getElementById('video'); vd.pause(); vd.currentTime = 8.4; }); await pg.waitForTimeout(700);
    await pg.screenshot({ path: `${out}/${name}-title.png` });
    for (const [n, sel] of SCREENS) {
      await pg.evaluate(s => { const el = document.querySelector(s); scrollTo(0, el.getBoundingClientRect().top + scrollY - (s === '#works' || s === '#how' || s === '#about' || s === '#contact' ? 0 : 70)); }, sel);
      await pg.waitForTimeout(2200); await shot(n);
    }
    await pg.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await pg.waitForTimeout(1500); await shot('bottom');
    const m = await pg.evaluate(() => ({ h: document.documentElement.scrollHeight, ox: document.documentElement.scrollWidth > innerWidth,
      small: [...document.querySelectorAll('button,a.btn,a.more,.ask-kinds span,select')].filter(e => e.offsetParent && e.getBoundingClientRect().height < 44).map(e => (e.className || e.tagName) + ':' + Math.round(e.getBoundingClientRect().height)) }));
    console.log(name, 'errors', errs.length, errs[0] || '', JSON.stringify(m));
    await pg.context().close();
  }
  await b.close();
})();
