// Builds Ascend 66 in both of its forms from the files in src/. Run: node ascend66/build.js
// (node build.js at the top of the repository writes the rest of dist/ and then runs this.)
//
//   dist/site/66/      The installable web app, served by GitHub Pages at .../66/. The top of the site forwards here.
//   dist/native66/     The same page as the native app carries it: the web folder of the Capacitor project in native/.
//   dist/artifact66/   The same page as a Claude Artifact takes it, published with the pictures in assets/.
//
// It stops if the page asks for a picture or an icon that does not exist, or if the site would miss a file.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { execFileSync } = require('child_process');
const here = (...f) => path.join(__dirname, ...f), top = (...f) => path.join(__dirname, '..', ...f);
const read = f => fs.readFileSync(here(f), 'utf8');
const list = (dir, ext) => fs.readdirSync(here(dir)).filter(f => f.endsWith(ext)).sort();
const D = require('./src/data.js');

// Fills the placeholders of a template in one pass, so text that was put in is never searched again.
function fillIn(name, template, parts) {
  const seen = new Set();
  const out = template.replace(/\/\*[A-Z]+\*\/|<!--[A-Z]+-->/g, mark => {
    if (!(mark in parts)) return mark;
    seen.add(mark);
    return parts[mark];
  });
  for (const mark of Object.keys(parts)) if (!seen.has(mark)) throw new Error(name + ' has no ' + mark + ' placeholder');
  return out;
}

