// Reads the App Store Connect key from PRIVATE_KEY and prints it as the .p8 file Apple's tools want.
// Run by testflight.sh, which sends the output into the key's file. Nothing of the key is ever written
// to the log: when the text is not a key, the log gets only its shape (how long, how many lines, and
// which of the usual mix-ups it looks like), so the owner knows what to put right.
//
// A .p8 file can be downloaded only once, so the near misses are put right here and not refused:
//   - the text without its first and last line (only the letters in the middle were copied),
//   - everything on one line, or with "\n" written out where the lines end,
//   - line ends of Windows,
//   - the whole file in base64.
const crypto = require('crypto');

const HEAD = '-----BEGIN PRIVATE KEY-----', FOOT = '-----END PRIVATE KEY-----';
const letters = s => s.replace(/\s+/g, '');
const base64 = s => /^[A-Za-z0-9+/]+=*$/.test(s);

// The letters between the two lines, from any of the forms above. Null when the text is none of them.
function middle(text, deep) {
  const t = text.replace(/\\r/g, '').replace(/\\n/g, '\n').replace(/\r/g, '').trim();
  const from = t.indexOf(HEAD);
  if (from >= 0) {
    const rest = t.slice(from + HEAD.length), to = rest.indexOf('-----');
    return letters(to >= 0 ? rest.slice(0, to) : rest);
  }
  if (t.includes('-----BEGIN')) return null;
  const body = letters(t);
  if (!base64(body)) return null;
  if (!deep) {
    const inside = Buffer.from(body, 'base64').toString('latin1');
    if (inside.includes(HEAD)) return middle(inside, true);
  }
  return body;
}

// What the text looks like, without a letter of it.
function shape(text) {
  const t = text.trim(), lines = t.split(/\r?\n/).length;
  const size = `It has ${t.length} characters on ${lines} line${lines === 1 ? '' : 's'}`;
  const same = name => process.env[name] && t === process.env[name].trim();
  if (same('KEY_ID')) return `${size} and is the same as APPSTORE_KEY_ID: the key's id was put in place of the key's file.`;
  if (same('ISSUER_ID')) return `${size} and is the same as APPSTORE_ISSUER_ID: the issuer id was put in place of the key's file.`;
  if (same('TEAM')) return `${size} and is the same as APPLE_TEAM_ID: the team's id was put in place of the key's file.`;
  if (/^[A-Z0-9]{10}$/.test(t)) return `${size} and looks like a key id or a team id, not like the text of the key's file.`;
  if (/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(t)) return `${size} and looks like an issuer id, not like the text of the key's file.`;
  if (/\.p8$/i.test(t) || /^(\/|~|[A-Za-z]:\\)/.test(t)) return `${size} and looks like the name of the file, not the text inside it.`;
  if (t.includes(HEAD)) return `${size} and begins like the key's file, but it is not a whole key: a part of the file is missing or was changed.`;
  if (t.includes('-----BEGIN')) return `${size} and begins like another kind of key or certificate (its first line is not BEGIN PRIVATE KEY).`;
  return `${size}.`;
}

const given = process.env.PRIVATE_KEY || '';
const body = middle(given, false);
let pem = null;
if (body) {
  const text = [HEAD, ...body.match(/.{1,64}/g), FOOT, ''].join('\n');
  try {
    const key = crypto.createPrivateKey(text);
    if (key.asymmetricKeyType === 'ec') pem = text;
  } catch (e) { /* not a key */ }
}
if (!pem) {
  console.error(`::error::APPSTORE_PRIVATE_KEY is not the text of a .p8 file. ${shape(given)} A .p8 file has about 250 characters on 6 lines, and its first line is ${HEAD}. Open the file AuthKey_....p8 in a text editor, copy all of it, and save it as the secret again.`);
  process.exit(1);
}
if (pem.trim() !== given.trim()) console.error('The key was not pasted exactly as the file has it (lines or line ends differ). It was put back into the form of the file.');
process.stdout.write(pem);
