// 실제 사이트를 열고, 찍을 때만 색과 로고를 바꿔 입힌다. 사이트 파일은 바꾸지 않는다.
const { chromium } = require('playwright');
const mGlyph = x => `M${x} 100V0h29l33 40 33-40h29v100h-29V43L${x + 62} 82 ${x + 29} 43v57z`;
const LOGO = `<svg viewBox="0 0 422 100" style="display:block;height:1em;width:auto" aria-label="MIMO"><path fill="currentColor" fill-rule="evenodd" d="${mGlyph(0)}M138 0h29v100h-29z${mGlyph(181)}M332 0h77l13 13v74l-13 13h-77l-13-13V13zM351 24h39l4 4v44l-4 4h-39l-4-4V28z"/></svg>`;
const MINT = '#01FBCF', INK = '#0A8C79', ORANGE = '#E77B2F';
const logoCss = c => `.logo{color:${c};font-size:15px;letter-spacing:0;filter:drop-shadow(0 0 8px color-mix(in srgb,${c} 55%,transparent))}`;
const mintWords = `:root{--point:${MINT};--mint:${MINT};--mint-wide:${MINT}} .headline .pt::after{background:rgba(1,251,207,.26)} .sheet{--point:${INK}}`;
const V = {
  now:  { css: '', logo: false },
  mix:  { css: logoCss(MINT) + mintWords + `.btn-solid,.send{background:${ORANGE};border-color:${ORANGE};color:#14100c}`, logo: true },
  mint: { css: logoCss(MINT) + mintWords + `.btn-solid,.send{background:${MINT};border-color:${MINT};color:#00201c}`, logo: true },
  logo: { css: logoCss(MINT), logo: true }
};
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  for (const [name, v] of Object.entries(V)) {
    const pg = await (await b.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true })).newPage();
    const errs = []; pg.on('pageerror', e => errs.push(String(e)));
    await pg.goto('http://127.0.0.1:8791/index.html');
    if (v.css) await pg.addStyleTag({ content: v.css });
    if (v.logo) await pg.evaluate(L => { document.querySelector('.logo').innerHTML = L; const s = document.querySelector('.sign b'); s.innerHTML = L; s.style.cssText = 'font-size:2.5em;letter-spacing:0'; const f = document.querySelector('.foot b'); f.innerHTML = L; f.style.cssText = 'font-size:19px;letter-spacing:0;color:#01FBCF'; }, LOGO);
    await pg.waitForTimeout(2500);
    await pg.screenshot({ path: `${name}_0.jpg`, quality: 82 });
    await pg.click('#pull'); await pg.waitForTimeout(12500);
    await pg.evaluate(() => { const vd = document.getElementById('video'); vd.pause(); vd.currentTime = 8.4; }); await pg.waitForTimeout(700);
    await pg.screenshot({ path: `${name}_1.jpg`, quality: 82 });
    let i = 2;
    for (const id of ['how', 'contact']) {
      await pg.evaluate(id => document.getElementById(id).scrollIntoView(), id); await pg.waitForTimeout(1600);
      await pg.screenshot({ path: `${name}_${i++}.jpg`, quality: 82 });
    }
    await pg.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await pg.waitForTimeout(1400);
    await pg.screenshot({ path: `${name}_4.jpg`, quality: 82 });
    console.log(name, 'errors', errs.length, errs[0] || '', 'send', await pg.evaluate(() => !!document.querySelector('.send')));
    await pg.context().close();
  }
  await b.close();
})();
