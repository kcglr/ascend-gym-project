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

// What TestFlight has for the app, for when a tester cannot install it: each build with the states Apple gives it
// for testing, the tester groups (numbered, never named) with the builds each holds and how many testers are in
// which state, and how many distribution certificates and build profiles the account holds. It only reads.
// Printed are build numbers, dates, Apple's state words and counts: no name, address, id or token.
async function report({ key, keyId, issuer, team, id, get }) {
  const lines = [], say = t => lines.push(['say', t]), warn = t => lines.push(['warn', t]);
  const first = await ask({ key, keyId, issuer, team, id, get });
  // A missing app is said as a warning: the job stays green while the app waits to be made in App Store Connect.
  const missing = ([kind, text]) => kind === 'fail' && /has no app with the identifier/.test(text);
  lines.push(...first.lines.map(l => missing(l) ? ['warn', l[1]] : l));
  if (!first.ok) return { ok: first.lines.filter(([kind]) => kind === 'fail').every(missing), lines };
  const hide = [keyId, issuer, team];
  const read = async query => {
    try { return await get(APPLE + query, { Authorization: 'Bearer ' + pass(key, keyId, issuer) }); }
    catch (e) { return { status: 0, body: null, why: String(e && e.message || e) }; }
  };
  const word = v => String(v == null ? '' : v).replace(/[^\w.]/g, '') || '-';
  const when = v => { const t = v ? new Date(String(v)) : null; return t && !isNaN(t) ? t.toISOString().slice(0, 16).replace('T', ' ') + ' UTC' : '-'; };
  const all = async (query, what) => {
    const r = await read(query);
    if (r.status !== 200) { warn('The question about ' + what + ' was answered with ' + r.status + ' (' + words(r.body, hide) + ').'); return null; }
    return r.body || {};
  };
  const apps = await all('/v1/apps?filter%5BbundleId%5D=' + encodeURIComponent(id) + '&fields%5Bapps%5D=bundleId&limit=200', 'the app');
  const app = apps && (apps.data || []).find(a => a && a.attributes && a.attributes.bundleId === id);
  if (!app) return { ok: false, lines };
  hide.push(app.id);

  // The builds, newest first, with their test states and what a phone needs to install them.
  let builds = await all('/v1/builds?filter%5Bapp%5D=' + encodeURIComponent(app.id) + '&sort=-uploadedDate&limit=10'
    + '&fields%5Bbuilds%5D=version,uploadedDate,expirationDate,expired,minOsVersion,processingState,usesNonExemptEncryption,buildAudienceType,buildBetaDetail,buildBundles'
    + '&include=buildBetaDetail,buildBundles&fields%5BbuildBetaDetails%5D=internalBuildState,externalBuildState,autoNotifyEnabled'
    + '&fields%5BbuildBundles%5D=bundleType,requiredCapabilities,supportedArchitectures,deviceProtocols&limit%5BbuildBundles%5D=10', 'the builds with their test states');
  if (!builds) builds = await all('/v1/builds?filter%5Bapp%5D=' + encodeURIComponent(app.id) + '&sort=-uploadedDate&limit=10&fields%5Bbuilds%5D=version,uploadedDate,expirationDate,expired,minOsVersion,processingState,usesNonExemptEncryption', 'the builds');
  const extra = new Map(((builds && builds.included) || []).map(x => [x.type + '/' + x.id, x.attributes || {}]));
  const versionOf = new Map();
  const list = (builds && builds.data) || [];
  for (const b of list) hide.push(b.id);
  say(list.length ? 'TestFlight has ' + list.length + ' build' + (list.length === 1 ? '' : 's') + ' of the app (newest first):' : 'App Store Connect has no build of the app.');
  for (const b of list) {
    const a = b.attributes || {}, rel = b.relationships || {};
    versionOf.set(b.id, word(a.version));
    const beta = (rel.buildBetaDetail && rel.buildBetaDetail.data) ? extra.get('buildBetaDetails/' + rel.buildBetaDetail.data.id) || {} : {};
    const bundles = ((rel.buildBundles && rel.buildBundles.data) || []).map(x => extra.get('buildBundles/' + x.id)).filter(Boolean);
    say('  build ' + word(a.version) + ': sent ' + when(a.uploadedDate) + ', processing ' + word(a.processingState)
      + ', expired ' + (a.expired ? 'YES' : 'no') + ' (it expires ' + when(a.expirationDate) + ')'
      + ', for internal testers ' + word(beta.internalBuildState) + ', for external testers ' + word(beta.externalBuildState)
      + ', audience ' + word(a.buildAudienceType) + ', encryption ' + word(a.usesNonExemptEncryption) + ', iOS ' + word(a.minOsVersion) + ' and later'
      + (bundles.length ? ', needs ' + bundles.map(x => [word(x.bundleType), ((x.requiredCapabilities || []).map(word).join('+') || 'nothing'), ((x.supportedArchitectures || []).map(word).join('+') || '?')].join(' ')).join('; ') : ''));
  }

  // The tester groups. Numbered in Apple's order: their names are not printed.
  const groups = await all('/v1/betaGroups?filter%5Bapp%5D=' + encodeURIComponent(app.id) + '&fields%5BbetaGroups%5D=isInternalGroup,hasAccessToAllBuilds,publicLinkEnabled&limit=50', 'the tester groups');
  const gl = (groups && groups.data) || [];
  if (groups) say(gl.length ? 'The app has ' + gl.length + ' tester group' + (gl.length === 1 ? '' : 's') + ':' : 'The app has no tester group yet, so no one can install a build. In App Store Connect: the app, TestFlight, the plus beside Internal Testing.');
  let n = 0;
  for (const g of gl) hide.push(g.id);
  for (const g of gl) {
    n++;
    const a = g.attributes || {};
    const inGroup = await all('/v1/betaGroups/' + encodeURIComponent(g.id) + '/builds?fields%5Bbuilds%5D=version,expired&limit=50', 'the builds of group ' + n);
    const gb = ((inGroup && inGroup.data) || []).map(b => word(b.attributes && b.attributes.version) + (b.attributes && b.attributes.expired ? ' (expired)' : ''));
    const testers = await all('/v1/betaGroups/' + encodeURIComponent(g.id) + '/betaTesters?fields%5BbetaTesters%5D=state,inviteType&limit=200', 'the testers of group ' + n)
      || await all('/v1/betaGroups/' + encodeURIComponent(g.id) + '/betaTesters?fields%5BbetaTesters%5D=inviteType&limit=200', 'the testers of group ' + n + ' without their state');
    const count = {};
    for (const t of ((testers && testers.data) || [])) { const k = word(t.attributes && t.attributes.state) + ' by ' + word(t.attributes && t.attributes.inviteType); count[k] = (count[k] || 0) + 1; }
    say('  group ' + n + ': ' + (a.isInternalGroup ? 'internal' : 'external') + ', gets every build by itself ' + (a.hasAccessToAllBuilds ? 'yes' : 'no')
      + ', builds in it: ' + (gb.length ? gb.join(', ') : 'none')
      + ', testers: ' + (Object.keys(count).length ? Object.entries(count).map(([k, v]) => v + ' ' + k).join(', ') : 'none'));
  }

  // Testers added to a build one by one, outside any group, and how often each build was offered, installed and opened.
  for (const b of list.slice(0, 4)) {
    const v = versionOf.get(b.id);
    const one = await all('/v1/builds/' + encodeURIComponent(b.id) + '/individualTesters?fields%5BbetaTesters%5D=state&limit=200', 'the testers of build ' + v);
    const use = await all('/v1/builds/' + encodeURIComponent(b.id) + '/metrics/betaBuildUsages', 'the use of build ' + v);
    const sum = {};
    for (const d of ((use && use.data) || [])) for (const p of (d.dataPoints || [])) for (const [k, n] of Object.entries(p.values || {})) if (typeof n === 'number') sum[k] = (sum[k] || 0) + n;
    say('  build ' + v + ': ' + (one ? ((one.data || []).length) + ' tester(s) of its own outside the groups' : 'testers of its own not known')
      + (use ? ', ' + (Object.keys(sum).length ? Object.entries(sum).map(([k, n]) => word(k).replace(/Count$/, '') + ' ' + n).join(', ') : 'no use counted yet') : '') + '.');
  }

  // The app's own records that TestFlight reads: all its testers by state, its version trains, its test texts and
  // licence, its age rating. Only states, counts and Apple's words are printed.
  const testersOfApp = await all('/v1/betaTesters?filter%5Bapps%5D=' + encodeURIComponent(app.id) + '&fields%5BbetaTesters%5D=state,inviteType&limit=200', 'the testers of the app');
  if (testersOfApp) {
    const count = {};
    for (const t of (testersOfApp.data || [])) { const k = word(t.attributes && t.attributes.state) + ' by ' + word(t.attributes && t.attributes.inviteType); count[k] = (count[k] || 0) + 1; }
    say('The app has ' + (testersOfApp.data || []).length + ' tester(s) in all' + (Object.keys(count).length ? ': ' + Object.entries(count).map(([k, v]) => v + ' ' + k).join(', ') : '') + '.');
    for (const t of (testersOfApp.data || [])) hide.push(t.id);
    // Where the invitation goes, without the address: only whether it is the sign-in of a user of App Store Connect,
    // and the provider when it is a common one (a domain of one's own could carry a name, so it is not printed).
    const users = await all('/v1/users?fields%5Busers%5D=username,roles,allAppsVisible&limit=100', 'the users of App Store Connect');
    const signIns = new Set(((users && users.data) || []).map(u => String(u.attributes && u.attributes.username || '').trim().toLowerCase()).filter(Boolean));
    const holder = new Set(((users && users.data) || []).filter(u => ((u.attributes && u.attributes.roles) || []).includes('ACCOUNT_HOLDER')).map(u => String(u.attributes.username || '').trim().toLowerCase()));
    if (users) say('App Store Connect has ' + signIns.size + ' user(s): ' + ((users.data || []).map(u => (((u.attributes && u.attributes.roles) || []).includes('ACCOUNT_HOLDER') ? 'the account holder' : 'another user') + ' (' + (u.attributes && u.attributes.allAppsVisible ? 'all apps' : 'some apps') + ')').join(', ') || 'none') + '.');
    const common = ['gmail.com', 'googlemail.com', 'icloud.com', 'me.com', 'mac.com', 'outlook.com', 'hotmail.com', 'live.com', 'msn.com', 'yahoo.com', 'privaterelay.appleid.com', 'proton.me', 'protonmail.com', 'yandex.com', 'aol.com'];
    for (const t of (testersOfApp.data || []).slice(0, 3)) {
      const one = await all('/v1/betaTesters/' + encodeURIComponent(t.id) + '?fields%5BbetaTesters%5D=email,inviteType,state', 'the address of a tester');
      const mail = String(one && one.data && one.data.attributes && one.data.attributes.email || '').trim().toLowerCase();
      if (one) {
        const domain = mail.split('@')[1] || '';
        say('  a tester (' + word(t.attributes && t.attributes.state) + '): invitations go to ' + (mail ? 'an address at ' + (common.includes(domain) ? domain : 'a domain of its own') : 'no address')
          + (users ? ', which ' + (holder.has(mail) ? 'is the sign-in of the account holder' : signIns.has(mail) ? 'is the sign-in of another user of App Store Connect' : 'is NOT the sign-in of a user of App Store Connect') : '') + '.');
      }
      const own = await all('/v1/betaTesters/' + encodeURIComponent(t.id) + '/relationships/builds?limit=50', 'the builds of a tester');
      const apps = await all('/v1/betaTesters/' + encodeURIComponent(t.id) + '/relationships/apps?limit=50', 'the apps of a tester');
      const groupsOf = await all('/v1/betaTesters/' + encodeURIComponent(t.id) + '/relationships/betaGroups?limit=50', 'the groups of a tester');
      say('  a tester (' + word(t.attributes && t.attributes.state) + '): ' + (own ? (own.data || []).length : '?') + ' build(s) given to them alone, ' + (apps ? (apps.data || []).length : '?') + ' app(s), ' + (groupsOf ? (groupsOf.data || []).length : '?') + ' group(s).');
    }
  }
  const trains = await all('/v1/apps/' + encodeURIComponent(app.id) + '/preReleaseVersions?fields%5BpreReleaseVersions%5D=version,platform&limit=20', 'the version trains');
  if (trains) say('Version trains: ' + ((trains.data || []).map(v => word(v.attributes && v.attributes.version) + ' ' + word(v.attributes && v.attributes.platform)).join(', ') || 'none') + '.');
  const licence = await all('/v1/apps/' + encodeURIComponent(app.id) + '/betaLicenseAgreement?fields%5BbetaLicenseAgreements%5D=agreementText', 'the beta licence');
  if (licence) say('The beta licence has ' + String((licence.data && licence.data.attributes && licence.data.attributes.agreementText) || '').length + ' characters of its own text.');
  const texts = await all('/v1/apps/' + encodeURIComponent(app.id) + '/betaAppLocalizations?fields%5BbetaAppLocalizations%5D=locale&limit=50', 'the test texts');
  if (texts) say('Test texts in ' + ((texts.data || []).map(x => word(x.attributes && x.attributes.locale)).join(', ') || 'no language') + '.');
  const infos = await all('/v1/apps/' + encodeURIComponent(app.id) + '/appInfos?fields%5BappInfos%5D=state,appStoreState,appStoreAgeRating&limit=10', 'the app information');
  if (infos) say('App information: ' + ((infos.data || []).map(x => 'state ' + word(x.attributes && (x.attributes.state || x.attributes.appStoreState)) + ', age rating ' + word(x.attributes && x.attributes.appStoreAgeRating)).join('; ') || 'none') + '.');
  const record = await all('/v1/apps/' + encodeURIComponent(app.id) + '?fields%5Bapps%5D=primaryLocale,contentRightsDeclaration,isOrEverWasMadeForKids', 'the app record');
  if (record && record.data) { const a = record.data.attributes || {}; say('App record: language ' + word(a.primaryLocale) + ', content rights ' + word(a.contentRightsDeclaration) + ', made for kids ' + word(a.isOrEverWasMadeForKids) + '.'); }

  // What the account holds for signing: distribution certificates and the profiles the builds made.
  const certs = await all('/v1/certificates?filter%5BcertificateType%5D=DISTRIBUTION,IOS_DISTRIBUTION&fields%5Bcertificates%5D=certificateType,expirationDate&limit=200', 'the certificates');
  if (certs) say('The account has ' + (certs.data || []).length + ' distribution certificate(s), good until ' + ((certs.data || []).map(c => when(c.attributes && c.attributes.expirationDate).slice(0, 10)).join(', ') || '-') + '.');
  const profiles = await all('/v1/profiles?filter%5BprofileType%5D=IOS_APP_STORE&fields%5Bprofiles%5D=name,profileState,expirationDate&limit=200', 'the profiles');
  if (profiles) {
    const ours = (profiles.data || []).filter(p => p && p.attributes && ['Better by Day build ', 'Ascend 66 build '].some(start => String(p.attributes.name || '').startsWith(start)));
    say('The account has ' + (profiles.data || []).length + ' App Store profile(s), ' + ours.length + ' of them made by a build of this job' + (ours.length ? ' (' + ours.map(p => word(p.attributes.profileState)).join(', ') + ')' : '') + '.');
  }
  return { ok: true, lines };
}

