// Asks App Store Connect, with the team's key, the three things a build for TestFlight depends on, before
// any time is spent on building: does Apple take the key, does the app exist under the identifier of
// ascend66/native/capacitor.config.json, and is that identifier the team's. Run by testflight.sh ("ask").
// It only reads. It prints Apple's answer in plain words and never the key, the ids or a token.
//
// Why: when one of the values is wrong, Xcode's own message is "No Account for Team", which names none of them.
const crypto = require('crypto'), fs = require('fs'), path = require('path');

const APPLE = 'https://api.appstoreconnect.apple.com';
const url64 = b => Buffer.from(b).toString('base64url');

// The signed pass App Store Connect wants with every question. It is good for five minutes.
function pass(key, keyId, issuer, now = Math.floor(Date.now() / 1000)) {
  const head = url64(JSON.stringify({ alg: 'ES256', kid: keyId, typ: 'JWT' }));
  const body = url64(JSON.stringify({ iss: issuer, iat: now, exp: now + 300, aud: 'appstoreconnect-v1' }));
  const sign = crypto.sign('sha256', Buffer.from(head + '.' + body), { key, dsaEncoding: 'ieee-p1363' });
  return head + '.' + body + '.' + url64(sign);
}

// Apple's own words for a refusal, with anything that is one of our values taken out.
function words(answer, hide) {
  const list = (answer && answer.errors || []).map(e => [e.code, e.title, e.detail].filter(Boolean).join(': '));
  let text = list.join(' | ') || 'no reason given';
  for (const value of hide) if (value) text = text.split(value).join('(hidden)');
  return text.replace(/eyJ[\w-]+\.[\w-]+\.[\w-]+/g, '(hidden)');
}

// Returns { ok, lines }: what to print, each line with its kind (say, warn, fail).
async function ask({ key, keyId, issuer, team, id, get }) {
  const lines = [], say = t => lines.push(['say', t]), warn = t => lines.push(['warn', t]), fail = t => (lines.push(['fail', t]), { ok: false, lines });
  if (team === keyId) return fail('APPLE_TEAM_ID and APPSTORE_KEY_ID hold the same value, so one of them is in the place of the other. The team id is on developer.apple.com under Account, Membership details. The key id stands beside the key in App Store Connect under Users and Access, Integrations, App Store Connect API.');
  const hide = [keyId, issuer, team];
  const read = async query => {
    try { return await get(APPLE + query, { Authorization: 'Bearer ' + pass(key, keyId, issuer) }); }
    catch (e) { return { status: 0, body: null, why: String(e && e.message || e) }; }
  };

  const apps = await read('/v1/apps?filter%5BbundleId%5D=' + encodeURIComponent(id) + '&fields%5Bapps%5D=bundleId&limit=200');
  if (apps.status === 0) return fail('App Store Connect could not be reached: ' + apps.why);
  if (apps.status === 401) return fail('Apple does not take the key. APPSTORE_KEY_ID, APPSTORE_ISSUER_ID and APPSTORE_PRIVATE_KEY have to be the three parts of one key from the tab "Team Keys" (App Store Connect, Users and Access, Integrations, App Store Connect API): the id beside the key, the issuer id above the list, and the text of the file that key gave. Apple says: ' + words(apps.body, hide));
  if (apps.status === 403) return fail('Apple knows the key but refuses the question. Often an agreement waits to be accepted in App Store Connect (Business) or on developer.apple.com, or the key has too small a role (it needs Admin). Apple says: ' + words(apps.body, hide));
  if (apps.status !== 200) return fail('App Store Connect answered ' + apps.status + ': ' + words(apps.body, hide));
  say('Apple takes the key.');
  const found = (apps.body && apps.body.data || []).find(a => a && a.attributes && a.attributes.bundleId === id);
  if (!found) return fail('The key works, but App Store Connect has no app with the identifier ' + id + ' for this team. Make it there: Apps, the plus, New App, platform iOS, and choose this identifier as the Bundle ID.');
  say('The app exists in App Store Connect under ' + id + '.');

  // The builds Apple already has, and whether each can still be tested. Each build of this job may take away the
  // certificate the build before it was signed with (own-certificate.js), and Apple may then mark that build as
  // no longer valid: this line shows it from one run to the next. Only build numbers and states are printed.
  const builds = await read('/v1/builds?filter%5Bapp%5D=' + encodeURIComponent(found.id) + '&sort=-uploadedDate&limit=6&fields%5Bbuilds%5D=version,processingState,expired');
  if (builds.status === 200) {
    const list = (builds.body && builds.body.data || []).map(b => b && b.attributes || {}).map(b => String(b.version || '?').replace(/[^\w.]/g, '') + ' ' + String(b.processingState || '?').toLowerCase().replace(/[^a-z_]/g, '') + (b.expired ? ', expired' : ''));
    say(list.length ? 'Builds in App Store Connect, newest first: ' + list.join('; ') + '.' : 'App Store Connect has no build of the app yet.');
  } else warn('The question about the builds was answered with ' + builds.status + ' (' + words(builds.body, hide) + '). Going on.');

  const ids = await read('/v1/bundleIds?filter%5Bidentifier%5D=' + encodeURIComponent(id) + '&fields%5BbundleIds%5D=identifier,seedId&limit=200');
  if (ids.status === 200) {
    const mine = (ids.body && ids.body.data || []).find(b => b && b.attributes && b.attributes.identifier === id);
    if (!mine) warn('The identifier ' + id + ' is not among the identifiers this key can see.');
    else if (mine.attributes.seedId && mine.attributes.seedId !== team) warn('APPLE_TEAM_ID is not the team prefix Apple has for ' + id + '. If the signing below fails with "No Account for Team", this is why: the variable has to be the ten characters under Team ID on developer.apple.com, Account, Membership details.');
    else say('The identifier belongs to the team in APPLE_TEAM_ID.');
  } else warn('The question about the identifier was answered with ' + ids.status + ' (' + words(ids.body, hide) + '). Going on.');
  return { ok: true, lines };
}

async function main() {
  const need = name => process.env[name] || (console.error('::error::' + name + ' is missing.'), process.exit(1));
  const keyId = need('KEY_ID'), issuer = need('ISSUER_ID'), team = need('TEAM');
  const key = fs.readFileSync(path.join(process.env.HOME, '.appstoreconnect', 'private_keys', 'AuthKey_' + keyId + '.p8'), 'utf8');
  const id = require('../capacitor.config.json').appId;
  const get = async (url, headers) => { const r = await fetch(url, { headers, signal: AbortSignal.timeout(30000) }); let body = null; try { body = await r.json(); } catch (e) {} return { status: r.status, body }; };
  const { ok, lines } = await ask({ key, keyId, issuer, team, id, get });
  for (const [kind, text] of lines) console.log(kind === 'say' ? text : (kind === 'warn' ? '::warning::' : '::error::') + text);
  process.exit(ok ? 0 : 1);
}

if (require.main === module) main().catch(e => { console.error('::error::Asking Apple failed: ' + (e && e.message || e)); process.exit(1); });
module.exports = { pass, ask, words };
