// 실제 사이트를 열고, 찍을 때만 새 로고를 입힌다. 사이트 파일은 바꾸지 않는다.
const { chromium } = require('playwright');
const P = require('/home/user/acupoint/mimo-open/logo-draft/paths.json');
const MINT = '#01FBCF', ORANGE = '#FD7B15';
const word = `<svg viewBox="0 -5 458 110" style="display:block;height:1em;width:auto" aria-label="MIMO"><path fill="currentColor" fill-rule="evenodd" d="${P.mimo}"/></svg>`;
const lockup = (c1, c2, w) => `<svg viewBox="0 -5 458 142" style="display:block;width:${w}px;height:auto" aria-label="MIMO AD STUDIO"><path fill="${c1}" fill-rule="evenodd" d="${P.mimo}"/><path fill="${c2}" transform="translate(109.5 121)" d="${P.sub}"/></svg>`;
const css = `.logo{color:${MINT};font-size:15px;letter-spacing:0;filter:drop-shadow(0 0 8px color-mix(in srgb,${MINT} 55%,transparent))}`;
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  for (const [name, c2] of [['a', MINT], ['b', ORANGE]]) {
    const pg = await (await b.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true })).newPage();
    const errs = []; pg.on('pageerror', e => errs.push(String(e)));
    await pg.goto('http://127.0.0.1:8791/index.html'); await pg.waitForTimeout(2500);
    await pg.addStyleTag({ content: css });
    const signW = await pg.evaluate(([W, signSvg, footSvg]) => {
      document.querySelector('.logo').innerHTML = W;
      const sign = document.querySelector('.sign'), w = sign.querySelector('b').getBoundingClientRect().width;
      sign.innerHTML = signSvg.replace('WIDTH', Math.round(w * 1.15));
      const f = document.querySelector('.foot b'); f.innerHTML = footSvg; f.style.cssText = 'letter-spacing:0;display:block;margin-bottom:6px';
      return Math.round(w);
    }, [word, lockup('currentColor', 'currentColor', 'WIDTH'), lockup(MINT, c2, 230)]);
    await pg.waitForTimeout(400);
    if (name === 'a') await pg.screenshot({ path: 's0.jpg', quality: 84 });
    await pg.click('#pull'); await pg.waitForTimeout(12500);
    await pg.evaluate(() => { const vd = document.getElementById('video'); vd.pause(); vd.currentTime = 8.4; }); await pg.waitForTimeout(700);
    if (name === 'a') {
      await pg.screenshot({ path: 's1.jpg', quality: 84 });
      await pg.evaluate(() => document.getElementById('how').scrollIntoView()); await pg.waitForTimeout(1600);
      await pg.screenshot({ path: 's2.jpg', quality: 84 });
    }
    await pg.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await pg.waitForTimeout(1500);
    await pg.screenshot({ path: `s4${name}.jpg`, quality: 84 });
    console.log(name, 'errors', errs.length, errs[0] || '', 'sign width', signW);
    await pg.context().close();
  }
  await b.close();
})();
