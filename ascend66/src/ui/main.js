// ---------- start-up, the clock, and what happens when a day turns over ----------
MODALS.finale = () => `<div class="mbox clear"><p class="pill">${ic('crown')} Program complete</p><h2 class="stamp"><em>66</em> / 66</h2><p class="mtext">${esc(S.name)}, sixty-six days ago you answered a few questions about yourself. Go and look at the bars now.</p><button class="key or big" data-act="closeModal">See where I landed</button></div>`;

// What the days that passed left behind: said once, in one window, then the small things.
function afterSettle(ev) {
  if (!ev || !ev.length) return;
  // The window opens only for a real loss or news. A shadow that got away on a kept day is one quiet line.
  if (ev.some(e => ['missed', 'reset', 'pass', 'seasonEnd', 'hardExit'].includes(e.type))) showModal('away', { ev, enter: () => { if (ev.some(e => e.type === 'reset')) { sfx.bad(); buzz([60, 60, 120]); } } });
  else { const gone = ev.filter(e => e.type === 'escaped'); if (gone.length) toast(`${ic('eye')} ${gone.length === 1 ? `<b>${esc(gone[0].foe.name)}</b> got away yesterday.` : `${gone.length} shadows got away.`}`, '', 2200); }
  // A run that ran out while nobody played ends without a finale; the Today page says so instead.
  if (ev.some(e => e.type === 'finished' && !e.quiet)) showModal('finale', { enter: () => { sfx.clear(); buzz([30, 40, 30, 40, 120]); fx.confetti(); fx.rise(90); } });
  celebrate(ev.filter(e => e.type === 'ach' || e.type === 'level'));
}

// Four times a second: the running tools, and the moment a new day begins (4:00) while the app is open.
function tick() {
  toolsTick();
  release(); pump();
  if (!S || !S.program || ui.ob) return;
  const t = E.today(S, now());
  if (!ui.seen) { ui.seen = t; return; }
  if (t === ui.seen) return;
  const ev = E.settle(S, now());
  ui.seen = E.today(S, now()); ui.day = 0; ui.filter = 'todo';
  commit();
  if (ui.seen <= S.program.len) toast(`${ic('sun')} A new day. <b>Day ${ui.seen}</b>`, '', 3000);
  afterSettle(ev);
}

document.body.insertAdjacentHTML('beforeend', DEFS);
function begin() {
  S = readSave();
  if (S && S.program) {
    const ev = E.settle(S, now());
    ui.seen = E.today(S, now());
    save(); render(); afterSettle(ev);
  } else { ui.ob = obNew(); render(); }
  root.classList.add('ready');
}
// A phone may clear the storage of the web view inside the native app, and then the save would be gone. The app
// keeps a second copy in its own files (native.js). When web storage comes up empty there, that copy is asked for
// first and put back, and the first screen waits the moment that takes.
let stored = false;
try { stored = !!localStorage.getItem(KEY); } catch (e) {}
if (!stored && Shell && Shell.kept) Shell.kept().then(text => { if (text && E.load(text)) { localStorage.setItem(KEY, text); console.log('Ascend 66 took its save back from the app\'s own files'); } }).catch(() => {}).then(begin);
else begin();
setInterval(tick, 250);
document.addEventListener('visibilitychange', () => { if (document.hidden) { flushNote(); if (S && S.program) save(); } else { tick(); heal(); } });
window.addEventListener('pagehide', () => { flushNote(); if (S && S.program) save(); });
if (Shell) {
  let told = false;
  Shell.onChange(() => {
    render();
    if (Shell.updateReady && !told) { told = true; toast(`${ic('bolt')}<span>A new version is ready.</span><button class="link" data-act="appUpdate">Update</button>`, '', 9000); }
  });
}
