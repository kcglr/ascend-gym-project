// Makes a signing certificate and a profile for one build, in the team's developer account, through App Store
// Connect. Run by testflight.sh ("own"), and only when the signature of Apple's own cloud signing has failed
// its test (check-signature.js): for a team whose name has letters outside plain English, that signing writes
// the name into the signature in other bytes than the certificate has, and App Store Connect refuses the
// upload. A certificate whose key is on this machine is signed with here, and comes out right.
//
// Use: node own-certificate.js make <folder>
//   reads  <folder>/own.csr               the request for the certificate, made beside a new private key
//   writes <folder>/own.cer               the certificate
//          <folder>/own.mobileprovision   the profile (App Store, for the app's identifier and this certificate)
//          <folder>/own.json              their ids and the profile's name and uuid
// Use: node own-certificate.js undo <folder>
//   takes away the certificate and the profile that <folder>/own.json names, and nothing else. For a build
//   that failed after they were made and before it was sent: they are of no use to anyone then.
//
// What it leaves in the account: one certificate ("Apple Distribution") and one profile whose name begins
// with PREFIX. They are not taken away at the end of a build that was sent, so that nothing changes under a
// build Apple is still working on. The next build takes them away first: every profile with that beginning,
// and the certificates those profiles were made for, except the newest ad hoc one (see sweep). Nothing else
// in the account is touched. Apple may write an e-mail to the team each time a certificate is taken away.
// It prints no key, id or name of a person.
const fs = require('fs'), path = require('path');
const { pass, words } = require('./ask-apple.js');

const APPLE = 'https://api.appstoreconnect.apple.com';
const PREFIX = 'Better by Day build ';
// The beginning the builds of the app's first name gave their profiles (until 2026-12-02): taken away the same way.
const EARLIER = ['Ascend 66 build '];

function talker({ key, keyId, issuer, send }) {
  const hide = [keyId, issuer];
  return async (method, query, body) => {
    const r = await send(method, APPLE + query, { Authorization: 'Bearer ' + pass(key, keyId, issuer), 'Content-Type': 'application/json' }, body ? JSON.stringify(body) : undefined);
    if (r.status >= 200 && r.status < 300) return r.body;
    throw new Error(`Apple answered ${r.status} to ${method} ${query.split('?')[0].replace(/\/[A-Z0-9]{8,}(?=\/|$)/g, '/(id)')}: ${words(r.body, hide)}`);
  };
}

// Takes away what earlier builds left: the profiles named by this script and the certificates they were for.
// The newest ad hoc one stays. An ad hoc app stops opening on the phone once its certificate is taken away
// (an app from TestFlight does not: Apple signs that one again), so the copy installed on the owner's iPhone
// keeps working until the build after it has come and could be installed. With it, the account holds at most
// two certificates of this script at a time.
const ADHOC = ' ad hoc';
const isAdhoc = p => String(p.attributes.name || '').endsWith(ADHOC);
async function sweep(apple, say) {
  const list = await apple('GET', '/v1/profiles?filter%5BprofileType%5D=IOS_APP_STORE,IOS_APP_ADHOC&fields%5Bprofiles%5D=name&limit=200');
  const ours = (list && list.data || []).filter(p => p && p.attributes && [PREFIX, ...EARLIER].some(start => String(p.attributes.name || '').startsWith(start)));
  // The name ends with the time it was made (YYYY-MM-DD hh:mm), so the newest sorts last.
  const keep = ours.filter(p => isAdhoc(p) && String(p.attributes.name).startsWith(PREFIX)).sort((a, b) => String(a.attributes.name).localeCompare(String(b.attributes.name))).pop();
  const old = ours.filter(p => p !== keep);
  if (keep) say('The newest ad hoc build keeps its certificate, so the copy on the iPhone goes on opening.');
  let gone = 0;
  for (const profile of old) {
    let certs = [];
    try { certs = ((await apple('GET', `/v1/profiles/${profile.id}/certificates?fields%5Bcertificates%5D=certificateType&limit=50`)) || {}).data || []; } catch (e) { say('An earlier profile could not be asked for its certificate: ' + e.message); }
    try { await apple('DELETE', `/v1/profiles/${profile.id}`); } catch (e) { say('An earlier profile could not be taken away: ' + e.message); continue; }
    for (const cert of certs) { try { await apple('DELETE', `/v1/certificates/${cert.id}`); gone++; } catch (e) { say('An earlier certificate could not be taken away: ' + e.message); } }
  }
  if (old.length) say(`Took away what ${old.length === 1 ? 'an earlier build' : old.length + ' earlier builds'} left in the account: ${old.length} profile${old.length === 1 ? '' : 's'} and ${gone} certificate${gone === 1 ? '' : 's'}.`);
  return old.length;
}