// Two steps that change the account, each only when something is missing, and each said in the log:
//   register  registers the app's identifier (capacitor.config.json appId) in the developer account, so that
//             App Store Connect offers it when the app is made there. Nothing is done when it is there already.
//   testers   gives the app an internal tester group that gets every build, when it has none, and puts the users
//             of the App Store Connect account into it, when they are not in it. Apple then invites them by e-mail.
// They print counts and Apple's state words only: no address, name or id.
async function change({ key, keyId, issuer, team, id, send, mode }) {
  const lines = [], say = t => lines.push(['say', t]), warn = t => lines.push(['warn', t]), fail = t => (lines.push(['fail', t]), { ok: false, lines });
  const hide = [keyId, issuer, team];
  const call = async (method, query, body) => {
    try { return await send(method, APPLE + query, { Authorization: 'Bearer ' + pass(key, keyId, issuer), 'Content-Type': 'application/json' }, body ? JSON.stringify(body) : undefined); }
    catch (e) { return { status: 0, body: null, why: String(e && e.message || e) }; }
  };
  const said = r => r.status + ' (' + (r.status === 0 ? r.why : words(r.body, hide)) + ')';
  const ids = await call('GET', '/v1/bundleIds?filter%5Bidentifier%5D=' + encodeURIComponent(id) + '&fields%5BbundleIds%5D=identifier&limit=200');
  if (ids.status !== 200) return fail('Apple did not answer the question about the identifier: ' + said(ids));
  const mine = (ids.body && ids.body.data || []).find(b => b && b.attributes && b.attributes.identifier === id);

  if (mode === 'register') {
    if (mine) { say('The identifier ' + id + ' is registered in the developer account.'); return { ok: true, lines }; }
    const made = await call('POST', '/v1/bundleIds', { data: { type: 'bundleIds', attributes: { identifier: id, name: 'Better by Day', platform: 'IOS' } } });
    if (made.status !== 201) return fail('Apple did not register the identifier ' + id + ': ' + said(made));
    say('Registered the identifier ' + id + ' in the developer account. App Store Connect now offers it as the Bundle ID of a new app.');
    return { ok: true, lines };
  }

  // testers
  const apps = await call('GET', '/v1/apps?filter%5BbundleId%5D=' + encodeURIComponent(id) + '&fields%5Bapps%5D=bundleId&limit=200');
  const app = apps.status === 200 && (apps.body && apps.body.data || []).find(a => a && a.attributes && a.attributes.bundleId === id);
  if (!app) return fail('App Store Connect has no app with the identifier ' + id + ', so no tester group could be made: ' + said(apps));
  hide.push(app.id);
  const groups = await call('GET', '/v1/betaGroups?filter%5Bapp%5D=' + encodeURIComponent(app.id) + '&fields%5BbetaGroups%5D=isInternalGroup,hasAccessToAllBuilds&limit=50');
  if (groups.status !== 200) return fail('Apple did not answer the question about the tester groups: ' + said(groups));
  let group = (groups.body.data || []).find(g => g.attributes && g.attributes.isInternalGroup);
  if (!group) {
    const made = await call('POST', '/v1/betaGroups', { data: { type: 'betaGroups', attributes: { name: 'Testers', isInternalGroup: true, hasAccessToAllBuilds: true }, relationships: { app: { data: { type: 'apps', id: app.id } } } } });
    if (made.status !== 201) return fail('Apple did not make an internal tester group: ' + said(made) + '. Make it in App Store Connect: the app, TestFlight, the plus beside Internal Testing, and add yourself.');
    group = made.body.data;
    say('Made an internal tester group, "Testers", that gets every build by itself.');
  } else say('The app has an internal tester group' + (group.attributes.hasAccessToAllBuilds ? ' that gets every build by itself.' : '. It does not get every build by itself: builds are added to it by hand.'));
  hide.push(group.id);
  const users = await call('GET', '/v1/users?fields%5Busers%5D=username,firstName,lastName&limit=100');
  if (users.status !== 200) return fail('Apple did not answer the question about the users: ' + said(users));
  const inGroup = await call('GET', '/v1/betaGroups/' + encodeURIComponent(group.id) + '/betaTesters?fields%5BbetaTesters%5D=email,state&limit=200');
  const there = new Set(((inGroup.body && inGroup.body.data) || []).map(t => String(t.attributes && t.attributes.email || '').trim().toLowerCase()));
  let added = 0, already = 0;
  for (const u of users.body.data || []) {
    const a = u.attributes || {}, mail = String(a.username || '').trim().toLowerCase();
    if (!mail.includes('@')) continue;
    if (there.has(mail)) { already++; continue; }
    hide.push(u.id, mail, a.firstName, a.lastName);
    let r = await call('POST', '/v1/betaTesters', { data: { type: 'betaTesters', attributes: { email: mail, firstName: a.firstName || undefined, lastName: a.lastName || undefined }, relationships: { betaGroups: { data: [{ type: 'betaGroups', id: group.id }] } } } });
    if (r.status === 409) {
      // Apple knows this tester already, from this team: put that tester into the group.
      const known = await call('GET', '/v1/betaTesters?filter%5Bemail%5D=' + encodeURIComponent(mail) + '&fields%5BbetaTesters%5D=email&limit=10');
      const t = known.status === 200 && (known.body.data || [])[0];
      if (t) { hide.push(t.id); r = await call('POST', '/v1/betaGroups/' + encodeURIComponent(group.id) + '/relationships/betaTesters', { data: [{ type: 'betaTesters', id: t.id }] }); }
    }
    if (r.status >= 200 && r.status < 300) added++;
    else warn('A user of the account could not be put into the tester group: ' + said(r) + '. Add them in App Store Connect: the app, TestFlight, the group, the plus beside Testers.');
  }
  say([added ? 'Put ' + added + ' user(s) of the account into the tester group; Apple invites them by e-mail.' : '', already ? already + ' user(s) were in it already.' : ''].filter(Boolean).join(' ') || 'No user of the account could be put into the group.');
  return { ok: true, lines };
}

