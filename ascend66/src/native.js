// ---------- The shell of the native app (iPhone and Android), in the place pwa.js has on the web site. ----------
// Inside the native app the page is one of the app's own files. There is nothing to install, no offline copy
// to keep and no new version to fetch: a new version is a new build of the app. So this shell answers those
// questions once, and adds what a phone gives an app and not a web page: the phone's own haptics (an iPhone
// has no vibration for web pages at all), the share sheet for a backup file (a page inside an app cannot
// start a download) and a second copy of the save in the app's own files.
//
// The native side is reached through window.Capacitor, the bridge the app puts into the page before any of
// its scripts run. Calls go through the bridge's own nativePromise(plugin, method, options), so the page
// carries no library for it. A plugin that the build of the app does not have is simply not used.
(() => {
  const VERSION = '/*VERSION*/', BUILT = '/*BUILT*/';
  // The page's security policy (native.html) refuses any script but the page's own and any fetch. Whatever it
  // refuses is written into the phone's log as an error, so the builds on GitHub notice a picture or a font it
  // keeps out, which on the phone would only be missing.
  document.addEventListener('securitypolicyviolation', e => console.error('The page\'s security policy refused ' + (e.effectiveDirective || e.violatedDirective) + ': ' + String(e.blockedURI || '(no address)').slice(0, 80)));
  const cap = window.Capacitor || null;
  const platform = cap && typeof cap.getPlatform === 'function' ? cap.getPlatform() : 'web';   // 'ios' or 'android'; 'web' when the page is opened outside the app
  const has = name => !!(cap && typeof cap.nativePromise === 'function' && Array.isArray(cap.PluginHeaders) && cap.PluginHeaders.some(h => h && h.name === name));
  const call = (plugin, method, options) => has(plugin) ? cap.nativePromise(plugin, method, options || {}) : Promise.reject(new Error(plugin + ' is not part of this build'));

  // One buzz. An iPhone has no motor to run for a number of milliseconds: it has taps of three weights.
  const hit = ms => (platform === 'android' ? call('Haptics', 'vibrate', { duration: ms }) : call('Haptics', 'impact', { style: ms <= 10 ? 'LIGHT' : ms <= 30 ? 'MEDIUM' : 'HEAVY' })).catch(() => {});

  // ---------- a second copy of the save, in the app's own files ----------
  // The page keeps its save in web storage, which belongs to the web view, and a phone may clear a web view's
  // storage without asking. The app's own folder it leaves alone. So every save is also written there, and
  // the page asks for it at the start when web storage comes up empty.
  // Two files take turns, each with a number that only goes up: if the phone stops in the middle of writing
  // one, the other is still whole, and the higher number says which is newer. The number is the time of the
  // write, or one more than the last number where the phone's clock was set back. A file is only read after
  // the folder was listed and has it, because a call that fails is written into the phone's log as an error.
  // No call is waited for longer than LONG, so a phone that does not answer holds up nothing after it.
  const FILES = ['ascend66-save-a.json', 'ascend66-save-b.json'], DIR = 'LIBRARY', SOON = 1500, PATIENCE = 2500, LONG = 8000;
  let seen = null, count = 0, turn = 0, waiting = null, last = null, timer = 0;
  let line = Promise.resolve();                                  // one file at a time, in the order asked
  const next = job => (line = line.then(job, job).catch(() => {}));
  const after = (ms, value) => new Promise(done => setTimeout(done, ms, value));
  const ask = (method, options) => Promise.race([call('Filesystem', method, options), after(LONG).then(() => { throw new Error('no answer'); })]);
  const listed = () => ask('readdir', { path: '', directory: DIR }).then(r => FILES.filter(path => (r && r.files || []).some(f => (f && f.name || f) === path)));
  const whole = r => { try { const m = JSON.parse(r.data); return m && typeof m.save === 'string' && m.n > 0 ? m : null; } catch (e) { return null; } };
  // Reads what is there, once: sets the count and whose turn it is, and answers the newest save as text, or null.
  const look = () => seen || (seen = listed()
    .then(there => Promise.all(FILES.map(path => there.includes(path) ? ask('readFile', { path, directory: DIR, encoding: 'utf8' }).then(whole, () => null) : null)))
    .then(found => {
      const newest = found[0] && found[1] ? (found[0].n >= found[1].n ? 0 : 1) : found[0] ? 0 : found[1] ? 1 : -1;
      if (newest < 0) return null;
      count = found[newest].n; turn = 1 - newest; last = found[newest].save;
      return last;
    }, () => null));
  const write = () => {
    clearTimeout(timer); timer = 0;
    next(() => look().then(() => {
      const text = waiting, n = Math.max(count + 1, Date.now());
      waiting = null;
      if (text == null || text === last) return;
      return ask('writeFile', { path: FILES[turn], data: JSON.stringify({ n, save: text }), directory: DIR, encoding: 'utf8' })
        .then(() => { count = n; turn = 1 - turn; last = text; });
    }));
  };

  window.AppShell = {
    version: VERSION, built: BUILT,
    native: platform,                       // which native app this is; the web site's shell has no such field
    ios: platform === 'ios',
    standalone: true, offline: true,        // it is an installed app, and everything it shows is inside it
    updateReady: false, canInstall: false,  // new versions come as a new build of the app
    voices: /*VOICES*/,                      // the recorded voice clips in voice/ and their lengths in seconds (filled in by the build)
    loops: /*LOOPS*/,                        // the bosses that have their own loop in motion/ (filled in by the build)
    onChange() {},
    async check() { return 'current'; },
    update() {},
    async install() { return false; },

    // The page's vibration patterns, as a web page gives them to navigator.vibrate: a number of milliseconds,
    // or a list that alternates buzz and pause. Each buzz becomes one native haptic at the moment it would start.
    haptic(pattern) {
      if (!has('Haptics')) { try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (e) {} return; }
      let at = 0;
      (Array.isArray(pattern) ? pattern : [pattern]).forEach((ms, i) => {
        ms = Number(ms) || 0;
        if (i % 2 === 0 && ms > 0) { if (at) setTimeout(hit, at, ms); else hit(ms); }
        at += ms;
      });
    },

    // Gives the person a file through the phone's share sheet (Save to Files, AirDrop, Mail and so on).
    // Says 'saved', 'copied' when Copy was chosen (no file was kept), 'declined' when the sheet was closed without
    // choosing, or 'failed'.
    async saveFile(name, text) {
      try {
        const file = await call('Filesystem', 'writeFile', { path: name, data: text, directory: 'CACHE', encoding: 'utf8' });
        const r = await call('Share', 'share', { title: name, files: [file.uri] });
        return /CopyToPasteboard/i.test(String(r && r.activityType || '')) ? 'copied' : 'saved';   // Copy keeps no file
      } catch (e) {
        return /cancel/i.test(String(e && e.message || e)) ? 'declined' : 'failed';
      }
    },

    // The second copy of the save. keep(text) is called with every save and writes a moment later, or at once
    // when the app is leaving the screen. kept() answers the newest copy, or null when there is none or the
    // phone does not answer in time: the app must open either way. forget() removes it, for "erase everything".
    keep(text) {
      if (!has('Filesystem') || typeof text !== 'string') return;
      waiting = text;
      if (document.hidden) write(); else if (!timer) timer = setTimeout(write, SOON);
    },
    kept() {
      if (!has('Filesystem')) return Promise.resolve(null);
      return Promise.race([look(), after(PATIENCE, null)]);
    },
    forget() {
      if (!has('Filesystem')) return Promise.resolve();
      clearTimeout(timer); timer = 0; waiting = null; last = null;
      return Promise.race([next(() => listed().then(there => Promise.all(there.map(path => ask('deleteFile', { path, directory: DIR }))))), after(PATIENCE)]);
    },
  };

  // One line in the phone's log when the first screen is up: the version, the platform and which of the three
  // native plugins this build of the app carries. The machine that builds the app starts it and looks for
  // this line, which is how a build is known to really open and not only to compile.
  const root = document.documentElement;
  const up = () => {
    if (!root.classList.contains('ready')) return false;
    console.log('Ascend 66 is up: version ' + VERSION + ', ' + platform + ', with ' + (['Haptics', 'Filesystem', 'Share'].filter(has).join(', ') || 'no native plugins'));
    return true;
  };
  if (!up()) { const seen = new MutationObserver(() => { if (up()) seen.disconnect(); }); seen.observe(root, { attributes: true, attributeFilter: ['class'] }); }
})();
