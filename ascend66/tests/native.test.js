// Drives the page as the native app carries it (dist/native66): the same page, with native.js as its shell.
// The native side is played by a stand-in for window.Capacitor that writes down every call, so these checks
// show what the page asks the phone for. They do not show an iPhone or an Android phone doing it: that is
// what the builds on GitHub are for.
// Run after a build:   node ascend66/tests/native.test.js ["a part of a test's name"]
// Needs Playwright with Chromium.
process.env.TZ = 'Europe/Berlin';
const fs = require('fs'), path = require('path'), assert = require('node:assert/strict');
const { chromium } = require('playwright');
const serve = require('../../tests/serve.js');
const E = require('../src/engine.js');

const APP = path.join(__dirname, '..', '..', 'dist', 'native66');
const KEY = 'ascend66.v1';
const QUIZ = { goal: 3, wake: 1, water: 0, move: 1, sleep: 1, phone: 1, read: 0, focus: 1, grit: 1, self: 1, pace: 1 };

const ONLY = process.argv[2] || '';
let passed = 0, failed = 0;
async function test(name, fn) {
  if (ONLY && !name.includes(ONLY)) return;
  try { await fn(); passed++; console.log('  ok   ' + name); }
  catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + String(e && e.stack || e).split('\n').slice(0, 7).join('\n       ')); }
}

// What the native app puts into the page before its scripts run. `opt.platform` is 'ios' or 'android',
// `opt.plugins` the plugins this build has, `opt.fail` the calls that are refused, as { 'Plugin.method': message }.
function bridge(opt) {
  const calls = window.__calls = [];
  window.Capacitor = {
    getPlatform: () => opt.platform,
    PluginHeaders: opt.plugins.map(name => ({ name, methods: [] })),
    nativePromise(plugin, method, options) {
      calls.push({ plugin, method, options, at: Date.now() });
      const no = opt.fail && opt.fail[plugin + '.' + method];
      if (no) return Promise.reject(Object.assign(new Error(no), { code: 'ERR' }));
      return Promise.resolve(plugin === 'Filesystem' && method === 'writeFile' ? { uri: 'file:///cache/' + options.path } : {});
    },
  };
}

