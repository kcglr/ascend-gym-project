// ---------- the tools: seven small helpers, each feeding the task of the day it belongs to ----------
// A running session lives here, not in the save: it is measured against the real clock, and the ticker in
// main.js moves its numbers on the page without redrawing the page. `fin` is the session that has just ended, shown on
// its own page until the page is left.
const tl = { focus: null, calm: null, lock: null, lift: null, count: null, rest: 0, restOf: 0, wl: null, fin: null };
const speech = 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
const liveDay = () => { if (!S || !S.program) return 0; const t = today(); return t <= S.program.len ? t : 0; };
const toolTask = kind => { const t = liveDay(); return (t && E.tasksOn(S, t).find(x => E.H(x).tool === kind && !(E.entry(S, t, x.id) || {}).done)) || null; };
const feeds = kind => { const tk = toolTask(kind); return tk ? `counts toward <b>${esc(E.title(tk, today()))}</b>` : ''; };
function feedsLine(kind) {
  const tk = toolTask(kind); if (!tk) return '';
  const t = today(), s = E.status(S, t, tk);
  return `<p class="aim">${ic('target')}<span>Counts toward <b>${esc(E.title(tk, t))}</b>${s.kind === 'count' ? ' (' + E.progressText(tk, t, s.v) + ')' : ''}.</span></p>`;
}
const setText = (sel, text) => { const n = $(sel); if (n && n.textContent !== text) n.textContent = text; };
const todayOnly = list => { const k = E.dayKey(now()); return list.filter(x => E.dayKey(x.at) === k); };
const thero = (name, over, title) => `<div class="thero">${cover(name)}<i class="shade"></i><p class="mono">${over}</p><h2>${title}</h2></div>`;
const clockAt = ms => new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
// The journey's time of a moment on the real clock (the Lab may have moved the journey ahead), never later than now: a
// session that ran out while the phone slept is credited to the day it ended (QA-13).
const whenReal = ms => Math.min(now(), ms + (now() - Date.now()));
const onTop = id => { const p = ui.pages[ui.pages.length - 1]; return !!p && p.id === id && !p.out && !ui.sheet && !ui.modal; };
// What a finished session earned, as one line: the task it ticked or fed, and the XP.
function earned(ev) {
  const d = ev.find(e => e.type === 'done'), f = ev.find(e => e.type === 'fed'), xp = ev.filter(e => e.type === 'bonus' || e.type === 'done').reduce((n, e) => n + (e.xp || 0), 0), tk = E.task(S, (d || f || {}).id);
  const plus = xp ? ` · <b>+${xp} XP</b>` : '';
  return d && tk ? `<b>${esc(E.H(tk).name)}</b> ticked${plus}` : f && tk ? `Counted toward <b>${esc(E.title(tk, today()))}</b>${plus}` : xp ? `<b>+${xp} XP</b>` : 'Logged for today.';
}
// The windows a finished session may have earned (a cleared board, a level) come a beat after its own last picture.
const afterTool = ev => { const rest = ev.filter(e => e.type !== 'fed' && e.type !== 'bonus'); if (rest.length) setTimeout(() => celebrate(rest), 900); };
MODALS.tdone = m => `<div class="mbox tdone"><p class="pill">${ic(m.icon)} ${m.pill}</p><h2 class="mh">${esc(m.title)}</h2><p class="mtext">${m.text}</p><button class="key or big" data-act="closeModal">Done</button></div>`;
// Everything that is running stops. An erase, a restore and its undo call this, so that no session sounds on over the
// first screen or is logged into another journey (QA-16).
function stopTools() { tl.focus = tl.calm = tl.lock = tl.lift = tl.count = tl.fin = null; tl.rest = tl.restOf = 0; voiceStop(); wake(false); sessType('ambient'); }
// A timer says three things and nothing while it runs: a soft strike when it starts, the bell when it has finished, and a
// falling pair when a session was left. A step down when it is paused, a touch when it goes on (AUD-34).
sfx.set = () => { tone(528, 0, 1.2, 'sine', .04); tone(1056, 0, .6, 'sine', .012); };
sfx.over = () => { tone(784, 0, .22, 'triangle', .04); tone(587, .14, .4, 'triangle', .04); };

// ----- the instrument: one dial for everything that is timed -----
// A closed ring is time. It has one tick for each unit of that time (a minute of a block), the share that has passed lit in
// the sheen with a bead of light at its head, and the tool's own painting, sharp, seen through it; the painting lights up as the
// time fills. The ticker writes --p once a second; nothing in the dial eases or glows through a filter, so a session that
// runs for an hour costs the phone one small repaint a second (UI-32).
function tdial(o) {
  const n = o.n, p = clamp(o.p || 0, 0, 1), lit = Math.floor(p * n + 1e-6);
  let ticks = '';
  for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, long = i % 5 === 0, r = long ? 137 : 140; ticks += `<line class="${long ? 'l' : ''}${i < lit ? ' on' : ''}" x1="${(150 + r * Math.sin(a)).toFixed(1)}" y1="${(150 - r * Math.cos(a)).toFixed(1)}" x2="${(150 + 148 * Math.sin(a)).toFixed(1)}" y2="${(150 - 148 * Math.cos(a)).toFixed(1)}"/>`; }
  const ring = 'M150 19A131 131 0 1 1 149.9 19';
  return `<div class="dial${o.moon ? ' moon' : ''}${o.cls ? ' ' + o.cls : ''}" id="${o.id}" style="--p:${p.toFixed(4)}">
    <div class="dwin">${pic(o.art, '', 1, true)}<i class="dsc"></i></div>
    <svg viewBox="0 0 300 300" aria-hidden="true"><circle class="dtr" cx="150" cy="150" r="131"/><g class="dtk">${ticks}</g><path class="dgl" d="${ring}" pathLength="1000"/><path class="darc" d="${ring}" pathLength="1000"/></svg>
    <i class="darm"><i class="dbead"></i></i>
    <div class="dread"><b id="${o.id}-t">${o.big}</b><small id="${o.id}-s">${o.small || ''}</small></div>
  </div>`;
}
function setDial(sel, p) {
  const n = $(sel); if (!n) return;
  const v = clamp(p, 0, 1).toFixed(4); if (n.style.getPropertyValue('--p') === v) return;
  n.style.setProperty('--p', v);
  const tk = n.querySelectorAll('.dtk line'), lit = Math.floor(Number(v) * tk.length + 1e-6);
  for (let i = 0; i < tk.length; i++) tk[i].classList.toggle('on', i < lit);
}
// The round keys under a running session: the small one ends it, the cream one in the middle pauses it.
const rkey = (act, icon, name, cls) => `<button class="rk${cls ? ' ' + cls : ''}" data-act="${act}" data-key="rk-${act}"><i>${ic(icon)}</i>${name}</button>`;
// The session that has just ended, on its own page: the closed ring, what was done and what it earned, and two keys.
const finStage = (o) => `<div class="pbody stage fin${o.moon ? ' moon' : ''}${o.bad ? ' bad' : ''}" data-key="st-${o.id}">
  <div class="st-inst">${tdial({ id: o.id, n: o.n, p: o.bad ? 0 : 1, art: o.art, moon: o.moon, big: o.big, small: o.small, cls: 'done' })}</div>
  <p class="st-status">${o.line}</p>
  <div class="st-low"><div class="row"><button class="key big" data-act="${o.again[0]}">${o.again[1]}</button><button class="key or big" data-act="finDone">Done</button></div></div>
</div>`;
acts.finDone = () => { tl.fin = null; sfx.tap(); closePage(); };

