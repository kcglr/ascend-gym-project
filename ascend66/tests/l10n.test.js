// The other languages of Logged In: the lookup's rules, the tables, and the page in each language.
// Run after a build:   node ascend66/tests/l10n.test.js ["a part of a test's name"]
// The checks of the tables need no browser. The checks of the page need Playwright with Chromium, and walk the
// screens of a sample journey once in every language that is offered.
process.env.TZ = 'Europe/Berlin';
const fs = require('fs'), path = require('path'), assert = require('node:assert/strict');
const { execFileSync } = require('child_process');
const L = require('../src/l10n.js'), E = require('../src/engine.js'), D = E.D;

const here = (...p) => path.join(__dirname, '..', ...p);
const table = id => JSON.parse(fs.readFileSync(here('lang', id + '.json'), 'utf8'));
// The languages the app offers: the ones whose table is begun (the build only takes a table that is whole).
const OFFERED = L.LANGS.filter(l => l.id !== 'en' && Object.keys(table(l.id)).length);
const use = (id, t) => { t = t || table(id); const keys = Object.keys(t); L.use(id, keys, keys.map(k => t[k])); };

const ONLY = process.argv[2] || '';
let passed = 0, failed = 0;
async function test(name, fn) {
  if (ONLY && !name.includes(ONLY)) return;
  try { await fn(); passed++; console.log('  ok   ' + name); }
  catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + String(e && e.stack || e).split('\n').slice(0, 9).join('\n       ')); }
}

// Every text the app's data holds, as the screens show it: a new habit, quote or achievement has to be put into
// every language before this passes.
function dataTexts() {
  const out = [], add = s => { if (s != null && String(s).trim()) out.push(String(s).replace(/\s+/g, ' ').trim()); };
  const lines = t => { let n = 0; return String(t).replace(/ \/ /g, () => `<${++n}/>`); };
  const tag = t => { let n = 0; const st = []; return String(t).replace(/<(\/?)([a-z]+)[^>]*>/gi, (m, c, name) => { if (/^br$/i.test(name)) return `<${++n}/>`; if (c) return `</${st.pop()}>`; st.push(++n); return `<${n}>`; }); };
  for (const s of D.STATS) { add(s.name); add(s.short); add(s.line); add('+1 ' + s.name); }
  for (const q of D.QUIZ) { add(q.q); add(q.sub); q.a.forEach(add); }
  for (const p of D.PACE) add(p.name);
  for (const id in D.HABITS) { add(D.HABITS[id].name); add(D.HABITS[id].why); }
  for (const id in D.CLASSES) { add(D.CLASSES[id].name); add(D.CLASSES[id].line); }
  D.TIERS.forEach(add); D.RARITY.forEach(r => add(r.name));
  for (const s of D.SLOTS) { add(s.name); for (const t of D.TIERS.filter(Boolean)) add(t + ' ' + s.name.toLowerCase()); }
  for (const g of D.GEAR) add(g.name);
  for (const s of D.SHADOWS.concat(D.BOSSES)) { add(s.name); add(s.line); }
  for (const k in D.PLACES) { add(D.PLACES[k].name); add(D.PLACES[k].asks); add(D.PLACES[k].gives); }
  D.LEAGUE.forEach((l, i) => { add(l.name); if (i < D.LEAGUE.length - 1) for (const n of ['III', 'II', 'I']) add(l.name + ' ' + n); });
  for (const r of D.RIVALS) add(r.oath);
  for (const a of D.ACH) { add(a.name); add(a.desc); }
  for (const s of D.SUGGEST) { add(s.title); add(s.why); }
  for (const t of D.TIPS) { add(t.title); add(t.text); }
  for (const f of D.FOCUS) add(f.name);
  for (const c of D.CALM) { add(c.name); add(c.line); (c.say || []).forEach(x => add(x[1])); add(c.end); }
  for (const l of D.LIFTS) { add(l.name); add(l.line); l.moves.forEach(m => add(m[0].replace(' (sec)', ''))); }
  for (const f of D.FOODS) add(f[0]);
  for (const m of D.MOODS) add(m.name);
  for (const b of D.BOOKS) { add(b.who); add(b.title); add(b.year); b.ideas.forEach(x => { add(x[0]); add(x[1]); }); add(b.act); }
  for (const q of D.QUOTES) { add(lines(q.text)); add(q.who); add(q.book); }
  for (const k of ['privacy', 'credits']) for (const [h, ps] of D.LEGAL[k]) { add(h); ps.forEach(p => add(tag(p))); }
  return out;
}