(async () => {
  assert.ok(fs.existsSync(path.join(APP, 'index.html')), 'dist/native66 is missing. Run node build.js first.');
  const site = await serve({ site: true, root: APP });
  const browser = await chromium.launch();
  // A program that began today, so the app opens on its board and not on the poster.
  function save() { const S = E.fresh(31); S.name = 'Mika'; E.begin(S, QUIZ, ['water', 'read', 'wake', 'pushups'], {}, Date.now()); return S; }

  const open = [];
  async function start(opt) {
    opt = Object.assign({ platform: 'ios', plugins: ['Haptics', 'Filesystem', 'Share'], seed: save() }, opt);
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true, timezoneId: 'Europe/Berlin', locale: 'en-GB' });
    open.push(ctx);
    if (opt.platform) await ctx.addInitScript(bridge, { platform: opt.platform, plugins: opt.plugins, fail: opt.fail || null });
    if (opt.seed) await ctx.addInitScript(([key, json]) => { if (!localStorage.getItem(key)) localStorage.setItem(key, json); }, [KEY, JSON.stringify(opt.seed)]);
    await ctx.addInitScript(() => { window.__buzz = []; navigator.vibrate = p => { window.__buzz.push(p); return true; }; });
    const errors = [], said = [], page = await ctx.newPage();
    page.setDefaultTimeout(10000);
    page.on('pageerror', e => errors.push('page error: ' + e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); else if (m.type() === 'log') said.push(m.text()); });
    await page.goto(site.url);
    await page.waitForSelector('html.ready');
    return { ctx, page, errors, said };
  }
  async function done() { for (const c of open.splice(0)) await c.close().catch(() => {}); site.missing.length = 0; }
  const calls = (page, plugin) => page.evaluate(p => (window.__calls || []).filter(c => !p || c.plugin === p), plugin || '');
  const forget = page => page.evaluate(() => { (window.__calls || []).length = 0; window.__buzz.length = 0; });
  const toasts = page => page.textContent('#toasts');
  async function settings(page) { await page.click('[data-act="page:settings"]'); await page.waitForSelector('.page.p-settings'); return page.textContent('.page.p-settings'); }

  await test('the page runs from the app’s own folder: no worker, no manifest, nothing fetched from outside', async () => {
    const outside = [], { ctx, page, errors } = await start({ seed: null });
    ctx.on('request', r => { if (!r.url().startsWith(site.origin) && !/^(data|blob|about):/.test(r.url())) outside.push(r.url()); });
    await page.waitForSelector('.ob-welcome');
    const shell = await page.evaluate(() => ({ native: window.AppShell.native, ios: window.AppShell.ios, standalone: window.AppShell.standalone, offline: window.AppShell.offline, updateReady: window.AppShell.updateReady, canInstall: window.AppShell.canInstall, version: window.AppShell.version, built: window.AppShell.built }));
    assert.deepEqual({ native: shell.native, ios: shell.ios, standalone: shell.standalone, offline: shell.offline, updateReady: shell.updateReady, canInstall: shell.canInstall }, { native: 'ios', ios: true, standalone: true, offline: true, updateReady: false, canInstall: false });
    assert.match(shell.version, /^[0-9a-f]{10}$/);
    assert.equal(await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length), 0, 'the native app keeps no service worker');
    assert.equal(await page.locator('link[rel="manifest"]').count(), 0);
    assert.equal(await page.evaluate(async () => { const b = await createImageBitmap(await (await fetch('assets/hero.webp')).blob()); return b.width > 100; }), true, 'the pictures are in the folder');
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.evaluate(() => document.fonts.check('900 20px Archivo')), true, 'and so are the fonts');
    await page.click('[data-act="obSample"]');
    await page.waitForSelector('h1.day');
    await page.waitForTimeout(300);
    assert.deepEqual(outside, []);
    assert.deepEqual(site.missing, []);
    assert.deepEqual(errors, []);
    await done();
  });

  await test('on an iPhone a tick is felt through the phone’s own haptics, and not at all when vibration is off', async () => {
    const { page, errors } = await start();
    await page.waitForSelector('h1.day');
    // switched off first: nothing is asked of the phone
    await settings(page);
    await page.click('.page.p-settings [data-act="set:haptic"]');
    await page.waitForFunction(k => JSON.parse(localStorage.getItem(k)).settings.haptic === false, KEY);
    await forget(page);
    await page.click('.page.p-settings [data-act="set:sound"]');
    await page.waitForTimeout(200);
    assert.deepEqual(await calls(page, 'Haptics'), [], 'switched off means no haptics');
    // switched on again, the switch itself answers with a tap
    await page.click('.page.p-settings [data-act="set:haptic"]');
    await page.waitForFunction(() => (window.__calls || []).some(c => c.plugin === 'Haptics'));
    assert.deepEqual((await calls(page, 'Haptics')).map(c => [c.method, c.options]), [['impact', { style: 'MEDIUM' }]]);
    await page.click('.page.p-settings [data-act="back"]');
    await page.waitForSelector('.page.p-settings', { state: 'detached' });
    await forget(page);
    await page.click('.list .task .check');
    await page.waitForFunction(k => JSON.parse(localStorage.getItem(k)).xp > 0, KEY);
    await page.waitForTimeout(400);                                         // a pattern plays out over a few hundred milliseconds
    const felt = await calls(page, 'Haptics');
    assert.ok(felt.length >= 1, 'a haptic was asked for');
    for (const c of felt) { assert.equal(c.method, 'impact'); assert.ok(['LIGHT', 'MEDIUM', 'HEAVY'].includes(c.options.style), JSON.stringify(c.options)); }
    assert.deepEqual(await page.evaluate(() => window.__buzz), [], 'the browser’s vibration is not used beside it');
    // a list of buzzes and pauses becomes one tap per buzz, at the moment each would start
    await forget(page);
    await page.evaluate(() => window.AppShell.haptic([60, 40, 120]));
    await page.waitForTimeout(250);
    const two = await calls(page, 'Haptics');
    assert.deepEqual(two.map(c => c.options.style), ['HEAVY', 'HEAVY']);
    assert.ok(two[1].at - two[0].at >= 80, 'the second tap waits for the first buzz and the pause');
    assert.deepEqual(errors, []);
    await done();
  });

  await test('on Android the same buzz keeps its length', async () => {
    const { page, errors } = await start({ platform: 'android' });
    await page.waitForSelector('h1.day');
    assert.equal(await page.evaluate(() => window.AppShell.native + ' ' + window.AppShell.ios), 'android false');
    await forget(page);
    await page.evaluate(() => window.AppShell.haptic(30));
    assert.deepEqual((await calls(page, 'Haptics')).map(c => [c.method, c.options]), [['vibrate', { duration: 30 }]]);
    assert.deepEqual(errors, []);
    await done();
  });

  await test('Settings speaks of an installed app, and a backup file goes to the share sheet', async () => {
    const { page, errors } = await start();
    await page.waitForSelector('h1.day');
    const text = await settings(page);
    assert.match(text, /Installed app/);
    assert.match(text, /lives in this app on this device/);
    assert.doesNotMatch(text, /Check for a new version|home screen|Works offline|this browser on this device/);
    assert.equal(await page.locator('.page.p-settings [data-act="appCheck"], .page.p-settings [data-act="appInstall"], .page.p-settings [data-act="appUpdate"]').count(), 0);
    assert.match(text, new RegExp('version ' + await page.evaluate(() => window.AppShell.version)));
    await forget(page);
    await page.click('.page.p-settings [data-act="backupSave"]');
    await page.waitForFunction(() => (window.__calls || []).some(c => c.plugin === 'Share'));
    const [write] = await calls(page, 'Filesystem'), [share] = await calls(page, 'Share');
    assert.equal(write.method, 'writeFile');
    assert.match(write.options.path, /^ascend66-\d{4}-\d{2}-\d{2}\.json$/);
    assert.equal(write.options.directory, 'CACHE');
    assert.equal(write.options.encoding, 'utf8');
    const kept = JSON.parse(write.options.data);
    assert.equal(kept.app, 'ascend66');
    assert.equal(kept.state.name, 'Mika', 'the file holds the save');
    assert.ok(E.load(JSON.stringify(kept.state)), 'and the save in it can be read back');
    assert.equal(share.method, 'share');
    assert.deepEqual(share.options.files, ['file:///cache/' + write.options.path]);
    await page.waitForFunction(() => /handed over/.test(document.querySelector('#toasts').textContent));
    assert.deepEqual(errors, []);
    await done();
  });

  await test('closing the share sheet is not an error, and a file that cannot be written says so', async () => {
    let { page, errors } = await start({ fail: { 'Share.share': 'Share canceled' } });
    await page.waitForSelector('h1.day');
    await settings(page);
    await page.click('.page.p-settings [data-act="backupSave"]');
    await page.waitForFunction(() => (window.__calls || []).some(c => c.plugin === 'Share'));
    await page.waitForTimeout(300);
    assert.doesNotMatch(await toasts(page), /could not be saved|handed over/);
    assert.deepEqual(errors, []);
    await done();
    ({ page, errors } = await start({ fail: { 'Filesystem.writeFile': 'No space left' } }));
    await page.waitForSelector('h1.day');
    await settings(page);
    await page.click('.page.p-settings [data-act="backupSave"]');
    await page.waitForFunction(() => /could not be saved/.test(document.querySelector('#toasts').textContent));
    assert.deepEqual(await calls(page, 'Share'), [], 'nothing is shared when the file was not written');
    assert.deepEqual(errors, []);
    await done();
  });

  await test('a build without the plugins, or the page outside the app, still works', async () => {
    let { page, errors } = await start({ plugins: [] });                    // the bridge is there, the plugins are not
    await page.waitForSelector('h1.day');
    // The backup comes first: the first tick of a day opens a reward window a moment later, and that window
    // would lie over Settings just as the button is pressed.
    await settings(page);
    await page.click('.page.p-settings [data-act="backupSave"]');
    await page.waitForFunction(() => /could not be saved/.test(document.querySelector('#toasts').textContent));
    assert.equal(await page.locator('.page.p-settings [data-act="backupCopy"]').count(), 1, 'the backup as text is still offered');
    await page.click('.page.p-settings [data-act="back"]');
    await page.waitForSelector('.page.p-settings', { state: 'detached' });
    await page.click('.list .task .check');
    await page.waitForFunction(k => JSON.parse(localStorage.getItem(k)).xp > 0, KEY);
    assert.deepEqual(await calls(page), [], 'nothing is asked of a plugin the build does not have');
    assert.ok((await page.evaluate(() => window.__buzz)).length >= 1, 'the browser’s vibration is used instead');
    assert.deepEqual(errors, []);
    await done();
    ({ page, errors } = await start({ platform: null }));                   // no bridge at all
    await page.waitForSelector('h1.day');
    assert.equal(await page.evaluate(() => window.AppShell.native), 'web');
    await page.click('.list .task .check');
    await page.waitForFunction(k => JSON.parse(localStorage.getItem(k)).xp > 0, KEY);
    assert.deepEqual(errors, []);
    await done();
  });

  await test('the app says once in the log that it is up, with its version, the platform and its plugins', async () => {
    let { page, said } = await start({ platform: 'android', plugins: ['Haptics', 'Share'] });
    await page.waitForSelector('h1.day');
    await page.click('[data-act="page:settings"]');                         // more of the page is drawn; the line is not said again
    await page.waitForSelector('.page.p-settings');
    const version = await page.evaluate(() => window.AppShell.version);
    assert.deepEqual(said.filter(t => /is up/.test(t)), ['Ascend 66 is up: version ' + version + ', android, with Haptics, Share']);
    await done();
    ({ page, said } = await start({ plugins: [] }));
    await page.waitForSelector('h1.day');
    assert.equal(said.filter(t => /is up/.test(t)).length, 1);
    assert.match(said.find(t => /is up/.test(t)), /, ios, with no native plugins$/);
    await done();
  });

  await browser.close(); site.close();
  console.log('\n' + passed + ' passed, ' + failed + ' failed');
  if (failed) process.exitCode = 1;
})().catch(e => { console.error(e); process.exit(1); });
