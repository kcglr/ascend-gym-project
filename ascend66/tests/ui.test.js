// Drives Ascend 66 in a browser the way a phone does: the opening questions, the board and its sheets, the
// tabs, the tools, a day that turns over while the app is open, the Lab, and a backup taken and put back
// (as a file and as text).
// Run after a build:   node ascend66/tests/ui.test.js ["a part of a test's name"]
// Needs Playwright with Chromium. The clock is fixed (Wednesday 18 March 2026, 10:30 in Berlin), so the same
// tasks are due on every run. The installable shell (the offline copy, updates) has its own file: pwa.test.js.
process.env.TZ = 'Europe/Berlin'; // the saves below are made here with the page's own rules, so both must agree on what day it is
const fs = require('fs'), os = require('os'), path = require('path'), assert = require('node:assert/strict');
const { chromium } = require('playwright');
const serve = require('../../tests/serve.js');
const E = require('../src/engine.js');
// Since A-125 Tools is reached through Train (the rep counter's tab, which is the tools on a day with nothing to count) and
// the Journal through More, and the Lab is a folded row at the foot of Settings: a step that is not on screen goes through them.
const VIA = { 'tab:tools': 'tab:train', 'tab:journal': 'tab:more', 'lab:1': 'fold:lab' };
async function via(page, a) {
  if (!VIA[a] || await page.locator(`[data-act="${a}"]:visible`).count()) return true;
  await page.locator(`[data-act="${VIA[a]}"]:visible`).first().click(); await page.waitForTimeout(250);
  return !!(await page.locator(`[data-act="${a}"]:visible`).count());
}

const D = E.D;

const KEY = 'ascend66.v1', DAY = 864e5;
const NOW = new Date(2026, 2, 18, 10, 30).getTime();
const QUIZ = { goal: 3, wake: 1, water: 0, move: 1, sleep: 1, phone: 1, read: 0, focus: 1, grit: 1, self: 1, pace: 1 };
const HABITS = ['wake', 'water', 'run', 'pushups', 'meditate', 'read', 'screen', 'journal'];
// A program that began `ago` days before the test's clock, with every day before today played in full, except the
// days `skip` names (counted from 1): on those the app was not opened.
function own(ago, opt, habits, skip, picks) {
  const S = E.fresh(4242), t0 = NOW - ago * DAY;
  S.name = 'Mika';
  E.begin(S, QUIZ, habits || HABITS, opt || {}, t0);
  for (let i = 1; i <= ago; i++) {
    const at = t0 + (i - 1) * DAY; if (skip && skip(i)) continue;
    E.settle(S, at); const d = E.today(S, at);
    if (picks && picks[i]) E.goTo(S, picks[i], at + 6e5);   // the place picked on the road before the day's first task
    for (const t of E.tasksOn(S, d)) E.complete(S, t.id, at + 36e5);
  }
  return S;
}

// A tap on a place of the map. The place bobs while it glows, and the Road tab glides to the player (and, on the first
// visit, from note to note); on a slow runner a glide can begin after the view looked still, so a tap at the place's
// position landed on whatever moved there (the card under the map). The click goes to the place itself instead: these
// tests are about what a pick does, not where a finger lands.
async function tapPlace(page, sel) {
  await page.locator(sel).first().dispatchEvent('click');
}

const ONLY = process.argv[2] || '';
const WIDTH = Number(process.env.W) || 390, HEIGHT = Number(process.env.H) || 844; // W=320 H=568 runs everything on the smallest phone
let passed = 0, failed = 0;
async function test(name, fn) {
  if (ONLY && !name.includes(ONLY)) return;
  try { await fn(); passed++; console.log('  ok   ' + name); }
  catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + String(e && e.stack || e).split('\n').slice(0, 7).join('\n       ')); }
}

