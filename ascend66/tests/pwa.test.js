// Drives the installable form of Ascend 66 (dist/site/66) the way a phone does: served in its folder next to
// the first app, as on GitHub Pages, then kept for offline use by its own service worker, opened with the
// network gone, and replaced by a new deploy. It also checks that the two apps leave each other alone: two
// workers, two offline copies, two saves.
// Run after a build:   node ascend66/tests/pwa.test.js ["a part of a test's name"]
// Needs Playwright with Chromium. The clock is the real one here, because a service worker keeps its own time.
process.env.TZ = 'Europe/Berlin';
const fs = require('fs'), os = require('os'), path = require('path'), assert = require('node:assert/strict');
const { chromium } = require('playwright');
const serve = require('../../tests/serve.js');
const E = require('../src/engine.js');

const SITE = path.join(__dirname, '..', '..', 'dist', 'site');
const KEY = 'ascend66.v1', OLD_KEY = 'dailyquest.v2';
const QUIZ = { goal: 3, wake: 1, water: 0, move: 1, sleep: 1, phone: 1, read: 0, focus: 1, grit: 1, self: 1, pace: 1 };

const ONLY = process.argv[2] || '';
let passed = 0, failed = 0;
async function test(name, fn) {
  if (ONLY && !name.includes(ONLY)) return;
  try { await fn(); passed++; console.log('  ok   ' + name); }
  catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + String(e && e.stack || e).split('\n').slice(0, 7).join('\n       ')); }
}

