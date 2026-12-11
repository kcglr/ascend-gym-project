// Makes the App Store screenshots of Ascend 66 from the app itself.
// Run after a build, from the repository root:   node ascend66/store/shots.js [folder]
//
// Each picture is a real screen of the built app (a sample journey on Day 14, with a fixed clock, so re-running
// gives the same pictures) set under one line of caption on the app's own background. Nothing here comes from
// an image model or from another app: the frame is a plain rounded rectangle, not a drawing of a phone.
// Size: 1320 x 2868, the 6.9 inch iPhone size App Store Connect asks for and scales down for smaller phones.
// The app is iPhone only (TARGETED_DEVICE_FAMILY = 1), so no iPad set is needed.
// It needs Playwright with Chromium. The captions are in captions.json, so the words can change without code.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const serve = require('../../tests/serve.js');

const out = path.resolve(process.argv[2] || path.join(__dirname, '..', '..', 'dist', 'store66'));
const CAPTIONS = JSON.parse(fs.readFileSync(path.join(__dirname, 'captions.json'), 'utf8'));
const W = 440, H = 956, SCALE = 3;                       // iPhone 17 Pro Max, in CSS pixels
const NOW = new Date('2026-03-18T09:41:00');             // a Wednesday in mid month, so the league has a season to show
const font = f => 'data:font/woff2;base64,' + fs.readFileSync(path.join(__dirname, '..', 'fonts', f)).toString('base64');

(async () => {
  fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(path.join(out, 'raw'), { recursive: true });
  const site = await serve({ site: true }), browser = await chromium.launch(), errors = [];
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: SCALE, hasTouch: true, isMobile: true, timezoneId: 'Europe/Berlin', locale: 'en-GB', serviceWorkers: 'block' });
  const page = await ctx.newPage();
  await page.clock.install({ time: NOW });
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push('page error: ' + e.message));
  const rest = ms => page.waitForTimeout(ms || 500);
  const raw = {};
  const snap = async (name, ms) => { await rest(ms == null ? 700 : ms); raw[name] = await page.screenshot({ path: path.join(out, 'raw', name + '.png') }); };
  const tap = async (sel, ms) => { await page.locator(sel).first().click(); await rest(ms == null ? 450 : ms); };
  const act = (a, ms) => tap(`[data-act="${a}"]`, ms);
  const back = async () => { await page.locator('.page [data-act="back"]').last().click(); await rest(420); };
  const down = async (sel, y) => { await page.evaluate(([s, top]) => { const e = document.querySelector(s); if (e) e.scrollTop = top; }, [sel, y]); await rest(250); };
  const clear = async () => { for (let i = 0; i < 6 && await page.locator('.modal').count(); i++) { await page.locator('.modal [data-act="closeModal"]').last().click(); await rest(420); } };

  await page.goto(site.url + '66/'); await page.waitForSelector('html.ready');
  await snap('welcome', 1400);
  // The sample journey, kept as if it were the player's own: the "sample" bar would not be on a real phone.
  await act('obSample', 900);
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('ascend66.v1')); s.sample = false; localStorage.setItem('ascend66.v1', JSON.stringify(s)); Storage.prototype.setItem = () => {}; });
  await page.reload(); await page.waitForSelector('html.ready'); await rest(4600); await clear();
  await page.evaluate(() => { delete Storage.prototype.setItem; });
  await snap('today');
  await act('page:rating'); await act('rWhen:top', 1100); await snap('rating'); await back();
  await act('page:hero'); await snap('character'); await back();
  await act('card', 1900); await snap('card', 900); await clear(); await page.keyboard.press('Escape'); await rest(450);
  await act('tab:insight'); await snap('insight');
  await act('tab:journal'); await down('#view', 0); await snap('journal');
  await act('tab:league');
  if (await page.locator('.league.join').count()) { await act('oathPick:0'); await act('oathGo', 900); await clear(); }
  await snap('league', 4000);
  await act('tab:tools'); await snap('tools');
  await ctx.close();

  // ----- the store pictures: a caption over the screen -----
  const card = await browser.newContext({ viewport: { width: 1320, height: 2868 }, deviceScaleFactor: 1 });
  const sheet = await card.newPage();
  const b64 = buf => 'data:image/png;base64,' + buf.toString('base64');
  const made = [];
  for (let i = 0; i < CAPTIONS.length; i++) {
    const c = CAPTIONS[i];
    if (!raw[c.screen]) throw new Error('captions.json names a screen that was not taken: ' + c.screen);
    await sheet.setContent(`<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: "Dela Gothic One"; font-weight: 400; src: url(${font('dela-gothic-one-latin.woff2')}) format("woff2"); }
@font-face { font-family: "Figtree"; font-weight: 300 900; src: url(${font('figtree-latin.woff2')}) format("woff2"); }
* { box-sizing: border-box; margin: 0; }
body { width: 1320px; height: 2868px; overflow: hidden; background: radial-gradient(circle at center, rgba(22, 18, 14, .16) 0 2.6px, transparent 3.2px) 0 0 / 18px 18px, #f3ebda; color: #16120e; }   /* the app's paper and its dot screen */
.cap { height: 640px; padding: 140px 84px 0; display: grid; align-content: start; gap: 30px; background: #f3ebda; border-bottom: 9px solid #16120e; }
.eye { font: 800 34px/1 "Figtree", sans-serif; letter-spacing: .2em; text-transform: uppercase; color: #51493e; }
h1 { font: 400 96px/1.14 "Dela Gothic One", sans-serif; text-wrap: balance; }
h1 b { font-weight: 400; padding: 0 .14em .04em; background: #16120e; color: #f3ebda; -webkit-box-decoration-break: clone; box-decoration-break: clone; }   /* the reversed block of the app's posters */
h1 i { font-style: normal; white-space: nowrap; }
.frame { position: absolute; left: 105px; top: 720px; width: 1110px; height: 2412px; border-radius: 96px; overflow: hidden; border: 12px solid #16120e; box-shadow: 18px 18px 0 #16120e; background: #f3ebda; }
.frame img { display: block; width: 100%; }
</style><div class="cap"><p class="eye">${c.eyebrow}</p><h1>${c.title}</h1></div><div class="frame"><img src="${b64(raw[c.screen])}"></div>`);
    await sheet.waitForTimeout(300);
    const name = String(i + 1).padStart(2, '0') + '-' + c.screen + '.png';
    await sheet.screenshot({ path: path.join(out, name) });
    made.push(name);
  }
  await browser.close(); site.close();
  console.log(made.length + ' store pictures (1320 x 2868) in ' + out + ': ' + made.join(', '));
  if (errors.length) { console.log('the page reported:\n  ' + Array.from(new Set(errors)).join('\n  ')); process.exitCode = 1; }
})().catch(e => { console.error(e); process.exit(1); });
