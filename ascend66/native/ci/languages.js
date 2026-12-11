// Tells the iPhone project which languages the app speaks, from the tables in ascend66/lang/.
//
//   node ascend66/native/ci/languages.js          writes the files (run it when a language's table is finished)
//   node ascend66/native/ci/languages.js check    changes nothing; fails when the files are behind the tables
//
// A language counts once its table (lang/<id>.json) is begun, which the build only allows when it is whole, and
// lang/ios.json holds its two sentences for the camera and the photos, and the words of the icon's menu ("Count reps"). For each one the project gets a folder
// <code>.lproj with an InfoPlist.strings: iOS then asks for the camera in that language, offers the language under
// Settings > Logged In, and the App Store lists it. So a language is added here only when its table has no gaps.
// English stays in Info.plist. The entries in project.pbxproj carry ids that begin A6600002, made by hand like the
// ones of PrivacyInfo.xcprivacy; `cap sync` leaves them alone.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', '..'), app = path.join(root, 'native', 'ios', 'App'), check = process.argv[2] === 'check';
const L = require(path.join(root, 'src', 'l10n.js'));
const words = JSON.parse(fs.readFileSync(path.join(root, 'lang', 'ios.json'), 'utf8'));
const begun = l => l.id !== 'en' && Object.keys(JSON.parse(fs.readFileSync(path.join(root, 'lang', l.id + '.json'), 'utf8'))).length > 0;
const langs = L.LANGS.filter(begun);
for (const l of langs) if (!words[l.id] || !words[l.id].camera || !words[l.id].photos || !words[l.id].count) { console.error('lang/ios.json has no camera and photos sentence, or no name of the rep counter in the icon\'s menu, for ' + l.id); process.exit(1); }

const out = new Map();
const q = s => '"' + String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';
for (const l of langs) out.set(path.join(app, 'App', l.tag + '.lproj', 'InfoPlist.strings'),
  '/* What iOS says when it asks for the camera and the photos. Made by ci/languages.js from lang/ios.json. */\n' +
  '"NSCameraUsageDescription" = ' + q(words[l.id].camera) + ';\n"NSPhotoLibraryUsageDescription" = ' + q(words[l.id].photos) + ';\n' +
  '/* The rep counter in the icon\'s long-press menu (A-125). */\n"Count reps" = ' + q(words[l.id].count) + ';\n');

// ----- project.pbxproj: everything of ours out, then in again -----
const pbx = path.join(app, 'App.xcodeproj', 'project.pbxproj');
const BF = 'A6600002000000000000B000', VG = 'A6600002000000000000B001', ref = i => 'A6600002000000000000C' + String(i + 1).padStart(3, '0');
const name = t => (/^[A-Za-z0-9_.\/]+$/.test(t) ? t : '"' + t + '"');
let p = fs.readFileSync(pbx, 'utf8');
p = p.replace(new RegExp('\\t\\t' + VG + ' /\\* InfoPlist\\.strings \\*/ = \\{\\n\\t\\t\\tisa = PBXVariantGroup;[\\s\\S]*?\\n\\t\\t\\};\\n'), '');
p = p.split('\n').filter(line => !line.includes('A6600002')).join('\n');
p = p.replace(/(knownRegions = \(\n)[\s\S]*?(\n\t\t\t\);)/, (m, a, b) => a + ['en', 'Base'].concat(langs.map(l => name(l.tag))).map(x => '\t\t\t\t' + x + ',').join('\n') + b);
if (langs.length) {
  const put = (before, text) => { if (!p.includes(before)) { console.error('project.pbxproj: cannot find ' + before); process.exit(1); } p = p.replace(before, text + before); };
  const after = (line, text) => { if (!p.includes(line)) { console.error('project.pbxproj: cannot find ' + line); process.exit(1); } p = p.replace(line, line + text); };
  put('/* End PBXBuildFile section */', '\t\t' + BF + ' /* InfoPlist.strings in Resources */ = {isa = PBXBuildFile; fileRef = ' + VG + ' /* InfoPlist.strings */; };\n');
  put('/* End PBXFileReference section */', langs.map((l, i) => '\t\t' + ref(i) + ' /* ' + l.tag + ' */ = {isa = PBXFileReference; lastKnownFileType = text.plist.strings; name = ' + name(l.tag) + '; path = ' + name(l.tag + '.lproj/InfoPlist.strings') + '; sourceTree = "<group>"; };\n').join(''));
  after('\t\t\t\tA6600001000000000000A001 /* PrivacyInfo.xcprivacy */,\n', '\t\t\t\t' + VG + ' /* InfoPlist.strings */,\n');
  after('\t\t\t\tA6600001000000000000A002 /* PrivacyInfo.xcprivacy in Resources */,\n', '\t\t\t\t' + BF + ' /* InfoPlist.strings in Resources */,\n');
  put('/* End PBXVariantGroup section */', '\t\t' + VG + ' /* InfoPlist.strings */ = {\n\t\t\tisa = PBXVariantGroup;\n\t\t\tchildren = (\n' + langs.map((l, i) => '\t\t\t\t' + ref(i) + ' /* ' + l.tag + ' */,\n').join('') + '\t\t\t);\n\t\t\tname = InfoPlist.strings;\n\t\t\tsourceTree = "<group>";\n\t\t};\n');
}
out.set(pbx, p);

// Folders of a language that is no longer offered go, so the store never lists what the app does not speak.
const stale = fs.readdirSync(path.join(app, 'App')).filter(f => /\.lproj$/.test(f) && f !== 'Base.lproj' && !langs.some(l => l.tag + '.lproj' === f));
let behind = stale.map(f => f + ' is left over');
for (const [file, text] of out) { const now = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null; if (now !== text) { behind.push(path.relative(root, file)); if (!check) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, text); } } }
if (!check) for (const f of stale) fs.rmSync(path.join(app, 'App', f), { recursive: true });
if (check && behind.length) { console.error('The iPhone project is behind the language tables (run node ascend66/native/ci/languages.js):\n  ' + behind.join('\n  ')); process.exit(1); }
console.log('iPhone project: English and ' + (langs.map(l => l.tag).join(', ') || 'no other language') + (check ? ', up to date.' : behind.length ? '. Written: ' + behind.length + ' files.' : ', nothing to change.'));
