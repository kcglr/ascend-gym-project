// Writes the two pages the App Store listing points at, beside the app on the site:
//   privacy.html   the privacy policy (the App Store's "Privacy Policy URL")
//   support.html   help and contact (the App Store's "Support URL")
// The words of the policy come from D66.LEGAL in src/data.js, the same text the app shows in Settings, so the
// two cannot drift apart. build.js calls this with its own write(); nothing here reads the network.
const fs = require('fs'), path = require('path');
const D = require('./src/data.js');
const L = D.LEGAL;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const font = f => 'data:font/woff2;base64,' + fs.readFileSync(path.join(__dirname, 'fonts', f)).toString('base64');

const shell = (title, lead, body) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)} · Logged In app</title>
<meta name="description" content="${esc(lead)}">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#1b1422">
<link rel="icon" type="image/png" sizes="32x32" href="icons/favicon-32.png">
<style>
@font-face { font-family: "Saira"; font-weight: 100 900; font-stretch: 50% 125%; font-display: swap; src: url(${font('saira-latin.woff2')}) format("woff2"); }
* { box-sizing: border-box; margin: 0; }
html { background: #1b1422; color: #fff4ec; font: 16px/1.6 "Figtree", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; -webkit-text-size-adjust: 100%; }
body { min-height: 100vh; padding: 0 max(20px, env(safe-area-inset-right)) 64px max(20px, env(safe-area-inset-left)); background: radial-gradient(120% 420px at 50% -120px, rgba(255, 168, 130, .16), transparent 70%) no-repeat; }
main { max-width: 680px; margin: 0 auto; }
header { display: flex; align-items: center; gap: 10px; padding: 26px 0 34px; }
header a { display: flex; align-items: center; gap: 10px; color: inherit; text-decoration: none; font: 800 15px/1 "Saira", sans-serif; font-stretch: 100%; letter-spacing: .14em; text-transform: uppercase; }
header a b { background: linear-gradient(100deg, #ffd27a, #ff9a8b 46%, #d39bff); -webkit-background-clip: text; background-clip: text; color: transparent; }
header img { width: 30px; height: 30px; border-radius: 8px; box-shadow: 0 0 24px rgba(255, 168, 130, .45); }
h1 { font: 900 clamp(34px, 9vw, 52px)/.95 "Saira", sans-serif; font-stretch: 62%; text-transform: uppercase; letter-spacing: .01em; }
.lead { margin: 14px 0 6px; font-size: 18px; color: #fff4ec; }
.date { font: 12px/1 ui-monospace, "SF Mono", Menlo, monospace; letter-spacing: .12em; text-transform: uppercase; color: #a8949c; margin-bottom: 30px; }
section { padding: 18px 0; border-top: 1px solid rgba(255, 240, 230, .12); }
h2 { font: 800 17px/1.25 "Saira", sans-serif; font-stretch: 100%; margin-bottom: 8px; color: #ffd0b0; }
p { color: #ead8d3; }
p + p { margin-top: 10px; }
a { color: #ffc4a3; text-underline-offset: 3px; }
footer { margin-top: 30px; padding-top: 18px; border-top: 1px solid rgba(255, 240, 230, .12); font-size: 13.5px; color: #a8949c; }
footer a { color: inherit; }
</style>
</head>
<body>
<main>
<header><a href="./"><img src="icons/icon-192.png" alt="" width="30" height="30"><span><b>Logged</b> In</span></a></header>
<h1>${esc(title)}</h1>
<p class="lead">${esc(lead)}</p>
${body}
<footer><a href="./">Open the app</a> · <a href="privacy.html">Privacy</a> · <a href="support.html">Help and contact</a></footer>
</main>
</body>
</html>
`;
const sections = list => list.map(([h, ps]) => `<section><h2>${esc(h)}</h2>${ps.map(t => `<p>${esc(t)}</p>`).join('')}</section>`).join('\n');

// What people ask first. Kept here, not in the app: it is a web page for someone who is stuck outside the app.
const HELP = [
  ['Do I have to log in?', ['No. Logged In is the name of a habit app, and the name is about logging your day: you log what you did, and you are in. There are no accounts, no password and nothing to sign in to, and the app cannot help with signing in to any other service.']],
  ['Where is my progress kept?', ['On your device, inside the app. There are no accounts and nothing is stored online, so a backup is the only copy that survives a lost or reset phone.']],
  ['How do I back up and restore?', ['Open Settings (the gear on Today), then Your data. Save a backup file, or copy the backup as text into a note. On a new phone, choose Restore a backup and pick the file or paste the text. Journal photos are not part of a backup.']],
  ['When does a new day start?', ['At 4:00 in the morning, so a late night still counts for the day it belongs to. Two finished tasks keep the streak alive.']],
  ['What does Hard Mode do, and can I leave it?', ['In Hard Mode a missed day sends the run back to Day 1, with one pass. The program cannot be edited and a skipped task costs XP. It cannot be switched off during a run. Restart from Day 1 or retake the questions in Settings to begin a run without it.']],
  ['Who are the people on the league table?', ['They are simulated on your device, and the app says so on the table. With no accounts there is nobody real to rank against. Friends are real: you swap codes with them yourself.']],
  ['How do I delete everything?', ['Settings, Start over, Erase everything. Deleting the app does the same.']],
  ['Is this medical advice?', ['No. Logged In is a habit tracker. Talk to a doctor before you start a new exercise plan, cold exposure or a change of diet.']],
];

module.exports = write => {
  const contact = `<section><h2>Contact</h2><p>Questions, problems and requests go to <a href="${esc(L.contactUrl)}">${esc(L.contactName)}</a>. Say what phone you use and which version the app shows in Settings. Please do not post anything private there: the list is public.</p></section>`;
  write('site/66/privacy.html', shell('Privacy policy', 'The Logged In app keeps what you enter on your device. It has no accounts, no sign-in, no server, no advertising and no tracking.',
    `<p class="date">Last updated ${esc(L.updated)}</p>\n` + sections(L.privacy) + '\n' + contact));
  write('site/66/support.html', shell('Help and contact', 'Answers to the usual questions about the Logged In app, and where to write when something in it is not working.',
    sections(HELP) + '\n' + contact));
  return ['privacy.html', 'support.html'];
};