async function main() {
  const need = name => process.env[name] || (console.error('::error::' + name + ' is missing.'), process.exit(1));
  const keyId = need('KEY_ID'), issuer = need('ISSUER_ID'), team = need('TEAM');
  const key = fs.readFileSync(path.join(process.env.HOME, '.appstoreconnect', 'private_keys', 'AuthKey_' + keyId + '.p8'), 'utf8');
  const id = require('../capacitor.config.json').appId;
  const get = async (url, headers) => { const r = await fetch(url, { headers, signal: AbortSignal.timeout(30000) }); let body = null; try { body = await r.json(); } catch (e) {} return { status: r.status, body }; };
  const send = async (method, url, headers, body) => { const r = await fetch(url, { method, headers, body, signal: AbortSignal.timeout(30000) }); let answer = null; try { answer = await r.json(); } catch (e) {} return { status: r.status, body: answer }; };
  const mode = process.argv[2] || 'ask';
  const { ok, lines } = await (mode === 'register' || mode === 'testers' ? change({ key, keyId, issuer, team, id, send, mode })
    : (mode === 'report' ? report : ask)({ key, keyId, issuer, team, id, get }));
  for (const [kind, text] of lines) console.log(kind === 'say' ? text : (kind === 'warn' ? '::warning::' : '::error::') + text);
  process.exit(ok ? 0 : 1);
}

if (require.main === module) main().catch(e => { console.error('::error::Asking Apple failed: ' + (e && e.message || e)); process.exit(1); });
module.exports = { pass, ask, report, change, words };