// The page is one script: what the app knows, its rules, then the screens in the order they build on each other.
const UI = ['core', 'i18n', 'look', 'onboard', 'home', 'arcs', 'pages', 'road', 'league', 'tools', 'main'];
const cut = f => read(f).split('if (typeof module')[0].trimEnd();
const app = [cut('src/data.js'), cut('src/engine.js'), cut('src/l10n.js'), '(() => {\n"use strict";\n' + UI.map(f => read('src/ui/' + f + '.js').trimEnd()).join('\n\n') + '\n})();'].join('\n\n');
// The screens share one scope, so a name declared twice or a slip of the pen stops the build here, not in the browser.
try { new (require('vm').Script)(app, { filename: 'ascend66-app.js' }); }
catch (e) { const at = /ascend66-app\.js:(\d+)/.exec(e.stack || ''), n = at ? Number(at[1]) : 0; throw new Error('the page script does not parse: ' + e.message + (n ? '\n  near: ' + app.split('\n').slice(Math.max(0, n - 2), n + 1).join('\n        ').slice(0, 600) : '')); }
const css = list('src/css', '.css').map(f => read('src/css/' + f).trimEnd()).join('\n\n');
// A token of the look is set once. A second `--name` in :root would quietly take the place of the first: a colour by a length, say.
{
  const tokens = ((/:root\s*\{([\s\S]*?)\n\}/.exec(css) || ['', ''])[1]).replace(/\/\*[\s\S]*?\*\//g, ''), seen = new Set(), twice = [];
  for (const m of tokens.matchAll(/(?:^|[;\s])(--[a-z0-9-]+)\s*:/g)) { if (seen.has(m[1])) twice.push(m[1]); seen.add(m[1]); }
  if (!seen.size) throw new Error('the styles have no :root block of tokens');
  if (twice.length) throw new Error('set twice in :root, so the second quietly replaces the first: ' + twice.join(', '));
}
// ---------- the other languages ----------
// lang/<code>.json maps each English text to its translation (src/l10n.js says how a text is looked up). The page
// carries them as data beside its script: the English texts once, then one list of translations per language in the
// same order, so a language costs its own words and nothing more. They are data blocks, not scripts: nothing in them
// runs, and the page reads only the one it shows. A table that does not fit its English text stops the build.
const L = require('./src/l10n.js');
const langs = {}, langKeys = [];
{
  const seen = new Set(), bad = [];
  const marks = s => (s.match(/<\/?\d+\/?>/g) || []).sort().join(' ');
  for (const l of L.LANGS) {
    if (l.id === 'en') continue;
    if (!fs.existsSync(here('lang', l.id + '.json'))) { bad.push('lang/' + l.id + '.json is missing'); continue; }
    const t = JSON.parse(read('lang/' + l.id + '.json'));
    if (!Object.keys(t).length) continue;                                               // not begun: the app does not offer it
    langs[l.id] = t;
    for (const [k, v] of Object.entries(t)) {
      if (!seen.has(k)) { seen.add(k); langKeys.push(k); }
      if (typeof v !== 'string' || !v.trim()) { bad.push(l.id + ': "' + k.slice(0, 60) + '" has no translation'); continue; }
      // A translation may leave out a part with its own look, but not invent one, and each number it names has to be in the English.
      const have = new Set(k.match(/<\/?\d+\/?>|\{(?:\d+|[a-z])\}/g) || []);
      for (const m of v.match(/<\/?\d+\/?>|\{(?:\d+|[a-z])(?:\|[^{}]*)?\}/g) || []) { const x = m.replace(/\|[^{}]*\}$/, '}'); if (!have.has(x)) bad.push(l.id + ': "' + k.slice(0, 60) + '" is translated with ' + x + ', which the English does not have'); }
      const open = (v.match(/<\d+>/g) || []).length, shut = (v.match(/<\/\d+>/g) || []).length;
      if (open !== shut) bad.push(l.id + ': "' + k.slice(0, 60) + '" opens ' + open + ' parts and closes ' + shut);
    }
  }
  // A language is offered whole or not at all. The first table that is begun (Turkish, which the owner reads) says
  // which texts the app has: every other table must hold each of them. A table may hold more: the lines of a text
  // that another branch has reworded and that is not gathered yet. Those are left out of the page and named here.
  const first = Object.keys(langs)[0];
  if (first) {
    langKeys.length = 0; langKeys.push(...Object.keys(langs[first]));
    for (const id of Object.keys(langs)) {
      const lack = langKeys.filter(k => !(k in langs[id]));
      if (lack.length) bad.push(id + ': ' + lack.length + ' texts of lang/' + first + '.json are missing, the first: "' + lack[0].slice(0, 60) + '"');
      const more = Object.keys(langs[id]).filter(k => !(k in langs[first])).length;
      if (more) console.log('lang/' + id + '.json holds ' + more + ' texts that lang/' + first + '.json does not have (kept for a branch that is not gathered yet, left out of the page).');
    }
  }
  if (bad.length) throw new Error('language problems:\n  ' + bad.slice(0, 40).join('\n  ') + (bad.length > 40 ? '\n  and ' + (bad.length - 40) + ' more' : ''));
}
const dataBlock = (id, value) => '<script type="application/json" id="l10n-' + id + '">' + JSON.stringify(value).replace(/</g, '\\u003c') + '</script>';
const langBlocks = [dataBlock('keys', langKeys)].concat(Object.keys(langs).map(id => dataBlock(id, langKeys.map(k => langs[id][k] || '')))).join('\n');
const body = read('src/body.html').trimEnd() + '\n' + langBlocks;