// kind "store": an App Store profile, for TestFlight. kind "adhoc": an Ad Hoc profile with every iPhone and iPad
// registered in the developer account, for installing from a link onto those devices only.
async function make({ apple, csr, id, stamp, say, kind = 'store' }) {
  let devices = [];
  if (kind === 'adhoc') {
    const list = await apple('GET', '/v1/devices?filter%5Bplatform%5D=IOS&filter%5Bstatus%5D=ENABLED&fields%5Bdevices%5D=deviceClass&limit=200');
    devices = ((list && list.data) || []).filter(d => d && d.attributes && /IPHONE|IPAD/.test(String(d.attributes.deviceClass || '')));
    if (!devices.length) throw new Error('No iPhone is registered in the developer account, so there is no device to sign this build for. Register it at developer.apple.com: Account, Certificates, IDs & Profiles, Devices, the plus.');
    say('The developer account has ' + devices.length + ' registered iPhone or iPad' + (devices.length === 1 ? '' : 's') + ' to sign this build for.');
  }
  await sweep(apple, say);
  const ids = await apple('GET', '/v1/bundleIds?filter%5Bidentifier%5D=' + encodeURIComponent(id) + '&fields%5BbundleIds%5D=identifier&limit=200');
  const bundle = (ids && ids.data || []).find(b => b && b.attributes && b.attributes.identifier === id);
  if (!bundle) throw new Error('The identifier ' + id + ' is not registered in the developer account.');
  const cert = (await apple('POST', '/v1/certificates', { data: { type: 'certificates', attributes: { certificateType: 'DISTRIBUTION', csrContent: csr } } })).data;
  say('Apple made a certificate for this build (' + (cert.attributes.certificateType || 'DISTRIBUTION') + ', good until ' + String(cert.attributes.expirationDate || '?').slice(0, 10) + ').');
  let profile;
  try {
    const relationships = { bundleId: { data: { type: 'bundleIds', id: bundle.id } }, certificates: { data: [{ type: 'certificates', id: cert.id }] } };
    if (kind === 'adhoc') relationships.devices = { data: devices.map(d => ({ type: 'devices', id: d.id })) };
    profile = (await apple('POST', '/v1/profiles', { data: { type: 'profiles', attributes: { name: PREFIX + stamp + (kind === 'adhoc' ? ADHOC : ''), profileType: kind === 'adhoc' ? 'IOS_APP_ADHOC' : 'IOS_APP_STORE' },
      relationships } })).data;
  } catch (e) {
    // A certificate without its profile would stay in the account with nothing to find it by: take it away now.
    try { await apple('DELETE', `/v1/certificates/${cert.id}`); say('The profile could not be made, so the certificate was taken away again.'); } catch (x) { say('The profile could not be made, and the certificate could not be taken away either: ' + x.message); }
    throw e;
  }
  say('Apple made the profile "' + profile.attributes.name + '" for ' + id + '.');
  return { certificate: cert.id, profile: profile.id, name: profile.attributes.name, uuid: profile.attributes.uuid,
    cer: Buffer.from(cert.attributes.certificateContent, 'base64'), provision: Buffer.from(profile.attributes.profileContent, 'base64') };
}

// Takes away the certificate and the profile of this one build again.
async function undo({ apple, made, say }) {
  let gone = 0;
  if (made.profile) try { await apple('DELETE', `/v1/profiles/${made.profile}`); gone++; } catch (e) { say('The profile of this build could not be taken away: ' + e.message); }
  if (made.certificate) try { await apple('DELETE', `/v1/certificates/${made.certificate}`); gone++; } catch (e) { say('The certificate of this build could not be taken away: ' + e.message); }
  if (gone === 2) say('The build did not get as far as being sent, so the certificate and the profile made for it were taken away again.');
  return gone;
}

async function main() {
  const [what, folder, kind = 'store'] = process.argv.slice(2);
  if ((what !== 'make' && what !== 'undo') || !folder || !['store', 'adhoc'].includes(kind)) { console.error('Use: node own-certificate.js make|undo <folder> [store|adhoc]'); process.exit(2); }
  // Nothing was made, so there is nothing to take away.
  if (what === 'undo' && !fs.existsSync(path.join(folder, 'own.json'))) return;
  const need = name => process.env[name] || (console.error('::error::' + name + ' is missing.'), process.exit(1));
  const keyId = need('KEY_ID'), issuer = need('ISSUER_ID');
  const key = fs.readFileSync(path.join(process.env.HOME, '.appstoreconnect', 'private_keys', 'AuthKey_' + keyId + '.p8'), 'utf8');
  const send = async (method, url, headers, body) => { const r = await fetch(url, { method, headers, body, signal: AbortSignal.timeout(60000) }); let data = null; try { data = await r.json(); } catch (e) {} return { status: r.status, body: data }; };
  if (what === 'undo') {
    await undo({ apple: talker({ key, keyId, issuer, send }), made: JSON.parse(fs.readFileSync(path.join(folder, 'own.json'), 'utf8')), say: t => console.log(t) });
    fs.rmSync(path.join(folder, 'own.json'), { force: true });
    return;
  }
  const made = await make({ apple: talker({ key, keyId, issuer, send }), csr: fs.readFileSync(path.join(folder, 'own.csr'), 'utf8'),
    id: require('../capacitor.config.json').appId, stamp: new Date().toISOString().slice(0, 16).replace('T', ' '), say: t => console.log(t), kind });
  fs.writeFileSync(path.join(folder, 'own.cer'), made.cer);
  fs.writeFileSync(path.join(folder, 'own.mobileprovision'), made.provision);
  fs.writeFileSync(path.join(folder, 'own.json'), JSON.stringify({ certificate: made.certificate, profile: made.profile, name: made.name, uuid: made.uuid }));
}

if (require.main === module) main().catch(e => { console.error('::error::' + (e && e.message || e)); process.exit(1); });
module.exports = { talker, sweep, make, undo, PREFIX };