(async () => {
  // ---------- the lookup ----------
  await test('English is never looked up', () => { L.use('en', ['Done'], ['x']); assert.equal(L.t('Done'), null); assert.equal(L.lang, 'en'); });
  await test('a text is found whole, with its numbers put back the language’s way', () => {
    use('tr', { 'Day {0}': '{0}. Gün', '{0} XP in all': 'Toplam {0} XP', 'Run {0} km': '{0} km koş' });
    assert.equal(L.t('Day 14'), '14. Gün');
    assert.equal(L.t('1,250 XP in all'), 'Toplam 1.250 XP');
    assert.equal(L.t('Run 2.5 km'), '2,5 km koş');
    assert.equal(L.t('Something else'), null);
    assert.deepEqual([...L.missing], ['Something else']);
  });
  await test('a number picks its word: one, few, many', () => {
    use('ru', { '{0} days': '{0} {0|день|дня|дней}' });
    assert.equal(L.t('1 days'), '1 день'); assert.equal(L.t('3 days'), '3 дня'); assert.equal(L.t('5 days'), '5 дней'); assert.equal(L.t('21 days'), '21 день');
  });
  await test('an open place is looked up by itself, and a name the player typed is kept as typed', () => {
    use('tr', { 'Done: {a}': 'Yapıldı: {a}', 'Read': 'Oku', 'Morning, {n}.': 'Günaydın, {n}.', 'Welcome back.': 'Tekrar hoş geldin.' });
    assert.equal(L.t('Done: Read'), 'Yapıldı: Oku');
    assert.equal(L.t('Morning, Read.'), 'Günaydın, Read.');
    assert.equal(L.t('Morning, Mika. Welcome back.'), 'Günaydın, Mika. Tekrar hoş geldin.', 'a name never swallows the next sentence');
  });
  await test('facts joined by a dot and sentences are looked up one by one', () => {
    use('tr', { 'Daily': 'Her gün', 'Easy': 'Kolay', 'Board cleared.': 'Liste tamam.', 'Rest well.': 'İyi dinlen.' });
    assert.equal(L.t('Daily · Easy'), 'Her gün · Kolay');
    assert.equal(L.t('Board cleared. Rest well.'), 'Liste tamam. İyi dinlen.');
    assert.equal(L.t('Board cleared. Something new.'), null, 'a paragraph is never half translated');
  });
  await test('dates are written the language’s way', () => {
    use('tr', { 'Day {0}': '{0}. Gün' });
    assert.equal(L.t('Wed 18 Mar'), '18 Mar Çar'); assert.equal(L.t('3 December 2026'), '3 Aralık 2026');
    use('ja', { 'Day {0}': '{0}日目' });
    assert.equal(L.t('3 December 2026'), '2026年12月3日');
  });
  await test('the phone’s language picks the app’s, and only one that is offered', () => {
    assert.equal(L.pick(['tr-TR', 'en-US']), 'tr'); assert.equal(L.pick(['nl-NL', 'tr-TR']), 'tr'); assert.equal(L.pick(['nl-NL']), 'en');
    assert.equal(L.pick(['pt-PT']), 'pt'); assert.equal(L.pick(['zh-Hans-CN']), 'zh'); assert.equal(L.pick(['zh-Hant-TW']), 'en', 'traditional characters get English, not the wrong script');
    assert.equal(L.pick(['de-DE', 'tr-TR'], id => id === 'tr'), 'tr', 'a language without a table is passed over');
  });

  // ---------- the tables ----------
  await test('at least Turkish is offered', () => assert.ok(OFFERED.some(l => l.id === 'tr'), 'lang/tr.json is empty'));
  for (const l of OFFERED) {
    await test(l.id + ': every text of the app’s data is in the table', () => {
      use(l.id);
      const lack = [...new Set(dataTexts().filter(s => L.lettered(L.plain(s).key) && L.t(s, true) == null))];
      assert.deepEqual(lack.slice(0, 12), [], lack.length + ' texts of src/data.js have no ' + l.name);
    });
    await test(l.id + ': the homonyms are told apart', () => {
      const t = table(l.id);
      for (const k of ['Hold [breath]', 'Read [done]', 'On [worn]', 'Done [close]', 'Today [tab]']) assert.ok(t[k], k + ' is missing');
    });
    await test(l.id + ': no translation is left in English by mistake', () => {
      // A long text that is the same as its English is almost always one that was pasted and never translated.
      const t = table(l.id), same = Object.keys(t).filter(k => t[k] === k && /[a-z]{4,} [a-z]{4,} [a-z]{4,}/.test(k));
      assert.deepEqual(same.slice(0, 8), []);
    });
    await test(l.id + ': the app’s name is never translated', () => {
      // The name stays in its own letters in every language, whichever name the app carries.
      const t = table(l.id), lost = [];
      for (const name of ['Better by Day', 'Logged In']) for (const k of Object.keys(t)) if (k.includes(name) && !t[k].includes(name)) lost.push(k.slice(0, 60));
      assert.deepEqual(lost, []);
    });
  }
  await test('the iPhone project lists exactly the languages that are offered', () => {
    execFileSync(process.execPath, [here('native', 'ci', 'languages.js'), 'check'], { stdio: 'pipe' });
  });

  // ---------- the page ----------
  let chromium = null;
// Since A-125 Tools is reached through Train (the rep counter's tab, which is the tools on a day with nothing to count) and
// the Journal through More, and the Lab is a folded row at the foot of Settings: a step that is not on screen goes through them.
const VIA = { 'tab:tools': 'tab:train', 'tab:journal': 'tab:more', 'lab:1': 'fold:lab' };
async function via(page, a) {
  if (!VIA[a] || await page.locator(`[data-act="${a}"]:visible`).count()) return true;
  await page.locator(`[data-act="${VIA[a]}"]:visible`).first().click(); await page.waitForTimeout(250);
  return !!(await page.locator(`[data-act="${a}"]:visible`).count());
}
  try { chromium = require('playwright').chromium; } catch (e) { console.log('  (Playwright is not here: the checks of the page were left out)'); }
  if (chromium && fs.existsSync(path.join(__dirname, '..', '..', 'dist', 'site', '66', 'index.html'))) {
    const serve = require('../../tests/serve.js');
    const site = await serve({ site: true }), browser = await chromium.launch();
    const NOW = new Date('2026-03-18T10:30:00');
    async function open(opt) {
      opt = opt || {};
      const ctx = await browser.newContext({ viewport: { width: opt.w || 390, height: opt.h || 844 }, hasTouch: true, isMobile: (opt.w || 390) < 700, timezoneId: 'Europe/Berlin', locale: opt.locale || 'en-GB', serviceWorkers: 'block' });
      await ctx.addInitScript(([lang, seen]) => { try { if (seen) localStorage.setItem('ascend66.lang.seen', '1'); if (lang && !localStorage.getItem('ascend66.lang.set')) { localStorage.setItem('ascend66.lang', lang); localStorage.setItem('ascend66.lang.set', '1'); } } catch (e) {} }, [opt.lang || '', !!opt.seen]);
      const page = await ctx.newPage(), lacks = [], errors = [];
      await page.clock.install({ time: NOW });
      page.on('console', m => { const t = m.text(); if (t.startsWith('L10N? ')) lacks.push(t.slice(6)); else if (m.type() === 'error') errors.push(t); });
      page.on('pageerror', e => errors.push('page error: ' + e.message));
      await page.goto(site.url + '66/'); await page.waitForSelector('html.ready');
      const rest = ms => page.waitForTimeout(ms || 350);
      const act = async (a, ms) => { if (await via(page, a)) await page.locator(`[data-act="${a}"]:visible`).first().click(); await rest(ms); };
      const back = async () => { await page.locator('.page [data-act="back"]').last().click(); await rest(); };
      const shut = async () => { await page.keyboard.press('Escape'); await rest(); };
      return { ctx, page, lacks, errors, rest, act, back, shut };
    }
    // What does not fit: a text on one line that is wider than its box or cut with an ellipsis, a word of the tab
    // bar wider than its tab, and a text pushed off the side of the screen, anywhere on the screen as it stands. Each is named by its place and its kind, so
    // what English itself cuts (a long task title) is known and not held against a language.
    const cramped = page => page.evaluate(() => {
      const out = [];
      for (const el of document.querySelectorAll('button, .seg, .pill, .tag, .lab, .eyebrow, .tab, .hc-box, h1, h2, h3, b, small, em, span, p')) {
        const cs = getComputedStyle(el), r = el.getBoundingClientRect();
        if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight || el.closest('[data-l10n-off]')) continue;
        if (r.right > innerWidth + 1 && el.closest('.wslot')) continue;                  // a dial's discs turn past the edge of the screen
        const name = (el.className && String(el.className).split(' ')[0]) || el.nodeName, said = el.textContent.trim().slice(0, 50);
        if (el.parentElement && el.parentElement.classList.contains('nv')) { if (r.width > el.parentElement.clientWidth - 2) out.push(['nav word', said]); continue; }
        if (r.right > innerWidth + 1 && r.left < innerWidth && !el.children.length && said) {   // pushed off the side of the screen
          let a = el.parentElement, rolls = false;
          for (; a && a !== document.body; a = a.parentElement) if (/auto|scroll/.test(getComputedStyle(a).overflowX)) { rolls = true; break; }
          if (!rolls) { out.push([name + ' off the screen', said]); continue; }
        }
        if (cs.whiteSpace !== 'nowrap' || cs.overflow === 'visible' && !el.closest('button')) continue;
        if (el.scrollWidth > el.clientWidth + 1) out.push([name + (cs.textOverflow === 'ellipsis' ? ' cut' : ''), said]);
      }
      return out;
    });
    // The walk through the screens of the sample journey, the same for every language.
    async function walk(lang) {
      const s = await open({ lang, seen: true }), tight = [];
      const look = async where => { for (const [kind, said] of await cramped(s.page)) tight.push([where + ' · ' + kind, said]); };
      await look('welcome');
      await s.act('obSample', 900); await s.rest(4300); await look('today');
      await s.page.locator('.task-in').first().click(); await s.rest(); await look('task'); await s.shut();
      await s.act('sheet:streak'); await look('streak'); await s.shut();
      await s.act('sheet:add'); await look('add'); await s.act('sheet:add:custom'); await look('own task'); await s.shut();
      await s.act('card', 1600); await s.rest(700); await look('card'); await s.shut();
      for (const p of ['hero', 'rating', 'ach']) { await s.act('page:' + p); await look(p); await s.back(); }
      await s.act('page:settings'); await look('settings');
      for (const p of ['profile', 'tasks', 'voice', 'lang']) { await s.act('page:' + p); await look(p); if (p === 'profile') { await s.act('page:face'); await look('face'); await s.back(); } await s.back(); }
      await s.back();
      for (const t of ['road', 'train', 'more', 'journal', 'league', 'tools']) { await s.act('tab:' + t); await s.rest(500); await look(t); }
      await s.act('tab:road'); await s.act('sheet:roadKey'); await look('road key'); await s.shut();
      await s.act('tab:home'); await s.act('hcTurn', 700); await s.act('page:insight'); await look('insight'); await s.back();   // Insight opens from the player card (A-117)
      await s.act('tab:tools'); await s.rest(500);
      await s.act('sheet:tlist'); await look('all tools'); await s.act('wpick:focus'); await look('focus'); await s.back();
      for (const p of ['calm', 'lift', 'counter', 'books', 'lock', 'fuel']) { await s.act('sheet:tlist'); await s.act('wpick:' + p); await look(p); if (p === 'counter') { await s.act('tab:tools'); await s.rest(500); } else await s.back(); }   // the counter is the Train tab (A-125)
      await s.ctx.close();
      return { errors: s.errors, lacks: [...new Set(s.lacks)], tight };
    }
    const english = new Set((await walk('en')).tight.map(t => t[0]));

    await test('a Turkish phone opens the app in Turkish, and the choice can be changed and is kept', async () => {
      const s = await open({ locale: 'tr-TR' });
      assert.equal(await s.page.getAttribute('html', 'lang'), 'tr');
      assert.equal((await s.page.locator('[data-act="obStart"]').innerText()).trim().toLocaleUpperCase('tr'), 'BAŞLA');
      await s.act('sheet:lang'); await s.act('lang:en');
      assert.equal(await s.page.getAttribute('html', 'lang'), 'en');
      assert.match(await s.page.locator('[data-act="obStart"]').innerText(), /begin/i);
      await s.act('lang:tr'); await s.shut();
      await s.page.reload(); await s.page.waitForSelector('html.ready');
      assert.equal(await s.page.getAttribute('html', 'lang'), 'tr', 'the choice outlives a reload');
      await s.ctx.close();
    });
    await test('an English phone is not touched', async () => {
      const s = await open({ seen: true });
      assert.equal(await s.page.getAttribute('html', 'lang'), 'en');
      assert.match(await s.page.locator('[data-act="obStart"]').innerText(), /begin/i);
      assert.deepEqual(s.lacks, []); assert.deepEqual(s.errors, []);
      await s.ctx.close();
    });
    await test('what the player typed stays as typed', async () => {
      const s = await open({ lang: 'tr' });
      await s.act('obStart', 500); await s.page.fill('#ob-name', 'Done'); await s.act('obNext');
      for (let i = 0; i < 11; i++) { await s.page.locator('.opt').first().click(); await s.rest(i === 10 ? 900 : 380); }
      await s.page.waitForSelector('.ob-rating', { timeout: 15000 });
      assert.match(await s.page.locator('.ob-rating .eyebrow').first().innerText(), /DONE/i, 'the name "Done" is a name, not the word');
      await s.ctx.close();
    });
    for (const l of OFFERED) {
      await test(l.id + ': no English is left on the screens, and every label fits', async () => {
        const w = await walk(l.id);
        assert.deepEqual(w.errors, []);
        assert.deepEqual(w.lacks.slice(0, 15), [], 'texts shown in English');
        // Each label once, with the first screen it was found on, so that one word of the tab bar is one line of the report.
        const tight = new Map();
        for (const [at, said] of w.tight.filter(t => !english.has(t[0]))) { const [where, kind] = at.split(' · '); if (!tight.has(kind + ': ' + said)) tight.set(kind + ': ' + said, where); }
        assert.deepEqual([...tight].map(([what, where]) => what + ' (' + where + ')').slice(0, 20), [], 'labels wider than their box');
      });
    }
    // The opening's questions must not scroll (tests/ui.test.js checks the English ones): longer answers in
    // another language are what would undo that, and the small phone is where it shows first.
    for (const l of OFFERED) {
      await test(l.id + ': every question of the opening fits a small phone without scrolling', async () => {
        const s = await open({ lang: l.id, w: 375, h: 667 });
        await s.act('obStart', 500); await s.page.fill('#ob-name', 'Mika'); await s.act('obNext');
        for (let i = 0; i < D.QUIZ.length; i++) {
          await s.page.waitForSelector(`[data-key="ob-quiz-${i}"]`);
          await s.page.waitForFunction(() => document.querySelector('.ob').getAnimations().every(a => a.playState !== 'running'));
          const over = await s.page.evaluate(() => { const v = document.getElementById('view'); return v.scrollHeight - v.clientHeight; });
          assert.ok(over <= 0, 'question ' + (i + 1) + ' is ' + over + ' px too tall');
          await s.page.locator('.opt').first().click(); await s.rest(i === D.QUIZ.length - 1 ? 300 : 420);
        }
        await s.ctx.close();
      });
    }
    await browser.close(); await site.close();
  }

  console.log('\n' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed ? 1 : 0);
})();