// ---------- every picture and icon the page asks for has to exist ----------
const have = new Set(list('assets', '.webp').map(f => f.slice(0, -5)));
const problems = [];
const wanted = new Set();
for (const m of (app + css).matchAll(/assets\/([a-z0-9-]+)\.webp/g)) wanted.add(m[1]);
for (const h of Object.values(D.HABITS)) wanted.add(h.art);
for (const c of Object.values(D.CLASSES)) wanted.add(c.art);
for (const b of D.BOOKS) wanted.add(b.art);
for (const l of D.LIFTS) wanted.add(l.art);
for (const n of Object.keys(D.EXTRA_ART).concat(D.CLASSIC_ART)) wanted.add(n);           // the painting picker of a task
for (const a of D.ACH) wanted.add('a-' + a.id);                                         // the icon of each achievement
for (const q of D.QUOTES) { const n = 'q-' + String(q.id + 1).padStart(2, '0'); wanted.add(n); wanted.add(n + '-s'); }   // the painting of each card, and its small copy
for (const b of D.BOSSES) { wanted.add(b.art); wanted.add(b.art + '-s'); wanted.add(b.art + '-w'); }   // the painting of each boss, its small copy and its wide one (the open Duo)
for (const m of app.matchAll(/\bart\(\s*'([a-z0-9-]+)'/g)) wanted.add(m[1]);
const faces = Number((read('src/engine.js').match(/const FACES = (\d+)/) || [0, 1])[1]);   // every level scene is painted once for each hero
for (const n of Array.from(wanted)) if (/^lv-[a-z]+$/.test(n)) for (let h = 2; h <= faces; h++) wanted.add(n + '-h' + h);
for (const n of wanted) if (!have.has(n)) problems.push('the page asks for assets/' + n + '.webp, which does not exist');
for (const n of have) if (!wanted.has(n)) problems.push('assets/' + n + '.webp is not used by the page');
const icons = new Set(Array.from((app.match(/const ICONS = \{([\s\S]*?)\n  \};/) || ['', ''])[1].matchAll(/^\s*'?([a-z0-9]+)'?:/gm), m => m[1]));
const usedIcons = new Set([...Array.from(app.matchAll(/\bic\('([a-z0-9]+)'/g), m => m[1]), ...Array.from(cut('src/data.js').matchAll(/icon: '([a-z0-9]+)'/g), m => m[1]), ...D.ACH.map(a => a.icon), ...D.STATS.map(s => s.icon)]);
for (const n of usedIcons) if (!icons.has(n)) problems.push('the page asks for an icon called ' + n + ', which core.js does not draw');
if (problems.length) throw new Error('art problems:\n  ' + Array.from(new Set(problems)).join('\n  '));

// ---------- the Claude Artifact ----------
const artifact = fillIn('src/artifact.html', read('src/artifact.html'), { '/*CSS*/': css, '<!--BODY-->': body, '/*APP*/': app });

// ---------- the installable web app ----------
const files = [
  ['manifest.webmanifest', 'src/manifest.webmanifest'],
  ...list('assets', '.webp').map(f => ['assets/' + f, 'assets/' + f]),
  ...list('fonts', '.woff2').map(f => ['fonts/' + f, 'fonts/' + f]),
  ['fonts/LICENSE.txt', 'fonts/LICENSE.txt'],
  ...list('icons', '.png').map(f => ['icons/' + f, 'icons/' + f]),
  ...list('splash', '.jpg').map(f => ['splash/' + f, 'splash/' + f]),
].map(([to, from]) => ({ to, from, bytes: fs.readFileSync(here(from)) }));
const onSite = new Set(files.map(f => f.to));

// An iPhone shows a launch picture only if one matches its screen exactly, so there is one <link> per screen size.
const splash = JSON.parse(read('splash/splash.json')).map(s =>
  `<link rel="apple-touch-startup-image" media="screen and (device-width: ${s.width}px) and (device-height: ${s.height}px) and (-webkit-device-pixel-ratio: ${s.ratio}) and (orientation: portrait)" href="splash/${s.file}">`).join('\n');

// The day the app itself last changed, from git.
let day = '';
try { day = execFileSync('git', ['log', '-1', '--format=%cs', '--', 'ascend66/src', 'ascend66/assets', 'ascend66/fonts', 'ascend66/icons'], { cwd: top(), stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch (e) {}

const worker = read('src/sw.js');
const draft = fillIn('src/shell.html', read('src/shell.html'), {
  '<!--SPLASH-->': splash, '/*FONTS*/': read('fonts/fonts.css').trimEnd(), '/*CSS*/': css, '<!--BODY-->': body, '/*SHELL*/': read('src/pwa.js').trimEnd(), '/*APP*/': app,
});
// The version is a fingerprint of everything the site serves: the same sources always give the same version,
// and any change to the page, a picture or the worker gives a new one, which is what makes installed copies update.
const print = crypto.createHash('sha256').update(draft).update(worker).update(day);
for (const f of files) print.update(f.to + '\0').update(f.bytes);
const version = print.digest('hex').slice(0, 10);
const page = fillIn('src/pwa.js', draft, { '/*VERSION*/': version, '/*BUILT*/': day });

// The copy kept for offline use: the page and everything it can show. The large install icons and the launch
// pictures are fetched by the phone itself when the app is installed, and are left out.
const offline = ['./', ...files.map(f => f.to).filter(f => /^manifest\.webmanifest$|^assets\/|^fonts\/.*\.woff2$|^icons\/(favicon-32|apple-touch-icon|icon-192)\.png$/.test(f))];
const sw = fillIn('src/sw.js', worker, { '/*VERSION*/': version, '/*FILES*/': offline.map(f => JSON.stringify(f)).join(', ') });

// Nothing the page or the manifest points at may be missing from the site, and nothing the page shows may be missing offline.
const site = [];
const refs = new Set([...page.matchAll(/(?:href|src)="([\w.\/-]+)"/g), ...page.matchAll(/url\(["']?([\w.\/-]+)["']?\)/g)].map(m => m[1]));
for (const r of refs) {
  if (!onSite.has(r)) site.push('the page points at ' + r + ', which is not on the site');
  else if (!/^splash\/|^manifest|^icons\//.test(r) && !offline.includes(r)) site.push(r + ' is shown by the page but is not kept for offline use');
}
const webapp = JSON.parse(read('src/manifest.webmanifest'));
for (const icon of webapp.icons) {
  const f = files.find(x => x.to === icon.src);
  if (!f) { site.push('the web app manifest lists ' + icon.src + ', which is not on the site'); continue; }
  const size = f.bytes.readUInt32BE(16) + 'x' + f.bytes.readUInt32BE(20); // a PNG states its width and height right after its header
  if (size !== icon.sizes) site.push(icon.src + ' is ' + size + ', but the web app manifest says ' + icon.sizes);
}
if (site.length) throw new Error('site problems:\n  ' + Array.from(new Set(site)).join('\n  '));

// ---------- the native app ----------
// The page for the iPhone and Android app: one document with the pictures and fonts beside it, and native.js as
// its shell. It has no manifest, icons, launch pictures or service worker; the native project brings its own.
const inApp = files.filter(f => /^assets\/|^fonts\//.test(f.to));
// The two recorded voices of the guided sessions (voice/; how they were made is in voice/voices.json). Only the native app
// carries them: anywhere else the device's own voice reads the lines. A line that was reworded after it was recorded stops
// the build here, so a voice never says something the screen does not show.
const voiceBook = JSON.parse(read('voice/voices.json')), voiceFiles = list('voice', '.mp3').map(f => ({ to: 'voice/' + f, bytes: fs.readFileSync(here('voice', f)) }));
{
  const lost = [], want = {};
  for (const [g, v] of Object.entries(voiceBook.voices)) {
    if (!app.includes("['" + g + "', '" + v.name + "'")) lost.push('the Voice page does not offer ' + v.name + ' (' + g + ')');
    for (const s of D.CALM) { if (!s.say.length) continue; for (const [min, text] of s.say) want[g + '-' + s.id + '-' + min] = text; if (s.end) want[g + '-' + s.id + '-end'] = s.end; }
    for (const k of ['cue-in', 'cue-hold', 'cue-out', 'hello']) want[g + '-' + k] = null;
  }
  const size = new Map(voiceFiles.map(f => [f.to.slice(6, -4), f.bytes.length]));
  for (const id of Object.keys(want)) {
    const c = voiceBook.clips[id];
    if (!c) { lost.push('voice/voices.json has no clip ' + id); continue; }
    if (want[id] != null && c.text !== want[id]) lost.push(id + ' was recorded as "' + c.text + '", but the session now says "' + want[id] + '"');
    if (size.get(id) !== c.bytes) lost.push('voice/' + id + '.mp3 is ' + (size.has(id) ? 'not the file voice/voices.json describes' : 'missing'));
    // The listed length draws the sample's ring and decides what fits: at 64 kbps a clip plays for its size / 8000 seconds.
    else if (!(Math.abs(c.s - c.bytes / 8000) <= 0.06)) lost.push(id + ' is listed as ' + c.s + ' s, but its file plays for ' + (c.bytes / 8000).toFixed(2) + ' s');
    if (/-end$/.test(id) && c.s > 8.5) lost.push(id + ' runs ' + c.s + ' s: a closing line starts ten seconds before the session ends and must be over by then (8.5 s at most)');
    if (/-cue-/.test(id) && c.s > 1.5) lost.push(id + ' runs ' + c.s + ' s: a cue word has to sit at the start of a breath (1.5 s at most)');
  }
  for (const id of Object.keys(voiceBook.clips)) if (!(id in want)) lost.push('voice/voices.json lists ' + id + ', which no session says');
  for (const id of size.keys()) if (!voiceBook.clips[id]) lost.push('voice/' + id + '.mp3 is not in voice/voices.json');
  if (lost.length) throw new Error('voice problems:\n  ' + lost.join('\n  '));
}
const voiceTable = JSON.stringify(Object.fromEntries(Object.entries(voiceBook.clips).map(([id, c]) => [id, c.s])));   // each clip and its length in seconds
// The bosses' own loops (motion/; how each was made is in motion/motion.json and art/motion-prompts.md). Only the native
// app carries them: anywhere else the Road's sky is drawn by the page. Each boss has one, each file is the one described,
// and none carries a sound track: the phone plays them muted, but a sound track would still be in the app.
const motionBook = JSON.parse(read('motion/motion.json')), motionFiles = list('motion', '.mp4').map(f => ({ to: 'motion/' + f, bytes: fs.readFileSync(here('motion', f)) }));
{
  const lost = [], size = new Map(motionFiles.map(f => [f.to.slice(7, -4), f.bytes]));
  for (const b of D.BOSSES) for (const id of [b.art, b.art + '-w']) if (!motionBook.loops[id]) lost.push('motion/motion.json has no loop for ' + id);   // the boss's own, and its wide one for the open Duo
  for (const [id, l] of Object.entries(motionBook.loops)) {
    const bytes = size.get(id);
    if (!D.BOSSES.some(b => b.art === id || b.art + '-w' === id)) lost.push('motion/motion.json lists ' + id + ', which is no boss');
    if (!bytes) { lost.push('motion/' + id + '.mp4 is missing'); continue; }
    if (bytes.length !== l.bytes) lost.push('motion/' + id + '.mp4 is not the file motion/motion.json describes');
    if (!l.painting || !l.job || !l.prompt) lost.push('motion/motion.json does not say which painting, job and prompt made ' + id);
    // Every track of an MP4 names its kind in its handler box ('hdlr', then 8 bytes, then the kind): pictures, never sound.
    const kinds = []; for (let i = bytes.indexOf('hdlr'); i >= 0; i = bytes.indexOf('hdlr', i + 4)) kinds.push(bytes.toString('latin1', i + 12, i + 16));
    if (!kinds.includes('vide') || kinds.includes('soun')) lost.push('motion/' + id + '.mp4 has ' + (kinds.includes('soun') ? 'a sound track: a loop carries no sound' : 'no picture track'));
    if (bytes.indexOf('hvc1') < 0) lost.push('motion/' + id + '.mp4 is not HEVC tagged hvc1, which is what an iPhone plays');
  }
  for (const id of size.keys()) if (!motionBook.loops[id]) lost.push('motion/' + id + '.mp4 is not in motion/motion.json');
  if (lost.length) throw new Error('motion problems:\n  ' + lost.join('\n  '));
}
const loopList = JSON.stringify(Object.keys(motionBook.loops).sort());
const appDraft = fillIn('src/native.html', read('src/native.html'), {
  '/*FONTS*/': read('fonts/fonts.css').trimEnd(), '/*CSS*/': css, '<!--BODY-->': body, '/*SHELL*/': read('src/native.js').trimEnd(), '/*APP*/': app,
});
const appPrint = crypto.createHash('sha256').update(appDraft).update(day);
for (const f of inApp.concat(voiceFiles, motionFiles)) appPrint.update(f.to + '\0').update(f.bytes);
appPrint.update(voiceTable).update(loopList);
const appVersion = appPrint.digest('hex').slice(0, 10);
const appFilled = fillIn('src/native.js', appDraft, { '/*VERSION*/': appVersion, '/*BUILT*/': day, '/*VOICES*/': voiceTable, '/*LOOPS*/': loopList });
// The page's security policy. Only the page's own two scripts may run, named by a hash of their text, so a script
// that got into the page some other way (a backup with code in it, say) does not. Nothing may be fetched from
// anywhere: the app carries everything. Pictures and fonts come from the app's own folder ('self', and capacitor:,
// the iPhone app's own address), photos the player adds come as data: and blob: pictures. The recorded voices are
// sound files and the bosses' loops video files in the app's own folder (media-src). Styles stay inline, as the page sets them on elements. The hashes are of the finished scripts, so this is the last thing filled in.
const appScripts = Array.from(appFilled.matchAll(/<script>([\s\S]*?)<\/script>/g), m => m[1]);
const appPolicy = ["default-src 'none'", 'script-src ' + appScripts.map(t => "'sha256-" + crypto.createHash('sha256').update(t).digest('base64') + "'").join(' '),
  "style-src 'unsafe-inline'", "img-src 'self' capacitor: data: blob:", "font-src 'self' capacitor:", "connect-src 'none'", "media-src 'self' capacitor:",
  "object-src 'none'", "base-uri 'none'", "form-action 'none'"].join('; ');
if (appFilled.split('/*CSP*/').length !== 2 || appFilled.indexOf('/*CSP*/') > appFilled.indexOf('<script')) throw new Error('native app problems:\n  the page needs one /*CSP*/ in its head, before its scripts');
const appPage = appFilled.replace('/*CSP*/', () => appPolicy);
{
  const carried = new Set(inApp.map(f => f.to)), lost = [];
  for (const r of new Set([...appPage.matchAll(/(?:href|src)="([\w.\/-]+)"/g), ...appPage.matchAll(/url\(["']?([\w.\/-]+)["']?\)/g)].map(m => m[1]))) if (!carried.has(r)) lost.push('the page points at ' + r + ', which the app does not carry');
  if (/serviceWorker|manifest\.webmanifest/.test(read('src/native.html') + read('src/native.js'))) lost.push('the native shell must not register a service worker or link a web manifest');
  // The policy lets only the two inline scripts run: a script file, or code in an attribute, would be refused.
  if (appScripts.length !== 2 || /<script[^>]*\ssrc=/i.test(appPage)) lost.push('the page must have exactly its two inline scripts and no script file');
  const handler = /<[a-z][^>]*\son[a-z]+\s*=/i.exec(read('src/body.html'));
  if (handler) lost.push('the page has code in an attribute, which its security policy refuses: ' + handler[0].slice(0, 60));
  if (lost.length) throw new Error('native app problems:\n  ' + lost.join('\n  '));
}

// ---------- write ----------
const write = (to, data) => { fs.mkdirSync(path.dirname(top('dist', to)), { recursive: true }); fs.writeFileSync(top('dist', to), data); };
for (const d of ['site/66', 'artifact66', 'native66']) fs.rmSync(top('dist', d), { recursive: true, force: true });
write('artifact66/index.html', artifact);
write('native66/index.html', appPage);
for (const f of inApp.concat(voiceFiles, motionFiles)) write('native66/' + f.to, f.bytes);
write('site/66/index.html', page);
write('site/66/sw.js', sw);
for (const f of files) write('site/66/' + f.to, f.bytes);
require('./legal.js')(write); // privacy.html and support.html, from the policy the app shows in Settings

const kb = n => Math.round(n / 1024) + ' KB';
const sum = pick => files.filter(f => pick(f.to)).reduce((n, f) => n + f.bytes.length, 0);
console.log('dist/artifact66/index.html  ' + kb(Buffer.byteLength(artifact)) + '. Publish it with the ' + have.size + ' pictures in ascend66/assets/ (' + kb(sum(f => f.startsWith('assets/'))) + ').');
console.log('dist/site/66/               version ' + version + (day ? ' of ' + day : '') + ': the page ' + kb(Buffer.byteLength(page)) + ', ' + files.length + ' files beside it ('
  + kb(sum(() => true)) + '), ' + offline.length + ' of them kept for offline use (' + kb(Buffer.byteLength(page) + sum(f => offline.includes(f))) + ').');
console.log('dist/native66/              version ' + appVersion + ': the page ' + kb(Buffer.byteLength(appPage)) + ' and ' + inApp.length + ' files (' + kb(inApp.reduce((n, f) => n + f.bytes.length, 0)) + ') and ' + voiceFiles.length + ' voice clips (' + kb(voiceFiles.reduce((n, f) => n + f.bytes.length, 0)) + ') and ' + motionFiles.length + ' boss loops (' + kb(motionFiles.reduce((n, f) => n + f.bytes.length, 0)) + '), the web folder of the native app.');