(async () => {
  const site = await serve({ site: true }), BASE = new URL(site.url).pathname, BASE66 = BASE + '66/', URL66 = site.url + '66/';
  const browser = await chromium.launch();
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ascend66-pwa-'));
  const versionIn = file => (fs.readFileSync(file, 'utf8').match(/const VERSION = '([0-9a-f]+)'/) || [])[1];
  const V1 = versionIn(path.join(SITE, '66', 'sw.js')), FIRST = versionIn(path.join(SITE, 'sw.js'));
  assert.ok(V1 && FIRST, 'dist/site names no version. Run node build.js first.');
  assert.notEqual(V1, FIRST);

  // A deploy of a later version of Ascend 66: the built site again, with this app under another version.
  function deploy(version) {
    const dir = path.join(tmp, version);
    fs.cpSync(SITE, dir, { recursive: true });
    for (const f of ['sw.js', 'index.html']) fs.writeFileSync(path.join(dir, '66', f), fs.readFileSync(path.join(dir, '66', f), 'utf8').split(V1).join(version));
    return dir;
  }
  // A program that began today, so the app opens on its board and not on the poster.
  function save() { const S = E.fresh(31); S.name = 'Mika'; E.begin(S, QUIZ, ['water', 'read', 'wake', 'pushups'], {}, Date.now()); return S; }

  const open = [];
  async function start(opt) {
    opt = opt || {};
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true, timezoneId: 'Europe/Berlin', locale: 'en-GB' });
    open.push(ctx);
    if (opt.seed) await ctx.addInitScript(([key, json]) => { if (location.pathname.endsWith('/66/') && !localStorage.getItem(key)) localStorage.setItem(key, json); }, [KEY, JSON.stringify(opt.seed)]);
    const errors = [], loads = [];
    const tab = async url => {
      const page = await ctx.newPage();
      page.setDefaultTimeout(10000);
      page.on('pageerror', e => errors.push('page error: ' + e.message));
      page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_INTERNET_DISCONNECTED|ERR_CONNECTION/.test(m.text())) errors.push(m.text()); });
      page.on('framenavigated', f => { if (f === page.mainFrame()) loads.push(new URL(f.url()).pathname); });
      if (url !== null) { await page.goto(url || URL66); if (!url || url === URL66) await page.waitForSelector('html.ready'); } // the first app has no such mark
      return page;
    };
    return { ctx, tab, errors, loads, page: await tab(opt.url) };
  }
  async function done() { for (const c of open.splice(0)) await c.close().catch(() => {}); site.setRoot(SITE); site.setDown(false); site.missing.length = 0; }
  // The page is served by this app's own worker (not by the first app's, whose scope also covers this folder).
  const ours = page => page.waitForFunction(() => { const c = navigator.serviceWorker.controller; return !!c && c.scriptURL.endsWith('/66/sw.js') && window.AppShell.offline; }, null, { timeout: 20000 });
  const copies = page => page.evaluate(() => caches.keys());
  const saved = (page, key) => page.evaluate(k => localStorage.getItem(k), key || KEY);
  const becomes = (page, v) => page.waitForFunction(v => !!window.AppShell && window.AppShell.version === v && document.documentElement.classList.contains('ready'), v, { timeout: 20000 });
  const day = async page => Number(await page.getAttribute('h1.day b', 'data-roll'));
  // The first app's own opening: the trial that sets a starting rank.
  async function beginFirst(page) {
    await page.waitForSelector('#t-name');
    await page.fill('#t-name', 'Kai');
    await page.fill('#t-pushups', '18'); await page.fill('#t-situps', '25'); await page.fill('#t-squats', '30'); await page.fill('#t-run12', '1.8');
    await page.click('#layer [data-act="begin"]');
    await page.waitForSelector('.hud');
  }

  await test('the page carries what an iPhone and an Android phone need to install it', async () => {
    const { ctx, page, errors } = await start();
    const head = await page.evaluate(() => {
      const meta = n => (document.querySelector('meta[name="' + n + '"]') || {}).content, link = r => (document.querySelector('link[rel="' + r + '"]') || {}).href;
      return { viewport: meta('viewport'), capable: meta('apple-mobile-web-app-capable'), bar: meta('apple-mobile-web-app-status-bar-style'), title: meta('apple-mobile-web-app-title'), robots: meta('robots'), manifest: link('manifest'), touch: link('apple-touch-icon'), name: document.title };
    });
    assert.match(head.viewport, /viewport-fit=cover/);
    assert.equal(head.capable, 'yes');
    assert.equal(head.bar, 'black-translucent');
    assert.equal(head.title, 'Ascend 66');
    assert.equal(head.name, 'Ascend 66');
    assert.equal(head.robots, 'noindex');
    assert.ok(head.manifest.endsWith(BASE66 + 'manifest.webmanifest') && head.touch.endsWith(BASE66 + 'icons/apple-touch-icon.png'));
    const size = src => page.evaluate(async src => { const b = await createImageBitmap(await (await fetch(src)).blob()); return b.width + 'x' + b.height; }, src);
    assert.equal(await size(head.touch), '180x180');
    // An iPhone only shows a launch picture whose size is exactly its screen.
    const launch = await page.evaluate(() => Array.from(document.querySelectorAll('link[rel="apple-touch-startup-image"]'), l => ({ href: l.href, media: l.media })));
    assert.equal(launch.length, 13);
    for (const l of launch) {
      const [, w, h, r] = l.media.match(/device-width: (\d+)px\) and \(device-height: (\d+)px\) and \(-webkit-device-pixel-ratio: (\d)\)/);
      assert.equal(await size(l.href), w * r + 'x' + h * r, l.href);
    }
    await ours(page);
    const cdp = await ctx.newCDPSession(page);
    const man = await cdp.send('Page.getAppManifest');
    assert.deepEqual(man.errors, []);
    const m = JSON.parse(man.data), at = p => new URL(p, man.url).pathname;
    assert.equal(m.name, 'Ascend 66');
    assert.equal(at(m.start_url), BASE66, 'it opens on its own page, not on the first app');
    assert.equal(at(m.scope), BASE66);
    assert.equal(at(m.id), BASE66);
    assert.equal(m.display, 'standalone');
    for (const purpose of ['any', 'maskable']) for (const s of ['192x192', '512x512']) assert.ok(m.icons.some(i => i.purpose === purpose && i.sizes === s), purpose + ' icon ' + s);
    assert.deepEqual((await cdp.send('Page.getInstallabilityErrors')).installabilityErrors, []);
    assert.deepEqual(errors, []);
    assert.deepEqual(site.missing, []);
    await done();
  });

  await test('the app keeps a copy of itself and opens with the network gone', async () => {
    const { page, errors } = await start();
    await page.waitForSelector('.ob-welcome');
    await ours(page);
    assert.deepEqual(await copies(page), ['ascend66:' + BASE66 + ':' + V1]);
    const kept = await page.evaluate(async () => (await (await caches.open((await caches.keys())[0])).keys()).map(r => new URL(r.url).pathname));
    assert.ok(kept.includes(BASE66) && kept.includes(BASE66 + 'assets/hero.webp') && kept.includes(BASE66 + 'fonts/archivo-latin.woff2'));
    assert.ok(kept.every(p => p.startsWith(BASE66)), 'nothing of the first app is in this copy');
    site.setDown(true);
    await page.reload();
    await page.waitForSelector('html.ready');
    await page.waitForSelector('.ob-welcome');
    assert.equal(await page.evaluate(async () => { const b = await createImageBitmap(await (await fetch('assets/hero.webp')).blob()); return b.width > 100; }), true, 'the pictures come from the copy');
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.evaluate(() => document.fonts.check('900 20px Archivo')), true, 'and so do the fonts');
    await page.click('[data-act="obSample"]');
    await page.waitForSelector('h1.day');
    assert.equal(await day(page), 14);
    await page.click('[data-act="page:settings"]');
    assert.match(await page.textContent('.page.p-settings'), /Works offline/);
    assert.deepEqual(errors, []);
    await done();
  });

  await test('beside the first app: two workers, two copies and two saves, and both open offline', async () => {
    const { page, errors, loads } = await start({ url: site.url });
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    await beginFirst(page);
    const first = await saved(page, OLD_KEY);
    assert.ok(first, 'the first app has its save');
    assert.equal(await saved(page), null);

    // The first visit to the second app goes through the first app's worker, whose scope covers the folder.
    loads.length = 0;
    await page.goto(site.url + '66');                                       // typed without the slash at its end
    await page.waitForSelector('html.ready');
    assert.equal(new URL(page.url()).pathname, BASE66);
    await page.waitForSelector('.ob-welcome');
    await ours(page);
    await page.waitForTimeout(600);
    assert.deepEqual(loads.filter(p => p === BASE66), [BASE66], 'taking the page over does not reload it');
    assert.deepEqual((await copies(page)).sort(), ['ascend66:' + BASE66 + ':' + V1, 'ascend:' + BASE + ':' + FIRST].sort());
    assert.deepEqual((await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).map(r => new URL(r.scope).pathname))).sort(), [BASE, BASE66].sort());
    await page.click('[data-act="obSample"]');
    await page.waitForSelector('h1.day');
    assert.ok(await saved(page));
    assert.equal(await saved(page, OLD_KEY), first, 'the first app’s save is not touched');

    site.setDown(true);
    await page.reload();
    await page.waitForSelector('html.ready');
    assert.equal(await day(page), 14);
    await page.click('[data-act="page:settings"]');
    await page.click('.page.p-settings a.rowbtn');                          // "Open Ascend: Daily Quest"
    await page.waitForSelector('.hud');
    assert.equal(new URL(page.url()).pathname, BASE);
    assert.equal(await page.evaluate(() => navigator.serviceWorker.controller.scriptURL.endsWith('/66/sw.js')), false, 'the first app is still served by its own worker');
    assert.equal(await saved(page, OLD_KEY), first);
    await page.goto(URL66);
    await page.waitForSelector('html.ready');
    assert.equal(await day(page), 14);
    assert.deepEqual(errors, []);
    await done();
  });

  await test('a new version is offered while the app is in use, and switching to it keeps the save', async () => {
    const seed = save(), { page, errors } = await start({ seed });
    await page.waitForSelector('h1.day');
    await ours(page);
    await page.click('.list .task .check');                                 // the app is in use: a version that arrives now waits to be asked
    await page.waitForFunction(k => JSON.parse(localStorage.getItem(k)).xp > 0, KEY);
    const before = await saved(page);
    site.setRoot(deploy('f00dfeed01'));
    await page.click('[data-act="page:settings"]');
    await page.click('.page [data-act="appCheck"]');
    await page.waitForSelector('.page [data-act="appUpdate"]');
    assert.equal(await page.evaluate(() => window.AppShell.version), V1, 'nothing switches by itself');
    await page.click('.page [data-act="appUpdate"]');
    await becomes(page, 'f00dfeed01');
    await page.waitForSelector('h1.day');
    assert.equal(await saved(page), before);
    await ours(page);
    assert.deepEqual(await copies(page), ['ascend66:' + BASE66 + ':f00dfeed01'], 'the old copy is gone');
    await page.click('[data-act="page:settings"]');
    assert.match(await page.textContent('.page.p-settings'), /version f00dfeed01/);
    assert.deepEqual(errors, []);
    await done();
  });

  await test('a version that arrives while the app is opening simply appears, and the first app’s copy stays', async () => {
    const seed = save(), { ctx, tab, page, errors } = await start({ seed, url: site.url });
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    await page.goto(URL66);
    await page.waitForSelector('h1.day');
    await ours(page);
    const before = await saved(page);
    await page.close();
    site.setRoot(deploy('f00dfeed02'));
    const again = await tab(null);
    await again.goto(URL66);                                                // opened cold: the old copy shows first, then the new one takes over
    await becomes(again, 'f00dfeed02');
    await again.waitForSelector('h1.day');
    assert.equal(await saved(again), before);
    await ours(again);
    assert.deepEqual((await copies(again)).sort(), ['ascend66:' + BASE66 + ':f00dfeed02', 'ascend:' + BASE + ':' + FIRST].sort());
    assert.equal(ctx.pages().length, 1);
    assert.deepEqual(errors, []);
    await done();
  });

  await browser.close(); site.close();
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log('\n' + passed + ' passed, ' + failed + ' failed');
  if (failed) process.exitCode = 1;
})().catch(e => { console.error(e); process.exit(1); });