const TOOLS = [
  { id: 'focus', name: 'Focus timer', art: 'desk', icon: 'timer', sub: () => { const m = todayOnly(S.tools.focus).reduce((n, x) => n + x.min, 0); return m ? E.span(m) + ' today' : 'One block, one task'; } },
  { id: 'calm', name: 'Guided sessions', art: 'meditate', icon: 'lotus', sub: () => { const n = todayOnly(S.tools.calm).length; return n ? plural(n, 'session') + ' today' : 'Breathing and stillness'; } },
  { id: 'lift', name: 'Workout tracker', art: 'strength', icon: 'dumbbell', sub: () => { const l = todayOnly(S.tools.lifts); return l.length ? plural(l.reduce((n, x) => n + x.sets, 0), 'set') + ' today' : S.tools.lifts.length ? plural(S.tools.lifts.length, 'workout') + ' logged' : 'Sets, reps and rest'; } },
  { id: 'counter', name: 'Rep counter', art: 'hero', icon: 'hand', sub: () => { const tk = toolTask('counter'), t = today(); return tk ? E.progressText(tk, t, E.status(S, t, tk).v) : 'One tap for each rep'; } },
  { id: 'books', name: 'Book summaries', art: 'read', icon: 'book', sub: () => Object.keys(S.tools.books).length + ' of ' + D.BOOKS.length + ' read' },
  { id: 'lock', name: 'Phone down', art: 'phone', icon: 'phone', sub: () => { const m = todayOnly(S.tools.lock).reduce((n, x) => n + x.min, 0); return m ? E.span(m) + ' today' : 'A timer that notices if you leave'; } },
  { id: 'fuel', name: 'Fuel log', art: 'meal', icon: 'bowl', sub: () => { const f = E.fuel(S, now()); return f.list.length ? f.protein + ' g protein today' : 'Protein and calories'; } },
];
const running = id => (id === 'focus' ? tl.focus : id === 'calm' ? tl.calm : id === 'lock' ? tl.lock : id === 'lift' ? tl.lift : null);
TABS.tools = () => `<div class="tools" data-key="tools">${panes(`
  <header class="thead"><h1>Tools</h1><p>Each one counts toward its task</p></header>
  <div class="tgrid">${TOOLS.map((t, i) => `<button class="tcard${i === 0 ? ' wide' : ''}${running(t.id) ? ' live' : ''}" data-act="page:${t.id}" data-key="tc-${t.id}">${cover(t.art)}<i class="shade"></i>${running(t.id) ? `<em class="livechip">${ic('play')}<span id="lv-${t.id}">running</span></em>` : ''}<i class="tic">${ic(t.icon)}</i><b>${t.name}</b><small>${t.sub()}</small></button>`).join('')}</div>`, toolsAside())}
</div>`;
// The right half of Tools on a wide screen, until a tool is opened there: which tools count toward today's tasks.
function toolsAside() {
  const t = liveDay(), feeds = TOOLS.map(x => [x, toolTask(x.id)]).filter(x => x[1]);
  return `<div class="taside wideonly" data-key="taside">
    <div class="thero tall">${cover('meditate')}<i class="shade"></i><p class="mono">Pick one on the left</p><h2>Seven small tools</h2></div>
    ${feeds.length ? `<section class="panel">${lab('Counting toward today', plural(feeds.length, 'task'))}<div class="tfeeds">${feeds.map(([x, tk]) => `<button class="rowbtn" data-act="page:${x.id}">${ic(x.icon)}<span><b>${x.name}</b><small>Counts toward ${esc(E.title(tk, t))}</small></span>${ic('right')}</button>`).join('')}</div></section>`
      : `<p class="why">${ic('info')}<span>None of today's tasks needs a tool. They are here whenever you want one, and what you do in them is kept.</span></p>`}
  </div>`;
}
acts.tool = (t, kind, tid) => { closeSheet(); if (kind === 'counter') tl.count = null; openPage(kind, { tid }); };

// ----- focus timer -----
// One screen, set and then running: the dial does not move when the block starts. Before the start it shows the block that
// is chosen and when it would end; while it runs, the time left and the end; when it has ended, what was done.
const focusLeft = f => (f.paused ? f.left : Math.max(0, f.end - Date.now()));
PAGES.focus = () => {
  const f = tl.focus, fin = tl.fin && tl.fin.kind === 'focus' ? tl.fin : null, min = f ? f.min : ui.fmin || 25, feed = feeds('focus');
  if (fin && !f) return `${phead('Focus timer')}${finStage({ id: 'fo', n: fin.of, art: 'desk', big: fin.min, small: fin.min === 1 ? 'minute done' : 'minutes done', line: fin.line, again: ['foAgain', 'Another ' + fin.of] })}`;
  if (!f) {
    const blocks = todayOnly(S.tools.focus), mins = blocks.reduce((n, x) => n + x.min, 0), o = D.FOCUS.find(x => x.min === min);
    return `${phead('Focus timer')}<div class="pbody stage set" data-key="st-fo">
      <div class="st-inst">${tdial({ id: 'fo', n: min, p: 0, art: 'desk', big: min + ':00', small: o ? o.name : 'minutes' })}</div>
      <p class="st-status">Ends at <b>${clockAt(Date.now() + min * 60000)}</b>${feed ? ' · ' + feed : ''}</p>
      <div class="st-low">
        ${blocks.length ? `<p class="st-today">${blocks.slice(-6).map(() => '<i></i>').join('')}<span><b>${plural(blocks.length, 'block')}</b> today · ${E.span(mins)}</span></p>` : ''}
        <div class="presets">${D.FOCUS.map(o => `<button class="preset${min === o.min ? ' on' : ''}" data-act="foPick:${o.min}" data-key="fp-${o.min}"><b>${o.min}</b><small>${o.name}</small></button>`).join('')}</div>
        <button class="key or big" data-act="foStart">Start ${min} minutes</button>
      </div></div>`;
  }
  const left = focusLeft(f);
  return `${phead('Focus timer')}<div class="pbody stage run${f.paused ? ' paused' : ''}" data-key="st-fo">
    <div class="st-inst">${tdial({ id: 'fo', n: f.min, p: 1 - Math.ceil(left / 1000) * 1000 / (f.min * 60000), art: 'desk', big: mmss(left / 1000), small: f.paused ? 'Paused' : 'Ends ' + clockAt(f.end) })}</div>
    <p class="st-status">${feed ? feed.charAt(0).toUpperCase() + feed.slice(1) : 'Phone face down. One thing open.'}</p>
    <div class="st-low"><div class="dock">${rkey('foStop', 'x', 'Stop')}${rkey('foPause', f.paused ? 'play' : 'pause', f.paused ? 'Resume' : 'Pause', 'cr')}</div></div></div>`;
};
acts.foPick = (t, m) => { ui.fmin = Number(m); sfx.tap(); render(); };
acts.foStart = () => { const min = ui.fmin || 25; tl.fin = null; tl.focus = { min, t0: Date.now(), end: Date.now() + min * 60000, paused: false, left: 0 }; sfx.set(); buzz('select'); render(); };
acts.foAgain = () => { const fin = tl.fin; if (fin) ui.fmin = fin.of; acts.foStart(); };
acts.foPause = () => { const f = tl.focus; if (!f) return; if (f.paused) { f.end = Date.now() + f.left; f.paused = false; sfx.tap(); } else { f.left = focusLeft(f); f.paused = true; sfx.step(); } buzz('select'); render(); };
// A block that ran out is logged at its own end, also when the phone slept through it. On its own page the dial closes and
// says what was done; anywhere else a window says it.
function focusDone(min, full, at) {
  const f = tl.focus; tl.focus = null;
  const ev = E.logFocus(S, min, at || now()); commit();
  const late = full && f && Date.now() - f.end > 5000;
  if (full && !late) { sfx.bell(); buzz('success'); } else if (full) { sfx.done(); buzz('tick'); }
  if (onTop('focus')) { tl.fin = { kind: 'focus', min, of: f ? f.min : min, line: earned(ev) }; if (!full) sfx.done(); render(); afterTool(ev); return; }
  if (full) showModal('tdone', { icon: 'timer', pill: 'Block finished', title: min + ' minutes of focus', text: 'That was the hard part. Stand up, drink some water, then decide whether there is another block in you.' });
  else toast(`${ic('timer')} Logged ${min} minutes of focus.`, 'good', 2800);
  celebrate(ev);
}
// Stopping asks only when something would be lost: a block under five minutes is not logged. In its first ten seconds a
// block can be taken back freely.
acts.foStop = () => {
  const f = tl.focus; if (!f) return;
  const gone = f.min * 60000 - focusLeft(f), ran = Math.floor(gone / 60000);
  const drop = () => { if (tl.focus !== f) return; tl.focus = null; sfx.undo(); buzz('undo'); render(); };
  if (ran >= 5) focusDone(ran, false);
  else if (gone < 10000) drop();
  else ask({ icon: 'timer', title: 'Stop this block?', lost: 'A block under five minutes is not logged.', yes: 'Stop', no: 'Keep going', run: drop });
};

// ----- guided sessions -----
// Who speaks. The iPhone app carries two recorded voices (voice/, their source is in store/README.md): a clip is named for the
// voice and the line, 'f-box-0'. Anywhere else, and whenever a clip will not play, the device's own voice reads the line.
const VOICES = [['f', 'Maren', 'Warm and low'], ['m', 'Edmund', 'Calm and British'], ['device', 'Phone’s own voice', 'The voice set on this device']];
const CLIPS = (Shell && Shell.voices) || null;
const voiceWho = () => (CLIPS && S.settings.voiceWho !== 'device' ? S.settings.voiceWho : 'device');
// How the app shares the phone's sound. At rest it is "ambient": its ticks mix with the player's music and obey the silent
// switch. While a recorded voice speaks (a session, a sample) it is "playback", so a guided session is heard on silent too.
const asess = navigator.audioSession || null;
function sessType(type) { try { if (asess && asess.type !== type) asess.type = type; } catch (e) {} }
sessType('ambient');
function speak(text, done) {
  if (!speech) { if (done) done(); return; }
  try { const u = new SpeechSynthesisUtterance(text); u.rate = .86; u.pitch = .92; u.volume = .9; u.lang = 'en-US'; if (done) u.onend = u.onerror = done; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { if (done) done(); }
}
// One audio element plays every clip. A clip that is refused, fails to load or has not started after a second and a half
// counts as failed, and `fail` is told once; a clip cut off by the next one does not.
let vEl = null, vFails = 0, vWait = 0;
const vBusy = () => !!vEl && !vEl.paused && !vEl.ended;
function playClip(clip, fail, done) {
  clearTimeout(vWait);
  let over = false;
  const bad = () => { if (over) return; over = true; clearTimeout(vWait); try { vEl.pause(); } catch (e) {} if (fail) fail(); };
  try {
    if (!vEl) { vEl = new Audio(); vEl.preload = 'auto'; }
    vEl.onended = () => { if (!over) { over = true; clearTimeout(vWait); if (done) done(); } };
    vEl.onerror = bad;
    vEl.src = 'voice/' + clip + '.mp3';
    const p = vEl.play();
    if (p && p.catch) p.catch(e => { if (!e || e.name !== 'AbortError') bad(); });
    vWait = setTimeout(() => { if (!over && vEl.currentTime === 0) bad(); }, 1500);
  } catch (e) { bad(); }
}
function voiceStop() {
  clearTimeout(vWait);
  if (vEl) { vEl.onended = vEl.onerror = null; try { vEl.pause(); } catch (e) {} }
  try { if (speech) speechSynthesis.cancel(); } catch (e) {}
}
// A line of a session, in the chosen voice. After two clips have failed in one session the device's voice takes over, so a
// session is never silent and never spoken twice. A cue word has no text: the device's voice starts too late to count a breath.
function say(id, text) {
  if (!S.settings.voice) return;
  const who = voiceWho(), clip = who + '-' + id;
  if (who === 'device' || !CLIPS[clip] || vFails >= 2) { if (text) speak(text); return; }
  playClip(clip, () => { vFails++; if (text) speak(text); });
}
// A sample on the Voice page. One at a time; it stops when the page is left (afterDraw) or the app goes to the background.
function previewPlay(id) {
  previewStop();
  const end = () => { if (ui.preview !== id) return; ui.preview = ''; if (!tl.calm) sessType('ambient'); render(); };
  ui.preview = id; render();
  if (id === 'device' || !CLIPS || !CLIPS[id + '-hello']) { if (speech) speak('This is your phone’s own voice.', end); else { end(); toast(`${ic('ban')} This device has no voice of its own.`, 'bad'); } return; }
  sessType('playback');
  playClip(id + '-hello', () => { end(); toast(`${ic('ban')} That sample could not be played.`, 'bad'); }, end);
}
function previewStop() { if (!ui.preview) return; ui.preview = ''; voiceStop(); if (!tl.calm) sessType('ambient'); }
function afterDraw() { const top = ui.pages[ui.pages.length - 1]; if (ui.preview && (!top || top.id !== 'voice' || top.out)) { previewStop(); render(); } }
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return;
  if (ui.preview) { previewStop(); render(); }
});

// Where a session is in its breath. In its last stretch a session may let the count go (`free`, in minutes): the shape then
// breathes five in and five out, and nothing is counted, sounded or said in time with it. `b0` is where the rounds count
// from: the start, or the moment the session went on after a pause, so a breath is never picked up in its middle.
const calmFree = (c, s) => s.free != null && Date.now() - c.t0 >= s.free * 60000;
function calmPhase(c, s) {
  const free = calmFree(c, s), br = free ? [5, 0, 5, 0] : s.breath, at = c.paused || c.held || Date.now();
  const cyc = br.reduce((a, b) => a + b, 0), pos = (Math.max(0, at - (c.b0 || c.t0)) / 1000) % cyc;
  let acc = 0;
  for (let i = 0; i < 4; i++) { if (!br[i]) continue; if (pos < acc + br[i]) return { i, free, br, cyc, pos, name: free ? 'Your own pace' : ['Breathe in', 'Hold', 'Breathe out', 'Hold'][i], left: Math.ceil(acc + br[i] - pos), dur: br[i] }; acc += br[i]; }
  return { i: 0, free, br, cyc, pos: 0, name: free ? 'Your own pace' : 'Breathe in', left: br[0], dur: br[0] };
}
// The shape of a breath, with a bead of light that goes round it once a round. Four equal parts are a square: up its left
// side is the breath in, along the top the hold, down the right the breath out, back along the bottom the second hold.
// Any other breath is a ring whose arcs are as long as its parts. The bead is one animation that the phone runs by itself;
// the ticker only says which part is lit. With reduced motion there is no bead, and the lit part and the count carry it.
function breathShape(c, s) {
  const ph = calmPhase(c, s), br = ph.br, box = br.every(x => x === br[0]) && br[0] > 0;
  let parts = '';
  if (box) {
    const P = ['M34 222V78A44 44 0 0 1 78 34', 'M78 34H222A44 44 0 0 1 266 78', 'M266 78V222A44 44 0 0 1 222 266', 'M222 266H78A44 44 0 0 1 34 222'];
    parts = '<rect class="bt" x="34" y="34" width="232" height="232" rx="44"/>' + P.map((d, i) => `<path class="bs${i === ph.i ? ' on' : ''}${i % 2 ? ' hold' : ''}" data-ph="${i}" d="${d}"/>`).join('');
  } else {
    let a = 0; const gap = .05, pt = t => [(150 + 122 * Math.sin(t)).toFixed(2), (150 - 122 * Math.cos(t)).toFixed(2)];
    br.forEach((x, i) => { if (!x) return; const a0 = a + gap, a1 = a + x / ph.cyc * 2 * Math.PI - gap, s0 = pt(a0), s1 = pt(a1); a += x / ph.cyc * 2 * Math.PI;
      parts += `<path class="bs${i === ph.i ? ' on' : ''}${i % 2 ? ' hold' : ''}" data-ph="${i}" d="M${s0[0]} ${s0[1]}A122 122 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${s1[0]} ${s1[1]}"/>`; });
  }
  return `<div class="dial breath ${box ? 'box' : 'ring'}" id="ca" data-keep data-key="ca-${c.rev || 0}-${ph.free ? 'f' : 'c'}">
    <div class="dwin">${pic('meditate', '', 1, true)}<i class="dsc"></i></div>
    <svg viewBox="0 0 300 300" aria-hidden="true">${parts}</svg>
    <i class="brun" style="animation-duration:${ph.cyc}s;animation-delay:${(-ph.pos).toFixed(2)}s"><i class="dbead"></i></i>
    <div class="dread"><b id="ca-n">${ph.free ? '' : ph.left}</b><small id="ca-ph">${ph.name}</small></div>
  </div>`;
}
PAGES.calm = () => {
  const c = tl.calm, fin = tl.fin && tl.fin.kind === 'calm' ? tl.fin : null;
  if (fin && !c) return `${phead(fin.name)}${finStage({ id: 'ca', n: fin.of, art: 'meditate', big: fin.min, small: fin.min === 1 ? 'quiet minute' : 'quiet minutes', line: fin.line, again: ['caStart:' + fin.id, 'Once more'] })}`;
  if (!c) return `${phead('Guided sessions')}<div class="pbody tool">${thero('meditate', 'Breathe on purpose', 'Stillness')}
    ${feedsLine('calm')}
    ${D.CALM.map(s => `<button class="rowbtn sess" data-act="caStart:${s.id}"><i class="smin"><b>${s.min}</b>min</i><span><b>${s.name}</b><small>${s.line}</small></span>${ic('play')}</button>`).join('')}
    <button class="rowbtn" data-act="page:voice" data-key="ca-voice">${ic('mic')}<span><b>Spoken guidance</b><small>${S.settings.voice ? (speech || CLIPS ? `${whoName()} reads each line aloud. The lines are shown as well.` : 'No voice is available here, so the lines are shown instead.') : 'Off. The lines are shown on the screen.'}</small></span>${ic('right')}</button></div>`;
  const s = D.CALM.find(x => x.id === c.id);
  return `${phead(s.name)}<div class="pbody stage run calmrun${c.paused ? ' paused' : ''}" data-key="st-ca">
    <div class="st-inst">${breathShape(c, s)}</div>
    <p class="st-status said" id="ca-say">${c.paused ? 'Paused. The round starts again when you go on.' : esc(c.line || '')}</p>
    <div class="st-low"><p class="st-today"><span><b id="ca-left">${mmss(((c.paused ? c.end + Date.now() - c.paused : c.end) - Date.now()) / 1000)}</b> left</span></p>
      <div class="dock">${rkey('caStop', 'x', 'End')}${rkey('caPause', c.paused ? 'play' : 'pause', c.paused ? 'Go on' : 'Pause', 'cr')}</div></div></div>`;
};
acts.caStart = (t, id) => {
  const s = D.CALM.find(x => x.id === id); if (!s) return;
  previewStop();
  tl.fin = null;
  tl.calm = { id, min: s.min, t0: Date.now(), b0: Date.now(), end: Date.now() + s.min * 60000, ph: -1, said: -1, line: '', due: null, fin: false, held: 0, paused: 0, rev: 0, free: false };
  vFails = 0;
  // With a recorded voice the session is heard on silent, and its first clip is fetched inside this tap so it starts on time.
  if (S.settings.voice && s.say.length && voiceWho() !== 'device') {
    sessType('playback');
    try { if (!vEl) { vEl = new Audio(); vEl.preload = 'auto'; } vEl.onended = vEl.onerror = null; vEl.src = 'voice/' + voiceWho() + '-' + id + '-0.mp3'; vEl.load(); } catch (e) {}
  }
  wake(true);                                                               // closed eyes must not let the phone lock mid-session
  sfx.bell(); buzz('select'); render(); calmTick(tl.calm);
};
// A pause holds everything: the clock, the bead, the voice. Going on starts a fresh round, so the first breath is a whole one.
acts.caPause = () => {
  const c = tl.calm; if (!c) return;
  if (c.paused) { const d = Date.now() - c.paused; c.t0 += d; c.end += d; c.b0 = Date.now(); c.paused = 0; c.ph = -1; c.rev++; wake(true); sfx.tap(); }
  else { c.paused = Date.now(); c.due = null; voiceStop(); wake(false); sfx.step(); }
  buzz('select'); render(); if (!c.paused) calmTick(c);
};
const CUE = ['cue-in', 'cue-hold', 'cue-out', 'cue-hold'];
function calmTick(c) {
  if (c.held || c.paused) return;
  const s = D.CALM.find(x => x.id === c.id), left = c.end - Date.now(), el = Date.now() - c.t0;
  if (left <= 0) { calmDone(c.min, true); return; }
  // The count is let go: the shape changes once, to the ring of an easy breath.
  if (calmFree(c, s) !== c.free) { c.free = !c.free; c.b0 = Date.now(); c.rev++; if (onTop('calm')) render(); }
  const ph = calmPhase(c, s), key = (ph.free ? 'f' : '') + ph.i;
  if (key !== c.ph) {
    c.ph = key;
    if (!ph.free) {
      if (ph.i === 0) tone(262, 0, 1.1, 'sine', .022); else if (ph.i === 2) tone(196, 0, 1.3, 'sine', .018);
      // The first three rounds are counted aloud, for closed eyes. A cue never talks over a line, and waits for the first one.
      if (s.say.length && el > 2000 && el < 3000 * s.breath.reduce((a, b) => a + b, 0) && !c.due && !vBusy()) say(CUE[ph.i], '');
    }
    for (const n of document.querySelectorAll('#ca .bs')) n.classList.toggle('on', Number(n.dataset.ph) === ph.i);
  }
  setText('#ca-ph', ph.name); setText('#ca-n', ph.free ? '' : String(ph.left)); setText('#ca-left', mmss(left / 1000));
  // A line is shown at its minute. The first is spoken a moment after the opening bell; the closing one in the last ten seconds.
  const m = Math.floor(el / 60000), line = s.say.filter(x => x[0] <= m).pop();
  if (line && line[0] !== c.said) { c.said = line[0]; c.line = line[1]; setText('#ca-say', line[1]); c.due = { id: c.id + '-' + line[0], text: line[1], at: Date.now() + (line[0] ? 0 : 1400) }; }
  if (s.end && !c.fin && left <= 10000) { c.fin = true; c.line = s.end; setText('#ca-say', s.end); c.due = { id: c.id + '-end', text: s.end, at: 0 }; }
  if (c.due && Date.now() >= c.due.at) { const d = c.due; c.due = null; say(d.id, d.text); }
}
// Leaving the app (a call, the home screen) holds the session: its clock stops and the voice is cut. It goes on with a fresh
// round when the player is back, instead of running out behind their back and logging minutes nobody breathed.
document.addEventListener('visibilitychange', () => {
  const c = tl.calm; if (!c || c.paused) return;
  if (document.hidden) { if (!c.held) { c.held = Date.now(); c.due = null; voiceStop(); } }
  else if (c.held) { const d = Date.now() - c.held; c.t0 += d; c.end += d; c.b0 = Date.now(); c.held = 0; c.ph = -1; c.rev++; wake(true); render(); calmTick(c); }
});
function calmEnd() { voiceStop(); wake(false); setTimeout(() => { if (!tl.calm && !ui.preview) sessType('ambient'); }, 3600); }   // the end bell rings out first
function calmDone(min, full) {
  const c = tl.calm, s = D.CALM.find(x => x.id === c.id), here = onTop('calm'); tl.calm = null;
  calmEnd();
  const ev = E.logCalm(S, c.id, min, now()); commit();
  if (full) { sfx.bell(); buzz('success'); }
  if (here) { tl.fin = { kind: 'calm', id: c.id, name: s.name, min, of: s.min, line: (full ? 'Notice how the next thing you do feels a little slower. ' : '') + earned(ev) }; if (!full) sfx.done(); render(); afterTool(ev); return; }
  if (full) showModal('tdone', { icon: 'lotus', pill: 'Session finished', title: s.name, text: `${min} quiet minutes. Notice how the next thing you do feels a little slower.` });
  else toast(`${ic('lotus')} Logged ${plural(min, 'minute')}.`, 'good', 2800);
  celebrate(ev);
}
// Ending early: two minutes or more are logged as they are. Less is not logged, so after the first ten seconds it asks.
acts.caStop = () => {
  const c = tl.calm; if (!c) return;
  const ms = (c.paused || Date.now()) - c.t0, ran = Math.floor(ms / 60000);
  const drop = () => { tl.calm = null; calmEnd(); sfx.undo(); render(); closePage(); };
  if (ran >= 2) calmDone(ran, false);
  else if (ms < 10000) drop();
  else ask({ icon: 'lotus', title: 'End the session?', lost: 'Under two minutes is not logged.', yes: 'End it', no: 'Keep breathing', run: drop });
};

// ----- phone down -----
async function wake(on) {
  try {
    if (on) { if (navigator.wakeLock && !document.hidden) tl.wl = await navigator.wakeLock.request('screen'); }
    else if (tl.wl) { const w = tl.wl; tl.wl = null; await w.release(); }
  } catch (e) { if (on) tl.wl = null; }
}
// The same dial as the focus timer, in the cool end of the sheen: this one is about waiting. "Watching" is a state the app
// reaches by itself once the screen can be kept awake; it is shown, not offered. A phone lying face down should not shine:
// after ten seconds untouched the stage rests, and a touch wakes it.
PAGES.lock = () => {
  const k = tl.lock, fin = tl.fin && tl.fin.kind === 'lock' ? tl.fin : null, min = k ? k.min : ui.lmin || 30, feed = feeds('lock');
  if (fin && !k) return `${phead('Phone down')}${finStage({ id: 'lk', n: fin.of, art: 'phone', moon: true, bad: fin.bad, big: fin.bad ? '0' : fin.min, small: fin.bad ? 'nothing logged' : 'minutes, phone down', line: fin.line, again: fin.bad ? ['lkShort', 'Try ' + fin.next + ' minutes'] : ['lkAgain', 'Another ' + fin.of] })}`;
  if (!k) return `${phead('Phone down')}<div class="pbody stage set moon" data-key="st-lk">
    <div class="st-inst">${tdial({ id: 'lk', n: min, p: 0, art: 'phone', moon: true, big: min + ':00', small: 'The feed can wait' })}</div>
    <p class="st-status">It keeps this screen awake and notices if you leave${feed ? ' · ' + feed : '.'}</p>
    <div class="st-low">
      <div class="presets">${[15, 30, 45, 60].map(m => `<button class="preset${min === m ? ' on' : ''}" data-act="lkPick:${m}" data-key="lp-${m}"><b>${m}</b><small>min</small></button>`).join('')}</div>
      <button class="key or big" data-act="lkStart">${ic('lock')}Put it down for ${min} minutes</button>
    </div></div>`;
  const left = Math.max(0, k.end - Date.now());
  return `${phead('Phone down')}<div class="pbody stage run moon${k.rest ? ' resting' : ''}" data-key="st-lk">
    <div class="st-inst">${tdial({ id: 'lk', n: k.min, p: 1 - Math.ceil(left / 1000) * 1000 / (k.min * 60000), art: 'phone', moon: true, big: mmss(left / 1000), small: k.strict ? 'Watching' : 'Running' })}</div>
    <p class="st-status">${k.strict ? 'Turn the phone face down. Coming back early ends it, and nothing is logged then.' : 'Turn the phone face down. The screen cannot be kept awake here, so the timer simply runs.'}</p>
    <div class="st-low"><button class="key big gh" data-act="lkStop">Give up</button></div></div>`;
};
acts.lkPick = (t, m) => { ui.lmin = Number(m); sfx.tap(); render(); };
acts.lkStart = async () => {
  const min = ui.lmin || 30;
  tl.fin = null; tl.lock = { min, t0: Date.now(), end: Date.now() + min * 60000, strict: false, hid: 0, seen: Date.now(), rest: false };
  sfx.set(); buzz('select'); render();
  await wake(true);
  if (tl.lock && tl.wl) { tl.lock.strict = true; render(); }
};
acts.lkAgain = () => { const fin = tl.fin; if (fin) ui.lmin = fin.of; acts.lkStart(); };
acts.lkShort = () => { const fin = tl.fin; if (fin) ui.lmin = fin.next; tl.fin = null; sfx.tap(); render(); };
function lockEnd(how) {
  const k = tl.lock; if (!k) return;
  tl.lock = null; wake(false);
  const here = onTop('lock');
  if (how === 'done') {
    const ev = E.logLock(S, k.min, whenReal(k.end)); commit();
    if (Date.now() - k.end > 5000) { sfx.done(); buzz('tick'); } else { sfx.bell(); buzz('success'); }
    if (here) { tl.fin = { kind: 'lock', min: k.min, of: k.min, line: 'Nothing on it needed you. It rarely does. ' + earned(ev) }; render(); afterTool(ev); return; }
    showModal('tdone', { icon: 'phone', pill: 'Session finished', title: k.min + ' minutes, phone down', text: 'Nothing on it needed you. It rarely does.' });
    celebrate(ev);
  } else if (how === 'left') {
    sfx.over(); buzz('penalty');
    const next = [15, 30, 45].filter(m => m < k.min).pop() || 15;
    if (here) { tl.fin = { kind: 'lock', bad: true, min: 0, of: k.min, next, line: '<b>You picked it up.</b> Leaving the app ends a session, and nothing was logged.' }; render(); return; }
    render(); showModal('tdone', { icon: 'phone', pill: 'Session ended', title: 'You picked it up', text: 'Leaving the app ends a Phone Down session, and nothing was logged. Try a shorter one.' });
  } else { sfx.undo(); buzz('undo'); render(); if (how !== 'free') toast('Session ended. Nothing was logged.'); }
}
// Giving up always asks, because the whole session is lost; in its first ten seconds it can be taken back freely.
acts.lkStop = () => {
  const k = tl.lock; if (!k) return;
  if (Date.now() - k.t0 < 10000) { lockEnd('free'); return; }
  ask({ icon: 'phone', title: 'Give up this session?', lost: `${mmss((k.end - Date.now()) / 1000)} is left. A session that ends early is not logged.`, yes: 'Give up', no: 'Keep going', run: () => { if (tl.lock === k) lockEnd('quit'); } });
};
document.addEventListener('visibilitychange', () => {
  const k = tl.lock; if (!k) return;
  if (document.hidden) { k.hid = Date.now(); return; }
  if (k.strict && k.hid && Date.now() - k.hid > 20000 && Date.now() < k.end) { lockEnd('left'); return; }
  k.hid = 0; k.seen = Date.now(); wake(true);
});
// A touch anywhere wakes a resting stage.
document.addEventListener('pointerdown', () => { const k = tl.lock; if (!k) return; k.seen = Date.now(); if (k.rest) { k.rest = false; render(); } }, { passive: true });

// ----- workout tracker -----
const isBody = name => /push-up|sit-up|pull-up|dip|plank|lunge|bridge|squat|calf/i.test(name);
function moveCard(m, i) {
  const unit = /\(sec\)/.test(m.name) ? 'sec' : 'reps';
  return `<div class="move${m.plan && m.sets.length >= m.plan ? ' full' : ''}" data-key="mv-${i}">
    <div class="mv-h"><b>${esc(m.name.replace(' (sec)', ''))}</b><small>${m.plan ? m.sets.length + ' / ' + m.plan + ' sets' : plural(m.sets.length, 'set')}</small></div>
    ${m.sets.length ? `<div class="sets">${m.sets.map(s => `<span>${s.reps}${s.kg ? ' × ' + E.num(s.kg) + ' kg' : unit === 'sec' ? ' s' : ''}</span>`).join('')}<button class="link dim" data-act="liUndo:${i}" aria-label="Remove the last set">${ic('undo')}</button></div>` : ''}
    <div class="steprow"><div class="stepper"><button data-act="liSet:${i}:reps:-1" aria-label="Fewer">${ic('minus')}</button><b>${m.reps}<small>${unit}</small></b><button data-act="liSet:${i}:reps:1" aria-label="More">${ic('plus')}</button></div>
      <div class="stepper"><button data-act="liSet:${i}:kg:-2.5" aria-label="Lighter">${ic('minus')}</button><b>${m.kg ? E.num(m.kg) : '–'}<small>kg</small></b><button data-act="liSet:${i}:kg:2.5" aria-label="Heavier">${ic('plus')}</button></div>
      <button class="key cr" data-act="liLog:${i}">${ic('check')}Set</button></div></div>`;
}
PAGES.lift = () => {
  const w = tl.lift;
  if (!w) {
    const hist = S.tools.lifts.slice(-5).reverse();
    return `${phead('Workout tracker')}<div class="pbody tool">${thero('strength', 'Sets, reps, rest', 'Train')}
      ${feedsLine('lift')}
      ${lab('Start from a plan')}
      ${D.LIFTS.map(l => `<button class="rowbtn" data-act="liStart:${l.id}">${ic('dumbbell')}<span><b>${l.name}</b><small>${l.line || l.moves.map(m => m[0].replace(' (sec)', '')).join(' · ')}</small></span>${ic('play')}</button>`).join('')}
      <button class="rowbtn" data-act="liStart:free">${ic('plus')}<span><b>Empty session</b><small>Add your own moves as you go.</small></span>${ic('play')}</button>
      ${hist.length ? lab('Last sessions') + hist.map(h => `<div class="rowbtn static">${ic('calendar')}<span><b>${esc(h.name)}</b><small>${dateText(E.dayKey(h.at))} · ${plural(h.sets, 'set')} · ${h.min} min${h.vol ? ' · ' + fmt(h.vol) + ' kg moved' : ''}</small></span></div>`).join('') : ''}</div>`;
  }
  const resting = tl.rest > Date.now();
  return `${phead(esc(w.name), `<b class="clockchip" id="li-time">${mmss((Date.now() - w.t0) / 1000)}</b>`)}<div class="pbody tool lifting">
    ${w.moves.map(moveCard).join('')}
    <div class="row addmove"><input class="field" id="li-new" placeholder="Add a move" maxlength="30" data-enter="liAdd" autocomplete="off"><button class="key gh sq" data-act="liAdd" aria-label="Add the move">${ic('plus')}</button></div>
    ${resting ? `<div class="restbar" data-key="rest"><span>Rest</span><b id="li-rest">${mmss((tl.rest - Date.now()) / 1000)}</b><button class="key gh" data-act="liRest:15">+15 s</button><button class="key gh" data-act="liRest:0">Skip</button></div>` : ''}
    <button class="key or big" data-act="liFinish">${ic('check')}Finish the session</button>
    <button class="key gh big danger" data-act="liDrop">Discard</button></div>`;
};
acts.liStart = (t, id) => {
  const l = D.LIFTS.find(x => x.id === id);
  tl.lift = { name: l ? l.name : 'Workout', t0: Date.now(), moves: l ? l.moves.map(m => ({ name: m[0], plan: m[1], reps: m[2], kg: isBody(m[0]) ? 0 : 20, sets: [] })) : [] };
  tl.rest = 0; sfx.done(); buzz('tick'); render();
};
acts.liSet = (t, i, k, by) => { const m = tl.lift && tl.lift.moves[i]; if (!m) return; m[k] = Math.max(k === 'reps' ? 1 : 0, Math.round((m[k] + Number(by)) * 10) / 10); sfx.step(); render(); };
acts.liLog = (t, i) => {
  const m = tl.lift && tl.lift.moves[i]; if (!m) return;
  m.sets.push({ reps: m.reps, kg: m.kg });
  tl.rest = Date.now() + 90000; sfx.count(); buzz('tick');
  const p = fx.at(t); fx.burst(p[0], p[1], 10);
  render();
};
acts.liUndo = (t, i) => { const m = tl.lift && tl.lift.moves[i]; if (m && m.sets.length) { m.sets.pop(); sfx.undo(); render(); } };
acts.liAdd = () => {
  const f = $('#li-new'), name = f ? f.value.trim().slice(0, 30) : ''; if (!name || !tl.lift) return;
  tl.lift.moves.push({ name, plan: 0, reps: 10, kg: isBody(name) ? 0 : 20, sets: [] });
  f.value = ''; sfx.tap(); render();
};
acts.liRest = (t, by) => { tl.rest = Number(by) ? Math.max(tl.rest, Date.now()) + Number(by) * 1000 : 0; sfx.step(); render(); };
acts.liFinish = () => {
  const w = tl.lift; if (!w) return;
  const sets = w.moves.reduce((n, m) => n + m.sets.length, 0), vol = w.moves.reduce((n, m) => n + m.sets.reduce((a, s) => a + s.reps * (s.kg || 0), 0), 0);
  if (!sets) { toast('Log at least one set first, or discard the session.', 'bad'); sfx.bad(); return; }
  const min = Math.max(1, Math.round((Date.now() - w.t0) / 60000));
  tl.lift = null; tl.rest = 0;
  const ev = E.logLift(S, { name: w.name, min, moves: w.moves.map(m => ({ name: m.name, sets: m.sets })) }, now()); commit();
  sfx.clear(); buzz('success');
  showModal('tdone', { icon: 'dumbbell', pill: 'Workout logged', title: w.name, text: `${plural(sets, 'set')} in ${min} min${vol ? ', ' + fmt(vol) + ' kg moved' : ''}. Eat, drink, sleep.` });
  celebrate(ev);
};
acts.liDrop = t => { if (!sure(t, 'Tap again to discard it')) return; tl.lift = null; tl.rest = 0; sfx.undo(); render(); };

// ----- rep counter -----
PAGES.counter = p => {
  const t = liveDay(), list = t ? E.tasksOn(S, t).filter(x => E.H(x).tool === 'counter') : [];
  const c = tl.count || (tl.count = { tid: p.tid && list.some(x => x.id === p.tid) ? p.tid : (list.find(x => !(E.entry(S, t, x.id) || {}).done) || {}).id || '', n: 0 });
  const tk = c.tid ? E.task(S, c.tid) : null, s = tk ? E.status(S, t, tk) : null;
  return `${phead('Rep counter')}<div class="pbody tool counter">
    ${list.length ? `<div class="pickn">${list.map(x => `<button class="${x.id === c.tid ? 'on' : ''}" data-act="ctPick:${x.id}">${esc(E.H(x).name)}</button>`).join('')}<button class="${c.tid ? '' : 'on'}" data-act="ctPick:">Free count</button></div>` : ''}
    <button class="pad" data-act="ctTap" aria-label="Count one rep"><i></i><b id="ct-n">${c.n}</b><small>${tk ? `${E.num(s.v + c.n)} of ${E.num(s.goal)} ${esc(E.H(tk).unit)}` : 'tap for each rep'}</small></button>
    <div class="row"><button class="key gh" data-act="ctAdj:-1">${ic('minus')}1</button><button class="key gh" data-act="ctAdj:5">${ic('plus')}5</button><button class="key gh" data-act="ctAdj:0">${ic('refresh')}Reset</button></div>
    <button class="key or big" data-act="ctSave"${c.n ? '' : ' disabled'}>${tk ? `${ic('check')}Add ${c.n} to ${esc(E.H(tk).name)}` : `${ic('check')}Done`}</button>
    <p class="fine center">Put the phone on the floor under your chest and tap it with your nose, or count as you go.</p></div>`;
};
acts.ctPick = (t, id) => { if (tl.count) tl.count.tid = id || ''; sfx.tap(); render(); };
acts.ctTap = () => {
  const c = tl.count; if (!c) return;
  c.n++; if (c.n % 10 === 0) sfx.done(); else sfx.count(); buzz(c.n % 10 === 0 ? 'tick' : 'step');
  render();
  const pad = $('.pad'); if (pad) { pad.classList.remove('hit'); void pad.offsetWidth; pad.classList.add('hit'); if (c.n % 10 === 0) { const q = fx.at(pad); fx.burst(q[0], q[1], 26); } }
};
acts.ctAdj = (t, by) => { const c = tl.count; if (!c) return; c.n = Number(by) ? Math.max(0, c.n + Number(by)) : 0; sfx.step(); render(); };
acts.ctSave = () => {
  const c = tl.count; if (!c || !c.n) return;
  const tk = c.tid ? E.task(S, c.tid) : null;
  tl.count = null;
  if (!tk) { closePage(); return; }
  const ev = E.addAmount(S, tk.id, c.n, now()), done = ev.find(e => e.type === 'done'); commit(); closePage();
  if (done) { sfx.done(); toast(`${ic('check')} <b>${esc(E.title(tk, today()))}</b> done. +${done.xp} XP`, 'xp', 3000); } else toast(`${ic('plus')} ${c.n} added to ${esc(E.H(tk).name)}.`, 'good');
  celebrate(ev, { quiet: true });
};

// ----- book summaries -----
PAGES.books = () => `${phead('Book summaries')}<div class="pbody tool"><p class="sub center">Eight old books, five ideas each, in plain words. About five minutes a book.</p>
  <div class="bgrid">${D.BOOKS.map(b => `<button class="bcard${S.tools.books[b.id] ? ' read' : ''}" data-act="page:book:${b.id}" data-key="bk-${b.id}">${cover(b.art)}<i class="shade"></i><small>${b.who}</small><b>${b.title}</b><em>${S.tools.books[b.id] ? ic('check') + 'Read' : b.year}</em></button>`).join('')}</div></div>`;
PAGES.book = p => {
  const b = D.BOOKS.find(x => x.id === p.a); if (!b) return phead('Summary');
  const read = S.tools.books[b.id];
  return `${phead('Summary')}<div class="pbody tool book"><div class="thero tall">${cover(b.art)}<i class="shade"></i><p class="mono">${b.who} · ${b.year}</p><h2>${b.title}</h2></div>
    ${b.ideas.map((x, i) => `<div class="idea"><b class="num">${i + 1}</b><div><b>${x[0]}</b><p>${x[1]}</p></div></div>`).join('')}
    <div class="panel try">${lab('Try this')}<p>${b.act}</p></div>
    ${read ? `<p class="pill">${ic('check')} Read on ${longDate(read)}</p>` : `<button class="key or big" data-act="bkDone:${b.id}">${ic('check')}I read it · +10 XP</button>`}
    <p class="fine center">A summary written for this app. The book itself is long out of copyright and free to read.</p></div>`;
};
acts.bkDone = (t, id) => { const ev = E.finishBook(S, id, now()); commit(); sfx.done(); buzz('success'); const q = fx.at(t); fx.burst(q[0], q[1], 22); celebrate(ev); };

// ----- fuel log -----
PAGES.fuel = () => {
  const f = E.fuel(S, now()), t = liveDay(), tk = t ? E.tasksOn(S, t).find(x => x.habit === 'protein') : null, goal = tk ? E.target(tk, t) : 0, c = ui.food || (ui.food = { n: '', k: '', p: '' });
  return `${phead('Fuel log')}<div class="pbody tool fuel">
    <div class="facts two"><div><b data-roll="${f.protein}" data-keep>${f.protein}</b><span>g protein${goal ? ' of ' + E.num(goal) : ''}</span></div><div><b data-roll="${f.kcal}" data-keep>${fmt(f.kcal)}</b><span>kcal today</span></div></div>
    ${goal ? meter(f.protein / goal, 'fat') : ''}
    ${lab('Quick add')}
    <div class="foods">${D.FOODS.map((x, i) => `<button class="chip" data-act="fuAdd:${i}">${x[0]}<small>${x[2]} g</small></button>`).join('')}</div>
    ${lab('Something else')}
    <div class="fl three"><input class="field" data-in="fuN" placeholder="What" maxlength="40" value="${esc(c.n)}" autocomplete="off"><input class="field" data-in="fuK" inputmode="numeric" placeholder="kcal" value="${esc(c.k)}"><input class="field" data-in="fuP" inputmode="numeric" placeholder="protein" value="${esc(c.p)}"><button class="key cr sq" data-act="fuCustom" aria-label="Add it">${ic('plus')}</button></div>
    ${lab('Today', f.list.length ? plural(f.list.length, 'item') : '')}
    ${f.list.length ? `<ul class="flist">${f.list.map((x, i) => `<li><span><b>${esc(x.n)}</b><small>${x.k} kcal · ${x.p} g protein</small></span><button class="link dim" data-act="fuDrop:${i}" aria-label="Remove">${ic('x')}</button></li>`).join('')}</ul>` : empty('bowl', 'Nothing logged today', 'Tap a food above to add it.')}
    <p class="fine center">The numbers are typical portions. This is a rough log, not nutrition advice.</p></div>`;
};
function fuelAdd(item, from) {
  const ev = E.logFood(S, item, now()), done = ev.find(e => e.type === 'done'); commit(); if (!done) sfx.count(); buzz('select');
  if (from) { const q = fx.at(from); fx.burst(q[0], q[1], 8); }
  if (done) { sfx.done(); toast(`${ic('check')} Protein goal reached. +${done.xp} XP`, 'xp', 3000); }
  celebrate(ev, { quiet: true });
}
acts.fuAdd = (t, i) => { const x = D.FOODS[i]; if (x) fuelAdd({ n: x[0], k: x[1], p: x[2] }, t); };
ins.fuN = t => { ui.food.n = t.value; }; ins.fuK = t => { ui.food.k = t.value; }; ins.fuP = t => { ui.food.p = t.value; };
acts.fuCustom = t => {
  const c = ui.food; if (!c || !c.n.trim()) { toast('Give it a name first.', 'bad'); return; }
  fuelAdd({ n: c.n.trim(), k: parseFloat(c.k) || 0, p: parseFloat(c.p) || 0 }, t);
  ui.food = { n: '', k: '', p: '' }; for (const f of $$('.fuel .fl input')) f.value = ''; if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); render();
};
acts.fuDrop = (t, i) => { E.dropFood(S, Number(i), now()); sfx.undo(); commit(); };

// ----- the ticker: moves the numbers of whatever is running -----
// It runs four times a second so that an end is seen on time, but it writes to the page only when a second has turned.
function toolsTick() {
  const n = Date.now(), f = tl.focus, k = tl.lock, w = tl.lift;
  if (f && !f.paused) { const left = f.end - n; if (left <= 0) focusDone(f.min, true, whenReal(f.end)); else { const t = mmss(left / 1000); setText('#fo-t', t); setDial('#fo', 1 - Math.ceil(left / 1000) * 1000 / (f.min * 60000)); setText('#lv-focus', t); } }
  if (tl.calm) { setText('#lv-calm', mmss((tl.calm.end - n) / 1000)); calmTick(tl.calm); }
  if (k) {
    const left = k.end - n;
    if (left <= 0) lockEnd('done');
    else { const t = mmss(left / 1000); setText('#lk-t', t); setDial('#lk', 1 - Math.ceil(left / 1000) * 1000 / (k.min * 60000)); setText('#lv-lock', t); if (!k.rest && n - k.seen > 10000 && onTop('lock')) { k.rest = true; render(); } }
  }
  if (w) {
    setText('#li-time', mmss((n - w.t0) / 1000)); setText('#lv-lift', mmss((n - w.t0) / 1000));
    if (tl.rest) { if (tl.rest <= n) { tl.rest = 0; sfx.count(); setTimeout(() => sfx.count(), 200); buzz('success'); render(); } else setText('#li-rest', mmss((tl.rest - n) / 1000)); }
  }
}
