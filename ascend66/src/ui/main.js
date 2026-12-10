// ---------- start-up, the clock, and what happens when a day turns over ----------
// What the days that passed left behind: said once, in one window, then the small things.
function afterSettle(ev) {
  if (!ev || !ev.length) return;
  // The window opens only for a real loss or news. A shadow that got away on a kept day is one quiet line.
  if (ev.some(e => ['missed', 'reset', 'pass', 'seasonEnd', 'hardExit', 'back'].includes(e.type))) showModal('away', { ev, enter: () => { if (ev.some(e => e.type === 'reset')) { sfx.bad(); buzz('fail'); } } });
  else {
    const gone = ev.filter(e => e.type === 'escaped'), st = ev.filter(e => e.type === 'stands').pop();
    if (gone.length) toast(`${ic('eye')} ${gone.length === 1 ? `<b>${esc(gone[0].foe.name)}</b> got away yesterday.` : `${gone.length} shadows got away.`}`, '', 2200);
    // A boss of the road that was tried and not beaten: it is still there, and it asks less.
    if (st) toast(`${ic('crown')} <b>${esc(st.foe.name)}</b> still stands. It asks ${Math.round(st.mark * 100)}% now.`, '', 3600);
    // A rest day from the pack covered a missed day: the streak stands.
    const rest = ev.filter(e => e.type === 'rested');
    if (rest.length) toast(`${ic('bed')} ${rest.length === 1 ? `A rest day from your pack covered Day ${dayNo(S.program, rest[0].day)}` : `${rest.length} rest days from your pack were used`}. Your streak stands.`, 'good', 3600);
  }
  // An arc that ended while the app was closed: the next one has begun. Its look back opens if it was not seen on the
  // last day, unless the last week went unplayed; then the keepsake waits on the Today page.
  const arcs = ev.filter(e => e.type === 'arc');
  for (const a of arcs) if (!a.auto) toast(`${ic(a.hold ? 'shield' : 'trend')} ${a.hold ? 'Your Hold goes on' : 'Arc ' + a.arc + ' begins'}.${a.carry ? ` Your ${a.carry}-day streak came along.` : ''}`, 'good', 3600);
  const last = arcs.filter(a => a.was && !a.was.quiet && a.was.arc === S.program.arc - 1).pop(), k = last && S.keeps.find(x => x.id === last.was.id && !x.seen);
  if (k && !S.sample) lookOpen(k.id);
  celebrate(ev.filter(e => e.type === 'ach' || e.type === 'level'));
}

// Four times a second: the running tools, and the moment a new day begins (4:00) while the app is open.
function tick() {
  toolsTick();
  if (root.classList.contains('typing') && !isField(document.activeElement)) { root.classList.remove('typing'); heal(); }   // a field that left without saying so
  release(); pump();
  if (!S || !S.program || ui.ob) return;
  // A pause that begins or ends at 4:00 changes the page as much as a new day does.
  const mark = () => String(E.today(S, now())) + (E.paused(S, now()) ? 'p' : ''), t = mark();
  if (!ui.seen) { ui.seen = t; return; }
  if (t === String(ui.seen)) return;
  const ev = E.settle(S, now());
  ui.seen = mark(); ui.day = 0; ui.filter = 'todo';
  commit();
  if (!E.paused(S, now())) toast(`${ic('sun')} A new day. <b>${hereOf(today())}</b>`, '', 3000);
  afterSettle(ev);
}

document.body.insertAdjacentHTML('beforeend', DEFS);
function begin() {
  S = readSave();
  if (S && S.program) {
    const ev = E.settle(S, now());
    ui.seen = E.today(S, now()) + (E.paused(S, now()) ? 'p' : '');
    save(); render(); afterSettle(ev);
  } else { ui.ob = obNew(); render(); }
  root.classList.add('ready');
  if (window.LaunchTo) { const r = window.LaunchTo; window.LaunchTo = ''; launchTo(r); }
}
// Asked from outside the app for a screen (A-125): the icon's long-press menu, a link betterbyday://count, Siri or the Action
// Button, by way of the native shell (SceneDelegate.swift). "count" opens the rep counter: the Train tab on a day with
// something to count, else the counter's page. The opening and a journey not begun stay where they are. The answer is 1
// once the page is up, so the shell stops asking.
function launchTo(r) {
  if (!root.classList.contains('ready')) return 0;
  const go = r === 'count' && S && S.program && !ui.ob;
  console.log('Asked from outside: ' + r + (go ? '' : ' (nothing to open yet)'));
  if (!go) return 1;
  if (ui.sheet) { ui.sheet = null; }
  if (trainCounts()) ctTo('');
  else if (!onTop('counter')) { ui.pages = []; ui.tab = 'tools'; ui.wsel = TOOLS.findIndex(x => x.id === 'counter'); acts.tool(null, 'counter'); }
  return 1;
}
window.launchTo = launchTo;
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
