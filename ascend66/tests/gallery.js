// Walks Ascend 66 and saves a picture of every screen, so the look can be checked by eye.
// Run after a build:   node ascend66/tests/gallery.js [folder] [width] [height] [scale]
// The default is a phone, 390 x 844, into dist/gallery66/. Anything the page logs as an error is printed at the end.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const serve = require('../../tests/serve.js');

const out = path.resolve(process.argv[2] || path.join(__dirname, '..', '..', 'dist', 'gallery66'));
const W = Number(process.argv[3]) || 390, H = Number(process.argv[4]) || 844, SCALE = Number(process.argv[5]) || 1;
const NOW = new Date('2026-03-18T10:30:00'); // a Wednesday in the middle of a month, so the league has a season to show

(async () => {
  fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  const site = await serve({ site: true }), browser = await chromium.launch(), errors = [];
  let n = 0, page, ctx;
  async function open() {
    ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: SCALE, hasTouch: W < 700, isMobile: W < 700, timezoneId: 'Europe/Berlin', locale: 'en-GB', serviceWorkers: 'block' });
    page = await ctx.newPage();
    await page.clock.install({ time: NOW });
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', e => errors.push('page error: ' + e.message));
    await page.goto(site.url + '66/');
    await page.waitForSelector('html.ready');
  }
  const rest = ms => page.waitForTimeout(ms || 500);
  const snap = async (name, ms) => { await rest(ms == null ? 650 : ms); await page.screenshot({ path: path.join(out, String(++n).padStart(2, '0') + '-' + name + '.png') }); };
  const tap = async (sel, ms) => { await page.locator(sel).first().click(); await rest(ms == null ? 450 : ms); };
  const act = (a, ms) => tap(`[data-act="${a}"]`, ms);
  // Back from a page: its own key, or, where a page has none (a tool that just ended), the way a player leaves it.
  const back = async () => { const b = page.locator('.page [data-act="back"]').last(); if (await b.count()) await b.click({ timeout: 4000 }).catch(() => page.keyboard.press('Escape')); else await page.keyboard.press('Escape'); await rest(420); };
  const yes = async () => { await page.locator('.sheet.s-sure [data-act="sureYes"]').waitFor({ timeout: 5000 }); await rest(650); await page.locator('.sheet.s-sure [data-act="sureYes"]').click(); await rest(700); };
  const shut = async () => { await page.keyboard.press('Escape'); await rest(450); };
  // Closes whatever celebration came up (a level, an achievement), so the walk can go on.
  const clear = async () => { for (let i = 0; i < 6 && await page.locator('.modal').count(); i++) { await page.locator('.modal [data-act="closeModal"]').last().click(); await rest(420); } };
  const down = async (sel, y) => { await page.evaluate(([s, top]) => { const e = document.querySelector(s); if (e) e.scrollTop = top; }, [sel, y]); await rest(250); };

  // Opens a tool from the list of the Tools tab, going back to that tab first when a tool before it left the walk elsewhere.
  const tool = async id => {
    for (let i = 0; i < 3 && !(await page.locator('[data-act="sheet:tlist"]').count()); i++) { if (i) { await act('tab:train'); await act('tab:tools'); } else await shut(); }
    if (await page.locator('[data-act="sheet:tlist"]').first().isVisible()) { await act('sheet:tlist'); await act('wpick:' + id); return; }
    // The open Duo has no list of tools to tap (its slices turn the wheel), so the walk asks for the tool by the page's own action.
    await page.evaluate(i => { const b = document.createElement('button'); b.dataset.act = 'wpick:' + i; b.hidden = true; document.body.appendChild(b); b.click(); b.remove(); }, id); await rest(700);
  };

  // ----- the opening -----
  await open();
  await snap('welcome', 1200);
  await act('obStart', 600);
  await page.fill('#ob-name', 'Mika');
  await snap('name');
  await act('obNext');
  await snap('question');
  const answers = [2, 1, 2, 1, 2, 1, 0, 2, 1, 1, 1];
  for (let i = 0; i < answers.length; i++) { const o = page.locator('.opt'); await o.nth(Math.min(answers[i], (await o.count()) - 1)).click(); await rest(i === answers.length - 1 ? 900 : 420); }
  await snap('reading', 200);
  await page.waitForSelector('.ob-rating', { timeout: 15000 });
  await snap('rating-day1', 900);
  await act('obWhen:top');
  await snap('rating-week10', 1200);
  await act('obNext');
  await snap('pick');
  await down('#view', 600); await snap('pick-2', 100);
  await act('obNext');
  await snap('modes');
  await act('obGo', 900);
  await snap('start', 900);
  await shut();
  await snap('day1');
  await ctx.close();

  // ----- a journey two weeks in -----
  await open();
  await act('obSample', 900);
  await snap('today', 4600); // after the toast has gone
  await down('#view', 520); await snap('today-2', 100); await down('#view', 0);
  await tap('.task-in'); await snap('task'); await shut();
  await act('sheet:streak'); await snap('streak'); await shut();
  await act('sheet:add'); await snap('add'); await act('sheet:add:custom'); await snap('add-own'); await shut();
  await act('card', 1800); await snap('card', 900); await act('deck'); await snap('collection'); await back();
  await act('page:hero'); await snap('character'); await down('.page', 620); await snap('character-2', 100); await back();
  await act('page:rating'); await snap('rating'); await act('rWhen:top'); await snap('rating-page-week10', 900); await down('.page', 520); await snap('rating-2', 100); await back();
  await act('page:ach'); await snap('achievements'); await tap('.atile'); await snap('achievement'); await shut(); await back();
  await act('page:settings'); await snap('settings'); await down('.page', 640); await snap('settings-2', 100); await down('.page', 1280); await snap('settings-3', 100); await down('.page', 0);
  for (const id of ['profile', 'tasks', 'voice']) { await act('page:' + id); await snap('settings-' + id); await back(); }
  await back();
  await tap('.check'); await snap('ticked', 1500); await clear();
  await act('filter:done'); await snap('done-list');
  await act('filter:todo');
  await act('day:-1'); await snap('yesterday'); await act('day:0');

  await act('tab:road'); await snap('road', 1200); await down('#view', 0); await snap('road-top', 300); await act('sheet:roadKey'); await snap('road-key'); await shut();
  await act('tab:home'); await tap('.hc-front .hc-chip', 700); await act('page:insight'); await snap('insight'); await down('.page', 640); await snap('insight-2', 100); await down('.page', 1400); await snap('insight-3', 100); await back(); if (await page.locator('.hcard.turned').count()) await tap('.hc-back .hc-big', 700);
  await act('tab:more'); await snap('more'); await act('tab:journal'); await snap('journal'); await act('mood:4'); await page.fill('#jnote', 'Up at 6:30 and it was almost easy. The run felt long, but I did not stop.'); await snap('journal-written', 1200); await clear(); await snap('journal-saved', 300);
  await down('#view', 620); await tap('.jrow .jhead'); await snap('journal-2', 300);
  await act('tab:league');
  if (await page.locator('.league.join').count()) { await snap('oath'); await act('oathPick:0'); await act('oathGo', 900); await clear(); }
  await snap('league', 4000);
  await down('#view', 560); await snap('league-2', 100); await down('#view', 1300); await snap('league-3', 100); await down('#view', 0);
  await act('lgView:friends'); await snap('friends'); if (await page.locator('.frow').count()) { await tap('.frow'); await snap('friend'); await shut(); }

  await act('tab:train'); await snap('train'); await act('tab:tools'); await snap('tools'); await down('#view', 400); await snap('tools-2', 100);
  await tool('focus'); await snap('focus'); await act('foStart'); await snap('focus-running', 1500); await act('foStop'); await back();
  await tool('calm'); await snap('sessions'); await act('caStart:box'); await snap('session-running', 2600); await act('caStop'); await back();
  await tool('lift'); await snap('workout'); await act('liStart:push'); await act('liLog:0'); await snap('workout-running', 700); await act('liDrop'); await snap('confirm-sheet', 500); await yes();
  await tool('counter'); for (let i = 0; i < 7; i++) await act('ctTap', 90); await snap('counter'); await act('tab:tools');
  await tool('books'); await snap('books'); await tap('.page [data-act^="page:book:"]'); await snap('book'); await down('.page:last-child', 700); await snap('book-2', 100); await back(); await back();
  await tool('lock'); await snap('phone-down'); await act('lkStart'); await snap('phone-down-running', 1200); await act('lkStop'); await yes().then(() => snap('phone-down-given-up', 300), () => shut()); await back();
  await tool('fuel'); await act('fuAdd:0'); await act('fuAdd:3'); await snap('fuel'); await back();
  await ctx.close();

  // ----- the big moments: a cleared board, the days that got away, the last day -----
  await open();
  await act('obSample', 900);
  await rest(4200);
  const seen = {};
  const moments = async () => {
    for (let i = 0; i < 6 && await page.locator('.modal').count(); i++) {
      const kind = ((await page.locator('.modal .mbox').last().getAttribute('class')) || '').replace('mbox', '').trim().split(' ')[0] || 'modal';
      if (!seen[kind]) { seen[kind] = 1; await snap('moment-' + kind, 1100); }
      await page.locator('.modal [data-act="closeModal"]').last().click(); await rest(450);
    }
  };
  for (let i = 0; i < 12 && await page.locator('.list .task.todo .check').count(); i++) { await page.locator('.list .task.todo .check').first().click(); await rest(1300); await moments(); }
  await snap('board-cleared');
  await act('page:settings'); await down('.page', 3000); await act('fold:lab'); await act('lab:1', 700); await yes().catch(() => {}); await moments();
  await back().catch(() => {});
  await snap('next-day');
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('ascend66.v1')); s.settings.shift = (s.settings.shift || 0) + 60 * 864e5; localStorage.setItem('ascend66.v1', JSON.stringify(s)); Storage.prototype.setItem = () => {}; }); // the page saves as it closes: that save must not undo this one
  await page.reload(); await page.waitForSelector('html.ready'); await rest(900); await moments();
  await snap('finished'); await down('#view', 500); await snap('finished-2', 100);
  await ctx.close();

  await browser.close(); site.close();
  console.log(n + ' pictures in ' + out);
  if (errors.length) { console.log('the page reported:\n  ' + Array.from(new Set(errors)).join('\n  ')); process.exitCode = 1; }
})().catch(e => { console.error(e); process.exit(1); });
