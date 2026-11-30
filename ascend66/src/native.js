// ---------- The shell of the native app (iPhone and Android), in the place pwa.js has on the web site. ----------
// Inside the native app the page is one of the app's own files. There is nothing to install, no offline copy
// to keep and no new version to fetch: a new version is a new build of the app. So this shell answers those
// questions once, and adds what a phone gives an app and not a web page: the phone's own haptics (an iPhone
// has no vibration for web pages at all) and the share sheet for a backup file (a page inside an app cannot
// start a download).
//
// The native side is reached through window.Capacitor, the bridge the app puts into the page before any of
// its scripts run. Calls go through the bridge's own nativePromise(plugin, method, options), so the page
// carries no library for it. A plugin that the build of the app does not have is simply not used.
(() => {
  const VERSION = '/*VERSION*/', BUILT = '/*BUILT*/';
  const cap = window.Capacitor || null;
  const platform = cap && typeof cap.getPlatform === 'function' ? cap.getPlatform() : 'web';   // 'ios' or 'android'; 'web' when the page is opened outside the app
  const has = name => !!(cap && typeof cap.nativePromise === 'function' && Array.isArray(cap.PluginHeaders) && cap.PluginHeaders.some(h => h && h.name === name));
  const call = (plugin, method, options) => has(plugin) ? cap.nativePromise(plugin, method, options || {}) : Promise.reject(new Error(plugin + ' is not part of this build'));

  // One buzz. An iPhone has no motor to run for a number of milliseconds: it has taps of three weights.
  const hit = ms => (platform === 'android' ? call('Haptics', 'vibrate', { duration: ms }) : call('Haptics', 'impact', { style: ms <= 10 ? 'LIGHT' : ms <= 30 ? 'MEDIUM' : 'HEAVY' })).catch(() => {});

  window.AppShell = {
    version: VERSION, built: BUILT,
    native: platform,                       // which native app this is; the web site's shell has no such field
    ios: platform === 'ios',
    standalone: true, offline: true,        // it is an installed app, and everything it shows is inside it
    updateReady: false, canInstall: false,  // new versions come as a new build of the app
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
    // Says 'saved', 'declined' when the sheet was closed without choosing, or 'failed'.
    async saveFile(name, text) {
      try {
        const file = await call('Filesystem', 'writeFile', { path: name, data: text, directory: 'CACHE', encoding: 'utf8' });
        await call('Share', 'share', { title: name, files: [file.uri] });
        return 'saved';
      } catch (e) {
        return /cancel/i.test(String(e && e.message || e)) ? 'declined' : 'failed';
      }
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