(async () => {
  const site = await serve({ site: true }), URL66 = site.url + '66/';
  const browser = await chromium.launch();
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ascend66-ui-'));
  const open = [];

  // Opens the app as a phone would. `seed` is a save that is already on the device. What the app has to say about the
  // days that passed is closed first, unless `raw` asks to see it.
  async function start(opt) {
    opt = opt || {};
    const ctx = await browser.newContext({
      viewport: { width: opt.width || WIDTH, height: opt.height || HEIGHT }, deviceScaleFactor: 1, hasTouch: true, isMobile: true,
      timezoneId: 'Europe/Berlin', locale: 'en-GB', serviceWorkers: 'block', acceptDownloads: true,
    });
    open.push(ctx);
    if (opt.seed) await ctx.addInitScript(([key, json]) => { if (!localStorage.getItem(key)) localStorage.setItem(key, json); }, [KEY, JSON.stringify(opt.seed)]);
    const page = await ctx.newPage(), errors = [];
    page.setDefaultTimeout(8000);
    await page.clock.install({ time: NOW });
    page.on('pageerror', e => errors.push('page error: ' + e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    // The safe areas of a phone: Chromium stands them in for env(safe-area-inset-*).
    if (opt.insets) await (await ctx.newCDPSession(page)).send('Emulation.setSafeAreaInsetsOverride', { insets: opt.insets });
    if (opt.before) await opt.before(page);
    await page.goto(opt.url || URL66);
    await page.waitForSelector('html.ready');
    const num = async sel => Number(await page.getAttribute(sel, 'data-roll'));
    const t = {
      ctx, page, errors,
      act: async a => { if (await via(page, a)) await page.locator(`[data-act="${a}"]:visible`).first().click(); },
      saved: () => page.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY),
      day: () => num('h1.day b'), xp: () => num('#xpchip .xpt'), streak: () => num('.hc-box.fire b'),
      count: async k => Number(await page.textContent(`[data-key="seg-${k}"] b`)),
      card: id => page.locator(`.list .task[data-id="${id}"]`),
      gone: sel => page.waitForFunction(s => !document.querySelector(s), sel),
      back: async () => { const n = await page.locator('.page:not(.out)').count(); await page.locator('.page:not(.out) [data-act="back"]').last().click(); await page.waitForFunction(k => document.querySelectorAll('.page').length < k, n); },
      // Closes the windows that celebrate something, one after another, and says which kinds came up.
      async modals() {
        const seen = [];
        // The windows wait until the ticked cards have folded away (up to a third of a second more for a cleared board).
        for (let quiet = 0, i = 0; quiet < 4 && i < 60; i++) {
          const box = page.locator('.modal:not(.out) .mbox');
          if (await box.count()) {
            quiet = 0;
            seen.push(((await box.last().getAttribute('class')) || '').replace('mbox', '').trim().split(' ')[0] || 'modal');
            await page.locator('.modal:not(.out) [data-act="closeModal"]').last().click();
            await page.waitForFunction(() => !document.querySelector('.modal.out'));
          } else if (await page.locator('.modal').count()) await page.waitForTimeout(60);
          else { quiet++; await page.waitForTimeout(160); }
        }
        return seen;
      },
      // Ticks a task on the board and waits until its card has left the list.
      async tick(id) { await t.card(id).locator('.check').click(); await t.gone(`.list .task[data-id="${id}"]`); return t.modals(); },
      // Nothing on the screen may be wider than the screen.
      wide: () => page.evaluate(() => ['html', '#view', '.pa', '.pb', '.page:last-child', '.sheet', '.modal'].map(s => [s, s === 'html' ? document.documentElement : document.querySelector(s)])
        .filter(x => x[1] && x[1].scrollWidth > x[1].clientWidth + 1).map(x => x[0] + ' is ' + x[1].scrollWidth + ' wide in ' + x[1].clientWidth)),
      // On the open iPhone Duo nothing that is tapped may rest on the fold, the middle of the screen. Rows that scroll sideways may cross it.
      // Notices and pop-ups are the exception, by the owner's rules of 3 Dec 2026 ("make it centered. make this a rule for all
      // notifications in unfolded duo screen") and 5 Dec 2026 ("on the unfodled duo app should always centerize the pop up"): a
      // window, a sheet and a toast stand in the middle of the whole screen, so what is in them may cross the fold.
      fold: () => page.evaluate(() => {
        const f = innerWidth / 2, out = [];
        for (const e of document.querySelectorAll('[data-act], button, a, input, textarea')) {
          if (e.closest('.scrim, .sugrow, .tiprow, .modal, .sheet, #toasts')) continue;
          if (e.dataset.act === 'spotOff') continue;               // the Road's ground across the open Duo: a tap on it only puts a place's card away
          const r = e.getBoundingClientRect();
          if (!r.width || !r.height || r.bottom <= 0 || r.top >= innerHeight) continue;
          if (r.left < f + 12 && r.right > f - 12) out.push((e.dataset.act || e.tagName.toLowerCase()) + ' spans ' + Math.round(r.left) + ' to ' + Math.round(r.right));
        }
        return out;
      }),
    };
    if (opt.seed && !opt.raw) await t.modals();
    return t;
  }
  const clean = t => assert.deepEqual(t.errors, [], 'the page reported errors');
  // The foldable iPhone Duo, closed (466 x 678) and open (890 x 626), with its island at the side, which makes the safe areas uneven.
  const DUO = { closed: [466, 678, { top: 0, right: 36, bottom: 20, left: 0 }], open: [890, 626, { top: 24, right: 0, bottom: 20, left: 36 }] };
  // Answers the eleven questions, the same way every time, and says what was answered.
  async function answer(page) {
    const quiz = {};
    for (let i = 0; i < D.QUIZ.length; i++) {
      const q = D.QUIZ[i], pick = Math.min([2, 1, 2, 1, 2, 1, 0, 2, 1, 1, 1][i % 11], q.a.length - 1);
      quiz[q.id] = pick;
      await page.locator(`[data-key="ob-quiz-${i}"] .opt`).nth(pick).click();
    }
    await page.waitForSelector('.ob-rating', { timeout: 15000 });
    return quiz;
  }
  // The key of the confirm sheet, which takes no tap in its first 600 ms.
  async function yes(t) { const k = t.page.locator('.sheet.s-sure:not(.out) [data-act="sureYes"]'); await k.waitFor(); await t.page.waitForTimeout(650); await k.click(); }
  // The key that must be held for what cannot be undone, held the way a person does: until the sheet lets go. A fixed
  // 1350 ms against the key's 1200 left too little room on a busy runner, where the finger lifted first (twice on GitHub).
  async function hold(t) {
    const k = t.page.locator('.sheet.s-sure:not(.out) [data-act="sureYes"]'); await k.waitFor(); await t.page.waitForTimeout(650);
    const b = await k.boundingBox(); await t.page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await t.page.mouse.down();
    await t.page.waitForTimeout(1250);
    await t.page.locator('.sheet.s-sure:not(.out)').waitFor({ state: 'hidden', timeout: 4000 }).catch(() => {});
    await t.page.mouse.up();
  }
  // "Skip to tomorrow" in Settings, which has to be open. On a real journey it asks first.
  async function skipDay(t) {
    const was = (await t.saved()).settings.shift || 0;
    await via(t.page, 'lab:1'); await t.page.locator('.page [data-act="lab:1"]').click();
    if (!(await t.saved()).sample) await yes(t);
    await t.page.waitForFunction(([k, w]) => JSON.parse(localStorage.getItem(k)).settings.shift > w, [KEY, was]);
    await t.modals();
  }
  // Erases everything from Settings, which has to be open, and waits for the poster: the Start over page, its last card,
  // and the red key held.
  async function erase(t) {
    await t.page.locator('.page.p-settings [data-act="page:startover"]').click();
    await t.page.locator('.page.p-startover [data-act="wipe"]').click();
    await hold(t);
    await t.page.waitForSelector('.ob-welcome');
  }
  // The Artifact takes its fonts from Google Fonts. The tests do not depend on that host being reachable.
  const noFonts = page => page.route('https://fonts.googleapis.com/**', r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  // What the page does with the clipboard: `true` takes the text (it is then in window.copied), `false` refuses, as some app views do.
  const clipboard = works => page => page.addInitScript(ok => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: s => (ok ? (window.copied = s, Promise.resolve()) : Promise.reject(new Error('refused'))) } });
    if (!ok) document.execCommand = () => false;
  }, works);

  await test('a first visit goes from the poster through the questions to Day 1', async () => {
    const t = await start(), { page } = t;
    await page.waitForSelector('.ob-welcome');
    assert.equal(await page.isHidden('#nav'), true, 'no tab bar before there is a program');
    await t.act('obStart');
    await page.waitForSelector('#ob-name');
    assert.equal(await page.isDisabled('[data-act="obNext"]'), true, 'no name, no next step');
    await page.fill('#ob-name', 'Mika');
    await t.act('obNext');
    const quiz = await answer(page);
    await t.act('obWhen:day1');
    const base = E.overall(E.baseRating(quiz));
    assert.equal(Number(await page.getAttribute('.overall b', 'data-roll')), base, 'the rating is the one the answers give');
    await t.act('obWhen:top');
    assert.ok(Number(await page.getAttribute('.overall b', 'data-roll')) > base, 'Week 10 promises more than Day 1');
    await t.act('obNext');
    await page.waitForSelector('.ob-pick');
    const picks = E.suggest(quiz);
    assert.deepEqual((await page.locator('.htile.on').evaluateAll(ns => ns.map(n => n.dataset.key.slice(3)))).sort(), picks.slice().sort(), 'the suggested habits are ticked');
    const extra = Object.keys(D.HABITS).find(h => !picks.includes(h) && !D.HERO.includes(h));
    await t.act('obPick:' + extra);
    assert.equal(await page.textContent('.ob-foot .count b'), String(picks.length + 1));
    await t.act('obNext');
    await page.waitForSelector('.ob-modes');
    await t.act('obGo');
    await page.waitForSelector('.modal .mbox.start');
    assert.equal((await t.modals())[0], 'start');
    assert.equal(await t.day(), 1);
    assert.equal(await page.isHidden('#nav'), false);
    const s = await t.saved();
    assert.equal(s.name, 'Mika');
    assert.equal(s.program.start, '2026-03-18');
    assert.equal(s.sample, false);
    assert.deepEqual(s.quiz, quiz);
    assert.deepEqual(s.program.tasks.map(x => x.habit).sort(), picks.concat(extra).sort());
    const n = await page.locator('.list .task').count();
    assert.ok(n >= 1 && n <= 3, 'Day 1 is light: ' + n + ' tasks');
    assert.equal(await page.locator('.later p').count() > 0, true, 'the rest is announced');
    assert.deepEqual(await t.wide(), []);
    clean(t);
  });

  await test('a ticked task pays its XP, can be undone, and a cleared board is celebrated and kept', async () => {
    const seed = own(0), ids = E.tasksOn(seed, 1).map(x => x.id), t = await start({ seed }), { page } = t;
    assert.equal(await t.day(), 1);
    assert.equal(await page.locator('.list .task.todo').count(), ids.length);
    assert.equal(await t.xp(), 0);
    await t.tick(ids[0]);
    let s = await t.saved();
    const pay = E.XP[E.task(seed, ids[0]).diff];
    assert.ok(s.days[1].t[ids[0]].done > 0);
    assert.equal(s.xp, pay);
    assert.equal(await t.xp(), pay);
    assert.equal(await t.count('done'), 1);
    assert.equal(await t.streak(), 0, 'one task does not keep a streak');
    await t.act('filter:done');
    await t.card(ids[0]).locator('.check').click();                        // the same button takes it back
    await t.gone(`.list .task[data-id="${ids[0]}"]`);
    s = await t.saved();
    assert.equal(s.xp, 0);
    assert.equal(s.days[1].t[ids[0]].done, 0);
    await t.act('filter:todo');
    const seen = [];
    for (const id of ids) seen.push(...await t.tick(id));
    assert.ok(seen.includes('clear'), 'clearing the board is celebrated: ' + seen.join(', '));
    assert.equal(await t.streak(), 1);
    await page.waitForSelector('.list .cleared');
    s = await t.saved();
    assert.ok(s.days[1].bonus > 0);
    const twin = E.load(JSON.stringify(seed));                              // the same taps, played by the rules alone
    for (const id of ids) E.complete(twin, id, NOW);
    assert.equal(s.xp, twin.xp, 'the page pays what the rules say');
    assert.deepEqual(Object.keys(s.ach).sort(), Object.keys(twin.ach).sort());
    await page.reload();
    await page.waitForSelector('html.ready');
    assert.equal(await t.day(), 1);
    assert.equal(await t.count('done'), ids.length);
    assert.equal(await t.xp(), s.xp);
    assert.deepEqual(await t.saved(), s, 'a reload changes nothing');
    clean(t);
  });

  await test('the sheet of a task logs an amount up to its goal, and skips and puts back', async () => {
    const seed = own(0, {}, ['water', 'read', 'wake']), water = seed.program.tasks.find(x => x.habit === 'water'), read = seed.program.tasks.find(x => x.habit === 'read');
    const goal = E.target(water, 1), step = D.HABITS.water.step || 1;
    assert.equal(D.HABITS.water.kind, 'count');
    const t = await start({ seed }), { page } = t;
    await t.card(water.id).locator('.task-in').click({ position: { x: 60, y: 30 } });
    await page.waitForSelector('.sheet.s-task .logger');
    assert.deepEqual(await t.wide(), []);
    await page.locator(`.sheet [data-act="add:${water.id}:${step}"]`).click();
    assert.equal((await t.saved()).days[1].t[water.id].v, step);
    await page.locator(`.sheet [data-act="add:${water.id}:-${step}"]`).click();
    assert.equal((await t.saved()).days[1].t[water.id].v, 0);
    for (let i = 0; i < 40 && !((await t.saved()).days[1].t[water.id].done); i++) await page.locator(`.sheet [data-act="add:${water.id}:${step * 4}"]`).click();
    let s = await t.saved();
    assert.ok(s.days[1].t[water.id].done > 0 && s.days[1].t[water.id].v >= goal, 'reaching the goal finishes the task');
    await t.gone('.sheet');                                                // it closes by itself
    await t.gone(`.list .task[data-id="${water.id}"]`);                    // and the card folds away once it has settled
    await t.modals();
    assert.equal(await t.count('done'), 1);
    assert.equal(await t.xp(), E.XP[water.diff]);

    await t.card(read.id).locator('.task-in').click({ position: { x: 60, y: 30 } });
    await page.locator(`.sheet [data-act="skip:${read.id}"]`).click();
    await t.gone('.sheet');
    assert.equal(await t.count('skip'), 1);
    assert.ok((await t.saved()).days[1].t[read.id].skip > 0);
    await t.act('filter:skip');
    await t.card(read.id).locator('.check.back').click();
    await t.gone(`.list .task[data-id="${read.id}"]`);
    assert.equal((await t.saved()).days[1].t[read.id].skip, 0);
    await t.act('filter:todo');
    assert.equal(await t.card(read.id).count(), 1, 'and it is back on the board');
    clean(t);
  });

  await test('a task of your own can be added, a habit from the list too, and both can be removed again', async () => {
    const seed = own(0, {}, ['water', 'read', 'wake']), t = await start({ seed }), { page } = t;
    await page.locator('.segs [data-act="sheet:add"]').click();
    await page.waitForSelector('.sheet.s-add .hgrid');
    assert.equal(await page.locator('.sheet .htile').count(), Object.keys(D.HABITS).length - 3, 'the habits already in the program are not offered');
    await t.act('sheet:add:custom');
    assert.equal(await page.isDisabled('.sheet [data-act="cAdd"]'), true);
    await page.fill('.sheet [data-in="cTitle"]', 'Practise guitar');
    await t.act('cSet:kind:count');
    await page.fill('.sheet [data-in="cGoal"]', '20');
    assert.deepEqual(await t.wide(), []);
    await page.locator('.sheet [data-act="cAdd"]').click();
    await t.gone('.sheet');
    let s = await t.saved();
    const mine = s.program.tasks.find(x => x.title === 'Practise guitar');
    assert.ok(mine && mine.to === 20, 'the task is in the program with its goal');
    assert.equal(await t.card(mine.id).count(), 1, 'and on the board today');
    await page.locator('.segs [data-act="sheet:add"]').click();
    await page.locator('.sheet [data-act="addHabit:meditate"]').click();
    await t.gone('.sheet');
    s = await t.saved();
    const med = s.program.tasks.find(x => x.habit === 'meditate');
    assert.ok(med && await t.card(med.id).count() === 1);
    await t.act('page:settings');
    assert.equal((await page.locator('.page.p-settings [data-act="page:tasks"] .end em').textContent()).trim(), String(s.program.tasks.filter(x => !x.end).length), 'Settings says how many tasks the program has');
    await t.act('page:tasks'); await page.waitForSelector('.page.p-tasks');
    for (const id of [mine.id, med.id]) {
      await page.locator(`.page [data-act="sheet:edit:${id}"]`).click();
      await page.waitForSelector('.sheet.s-edit');
      await page.locator(`.sheet [data-act="eDrop:${id}"]`).click();
      await page.waitForSelector('.sheet.s-sure');                           // it asks on the confirm sheet
      await yes(t);
      await t.gone('.sheet');
    }
    await t.back(); await t.back();
    assert.equal(await t.card(mine.id).count() + await t.card(med.id).count(), 0);
    assert.equal(await page.locator('.list .task').count(), 3);
    clean(t);
  });

  await test('the journal keeps the mood and the note, and shows the days behind', async () => {
    const seed = own(1), t = await start({ seed }), { page } = t, text = 'Up at 6:30 and it was almost easy.';
    assert.equal(await t.day(), 2);
    await t.act('tab:journal');
    await t.act('mood:4');
    await page.waitForSelector('.mood.m4.on');
    await page.fill('#jnote', text);
    await page.waitForFunction(k => { const s = JSON.parse(localStorage.getItem(k)); return !!(s.days[2] && s.days[2].note); }, KEY);
    await t.modals();
    let s = await t.saved();
    assert.equal(s.days[2].mood, 4);
    assert.equal(s.days[2].note, text);
    const twin = E.load(JSON.stringify(seed)), diary = E.tasksOn(seed, 2).find(x => x.habit === 'journal');
    E.settle(twin, NOW); E.setMood(twin, 4, NOW); E.setNote(twin, text, NOW);
    assert.equal(s.xp, twin.xp, 'five XP for the mood, five for the first lines, and the Journal task if it is due');
    assert.ok(s.xp >= seed.xp + 10);
    if (diary) assert.ok(s.days[2].t[diary.id].done > 0, 'writing ticks the Journal task');
    await page.locator('.jrow[data-key="j-1"] .jhead').click();
    assert.equal(await page.locator('.jrow[data-key="j-1"] .jtasks li.done').count(), E.tasksOn(seed, 1).length);
    assert.deepEqual(await t.wide(), []);
    await page.reload();
    await page.waitForSelector('html.ready');
    await t.act('tab:journal');
    assert.equal(await page.inputValue('#jnote'), text);
    assert.equal(await page.locator('.mood.m4.on').count(), 1);
    clean(t);
  });

  await test('taking the oath opens the table, and a friend joins by code', async () => {
    const seed = own(3), t = await start({ seed }), { page } = t;
    await t.act('tab:league');
    await page.waitForSelector('.league.join');
    assert.equal(await page.isDisabled('[data-act="oathGo"]'), true);
    await t.act('oathPick:1');
    assert.equal(await page.inputValue('#oath'), 'Read two books');
    await t.act('oathGo');
    await page.waitForSelector('.lsp-top');
    await t.modals();
    // The Spire: the badge in its ring, then the table as one climb with the player on it once, and the Rookie gate at its foot.
    assert.equal(await page.locator('.lsp-row.you').count(), 1);
    assert.equal(await page.locator('.lsp-climb .lsp-row').count(), D.RIVALS.length + 1);
    assert.match(await page.textContent('.lsp-side'), /^#\d+of \d+$/);
    assert.match(await page.textContent('.lsp-row.you .pass'), /^(\d+ XP behind|Level with|\d+ XP ahead of) \S/);
    assert.match(await page.textContent('.lsp-climb > :last-child'), /^Rookie0 XP$/);
    const order = await page.$$eval('.lsp-climb .lsp-row .xp b', bs => bs.map(b => Number(b.textContent.replace(/\D/g, ''))));
    assert.deepEqual(order, order.slice().sort((a, b) => b - a), 'the climb goes down by XP');
    // On the open Duo the climb has the right half to itself and opens on the player's row.
    const phone = page.viewportSize();
    await page.setViewportSize({ width: 890, height: 626 }); await t.act('tab:road'); await t.act('tab:league');
    assert.equal(await page.evaluate(() => { const b = document.querySelector('.league .pb').getBoundingClientRect(), r = document.querySelector('.lsp-row.you').getBoundingClientRect(); return r.top >= b.top && r.bottom <= b.bottom; }), true, 'the player is in sight');
    await page.setViewportSize(phone); await t.act('tab:road'); await t.act('tab:league');
    let s = await t.saved();
    assert.equal(s.season.oath, 'Read two books');
    assert.equal(s.season.joined, '2026-03-18');
    assert.deepEqual(await t.wide(), []);

    const friend = own(5); friend.seed = 777; friend.name = 'Ben'; E.joinSeason(friend, 'Run 5 km without stopping', NOW);
    await t.act('lgView:friends');
    await page.fill('#fcode', E.myCode(seed, NOW));
    await t.act('friendAdd');
    await page.waitForSelector('.toast.bad');                              // your own code is not a friend
    assert.equal(await page.locator('.frow').count(), 0);
    await page.fill('#fcode', 'BBD-nonsense');
    await t.act('friendAdd');
    assert.equal(await page.locator('.frow').count(), 0);
    await page.fill('#fcode', '  ' + E.myCode(friend, NOW) + '\n');
    await t.act('friendAdd');
    await page.waitForSelector('.frow');
    assert.match(await page.textContent('.frow .who'), /Ben/);
    s = await t.saved();
    assert.equal(s.friends.length, 1);
    assert.equal(s.friends[0].day, 6);
    await page.locator('.frow').click();
    await page.waitForSelector('.sheet.s-friend');
    assert.deepEqual(await t.wide(), []);
    await page.locator('.sheet [data-act^="friendDrop"]').click();
    await yes(t);
    await t.gone('.sheet');
    assert.equal((await t.saved()).friends.length, 0);
    clean(t);
  });

  await test('asked from outside to count (the icon\'s menu, a link, Siri), the app opens on the rep counter and keeps a set under way', async () => {
    const t = await start({ seed: own(6, { char: false }, ['deepwork', 'pushups', 'squats']) }), { page } = t;
    assert.equal(await page.evaluate(() => window.launchTo('count')), 1);
    await page.waitForSelector('.tabview.t-train .counter .pad');
    for (let i = 0; i < 3; i++) { await t.act('ctTap'); await page.waitForTimeout(90); }
    await t.act('tab:home'); await page.waitForSelector('.tabview.t-home');
    await page.evaluate(() => window.launchTo('count'));
    await page.waitForSelector('.tabview.t-train .counter');
    assert.equal(await page.textContent('#ct-n'), '3', 'the set that was being counted is still there');
    assert.equal(await page.evaluate(() => window.launchTo('nothing')), 1, 'a route it does not know changes nothing');
    assert.ok(await page.locator('.tabview.t-train').count());
    clean(t);
  });

  await test('a tool opened from the wheel comes in once: its page does not come in a second time when the tab under it is set back', async () => {
    const t = await start({ seed: own(6, { char: false }, ['deepwork', 'pushups', 'water']) }), { page } = t;
    await t.act('tab:tools'); await page.waitForTimeout(700);
    await t.act('wgo'); await page.waitForSelector('#pages > .page');
    await page.clock.runFor(800); await page.waitForTimeout(100);           // past the moment the tab under it is set back
    assert.ok(!(await page.evaluate(() => document.documentElement.classList.contains('wleaving'))), 'the tab under the page is whole again');
    assert.deepEqual(await page.evaluate(() => document.querySelector('#pages > .page').getAnimations().map(a => a.animationName).filter(n => n === 'pagein')), [], 'no second entrance');
    await t.back(); await t.gone('.page');
    assert.ok(!(await page.evaluate(() => document.documentElement.classList.contains('wopen'))));
    clean(t);
  });

  await test('a tool is set on a line of light: a tap on a stop chooses it, a finger slides along it, the arrow keys step', async () => {
    const t = await start({ seed: own(6, { char: false }, ['deepwork', 'pushups', 'water']) }), { page } = t;
    await t.act('tab:tools'); await t.act('sheet:tlist'); await t.act('wpick:lock'); await page.waitForSelector('.st-rail[data-rail="lock"]');
    const on = () => page.getAttribute('.st-rail[data-rail="lock"] .srs.on', 'data-key');
    await t.act('srPick:lock:0'); assert.equal(await on(), 'srs-0');
    assert.match(await page.textContent('.page .dread b'), /^15:00$/, 'the figure follows the line');
    const b = await page.locator('.st-rail[data-rail="lock"] .srl').boundingBox();
    await page.mouse.move(b.x + 2, b.y + 1); await page.mouse.down(); await page.mouse.move(b.x + b.width * .7, b.y + 1, { steps: 8 }); await page.mouse.up();
    assert.equal(await on(), 'srs-2', 'a slide stops at the stop under the finger');
    await page.focus('.st-rail[data-rail="lock"]'); await page.keyboard.press('ArrowRight');
    assert.equal(await on(), 'srs-3'); assert.equal(await page.getAttribute('.st-rail[data-rail="lock"]', 'aria-valuenow'), '4');
    clean(t);
  });

  await test('the other tools stand as slices under the chosen one: a slice chooses its tool and takes the place it leaves', async () => {
    const t = await start({ seed: own(6, { char: false }, ['deepwork', 'pushups', 'water']) }), { page } = t;
    await t.act('tab:tools'); await page.waitForTimeout(700);
    const keys = () => page.$$eval('.wstage .wsl', l => l.map(e => e.dataset.key.slice(4)));
    const ALL = ['focus', 'calm', 'lift', 'counter', 'books', 'lock', 'fuel'], before = await keys(), was = ALL.find(x => !before.includes(x));
    assert.equal(await page.locator('.wstage .wsl').count(), 6, 'six slices, the chosen tool not among them');
    await page.locator('.wstage [data-key="wsl-books"]').click(); await page.clock.runFor(900);
    assert.match(await page.textContent('.wstage .wname'), /book summaries/i, 'the slice chose its tool');
    assert.equal(await page.locator('.wstage [data-key="wsl-books"]').count(), 0, 'the chosen tool left the row');
    assert.deepEqual(await keys(), ALL.filter(x => x !== 'books'), 'the tool chosen before came back as a slice, in its own place');
    await t.act('wgo'); await page.waitForSelector('.page.p-books');
    clean(t);
  });

  await test('the Fuel log reads a meal as it is written: the numbers move with each word, the meal goes in, what it did not know stays (A-114)', async () => {
    const seed = own(6, { char: false }, ['protein', 'pushups', 'water']), t = await start({ seed }), { page } = t;
    await t.act('tab:tools'); await t.act('sheet:tlist'); await t.act('wpick:fuel'); await page.waitForSelector('.page.p-fuel');
    const box = page.locator('.page .fmeal'), roll = async sel => Number(await page.getAttribute('.page .ftot ' + sel + ' b', 'data-roll'));
    assert.equal(await page.locator('.page .fread li').count(), 0, 'an empty box reads nothing');
    await box.click(); await page.keyboard.type('2 eggs', { delay: 10 });
    assert.equal(await page.locator('.page .fread li').count(), 1);
    assert.equal(await roll('.fk'), 143, 'two eggs');
    await page.keyboard.type(', 150 g chicken breast, zorgblat', { delay: 10 });
    assert.equal(await page.locator('.page .fread li:not(.unk)').count(), 2);
    assert.equal(await page.locator('.page .fread li.unk').count(), 1, 'a word it does not know is said so');
    assert.equal(await roll('.fk'), 143 + 248, 'the calories followed the words');
    assert.equal(await roll('.mp'), 60);
    assert.equal(await page.evaluate(() => document.activeElement && document.activeElement.classList.contains('fmeal')), true, 'the box keeps the cursor while the page redraws');
    await t.act('fuMeal'); await t.modals();
    const day = (await t.saved()).tools.fuel, list = day[Object.keys(day).pop()];
    assert.deepEqual(list.map(x => [x.n, x.k, x.p, x.c, x.f]), [['2 eggs', 143, 13, 1, 10], ['150 g chicken breast', 248, 47, 0, 5]]);
    assert.equal(await box.inputValue(), 'zorgblat', 'what it did not know stays in the box');
    assert.equal(await page.locator('.page .flist li').count(), 2);
    // A food set by hand: the sheet starts with its name, and leaves the box once it is in.
    await page.locator('.page [data-act^="fuOther:"]').click(); await page.waitForSelector('.sheet.s-food');
    assert.equal(await page.inputValue('.sheet [data-in="fuN"]'), 'zorgblat');
    await page.fill('.sheet [data-in="fuK"]', '200'); await page.fill('.sheet [data-in="fuP"]', '9');
    await page.locator('.sheet [data-act="fuCustom"]').click(); await t.gone('.sheet'); await t.modals();
    assert.equal(await box.inputValue(), '', 'the box is empty once every part is in');
    assert.equal(await page.locator('.page .flist li').count(), 3);
    // A name the table knows fills in the numbers that were not typed.
    await t.act('sheet:food'); await page.waitForSelector('.sheet.s-food');
    await page.locator('.sheet [data-in="fuN"]').fill(''); await page.locator('.sheet [data-in="fuN"]').pressSequentially('1 simit', { delay: 10 });
    assert.equal(await page.inputValue('.sheet [data-in="fuK"]'), '319');
    assert.deepEqual(t.errors, []);
    clean(t);
  });

  await test('the tools feed their tasks: a focus block that runs out, and a count of reps', async () => {
    const seed = own(6, { char: false }, ['deepwork', 'pushups', 'water']), deep = seed.program.tasks.find(x => x.habit === 'deepwork'), push = seed.program.tasks.find(x => x.habit === 'pushups');
    assert.ok(E.tasksOn(seed, 7).includes(deep) && E.tasksOn(seed, 7).includes(push), 'both are due on Day 7');
    const goal = E.target(deep, 7);
    assert.ok(D.FOCUS.some(o => o.min === goal), 'there is a block as long as the goal');
    const t = await start({ seed }), { page } = t;
    assert.equal(await t.day(), 7);
    await t.act('tab:tools');
    await t.act('sheet:tlist'); await t.act('wpick:focus');
    const at = D.FOCUS.findIndex(o => o.min === goal);                     // the line is set to the goal's length, if it is not there
    assert.equal(await page.locator('.page .wheel').count(), 0, 'no dial on a tool\'s page');
    if (await page.getAttribute('.st-rail[data-rail="focus"] .srs.on', 'data-key') !== 'srs-' + at) await t.act('srPick:focus:' + at);
    assert.equal(await page.getAttribute('.st-go .wgo', 'aria-label'), 'Start ' + goal + ' minutes');
    await t.act('foStart');
    await page.waitForSelector('#fo');
    await page.clock.fastForward(goal * 60000 - 90000);
    assert.equal((await t.saved()).tools.focus.length, 0, 'nothing is logged before the block is over');
    assert.match(await page.textContent('#fo-t'), /^1:[0-5]\d$/);
    await page.clock.fastForward(91000);
    await page.waitForSelector('.pbody.stage.fin');                         // the block ends in its own page: the ring closed, what it earned
    assert.match(await page.textContent('.pbody.stage.fin'), new RegExp(goal + '\\s*minutes done'));
    await page.waitForTimeout(1000);                                        // a window it earned comes a beat later
    await t.modals();
    let s = await t.saved();
    assert.equal(s.tools.focus.length, 1);
    assert.equal(s.tools.focus[0].min, goal);
    assert.ok(s.days[7].t[deep.id].done > 0, 'the block finished the deep work task');
    await t.back();

    await t.act('sheet:tlist'); await t.act('wpick:counter');
    // Reps at a person's pace. The pad reads two counts closer than 50 ms as one finger read twice, and a test's clicks can come
    // that close when the page is busy (GitHub's runner counted 6 of 7).
    for (let i = 0; i < 7; i++) { await t.act('ctTap'); await page.waitForTimeout(90); }
    assert.equal(await page.textContent('#ct-n'), '7');
    await page.waitForTimeout(450);                                         // the keys under the pad rest for a moment after a count
    await t.act('ctSave');
    await t.gone('.page');
    s = await t.saved();
    assert.equal(s.days[7].t[push.id].v, 7);
    assert.equal(s.days[7].t[push.id].done, 0);
    await t.act('tab:home');
    assert.equal(await t.count('done'), 1);
    assert.match(await t.card(push.id).textContent(), new RegExp('7 / ' + E.target(push, 7)));
    clean(t);
  });

  // A missed day can be mended the next day, so the window says how. Hard Mode has no mending: it says what the day cost.
  for (const hard of [false, true]) await test(`a new day that arrives while the app is open closes the old one and says ${hard ? 'what it cost in Hard Mode' : 'how to mend it'}`, async () => {
    const seed = own(2, { hard }), t = await start({ seed }), { page } = t;
    assert.equal(await t.day(), 3);
    assert.equal(await t.streak(), 2);
    await page.clock.fastForward(18 * 36e5);                                // to half past four the next morning
    await page.waitForSelector('.modal .mbox.away');
    assert.match(await page.textContent('.modal .mbox'), hard ? /A day fell short/ : /Yesterday can still count/);
    assert.deepEqual(await t.wide(), []);
    await t.modals();
    assert.equal(await t.day(), 3, 'a missed day is not a step: the road waits on step 3');
    assert.equal(await t.streak(), hard ? 0 : 2, hard ? 'the streak is gone' : 'the streak stands while the day can be mended');
    assert.equal(await page.locator('.say .mend').count(), hard ? 0 : 1);
    const s = await t.saved();
    assert.equal(s.program.settled, 3);
    assert.equal(s.days[3].closed, 1);
    clean(t);
  });

  await test('a kept day opens no window in the morning, even when its shadow got away', async () => {
    const seed = own(2), ids = E.tasksOn(seed, 3).map(x => x.id);
    E.settle(seed, NOW);
    for (const id of ids.slice(0, 2)) E.complete(seed, id, NOW - 36e5);  // two of today's tasks: the streak holds, the shadow does not fall
    const twin = E.load(JSON.stringify(seed)), ev = E.settle(twin, NOW + 18 * 36e5).map(e => e.type);
    assert.ok(ev.includes('escaped') && !ev.includes('missed'), 'the case under test: ' + ev.join(', '));
    const t = await start({ seed }), { page } = t;
    await page.clock.fastForward(18 * 36e5);
    await page.waitForFunction(() => Array.from(document.querySelectorAll('.toast'), n => n.textContent).some(s => /got away yesterday/.test(s)));
    assert.equal(await page.locator('.modal').count(), 0, 'no "while you were away" window');
    assert.equal(await t.day(), 4);
    assert.equal(await t.streak(), 3);
    clean(t);
  });

  await test('a second tap on a tick while it still plays counts once', async () => {
    const seed = own(2), t = await start({ seed }), { page } = t;
    const id = await page.getAttribute('.list .task.todo', 'data-id'), xp = await t.xp();
    await page.evaluate(id => { const b = document.querySelector(`.list .task[data-id="${id}"] .check`); b.click(); setTimeout(() => b.click(), 150); }, id);
    await t.gone(`.list .task[data-id="${id}"]`);
    await t.modals();
    const s = await t.saved();
    assert.ok(s.days[3].t[id].done > 0, 'the task is still done');
    assert.equal(s.xp - xp, (await t.xp()) - xp);
    assert.ok(s.xp > xp);
    clean(t);
  });

  await test('rewards earned while typing in the journal wait until the field is left', async () => {
    const seed = own(1), t = await start({ seed }), { page } = t;
    await t.act('tab:journal');
    await page.fill('#jnote', 'Slept well, and the water was easy.');
    await page.waitForFunction(k => { const s = JSON.parse(localStorage.getItem(k)); return !!(s.days[2] && s.days[2].noted); }, KEY);
    await page.waitForTimeout(300);
    const said = () => page.evaluate(() => Array.from(document.querySelectorAll('.toast:not(.out)'), n => n.textContent).join(' | '));
    assert.doesNotMatch(await said(), /XP|ticked/, 'nothing pops up while the keyboard is up');
    assert.equal(await page.locator('.modal').count(), 0);
    await page.locator('#jnote').evaluate(n => n.blur());
    // Once the field is left they come: a window first if one was earned, and the small notes after the last window.
    const told = () => Array.from(document.querySelectorAll('.toast'), n => n.textContent).some(s => /XP|ticked/.test(s));
    await page.waitForFunction(told => !!document.querySelector('.modal') || eval(told)(), told.toString());
    await t.modals();
    await page.waitForFunction(told);
    clean(t);
  });

  await test('a restore over real progress asks first, and what was there can be brought back', async () => {
    const seed = own(3), t = await start({ seed }), { page } = t;
    const mine = await t.saved(), other = own(9), third = own(5);
    other.name = 'Ren'; third.name = 'Ada';
    const backup = async () => { await t.act('page:settings'); await t.act('page:backup'); await page.waitForSelector('.page.p-backup'); };
    const paste = async o => {
      if (!await page.locator('.page.p-backup [data-act="restore"]').count()) await t.act('fold:bkways');
      await page.locator('.page.p-backup [data-act="restore"]').click();
      await page.waitForSelector('.sheet.s-restore');
      await page.fill('#bk-text', JSON.stringify(E.backup(o, NOW)));
      await t.act('restorePaste');
      await page.waitForSelector('.sheet.s-compare');
    };
    const restoreYes = async () => { const k = page.locator('.sheet.s-compare [data-act="restoreYes"]'); await page.waitForTimeout(650); await k.click(); await k.click({ timeout: 300 }).catch(() => {}); await t.gone('.page'); await t.gone('.sheet'); await page.waitForTimeout(1300); await t.modals(); };
    await backup();
    assert.equal(await page.locator('.page [data-act="unrestore"]').count(), 0);
    await paste(other);
    const ask = await page.textContent('.sheet.s-compare');
    assert.match(ask, /MikaDay 4Level \d+/, 'what is on the phone');
    assert.match(ask, /RenDay 10Level \d+/, 'beside what is in the backup');
    assert.match(ask, /saved today/);
    assert.deepEqual(await t.wide(), []);
    await page.evaluate(() => document.querySelector('.sheet.s-compare [data-act="restoreYes"]').click());   // inside its first 600 ms the key does nothing
    await page.locator('.sheet .key[data-act="closeSheet"]').click();
    await t.gone('.sheet');
    assert.deepEqual(await t.saved(), mine, 'Cancel changes nothing');
    await paste(other);
    await restoreYes();                                                     // two quick taps: it runs once
    assert.equal(await t.day(), 10);
    assert.equal((await t.saved()).name, 'Ren');
    assert.equal(JSON.parse(await page.evaluate(k => localStorage.getItem(k + '.before-restore'), KEY)).name, 'Mika');
    // A second restore over a restore nobody has played keeps the first copy aside: the player's own journey.
    await backup();
    await paste(third);
    assert.doesNotMatch(await page.textContent('.sheet.s-compare'), /is replaced/);
    await restoreYes();
    assert.equal((await t.saved()).name, 'Ada');
    assert.equal(JSON.parse(await page.evaluate(k => localStorage.getItem(k + '.before-restore'), KEY)).name, 'Mika', 'the copy kept aside is still the journey that was the player’s own');
    await backup();
    const row = page.locator('.page [data-act="unrestore"]');
    assert.match(await row.textContent(), /Mika, Day 4/);
    await row.click();
    await yes(t);
    await page.waitForFunction(() => !document.querySelector('.page'));
    await page.waitForTimeout(1300);
    await t.modals();
    assert.equal(await t.day(), 4);
    assert.deepEqual(await t.saved(), mine, 'what was here before is back as it was');
    await backup();
    assert.match(await page.locator('.page [data-act="unrestore"]').textContent(), /Ada, Day 6/, 'and the restored one can be had again');
    await t.back();
    await erase(t);
    assert.equal(await page.evaluate(k => localStorage.getItem(k + '.before-restore'), KEY), null, 'erasing everything erases the copy too');
    clean(t);
  });

  await test('the journal of an earlier run stays readable after a restart', async () => {
    const seed = own(3), t0 = NOW - 3 * DAY;
    for (const d of [1, 2]) E.setNote(seed, 'Run one, day ' + d + '.', t0 + (d - 1) * DAY + 9 * 36e5);
    E.restart(seed, NOW - 36e5);
    const t = await start({ seed }), { page } = t;
    assert.equal(await t.day(), 1);
    await t.act('tab:journal');
    assert.equal(await page.locator('.jrun').count(), 1);
    await page.locator('.jrun .jrunb').click();
    assert.equal(await page.locator('.runs .jrow').count(), 2);
    assert.match(await page.textContent('.runs'), /Run one, day 1\./);
    assert.deepEqual(await t.wide(), []);
    clean(t);
  });

  await test('the Lab skips a day ahead, and going back puts the save back as it was', async () => {
    const seed = own(2), t = await start({ seed }), { page } = t;
    const before = await t.saved();
    await t.act('page:settings');
    await via(page, 'lab:1'); await page.locator('.page [data-act="lab:1"]').click();
    await page.waitForSelector('.sheet.s-sure');
    assert.equal((await t.saved()).settings.shift, 0, 'the first tap only asks');
    await yes(t);
    await page.waitForFunction(k => JSON.parse(localStorage.getItem(k)).settings.shift > 0, KEY);
    await t.modals();
    await t.back();
    assert.equal(await t.day(), 3, 'a day skipped with nothing done is not a step: the road waits');
    assert.equal((await t.saved()).program.settled, 3, 'the day itself has moved on: day 3 is closed');
    assert.equal(await page.locator('[data-key="labbar"]').count(), 1, 'Today says that the clock is ahead');
    assert.notDeepEqual((await t.saved()).days, before.days);
    assert.ok(await page.evaluate(k => !!localStorage.getItem(k + '.lab'), KEY), 'the real save is kept aside');
    await page.reload();                                                   // the skip survives a reload, and so does the way back
    await page.waitForSelector('html.ready');
    await t.modals();
    assert.equal(await t.day(), 3);
    assert.equal((await t.saved()).program.settled, 3);
    await page.locator('[data-key="labbar"]').click();
    await page.waitForFunction(() => !document.querySelector('[data-key="labbar"]'));
    await t.modals();
    assert.equal(await t.day(), 3);
    assert.equal(await t.streak(), 2);
    assert.deepEqual(await t.saved(), before);
    assert.equal(await page.evaluate(k => localStorage.getItem(k + '.lab'), KEY), null);
    clean(t);
  });

  await test('a backup file brings everything back after the device was erased', async () => {
    const seed = own(3), t = await start({ seed }), { page } = t;
    const before = await t.saved();
    await t.act('page:settings');
    assert.match(await page.textContent('.page.p-settings [data-act="page:backup"]'), /Never/);
    await t.act('page:backup'); await page.waitForSelector('.page.p-backup');
    assert.match(await page.textContent('.bkcard'), /No backup file yet/);
    assert.deepEqual(await t.wide(), []);
    const [down] = await Promise.all([page.waitForEvent('download'), page.locator('.page [data-act="backupSave"]').click()]);
    assert.equal(down.suggestedFilename(), 'Logged-In-Day4-18Mar2026.json');
    const file = path.join(tmp, 'backup.json');
    await down.saveAs(file);
    const kept = JSON.parse(fs.readFileSync(file, 'utf8'));
    assert.equal(kept.app, 'ascend66');
    assert.deepEqual(kept.state, before);
    // The save keeps the day a file left the app, and the page is the receipt.
    await page.waitForFunction(k => JSON.parse(localStorage.getItem(k)).settings.backupAt === '2026-03-18', KEY);
    assert.match(await page.textContent('.bkcard'), /Backup file made today/);
    await t.back();
    assert.match(await page.textContent('.page.p-settings [data-act="page:backup"]'), /Today/);
    await page.locator('.page.p-settings [data-act="page:startover"]').click();
    await page.locator('.page.p-startover [data-act="wipe"]').click();
    const red = page.locator('.sheet.s-sure [data-act="sureYes"]');
    await red.waitFor();
    assert.equal(await page.locator('.sheet [data-act="backupFirst"]').count(), 0, 'a backup was made today, so none is offered first');
    await page.waitForTimeout(650);
    await red.click();
    await page.waitForTimeout(300);
    assert.ok(await page.evaluate(k => !!localStorage.getItem(k), KEY), 'a tap on the key that must be held erases nothing');
    await hold(t);
    await page.waitForSelector('.ob-welcome');
    assert.equal(await page.evaluate(k => localStorage.getItem(k), KEY), null);
    const wrong = path.join(tmp, 'wrong.json'), big = path.join(tmp, 'big.json');
    fs.writeFileSync(wrong, '{"app":"something else","state":{}}');
    fs.writeFileSync(big, 'x'.repeat(8.5e6));
    await t.act('restore');
    await page.waitForSelector('.sheet.s-restore');
    assert.deepEqual(await t.wide(), []);
    let [chooser] = await Promise.all([page.waitForEvent('filechooser'), t.act('restoreFile')]);
    await chooser.setFiles(wrong);
    await page.waitForSelector('.sheet.s-badfile');
    assert.match(await page.textContent('.sheet.s-badfile'), /This is not a backup from this app\s*wrong\.json/, 'the file and the reason are named');
    assert.equal(await page.locator('.ob-welcome').count(), 1, 'a file that is not a backup changes nothing');
    assert.equal(await page.evaluate(k => localStorage.getItem(k), KEY), null);
    [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.locator('.sheet.s-badfile [data-act="restoreFile"]').click()]);
    await chooser.setFiles(big);
    await page.waitForFunction(() => /too big/.test((document.querySelector('.sheet.s-badfile') || {}).textContent || ''));
    [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.locator('.sheet.s-badfile [data-act="restoreFile"]').click()]);
    await chooser.setFiles(file);
    await page.waitForSelector('.sheet.s-compare');
    assert.match(await page.textContent('.sheet.s-compare'), /Nothing of yours is on this device yet/);
    assert.equal(await page.locator('.sheet.s-compare .cmp-c').count(), 1);
    await page.waitForTimeout(650);
    await page.locator('.sheet.s-compare [data-act="restoreYes"]').click();
    await page.waitForSelector('h1.day');
    await t.gone('.sheet');
    assert.equal(await t.day(), 4);
    const after = await t.saved();
    assert.equal(after.settings.backupAt, '2026-03-18', 'the restored save takes the file’s own date as its last backup');
    after.settings.backupAt = '';
    assert.deepEqual(after, before);
    clean(t);
  });

  await test('a backup copied as text is pasted back, and one taken while the Lab is ahead holds the real save', async () => {
    const seed = own(3), t = await start({ seed, before: clipboard(true) }), { page } = t;
    const before = await t.saved();
    await t.act('page:settings');
    await skipDay(t);
    assert.notDeepEqual((await t.saved()).days, before.days, 'the Lab has changed the save that is in use');
    await t.act('page:backup'); await page.waitForSelector('.page.p-backup');
    await t.act('fold:bkways');
    await page.locator('.page [data-act="backupCopy"]').click();
    await page.waitForFunction(() => !!window.copied);
    const text = await page.evaluate(() => window.copied), kept = JSON.parse(text);
    assert.deepEqual(kept.state, before, 'the backup holds the save from before the first skip');
    assert.equal(kept.day, 4);
    assert.equal(await page.locator('.sheet').count(), 0, 'copied: nothing more to show');
    assert.equal((await t.saved()).settings.backupAt, '', 'a copied text is not a backup file: no date is written');
    await t.back();
    await erase(t);
    assert.equal(await page.evaluate(k => localStorage.getItem(k + '.lab'), KEY), null);
    const box = async () => { await t.act('restore'); await page.waitForSelector('.sheet.s-restore'); assert.equal(await page.locator('#bk-text').count(), 0, 'a file first: the box comes only when it is asked for'); await t.act('restoreText'); await page.waitForSelector('#bk-text'); };
    await box();
    await t.act('restorePaste');                                           // nothing pasted yet
    await page.waitForSelector('.toast');
    assert.equal(await page.locator('.sheet.s-restore:not(.out)').count(), 1);
    await page.fill('#bk-text', '{"app":"ascend66","state":{"app":"something else"}}');
    await t.act('restorePaste');
    await page.waitForSelector('.sheet.s-badfile');
    assert.match(await page.textContent('.sheet.s-badfile'), /damaged/);
    assert.equal(await page.locator('.ob-welcome').count(), 1, 'text that is not a backup changes nothing');
    await page.locator('.sheet.s-badfile .key[data-act="closeSheet"]').click();
    await t.gone('.sheet');
    await box();
    await page.fill('#bk-text', '  ' + text + '\n');
    await t.act('restorePaste');
    await page.waitForSelector('.sheet.s-compare');
    await page.waitForTimeout(650);
    await page.locator('.sheet.s-compare [data-act="restoreYes"]').click();
    await page.waitForSelector('h1.day');
    await t.gone('.sheet');
    assert.equal(await t.day(), 4);
    assert.equal(await page.locator('[data-key="labbar"]').count(), 0, 'what comes back is in real time');
    const back = await t.saved();
    assert.equal(back.settings.backupAt, '2026-03-18', 'the text carries its own date');
    back.settings.backupAt = '';
    assert.deepEqual(back, before);
    clean(t);
  });

  await test('a new program begun while the Lab is ahead starts from the save as it really is', async () => {
    const seed = own(2), t = await start({ seed }), { page } = t;
    const before = await t.saved();
    await t.act('page:settings');
    await skipDay(t);
    assert.equal((await t.saved()).program.settled, 3, 'the Lab closed Day 3');
    await page.locator('.page [data-act="page:startover"]').click(); await page.waitForSelector('.page.p-startover');
    await page.locator('.page [data-act="newProgram"]').click();
    await answer(page);
    await t.act('obNext');
    await page.waitForSelector('.ob-pick');
    await t.act('obNext');
    await page.waitForSelector('.ob-modes');
    await t.act('obGo');
    await page.waitForSelector('.modal .mbox.start');
    await t.modals();
    const s = await t.saved();
    assert.equal(await t.day(), 1);
    assert.equal(s.settings.shift, 0);
    assert.equal(s.program.start, '2026-03-18', 'it starts today, not on the Lab\'s day');
    assert.equal(s.xp, before.xp, 'nothing the Lab did is kept');
    assert.equal(s.past.length, before.past.length + 1);
    assert.equal(s.past[s.past.length - 1].day, 3, 'the run that ended was on Day 3');
    assert.equal(await page.evaluate(k => localStorage.getItem(k + '.lab'), KEY), null);
    assert.equal(await page.locator('[data-key="labbar"]').count(), 0);
    clean(t);
  });

  await test('Hard Mode locks the program and charges for a skip', async () => {
    const seed = own(1, { hard: true }), t = await start({ seed }), { page } = t, first = E.tasksOn(seed, 2)[0];
    assert.equal(await page.locator('.chip.hard').count(), 1);
    await page.locator('.segs [data-act="sheet:add"]').click();
    assert.equal(await page.textContent('.sheet .sh-h'), 'Locked');
    await page.keyboard.press('Escape');
    await t.gone('.sheet');
    const xp = await t.xp();
    await t.card(first.id).locator('.task-in').click({ position: { x: 60, y: 30 } });
    await page.locator(`.sheet [data-act="skip:${first.id}"]`).click();
    await page.waitForSelector('.toast.bad');
    await t.gone('.sheet');
    assert.equal(await t.xp(), xp - 10);
    await t.act('page:settings');
    assert.equal(await page.locator('.page .hardrow').count(), 1);
    await t.act('page:tasks'); await page.waitForSelector('.page.p-tasks');
    assert.equal(await page.locator('.page.p-tasks .rowbtn.locked').count(), (await t.saved()).program.tasks.filter(x => !x.end).length, 'every task is listed');
    assert.equal(await page.locator('.page [data-act^="sheet:edit"], .page [data-act="sheet:add"]').count(), 0, 'and none can be edited or added');
    assert.deepEqual(await t.wide(), []);
    clean(t);
  });

  // The flame of the streak sheet starts small and grows, and each milestone lights more of it. Its number stays in the round
  // body of the flame, which sits at 65% of the flame's box, at every size.
  await test('Settings is grouped rows with a page for each kind of thing: switches answer, the name is typed on the profile, and a page that leaves puts the keyboard away', async () => {
    const t = await start({ seed: own(3) }), { page } = t;
    await t.act('page:settings'); await page.waitForSelector('.page.p-settings');
    assert.deepEqual(await page.locator('.page.p-settings .grp-h').allTextContents(), ['Program', 'Sound and feel', 'Your data', 'App', 'About']);
    // A switch is a button that says its state, and flips on one tap.
    const sound = page.locator('.page.p-settings [data-act="set:sound"]');
    assert.equal(await sound.getAttribute('aria-pressed'), 'true');
    await sound.click();
    await page.waitForSelector('.page.p-settings [data-act="set:sound"][aria-pressed="false"]');
    assert.equal((await t.saved()).settings.sound, false);
    await sound.click();
    await page.waitForSelector('.page.p-settings [data-act="set:sound"][aria-pressed="true"]');
    // Every row is at least 44 px tall, and nothing dangerous acts on its first tap.
    assert.deepEqual(await page.locator('.page.p-settings .grp > .rowbtn').evaluateAll(l => l.filter(e => e.getBoundingClientRect().height < 44).map(e => e.dataset.key)), [], 'no row is too small to tap');
    const before = await t.saved();
    // Starting over is a page of its own, the mildest way first, and each way asks on the confirm sheet. Every way out of that sheet is a no.
    await page.locator('.page.p-settings [data-act="page:startover"]').click(); await page.waitForSelector('.page.p-startover');
    assert.deepEqual(await page.locator('.page.p-startover .socard b').allTextContents(), ['Retake the questions', 'Restart from Day 1', 'Erase everything']);
    await page.locator('.page.p-startover [data-act="restartRun"]').click();
    await page.waitForSelector('.sheet.s-sure');
    await page.evaluate(() => document.querySelector('.sheet.s-sure [data-act="sureYes"]').click());   // inside its first 600 ms the key does nothing
    assert.deepEqual((await t.saved()).program, before.program);
    await page.keyboard.press('Escape'); await t.gone('.sheet');
    assert.deepEqual((await t.saved()).program, before.program, 'Escape is a no');
    assert.equal(await page.locator('.sure').count(), 0, 'no row renames itself any more');
    await t.back();
    // The profile: the card shows the name as it is typed, and Done on the keyboard leaves the field.
    await page.locator('.page.p-settings .pcard').click(); await page.waitForSelector('.page.p-profile');
    const name = page.locator('.page.p-profile .namein');
    await name.fill('Juno');
    assert.equal(await page.textContent('.page.p-profile .pcard .who b'), 'Juno');
    assert.equal((await t.saved()).name, 'Juno');
    await name.press('Enter');
    assert.equal(await page.evaluate(() => document.activeElement.tagName), 'BODY', 'Done puts the keyboard away');
    await name.focus();
    assert.ok(await page.evaluate(() => document.documentElement.classList.contains('typing')), 'the tab bar steps aside while the name is typed');
    await t.back();
    await page.waitForFunction(() => !document.documentElement.classList.contains('typing') && document.activeElement.tagName === 'BODY');   // the field went with its page
    assert.equal(await page.textContent('.page.p-settings .pcard .who b'), 'Juno');
    // The web page carries no recorded voices: the device's own voice is the one on offer.
    await t.act('page:voice'); await page.waitForSelector('.page.p-voice');
    assert.deepEqual(await page.locator('.page.p-voice .vrow b').allTextContents(), ['Phone’s own voice']);
    await t.act('set:voice');
    await page.waitForSelector('.page.p-voice .dimmed');
    assert.equal((await t.saved()).settings.voice, false);
    await t.back();
    assert.equal((await page.textContent('.page.p-settings [data-act="page:voice"] .end')).trim(), 'Off');
    assert.deepEqual(await t.wide(), []);
    clean(t);
  });

  // The player's hero: twelve to pick from on the profile, one tap picks, and the card on Today is painted with that hero.
  await test('the hero is picked on the profile and painted into the card on Today', async () => {
    const t = await start({ seed: own(3) }), { page } = t;
    assert.equal((await t.saved()).settings.face, 1, 'the first hero is the one a player starts with');
    await t.act('page:settings'); await page.waitForSelector('.page.p-settings');
    await page.locator('.page.p-settings .pcard').click(); await page.waitForSelector('.page.p-profile');
    await t.act('page:face'); await page.waitForSelector('.page.p-face');
    assert.equal(await page.locator('.page.p-face .facet').count(), 12);
    assert.deepEqual(await page.locator('.page.p-face .facet[aria-checked="true"]').evaluateAll(l => l.map(e => e.dataset.key)), ['face-1']);
    await page.locator('.page.p-face [data-act="facePick:4"]').click();
    await page.waitForSelector('.page.p-face .facet.picked[data-key="face-4"]');
    assert.equal(await page.locator('.page.p-face .facet.picked').count(), 1, 'one hero is lit at a time');
    assert.equal((await t.saved()).settings.face, 4);
    assert.match(await page.getAttribute('.page.p-face .face-art', 'style'), /lv-[a-z]+-h4\.webp/, 'the large painting shows the pick');
    assert.ok(await page.evaluate(() => Array.from(document.querySelectorAll('.page.p-face .face-img')).every(e => /assets\/lv-bar(-h\d+)?\.webp/.test(e.style.backgroundImage))), 'every face comes from one scene');
    assert.deepEqual(await t.wide(), []);
    await t.back();
    assert.match(await page.getAttribute('.page.p-profile [data-act="page:face"] .face-dot', 'style'), /lv-bar-h4\.webp/, 'the row shows the pick');
    await t.back(); await t.back(); await t.gone('.page');
    assert.match(await page.getAttribute('.hc-front .hc-art', 'style'), /lv-[a-z]+-h4\.webp/, 'the card on Today is painted with the pick');
    clean(t);
  });

  await test('the streak flame grows with the streak and keeps its number in the round body of the flame', async () => {
    const seen = [];
    for (const [ago, tier, embers] of [[1, 't0', 0], [7, 't1', 0], [14, 't2', 4], [E.LEN / 2, 't3', 7]]) {
      const t = await start({ seed: own(ago) }), { page } = t;
      assert.equal(await t.streak(), ago);
      await t.act('sheet:streak');
      await page.waitForSelector('.sheet .flame-big b');
      await page.waitForTimeout(500);
      const f = await page.evaluate(() => {
        const box = document.querySelector('.flame-big'), b = box.querySelector('b');
        box.style.animation = 'none';                                      // measured standing still, not mid-flicker
        const r = box.getBoundingClientRect(), n = b.getBoundingClientRect();
        return { cls: box.className, embers: box.querySelectorAll('.embers i').length, size: r.height, dy: (n.top + n.bottom) / 2 - (r.top + r.height * .665), dx: (n.left + n.right) / 2 - (r.left + r.width / 2), w: n.width, text: b.textContent };
      });
      assert.ok(f.cls.includes(tier), ago + ' days: ' + f.cls);
      assert.equal(f.embers, embers, ago + ' days: embers');
      assert.equal(f.text, String(ago));
      assert.ok(Math.abs(f.dy) < 2.5 && Math.abs(f.dx) < 1.5, ago + ' days: the number is off the middle of the flame by ' + JSON.stringify([f.dx, f.dy]));
      assert.ok(f.w < f.size * .5, ago + ' days: the number is wider than the body of the flame');
      seen.push(f.size);
      clean(t);
    }
    assert.ok(seen[0] <= 50 && seen.every((s, i) => !i || s > seen[i - 1]), 'the flame grows: ' + seen);
  });

  // The top of Today: the player card (the painting of their level, rating, class, name, the way to the next level and three
  // boxes) that turns over to Insight, and under it the day: what is next and a bar for each task.
  await test('the player card shows the player, turns over to Insight and back, and the day under it moves on with a tick', async () => {
    const seed = own(13, {}, null, i => i === 9 || i === 10), t = await start({ seed }), { page } = t;
    assert.equal(await t.day(), 12, 'on a road the page counts steps: day 14 is step 12');
    assert.equal(await page.locator('.hd .dial, .hd .sun, .board .pn, .episode, .stones').count(), 0, 'nothing of the dial, the storyboard or the episode is left');
    const n = await page.locator('.list .task').count();
    assert.equal(await page.locator('.hday .hd-seg i').count(), n, 'one bar for each task of the day');
    assert.match(await page.textContent('.hcard h1.day'), /Step\s*12\s*Chapter 2 of 10/);
    assert.equal((await page.textContent('.hc-nm')).trim(), 'Mika', 'the card carries the player’s name');
    assert.match(await page.textContent('.hc-cls'), /\w+\s*Lv \d+/, 'with class and level above it');
    assert.match(await page.textContent('.hc-xpt'), /^[\d,]+ XP to level \d+$/);
    assert.match(await page.getAttribute('.hc-front .hc-art', 'style'), /lv-/, 'the painting is the one of their level');
    assert.match(await page.textContent('.hday .hd-n'), new RegExp('^0/' + n));
    const first = await page.getAttribute('.list .task', 'data-id'), title = (await page.textContent('.list .task h3')).trim();
    const esc = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    assert.match(await page.textContent('.hday .hd-l'), new RegExp('Next\\s*' + esc(title), 'i'), 'what is next is the first task still to do');
    assert.equal(await page.locator('.hd-seg i.nx').count(), 1, 'its bar glows');
    // Everything inside the card, nothing cut off (measured once it has come in).
    await page.waitForFunction(() => document.querySelector('.hcard').getAnimations({ subtree: true }).every(a => a.playState !== 'running' || a.effect.getTiming().iterations === Infinity));
    assert.deepEqual(await page.evaluate(() => { const c = document.querySelector('.hc-front').getBoundingClientRect(); return Array.from(document.querySelectorAll('.hc-front .hc-top, .hc-front .hc-id, .hc-front .hc-boxes'), e => { const r = e.getBoundingClientRect(); return r.left >= c.left - .5 && r.right <= c.right + .5 && r.top >= c.top - .5 && r.bottom <= c.bottom + .5 ? '' : e.className + ' leaves the card'; }).filter(Boolean); }), []);
    // Turned over: Insight is the face that can be reached, the front cannot; a tap anywhere on the back turns it back.
    assert.equal(await page.locator('.hc-back[inert]').count(), 1, 'the back is out of reach until the card is turned');
    await page.locator('.hc-chip').first().click();
    await page.waitForSelector('.hcard.turned .hc-front[inert]');
    assert.equal(await page.locator('.hc-back[inert]').count(), 0);
    assert.equal(await page.locator('.hc-back .hc-st').count(), 5, 'the five stats');
    assert.match(await page.textContent('.hc-back .hc-big'), /\d+%\s*of your tasks kept/);
    await page.waitForTimeout(650);
    await page.locator('.hc-back .hc-open').click(); await page.waitForSelector('.page.p-insight'); await t.back();
    assert.equal(await page.locator('.hcard.turned').count(), 1, 'coming back from Insight the card is still turned');
    await page.locator('.hc-back .hc-lines, .hc-back .hc-big').first().click();
    await page.waitForFunction(() => !document.querySelector('.hcard.turned'));
    // A tap on what is next opens its task. The sheet is closed by its own handle.
    await page.locator('.hday').click(); await page.waitForSelector('.sheet.s-task'); await page.locator('.sheet:not(.out) .grab').click(); await t.gone('.sheet');
    // A tick turns a turned card back first, then the next task moves up and the done one's bar is lit.
    await page.waitForTimeout(650);
    await page.locator('.hc-chip').first().click(); await page.waitForSelector('.hcard.turned');
    await t.tick(first);
    await page.waitForFunction(() => !document.querySelector('.hcard.turned') && document.querySelectorAll('.hd-seg i.on').length === 1);
    assert.match(await page.textContent('.hday .hd-n'), new RegExp('^1/' + n));
    assert.doesNotMatch(await page.textContent('.hday .hd-l'), new RegExp(esc(title)), 'the next task is another one');
    // Another day: how it went; "Today" comes back.
    await t.act('day:-1');
    await page.waitForFunction(() => document.querySelector('h1.day b').dataset.roll === '11');
    assert.equal(await page.locator('.hday.off').count(), 1);
    assert.match(await page.textContent('.hday'), /\d+ of \d+\s*kept/);
    await t.act('day:0');
    await page.waitForFunction(() => document.querySelector('h1.day b').dataset.roll === '12');
    // The boxes and the rating open their places: the streak sheet, the rating, the achievements.
    await page.locator('.hc-box.fire').click(); await page.waitForSelector('.sheet.s-streak'); await page.locator('.sheet:not(.out) .grab').click(); await t.gone('.sheet');
    await page.locator('.hc-rate').click(); await page.waitForSelector('.page.p-rating'); await t.back();
    await page.locator('#xpchip').click(); await page.waitForSelector('.page.p-rating'); await t.back();
    await page.locator('.hc-boxes .hc-box').nth(2).click(); await page.waitForSelector('.page.p-ach'); await t.back();
    assert.equal(await page.locator('.hcard.turned').count(), 0, 'no tap on a box turned the card');
    assert.deepEqual(await t.wide(), []);
    clean(t);
  });

  // ----- the road -----
  // A kept day is a step. Chapter 1's boss fell on day 7, day 8 was a step, days 9 and 10 were missed and the road
  // waited, and 11 to 13 were steps: today, day 14, is step 12, the fifth place of chapter 2.
  await test('the road: Today shows the chapter as seven places, the Road tab its map toward the boss, and the chapter’s page the goals that rise when it falls', async () => {
    const seed = own(13, {}, null, i => i === 9 || i === 10); seed.seen.walk = 1;      // the first visit's notes were seen
    const t = await start({ seed }), { page } = t;
    const w = E.place(E.load(await t.saved()), 14, 14);
    assert.deepEqual([w.road, w.chapter, w.at, w.step, w.left], [true, 2, 5, 12, 2]);
    assert.match(await page.textContent('.hcard h1.day'), /Step\s*12\s*Chapter 2 of 10/);
    assert.equal(await page.textContent('.tile.rd .rd-top b'), '2 steps to The Hollow Crowd');
    assert.deepEqual([await page.locator('.rline .sn.done').count(), await page.locator('.rline .sn.now').count(), await page.locator('.rline .sn.boss').count()], [4, 1, 1]);
    const lit = await page.evaluate(() => getComputedStyle(document.querySelector('.rline')).getPropertyValue('--lit').trim());
    assert.ok(Math.abs(Number(lit) - 4 / 6) < .001, 'the line is lit up to today: ' + lit);
    // Nothing is done today, so the strip asks for today's place, and a tap on it opens the Road tab.
    const S = E.load(await t.saved()), pick = E.way(S, 14);
    assert.deepEqual([pick.when, pick.at, pick.chosen], ['today', 5, null]);
    assert.equal(await page.textContent('.tile.rd .rd-top em.ask'), 'Pick today’s place');
    await page.locator('.tile.rd .rline').click(); await page.waitForSelector('.tabview.t-road');
    assert.equal(await page.getAttribute('[data-key="nv-road"]', 'aria-selected'), 'true');
    assert.match(await page.textContent('.rhead'), /Boss 2 of 10\s*The Hollow Crowd\s*\d+% of 70% done\s*4\s*\/7\s*steps\s*Key/);
    // The map: four places walked, the player on the fourth, and the two places today can be glowing above.
    assert.deepEqual([await page.locator('.rmap .mn.done').count(), await page.locator('.rmap .mn.now').count(), await page.locator('.rmap .mn.now .you').count()], [3, 1, 1]);
    const glow = await page.locator('.rmap .mn.open').evaluateAll(n => n.map(x => x.getAttribute('aria-label')));
    assert.deepEqual(glow.sort(), pick.nodes.map(n => D.PLACES[n.kind].name).sort(), 'the places that glow are the ones the road offers');
    assert.match(await page.textContent('.rnext'), new RegExp('Choose today’s place[\\s\\S]*you go to the ' + D.PLACES[pick.nodes[0].kind].name));
    // A boss's painting keeps its own ink and embers on the strip and on the map: the theme's tint is not laid over it.
    const tint = await page.evaluate(() => [...document.querySelectorAll('.tile.rd .sn.boss .pic, .rmap .msky .pic')].map(p => getComputedStyle(p, '::after').content));
    assert.ok(tint.length >= 1 && tint.every(c => c === 'none'), 'the boss on the strip and over the map is not tinted: ' + tint);
    assert.equal(await page.locator('.rmap .mboss, .rmap .bplate').count(), 0, 'nothing lies on the painting: its name is the header (A-115)');
    // The chapter's page, from the boss's name: today's place, what the boss asks, and the goals that rise when it falls.
    await page.locator('.rhead .rtitle').click(); await page.waitForSelector('.page.p-road');
    assert.match(await page.textContent('.page [data-key="rd-here"]'), new RegExp('step 5 of 7\\s*A ' + D.PLACES[E.spot(S, 14)].name));
    assert.match(await page.textContent('.page [data-key="rd-boss"]'), /Boss 2 of 10\s*Do 70% of this chapter’s work/);
    assert.ok(await page.locator('.page [data-key="rd-ups"] .uprow').count() >= 3, 'the goals that rise are listed');
    assert.deepEqual([await page.locator('.page .chs .ch.won').count(), await page.locator('.page .chs .ch.cur').count()], [1, 1]);
    assert.deepEqual(await t.wide(), []);
    await t.back();
    clean(t);
  });

  // The road draws its steps as `.sn` circles, and `.sn` is also the name of a stat on the rating's rows. The road's rules
  // are kept to its strip, so with a road on Today every stat name on the rating is whole and plain text (owner, 4 Dec 2026:
  // "the stats page has the stat names broken").
  await test('the rating shows every stat name whole beside a road on Today', async () => {
    const t = await start({ seed: own(13, {}, null, i => i === 9 || i === 10) }), { page } = t;
    assert.ok(await page.locator('.tile.rd .rline .sn').count() >= 7, 'the road is on Today');
    await t.act('page:rating'); await page.waitForSelector('.page.p-rating .stats');
    const rows = await page.evaluate(() => [...document.querySelectorAll('.page.p-rating .stats .sn')].map(n => ({ name: n.textContent, cut: n.scrollWidth > n.clientWidth + 1, round: getComputedStyle(n).borderRadius, w: Math.round(n.getBoundingClientRect().width) })));
    assert.equal(rows.length, 5);
    for (const r of rows) assert.ok(!r.cut && r.round === '0px' && r.w > 60, 'the stat name is whole: ' + JSON.stringify(r));
    clean(t);
  });

  // Thin days, two tasks each: the road reaches the boss on day 7, and it stands through two tries.
  await test('a boss that is not beaten stands: Today counts the tries, and its page says how much less it asks', async () => {
    const S = E.fresh(4242), t0 = NOW - 8 * DAY;
    S.name = 'Mika'; E.begin(S, QUIZ, HABITS, {}, t0);
    for (let i = 1; i <= 8; i++) { const at = t0 + (i - 1) * DAY; E.settle(S, at); E.tasksOn(S, E.today(S, at)).slice(0, 2).forEach((x, k) => E.complete(S, x.id, at + (k + 1) * 36e5)); }
    S.seen.walk = 1;
    const t = await start({ seed: S }), { page } = t;
    const w = E.place(E.load(await t.saved()), 9, 9);
    assert.deepEqual([w.chapter, w.atBoss, w.tries], [1, true, 2]);
    assert.equal(await page.textContent('.tile.rd .rd-top b'), 'Try 3 against The Comfort King');
    assert.equal(await page.locator('.tile.rd.atboss').count(), 1);
    await page.locator('.tile.rd').click(); await page.waitForSelector('.tabview.t-road');
    assert.match(await page.textContent('.rnext'), /Today · try 3\s*The boss\s*Keep the day/, 'the quest line does not say the name the header says (DES-1)');
    assert.equal((await page.textContent('.rhead .rtitle')).trim(), 'The Comfort King', 'the heading is the name alone');
    assert.doesNotMatch(await page.textContent('.rhead'), /try/, 'the try is said once, by the quest line');
    assert.equal((await page.textContent('.rmap .mn.foot.bend.here')).trim(), 'You', 'the player stands on the finish at the boss’s feet');
    await page.locator('.rhead .rtitle').click(); await page.waitForSelector('.page.p-road');
    assert.match(await page.textContent('.page [data-key="rd-here"]'), /The boss’s place/);
    assert.match(await page.textContent('.page [data-key="rd-boss"] .term.tired'), /It has stood 2 tries[\s\S]*−6/);
    assert.match(await page.textContent('.page [data-key="rd-boss"]'), /Do 64% of this chapter’s work/);
    assert.deepEqual(await t.wide(), []);
    clean(t);
  });

  // Six full days: the boss stands on day 7, and the last tick fells it. It falls between the bars in front of its own
  // painting; then the Road tab dims that painting and opens the gate of the next chapter, and a light crosses the gate.
  await test('a boss falls in front of its own painting, and the Road then shows it fallen, with no box over it', async () => {
    const seed = own(6); seed.seen.walk = 1;
    const t = await start({ seed }), { page } = t;
    const w = E.place(E.load(await t.saved()), 7, 7);
    assert.deepEqual([w.chapter, w.atBoss], [1, true]);
    await t.act('tab:road'); await page.waitForSelector('.tabview.t-road');
    assert.equal(await page.locator('.rmap.fell, .rmap .vgate, .rmap .mveil').count(), 0, 'no box of the next chapter over the boss (A-102)');
    await t.act('tab:home'); await page.waitForSelector('.tabview.t-home');
    const ids = await page.locator('.list .task').evaluateAll(n => n.map(x => x.dataset.id));
    // The windows of each tick are closed one after another; the boss's is looked at before it closes.
    let scene = null;
    const windows = async () => {
      for (let quiet = 0, i = 0; quiet < 4 && i < 60; i++) {
        if (await page.locator('.modal:not(.out) .mbox').count()) {
          quiet = 0;
          if (!scene && await page.locator('.modal:not(.out) .killbox').count()) scene = await page.evaluate(() => ({ pic: (document.querySelector('.cine-scene .pic') || { style: {} }).style.backgroundImage, bars: document.querySelectorAll('.cine .cine-bar').length, pill: document.querySelector('.modal .killbox .pill').textContent }));
          await page.locator('.modal:not(.out) [data-act="closeModal"]').last().click();
          await page.waitForFunction(() => !document.querySelector('.modal.out'));
        } else if (await page.locator('.modal').count()) await page.waitForTimeout(60);
        else { quiet++; await page.waitForTimeout(160); }
      }
    };
    for (const id of ids) { await t.card(id).locator('.check').click(); await t.gone(`.list .task[data-id="${id}"]`); await windows(); }
    assert.ok(scene && /Boss defeated/.test(scene.pill) && /boss-king\.webp/.test(scene.pic) && scene.bars === 2, 'the boss falls between the bars over its own painting: ' + JSON.stringify(scene));
    await t.act('tab:road'); await page.waitForSelector('.rmap.fell');
    // Seen for the first time, the painting starts as it was and dims.
    const from = await page.evaluate(() => document.querySelector('.rmap.fell .msky .pic').getAnimations().map(a => { const k = a.effect.getKeyframes()[0]; return k.offset + ':' + k.opacity; }).join());
    assert.equal(from, '0:1', 'the painting dims from full: ' + from);
    assert.equal(await page.locator('.rmap .vgate').count(), 0, 'and no gate box stands over it');
    assert.match(await page.textContent('.rnext'), /Boss defeated[\s\S]*Chapter 2 begins tomorrow/);
    const plate = await page.evaluate(() => { const r = document.querySelector('.rmap .mn.foot.bend.won').getBoundingClientRect(), n = document.querySelector('.rnext').getBoundingClientRect(); return { top: r.top, bottom: r.bottom, next: n.top }; });
    assert.ok(plate.top > 0 && plate.bottom < plate.next, 'the Road opens on the fallen boss’s finish, clear of the card under the map: ' + JSON.stringify(plate));
    await page.waitForFunction(() => !document.querySelector('.rmap.fell .msky .pic').getAnimations().length);
    assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.rmap.fell .msky .pic')).opacity), '0.5', 'then the painting stays dim');
    assert.deepEqual(await page.evaluate(() => [document.querySelectorAll('.rmap.fell .mlight, .rmap.fell .msky .embers').length, getComputedStyle(document.querySelector('.rmap.fell .mart')).animationName]), [0, 'none'], 'and its light, its embers and its push are gone');
    assert.deepEqual(await t.wide(), []);
    clean(t);
  });

  // A-86, redrawn for the black page (A-127): the boss's painting keeps its own colours and draws slowly nearer; the page
  // lays no filter, dot screen, light, embers or mist over it. Under Reduce Motion it holds still. At the top of the map
  // the card under it steps aside rather than lie over the finish at the boss's feet (DES-83).
  await test('the boss’s painting on the Road keeps its own colours, draws nearer and holds still under Reduce Motion, and the card under the map never lies over the end of the road', async () => {
    // On the closed iPhone Duo, the shortest screen, where the finish at the top of the map comes down to the card's place
    // (on a taller phone the painting now starts under the header, DES-97, and the finish stays above the card).
    const seed = own(1); seed.seen.walk = 1;
    const t = await start({ seed, width: DUO.closed[0], height: DUO.closed[1], insets: DUO.closed[2] }), { page } = t;
    await t.act('tab:road'); await page.waitForSelector('.tabview.t-road .rmap .mart');
    const sky = () => page.evaluate(() => ({ moves: document.getAnimations().filter(a => a.effect.target.closest && a.effect.target.closest('.msky')).map(a => a.animationName).sort(), print: getComputedStyle(document.querySelector('.rmap .msky .mart')).filter, dots: getComputedStyle(document.querySelector('.rmap .msky .mart'), '::after').backgroundImage.includes('radial-gradient'), glow: document.querySelectorAll('.rmap .msky .mlight, .rmap .msky .embers, .rmap .msky .mmist').length }));
    const live = await sky();
    assert.deepEqual(live.moves, ['rnear'], 'the painting draws nearer and nothing else moves in the sky: ' + live.moves);
    assert.ok(live.print === 'none' && !live.dots, 'a boss still standing keeps its own colours, with no filter and no dot screen over it (A-127): ' + live.print);
    assert.equal(live.glow, 0, 'and the page lays no light, embers or mist over it');
    // The card under the map and the finish at the boss's feet, at the top of the map and at the player's place.
    const clear = () => page.evaluate(() => { const n = document.querySelector('.rnext'), p = document.querySelector('.rmap .mn.foot.bend').getBoundingClientRect(), r = n.getBoundingClientRect(), dy = parseFloat(String(getComputedStyle(n).translate).split(' ')[1]) || 0;
      return { shy: n.classList.contains('shy'), hidden: n.getAttribute('aria-hidden'), over: p.bottom > r.top - dy - 10 && p.top < r.bottom - dy }; });
    await page.evaluate(() => { document.getElementById('view').scrollTop = 0; });
    await page.waitForFunction(() => document.querySelector('.rnext').classList.contains('shy'));
    assert.deepEqual(await clear(), { shy: true, hidden: 'true', over: true }, 'at the top the finish would lie under the card, so the card steps aside');
    await page.evaluate(() => { const v = document.getElementById('view'); v.scrollTop = v.scrollHeight; });
    await page.waitForFunction(() => !document.querySelector('.rnext').classList.contains('shy'));
    assert.deepEqual(await clear(), { shy: false, hidden: null, over: false }, 'and comes back at the player’s place');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const still = await sky();
    assert.deepEqual([still.moves, still.print], [[], 'none'], 'under Reduce Motion nothing moves and the painting keeps its colours: ' + JSON.stringify(still));
    assert.deepEqual(await t.wide(), []);
    clean(t);
  });

  // Day 2 of a road with nothing done yet: the map offers a Shadow or a Cache. A tap on a glowing place picks it at once and
  // says what it is; the pick changes Today and holds from the first task; the Cache opens a card the collection does not
  // have at half the board; a kept day opens tomorrow's pick on the map.
  await test('the road offers two places before every step: a tap on the map picks one, the pick changes Today and holds from the first task, and a Cache gives a new card', async () => {
    const t = await start({ seed: own(1) }), { page } = t;
    assert.equal(await page.textContent('.tile.rd .rd-top em.ask'), 'Pick today’s place');
    assert.equal(await page.locator('.tile.foe.place').count(), 0, 'until one is picked, the Shadow is the day');
    await t.act('road'); await page.waitForSelector('.tabview.t-road');
    // The first visit shows the way in three notes; the last one marks it seen.
    // (A tap while the tab is still coming in can be lost; the note then stays, and a second tap moves it on.)
    const moved = n => page.waitForFunction(n => !((document.querySelector('.rcoach') || {}).textContent || '').includes(n), n, { timeout: 1500 }).then(() => true, () => false);
    for (const n of ['The boss waits at the top', 'This is you', 'Pick where to go']) {
      assert.match(await page.textContent('.rcoach'), new RegExp(n));
      await page.locator('.rcoach [data-act="walk"]').click();
      if (!await moved(n)) await page.locator('.rcoach [data-act="walk"]').click();
    }
    await t.gone('.rcoach');
    assert.equal((await t.saved()).seen.walk, 1);
    assert.deepEqual(await page.locator('.rmap .mn.open').evaluateAll(n => n.map(x => x.getAttribute('aria-label'))), ['Shadow', 'Cache']);
    assert.match(await page.textContent('.rnext'), /Choose today’s place[\s\S]*you go to the Shadow/);
    await page.evaluate(() => { window.rings = 0; new MutationObserver(r => r.forEach(x => x.addedNodes.forEach(n => { if (n.classList && n.classList.contains('mring')) window.rings++; }))).observe(document.getElementById('app'), { childList: true, subtree: true }); });
    await tapPlace(page, '.rmap .mn.open.k-cache'); await page.waitForSelector('.rmap .mn.chosen.k-cache');
    assert.match(await page.textContent('.mcall'), /Today’s place\s*Cache\s*AsksHalf the board/);
    assert.equal(await page.locator('.mcall [data-act="tab:home"]').count(), 1, 'the way to Today comes along on the card of today’s place');
    // The card under the map steps aside while a place's card is open, so the two never lie over each other.
    assert.deepEqual(await page.evaluate(() => { const n = document.querySelector('.rnext'); return [n.classList.contains('away'), n.getAttribute('aria-hidden')]; }), [true, 'true']);
    assert.equal(await page.evaluate(() => window.rings), 1, 'a ring of light spreads once from the place picked');
    await t.gone('.rmap .mring');
    assert.match(await page.textContent('.rnext'), /Today · step 2 of 7\s*Cache/);
    assert.equal((await t.saved()).program.way[1], 'cache');
    // A tap on the map away from a place closes what was said about it.
    await page.locator('.rmap').click({ position: { x: 20, y: 900 } }); await t.gone('.mcall');
    assert.equal(await page.locator('.rnext.away').count(), 0, 'and it comes back when the place card goes');
    await page.locator('.rnext [data-act="tab:home"]').click(); await page.waitForSelector('.tabview.t-home');
    assert.equal(await page.textContent('.tile.foe.place b'), 'Cache');
    assert.equal(await page.locator('.rline .sn.now.k-cache').count(), 1);
    const ids = await page.locator('.list .task').evaluateAll(n => n.map(x => x.dataset.id));
    await t.tick(ids[0]); await t.gone('.tile.rd.asks');
    const seen = [];
    for (let i = 1; i < ids.length && !seen.includes('cardbox'); i++) seen.push(...await t.tick(ids[i]));
    assert.ok(seen.includes('cardbox'), 'the Cache opened its window: ' + seen);
    const save = await t.saved();
    assert.equal(save.program.got[1], 2, 'it paid on day 2');
    assert.equal(Object.keys(save.deck).length, 1, 'one card, new to the collection');
    assert.ok(await page.locator('.list .task').count() > 0, 'before the whole board was done');
    assert.match(await page.textContent('.tile.foe.place'), /Found/);
    // The day is kept: tomorrow's pick is open on the map, and it can still change.
    assert.equal(await page.textContent('.tile.rd .rd-top em.ask'), 'Pick tomorrow’s');
    await t.act('road'); await page.waitForSelector('.tabview.t-road');
    assert.equal(await page.locator('.rnext').count(), 0, 'once today is kept the bar under the map is gone (A-96): the glowing places ask');
    assert.deepEqual(await page.locator('.rmap .mn.open').evaluateAll(n => n.map(x => x.getAttribute('aria-label'))), ['Shadow', 'Crossroads']);
    await tapPlace(page, '.rmap .mn.open.k-cross'); await page.waitForSelector('.rmap .mn.chosen.k-cross');
    assert.equal(await page.locator('.rnext').count(), 0, 'and no bar comes back to say tomorrow’s place');
    assert.match(await page.textContent('.mcall'), /Tomorrow’s place[\s\S]*until tomorrow’s first task/);
    assert.equal(await page.locator('.mcall [data-act="tab:home"]').count(), 0, 'tomorrow’s place has nothing to do today');
    // A place that does not glow only says what it is.
    await tapPlace(page, '.rmap .mn.ahead'); await page.waitForSelector('.mcall');
    assert.match(await page.textContent('.mcall'), /Further on/);
    assert.equal((await t.saved()).program.way[2], 'cross', 'and the pick stands');
    await t.act('tab:home'); await page.waitForSelector('.tabview.t-home');
    assert.equal(await page.locator('.rline .sn.next.k-cross').count(), 1, 'the strip shows where tomorrow goes');
    assert.deepEqual(await t.wide(), []);
    clean(t);
  });

  // Day 3, after a Cache on day 2, is a Crossroads: one habit a rung higher than today's goal. Met from the chapter's page,
  // it pays and takes five points off the boss of the chapter.
  await test('a Crossroads dares one habit a rung higher: the habit says so, and the dare met takes five points off the boss', async () => {
    const seed = own(2, {}, null, null, { 2: 'cache' }); seed.seen.walk = 1;
    const t = await start({ seed }), { page } = t;
    await t.act('road'); await page.waitForSelector('.tabview.t-road');
    assert.deepEqual(await page.locator('.rmap .mn.open').evaluateAll(n => n.map(x => x.getAttribute('aria-label'))), ['Shadow', 'Crossroads']);
    await tapPlace(page, '.rmap .mn.open.k-cross'); await page.waitForSelector('.rmap .mn.chosen.k-cross');
    // The card under the map has stepped aside for the place's card, so Today is reached from the tab bar.
    await page.locator('#nav [data-act="tab:home"]').click(); await page.waitForSelector('.tile.foe.place.k-cross');
    const S = E.load(await t.saved()), d = E.dareOf(S, 3), x = E.task(S, d.id);
    assert.ok(d.to > d.from, 'a rung higher');
    assert.equal(await page.locator(`.list .task[data-id="${d.id}"] .qd`).count(), 1, 'the habit carries the dare');
    await page.locator('.tile.foe.place').click(); await page.waitForSelector('.page.p-road');
    assert.match(await page.textContent('.page [data-key="rd-here"]'), /A Crossroads/);
    assert.match(await page.textContent('.page [data-key="rd-here"] .term.dare'), new RegExp('Today’s goal is ' + E.title(x, 3)));
    await page.locator('.page [data-act="dare"]').click();
    await page.waitForSelector('.page [data-key="rd-here"] .term.dare.ok');
    const save = await t.saved();
    assert.equal(save.program.got[2], 3, 'it paid on day 3');
    assert.equal(save.days[3].t[d.id].v, d.to);
    assert.match(await page.textContent('.page [data-key="rd-boss"]'), /Do 65% of this chapter’s work[\s\S]*Your dares took 5 points off/);
    assert.deepEqual(await t.wide(), []);
    clean(t);
  });

  // The Key, a road without Character Mode, and Insight, which left the Road for the player card on Today (A-117; the owner,
  // 5 Dec 2026: "the insights on the road tab, is it necessary?"), as The Read (his pick K-62).
  await test('the Road tab has a Key of every place and no Insight, Insight reads as rows from the Today card, and without Character Mode the road is a plain line of steps', async () => {
    const seed = own(13, {}, null, i => i === 9 || i === 10); seed.seen.walk = 1;
    let t = await start({ seed }), { page } = t;
    await t.act('tab:road'); await page.waitForSelector('.tabview.t-road');
    await t.act('sheet:roadKey'); await page.waitForSelector('.sheet .keyl');
    const order = ['shadow', 'long'].concat(E.KINDS.filter(k => k !== 'shadow' && k !== 'long'), 'mist');
    assert.deepEqual(await page.locator('.keyl b').allTextContents(), order.map(k => D.PLACES[k].name), 'every place and the Mist, the two fights first');
    assert.equal(await page.locator('.keyl > div').count(), 7, 'six places and the Mist');
    // Each place is its waystone token, the same picture as on the map, and every picture is there.
    const tokens = await page.locator('.keyl .plc').evaluateAll(n => n.map(x => getComputedStyle(x).backgroundImage.replace(/^.*\/(pl-[a-z]+)\.webp.*$/, '$1')));
    assert.deepEqual(tokens, order.map(k => 'pl-' + k), 'a token for every place');
    assert.deepEqual(await page.evaluate(() => Promise.all(['shadow', 'long', 'cache', 'camp', 'cross', 'page', 'mist'].map(k => new Promise(r => { const i = new Image(); i.onload = () => r(i.naturalWidth); i.onerror = () => r(0); i.src = 'assets/pl-' + k + '.webp'; })))), Array(7).fill(256), 'each token is a 256 px picture');
    assert.equal(await page.locator('.rmap .mn.tk > svg, .rmap .mn.tk > b').count(), 0, 'the map shows the tokens, not drawn icons');
    const ways = await page.evaluate(() => ['me', 'mb', 'ml'].map(c => document.querySelectorAll('.rmap .mlines.stone .' + c).length));
    assert.ok(ways[2] > 0 && ways[0] === ways[2] && ways[1] === ways[2], 'every way is cut in stone: a rim and a bed under each vein ' + ways);
    assert.ok(!/Legend|Unknown|Mystery|\?/.test(await page.textContent('.sheet')), 'our own words for the key and the hidden place');
    await page.keyboard.press('Escape'); await t.gone('.sheet');
    assert.equal(await page.locator('.t-road [data-act="page:insight"]').count(), 0, 'Insight is not on the Road');
    await t.act('tab:home'); await page.locator('.hc-chip').first().click(); await page.waitForSelector('.hcard.turned'); await page.waitForTimeout(650);
    await page.locator('.hc-back .hc-open').click(); await page.waitForSelector('.page.p-insight');
    const read = await page.evaluate(() => ({ eyebrow: (document.querySelector('.p-insight .ir-lead .ir-eb') || {}).textContent, secs: document.querySelectorAll('.p-insight .ir-sec').length, boxes: document.querySelectorAll('.p-insight .panel, .p-insight .classcard, .p-insight .moodrow, .p-insight .sugrow, .p-insight .tiprow').length, rows: document.querySelectorAll('.p-insight .ir-tip').length }));
    assert.deepEqual([read.eyebrow, read.secs >= 3, read.boxes, read.rows], ['What the days say', true, 0, 4], 'what the days say leads, then the sections as rows with no boxes, and nothing the Rating page or the Journal shows: ' + JSON.stringify(read));
    // The plan's mark in the legend is a short dashed line, not the Tools tab's tall plan card (the class is shared).
    const mark = await page.evaluate(() => { const i = document.querySelector('.p-insight .legend i.plan'); if (!i) return null; const r = i.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; });
    if (mark) assert.ok(mark[0] <= 16 && mark[1] <= 4, `the plan's mark in the legend is a short line, not ${mark}`);
    assert.deepEqual(await t.wide(), []);
    await t.back();
    clean(t);
    t = await start({ seed: own(3, { char: false }) }); page = t.page;
    await t.act('tab:road'); await page.waitForSelector('.tabview.t-road');
    assert.match(await page.textContent('.rhead'), /Chapter 1 of 10\s*The road\s*3\s*\/7/);
    assert.deepEqual([await page.locator('.rmap.plain button.mn').count(), await page.locator('.rmap .mn.done').count(), await page.locator('[data-act="sheet:roadKey"]').count(), await page.locator('.rcoach').count()], [6, 3, 0, 0]);
    assert.equal(await page.locator('.rmap .mlines.stone, .rmap .mn.tk, .rmap .me, .rmap .mb').count(), 0, 'a plain road keeps its plain line of steps');
    assert.match(await page.textContent('.mboss'), /Chapter 1 ends\s*Goals step up/);
    assert.match(await page.textContent('.rnext'), /Today · step 4 of 7\s*Keep the day/);
    assert.deepEqual(await t.wide(), []);
    clean(t);
  });

  // The owner's picks: the boss's name is a gold title (A-95, K-45 "A Gold title", 4 Dec 2026), in the Road's header and off
  // its painting (A-115, K-61 "A Name in the header", 5 Dec 2026: "the title covers the art we dont want that"), and the
  // Today key carries today's step in gold (A-104, K-52 "A Step number", 5 Dec 2026, in place of the painted eye).
  await test('the boss’s name is a gold title in the Road’s header, off its painting, and the Today key carries today’s step', async () => {
    const t = await start({ seed: own(2) }), { page } = t;
    await t.act('tab:road'); await page.waitForSelector('.tabview.t-road .rhead .rtitle b');
    await page.evaluate(() => { document.getElementById('view').scrollTop = 0; }); await page.waitForTimeout(120);
    const look = await page.evaluate(() => { const b = document.querySelector('.rhead .rtitle b'), btn = b.closest('button'), cs = getComputedStyle(b), sky = document.querySelector('.rmap .msky .pic');
      return { face: /Dela Gothic One/.test(cs.fontFamily), gold: /gradient/.test(cs.backgroundImage) && (cs.backgroundClip === 'text' || cs.webkitBackgroundClip === 'text'), size: parseFloat(cs.fontSize), box: getComputedStyle(btn).borderTopWidth, h1: !!b.closest('h1'), act: btn.dataset.act, onArt: document.querySelectorAll('.rmap .mboss, .rmap .bplate').length, text: b.textContent, foot: document.querySelector('.rhead .rtitle').getBoundingClientRect().bottom, art: sky.getBoundingClientRect().top }; });
    assert.deepEqual([look.face, look.gold, look.size >= 24, look.box, look.h1, look.act, look.onArt], [true, true, true, '0px', true, 'page:road', 0], 'the display face in gold leaf (K-45, A-127), big, no box, the page’s heading, opens the chapter, and nothing on the painting: ' + JSON.stringify(look));
    assert.match(look.text, /Comfort King/, 'the name is still text that is read out');
    assert.ok(look.foot <= look.art + 24, 'the name and its line stand above the painting, not over it: ' + JSON.stringify(look));
    const key = await page.evaluate(() => { const k = document.querySelector('#nav .nv.mid .sun'), b = k.querySelector('b'); return { num: b && b.textContent, face: b && /Dela Gothic One/.test(getComputedStyle(b).fontFamily), eye: k.classList.contains('eye'), svg: !!k.querySelector('svg'), hidden: k.getAttribute('aria-hidden'), word: k.parentElement.querySelector('span').textContent, say: (k.parentElement.querySelector('.vh') || {}).textContent }; });
    await t.act('tab:home'); const step = await page.evaluate(() => (document.querySelector('.tabview').innerText.match(/Step\s*(\d+)/i) || [])[1]);
    assert.deepEqual([key.num, key.face, key.eye, key.svg, key.hidden, key.word, key.say], [step, true, false, false, 'true', 'Today', 'Step ' + step], 'the key carries today’s step in the display face, the tab is still named Today and VoiceOver hears the step after it: ' + JSON.stringify(key) + ' step ' + step);
    await page.waitForTimeout(450);   // the key's fill has its own short transition
    const lit = await page.evaluate(() => { const k = document.querySelector('#nav .nv.mid.on .sun'); return k && [getComputedStyle(k).backgroundColor, getComputedStyle(k.querySelector('b')).color]; });
    assert.deepEqual(lit, ['rgb(22, 18, 14)', 'rgb(252, 247, 236)'], 'on Today the key is filled with ink and the number is paper: ' + lit);
    assert.deepEqual(await t.wide(), []);
    clean(t);
  });

  // On the open Duo the road runs across the whole screen (A-105; the owner's pick of 5 Dec 2026, "A Across"): nothing
  // scrolls, the player and the boss are both in view with today's quest line, nothing tapped rests on the fold, and a
  // place's card opens in the half its place is in.
  await test('on the open iPhone Duo the road runs across the whole screen, you and the boss in view and nothing on the fold', async () => {
    const seed = own(9); seed.seen.walk = 1;
    const t = await start({ seed, width: DUO.open[0], height: DUO.open[1], insets: DUO.open[2] }), { page } = t;
    const wideArt = page.waitForResponse(r => /assets\/boss-[a-z]+-w\.webp$/.test(r.url()) && r.ok(), { timeout: 8000 }).catch(() => null);
    await t.act('tab:road'); await page.waitForSelector('.tabview.t-road .rmap.across'); await page.waitForTimeout(400);
    const v = await page.evaluate(() => { const pa = document.querySelector('.t-road .pa'), pb = document.querySelector('.t-road .pb');
      const seen = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth; };
      return { scroll: pa.scrollHeight - pa.clientHeight, pb: getComputedStyle(pb).display, you: seen('.rmap .mn.now, .rmap .mn.foot.here'), boss: seen('.rhead .rtitle b'), finish: seen('.rmap .mn.foot.bend'), card: seen('.rnext:not(.shy):not(.away)') }; });
    assert.deepEqual(v, { scroll: 0, pb: 'none', you: true, boss: true, finish: true, card: true }, 'one screen, with the boss, you and today’s quest line on it: ' + JSON.stringify(v));
    assert.deepEqual(await t.fold(), [], 'nothing to tap on the fold');
    // The boss's wide painting fills the whole map, so the left half is the same scene (A-109): it is laid edge to edge, and
    // it is the wide one, which the page has fetched.
    const artOf = () => page.evaluate(() => { const p = document.querySelector('.rmap .mart .pic'), r = document.querySelector('.rmap .mart').getBoundingClientRect(), m = document.querySelector('.rmap').getBoundingClientRect();
      return { img: getComputedStyle(p).backgroundImage.replace(/^.*assets\//, '').replace(/["')]+$/, ''), whole: Math.abs(r.left - m.left) < 2 && Math.abs(r.width - m.width) < 40 }; });
    const wa = await artOf();
    assert.ok(/^boss-[a-z]+-w\.webp$/.test(wa.img) && wa.whole, 'the boss’s wide painting, edge to edge: ' + JSON.stringify(wa));
    const got = await wideArt;
    assert.ok(got && got.url().endsWith('assets/' + wa.img), 'the wide painting was loaded');
    // Under Increase Contrast the left half keeps solid night under its words, as before the wide paintings (A11Y review of A-109).
    const shade = () => page.$eval('.rmap .mshade', e => getComputedStyle(e).backgroundImage);
    assert.doesNotMatch(await shade(), /^linear-gradient\(90deg, rgb\(12, 10, 11\) 300px/, 'a see-through veil over the wide painting');
    await page.emulateMedia({ contrast: 'more' });
    assert.match(await shade(), /^linear-gradient\(90deg, rgb\(12, 10, 11\) 300px/, 'Increase Contrast: a solid left half');
    await page.emulateMedia({ contrast: 'no-preference' });
    // For VoiceOver: the title is still a heading, the quest line comes before the map as it does on the screen, and the
    // diamond to Today is an upright 48 square, so a tap anywhere near its middle lands (A11Y-1 to A11Y-3).
    const a = await page.evaluate(() => { const h = document.querySelector('.t-road .rhead h1'), n = document.querySelector('.t-road .rnext'), m = document.querySelector('.t-road .rmap'), g = n.querySelector('.rgo').getBoundingClientRect();
      return { heading: getComputedStyle(h).display !== 'none' && h.textContent.length > 3, first: !!(n.compareDocumentPosition(m) & Node.DOCUMENT_POSITION_FOLLOWING), go: [Math.round(g.width), Math.round(g.height)] }; });
    assert.deepEqual(a, { heading: true, first: true, go: [48, 48] }, 'heard in the order it is seen: ' + JSON.stringify(a));
    await tapPlace(page, '.rmap .mn.open, .rmap .mn.near'); await page.waitForSelector('.rmap .mcall'); await page.waitForTimeout(450);
    assert.equal(await page.evaluate(() => document.querySelector('.rnext').inert), true, 'the hidden quest line cannot take focus');
    const c = await page.evaluate(() => { const r = document.querySelector('.rmap .mcall').getBoundingClientRect(), f = innerWidth / 2; return { half: r.right <= f - 12 || r.left >= f + 12, on: r.top >= 0 && r.bottom <= innerHeight }; });
    assert.deepEqual(c, { half: true, on: true }, 'the place’s card stays in one half, on the screen');
    assert.deepEqual(await t.fold(), [], 'and still nothing to tap on the fold');
    // Every place's card, on every row of either half, stays on the screen above the home indicator and in its half (UI-2).
    const acts = await page.evaluate(() => [...document.querySelectorAll('.rmap .mn[data-act^="spot:"]')].map(e => e.dataset.act));
    const off = [];
    for (const a of acts) {
      await page.locator(`.rmap [data-act="${a}"]`).dispatchEvent('click'); await page.waitForTimeout(300);
      const r = await page.evaluate(() => { const e = document.querySelector('.rmap .mcall'); if (!e) return null; const b = e.getBoundingClientRect(), f = innerWidth / 2; return { top: Math.round(b.top), bottom: Math.round(b.bottom), dn: e.classList.contains('dn'), half: b.right <= f - 12 || b.left >= f + 12 }; });
      // One that opens downward leaves room for the tallest card, today's place just picked with its key to Today (about 230).
      const limit = DUO.open[1] - DUO.open[2].bottom;
      if (r && (r.top < 0 || r.bottom > limit || (r.dn && r.top + 240 > limit) || !r.half)) off.push(a + ' ' + JSON.stringify(r));
    }
    assert.deepEqual(off, [], 'every place’s card on the screen and in its half');
    // Folded, the map climbs again in the one screen, and unfolded it runs across again (UI-1).
    await page.setViewportSize({ width: DUO.closed[0], height: DUO.closed[1] });
    await page.waitForSelector('.tabview.t-road .rmap:not(.across)');
    assert.ok(await page.evaluate(() => document.querySelector('.rmap').getBoundingClientRect().right <= innerWidth + 1), 'folded, the map fits the closed screen');
    assert.equal((await artOf()).img, wa.img.replace('-w.', '.'), 'folded, the boss’s own painting');
    await page.setViewportSize({ width: DUO.open[0], height: DUO.open[1] });
    await page.waitForSelector('.tabview.t-road .rmap.across');
    assert.deepEqual(await t.fold(), [], 'unfolded again, nothing on the fold');
    assert.deepEqual(await t.wide(), []);
    clean(t);
  });

  // The first visit's notes across the open Duo stand in the half away from what they point at: none of them, nor its key, on
  // the fold, and the ring around what they point at whole on the screen (UI-3).
  await test('on the open iPhone Duo the Road’s first-visit notes keep off the fold', async () => {
    const t = await start({ seed: own(9), width: DUO.open[0], height: DUO.open[1], insets: DUO.open[2] }), { page } = t;
    await t.act('tab:road'); await page.waitForSelector('.tabview.t-road .rmap.across');
    for (let i = 0; i < 3; i++) {
      await page.waitForSelector('.rcoach .tip'); await page.waitForTimeout(550);
      const v = await page.evaluate(() => { const f = innerWidth / 2, tip = document.querySelector('.rcoach .tip').getBoundingClientRect(), sp = document.querySelector('.rcoach .spot').getBoundingClientRect();
        return { tip: tip.right <= f - 12 || tip.left >= f + 12, on: tip.top >= 0 && tip.bottom <= innerHeight, ring: sp.top >= 0 && sp.bottom <= innerHeight }; });
      assert.deepEqual(v, { tip: true, on: true, ring: true }, `note ${i + 1}: ` + JSON.stringify(v));
      assert.deepEqual(await t.fold(), [], `note ${i + 1}: nothing to tap on the fold`);
      await page.locator('.rcoach [data-act="walk"]').click();
    }
    await t.gone('.rcoach');
    clean(t);
  });

  // On the boss's day across, the ways end at the painted finish at the boss's feet (A-118, K-63 "Paint them": a sword set in
  // stone, no crown), and the player stands on it (UI-5).
  await test('on the open iPhone Duo, on the boss’s day the road ends at the painted finish under the boss and the player stands on it', async () => {
    const S = E.fresh(4242), t0 = NOW - 8 * DAY;
    S.name = 'Mika'; E.begin(S, QUIZ, HABITS, {}, t0);
    for (let i = 1; i <= 8; i++) { const at = t0 + (i - 1) * DAY; E.settle(S, at); E.tasksOn(S, E.today(S, at)).slice(0, 2).forEach((x, k) => E.complete(S, x.id, at + (k + 1) * 36e5)); }
    S.seen.walk = 1;
    const t = await start({ seed: S, width: DUO.open[0], height: DUO.open[1], insets: DUO.open[2] }), { page } = t;
    await t.act('tab:road'); await page.waitForSelector('.tabview.t-road .rmap.across');
    const v = await page.evaluate(() => { const c = document.querySelector('.rmap .mn.bend'), r = c && c.getBoundingClientRect(), st = document.querySelector('.rmap .mn.foot:not(.bend)');
      const pic = e => e && getComputedStyle(e).backgroundImage.replace(/^.*\/(pl-[a-z]+)\.webp.*$/, '$1');
      return { here: !!(c && c.classList.contains('here')), you: c && c.textContent.trim(), plate: document.querySelectorAll('.rmap .mboss').length, end: pic(c), start: pic(st), drawn: document.querySelectorAll('.rmap .mn.foot svg').length, on: !!r && r.top >= 0 && r.bottom <= innerHeight && r.right <= innerWidth }; });
    assert.deepEqual(v, { here: true, you: 'You', plate: 0, end: 'pl-finish', start: 'pl-start', drawn: 0, on: true }, JSON.stringify(v));
    assert.match(await page.textContent('.rnext'), /Today · try 3\s*The boss/);
    assert.equal(await page.locator('.rnext.k-end').count(), 1, 'the quest line shows the finish too, not a crown');
    assert.deepEqual(await t.fold(), []);
    clean(t);
  });

  // The closed iPhone Duo has its camera island at the side (owner, 4 Dec 2026: "on the folded duo screen the insight and key get
  // blocked by the camera"): the Road's header buttons, the card under the map and the first visit's note keep clear of it.
  await test('on the closed iPhone Duo the Road keeps its buttons and cards clear of the camera at the side', async () => {
    const seed = own(13, {}, null, i => i === 9 || i === 10);
    const t = await start({ seed, width: DUO.closed[0], height: DUO.closed[1], insets: DUO.closed[2] }), { page } = t;
    await t.act('tab:road'); await page.waitForSelector('.tabview.t-road .rcoach .tip');
    const edge = DUO.closed[0] - DUO.closed[2].right;
    const right = await page.evaluate(() => ['.rhead [data-act="sheet:roadKey"]', '.rhead .rtitle', '.rnext', '.rcoach .tip'].map(s => [s, Math.round(document.querySelector(s).getBoundingClientRect().right)]));
    for (const [sel, r] of right) assert.ok(r <= edge, `${sel} ends at ${r}, clear of the island from ${edge}`);
    assert.deepEqual(await t.wide(), []);
    clean(t);
  });

  // The row at the top of Today is at its longest late in a Hard Mode run. It has to fit the smallest phones.
  for (const width of [320, 360, 890]) await test(`the top row holds a long streak, five-digit XP and the Hard Mode mark ${width > 700 ? 'in the left half of the open iPhone Duo' : 'at ' + width + 'px'}`, async () => {
    const seed = own(60, { hard: true });
    seed.xp = 23456;
    const t = await start({ seed, width, height: width > 700 ? 626 : 640, insets: width > 700 ? DUO.open[2] : null }), { page } = t;
    assert.equal(await t.day(), 61);
    assert.equal(await t.streak(), 60);
    assert.equal(await page.locator('.chip.hard').count(), 1);
    assert.deepEqual(await t.wide(), []);
    const edge = await page.evaluate(() => Math.max.apply(null, Array.from(document.querySelectorAll('.hd .chips > *'), n => n.getBoundingClientRect().right)) - document.querySelector('.hd').getBoundingClientRect().right);
    assert.ok(edge <= .5, 'the row ends ' + edge + 'px past its column');
    // The three boxes of the card hold their numbers and words without pressing on their edges.
    const tight = await page.evaluate(() => Array.from(document.querySelectorAll('.hc-box'), n => { const pad = parseFloat(getComputedStyle(n).paddingRight), r = n.getBoundingClientRect(); return Math.max.apply(null, Array.from(n.querySelectorAll('b, small'), k => k.getBoundingClientRect().right)) - (r.right - pad); }));
    assert.ok(tight.length === 3 && tight.every(d => d <= .5), 'a box is too narrow for what it shows: ' + tight);
    clean(t);
  });

  // ----- after the last day of an arc -----
  // The look back: the first screen, then Next until the choice. Says which steps it went through.
  async function lookThrough(t) {
    const { page } = t, steps = [];
    await page.waitForSelector('.ob-look');
    await t.modals();                                                      // an achievement can land on top of it
    for (let i = 0; i < 9 && !await page.locator('.look-next').count(); i++) {
      steps.push(((await page.getAttribute('.ob-look', 'class')) || '').match(/look-(\w+)/)?.[1] || (await page.textContent('.ob-look .eyebrow')).trim());
      assert.deepEqual(await t.wide(), [], 'step ' + i);
      await page.locator('.ob-look [data-act="lookNext"]').first().click();
      await page.waitForTimeout(250);
    }
    return steps;
  }

  await test('keeping the last day graduates: the look back opens, ends on the keepsake and the choice, and the choice waits for tomorrow', async () => {
    const t = await start({ seed: own(E.LEN - 1, { char: false }) }), { page } = t;
    assert.equal(await t.day(), E.LEN);
    for (let i = 0; i < 2; i++) await t.tick(await page.locator('.list .task.todo').first().getAttribute('data-id'));
    await page.waitForSelector('.ob-look .poster');
    assert.match(await page.textContent('.ob-look .poster'), /10\s*\/\s*10/);
    await lookThrough(t);
    assert.match(await page.textContent('.look-next .eyebrow'), new RegExp('Day ' + (E.LEN + 1) + ' starts tomorrow'));
    assert.equal(await page.locator('.ob-look .kcard, .ob-look .kflip').count(), 0, 'the card is the step before');
    let s = await t.saved();
    assert.equal(s.program.grad, '2026-03-18');
    assert.equal(s.keeps.length, 1);
    assert.equal(s.keeps[0].kept, E.LEN);
    await page.locator('[data-act="arcPick:climb"]').click();
    await t.act('arcGo');
    await page.waitForSelector('.sheet.s-arc .arcrow');
    assert.match(await page.textContent('.sheet.s-arc'), /Holds at 7:00/);   // a clock habit holds, shown as a time
    await page.locator('[data-act="arcDo:0"]').click();
    await t.gone('.ob-look');
    await page.waitForSelector('[data-key="arcnext"]');
    assert.match(await page.textContent('[data-key="arcnext"]'), /Climb into Arc 2/);
    s = await t.saved();
    assert.deepEqual([s.program.next.hold, s.program.arc, s.keeps[0].seen > 0], [false, 1, true]);
    await t.act('arcUndo');                                                // changed before midnight: back to the card
    await page.waitForSelector('.arccard');
    assert.equal((await t.saved()).program.next, null);
    clean(t);
  });

  await test('the day after an arc begins a Hold by itself with the streak, and its first week can still make it a Climb', async () => {
    const t = await start({ seed: own(E.LEN, { char: false }), raw: true }), { page } = t;
    const steps = await lookThrough(t);                                    // the arc that ended is looked back on first
    assert.ok(steps.length >= 5, 'the look back has its steps: ' + steps.join(', '));
    assert.match(await page.textContent('.look-next .eyebrow'), new RegExp('Day ' + (E.LEN + 1) + ' has begun'));
    await t.act('lookDone');
    await t.gone('.ob-look');
    assert.equal(await t.day(), E.LEN + 1);
    assert.match(await page.textContent('h1.day'), /Hold/i);
    assert.equal(await t.streak(), E.LEN);
    assert.equal(await page.locator('.arccard .kpill').count(), 1);
    assert.equal(await page.locator('.hcard .hc-front').count(), 1, 'a Hold shows the player card');
    let s = await t.saved();
    assert.deepEqual([s.program.arc, s.program.hold, s.program.auto, s.program.carry], [2, true, true, E.LEN]);
    assert.equal(s.past.length, 1);
    assert.deepEqual(await t.wide(), []);
    const pushups = s.program.tasks.find(x => x.habit === 'pushups');
    await page.locator('.arccard [data-act="arcPick:climb"]').click();
    await t.act('arcGo');
    await page.waitForSelector('.sheet.s-arc');
    await page.locator('[data-act="arcDo:0"]').click();
    await t.gone('.sheet');
    await t.gone('.arccard');
    s = await t.saved();
    const climbed = s.program.tasks.find(x => x.habit === 'pushups');
    assert.deepEqual([s.program.arc, s.program.hold, climbed.from], [2, false, pushups.from]);
    assert.ok(climbed.to > climbed.from, `push-ups climb: ${climbed.from} to ${climbed.to}`);
    assert.equal(await t.day(), 1);
    assert.match(await page.textContent('h1.day'), /Arc 2/i);
    assert.equal(await t.streak(), E.LEN, 'the streak stays');
    clean(t);
  });

  await test('the day after an arc can still start over with new questions', async () => {
    const t = await start({ seed: own(E.LEN, { char: false }) }), { page } = t;
    if (await page.locator('.ob-look').count()) await page.locator('.ob-look [data-act="lookBack"]').first().click();
    await page.locator('.arccard [data-act="newProgram"]').click();
    await page.waitForSelector('.ob-quiz');                                // a new program starts with the questions, not with the name
    clean(t);
  });

  await test('a pause from the streak sheet takes days out of the arc, and can be called off the day it is set', async () => {
    const t = await start({ seed: own(20, { char: false }) }), { page } = t;
    assert.equal(await t.day(), 21);
    await t.act('sheet:streak');
    await t.act('pauseOpen');
    await page.locator('[data-act="pauseN:7"]').click();
    await page.locator('[data-act="pauseGo:7"]').click();
    await t.gone('.sheet');
    await page.waitForSelector('.pausebox');
    assert.match(await page.textContent('.pausebox'), /Day 21/);
    let s = await t.saved();
    assert.deepEqual(s.program.gaps.map(g => [g.from, g.to, g.why]), [['2026-03-18', '2026-03-24', 'pause']]);
    assert.deepEqual(await t.wide(), []);
    await t.act('resume');
    await t.gone('.pausebox');
    s = await t.saved();
    assert.deepEqual(s.program.gaps, []);
    assert.equal(await t.day(), 21);
    clean(t);
  });

  await test('a missed day can be mended by most of the next board', async () => {
    const t = await start({ seed: own(20, { char: false }, null, i => i === 20), raw: true }), { page } = t;
    await page.waitForSelector('.modal .mbox');
    assert.match(await page.textContent('.modal .mbox'), /Yesterday can still count/i);
    assert.doesNotMatch(await page.textContent('.modal .mbox'), /lost|broke/i);
    await t.modals();
    assert.equal(await t.streak(), 19);
    const need = Number((await page.textContent('.say .mend')).match(/of (\d+)/)[1]);
    for (let i = 0; i < need; i++) await t.tick(await page.locator('.list .task.todo').first().getAttribute('data-id'));
    await t.gone('.say .mend');
    const s = await t.saved();
    assert.equal(E.kept(E.load(s), 20), true, 'Day 20 counts again');
    assert.equal(await t.streak(), 21);
    clean(t);
  });

  await test('after days away the arc waits, and the board comes back lighter', async () => {
    const t = await start({ seed: own(20, { char: false }, null, i => i > 15), raw: true }), { page } = t;
    await page.waitForSelector('.modal .mbox');
    const text = await page.textContent('.modal .mbox');
    assert.match(text, /Welcome back/i);
    assert.match(text, /The road waited 5 days for you\. You stand on Step 16/);
    assert.doesNotMatch(text, /lost|broke|did not survive/i);
    await t.modals();
    assert.equal(await t.day(), 16, 'fifteen kept days: step 16');
    assert.equal(await t.count('todo'), 3);
    const s = await t.saved();
    assert.equal(s.program.back.from, 16);
    assert.deepEqual(s.program.gaps.map(g => g.why), ['away']);
    clean(t);
  });

  // The sample journey, walked through every tab, page and sheet at two phone widths.
  for (const [width, height, insets, name] of [[390, 844], [320, 568], DUO.closed.concat('the closed iPhone Duo'), DUO.open.concat('the open iPhone Duo')]) await test(`the sample journey opens every screen ${name ? 'on ' + name : 'at ' + width + 'px'} with nothing wider than the screen${width > 700 ? ' and nothing to tap on the fold' : ''}`, async () => {
    const t = await start({ width, height, insets }), { page } = t, bad = [];
    const look = async where => { for (const w of await t.wide()) bad.push(where + ': ' + w); if (width > 700) for (const w of await t.fold()) bad.push(where + ', on the fold: ' + w); };
    await t.act('obSample');
    await page.waitForSelector('h1.day');
    assert.equal(await t.day(), 13, 'day 14 of the sample is step 13: it missed a day');
    assert.equal(await page.locator('[data-key="sample"]').count(), 1, 'the sample says that it is one');
    await look('today');
    for (const id of ['hero', 'rating', 'ach', 'settings']) { await t.act('page:' + id); await page.waitForSelector('.page.p-' + id); await look(id); await t.back(); }
    // The small print behind Settings: the policy and the credits open as pages of the app, with no network.
    await t.act('page:settings');
    for (const id of ['profile', 'tasks', 'voice']) { await t.act('page:' + id); await page.waitForSelector('.page.p-' + id); await look(id); await t.back(); }
    for (const id of ['privacy', 'credits']) { await t.act('page:' + id); await page.waitForSelector('.page.p-' + id); await look(id); assert.ok((await page.locator('.page.p-' + id + ' .legal').count()) >= 6, id + ' has its sections'); await t.back(); }
    assert.equal(await page.getAttribute('.page.p-settings a.rowbtn', 'href'), 'https://kcglr.github.io/ascend-gym-project/66/support.html', 'Help and contact points at the support page of the site');
    await t.back();
    await page.locator('.list .task .task-in').first().click({ position: { x: 60, y: 30 } });
    await page.waitForSelector('.sheet.s-task'); await look('task sheet');
    await page.keyboard.press('Escape'); await t.gone('.sheet');
    await t.act('sheet:streak'); await page.waitForSelector('.sheet.s-streak'); await look('streak sheet');
    await page.keyboard.press('Escape'); await t.gone('.sheet');
    await t.act('card'); await page.waitForSelector('.modal .cardbox'); await look('card of the day');
    await t.act('deck'); await page.waitForSelector('.page.p-deck'); await look('collection'); await t.back();
    for (const tab of ['road', 'train', 'more', 'journal', 'league', 'tools']) { await t.act('tab:' + tab); await page.waitForSelector('.tabview.t-' + tab); if (tab === 'tools') await page.waitForTimeout(700); await look(tab); }   // the dial rises first
    // Behind the Road tab's buttons: the chapter's page from the boss's name, and the Key. Insight, from the player card.
    await t.act('tab:road'); await page.locator('.rhead .rtitle').click(); await page.waitForSelector('.page.p-road'); await look('road'); await t.back();
    await t.act('sheet:roadKey'); await page.waitForSelector('.sheet .keyl'); await look('the key of the road');
    await page.keyboard.press('Escape'); await t.gone('.sheet');
    await t.act('tab:home'); await page.locator('.hc-chip').first().click(); await page.waitForSelector('.hcard.turned'); await page.waitForTimeout(650);
    await page.locator('.hc-back .hc-open').click(); await page.waitForSelector('.page.p-insight'); await look('insight');
    // On the open Duo the card turns back to the player beside the page, so the two halves do not say the same (DES-93).
    if (width > 700) assert.equal(await page.locator('.hcard.turned').count(), 0, 'beside Insight the card shows the player');
    await t.back();
    if (await page.locator('.hcard.turned').count()) { await page.locator('.hc-back .hc-lines, .hc-back .hc-big').first().click(); await page.waitForFunction(() => !document.querySelector('.hcard.turned')); }
    await t.act('tab:tools'); await page.waitForSelector('.tabview.t-tools'); await page.waitForTimeout(700);   // the dial has risen
    // A tool from the list: on a phone the list is a sheet; the open Duo has the other tools as slices beside the chosen one,
    // and a slice chooses its tool, which Start opens.
    const pick = async id => { if (width > 700) { const sl = page.locator(`.wside [data-key="wsl-${id}"]`); if (await sl.count()) { await sl.click(); await page.waitForTimeout(700); } await page.locator('.wstage .wgo').click(); } else { await t.act('sheet:tlist'); await t.act('wpick:' + id); } };
    await look('tools');
    for (const id of ['focus', 'calm', 'lift', 'counter', 'books', 'lock', 'fuel']) {
      await pick(id);
      if (id === 'counter') { await page.waitForSelector('.tabview.t-train .counter'); await look(id); await t.act('tab:tools'); await page.waitForSelector('.tabview.t-tools'); await page.waitForTimeout(700); continue; }   // the counter is the Train tab (A-125)
      await page.waitForSelector('.page.p-' + id); await look(id); await t.back();
    }
    await pick('lift'); await t.act('liStart:push'); await t.act('liLog:0'); await look('a running workout');
    await page.locator('.page [data-act="liDrop"]').click(); await yes(t); await t.gone('.page');   // a set is logged, so the bin asks; then the page leaves
    await pick('books'); await page.locator('.page [data-act^="page:book:"]').first().click(); await page.waitForSelector('.page.p-book'); await look('book'); await t.back(); await t.back();
    await t.act('tab:league'); await t.act('lgView:friends'); await look('friends');
    assert.deepEqual(bad, []);
    clean(t);
  });

  await test('the open iPhone Duo has a rail and two halves, opens pages in the right half, and stands windows, sheets and toasts in the middle of the whole screen', async () => {
    const [width, height, insets] = DUO.open, t = await start({ width, height, insets }), { page } = t, half = width / 2;
    const box = sel => page.evaluate(s => { const n = document.querySelector(s); if (!n) return null; const r = n.getBoundingClientRect(); return { l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), b: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height) }; }, sel);
    // The opening: the painting on the left half, the steps on the right.
    const ob = await box('.ob-welcome');
    assert.ok(ob.l >= half - 1 && ob.r <= width + 1, 'the poster stands in the right half: ' + JSON.stringify(ob));
    assert.ok((await page.evaluate(() => getComputedStyle(document.querySelector('#backdrop'), '::before').backgroundImage)).includes('hero'), 'the painting is on the left half');
    await t.act('obSample');
    await page.waitForSelector('h1.day');
    // A toast stands in the middle of the whole screen (the island's safe area at one side does not push it off), and a tap sends it away.
    const mid = b => (b.l + b.r) / 2, note = await box('#toasts .toast');
    assert.ok(note && Math.abs(mid(note) - half) <= 1, 'the toast is centred on the screen: ' + JSON.stringify(note));
    await page.locator('#toasts .toast').click(); await t.gone('#toasts .toast');
    // The rail: the five tabs stand one above the other at the left edge, clear of the island.
    const nav = await box('.nav-in'), road = await box('[data-key="nv-road"]'), tools = await box('[data-key="nv-more"]');
    assert.ok(nav.l >= insets.left && nav.r < 130 && nav.h > nav.w * 3, 'the tabs are a rail at the side: ' + JSON.stringify(nav));
    assert.ok(tools.t > road.b, 'the Road is above More');
    // The two halves: the day on the left, the board on the right, each with its own scroll.
    const pa = await box('.pa'), pb = await box('.pb');
    assert.ok(pa.l >= nav.r && pa.r <= half + 1 && pb.l >= half - 1 && pb.r <= width + 1, 'the panes meet at the fold: ' + JSON.stringify([pa, pb]));
    assert.ok((await box('h1.day')).r <= half, 'the day is in the left half');
    assert.ok((await box('.list .task')).l >= half, 'the board is in the right half');
    const scroll = await page.evaluate(() => {
      const v = document.getElementById('view'), a = document.querySelector('.pa'), b = document.querySelector('.pb');
      b.scrollTop = 200;
      const out = { view: v.scrollHeight - v.clientHeight, a: a.clientHeight, b: b.clientHeight, bTop: b.scrollTop, aTop: a.scrollTop };
      b.scrollTop = 0;
      return out;
    });
    assert.ok(scroll.view <= 1, 'nothing hides below the screen, out of reach of both halves: ' + JSON.stringify(scroll));
    assert.ok(scroll.a <= height && scroll.b <= height, 'each half is as tall as the screen: ' + JSON.stringify(scroll));
    assert.ok(scroll.bTop > 150 && scroll.aTop === 0, 'the right half scrolls on its own: ' + JSON.stringify(scroll));
    // A page opened from the left half takes the right half, and the next one takes its place; one opened inside it goes on top.
    await t.act('page:settings'); await page.waitForSelector('.page.p-settings');
    assert.ok((await box('.page.p-settings')).l >= half - 1, 'Settings opens in the right half');
    assert.ok(await page.locator('.pa h1.day').isVisible(), 'the day stays in view beside it');
    await t.act('page:rating'); await page.waitForSelector('.page.p-rating');
    assert.deepEqual(await page.evaluate(() => Array.from(document.querySelectorAll('.page:not(.out)'), n => n.className.split(' ')[1])), ['p-rating'], 'the rating took the place of Settings');
    await t.act('page:settings'); await page.waitForSelector('.page.p-settings'); await t.act('page:privacy'); await page.waitForSelector('.page.p-privacy');
    assert.equal(await page.locator('.page:not(.out)').count(), 2, 'the policy opens on top of Settings');
    // Another tab closes the pages that belonged to this one.
    await t.act('tab:tools'); await page.waitForSelector('.tabview.t-tools');
    await page.waitForFunction(() => !document.querySelector('.page'));
    assert.equal(await page.locator('.wside .wsl:visible').count(), 6, 'the right half of Tools holds the six other tools as slices');
    if (await page.locator('.wside [data-key="wsl-focus"]').count()) { await page.locator('.wside [data-key="wsl-focus"]').click(); await page.waitForTimeout(700); }
    assert.match(await page.textContent('.wstage .wname'), /focus timer/i, 'a slice chooses its tool');
    await page.locator('.wstage .wgo').click(); await page.waitForSelector('.page.p-focus');
    assert.ok((await box('.page.p-focus')).l >= half - 1, 'a tool opens beside the tools');
    // The left half then holds that tool's logbook, not the same painting a second time (A-119), and the tab under it rests.
    await page.waitForSelector('.pa .tlog[data-key="tlog-focus"]');
    assert.match(await page.textContent('.tlog h2'), /focus timer/i, 'the logbook is the open tool\'s');
    assert.equal(await page.locator('.tlweek > div').count(), 7, 'the last seven days, one bar each');
    assert.ok(await page.evaluate(() => document.querySelector('.wstage').inert), 'the tab under the logbook takes no taps');
    assert.ok((await box('.tlog')).r <= half + 1, 'the logbook keeps to the left half');
    await t.back(); await t.gone('.page');
    assert.equal(await page.locator('.tlog').count(), 0, 'back from the tool, the tab returns');
    assert.ok(!(await page.evaluate(() => document.querySelector('.wstage').inert)));
    await page.locator('.wstage .wgo').click(); await page.waitForSelector('.page.p-focus');
    await t.act('tab:home'); await page.waitForFunction(() => !document.querySelector('.page'));
    // A sheet is a pop-up: it rises in the middle of the whole screen, as a window does (the card of the day here), lifted off
    // the bottom edge (the owner, 5 Dec 2026: "on the unfodled duo app should always centerize the pop up").
    await page.locator('.list .task .task-in').first().click({ position: { x: 60, y: 30 } });
    await page.waitForSelector('.sheet.s-task');
    await page.waitForFunction(() => document.querySelector('.sheet').getAnimations().every(a => a.playState !== 'running'));
    const sh = await box('.sheet');
    assert.ok(Math.abs(mid(sh) - half) <= 1 && sh.l > nav.r && sh.b <= height - 13, 'the sheet of a task stands in the middle, clear of the rail and the bottom edge: ' + JSON.stringify(sh));
    await page.keyboard.press('Escape'); await t.gone('.sheet');
    await t.act('card'); await page.waitForSelector('.modal .mbox');
    await page.waitForFunction(() => document.querySelector('.modal .mbox').getAnimations().every(a => a.playState !== 'running'));   // it swells as it comes in
    const win = await box('.modal .mbox');
    assert.ok(Math.abs(mid(win) - half) <= 1, 'the card of the day is centred on the screen: ' + JSON.stringify(win));
    const keys = await page.evaluate(() => Array.from(document.querySelectorAll('.modal .row > *'), n => { const r = n.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right)]; }));
    assert.ok(keys.length === 2 && keys[0][1] <= half - 16 && keys[1][0] >= half + 16, 'its two keys keep 16 points from the fold: ' + JSON.stringify(keys));
    await t.modals();
    // Folding it shut gives the phone layout back, with the tab bar at the bottom.
    await page.setViewportSize({ width: DUO.closed[0], height: DUO.closed[1] });
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.pane')).display === 'contents');
    const bar = await box('.nav-in');
    assert.ok(bar.w > bar.h * 3 && bar.b > DUO.closed[1] - 120, 'the tab bar is back at the bottom: ' + JSON.stringify(bar));
    assert.deepEqual(await t.wide(), []);
    clean(t);
  });

  // The owner, 3 Dec 2026: "the images on questionnaires are really low resolution. and for non iphone duo iphones that section
  // has no images. also reading your answer section has the logo shifted". A phone shows a question's painting across its top;
  // the open Duo shows it in its left half, from a file large enough for that half (626 points high, three pixels a point).
  const QART = { goal: 'hero', wake: 't-wake', water: 't-water', move: 't-run', sleep: 't-sleep', phone: 't-screen', read: 't-read', focus: 't-deepwork', grit: 't-journal', self: 't-meditate', pace: 't-workout' };
  for (const [width, height, insets, name] of [[393, 852, { top: 59, right: 0, bottom: 34, left: 0 }, 'a phone'], [375, 667, { top: 20, right: 0, bottom: 0, left: 0 }, 'a small phone'], DUO.closed.concat('the closed iPhone Duo'), DUO.open.concat('the open iPhone Duo')]) await test(`every question shows its painting on ${name} and none has to scroll, and the mark stands in the middle of its rings`, async () => {
    const t = await start({ width, height, insets }), { page } = t, open = width > 700;
    const size = src => page.evaluate(u => new Promise(done => { const im = new Image(); im.onload = () => done([im.naturalWidth, im.naturalHeight]); im.onerror = () => done([0, 0]); im.src = u; }), src);
    await t.act('obStart'); await page.fill('#ob-name', 'Mika'); await t.act('obNext');
    await page.waitForSelector('[data-key="ob-quiz-0"]');
    await page.evaluate(() => { document.querySelector('.ob-top').first = true; });
    for (let i = 0; i < D.QUIZ.length; i++) {
      await page.waitForSelector(`[data-key="ob-quiz-${i}"]`);
      await page.waitForFunction(() => document.querySelector('.ob').getAnimations().every(a => a.playState !== 'running'));   // it rises 14 px as it comes in
      const want = QART[D.QUIZ[i].id], q = 'question ' + (i + 1);
      const got = await page.evaluate(() => {
        const ban = document.querySelector('.ob-ban'), pic = ban && ban.querySelector('.ban-pic.in'), v = document.getElementById('view'), bar = document.querySelector('.ob-top');
        return { band: ban && getComputedStyle(ban).display !== 'none' ? Math.round(ban.getBoundingClientRect().height) : 0, pic: pic ? pic.style.backgroundImage : '', half: getComputedStyle(document.getElementById('backdrop'), '::before').backgroundImage,
          scroll: v.scrollHeight - v.clientHeight, bars: document.querySelectorAll('.ob-top').length, same: bar.first === true, title: Math.round(document.querySelector('.h-q').getBoundingClientRect().top) };
      });
      assert.ok(got.scroll <= 0, q + ' fits the screen: ' + JSON.stringify(got));
      assert.ok(got.bars === 1 && got.same, q + ' keeps the one bar at the top, so its line glides on: ' + JSON.stringify(got));
      if (open) {
        assert.equal(got.band, 0, q + ' has no band on the open Duo');
        assert.ok(got.half.includes(want === 'hero' ? 'assets/hero.webp' : `assets/big-${want}.webp`), q + ' shows its painting in the left half: ' + got.half);
        if (want !== 'hero') assert.ok((await size(`assets/big-${want}.webp`))[1] >= 1500, q + ': the painting of the left half is at least 1500 pixels high');
      } else {
        assert.ok(got.band >= 110 && got.title > got.band - 40, q + ' has its band, and its words start where the band ends: ' + JSON.stringify(got));
        assert.ok(got.pic.includes(`assets/${want}.webp`), q + ' shows its painting: ' + got.pic);
        assert.ok((await size(`assets/${want}.webp`))[0] >= 1000, q + ': the painting loads');
      }
      await page.locator(`[data-key="ob-quiz-${i}"] .opt`).first().click();
    }
    // The reading screen: two rings turn, and the mark stands still in their middle.
    await page.waitForSelector('.ob-scan .scan-ring .logo');
    const mark = await page.evaluate(() => {
      const ring = document.querySelector('.scan-ring').getBoundingClientRect(), n = document.querySelector('.scan-ring .logo'), m = n.getBoundingClientRect();
      return { dx: Math.round((m.left + m.right - ring.left - ring.right) / 2) + 0, dy: Math.round((m.top + m.bottom - ring.top - ring.bottom) / 2) + 0, turns: getComputedStyle(n).animationName, rings: Array.from(document.querySelectorAll('.scan-ring > i:not(.logo)'), r => getComputedStyle(r).animationName) };
    });
    assert.deepEqual(mark, { dx: 0, dy: 0, turns: 'none', rings: ['spin', 'spin'] });
    assert.equal(await page.locator('.ob-ban').count(), 0, 'the band belongs to the questions only');
    clean(t);
  });

  // The owner, 3 Dec 2026: "when clicking the card of the day it dissepears from screen". The turn was an animation of the card
  // itself, which a touch took away and put back: the card turned in again from its hidden side.
  await test('the card of the day turns once, stays under a finger and goes back to rest when it lifts', async () => {
    const t = await start({ width: 393, height: 852 }), { page } = t;
    await t.act('obSample'); await page.waitForSelector('h1.day');
    await t.act('card'); await page.waitForSelector('.modal .cardbox .flip.go .turn .qcard');
    const state = at => page.evaluate(([x, y]) => {
      const c = document.querySelector('.flip .qcard'), cs = getComputedStyle(c), hit = document.elementFromPoint(x, y);
      // The turn is the styles' flipin, or under the staged moment (look.js, cardIn) the window's own animation of the face.
      return { turning: document.querySelector('.flip').getAnimations({ subtree: true }).filter(a => (a.animationName === 'flipin' || (!a.animationName && a.effect.target.matches('.turn'))) && a.playState === 'running').length,
        held: c.classList.contains('held'), sway: cs.animationName, plays: cs.animationPlayState, under: !!(hit && hit.closest('.qcard')), turn: cs.getPropertyValue('--hy').trim() };
    }, at);
    const at = await page.evaluate(() => { const r = document.querySelector('.flip .qcard').getBoundingClientRect(); return [r.left + r.width * .8, r.top + r.height * .25]; });
    // The turn waits for the window to land, plays once and ends: about two seconds after the tap here, later on a busy
    // runner (GitHub's took longer than two seconds on 4 Dec 2026), so the test waits for its end, up to six seconds.
    const turning = () => !!document.querySelector('.flip').getAnimations({ subtree: true }).some(a => (a.animationName === 'flipin' || (!a.animationName && a.effect.target.matches('.turn'))) && a.playState === 'running');
    assert.ok((await state(at)).turning > 0, 'the card is turning in');
    await page.waitForFunction(`!(${turning})()`, null, { timeout: 6000 });
    await page.waitForTimeout(300);
    const rest = await state(at);
    assert.deepEqual([rest.turning, rest.sway, rest.plays, rest.under], [0, 'sway', 'running', true], 'the card rests, face up: ' + JSON.stringify(rest));
    await page.mouse.move(at[0], at[1]); await page.mouse.down(); await page.waitForTimeout(260);
    const held = await state(at);
    assert.deepEqual([held.turning, held.held, held.sway, held.plays, held.under], [0, true, 'sway', 'paused', true], 'held, the card stays and its sway only pauses: ' + JSON.stringify(held));
    assert.ok(parseFloat(held.turn) > 3, 'it has turned toward the finger: ' + held.turn);
    await page.mouse.up();
    for (const ms of [40, 200, 500]) {
      await page.waitForTimeout(ms);
      const after = await state(at);
      assert.deepEqual([after.turning, after.held, after.plays, after.under], [0, false, 'running', true], 'let go, the card is still there and does not turn in again: ' + JSON.stringify(after));
    }
    assert.ok(Math.abs(parseFloat((await state(at)).turn)) < .5, 'and it has eased back to where its sway stood');
    clean(t);
  });

  // Unfolding is a resize of the running app. The place the closed screen was scrolled to must not slide the halves out of sight
  // (that left the screen black on the owner's Duo), and the new layout dissolves in over the backdrop.
  await test('unfolding the iPhone Duo after scrolling the closed screen shows both halves from the top, and folding it back too', async () => {
    const t = await start({ width: DUO.closed[0], height: DUO.closed[1], insets: DUO.closed[2] }), { page } = t;
    await t.act('obSample'); await page.waitForSelector('h1.day');
    await t.act('tab:journal'); await page.waitForSelector('.tabview.t-journal');
    await page.evaluate(() => { document.getElementById('view').scrollTop = 900; });
    assert.ok(await page.evaluate(() => document.getElementById('view').scrollTop) > 400, 'the closed screen is scrolled down');
    // The class that plays the dissolve comes with the media query's change event, which can land a frame after the new layout
    // is computed, and it goes half a second later: rather than catch it, count the times it starts.
    await page.evaluate(() => {
      let had = false; window.refolds = 0;
      new MutationObserver(() => { const has = document.documentElement.classList.contains('refold'); if (has && !had) window.refolds++; had = has; })
        .observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
      document.getElementById('view').addEventListener('animationstart', e => { if (e.animationName === 'refold') window.refoldPlayed = true; });
    });
    await page.setViewportSize({ width: DUO.open[0], height: DUO.open[1] });
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.pane')).display !== 'contents');
    await page.waitForFunction(() => window.refolds > 0 && window.refoldPlayed, null, { timeout: 3000 }).catch(() => {});
    const dissolve = await page.evaluate(() => ({ starts: window.refolds, played: !!window.refoldPlayed, calm: matchMedia('(prefers-reduced-motion: reduce)').matches }));
    assert.ok(dissolve.starts === 1 && dissolve.played, 'the new layout dissolves in, once: ' + JSON.stringify(dissolve));
    await page.waitForFunction(() => !document.documentElement.classList.contains('refold'));
    const open = await page.evaluate(() => {
      const r = s => document.querySelector(s).getBoundingClientRect();
      return { view: document.getElementById('view').scrollTop, app: r('#app').top, head: r('.pa .jtop').top, panel: r('.pb > *').top, h: innerHeight };
    });
    assert.ok(open.view === 0 && open.app === 0, 'the view starts at the top: ' + JSON.stringify(open));
    assert.ok(open.head >= 0 && open.head < 120 && open.panel >= 0 && open.panel < 120, 'both halves show their first block: ' + JSON.stringify(open));
    await page.evaluate(() => { document.querySelector('.pb').scrollTop = 500; });
    await page.setViewportSize({ width: DUO.closed[0], height: DUO.closed[1] });
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.pane')).display === 'contents');
    await page.waitForFunction(() => !document.documentElement.classList.contains('refold'));
    const shut = await page.evaluate(() => ({ view: document.getElementById('view').scrollTop, head: document.querySelector('.jtop').getBoundingClientRect().top }));
    assert.ok(shut.view === 0 && shut.head >= 0 && shut.head < 120, 'folded shut, the column starts at the top: ' + JSON.stringify(shut));
    // A page or a sheet that is open clears with the rest, and does not slide or rise in a second time when the dissolve ends.
    for (const [act, layer, entrance] of [['page:settings', '.page', 'pagein'], ['sheet:streak', '.sheet', 'sheetin']]) {
      await t.act('tab:home'); await page.waitForSelector('[data-act="sheet:streak"]');
      // Listen only once the layer's own entrance has played out: a slow runner reports it later than any fixed wait, and the
      // listener then counts it as if it played again. Animations that never end (glows) are left out.
      await t.act(act); await page.waitForSelector(layer);
      await page.waitForFunction(() => document.getAnimations().every(a => a.playState !== 'running' || a.effect.getComputedTiming().iterations === Infinity));
      await page.evaluate(() => { window.entrances = []; document.addEventListener('animationstart', e => window.entrances.push(e.animationName), true); });
      for (const size of [DUO.open, DUO.closed]) {
        await page.setViewportSize({ width: size[0], height: size[1] });
        await page.waitForFunction(() => document.documentElement.classList.contains('refold'));
        await page.waitForFunction(() => !document.documentElement.classList.contains('refold'));
        await page.waitForTimeout(450);
      }
      const seen = await page.evaluate(([l]) => ({ entrances: window.entrances, opacity: getComputedStyle(document.querySelector(l)).opacity, transform: getComputedStyle(document.querySelector(l)).transform }), [layer]);
      assert.ok(!seen.entrances.includes(entrance) && seen.entrances.includes('refoldlayer'), `the open ${layer.slice(1)} only clears, its entrance does not play again: ` + JSON.stringify(seen));
      assert.ok(seen.opacity === '1' && /^(none|matrix\(1, 0, 0, 1, 0, 0\))$/.test(seen.transform), `the ${layer.slice(1)} ends where it was: ` + JSON.stringify(seen));
      await page.keyboard.press('Escape'); await page.waitForFunction(l => !document.querySelector(l), layer);
    }
    assert.deepEqual(await t.wide(), []);
    clean(t);
  });

  // The two pages the App Store listing points at. They are written from the same text as the screens in Settings.
  await test('the privacy policy and the support page are served beside the app and fit a phone', async () => {
    const t = await start(), { page } = t;
    for (const [file, has] of [['privacy.html', ['Privacy policy', 'no accounts, no sign-in and no server', 'Deleting your data', 'Contact']], ['support.html', ['Help and contact', 'How do I back up and restore?', 'Contact']]]) {
      const res = await page.goto(URL66 + file);
      assert.equal(res.status(), 200, file + ' is served');
      const text = await page.textContent('main');
      for (const h of has) assert.ok(text.includes(h), file + ' says "' + h + '"');
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), file + ' is not wider than the screen');
      assert.equal(await page.locator('footer a[href="privacy.html"], footer a[href="support.html"]').count(), 2, file + ' links both pages');
    }
    clean(t);
  });

  await test('the page also runs as a Claude Artifact, with its pictures beside it', async () => {
    const art = await serve({ page: path.join(__dirname, '..', '..', 'dist', 'artifact66', 'index.html'), assets: path.join(__dirname, '..', 'assets') });
    try {
      const t = await start({ url: art.url, before: async page => { await clipboard(false)(page); await noFonts(page); } }), { page } = t;
      await page.waitForSelector('.ob-welcome');
      assert.equal(await page.evaluate(() => typeof window.AppShell), 'undefined', 'there is no app shell inside an Artifact');
      await t.act('obSample');
      await page.waitForSelector('h1.day');
      const id = await page.getAttribute('.list .task.todo', 'data-id');
      await t.tick(id);
      assert.ok((await t.saved()).days[14].t[id].done > 0);
      await t.act('page:settings');
      assert.equal(await page.locator('.page [data-act="appCheck"]').count(), 0, 'nothing about installing or versions');
      await t.back();
      assert.deepEqual(await t.wide(), []);
      await page.reload();
      await page.waitForSelector('html.ready');
      assert.equal(await t.day(), 13, 'the sample stands on step 13');
      const before = await t.saved();
      assert.ok(before.days[14].t[id].done > 0, 'the save survives a reload');
      // The sample journey has nothing to back up.
      await t.act('page:settings'); await t.act('page:backup'); await page.waitForSelector('.page.p-backup');
      assert.match(await page.textContent('.bkcard'), /Nothing of yours to back up yet/);
      assert.equal(await page.locator('.page .key[data-act="backupCopy"], .page [data-act="backupSave"]').count(), 0);
      // The way out of an Artifact for a journey of one's own is the backup as text: an Artifact cannot hand over a file.
      // Where copying is refused, the text is shown to be copied by hand.
      const u = await start({ url: art.url, seed: own(13), before: async page => { await clipboard(false)(page); await noFonts(page); } }), up = u.page;
      const mine = await u.saved();
      await u.act('page:settings'); await u.act('page:backup'); await up.waitForSelector('.page.p-backup');
      assert.equal(await up.locator('.page [data-act="backupSave"]').count(), 0, 'no file is offered');
      await up.locator('.page .key[data-act="backupCopy"]').click();
      await up.waitForSelector('.sheet.s-bktext');
      const text = await up.inputValue('#bk-out');
      assert.deepEqual(JSON.parse(text).state, mine);
      await u.act('bkSelect');
      assert.deepEqual(await up.evaluate(() => { const f = document.querySelector('#bk-out'); return [f.selectionStart, f.selectionEnd === f.value.length, document.activeElement === f]; }), [0, true, true]);
      assert.deepEqual(await u.wide(), []);
      await up.keyboard.press('Escape'); await u.gone('.sheet');
      await u.back();
      await erase(u);
      await u.act('restore');
      await up.waitForSelector('.sheet.s-restore');
      await u.act('restoreText');
      await up.fill('#bk-text', text);
      await u.act('restorePaste');
      await up.waitForSelector('.sheet.s-compare');
      await up.waitForTimeout(650);
      await up.locator('.sheet.s-compare [data-act="restoreYes"]').click();
      await up.waitForSelector('h1.day');
      const back = await u.saved();
      back.settings.backupAt = mine.settings.backupAt;
      assert.deepEqual(back, mine, 'pasted back, it is all there again');
      clean(u);
      assert.deepEqual(art.missing, [], 'every picture the page asked for exists');
      assert.ok(art.asked.includes('/assets/hero.webp'));
      clean(t);
    } finally { art.close(); }
  });

  await test('inside Claude a backup file goes through the viewer, which can say no or stop answering', async () => {
    const art = await serve({ page: path.join(__dirname, '..', '..', 'dist', 'artifact66', 'index.html'), assets: path.join(__dirname, '..', 'assets') });
    try {
      // A stand-in for what the viewer gives a page: claude.use('downloads') answers a little after the page has started.
      const viewer = page => page.addInitScript(() => {
        window.saves = [];
        const downloads = Object.freeze({ save: req => { window.saves.push(req); return window.sayNo ? Promise.reject({ code: window.sayNo, message: 'no' }) : Promise.resolve({ status: 'saved' }); } });
        window.claude = { use: name => new Promise(res => setTimeout(() => res(name === 'downloads' ? downloads : null), 60)) };
      });
      const t = await start({ url: art.url, seed: own(13), before: async page => { await viewer(page); await noFonts(page); } }), { page } = t;
      const save = page.locator('.page [data-act="backupSave"]'), before = await t.saved();
      await t.act('page:settings'); await t.act('page:backup'); await page.waitForSelector('.page.p-backup');
      await save.waitFor();                                                // offered once the viewer has answered
      assert.match(await page.textContent('.bkcard h2'), /No backup file yet/);
      await save.click();
      await page.waitForFunction(() => /Backup file made today/.test(document.querySelector('.bkcard h2').textContent));
      const file = await page.evaluate(() => window.saves[0]);
      assert.equal(file.filename, 'Logged-In-Day14-18Mar2026.json');
      assert.deepEqual(JSON.parse(file.data).state.program, before.program);
      assert.equal((await t.saved()).settings.backupAt, '2026-03-18', 'the day the file left is kept');
      await page.evaluate(() => { window.sayNo = 'declined'; });
      await save.click();
      await page.waitForFunction(() => window.saves.length === 2);
      await page.waitForTimeout(250);
      assert.equal(await page.locator('.toast.bad, .page .aim.bad').count(), 0, 'a no is an answer, not an error');
      assert.equal(await save.count(), 1);
      await page.evaluate(() => { window.sayNo = 'unavailable'; });
      await save.click();
      await page.waitForSelector('.page .aim.bad');
      await t.gone('.page [data-act="backupSave"]');                       // files cannot be saved in this view, so none is offered any more
      assert.equal(await page.locator('.page .key[data-act="backupCopy"]').count(), 1, 'the backup as text stays, as the key');
      assert.deepEqual(await t.wide(), []);
      clean(t);
    } finally { art.close(); }
  });

  for (const c of open) await c.close().catch(() => {});
  await browser.close(); site.close();
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log('\n' + passed + ' passed, ' + failed + ' failed');
  if (failed) process.exitCode = 1;
})().catch(e => { console.error(e); process.exit(1); });
