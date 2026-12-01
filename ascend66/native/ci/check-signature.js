// Looks at the signature Apple put on the app, before the app is sent. Run by testflight.sh ("check").
// Use: node check-signature.js <path to the .app> [<DistributionSummary.plist>]
//
// Why: App Store Connect refuses an upload whose signature "fails to satisfy its code requirement" only
// after a minute and a half, and without saying what is wrong with it. The same test can be made here in
// a second, with the reason beside it. One known reason is Apple's own: when the name on the certificate
// has letters outside plain English (ç, ğ, ü, à), the certificate and the requirement written into the
// signature can spell that name with different bytes, and then the signature can never satisfy itself.
//
// This log can be read by anyone, and the name on the certificate is a person's. So the name is never
// printed: only how long it is, how many of its letters are outside plain English, and how it is spelled
// (in whole letters, "NFC", or in letters plus separate marks, "NFD").
const { spawnSync } = require('child_process');
const crypto = require('crypto'), fs = require('fs'), os = require('os'), path = require('path');

const run = (cmd, args, opt) => { const r = spawnSync(cmd, args, Object.assign({ encoding: 'utf8' }, opt)); return { code: r.status, text: (r.stdout || '') + (r.stderr || '') }; };

// How a name is spelled, without the name.
function spelling(name) {
  const odd = Array.from(name).filter(c => c.codePointAt(0) > 126).length;
  const form = name === name.normalize('NFC') ? (name === name.normalize('NFD') ? 'plain' : 'NFC, whole letters') : name === name.normalize('NFD') ? 'NFD, letters with separate marks' : 'mixed';
  return { length: Array.from(name).length, odd, form, bytes: Buffer.byteLength(name) };
}
const told = s => `${s.length} letters, ${s.odd} outside plain English, ${s.bytes} bytes, spelled ${s.form}`;

// "Apple Distribution: Some Name (TEAM)" -> the kind, the name and the team.
function parts(cn) {
  const m = /^([^:]+): (.*) \(([A-Z0-9]{10})\)$/.exec(cn);
  return m ? { kind: m[1], name: m[2], team: m[3] } : { kind: cn.includes(':') ? cn.split(':')[0] : '(unknown kind)', name: cn, team: '' };
}

// The name on the certificate, read from the certificate itself (not from what a tool prints of it).
function leaf(app) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'certs-'));
  run('codesign', ['-d', '--extract-certificates', app], { cwd: dir });
  const file = path.join(dir, 'codesign0');
  if (!fs.existsSync(file)) return null;
  const cert = new crypto.X509Certificate(fs.readFileSync(file));
  const cn = (/^CN=(.*)$/m.exec(cert.subject) || [])[1] || '';
  const issuer = (/^CN=(.*)$/m.exec(cert.issuer) || [])[1] || '';
  return { cn, issuer, until: cert.validTo };
}

// The name inside the requirement of the signature: certificate leaf[subject.CN] = "..."
// codesign may print letters outside plain English as they are or as \xHH, so the name is put together
// from the bytes.
function quoted(bytes, from) {
  const out = [];
  for (let i = from; i < bytes.length; i++) {
    const b = bytes[i];
    if (b === 0x22) return Buffer.from(out).toString('utf8');
    if (b === 0x5c && bytes[i + 1] === 0x78 && /^[0-9a-fA-F]{2}$/.test(bytes.toString('latin1', i + 2, i + 4))) { out.push(parseInt(bytes.toString('latin1', i + 2, i + 4), 16)); i += 3; }
    else if (b === 0x5c && i + 1 < bytes.length) { out.push(bytes[i + 1]); i += 1; }
    else out.push(b);
  }
  return null;
}
function requirement(bytes) {
  const start = bytes.indexOf('designated => ');
  if (start < 0) return { line: '', cn: null };
  const end = bytes.indexOf('\n', start), line = bytes.subarray(start, end < 0 ? bytes.length : end);
  const text = line.toString('latin1');
  // A name in plain letters is printed between quotes, one with other letters as a row of hex digits.
  const m = /subject\.CN\]\s*=\s*"/.exec(text), x = /subject\.CN\]\s*=\s*0x([0-9a-fA-F]+)/.exec(text);
  return { line: nameless(line.toString('utf8')), cn: m ? quoted(line, m.index + m[0].length) : x ? Buffer.from(x[1], 'hex').toString('utf8') : null };
}
// The requirement with every name taken out, in whatever way it is written: this is the only form of it that
// may be printed.
function nameless(line) {
  return line
    .replace(/(subject\.[A-Z]+\]\s*=\s*)(?:"(?:[^"\\]|\\.)*"|0x[0-9a-fA-F]+|[^\s]+)/g, (all, lead) => lead + '(hidden)')
    .replace(/0x[0-9a-fA-F]{8,}/g, '(hidden)');
}
function required(app) {
  const r = spawnSync('codesign', ['-d', '-r-', app]);
  return requirement(Buffer.concat([r.stdout || Buffer.alloc(0), r.stderr || Buffer.alloc(0)]));
}

