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
// `opt.plugins` the plugins this build has, `opt.fail` the calls that are refused, as { 'Plugin.method': message },
// `opt.hang` the calls that are never answered, and `opt.files` what is in the app's folders at the start, as
// { 'LIBRARY/name': text }. The folders outlive a reload of the page, as they do on a phone: they are kept in the
// tab's session storage, which the page itself never uses.
function bridge(opt) {
  const calls = window.__calls = [];
  const files = window.__files = JSON.parse(sessionStorage.getItem('__files') || 'null') || Object.assign({}, opt.files);
  const keep = () => sessionStorage.setItem('__files', JSON.stringify(files));
  keep();
  window.Capacitor = {
    getPlatform: () => opt.platform,
    PluginHeaders: opt.plugins.map(name => ({ name, methods: [] })),
    nativePromise(plugin, method, options) {
      calls.push({ plugin, method, options, at: Date.now() });
      const what = plugin + '.' + method;
      if (opt.hang && opt.hang.includes(what)) return new Promise(() => {});
      const no = opt.fail && opt.fail[what];
      if (no) return Promise.reject(Object.assign(new Error(no), { code: 'ERR' }));
      if (plugin !== 'Filesystem') return Promise.resolve({});
      const at = options.directory + '/' + options.path, gone = () => Promise.reject(Object.assign(new Error('File does not exist'), { code: 'OS-PLUG-FILE-0008' }));
      if (method === 'writeFile') { files[at] = options.data; keep(); return Promise.resolve({ uri: 'file:///' + options.directory.toLowerCase() + '/' + options.path }); }
      if (method === 'readdir') return Promise.resolve({ files: Object.keys(files).filter(k => k.startsWith(at)).map(k => ({ name: k.slice(at.length), type: 'file' })) });
      if (method === 'readFile') return at in files ? Promise.resolve({ data: files[at] }) : gone();
      if (method === 'deleteFile') { if (!(at in files)) return gone(); delete files[at]; keep(); return Promise.resolve({}); }
      return Promise.resolve({});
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
    if (opt.platform) await ctx.addInitScript(bridge, { platform: opt.platform, plugins: opt.plugins, fail: opt.fail || null, hang: opt.hang || null, files: opt.files || null });
    // The save is put into web storage once, when the tab opens: a test may clear web storage and load the page again.
    if (opt.init) await ctx.addInitScript(opt.init[0], opt.init[1]);   // a stand-in for something the phone does, before the page runs
    if (opt.seed) await ctx.addInitScript(([key, json]) => { if (!sessionStorage.getItem('__seeded')) { sessionStorage.setItem('__seeded', '1'); localStorage.setItem(key, json); } }, [KEY, JSON.stringify(opt.seed)]);
    await ctx.addInitScript(() => { window.__buzz = []; navigator.vibrate = p => { window.__buzz.push(p); return true; }; });
    // A phone that clears the storage of a web view does it while the app is shut. Here the page is loaded again
    // with a mark set, and web storage is emptied before any of the page's scripts run (the page itself saves once
    // more as it is left, so emptying it before the reload would not last).
    await ctx.addInitScript(() => { if (sessionStorage.getItem('__cleared')) { sessionStorage.removeItem('__cleared'); localStorage.clear(); } });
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
  // Settings, Backup: its own page.
  async function backupPage(page) { await page.click('.page.p-settings [data-act="page:backup"]'); await page.waitForSelector('.page.p-backup'); await page.waitForTimeout(350); return page.textContent('.page.p-backup'); }
  // Erase everything, from Settings: the Start over page, its last card, and the red key held.
  async function erase(page) {
    await page.click('.page.p-settings [data-act="page:startover"]');
    await page.click('.page.p-startover [data-act="wipe"]');
    const k = page.locator('.sheet.s-sure:not(.out) [data-act="sureYes"]'); await k.waitFor(); await page.waitForTimeout(650);
    const b = await k.boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.waitForTimeout(1350); await page.mouse.up();
  }

  await test('the page runs from the app’s own folder: no worker, no manifest, nothing fetched from outside', async () => {
    const outside = [], { ctx, page, errors } = await start({ seed: null });
    ctx.on('request', r => { if (!r.url().startsWith(site.origin) && !/^(data|blob|about):/.test(r.url())) outside.push(r.url()); });
    await page.waitForSelector('.ob-welcome');
    const shell = await page.evaluate(() => ({ native: window.AppShell.native, ios: window.AppShell.ios, standalone: window.AppShell.standalone, offline: window.AppShell.offline, updateReady: window.AppShell.updateReady, canInstall: window.AppShell.canInstall, version: window.AppShell.version, built: window.AppShell.built }));
    assert.deepEqual({ native: shell.native, ios: shell.ios, standalone: shell.standalone, offline: shell.offline, updateReady: shell.updateReady, canInstall: shell.canInstall }, { native: 'ios', ios: true, standalone: true, offline: true, updateReady: false, canInstall: false });
    assert.match(shell.version, /^[0-9a-f]{10}$/);
    assert.equal(await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length), 0, 'the native app keeps no service worker');
    assert.equal(await page.locator('link[rel="manifest"]').count(), 0);
    assert.equal(await page.evaluate(async () => { const i = new Image(); i.src = 'assets/hero.webp'; await i.decode(); return i.naturalWidth > 100; }), true, 'the pictures are in the folder');
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.evaluate(() => document.fonts.check('900 20px Saira')), true, 'and so are the fonts');
    await page.click('[data-act="obSample"]');
    await page.waitForSelector('h1.day');
    await page.waitForTimeout(300);
    assert.deepEqual(outside, []);
    assert.deepEqual(site.missing, []);
    assert.deepEqual(errors, []);
    await done();
  });

  await test('the page’s security policy lets in what the app uses, and no other script and no fetch', async () => {
    const outside = [], { ctx, page, errors } = await start({ seed: null });
    ctx.on('request', r => { if (!r.url().startsWith(site.origin) && !/^(data|blob|about):/.test(r.url())) outside.push(r.url()); });
    const policy = await page.getAttribute('meta[http-equiv="Content-Security-Policy"]', 'content');
    assert.match(policy, /^default-src 'none'; script-src 'sha256-[A-Za-z0-9+/=]{44}' 'sha256-[A-Za-z0-9+/=]{44}';/);
    assert.match(policy, /connect-src 'none'/);
    // What the app itself uses: its pictures and fonts, and a photo the player adds, which becomes a blob: and then a data: picture.
    await page.waitForSelector('.ob-welcome');
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.evaluate(() => document.fonts.check('900 20px Saira') && document.fonts.check('400 16px Figtree')), true, 'the fonts');
    assert.equal(await page.evaluate(async () => {
      const shown = async src => { const i = new Image(); i.src = src; await i.decode(); return i.naturalWidth; };
      const c = document.createElement('canvas'); c.width = c.height = 8; c.getContext('2d').fillRect(0, 0, 8, 8);
      const blob = await new Promise(done => c.toBlob(done, 'image/png'));
      return [await shown('assets/hero.webp') > 100, await shown(URL.createObjectURL(blob)), await shown(c.toDataURL('image/jpeg', .8))].join(' ');
    }), 'true 8 8', 'a picture of the app, a blob: photo and a data: photo');
    await page.click('[data-act="obSample"]');
    await page.waitForSelector('h1.day');
    for (const tab of ['road', 'train', 'more', 'league', 'home']) { await page.click(`[data-act="tab:${tab}"]`); await page.waitForTimeout(150); }
    assert.deepEqual(errors, [], 'nothing the app uses is refused');
    // What it keeps out: a script that got into the page, code in an attribute, and any fetch.
    const kept = await page.evaluate(async () => {
      window.__ran = [];
      const s = document.createElement('script'); s.textContent = 'window.__ran.push("script")'; document.body.appendChild(s);
      const d = document.createElement('div'); d.innerHTML = '<img src="assets/hero.webp" onload="window.__ran.push(\'attribute\')">'; document.body.appendChild(d);
      await new Promise(done => setTimeout(done, 300));
      const fetched = await fetch('https://example.com/').then(() => 'fetched', () => 'refused');
      const own = await fetch('assets/hero.webp').then(() => 'fetched', () => 'refused');
      return { ran: window.__ran, fetched, own };
    });
    assert.deepEqual(kept, { ran: [], fetched: 'refused', own: 'refused' });
    assert.deepEqual(outside, []);
    // Each refusal is written into the log by the shell (the browser writes its own lines about it as well).
    await page.waitForTimeout(200);
    const ours = errors.filter(t => /^The page's security policy refused /.test(t));
    assert.deepEqual(Array.from(new Set(ours.map(t => t.split(':')[0].split(' ').pop()))).sort(), ['connect-src', 'script-src-attr', 'script-src-elem'], ours.join('\n'));
    assert.deepEqual(errors.filter(t => !ours.includes(t) && !/Content Security Policy/.test(t)), []);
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
    await page.waitForFunction(() => !document.querySelector('.mote, .task.hit'));   // the tick's own taps are over: the XP has landed and the card has folded away
    await page.waitForTimeout(800);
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
    assert.doesNotMatch(text, /Check for a new version|home screen|Works offline|this browser on this device/);
    assert.equal(await page.locator('.page.p-settings [data-act="appCheck"], .page.p-settings [data-act="appInstall"], .page.p-settings [data-act="appUpdate"]').count(), 0);
    assert.match(text, new RegExp('version ' + await page.evaluate(() => window.AppShell.version)));
    // The Backup page: no word of a browser, and one key that makes a file.
    assert.doesNotMatch(await backupPage(page), /browser/);
    await forget(page);
    await page.click('.page.p-backup [data-act="backupSave"]');
    await page.waitForFunction(() => (window.__calls || []).some(c => c.plugin === 'Share'));
    const [write] = (await calls(page, 'Filesystem')).filter(c => c.options.directory === 'CACHE'), [share] = await calls(page, 'Share');
    assert.equal(write.method, 'writeFile');
    assert.match(write.options.path, /^Logged-In-Day\d+-\d{1,2}[A-Z][a-z]{2}\d{4}\.json$/, 'the file is named for the day of the journey and the date');
    assert.equal(write.options.directory, 'CACHE');
    assert.equal(write.options.encoding, 'utf8');
    const kept = JSON.parse(write.options.data);
    assert.equal(kept.app, 'ascend66');
    assert.equal(kept.state.name, 'Mika', 'the file holds the save');
    assert.ok(E.load(JSON.stringify(kept.state)), 'and the save in it can be read back');
    assert.equal(share.method, 'share');
    assert.deepEqual(share.options.files, ['file:///cache/' + write.options.path]);
    // The page itself says so: the card tells the day a file was made (no note on top of the page that says it).
    await page.waitForFunction(() => /Backup file made today/.test(document.querySelector('.page.p-backup .bkcard').textContent));
    assert.deepEqual(errors, []);
    await done();
  });

  await test('closing the share sheet is not an error, and a file that cannot be written says so', async () => {
    let { page, errors } = await start({ fail: { 'Share.share': 'Share canceled' } });
    await page.waitForSelector('h1.day');
    await settings(page); await backupPage(page);
    await page.click('.page.p-backup [data-act="backupSave"]');
    await page.waitForFunction(() => (window.__calls || []).some(c => c.plugin === 'Share'));
    await page.waitForTimeout(300);
    assert.doesNotMatch(await toasts(page), /could not|handed over/);
    assert.equal(await page.locator('.page.p-backup .aim.bad').count(), 0, 'a closed share sheet is not an error');
    assert.match(await page.textContent('.page.p-backup .bkcard'), /No backup file yet/, 'and no file is counted as made');
    assert.deepEqual(errors, []);
    await done();
    ({ page, errors } = await start({ fail: { 'Filesystem.writeFile': 'No space left' } }));
    await page.waitForSelector('h1.day');
    await settings(page); await backupPage(page);
    await page.click('.page.p-backup [data-act="backupSave"]');
    await page.waitForFunction(() => /could not be made/.test((document.querySelector('.page.p-backup .aim.bad') || {}).textContent));
    assert.deepEqual(await calls(page, 'Share'), [], 'nothing is shared when the file was not written');
    assert.deepEqual(errors, []);
    await done();
  });

  await test('a build without the plugins, or the page outside the app, still works', async () => {
    let { page, errors } = await start({ plugins: [] });                    // the bridge is there, the plugins are not
    await page.waitForSelector('h1.day');
    // The backup comes first: the first tick of a day opens a reward window a moment later, and that window
    // would lie over Settings just as the button is pressed.
    await settings(page); await backupPage(page);
    await page.click('.page.p-backup [data-act="backupSave"]');
    await page.waitForFunction(() => /could not be made/.test((document.querySelector('.page.p-backup .aim.bad') || {}).textContent));
    assert.equal(await page.locator('.page.p-backup [data-act="backupCopy"]').count(), 1, 'the backup as text is still offered');
    await page.click('.page.p-backup [data-act="back"]');
    await page.waitForSelector('.page.p-backup', { state: 'detached' });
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

  // ----- the second copy of the save, in the app's own files -----
  const A = 'LIBRARY/ascend66-save-a.json', B = 'LIBRARY/ascend66-save-b.json';
  const copies = async page => { const f = await page.evaluate(() => window.__files); const read = k => { try { const m = JSON.parse(f[k]); return Object.assign(m, { state: E.load(m.save) }); } catch (e) { return f[k] == null ? null : 'broken'; } }; return { a: read(A), b: read(B) }; };
  const written = async page => (await calls(page, 'Filesystem')).filter(c => c.method === 'writeFile' && c.options.directory === 'LIBRARY');
  // A copy as the app writes it: the save as loading it gives it back (the app only ever writes a save it has loaded).
  const copy = (n, state) => JSON.stringify({ n, save: JSON.stringify(E.load(JSON.stringify(state))) });
  const named = name => { const S = save(); S.name = name; return S; };
  // Waits until the newer of the two copies holds a tick.
  const tickKept = page => page.waitForFunction(() => { const all = Object.keys(window.__files).filter(k => /ascend66-save/.test(k)).map(k => { try { return JSON.parse(window.__files[k]); } catch (e) { return null; } }).filter(Boolean).sort((x, y) => y.n - x.n); return !!all.length && JSON.parse(all[0].save).xp > 0; });
  const libraryWrites = n => window.__calls.filter(c => c.method === 'writeFile' && c.options.directory === 'LIBRARY').length > n;

  await test('every save is also written into the app’s own files, two files in turn, and not more often than needed', async () => {
    const { page, errors } = await start();
    await page.waitForSelector('h1.day');
    await page.waitForFunction(k => window.__files[k], A);                  // the save of the start, a moment after it
    let c = await copies(page);
    assert.ok(Math.abs(c.a.n - Date.now()) < 60000, 'the number of a copy is the time it was written'); assert.equal(c.a.state.name, 'Mika'); assert.equal(c.b, null);
    const firstNumber = c.a.n;
    const first = (await written(page))[0];
    assert.deepEqual([first.options.path, first.options.encoding], ['ascend66-save-a.json', 'utf8']);
    assert.ok((await calls(page, 'Filesystem'))[0].method === 'readdir', 'the folder is listed before anything is read or written');
    assert.deepEqual((await calls(page, 'Filesystem')).filter(c => c.method === 'readFile'), [], 'and a file that is not there is not asked for');
    // a tick is a new save: it goes to the other file, with the next number, and the first file stays as it was
    await page.click('.list .task .check');
    await page.waitForFunction(k => window.__files[k], B);
    c = await copies(page);
    assert.ok(c.b.n > firstNumber); assert.ok(c.b.state.xp > 0, 'the copy holds the tick'); assert.equal(c.a.n, firstNumber); assert.equal(c.a.state.xp, 0);
    await page.waitForTimeout(1800);                                        // whatever the tick still set off is written
    // three changes in a row are one write: the sound switch, pressed three times
    await page.evaluate(() => document.querySelectorAll('.modal [data-act="closeModal"]').forEach(b => b.click()));
    await page.waitForSelector('.modal', { state: 'detached' });
    await settings(page);
    const before = (await written(page)).length;
    for (let i = 0; i < 3; i++) await page.click('.page.p-settings [data-act="set:sound"]');
    await page.waitForFunction(libraryWrites, before);
    await page.waitForTimeout(1800);
    const after = await written(page);
    assert.equal(after.length, before + 1, 'three saves in a row are written once');
    assert.equal(E.load(JSON.parse(after[after.length - 1].options.data).save).settings.sound, false, 'and it is the last of them');
    // a save that says nothing new is not written again; when the app leaves the screen a new one is written at once
    await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
    await page.waitForTimeout(300);
    assert.equal((await written(page)).length, before + 1, 'leaving with nothing new writes nothing');
    await page.evaluate(() => document.querySelector('.page.p-settings [data-act="set:sound"]').click());
    await page.waitForFunction(libraryWrites, before + 1, { timeout: 600 });
    c = await copies(page);
    assert.equal([c.a, c.b].sort((x, y) => y.n - x.n)[0].state.settings.sound, true);
    assert.deepEqual(errors, []);
    await done();
  });

  await test('when the phone has cleared web storage, the save comes back from the app’s files', async () => {
    let { page, errors, said } = await start();
    await page.waitForSelector('h1.day');
    await page.click('.list .task .check');
    await tickKept(page);
    assert.deepEqual(said.filter(t => /took its save back/.test(t)), [], 'a start with its save in place takes nothing back');
    const xp = await page.evaluate(k => JSON.parse(localStorage.getItem(k)).xp, KEY);
    await page.evaluate(() => sessionStorage.setItem('__cleared', '1'));    // what a phone short of space does to a web view
    await page.reload();
    await page.waitForSelector('html.ready');
    await page.waitForSelector('h1.day');                                   // the board, not the poster of a new install
    assert.equal(await page.locator('.ob-welcome').count(), 0);
    assert.equal(await page.evaluate(k => JSON.parse(localStorage.getItem(k)).xp, KEY), xp, 'the tick is still there');
    assert.equal(said.filter(t => /Ascend 66 took its save back from the app's own files/.test(t)).length, 1, 'and the app says so once in the log');
    assert.deepEqual(errors, []);
    await done();
    // the higher number is the newer copy
    // (the newer one carries a number from a clock that ran a year ahead: the next number is still higher)
    const ahead = Date.now() + 365 * 864e5;
    ({ page, errors } = await start({ seed: null, files: { [A]: copy(ahead, named('Newer')), [B]: copy(7, named('Older')) } }));
    await page.waitForSelector('h1.day');
    assert.equal(await page.evaluate(k => JSON.parse(localStorage.getItem(k)).name, KEY), 'Newer');
    await page.waitForTimeout(1900);
    assert.deepEqual(await written(page), [], 'what was just read is not written again');
    await page.click('.list .task .check');                                 // the next save takes the older file and a higher number
    await page.waitForFunction(k => { try { return JSON.parse(window.__files[k]).n > 7; } catch (e) { return false; } }, B);
    const both = await copies(page);
    assert.equal(both.a.n, ahead); assert.equal(both.b.n, ahead + 1); assert.equal(both.b.state.name, 'Newer'); assert.ok(both.b.state.xp > 0);
    assert.deepEqual(errors, []);
    await done();
    // a file the phone stopped in the middle of is passed over for the whole one
    ({ page, errors } = await start({ seed: null, files: { [A]: copy(8, named('Newer')).slice(0, 300), [B]: copy(7, named('Older')) } }));
    await page.waitForSelector('h1.day');
    assert.equal(await page.evaluate(k => JSON.parse(localStorage.getItem(k)).name, KEY), 'Older');
    assert.deepEqual(errors, []);
    await done();
    // nothing usable there: a new install
    ({ page, errors } = await start({ seed: null, files: { [A]: 'not a save', [B]: JSON.stringify({ n: 3, save: '{"app":"another"}' }) } }));
    await page.waitForSelector('.ob-welcome');
    assert.equal(await page.evaluate(k => localStorage.getItem(k), KEY), null);
    assert.deepEqual(errors, []);
    await done();
  });

  await test('a phone that does not answer, or refuses, does not keep the app from opening', async () => {
    const t0 = Date.now();
    let { page, errors } = await start({ seed: null, hang: ['Filesystem.readdir'], files: { [A]: copy(4, named('Unreached')) } });
    await page.waitForSelector('.ob-welcome');
    const took = Date.now() - t0;
    assert.ok(took < 6000, 'it opened after ' + took + ' ms');
    assert.deepEqual(errors, []);
    await done();
    ({ page, errors } = await start({ seed: null, fail: { 'Filesystem.readdir': 'No such directory' } }));
    await page.waitForSelector('.ob-welcome');
    await page.click('[data-act="obSample"]');                              // and saving goes on working without the copy
    await page.waitForSelector('h1.day');
    await page.waitForTimeout(1800);
    assert.ok(await page.evaluate(k => !!localStorage.getItem(k), KEY));
    assert.deepEqual(errors, []);
    await done();
    // with a save in place, erasing everything still comes to its end
    ({ page, errors } = await start({ hang: ['Filesystem.readdir'] }));
    await page.waitForSelector('h1.day');
    await settings(page);
    await erase(page);
    await page.waitForSelector('.ob-welcome', { timeout: 6000 });
    assert.equal(await page.evaluate(k => localStorage.getItem(k), KEY), null);
    assert.deepEqual(errors, []);
    await done();
  });

  await test('erasing everything erases the copy too, and the Lab’s clock does not get into it', async () => {
    let { page, errors } = await start();
    await page.waitForSelector('h1.day');
    await page.waitForFunction(k => window.__files[k], A);
    // the Lab moves the clock ahead in a sandbox: the copy stays the save as it really is
    await settings(page);
    await page.click('.page.p-settings [data-act="fold:lab"]');
    await page.click('.page.p-settings [data-act="lab:1"]');
    await page.waitForSelector('.sheet.s-sure [data-act="sureYes"]'); await page.waitForTimeout(650);   // it asks first
    await page.click('.sheet.s-sure [data-act="sureYes"]');
    await page.waitForFunction(k => JSON.parse(localStorage.getItem(k)).settings.shift > 0, KEY);
    await page.waitForTimeout(1900);
    const c = await copies(page);
    for (const m of [c.a, c.b]) if (m) assert.ok(!m.state.settings.shift, 'no copy holds the moved clock');
    assert.deepEqual(errors, []);
    await done();
    ({ page, errors } = await start());
    await page.waitForSelector('h1.day');
    await page.waitForFunction(k => window.__files[k], A);
    await settings(page);
    await erase(page);
    await page.waitForSelector('.ob-welcome');
    await page.waitForFunction(() => !Object.keys(window.__files).some(k => /ascend66-save/.test(k)));
    await page.waitForTimeout(1900);                                        // and nothing that was still waiting writes it back
    assert.deepEqual(Object.keys(await page.evaluate(() => window.__files)).filter(k => /ascend66-save/.test(k)), []);
    await page.reload();
    await page.waitForSelector('html.ready');
    await page.waitForSelector('.ob-welcome');                              // still a new install after the next start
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

  await test('the app carries two recorded voices: a sample plays on the Voice page, the choice is kept, and a session speaks in it', async () => {
    const heard = [], { ctx, page, errors } = await start();
    ctx.on('response', r => { const m = /\/voice\/([a-z0-9-]+)\.mp3$/.exec(r.url()); if (m && r.status() < 300) heard.push(m[1]); });
    await page.waitForSelector('h1.day');
    const book = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'voice', 'voices.json'), 'utf8'));
    assert.deepEqual(await page.evaluate(() => Object.keys(window.AppShell.voices).sort()), Object.keys(book.clips).sort(), 'the shell lists every clip');
    for (const id of Object.keys(book.clips)) assert.equal(fs.statSync(path.join(APP, 'voice', id + '.mp3')).size, book.clips[id].bytes, id + ' is in the folder');
    assert.match(await page.getAttribute('meta[http-equiv="Content-Security-Policy"]', 'content'), /media-src 'self' capacitor:/);
    await settings(page);
    assert.equal((await page.textContent('.page.p-settings [data-act="page:voice"] .end')).trim(), 'Maren', 'Settings names the voice');
    await page.click('.page.p-settings [data-act="page:voice"]');
    await page.waitForSelector('.page.p-voice');
    assert.deepEqual(await page.locator('.page.p-voice .vrow b').allTextContents(), ['Maren', 'Edmund', 'Phone’s own voice']);
    assert.equal(await page.getAttribute('.page.p-voice .vrow.picked [role="radio"]', 'aria-checked'), 'true');
    await page.click('.page.p-voice [data-act="voicePlay:m"]');
    await page.waitForSelector('.page.p-voice [data-act="voicePlay:m"].playing');
    await page.waitForFunction(() => !document.querySelector('.vplay.playing'), null, { timeout: 12000 });   // a sample ends by itself
    assert.ok(heard.includes('m-hello'), 'the sample came from the app’s folder');
    assert.doesNotMatch(await toasts(page), /could not be played/);
    await page.click('.page.p-voice [data-act="voicePick:m"]');
    await page.waitForSelector('.page.p-voice [data-key="v-m"].picked');
    assert.equal(await page.evaluate(k => JSON.parse(localStorage.getItem(k)).settings.voiceWho, KEY), 'm', 'the choice is saved');
    await page.click('.page.p-voice [data-act="back"]');
    await page.waitForFunction(() => !document.querySelector('.page.p-voice'));
    assert.equal((await page.textContent('.page.p-settings [data-act="page:voice"] .end')).trim(), 'Edmund');
    await page.click('.page.p-settings [data-act="back"]');
    await page.waitForFunction(() => !document.querySelector('.page'));
    // A session: the first line a moment after the bell, in the chosen voice.
    await page.click('[data-act="tab:train"]'); if (await page.locator('[data-act="tab:tools"]:visible').count()) await page.click('[data-act="tab:tools"]');
    await page.click('[data-act="sheet:tlist"]'); await page.click('.sheet [data-act="wpick:calm"]');
    await page.click('.page.p-calm [data-act="caStart:box"]');
    await page.waitForSelector('.calmrun');
    for (let i = 0; i < 50 && heard.filter(h => h === 'm-box-0').length < 2; i++) await page.waitForTimeout(100);   // fetched in the tap, then played
    assert.ok(heard.includes('m-box-0'), 'the line is spoken by Edmund: ' + heard.join(' '));
    assert.equal(await page.textContent('#ca-say'), book.clips['m-box-0'].text, 'and shown as it is spoken');
    assert.ok(!heard.some(h => h.startsWith('f-')), 'no clip of the other voice was fetched');
    await page.click('.page.p-calm [data-act="caStop"]');
    assert.deepEqual(site.missing, []);
    assert.deepEqual(errors, []);
    await done();
  });

  await test('a clip that will not play is read by the phone’s own voice, so a session is never silent', async () => {
    const { ctx, page, errors } = await start();
    await ctx.route('**/voice/*.mp3', r => r.abort());
    await page.waitForSelector('h1.day');
    await page.evaluate(() => { window.__said = []; speechSynthesis.speak = u => { window.__said.push(u.text); }; speechSynthesis.cancel = () => {}; });
    await page.click('[data-act="tab:train"]'); if (await page.locator('[data-act="tab:tools"]:visible').count()) await page.click('[data-act="tab:tools"]');
    await page.click('[data-act="sheet:tlist"]'); await page.click('.sheet [data-act="wpick:calm"]');
    await page.click('.page.p-calm [data-act="caStart:box"]');
    await page.waitForSelector('.calmrun');
    await page.waitForFunction(() => window.__said.length > 0, null, { timeout: 8000 });
    assert.deepEqual(await page.evaluate(() => window.__said), [require('../src/data.js').CALM[0].say[0][1]], 'the first line, once');
    await page.click('.page.p-calm [data-act="caStop"]');
    assert.deepEqual(errors.filter(t => !/Failed to load resource/.test(t)), []);
    await done();
  });

  // A phone's video, as far as the page can tell: an iPhone plays HEVC (this Chromium may not), and play() either starts the
  // loop at once or is refused, as Low Power Mode refuses a video that no tap started.
  function video(o) {
    const M = HTMLMediaElement.prototype;
    window.__loop = { plays: 0, pauses: 0 };
    M.canPlayType = t => (/hvc1/.test(t) ? 'probably' : '');
    Object.defineProperty(M, 'paused', { configurable: true, get() { return !this.__on; } });
    M.play = function () {
      window.__loop.plays++;
      if (o.refuse) return Promise.reject(new DOMException('The request is not allowed by the user agent', 'NotAllowedError'));
      this.__on = true; this.dispatchEvent(new Event('playing')); return Promise.resolve();
    };
    M.pause = function () { if (this.__on) window.__loop.pauses++; this.__on = false; this.dispatchEvent(new Event('pause')); };
  }
  const D66 = require('../src/data.js');

  await test('the boss’s own loop plays over its painting on the Road: muted, never a play button, only while it can be seen, and still under Reduce Motion', async () => {
    const book = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'motion', 'motion.json'), 'utf8'));
    assert.deepEqual(Object.keys(book.loops).sort(), D66.BOSSES.flatMap(b => [b.art, b.art + '-w']).sort(), 'every boss has its loop, and its wide one for the open Duo');
    for (const [id, l] of Object.entries(book.loops)) assert.equal(fs.statSync(path.join(APP, 'motion', id + '.mp4')).size, l.bytes, id + ' is in the folder');
    const seed = save(); seed.seen.walk = 1;
    const { page, errors } = await start({ seed, init: [video, { refuse: false }] });
    await page.waitForSelector('h1.day');
    assert.deepEqual(await page.evaluate(() => window.AppShell.loops), Object.keys(book.loops).sort(), 'the shell lists every loop');
    await page.click('[data-act="tab:road"]');
    const v = '.tabview.t-road .rmap .msky video.mloop';
    await page.waitForSelector(v);
    assert.deepEqual(await page.$eval(v, e => [e.getAttribute('src'), e.muted, e.hasAttribute('playsinline'), e.loop, e.autoplay, e.controls]),
      ['motion/boss-king.mp4', true, true, true, false, false], 'the Comfort King’s loop, muted, inline and looping, started by the page and never by autoplay');
    const sky = () => page.evaluate(() => ({ cls: ['sky-live', 'sky-set', 'sky-off', 'sky-still'].filter(c => document.documentElement.classList.contains(c)), on: !document.querySelector('.mloop').paused,
      shown: getComputedStyle(document.querySelector('.mloop')).opacity, push: document.querySelector('.rmap .mart').getAnimations()[0].playState }));
    await page.evaluate(() => { document.getElementById('view').scrollTop = 0; });
    await page.waitForFunction(() => document.documentElement.classList.contains('sky-set'));
    assert.deepEqual((await sky()).cls, ['sky-live', 'sky-set']);
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.mloop')).opacity === '1');   // its fade in is over
    assert.equal(await page.$eval('.rmap .msky .mlight', e => getComputedStyle(e).display), 'none', 'once the loop is in, the light drawn by the page makes way');
    // Scrolled away from the painting (all but a strip of it under the Road's header), the loop and the sky hold; back, they go on.
    await page.evaluate(() => { const w = document.getElementById('view'); w.scrollTop = w.scrollHeight; });
    await page.waitForFunction(() => document.documentElement.classList.contains('sky-off'));
    assert.deepEqual(await sky(), { cls: ['sky-live', 'sky-set', 'sky-off'], on: false, shown: '1', push: 'paused' });
    await page.evaluate(() => { document.getElementById('view').scrollTop = 0; });
    await page.waitForFunction(() => !document.documentElement.classList.contains('sky-off') && !document.querySelector('.mloop').paused);
    // Under the Key, the same.
    await page.click('[data-act="sheet:roadKey"]'); await page.waitForSelector('.sheet .roadkey');
    await page.waitForFunction(() => document.querySelector('.mloop').paused);
    assert.equal((await sky()).push, 'paused');
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.documentElement.classList.contains('covered'));
    await page.waitForFunction(() => !document.querySelector('.mloop').paused);
    // Across the open Duo the boss's wide painting fills the screen, and its wide loop plays over it (A-109); folded again,
    // its own painting and loop come back.
    await page.setViewportSize({ width: 890, height: 626 });
    await page.waitForSelector('.tabview.t-road .rmap.across');
    await page.waitForFunction(() => { const e = document.querySelector('.rmap .mloop'); return e && e.getAttribute('src') === 'motion/boss-king-w.mp4' && !e.paused; });
    assert.match(await page.$eval('.rmap .mart .pic', e => getComputedStyle(e).backgroundImage), /assets\/boss-king-w\.webp/);
    const wideLoop = await page.$('.rmap .mloop');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForSelector('.tabview.t-road .rmap:not(.across)');
    await page.evaluate(() => { document.getElementById('view').scrollTop = 0; });      // folded, the map opens where the player stands, below the painting
    await page.waitForFunction(() => { const e = document.querySelector('.rmap .mloop'); return e && e.getAttribute('src') === 'motion/boss-king.mp4' && !e.paused; });
    // The wide loop, now off the page, has let go of its file (PERF-26).
    assert.deepEqual(await wideLoop.evaluate(e => [e.isConnected, e.getAttribute('src')]), [false, null]);
    // Under Reduce Motion the still painting shows, and nothing plays.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForFunction(() => document.querySelector('.mloop').paused);
    assert.equal(await page.$eval(v, e => getComputedStyle(e).display), 'none');
    // Another tab: the Road's marks go with it.
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.click('[data-act="tab:home"]'); await page.waitForSelector('.tabview.t-home');
    assert.deepEqual(await page.evaluate(() => ['sky-live', 'sky-set', 'sky-off', 'sky-still'].filter(c => document.documentElement.classList.contains(c))), []);
    assert.deepEqual(errors, []);
    await done();
  });

  await test('a phone that will not play the boss’s loop (Low Power Mode) shows the still painting, and its whole sky holds still', async () => {
    const seed = save(); seed.seen.walk = 1;
    const { page, errors } = await start({ seed, init: [video, { refuse: true }] });
    await page.waitForSelector('h1.day');
    await page.click('[data-act="tab:road"]');
    await page.waitForFunction(() => document.documentElement.classList.contains('sky-still'));
    assert.deepEqual(await page.evaluate(() => [getComputedStyle(document.querySelector('.mloop')).opacity, document.querySelector('.rmap .mart').getAnimations()[0].playState, document.querySelector('.rmap .mlight').getAnimations()[0].playState, window.__loop.plays]),
      ['0', 'paused', 'paused', 1], 'the loop stays out of sight, the painting holds, and the page asks only once');
    await page.click('[data-act="sheet:roadKey"]'); await page.waitForSelector('.sheet .roadkey');
    await page.keyboard.press('Escape'); await page.waitForFunction(() => !document.documentElement.classList.contains('covered'));
    assert.equal(await page.evaluate(() => window.__loop.plays), 1, 'and does not ask again on every draw');
    assert.deepEqual(errors, []);
    await done();
  });

  await browser.close(); site.close();
  console.log('\n' + passed + ' passed, ' + failed + ' failed');
  if (failed) process.exitCode = 1;
})().catch(e => { console.error(e); process.exit(1); });