function look(app, team) {
  const out = [], say = t => out.push(t);
  let ok = true;
  const name = path.basename(app);
  const shown = text => text.split(app).join(name);

  const cert = leaf(app);
  if (!cert) { say(`${name}: no certificate in the signature (an ad hoc signature or none).`); ok = false; }
  const req = required(app);
  if (cert) {
    const c = parts(cert.cn);
    say(`${name}: signed with "${c.kind}" of team ${c.team || '(none)'}${team && c.team && c.team !== team ? ' (NOT the team in APPLE_TEAM_ID)' : ''}, issued by "${cert.issuer}", good until ${cert.until}.`);
    say(`  the name on the certificate: ${told(spelling(c.name))}`);
    if (req.cn != null) {
      const q = parts(req.cn);
      say(`  the name in the requirement: ${told(spelling(q.name))}`);
      say(req.cn === cert.cn ? '  both are the same bytes.' : req.cn.normalize('NFC') === cert.cn.normalize('NFC')
        ? '  THE SAME NAME IN DIFFERENT BYTES: the signature asks for a spelling the certificate does not have.'
        : '  the two names differ.');
    } else say('  the requirement does not name the certificate: ' + (req.line ? shown(req.line) : '(no requirement found)'));
  }
  const v = run('codesign', ['--verify', '--strict', '-vv', app]);
  for (const line of v.text.trim().split('\n').filter(Boolean)) say('  ' + shown(line));
  if (v.code !== 0) ok = false;
  return { ok, out, mismatch: !!(cert && req.cn != null && req.cn !== cert.cn) };
}

// What Xcode wrote down about its signing: the kind of certificate and the name of the profile. The file also
// holds the team's name, which is not read.
function summary(file) {
  let text; try { text = fs.readFileSync(file, 'utf8'); } catch (e) { return []; }
  const all = (re) => Array.from(new Set(Array.from(text.matchAll(re), m => m[1].replace(/[^\x20-\x7e]/g, '?'))));
  const kinds = all(/<key>certificate<\/key>\s*<dict>(?:(?!<\/dict>)[\s\S])*?<key>type<\/key>\s*<string>([^<]*)<\/string>/g);
  const profiles = all(/<key>profile<\/key>\s*<dict>(?:(?!<\/dict>)[\s\S])*?<key>name<\/key>\s*<string>([^<]*)<\/string>/g);
  return kinds.length || profiles.length ? [`Xcode's own summary: certificate ${kinds.map(k => '"' + k + '"').join(', ') || '(not said)'}, profile ${profiles.map(k => '"' + k + '"').join(', ') || '(not said)'}.`] : [];
}

if (require.main === module) {
  const app = process.argv[2], team = process.env.TEAM || '';
  if (!app || !fs.existsSync(app)) { console.error('::error::No app to look at: ' + app); process.exit(1); }
  if (process.argv[3] && fs.existsSync(process.argv[3])) for (const line of summary(process.argv[3])) console.log(line);
  const things = [app];
  const frameworks = path.join(app, 'Frameworks');
  if (fs.existsSync(frameworks)) for (const f of fs.readdirSync(frameworks).sort()) if (/\.(framework|dylib)$/.test(f)) things.push(path.join(frameworks, f));
  let ok = true, mismatch = false;
  for (const thing of things) { const r = look(thing, team); for (const line of r.out) console.log(line); ok = ok && r.ok; mismatch = mismatch || r.mismatch; }
  if (!ok) {
    // 3 tells testflight.sh that this is Apple's fault with the name, which signing with a certificate of our own gets around.
    console.log(mismatch
      ? 'The signature does not satisfy its own requirement, because the name on the certificate and the name in the requirement are the same name in different bytes. This is a fault in Apple\'s cloud signing for names with letters outside plain English, and App Store Connect refuses such an upload (error 90035). Nothing in this project causes it.'
      : 'The signature on the app is not one App Store Connect takes. The lines above say what is wrong with it.');
    process.exit(mismatch ? 3 : 1);
  }
  console.log('The signature satisfies its own requirement.');
}
module.exports = { spelling, parts, told, requirement, summary, nameless };
