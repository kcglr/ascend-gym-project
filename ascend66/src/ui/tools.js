// ---------- the tools: seven small helpers, each feeding the task of the day it belongs to ----------
// A running session lives here, not in the save: it is measured against the real clock, and the ticker in
// main.js moves its numbers on the page without redrawing the page. `fin` is the session that has just ended, shown on
// its own page until the page is left.
const tl = { focus: null, calm: null, lock: null, lift: null, count: null, rest: 0, restOf: 0, go: 0, rsec: 0, wl: null, fin: null };
const speech = 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
const liveDay = () => { if (!S || !S.program) return 0; const t = today(); return t <= S.program.len ? t : 0; };
const toolTask = kind => { const t = liveDay(); return (t && E.tasksOn(S, t).find(x => E.H(x).tool === kind && !(E.entry(S, t, x.id) || {}).done)) || null; };
const feeds = kind => { const tk = toolTask(kind); return tk ? `counts toward <b>${esc(E.title(tk, today()))}</b>` : ''; };
function feedsLine(kind) {
  const tk = toolTask(kind); if (!tk) return '';
  const t = today(), s = E.status(S, t, tk);
  return `<p class="aim">${ic('target')}<span>Counts toward <b>${esc(E.title(tk, t))}</b>${s.kind === 'count' ? ' (' + E.progressText(tk, t, s.v) + ')' : ''}.</span></p>`;
}
const setText = (sel, text) => { const n = $(sel); text = L10N.s(text, n && n.getAttribute('data-l10n-as')); if (n && n.textContent !== text) n.textContent = text; };
const todayOnly = list => { const k = E.dayKey(now()); return list.filter(x => E.dayKey(x.at) === k); };
const thero = (name, over, title) => `<div class="thero">${cover(name)}<i class="shade"></i><p class="mono">${over}</p><h2>${title}</h2></div>`;
const clockAt = ms => new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
// The journey's time of a moment on the real clock (the Lab may have moved the journey ahead), never later than now: a
// session that ran out while the phone slept is credited to the day it ended (QA-13).
const whenReal = ms => Math.min(now(), ms + (now() - Date.now()));
const onTop = id => { const p = ui.pages[ui.pages.length - 1]; return !!p && p.id === id && !p.out && !(ui.sheet && !ui.sheet.out) && !ui.modal; };
// What a finished session earned, as one line: the task it ticked or fed, and the XP.
function earned(ev) {
  const d = ev.find(e => e.type === 'done'), f = ev.find(e => e.type === 'fed'), xp = ev.filter(e => e.type === 'bonus' || e.type === 'done').reduce((n, e) => n + (e.xp || 0), 0), tk = E.task(S, (d || f || {}).id);
  const plus = xp ? ` · <b>+${xp} XP</b>` : '';
  return d && tk ? `<b>${esc(E.H(tk).name)}</b> ticked${plus}` : f && tk ? `Counted toward <b>${esc(E.title(tk, today()))}</b>${plus}` : xp ? `<b>+${xp} XP</b>` : 'Logged for today.';
}
// The windows a finished session may have earned (a cleared board, a level) come a beat after its own last picture.
const afterTool = ev => { const rest = ev.filter(e => e.type !== 'fed' && e.type !== 'bonus'); if (rest.length) setTimeout(() => celebrate(rest), 900); };
MODALS.tdone = m => `<div class="mbox tdone"><p class="pill">${ic(m.icon)} ${m.pill}</p><h2 class="mh">${esc(m.title)}</h2><p class="mtext">${m.text}</p><button class="key or big" data-act="closeModal" data-l10n-as="close">Done</button></div>`;
// Everything that is running stops. An erase, a restore and its undo call this, so that no session sounds on over the
// first screen or is logged into another journey (QA-16).
function stopTools() { tl.focus = tl.calm = tl.lock = tl.lift = tl.count = tl.fin = null; tl.rest = tl.restOf = tl.go = 0; voiceStop(); wake(false); sessType('ambient'); }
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
  return `<div class="tinst${o.scene ? ' scn' : ''}${o.moon ? ' moon' : ''}${o.cls ? ' ' + o.cls : ''}" id="${o.id}" style="--p:${p.toFixed(4)}">
    <div class="dwin">${o.scene ? scenePic(o.scene, o.art) : pic(o.art, '', 1, true)}<i class="dsc"></i></div>
    <svg viewBox="0 0 300 300" aria-hidden="true"><circle class="dtr" cx="150" cy="150" r="131"/><g class="dtk">${ticks}</g><path class="darc" d="${ring}" pathLength="1000"/></svg>
    <i class="darm"><i class="dbead"></i></i>
    <div class="dread"><b id="${o.id}-t">${o.big}</b><small id="${o.id}-s">${o.small || ''}</small></div>
  </div>`;
}
// The tool's own painting from the Tools tab, the whole page behind the instrument (A-94, look A "Scene"); a book or a plan
// brings its own painting.
const scenePic = (id, own) => { const s = SCENE[id] || [own, '50% 40%'], n = own && !SCENE[id] ? own : s[0]; return `<i class="pic cover" style="background-image:url(${art(n)});background-position:${s[1]}"></i>`; };
// The same painting behind a page that is a list (a workout under way, the rep counter, the fuel log): seen at the top.
const sceneBack = id => `<div class="pscene" data-key="pscene" aria-hidden="true">${scenePic(id)}<i class="psc"></i></div>`;
function setDial(sel, p) {
  const n = $(sel); if (!n) return;
  const v = clamp(p, 0, 1).toFixed(4); if (n.style.getPropertyValue('--p') === v) return;
  n.style.setProperty('--p', v);
  const tk = n.querySelectorAll('.dtk line'), lit = Math.floor(Number(v) * tk.length + 1e-6);
  for (let i = 0; i < tk.length; i++) tk[i].classList.toggle('on', i < lit);
}
// The round keys under a running session: the small one ends it, the cream one in the middle pauses it.
const rkey = (act, icon, name, cls) => `<button class="rkey${cls ? ' ' + cls : ''}" data-act="${act}" data-key="rk-${act}"><i>${ic(icon)}</i>${name}</button>`;
// The session that has just ended, on its own page: the closed ring, what was done and what it earned, and two keys.
const finStage = (o) => `<div class="pbody stage fin${o.moon ? ' moon' : ''}${o.bad ? ' bad' : ''}" data-key="st-${o.id}">
  <div class="st-inst">${tdial({ id: o.id, n: o.n, p: o.bad ? 0 : 1, art: o.art, scene: o.scene, moon: o.moon, big: o.big, small: o.small, cls: 'done' })}</div>
  <p class="st-status">${o.line}</p>
  <div class="st-low"><div class="row${o.again ? '' : ' one'}">${o.again ? `<button class="key big" data-act="${o.again[0]}">${o.again[1]}</button>` : ''}<button class="key or big" data-act="finDone" data-l10n-as="close">Done</button></div></div>
</div>`;
acts.finDone = () => { tl.fin = null; sfx.tap(); closePage(); };
// A tool that is set before it starts: what it will do beside the round key that starts it, then the dial at the thumb that
// sets it, the same dial as on the Tools tab.
const stGo = (said, act, name, icon) => `<div class="st-go" data-key="st-go"><div class="st-said">${said}</div><button class="key or wgo" data-act="${act}" data-key="st-key" aria-label="${esc(name)}">${ic(icon || 'play')}</button></div>`;
// What a tool is set to before it starts (A-108, kadir 5 Dec 2026: "when getting inside tool there is till the wheel visible i
// dont want that"): a line of light under the big figure, with a stop for each choice. The chosen stop is the bead, and the
// line is lit up to it; once the tool runs, the same line is its progress. A tap on a stop chooses it, a finger slides along the
// line, the arrow keys step. With more than four stops only the chosen one is named.
const stDial = (id, label, bare) => {      // bare: the page names the choice itself, the stops are not named
  const w = WHEELS[id], n = w.n(), sel = w.sel(), labs = bare ? [] : Array.from({ length: n }, (_, i) => { const t = w.slot(i); return L10N.s(String(t.rail != null ? t.rail : t.label)); }),
    many = n > 4 || labs.join('').length > 30;          // the names would run into each other: only the chosen one is named
  return `<div class="st-rail${many ? ' many' : ''}${bare ? ' bare' : ''}" data-rail="${id}" data-key="st-rail-${id}" role="slider" tabindex="0" aria-label="${esc(label)}" aria-valuemin="1" aria-valuemax="${n}" aria-valuenow="${sel + 1}" aria-valuetext="${esc(L10N.s(w.name(sel)))}" style="--n:${Math.max(1, n - 1)};--s:${sel}">
    <i class="srl"><i></i></i>${Array.from({ length: n }, (_, i) => { const t = w.slot(i), lab = t.rail != null ? t.rail : t.label;
      return `<button class="srs${i === sel ? ' on' : i < sel ? ' past' : ''}${t.cls ? ' ' + t.cls : ''}${i === 0 ? ' first' : i === n - 1 ? ' last' : ''}" style="--i:${i}" data-act="srPick:${id}:${i}" data-key="srs-${i}" tabindex="-1" aria-hidden="true"><i></i>${lab && !bare ? `<small${t.off ? ' data-l10n-off' : ''}>${esc(lab)}</small>` : ''}</button>`; }).join('')}
  </div>`;
};
let railSlid = 0;      // a slide along the line ends in a click on the stop it began on, which must not choose it again
acts.srPick = (t, id, i) => { const w = WHEELS[id]; i = Number(i); if (!w || i === w.sel() || performance.now() - railSlid < 350) return; selTick('change'); w.pick(i, i > w.sel() ? 1 : -1); };
// A finger on the line: the stop under it is chosen as it passes, with a tick; nothing else moves.
(() => {
  let on = null;
  const at = (r, x) => { const w = WHEELS[r.dataset.rail], n = w.n(), b = r.querySelector('.srl').getBoundingClientRect(); return clamp(Math.round((x - b.left) / Math.max(1, b.width) * (n - 1)), 0, n - 1); };
  const go = (r, x) => { const w = WHEELS[r.dataset.rail], i = at(r, x); if (i !== w.sel()) { selTick('change'); w.pick(i, i > w.sel() ? 1 : -1); } };
  document.addEventListener('pointerdown', e => { const r = e.target.closest && e.target.closest('.st-rail'); if (!r || !WHEELS[r.dataset.rail]) return; on = { id: r.dataset.rail, x: e.clientX, moved: false }; });
  document.addEventListener('pointermove', e => { if (!on || !e.isPrimary) return; const r = $(`.st-rail[data-rail="${on.id}"]`); if (!r) return;
    if (!on.moved && Math.abs(e.clientX - on.x) < 6) return; on.moved = true; go(r, e.clientX); });
  document.addEventListener('pointerup', () => { if (on && on.moved) railSlid = performance.now(); on = null; });
  document.addEventListener('pointercancel', () => { on = null; });
  document.addEventListener('keydown', e => { const r = e.target.closest && e.target.closest('.st-rail'); if (!r || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    e.preventDefault(); const w = WHEELS[r.dataset.rail], i = clamp(w.sel() + (e.key === 'ArrowRight' ? 1 : -1), 0, w.n() - 1); if (i !== w.sel()) { selTick('change'); w.pick(i, e.key === 'ArrowRight' ? 1 : -1); } });
})();

// Each tool: its painting, today's figure when there is one (`fig`), and its plain line.
const TOOLS = [
  { id: 'focus', short: 'Focus', name: 'Focus timer', art: 'desk', icon: 'timer', plain: 'One block, one task', fig: () => { const m = todayOnly(S.tools.focus).reduce((n, x) => n + x.min, 0); return m ? E.span(m) + ' today' : ''; } },
  { id: 'calm', short: 'Breathe', name: 'Guided sessions', art: 'meditate', icon: 'lotus', plain: 'Breathing and stillness', fig: () => { const n = todayOnly(S.tools.calm).length; return n ? plural(n, 'session') + ' today' : ''; } },
  { id: 'lift', short: 'Workout', name: 'Workout tracker', art: 'strength', icon: 'dumbbell', plain: 'Sets, reps and rest', fig: () => { const l = todayOnly(S.tools.lifts); return l.length ? plural(l.reduce((n, x) => n + x.sets, 0), 'set') + ' today' : ''; } },
  { id: 'counter', short: 'Reps', name: 'Rep counter', art: 'hero', icon: 'hand', plain: 'One tap for each rep', fig: () => { const tk = toolTask('counter'), t = today(); return tk ? E.progressText(tk, t, E.status(S, t, tk).v) : ''; } },
  { id: 'books', short: 'Books', name: 'Book summaries', art: 'read', icon: 'book', plain: 'Eight old books, five ideas each', fig: () => { const n = Object.keys(S.tools.books).length; return n ? n + ' of ' + D.BOOKS.length + ' read' : ''; } },
  { id: 'lock', short: 'Phone', name: 'Phone down', art: 'phone', icon: 'phone', plain: 'A timer that notices if you leave', fig: () => { const m = todayOnly(S.tools.lock).reduce((n, x) => n + x.min, 0); return m ? E.span(m) + ' today' : ''; } },
  { id: 'fuel', short: 'Fuel', name: 'Fuel log', art: 'meal', icon: 'bowl', plain: 'Protein and calories', fig: () => { const f = E.fuel(S, now()); return f.list.length ? f.protein + ' g protein today' : ''; } },
];
// What a tool that is in use says of itself, written into the page as it is drawn so the card never reads "running"
// while it is paused (UI-39). `still` is a session that waits: paused, or reps counted and not yet added.
function liveOf(id) {
  const n = Date.now(), f = tl.focus, c = tl.calm, k = tl.lock, w = tl.lift, r = tl.count;
  if (id === 'focus' && f) return f.paused ? { still: true, text: 'paused ' + mmss(f.left / 1000) } : { text: mmss((f.end - n) / 1000) };
  if (id === 'calm' && c) return c.paused ? { still: true, text: 'paused ' + mmss((c.end - c.paused) / 1000) } : { text: mmss((c.end - n) / 1000) };
  if (id === 'lock' && k) return { text: mmss((k.end - n) / 1000) };
  if (id === 'lift' && w) return { text: tl.rest > n ? 'rest ' + mmss((tl.rest - n) / 1000) : mmss((n - w.t0) / 1000) };
  if (id === 'counter' && r && r.n) return { still: true, text: plural(r.n, 'rep') + ' · not added' };
  return null;
}
// ----- the Tools tab: the wheel (A-81, kadir's pick "B Wheel with skill levels", 4 Dec 2026) -----
// The chosen tool fills the screen with its painting and its name; under the thumb a dial turns from tool to tool with a
// felt notch at each. Each tool has a skill that grows with use (E.skill): a quiet track round its disc on the dial, the
// number only on the chosen one. The same dial sits at the thumb inside the tools that are set before they start (the length
// of a focus block or of Phone down, the guided session): one instrument from the tab into the tool.
// A dial is drawn at rest by render(), and while a finger or a spring turns it, its offset from that rest (--wd) and the turn
// of its ticks (--wt) are written on it, by the code between draws and by render() itself, so a redraw never fights a finger.
// The painting behind the tab is run by the code (data-keep): two layers that take turns, so a fast turn never stacks pictures.
const WSTEP = 34;                                // degrees from one notch to the next
const SCENE = { focus: ['big-t-deepwork', '68% 30%'], calm: ['big-t-meditate', '84% 34%'], lift: ['big-t-workout', '72% 34%'], counter: ['t-pushups', '66% 50%'],
  books: ['big-t-read', '86% 30%'], lock: ['big-t-screen', '50% 34%'], fuel: ['t-protein', '60% 52%'] };
const toolLine = x => { const tk = toolTask(x.id); return x.fig() || (tk ? 'Counts toward ' + esc(E.title(tk, today())) : x.plain); };
// What leads the tab: a tool in use; else the tool that the first open task of today's board needs; else nothing.
function toolNext() {
  const on = TOOLS.find(x => liveOf(x.id)); if (on) return { x: on, live: liveOf(on.id) };
  const t = liveDay(), tk = t ? E.tasksOn(S, t).find(k => E.H(k).tool && TOOLS.some(x => x.id === E.H(k).tool) && !(E.entry(S, t, k.id) || {}).done) : null;
  return tk ? { x: TOOLS.find(x => x.id === E.H(tk).tool), tk } : null;
}
const wselOf = () => { if (ui.wsel == null) { const nx = toolNext(); ui.wsel = nx ? TOOLS.indexOf(nx.x) : 0; } return ui.wsel; };
// How many notches item i stands from the chosen one: round the loop on the tab, along a line on a page.
const wk = (i, sel, n, loop) => { if (!loop) return i - sel; let k = ((i - sel) % n + n) % n; if (k > n / 2) k -= n; return k; };
// A name set in letter by letter. Each word stays whole on its line; the letters are hidden from VoiceOver, which reads the name.
const lettered = s => { s = L10N.s(s); let i = 0; return `<span class="wls" aria-hidden="true" data-l10n-off>${s.split(' ').map(w => `<span class="wword">${[...w].map(c => `<span style="--i:${i++}">${esc(c)}</span>`).join('')}</span>`).join(' ')}</span>`; };
const wscene = x => { const s = SCENE[x.id]; return `<i class="wlayer"><i class="pic cover" style="background-image:url(${art(s[0])});background-position:${s[1]}"></i></i>`; };
const sktrack = p => `<i class="sktrack"><i style="--p:${clamp(p, 0, 1).toFixed(3)}"></i></i>`;

// The dials. Each says how many notches it has, which is chosen, what a notch shows, what choosing one does and what its
// key does. `loop`: the tab's dial goes round; a page's dial stops at its ends.
const WHEELS = {
  tools: { loop: true, n: () => TOOLS.length, sel: () => wselOf(), name: i => TOOLS[i].name,
    slot: i => { const t = TOOLS[i], lv = liveOf(t.id); return { cls: lv ? (lv.still ? 'held' : 'run') : '', disc: ic(t.icon), p: E.skill(S, t.id).p, label: t.short }; },
    pick: (i, dir) => wswap(i, dir), go: () => acts.wgo() },
  focus: { n: () => D.FOCUS.length, sel: () => Math.max(0, D.FOCUS.findIndex(o => o.min === (ui.fmin || 25))), name: i => D.FOCUS[i].min + ' min',
    slot: i => ({ disc: `<b>${D.FOCUS[i].min}</b>`, label: D.FOCUS[i].name }), pick: i => { ui.fmin = D.FOCUS[i].min; render(); }, go: () => acts.foStart() },
  lock: { n: () => LOCKS.length, sel: () => Math.max(0, LOCKS.indexOf(ui.lmin || 30)), name: i => LOCKS[i] + ' min',
    slot: i => ({ disc: `<b>${LOCKS[i]}</b>`, label: '', rail: String(LOCKS[i]), off: true }), pick: i => { ui.lmin = LOCKS[i]; render(); }, go: () => acts.lkStart() },
  calm: { n: () => D.CALM.length, sel: () => Math.max(0, D.CALM.findIndex(s => s.id === (ui.csel || 'box'))), name: i => D.CALM[i].name,
    slot: i => ({ disc: `<b>${D.CALM[i].min}</b>`, label: D.CALM[i].name }), pick: i => { ui.csel = D.CALM[i].id; render(); }, go: () => acts.caStart(null, ui.csel || 'box') },
};
const LOCKS = [15, 30, 45, 60];
// The workout's plans, then an empty session; the books, the next one to read first chosen.
const liftPlans = () => D.LIFTS.concat([{ id: 'free', name: 'Empty session', moves: [] }]);
WHEELS.lift = { n: () => liftPlans().length, sel: () => Math.max(0, liftPlans().findIndex(l => l.id === (ui.lsel || liftLast()))), name: i => liftPlans()[i].name,
  slot: i => { const l = liftPlans()[i]; return { disc: l.id === 'free' ? ic('plus') : `<b>${l.moves.reduce((n, m) => n + m[1], 0)}</b>`, label: l.id === 'free' ? 'Empty' : l.name }; },
  pick: i => { ui.lsel = liftPlans()[i].id; render(); }, go: () => acts.liStart(null, liftPlans()[WHEELS.lift.sel()].id) };
WHEELS.books = { n: () => D.BOOKS.length, sel: () => Math.max(0, D.BOOKS.findIndex(b => b.id === (ui.bsel || (bkNext() || D.BOOKS[0]).id))), name: i => D.BOOKS[i].title,
  slot: i => ({ cls: S.tools.books[D.BOOKS[i].id] ? 'done' : '', disc: S.tools.books[D.BOOKS[i].id] ? ic('check') : `<b>${esc([...L10N.s(D.BOOKS[i].title)][0])}</b>`, label: L10N.s(D.BOOKS[i].who).split(/[\s・·]/).pop(), off: true }),
  pick: i => { ui.bsel = D.BOOKS[i].id; render(); }, go: () => openPage('book', { a: D.BOOKS[WHEELS.books.sel()].id }) };
// A dial, drawn at its rest with what a finger has turned it so far.
function dialHtml(id, label) {
  const w = WHEELS[id], n = w.n(), sel = w.sel(), on = wheel.id === id;
  return `<div class="wheel wh-${id}" data-wh="${id}" data-key="wheel-${id}" style="--wd:${on ? wheel.d.toFixed(3) : 0}deg;--wt:${on ? (wheel.tot + wheel.d).toFixed(3) : 0}deg" role="slider" tabindex="0" aria-label="${esc(label)}" aria-valuemin="1" aria-valuemax="${n}" aria-valuenow="${sel + 1}" aria-valuetext="${esc(L10N.s(w.name(sel)))}">
    <i class="wh-face"></i><i class="wh-ticks"></i><i class="wh-rim"></i>
    ${Array.from({ length: n }, (_, i) => { const k = wk(i, sel, n, w.loop), s = w.slot(i);
      return `<button class="wslot${k ? '' : ' on'}${Math.abs(k) > 2 ? ' gone' : Math.abs(k) > 1 ? ' far' : ''}${s.cls ? ' ' + s.cls : ''}" style="--k:${k}" data-i="${i}" data-act="whTap:${id}:${i}" data-key="ws-${i}" tabindex="-1" aria-hidden="true">
        <i class="wdisc${s.p == null ? ' bare' : ''}" style="--p:${clamp(s.p || 0, 0, 1).toFixed(3)}">${s.disc}</i><small${s.off ? ' data-l10n-off' : ''}>${esc(s.label)}</small></button>`; }).join('')}
  </div><i class="wnotch" data-key="wnotch-${id}"></i>`;
}
function wtitle(x) {
  const lv = liveOf(x.id), sk = E.skill(S, x.id), nx = toolNext(), feeds = !lv && toolTask(x.id);
  const eye = lv ? (lv.still ? 'Waiting for you' : 'Running now') : nx && nx.x === x ? 'Up next' : feeds ? 'Counts toward today' : '';
  return `<div class="wtitle${lv ? (lv.still ? ' held' : ' live') : ''}" data-key="wt-${x.id}">
    <p class="weye"><b>Lv ${sk.n}</b>${sk.n > 1 || sk.into > 0 ? sktrack(sk.p) : ''}${eye ? `<span>${eye}</span>` : ''}</p>
    <h2 class="wname" aria-label="${esc(x.name)}">${lettered(x.name)}</h2>
    ${lv ? `<p class="wline"><b class="wtime" id="lv-${x.id}">${lv.text}</b></p>` : `<p class="wline">${toolLine(x)}</p>`}
  </div>`;
}
// The list of all seven: in a sheet on a phone (the key at the top right), beside the dial on the open Duo.
const wrow = (x, i, sel) => { const sk = E.skill(S, x.id), lv = liveOf(x.id);
  return `<button class="wrow${i === sel ? ' on' : ''}${lv ? ' live' : ''}" data-act="wpick:${x.id}" data-key="wr-${x.id}"><i class="wri">${ic(x.icon)}</i><span><b>${x.name}</b><small>${lv ? (lv.still ? 'Waiting for you' : 'Running now') : toolLine(x)}</small></span><em><b>Lv ${sk.n}</b>${sk.n > 1 || sk.into > 0 ? sktrack(sk.p) : ''}</em></button>`; };
const wlist = sel => TOOLS.map((x, i) => wrow(x, i, sel)).join('');
// The other six as painted slices, in their own order (A-103; look "E Quieter slices", A-108, 5 Dec 2026): flush strips with a
// hairline between them, no box, icon or level, only the painting and its name. Under the chosen tool on a phone, with its short
// name; filling the right half on the open Duo, with its whole name standing up. A slice chooses its tool; Start opens it.
// Choosing changes two slices only: the one chosen leaves the row and the one it replaces comes back in its place.
const wslices = sel => `<div class="wsls${wslUp[wslAt()] ? ' up' : ''}" data-key="wsls">${TOOLS.map((x, i) => { if (i === sel) return ''; const s = SCENE[x.id], lv = liveOf(x.id);
  return `<button class="wsl${lv ? ' live' : ''}" style="--k:${i}" data-act="wsl:${i}" data-key="wsl-${x.id}" aria-label="${esc(x.name)}"><i class="pic cover" style="background-image:url(${art(s[0])});background-position:${s[1]}"></i><b><span class="wsn">${x.short}</span><span class="wfn">${x.name}</span></b></button>`; }).join('')}</div>`;
// Where a language's short names do not fit across their strips (Entrenamiento, Combustible), all six stand up instead.
// Found once for each language and screen width, once the fonts are in (afterDraw).
const wslUp = {}, wslAt = () => L10N.lang + ':' + innerWidth;
function wslFit() {
  const row = $('.wstage > .wsls'), at = wslAt(); if (!row || at in wslUp || !row.offsetWidth) return;
  if (document.fonts && document.fonts.status !== 'loaded') { document.fonts.ready.then(wslFit); return; }
  wslUp[at] = [...row.querySelectorAll('.wsl > b')].some(b => b.scrollWidth > b.clientWidth + 1);
  row.classList.toggle('up', wslUp[at]);
}
SHEETS.tlist = () => `<div class="sh-body"><h2 class="sh-h">All tools</h2><p class="sub">Each one levels up as you use it.</p><div class="wlist">${wlist(wselOf())}</div></div>`;
// ----- the open Duo: while a tool's page stands in the right half, the left half is that tool's logbook (A-119, his pick
// "G The tool's logbook", 5 Dec 2026). Its level, the last seven days as bars, its last entries and the task it feeds, from
// the player's own records. LEFT[page id] draws the left half for a page; a page that has none leaves the Tools tab there.
// The reading page of a book (`book`) has none: on the open Duo it spans both halves itself (42-ink.css).
const LOGN = 3, DAY = 864e5;
const lastDays = () => Array.from({ length: 7 }, (_, i) => { const at = now() - (6 - i) * DAY; return { k: E.dayKey(at), w: new Date(at).getDay(), t: today() - (6 - i) }; });
const sumOn = (list, k, f) => list.reduce((n, x) => n + (E.dayKey(x.at) === k ? f(x) : 0), 0);
const counterOn = t => t >= 1 ? E.tasksOn(S, t).filter(x => E.H(x).tool === 'counter').reduce((n, x) => n + ((E.entry(S, t, x.id) || {}).v || 0), 0) : 0;
const calmName = id => { const c = D.CALM.find(x => x.id === id); return c ? c.name : ''; };
const liftName = n => D.LIFTS.some(l => l.name === n) ? esc(n) : `<span data-l10n-off>${esc(n)}</span>`;
const minLog = list => list.slice(-LOGN).reverse().map(x => [x.min + ' min', '', dateText(E.dayKey(x.at))]);
// For each tool: what a day adds up to, how a total reads, and the last entries as [what, more, when].
const LOGBOOK = {
  focus: { day: d => sumOn(S.tools.focus, d.k, x => x.min), total: n => n + ' min', rows: () => minLog(S.tools.focus) },
  calm: { day: d => sumOn(S.tools.calm, d.k, x => x.min), total: n => n + ' min', rows: () => S.tools.calm.slice(-LOGN).reverse().map(x => [esc(calmName(x.id)) || x.min + ' min', calmName(x.id) ? x.min + ' min' : '', dateText(E.dayKey(x.at))]) },
  lift: { day: d => sumOn(S.tools.lifts, d.k, x => x.sets), total: n => plural(n, 'set'), rows: () => S.tools.lifts.slice(-LOGN).reverse().map(x => [liftName(x.name), plural(x.sets, 'set') + ' · ' + x.min + ' min', dateText(E.dayKey(x.at))]) },
  counter: { day: d => counterOn(d.t), total: n => n + ' reps', rows: () => lastDays().reverse().map(d => [counterOn(d.t), d]).filter(x => x[0] > 0).slice(0, LOGN).map(([n, d]) => [n + ' reps', '', dateText(d.k)]) },
  lock: { day: d => sumOn(S.tools.lock, d.k, x => x.min), total: n => n + ' min', rows: () => minLog(S.tools.lock) },
  fuel: { day: d => (S.tools.fuel[d.k] || []).reduce((n, f) => n + f.p, 0), total: n => n + ' g protein',
    rows: () => Object.keys(S.tools.fuel).filter(k => S.tools.fuel[k].length).sort().slice(-LOGN).reverse().map(k => { const l = S.tools.fuel[k]; return [l.reduce((n, f) => n + f.p, 0) + ' g protein', l.reduce((n, f) => n + f.k, 0) + ' kcal', dateText(k)]; }) },
};
function logHead(x) {
  const sk = E.skill(S, x.id);
  return `<header class="tlh"><h1>Tools</h1></header>
    <div class="tlhead"><i class="tlring" style="--p:${sk.p.toFixed(3)}" aria-hidden="true"><b>${sk.n}</b></i><div><h2>${x.name}</h2><p>Level ${sk.n}</p></div></div>`;
}
const logRow = r => `<li><span><b>${r[0]}</b>${r[1] ? `<small>${r[1]}</small>` : ''}</span><em>${r[2]}</em></li>`;
function logbook(id) {
  const x = TOOLS.find(t => t.id === id); if (!x) return '';
  if (id === 'books') {
    const read = D.BOOKS.filter(b => S.tools.books[b.id]).length;
    return `${logHead(x)}<p class="tlcap">${read} of ${D.BOOKS.length} read</p>
      <ul class="tllog books">${D.BOOKS.map(b => { const k = S.tools.books[b.id]; return `<li class="${k ? 'done' : ''}"><span><b>${esc(b.title)}</b><small data-l10n-off>${esc(b.who)}</small></span><em>${k ? dateText(k) : ''}</em></li>`; }).join('')}</ul>`;
  }
  const L = LOGBOOK[id], days = lastDays(), v = days.map(L.day), mx = Math.max(1, ...v), tot = v.reduce((a, b) => a + b, 0), rows = L.rows();
  return `${logHead(x)}<p class="tlcap">The last seven days${tot ? ' · ' + L.total(tot) : ''}</p>
    <div class="tlweek" aria-hidden="true">${days.map((d, i) => `<div class="${i === 6 ? 'now' : ''}"><em>${v[i] ? Math.round(v[i]) : ''}</em><i class="${v[i] ? '' : 'no'}" style="--h:${(v[i] / mx).toFixed(3)}"></i><small>${L10N.wd1(d.w)}</small></div>`).join('')}</div>
    <p class="tlcap">Recent</p>
    ${rows.length ? `<ul class="tllog">${rows.map(logRow).join('')}</ul>` : `<p class="tlnone">Nothing logged yet</p>`}
    ${feedsLine(id)}`;
}
const LEFT = {};
for (const t of ['focus', 'calm', 'lift', 'counter', 'books', 'lock', 'fuel']) LEFT[t] = () => logbook(t);
// The page whose left half is drawn now: only on the open Duo, only while it is the page on top and not leaving.
const leftPage = () => { if (!wide.matches) return null; const p = ui.pages[ui.pages.length - 1]; return p && !p.out && LEFT[p.id] ? p : null; };
TABS.tools = () => {
  const sel = wselOf(), x = TOOLS[sel], lv = liveOf(x.id), on = TOOLS.findIndex(t => liveOf(t.id)), away = on >= 0 && on !== sel ? TOOLS[on] : null, lp = leftPage();
  return `<div class="tools wtab" data-key="tools">${panes(`<div class="wstage"${lp ? ' inert' : ''} data-key="wstage">
    <div class="wscene" data-key="wscene" data-keep data-tool="${x.id}">${wscene(x)}</div>
    <header class="whead" data-key="whead"><h1>Tools</h1>${away ? `<button class="wchip" data-act="wto:${on}" data-key="wchip">${ic('timer')}<span>${away.short}</span><b id="lv-${away.id}">${liveOf(away.id).text}</b></button>`
      : `<button class="wcount" data-act="sheet:tlist" data-key="wcount" aria-label="${esc('All tools')}">${ic('list')}<span><b>${sel + 1}</b> / ${TOOLS.length}</span></button>`}</header>
    ${wtitle(x)}
    <button class="key or wgo" data-act="wgo" data-key="wgo" aria-label="${esc(lv ? 'Open' : 'Start')}">${ic(lv ? 'right' : 'play')}</button>
    ${wslices(sel)}
  </div>${lp ? `<section class="tlog" data-key="tlog-${lp.id}">${LEFT[lp.id](lp)}</section>` : ''}`, `<div class="wside wideonly" data-key="wside">${wslices(sel)}</div>`)}</div>`;
};

// ----- turning a dial -----
// A finger turns it as if it pushed the rim (the gain keeps the disc under the thumb). Each notch passed chooses at once, with
// a selection tick; on release the dial goes on with the finger's speed and settles on the nearest notch, at most three notches
// on. A dial with ends gives a little past them and springs back. A tap on a side disc turns there; a tap on the chosen one is
// its key. On the tab, a swipe across the painting turns the dial too.
const wheel = { id: '', d: 0, tot: 0, v: 0, raf: 0, to: null, drag: null, dragged: 0 };
const WGAIN = 180 / (Math.PI * 252);
const wel = () => $(`.wheel[data-wh="${wheel.id}"]`);
function wset(d) {
  wheel.d = d; const w = wel(); if (!w) return;
  w.style.setProperty('--wd', d.toFixed(3) + 'deg'); w.style.setProperty('--wt', (wheel.tot + d).toFixed(3) + 'deg');
}
// The offset has passed half a notch: the next item is chosen and the offset is counted from it. At the end of a dial that
// does not go round, the offset is held back instead (the further past the end, the harder).
function wnorm() {
  const w = WHEELS[wheel.id]; if (!w) return;
  const n = w.n(), sel = w.sel();
  let moved = 0;
  while (wheel.d > WSTEP / 2 && (w.loop || sel + moved - 1 >= 0)) { wheel.d -= WSTEP; wheel.tot += WSTEP; moved--; }
  while (wheel.d < -WSTEP / 2 && (w.loop || sel + moved + 1 <= n - 1)) { wheel.d += WSTEP; wheel.tot -= WSTEP; moved++; }
  if (!moved) return;
  if (wheel.to != null) wheel.to += WSTEP * moved;
  selTick('change');
  w.pick(((sel + moved) % n + n) % n, moved > 0 ? 1 : -1);
  wset(wheel.d);
}
const wedge = d => { const w = WHEELS[wheel.id]; if (!w || w.loop) return d; const sel = w.sel(), n = w.n(), lim = WSTEP * .5;
  if (sel === 0 && d > lim) return lim + (d - lim) * .25; if (sel === n - 1 && d < -lim) return -lim + (d + lim) * .25; return d; };
// The chosen tool changes: the painting crosses over (two layers in turn), the name is set in, the dial is drawn at its new rest.
function wswap(i, dir) {
  const was = ui.wsel; ui.wsel = i; if (was === i) return;
  render();
  const x = TOOLS[i], sc = $('.wscene'); if (!sc) return;
  sc.dataset.tool = x.id;
  const old = sc.querySelector('.wlayer:last-child');
  sc.insertAdjacentHTML('beforeend', wscene(x)); const nu = sc.lastElementChild;
  for (const l of sc.querySelectorAll('.wlayer')) if (l !== old && l !== nu) l.remove();      // never more than two
  const fade = (el, kf) => el.animate(kf, { duration: calm.matches ? 160 : 480, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' });
  if (calm.matches) { fade(nu, [{ opacity: 0 }, { opacity: 1 }]); if (old) fade(old, [{ opacity: 1 }, { opacity: 0 }]).finished.then(() => old.remove()).catch(() => {}); return; }
  fade(nu, [{ opacity: 0, transform: `translateX(${dir * 9}%) scale(1.05)` }, { opacity: 1, transform: 'none' }]);
  if (old) fade(old, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-dir * 6}%)` }]).finished.then(() => old.remove()).catch(() => {});
}
// The settling: a spring from where the dial is, with the speed it has, to a notch (`to`, an offset in degrees).
function wspin(to, v) {
  cancelAnimationFrame(wheel.raf); wheel.to = to; wheel.v = calm.matches ? 0 : v || 0;
  const K = calm.matches ? 900 : 260, C = calm.matches ? 60 : 27;
  let last = performance.now();
  const step = t => {
    const dt = Math.min(.032, (t - last) / 1000); last = t;
    const x = wheel.d - wheel.to; wheel.v += (-K * x - C * wheel.v) * dt; wset(wheel.d + wheel.v * dt); wnorm();
    if (Math.abs(wheel.d - wheel.to) < .05 && Math.abs(wheel.v) < 2) { wset(wheel.to); wheel.to = null; wheel.v = 0; selTick('end'); return; }
    wheel.raf = requestAnimationFrame(step);
  };
  wheel.raf = requestAnimationFrame(step);
}
// A dial still turning lands at once on the notch it is going to (a tap elsewhere, the key, Enter): what starts is what it shows.
function wsettle() {
  if (wheel.to == null) return;
  const w = WHEELS[wheel.id], n = Math.round(-wheel.to / WSTEP);
  cancelAnimationFrame(wheel.raf); wheel.tot += wheel.to; wheel.to = null; wheel.v = 0; wheel.d = 0;
  if (w && n) { const N = w.n(), i = w.sel() + n; w.pick(w.loop ? ((i % N) + N) % N : clamp(i, 0, N - 1), n > 0 ? 1 : -1); }
  wset(0); selTick('end');
}
// Turn a dial by n notches (a tap on a side disc, the arrow keys, the list).
function wturn(id, n) {
  if (!n) return;
  if (wheel.id !== id) { cancelAnimationFrame(wheel.raf); wheel.id = id; wheel.d = 0; wheel.to = null; }
  selTick('start'); wspin((wheel.to != null ? wheel.to : 0) - n * WSTEP, wheel.v);
}
acts.wto = (t, i) => {
  i = Number(i); if (ui.sheet) closeSheet();
  if (ui.tab !== 'tools') return;
  const w = WHEELS.tools, k = wk(i, w.sel(), w.n(), true); if (k) wturn('tools', k);
};
// A row of the list opens its tool at once; the dial is turned to it (on a phone under the page, on the open Duo beside it).
acts.wpick = (t, id) => {
  const i = TOOLS.findIndex(x => x.id === id); if (i < 0) return;
  if (ui.tab === 'tools' && wide.matches) { const k = wk(i, wselOf(), TOOLS.length, true); if (k) wturn('tools', k); ui.pages = []; }
  else { if (wheel.id === 'tools') { cancelAnimationFrame(wheel.raf); wheel.to = null; wheel.d = 0; } ui.wsel = i; }
  acts.tool(null, id);
};
// A slice chooses its tool: a copy of its painting opens out to fill the chosen tool's place, which then takes the painting.
acts.wsl = (t, i) => {
  i = Number(i); if (!TOOLS[i] || i === wselOf()) return;
  wsettle(); selTick('change');
  const from = t && t.getBoundingClientRect(), sc = $('.wscene'), st = sc && sc.parentElement, to = sc && sc.getBoundingClientRect();
  if (from && to && !calm.matches) {
    const fly = document.createElement('i'), pic = t.querySelector('.pic'), box = st.getBoundingClientRect();
    fly.className = 'wslfly'; fly.setAttribute('aria-hidden', 'true'); fly.style.setProperty('--h', to.height + 'px');
    fly.innerHTML = `<i class="pic cover" style="${pic ? pic.getAttribute('style') : ''}"></i>`;
    st.appendChild(fly);                                        // over the painting, under the row, the name and the keys: it rises out of the row
    const clip = (r, k) => `inset(${r.top - box.top}px ${box.right - r.right}px ${box.bottom - r.bottom}px ${r.left - box.left}px round ${k}px)`;
    fly.animate([{ clipPath: clip(from, 0), opacity: 1 }, { clipPath: clip(to, 0), opacity: 1, offset: .82 }, { clipPath: clip(to, 0), opacity: 0 }],
      { duration: 520, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' }).finished.then(() => fly.remove(), () => fly.remove());
  }
  wswap(i, 1);
};
// A tap on a disc: the chosen one is the dial's key, a side one turns the dial there. A click that ends a drag is not a tap.
acts.whTap = (t, id, i) => {
  const w = WHEELS[id]; if (!w || performance.now() - wheel.dragged < 350) return;
  const k = wk(Number(i), w.sel(), w.n(), w.loop); if (k) wturn(id, k); else w.go();
};
// Pointer events: the dial and the painting take no panning (touch-action: none), so the web view never cancels them.
(() => {
  const at = e => [e.clientX, e.clientY];
  let pend = null;
  const lift = e => {
    const p = pend; pend = null; if (!p || Math.hypot(e.clientX - p.x, e.clientY - p.y) > 10) return;
    let got = false; const on = () => { got = true; };
    document.addEventListener('click', on, { capture: true, once: true });
    setTimeout(() => { document.removeEventListener('click', on, true); if (!got && p.t.isConnected) p.t.click(); }, 90);
  };
  const down = e => {
    if (!e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return;
    let w = e.target.closest('.wheel');
    // A tap on a key while a dial turns: the dial lands first. The web view may drop the click of a touch that stopped a
    // motion, so if none comes the key is pressed here.
    if (!w && wheel.to != null && !(ui.tab === 'tools' && e.target.closest('.wscene, .wtitle'))) { wsettle(); const t = e.target.closest('[data-act]'); if (t) pend = { t, x: e.clientX, y: e.clientY }; }
    if (!w && ui.tab === 'tools' && !ui.pages.some(p => !p.out) && !ui.sheet && e.target.closest('.wscene, .wtitle')) w = $('.wheel[data-wh="tools"]');
    if (!w || !w.dataset.wh) return;
    const [x, y] = at(e), id = w.dataset.wh;
    // A page's dial is not taken by a swipe from the left edge, which goes back.
    if (!wide.matches && w.closest('.page') && x <= 20 + (parseFloat(getComputedStyle(root).getPropertyValue('--sal')) || 0)) return;
    const caught = wheel.id === id && (wheel.to != null || Math.abs(wheel.d) > .5);   // a finger stops a turning dial
    cancelAnimationFrame(wheel.raf); wheel.to = null;
    if (wheel.id !== id) { wheel.id = id; wheel.d = 0; }
    wheel.drag = { x, y, t0: wheel.tot + wheel.d, on: false, dial: e.target.closest('.wheel') === w, caught, pts: [[performance.now(), x]] };
  };
  const move = e => {
    const g = wheel.drag; if (!g) return;
    const [x, y] = at(e), dx = x - g.x, dy = y - g.y;
    if (!g.on) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      if (Math.abs(dx) < Math.abs(dy) && !g.dial) { wheel.drag = null; return; }
      g.on = true; selTick('start');
    }
    if (e.cancelable) e.preventDefault();
    g.pts.push([performance.now(), x]); if (g.pts.length > 8) g.pts.shift();
    wset(wedge(g.t0 + dx * WGAIN - wheel.tot)); wnorm();      // where the finger has turned it, counted from what is now chosen
  };
  const up = () => {
    const g = wheel.drag; wheel.drag = null; if (!g) return;
    const w = WHEELS[wheel.id]; if (!w) return;
    if (!g.on) { if (g.caught) { wheel.dragged = performance.now(); wspin(0, 0); } return; }   // a caught dial settles where it stopped; else a tap is the disc's own (acts.whTap)
    wheel.dragged = performance.now();
    const v = velocity(g.pts) * 1000 * WGAIN;      // degrees a second
    let to = Math.round((wheel.d + clamp(v * .3, -3 * WSTEP, 3 * WSTEP)) / WSTEP) * WSTEP;
    if (!w.loop) { const sel = w.sel(); to = clamp(to, -(w.n() - 1 - sel) * WSTEP, sel * WSTEP); }
    wspin(to, v);
  };
  document.addEventListener('pointerdown', down);
  document.addEventListener('pointermove', e => { if (wheel.drag && e.isPrimary) move(e); });
  document.addEventListener('pointerup', e => { if (e.isPrimary) { lift(e); up(); } });
  document.addEventListener('pointercancel', e => { if (e.isPrimary) up(); });
  document.addEventListener('keydown', e => {
    const w = e.target.closest && e.target.closest('.wheel'); if (!w) return;
    const id = w.dataset.wh;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); wturn(id, 1); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); wturn(id, -1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); wsettle(); WHEELS[id].go(); }
  });
})();

// ----- opening the chosen tool -----
// The dial sinks, the painting stays and the tool's page comes up over it, the name flying from the tab into the page's
// title. On the open Duo the page opens beside the dial, which stays.
acts.wgo = () => {
  wsettle();
  const x = TOOLS[wselOf()]; if (!x) return;
  buzz('tick');
  if (x.id === 'counter' && trainCounts()) { acts.tool(null, 'counter'); return; }
  if (wide.matches || calm.matches) { if (wide.matches) ui.pages = []; acts.tool(null, x.id); return; }
  const name = $('.wtitle .wname'), from = name && name.getBoundingClientRect(), fs = name && parseFloat(getComputedStyle(name).fontSize), col = name && getComputedStyle(name).color;
  root.classList.add('wleaving', 'wopen');
  acts.tool(null, x.id);
  // Under the page the tab is whole again, for a swipe back. The page keeps its own entrance (`wopen`): were it to go back
  // to the usual one, it would come in a second time.
  setTimeout(() => root.classList.remove('wleaving'), 560);
  const pg = $('#pages > .page:last-child'), to = pg && pg.querySelector('.phead h1');
  if (!from || !to) return;
  // The name's own letters fly, a copy laid over everything, to where the title's words are; the title shows as it lands.
  const rg = document.createRange(); rg.selectNodeContents(to);
  const r = rg.getBoundingClientRect(), s = parseFloat(getComputedStyle(to).fontSize) / Math.max(1, fs);
  const fly = name.cloneNode(true);
  fly.classList.add('wfly'); fly.removeAttribute('aria-label'); fly.setAttribute('aria-hidden', 'true');
  Object.assign(fly.style, { left: from.left + 'px', top: from.top + 'px', width: from.width + 'px', color: col });
  document.body.appendChild(fly);
  name.style.visibility = 'hidden';                             // one name on the screen; the next draw shows it again
  const dx = r.left + r.width / 2 - (from.left + from.width * s / 2), dy = r.top + r.height / 2 - (from.top + from.height * s / 2);
  fly.animate([{ transform: 'none', opacity: 1 }, { opacity: 1, offset: .74 }, { transform: `translate(${dx}px, ${dy}px) scale(${s})`, opacity: 0 }], { duration: 460, easing: 'cubic-bezier(.2,.9,.3,1)', fill: 'forwards' })
    .finished.then(() => fly.remove(), () => fly.remove());
  to.animate([{ opacity: 0 }, { opacity: 0, offset: .66 }, { opacity: 1 }], { duration: 460 });
};
// A tool's skill went up (E.skill): a small notice once the windows of the moment have gone, with the felt land.
function skillUps(ev) {
  for (const e of ev) if (e.type === 'skill') { const x = TOOLS.find(t => t.id === e.id); if (x) toastAfter(`${ic('tri')}<span>Skill up · ${x.name} · Lv ${e.n}</span>`, 'xp', 3200); }
  if (ev.some(e => e.type === 'skill')) setTimeout(() => { toastsOut(); buzz('land'); }, 700);
}
acts.tool = (t, kind, tid) => { closeSheet(); if (kind === 'counter' && trainCounts()) { ctTo(tid); return; } if (kind === 'counter') tl.count = null; openPage(kind, { tid }); };

// ----- focus timer -----
// One screen, set and then running: the dial does not move when the block starts. Before the start it shows the block that
// is chosen and when it would end; while it runs, the time left and the end; when it has ended, what was done.
const focusLeft = f => (f.paused ? f.left : Math.max(0, f.end - Date.now()));
PAGES.focus = () => {
  const f = tl.focus, fin = tl.fin && tl.fin.kind === 'focus' ? tl.fin : null, min = f ? f.min : ui.fmin || 25, feed = feeds('focus');
  if (fin && !f) return `${phead('Focus timer')}${finStage({ id: 'fo', n: fin.of, art: 'desk', scene: 'focus', big: fin.min, small: fin.min === 1 ? 'minute done' : 'minutes done', line: fin.line, again: ['foAgain', 'Another ' + fin.of] })}`;
  if (!f) {
    const blocks = todayOnly(S.tools.focus), mins = blocks.reduce((n, x) => n + x.min, 0), o = D.FOCUS.find(x => x.min === min);
    return `${phead('Focus timer')}<div class="pbody stage set" data-key="st-fo">
      <div class="st-inst">${tdial({ id: 'fo', n: min, p: 0, art: 'desk', scene: 'focus', big: min + ':00', small: 'minutes' })}</div>
      ${stGo(`<p class="st-status">Ends at <b>${clockAt(Date.now() + min * 60000)}</b>${feed ? ' · ' + feed : ''}</p>
        ${blocks.length ? `<p class="st-today">${blocks.slice(-6).map(() => '<i></i>').join('')}<span><b>${plural(blocks.length, 'block')}</b> today · ${E.span(mins)}</span></p>` : ''}`, 'foStart', 'Start ' + min + ' minutes')}
      ${stDial('focus', 'Focus timer')}</div>`;
  }
  const left = focusLeft(f);
  return `${phead('Focus timer')}<div class="pbody stage run${f.paused ? ' paused' : ''}" data-key="st-fo">
    <div class="st-inst">${tdial({ id: 'fo', n: f.min, p: 1 - Math.ceil(left / 1000) * 1000 / (f.min * 60000), art: 'desk', scene: 'focus', big: mmss(left / 1000), small: f.paused ? 'Paused' : 'Ends ' + clockAt(f.end) })}</div>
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
// The recorded voices speak English. In another language the phone's own voice reads the translated line.
const clipsOn = () => !!CLIPS && L10N.lang === 'en';
const voiceWho = () => (clipsOn() && S.settings.voiceWho !== 'device' ? S.settings.voiceWho : 'device');
// How the app shares the phone's sound. At rest it is "ambient": its ticks mix with the player's music and obey the silent
// switch. While a recorded voice speaks (a session, a sample) it is "playback", so a guided session is heard on silent too.
const asess = navigator.audioSession || null;
function sessType(type) { try { if (asess && asess.type !== type) asess.type = type; } catch (e) {} }
sessType('ambient');
let spoken = null;                               // the line being spoken is held here: a browser may forget one nobody holds, and never say it ended
function speak(text, done) {
  if (!speech || L10N.mute) { if (done) done(); return; }
  try { const u = spoken = new SpeechSynthesisUtterance(L10N.s(text)), v = L10N.voice; u.rate = .86; u.pitch = .92; u.volume = .9; u.lang = L10N.say; if (v) u.voice = v; if (done) u.onend = u.onerror = done; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { if (done) done(); }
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
  if (id === 'device' || !clipsOn() || !CLIPS[id + '-hello']) { if (speech) speak('This is your phone’s own voice.', end); else { end(); toast(`${ic('ban')} This device has no voice of its own.`, 'bad'); } return; }
  sessType('playback');
  playClip(id + '-hello', () => { end(); toast(`${ic('ban')} That sample could not be played.`, 'bad'); }, end);
}
function previewStop() { if (!ui.preview) return; ui.preview = ''; voiceStop(); if (!tl.calm) sessType('ambient'); }
function afterDraw() {
  const top = ui.pages[ui.pages.length - 1]; if (ui.preview && (!top || top.id !== 'voice' || top.out)) { previewStop(); render(); }
  // back from a tool opened from the wheel: the dial rises again as the page leaves
  if (!ui.pages.some(p => !p.out)) root.classList.remove('wleaving', 'wopen');
  // a new day with nothing to count while the Train tab is open: the tab is the tools then
  if (ui.tab === 'train' && S && S.program && !trainCounts()) { ui.tab = 'tools'; ui.wsel = null; requestAnimationFrame(render); }
  roadAfter();
  wslFit();
}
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
  return `<div class="tinst scn breath ${box ? 'box' : 'ring'}" id="ca" data-keep data-key="ca-${c.rev || 0}-${ph.free ? 'f' : 'c'}">
    <div class="dwin">${scenePic('calm')}<i class="dsc"></i></div>
    <svg viewBox="0 0 300 300" aria-hidden="true">${parts}</svg>
    <i class="brun" style="animation-duration:${ph.cyc}s;animation-delay:${(-ph.pos).toFixed(2)}s"><i class="dbead"></i></i>
    <div class="dread"><b id="ca-n">${ph.free ? '' : ph.left}</b><small id="ca-ph" data-l10n-as="breath">${ph.name}</small></div>
  </div>`;
}
PAGES.calm = () => {
  const c = tl.calm, fin = tl.fin && tl.fin.kind === 'calm' ? tl.fin : null;
  if (fin && !c) return `${phead(fin.name)}${finStage({ id: 'ca', n: fin.of, art: 'meditate', scene: 'calm', big: fin.min, small: fin.min === 1 ? 'quiet minute' : 'quiet minutes', line: fin.line, again: ['caStart:' + fin.id, 'Once more'] })}`;
  if (!c) {
    const s = D.CALM.find(x => x.id === (ui.csel || 'box')) || D.CALM[0], feed = feeds('calm');
    return `${phead('Guided sessions', `<button class="key sq gh" data-act="page:voice" data-key="ca-voice" aria-label="${esc('Spoken guidance')}">${ic(S.settings.voice ? 'mic' : 'sound')}</button>`)}<div class="pbody stage set" data-key="st-ca">
      <div class="st-inst">${tdial({ id: 'ca', n: s.min, p: 0, art: 'meditate', scene: 'calm', big: s.min + ':00', small: 'minutes' })}</div>
      ${stGo(`<p class="st-status">${s.line}${feed ? ' · ' + feed : ''}</p>`, 'caStart:' + s.id, s.name)}
      ${stDial('calm', 'Guided sessions')}</div>`;
  }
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
  if (fin && !k) return `${phead('Phone down')}${finStage({ id: 'lk', n: fin.of, art: 'phone', scene: 'lock', moon: true, bad: fin.bad, big: fin.bad ? '0' : fin.min, small: fin.bad ? 'nothing logged' : 'minutes, phone down', line: fin.line, again: fin.bad ? ['lkShort', 'Try ' + fin.next + ' minutes'] : ['lkAgain', 'Another ' + fin.of] })}`;
  if (!k) return `${phead('Phone down')}<div class="pbody stage set moon" data-key="st-lk">
    <div class="st-inst">${tdial({ id: 'lk', n: min, p: 0, art: 'phone', scene: 'lock', moon: true, big: min + ':00', small: 'The feed can wait' })}</div>
    ${stGo(`<p class="st-status">It keeps this screen awake and notices if you leave${feed ? ' · ' + feed : '.'}</p>`, 'lkStart', 'Put it down for ' + min + ' minutes', 'phone')}
    ${stDial('lock', 'Phone down')}</div>`;
  const left = Math.max(0, k.end - Date.now());
  return `${phead('Phone down')}<div class="pbody stage run moon${k.rest ? ' resting' : ''}" data-key="st-lk">
    <div class="st-inst">${tdial({ id: 'lk', n: k.min, p: 1 - Math.ceil(left / 1000) * 1000 / (k.min * 60000), art: 'phone', scene: 'lock', moon: true, big: mmss(left / 1000), small: k.strict ? 'Watching' : 'Running' })}</div>
    <p class="st-status">${k.strict ? 'Turn the phone face down. Coming back early ends it, and nothing is logged then.' : 'Turn the phone face down and leave it. The timer keeps its own time.'}</p>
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
// A logbook, not a stage: one move is open and the others are rows, so the eye has one place to go. The rest between two
// sets is a small cool ring in a dock that stays above the thumb (DES-51, UI-38).
const isBody = name => /push-up|sit-up|pull-up|dip|plank|lunge|bridge|squat|calf/i.test(name);
const LIFT_ART = { push: 't-pushups', pull: 'strength', legs: 't-squats', hero: 't-workout', home: 't-situps', free: 'strength' };
const liftLast = () => { const h = S.tools.lifts[S.tools.lifts.length - 1], l = h && D.LIFTS.find(x => x.name === h.name); return l ? l.id : 'push'; };
const REST = 90000;
const unitOf = m => (/\(sec\)/.test(m.name) ? 'sec' : 'reps');
const mvName = m => esc(m.name.replace(' (sec)', ''));
const liftSum = w => { let sets = 0, plan = 0, vol = 0; for (const m of w.moves) { sets += m.sets.length; plan += Math.max(m.plan, m.sets.length); for (const s of m.sets) vol += s.reps * (s.kg || 0); } return { sets, plan, vol }; };
const pips = m => `<i class="pips">${Array.from({ length: Math.min(12, Math.max(m.plan, m.sets.length)) }, (x, i) => `<i${i < m.sets.length ? ' class="on"' : ''}></i>`).join('')}</i>`;
const stepper = (i, k, v, unit, by, less, more) => `<div class="stepper"><button data-rep="liSet:${i}:${k}:${-by}" aria-label="${less}">${ic('minus')}</button><b><span id="mv-${k}">${v}</span><small>${unit}</small></b><button data-rep="liSet:${i}:${k}:${by}" aria-label="${more}">${ic('plus')}</button></div>`;
function moveCard(m, i, open) {
  const unit = unitOf(m), full = m.plan && m.sets.length >= m.plan;
  if (!open) return `<button class="mvrow${full ? ' full' : ''}" data-act="liOpen:${i}" data-key="mv-${i}"><b>${mvName(m)}</b>${m.sets.length || m.plan ? pips(m) : '<small>no sets yet</small>'}</button>`;
  return `<div class="move${full ? ' full' : ''}" data-key="mv-${i}">
    <div class="mv-h"><b>${mvName(m)}</b>${pips(m)}</div>
    ${m.sets.length ? `<div class="sets">${m.sets.map(s => `<span>${s.reps}${s.kg ? ' × ' + E.num(s.kg) + ' kg' : unit === 'sec' ? ' s' : ''}</span>`).join('')}<button class="setundo" data-act="liUndo:${i}" aria-label="Remove the last set">${ic('undo')}</button></div>` : ''}
    <div class="steprow">${stepper(i, 'reps', m.reps, unit, 1, 'Fewer', 'More')}${stepper(i, 'kg', m.kg ? E.num(m.kg) : '–', 'kg', 2.5, 'Lighter', 'Heavier')}</div>
    <button class="key cr big" data-act="liLog:${i}" data-key="mv-log">${ic('check')}Log set ${m.sets.length + 1}${m.plan ? ' of ' + Math.max(m.plan, m.sets.length + 1) : ''}</button>
  </div>`;
}
const restText = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return s < 60 ? String(s) : mmss(s); };
function restDock(w) {
  const left = tl.rest - Date.now(), go = !tl.rest, m = w.moves[w.open];
  return `<div class="restdock${go ? ' go' : ''}" data-key="rest"><i class="rring" id="li-ring" style="--p:${go ? 1 : clamp(left / (tl.restOf || REST), 0, 1).toFixed(3)}"><svg viewBox="0 0 300 300" aria-hidden="true"><circle class="rt" cx="150" cy="150" r="131"/><circle class="ra" cx="150" cy="150" r="131" pathLength="100"/></svg><b id="li-rest">${go ? 'Go' : restText(left)}</b></i>
    <span><b>Rest</b><small>${m ? `Next: ${mvName(m)}, set ${m.sets.length + 1}` : 'Then the next set'}</small></span>
    ${go ? '' : `<button class="key gh" data-act="liRest:15">+15 s</button><button class="key gh" data-act="liRest:0">Skip</button>`}</div>`;
}
PAGES.lift = () => {
  const w = tl.lift, fin = tl.fin && tl.fin.kind === 'lift' ? tl.fin : null;
  if (fin && !w) return `${phead(esc(fin.name))}${finStage({ id: 'li', n: clamp(fin.sets, 1, 60), art: fin.art, scene: 'lift', big: fin.sets, small: fin.sets === 1 ? 'set' : 'sets', line: fin.line })}`;
  if (!w) {
    const l = liftPlans()[WHEELS.lift.sel()], sets = l.moves.reduce((n, m) => n + m[1], 0), h = S.tools.lifts[S.tools.lifts.length - 1], feed = feeds('lift');
    return `${phead('Workout tracker')}<div class="pbody stage set" data-key="st-li">
      <div class="st-inst">${tdial({ id: 'li', n: Math.max(1, sets), p: 0, art: LIFT_ART[l.id] || 'strength', scene: 'lift', big: l.id === 'free' ? '+' : sets, small: l.id === 'free' ? l.name : sets === 1 ? 'set' : 'sets' })}</div>
      ${stGo(`<p class="st-status st-nm">${esc(l.name)}</p><p class="st-status">${l.line || (l.moves.length ? plural(l.moves.length, 'move') : 'Add your own moves as you go.')}</p>
        ${h ? `<p class="st-today"><span>Last time · ${esc(h.name)} · ${dateText(E.dayKey(h.at))} · ${plural(h.sets, 'set')}</span></p>` : feed ? `<p class="st-today"><span>${feed}</span></p>` : ''}`, 'liStart:' + l.id, 'Start')}
      ${stDial('lift', 'Workout tracker', true)}</div>`;
  }
  const sum = liftSum(w), resting = tl.rest > Date.now() || tl.go > Date.now();
  return `${phead(esc(w.name), `<button class="key sq gh" data-act="liDrop" aria-label="Discard the session">${ic('trash')}</button>`)}<div class="pbody tool lifting" data-key="lifting">${sceneBack('lift')}
    <i class="lspace" aria-hidden="true"></i>
    <div class="listrip" data-key="li-strip"><span><b id="li-time">${mmss((Date.now() - w.t0) / 1000)}</b><small>time</small></span><span><b>${sum.sets}${sum.plan ? `<i> / ${sum.plan}</i>` : ''}</b><small>sets</small></span><span><b>${fmt(sum.vol)}</b><small>kg moved</small></span>${sum.plan ? `<p class="ltally" aria-hidden="true">${Array.from({ length: Math.min(sum.plan, 40) }, (_, i) => `<i${i < sum.sets ? ' class="on"' : ''}></i>`).join('')}</p>` : ''}</div>
    ${w.moves.map((m, i) => moveCard(m, i, i === w.open)).join('')}
    <div class="row addmove"><input class="field" id="li-new" placeholder="Add a move" maxlength="30" data-enter="liAdd" autocomplete="off"><button class="key gh sq" data-act="liAdd" aria-label="Add the move">${ic('plus')}</button></div>
    ${resting ? restDock(w) : ''}
    <button class="key or big" data-act="liFinish" data-key="li-fin">${ic('check')}Finish the session</button></div>`;
};
acts.liStart = (t, id) => {
  const l = D.LIFTS.find(x => x.id === id);
  tl.fin = null;
  tl.lift = { id: l ? l.id : 'free', name: l ? l.name : 'Workout', t0: Date.now(), open: 0, at: 0, moves: l ? l.moves.map(m => ({ name: m[0], plan: m[1], reps: m[2], kg: isBody(m[0]) ? 0 : 20, sets: [] })) : [] };
  tl.rest = tl.go = 0; sfx.set(); buzz('select'); render();
};
acts.liOpen = (t, i) => { const w = tl.lift; if (!w || !w.moves[i]) return; w.open = Number(i); sfx.tap(); render(); };
// A step changes one number on the page and nothing else, so a held key can run (UI-38).
acts.liSet = (t, i, k, by) => {
  const m = tl.lift && tl.lift.moves[i]; if (!m) return;
  const v = Math.max(k === 'reps' ? 1 : 0, Math.round((m[k] + Number(by)) * 10) / 10); if (v === m[k]) return;
  m[k] = v; sfx.step(); buzz('step');
  if (Number(i) === tl.lift.open && $('#mv-' + k)) setText('#mv-' + k, k === 'kg' ? (v ? E.num(v) : '–') : String(v)); else render();
};
(() => {
  let run = null;
  const stop = () => { if (run) { clearTimeout(run.timer); run = null; } };
  const step = b => { const p = b.dataset.rep.split(':'), fn = acts[p[0]]; if (fn) fn.apply(null, [b].concat(p.slice(1))); };
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest && e.target.closest('[data-rep]'); stop(); if (!b) return;
    step(b);
    const r = run = { b, n: 0, at: Date.now(), timer: 0 };
    const again = () => { if (run !== r || !b.isConnected) return; step(b); r.n++; r.timer = setTimeout(again, r.n > 8 ? 60 : 120); };
    r.timer = setTimeout(again, 380);
  }, { passive: true });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave', 'blur']) window.addEventListener(ev, stop, true);
  // A key pressed from a keyboard or by a screen reader sends a click and no finger: it steps once.
  let down = 0; document.addEventListener('pointerdown', () => { down = Date.now(); }, true);
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-rep]'); if (b && Date.now() - down > 700) step(b); });
})();
acts.liLog = (t, i) => {
  const w = tl.lift, m = w && w.moves[i]; if (!m || Date.now() - w.at < 500) return;      // a tired thumb taps twice: one set
  w.at = Date.now();
  m.sets.push({ reps: m.reps, kg: m.kg });
  // Its planned sets are done: it folds, and the next move that still has sets to do opens.
  if (m.plan && m.sets.length >= m.plan) { const n = w.moves.findIndex((x, j) => j > i && !(x.plan && x.sets.length >= x.plan)), any = w.moves.findIndex(x => !(x.plan && x.sets.length >= x.plan)); w.open = n >= 0 ? n : any >= 0 ? any : Number(i); }
  tl.rest = Date.now() + REST; tl.restOf = REST; tl.go = 0; tl.rsec = 0; sfx.count(); buzz('tick');
  const p = fx.at(t); fx.burst(p[0], p[1], 10);
  render();
};
acts.liUndo = (t, i) => { const m = tl.lift && tl.lift.moves[i]; if (m && m.sets.length) { m.sets.pop(); sfx.undo(); buzz('select'); render(); } };
acts.liAdd = () => {
  const f = $('#li-new'), name = f ? f.value.trim().slice(0, 30) : '', w = tl.lift; if (!name || !w) return;
  w.moves.push({ name, plan: 0, reps: 10, kg: isBody(name) ? 0 : 20, sets: [] }); w.open = w.moves.length - 1;
  f.value = ''; if (f.blur) f.blur(); sfx.tap(); render();
};
acts.liRest = (t, by) => {
  if (Number(by)) { const left = Math.max(tl.rest, Date.now()) - Date.now() + Number(by) * 1000; tl.rest = Date.now() + left; tl.restOf = Math.max(tl.restOf || REST, left); } else tl.rest = tl.go = 0;
  sfx.step(); buzz('select'); render();
};
acts.liFinish = () => {
  const w = tl.lift; if (!w) return;
  const sum = liftSum(w);
  if (!sum.sets) { toast('Log a set first. The bin at the top discards the session.', 'bad'); sfx.bad(); return; }
  const min = Math.max(1, Math.round((Date.now() - w.t0) / 60000));
  tl.lift = null; tl.rest = tl.go = 0;
  const ev = E.logLift(S, { name: w.name, min, moves: w.moves.map(m => ({ name: m.name, sets: m.sets })) }, now()); commit();
  sfx.clear(); buzz('success');
  tl.fin = { kind: 'lift', name: w.name, sets: sum.sets, art: LIFT_ART[w.id] || 'strength', line: `${min} min${sum.vol ? ' · ' + fmt(sum.vol) + ' kg moved' : ''}. ${earned(ev)}` };
  render(); afterTool(ev);
};
// Nothing logged yet: it goes without a question. With sets on it, the sheet says what would be lost.
acts.liDrop = () => {
  const w = tl.lift; if (!w) return;
  const drop = () => { tl.lift = null; tl.rest = tl.go = 0; sfx.over(); closePage(); }, n = liftSum(w).sets;
  if (!n) { drop(); return; }
  ask({ title: 'Discard this workout?', lost: `${plural(n, 'logged set')} will not be saved.`, yes: 'Discard', no: 'Keep training', run: drop });
};

// ----- rep counter -----
// An amount toward a goal is an open gauge, never a closed ring: it fills with what is already logged today plus this
// set, and stays full past the goal. The pad counts when a finger lands, any finger, and changes two numbers on the page
// without drawing it again, so two thumbs or a nose on the floor never miss (DES-52, UI-37).
const G_ARC = (() => { const pt = a => [(150 + 140 * Math.sin(a)).toFixed(2), (150 - 140 * Math.cos(a)).toFixed(2)], a = pt(-.75 * Math.PI), b = pt(.75 * Math.PI); return `M${a[0]} ${a[1]}A140 140 0 1 1 ${b[0]} ${b[1]}`; })();
// One mark a rep up to a goal of forty; above that one every five, every tenth longer.
function gauge(goal, v) {
  const step = goal <= 40 ? 1 : 5; let marks = '';
  for (let i = step; i < goal; i += step) { const a = (-.75 + 1.5 * i / goal) * Math.PI, long = step === 5 && i % 10 === 0, r = long ? 124 : 128; marks += `<line data-at="${i}" class="${long ? 'l' : ''}${i <= v ? ' on' : ''}" x1="${(150 + r * Math.sin(a)).toFixed(1)}" y1="${(150 - r * Math.cos(a)).toFixed(1)}" x2="${(150 + 133 * Math.sin(a)).toFixed(1)}" y2="${(150 - 133 * Math.cos(a)).toFixed(1)}"/>`; }
  return `<svg viewBox="0 0 300 300" aria-hidden="true"><path class="gtr" d="${G_ARC}"/><g class="dtk">${marks}</g><path class="darc" d="${G_ARC}" pathLength="1000"/></svg><i class="darm"><i class="dbead"></i></i>`;
}
const ctOf = c => { const t = liveDay(), tk = c.tid && t ? E.task(S, c.tid) : null, s = tk ? E.status(S, t, tk) : null; return { tk, v: s ? s.v : 0, goal: s ? s.goal : 0 }; };
const ctKey = (c, tk) => (tk ? `Add ${c.n} to ${esc(E.H(tk).name)}` : 'Done');
const tens = n => { const k = Math.min(10, Math.floor(n / 10)); return Array.from({ length: 10 }, (_, i) => `<i${i < k ? ' class="on"' : ''}></i>`).join(''); };
// The counter's gauge is a column of bars beside the count: one a rep up to a goal of twenty, above that one every five.
// What was logged earlier today is paper (.had), this set is red (.on), the rest is still dark.
function ctBars(goal, had, all) {
  const step = goal <= 20 ? 1 : 5, n = Math.ceil(goal / step); let h = '';
  for (let i = 1; i <= n; i++) { const at = Math.min(goal, i * step); h += `<i data-at="${at}"${at <= had ? ' class="had"' : at <= all ? ' class="on"' : ''}></i>`; }
  return `<span class="cbars" aria-hidden="true">${h}</span>`;
}
// What a screen reader hears after a rep: the count of this set, and at the goal the caption as it stands ("16 of 16 reps").
const ctSays = (c, o) => { const cap = o.tk && o.v + c.n >= o.goal ? $('#ct .gcap span') : null; return cap ? cap.textContent : String(c.n); };
// Since A-125 the counter is also a tab, Train, which opens on it whenever today has something to count (push-ups, sit-ups,
// squats): one tap from every screen. There it stays after a set is added and moves on to the next exercise not yet done,
// and the exercises already done carry a check. Opened from the wheel on a day with nothing to count, it is a page, as before.
const ctList = () => { const t = liveDay(); return t ? E.tasksOn(S, t).filter(x => E.H(x).tool === 'counter') : []; };
const trainCounts = () => ctList().length > 0;
const ctDone = id => { const t = liveDay(); return !!(t && (E.entry(S, t, id) || {}).done); };
const ctNext = not => (ctList().find(x => x.id !== not && !ctDone(x.id)) || {}).id || '';
const ctNew = tid => ({ tid, n: 0, at: 0, was: 0, wasAt: 0 });
// The counter is on screen with nothing over it: the page on top, or the Train tab (beside a page on the open Duo).
const ctHere = () => onTop('counter') || (ui.tab === 'train' && trainCounts() && (wide.matches || !ui.pages.some(p => !p.out)) && !(ui.sheet && !ui.sheet.out) && !ui.modal);
function ctStage(p, tab) {
  const list = ctList();
  if (tl.count && tl.count.tid && !list.some(x => x.id === tl.count.tid)) tl.count = null;   // a new day took that exercise away
  const c = tl.count || (tl.count = ctNew(p.tid && list.some(x => x.id === p.tid) ? p.tid : ctNext()));
  const o = ctOf(c), tk = o.tk, all = o.v + c.n, undo = c.was && Date.now() - c.wasAt < 4000;
  return `<div class="pbody stage counter${tab ? ' ctab' : ''}" data-key="st-ct">
    ${list.length ? `<div class="pickn">${list.map(x => `<button class="${x.id === c.tid ? 'on' : ''}${ctDone(x.id) ? ' did' : ''}" data-act="ctPick:${x.id}">${ctDone(x.id) ? ic('check') : ''}${esc(E.H(x).name)}</button>`).join('')}<button class="${c.tid ? '' : 'on'}" data-act="ctPick:">Free count</button></div>` : ''}
    <div class="st-inst"><div class="cpan${tk ? '' : ' free'}${tk && all >= o.goal ? ' over' : ''}" id="ct" data-key="ct-${c.tid || 'free'}" data-d="${String(c.n).length}" style="--p:${tk ? clamp(all / o.goal, 0, 1).toFixed(4) : 1}">
      ${scenePic('counter')}<i class="clines" aria-hidden="true"></i>
      <button class="pad" data-act="ctTap" aria-label="Count one rep" aria-describedby="ct-say"><b id="ct-n">${c.n}</b><small>${tk ? 'this set' : 'tap for each rep'}</small></button>
      ${tk ? ctBars(o.goal, o.v, all) : `<span class="cbars tens" id="ct-tens" aria-hidden="true">${tens(c.n)}</span>`}
      ${tk ? `<p class="gcap">${ic('check')}<span><b id="ct-of">${E.num(all)}</b> of ${E.num(o.goal)} ${esc(E.H(tk).unit)}</span></p>` : ''}
      <span class="vh" id="ct-live" aria-live="polite"></span>
    </div></div>
    <p class="st-status" id="ct-say">${S.dismissed.padhint ? '' : 'Put the phone on the floor under your chest and tap it with your nose, or count as you go.'}</p>
    <div class="st-low"><div class="ctrow"><button class="key gh" data-act="ctAdj:-1">${ic('minus')}1</button><button class="key gh" data-act="ctAdj:5">${ic('plus')}5</button><button class="rkey sm" data-act="${undo ? 'ctBack' : 'ctAdj:0'}" data-key="ct-reset" aria-label="${undo ? 'Bring the count back' : 'Reset the count'}"><i>${ic(undo ? 'undo' : 'refresh')}</i>${undo ? 'Undo' : 'Reset'}</button></div>
      <button class="key or big" data-act="ctSave" data-key="ct-save"${c.n ? '' : ' disabled'}>${ic('check')}<span id="ct-key">${ctKey(c, tk)}</span></button></div></div>`;
}
PAGES.counter = p => `${phead('Rep counter')}${ctStage(p)}`;
// The Train tab: the counter under its own head, with the way to the other tools at the top; on the open Duo the counter's
// logbook in the other half.
TABS.train = () => {
  if (!trainCounts()) return TABS.tools();
  return `<div class="train" data-key="train">${panes(`<div class="trn" data-key="trn"><header class="phead trh"><i class="sq"></i><h1 data-l10n-as="tab">Train</h1><button class="key trt" data-act="tab:tools" data-key="trt">${ic('grid')}<span>Tools</span></button></header>${ctStage({}, true)}</div>`,
    `<section class="tlog wideonly" data-key="tlog-counter">${logbook('counter')}</section>`)}</div>`;
};
// Counting from a task's sheet or from the wheel goes to the Train tab when today has something to count. A set that is
// being counted is kept: the counter does not start again under the player's thumb.
function ctTo(tid) {
  const c = tl.count;
  if (!c || !c.n) tl.count = tid ? ctNew(tid) : null;
  ui.pages = []; ui.tab = 'train'; ui.day = 0; sfx.tap(); render(); el.view.scrollTop = 0;
}
acts.ctPick = (t, id) => { if (tl.count) tl.count.tid = id || ''; sfx.tap(); render(); };
// What one rep changes on the page: the count, the gauge and its marks, the caption, the key.
function ctShow(c, was) {
  const o = ctOf(c), all = o.v + c.n, g = $('#ct');
  setText('#ct-n', String(c.n)); setText('#ct-key', ctKey(c, o.tk).replace(/&amp;/g, '&'));
  if (g) g.dataset.d = String(c.n).length;
  const key = $('[data-act="ctSave"]'); if (key) key.disabled = !c.n;
  if (o.tk) {
    setText('#ct-of', E.num(all));
    if (g) { g.style.setProperty('--p', clamp(all / o.goal, 0, 1).toFixed(4)); g.classList.toggle('over', all >= o.goal); for (const l of g.querySelectorAll('.cbars i')) { const at = Number(l.dataset.at); l.className = at <= o.v ? 'had' : at <= all ? 'on' : ''; } }
    const lv = $('#ct-live'); if (lv) lv.textContent = ctSays(c, o);
    if (was < o.goal && all >= o.goal) return true;
  } else { const lv = $('#ct-live'); if (lv) lv.textContent = String(c.n); const n = $('#ct-tens'); if (n && n.querySelectorAll('.on').length !== Math.min(10, Math.floor(c.n / 10))) n.innerHTML = tens(c.n); }
  return false;
}
function ctCount() {
  const c = tl.count, n = performance.now(); if (!c || !ctHere() || n - c.at < 50) return;
  const was = ctOf(c).v + c.n;
  c.at = n; c.n++; c.was = 0;
  const ten = c.n % 10 === 0, goal = ctShow(c, was), pad = $('.pad'), num = $('#ct-n');
  if (goal) { sfx.done(); buzz('success'); } else if (ten) { sfx.done(); buzz('tick'); } else { sfx.count(); buzz('step'); }
  if (!S.dismissed.padhint) { S.dismissed.padhint = 1; save(); setText('#ct-say', ''); }
  if (pad && pad.animate && !calm.matches) {
    if (num) num.animate([{ transform: 'scale(1.14) translateY(5px)' }, { transform: 'none' }], { duration: 190, easing: 'cubic-bezier(.34, 1.56, .64, 1)' });
    if (goal || ten) { const q = fx.at(pad); fx.burst(q[0], q[1], goal ? 34 : 18); }
  }
}
// A finger that lands counts. The click that follows it does not; a click with no finger (a keyboard, a screen reader) does.
(() => {
  let down = 0;
  document.addEventListener('pointerdown', e => { const p = e.target.closest && e.target.closest('.pad'); if (!p) return; down = Date.now(); ctCount(); }, { passive: true });
  acts.ctTap = () => { if (Date.now() - down > 700) ctCount(); };
})();
// The keys under the pad take no tap for a moment after a count: a thumb that slips off the pad must not reset the set.
const ctBusy = c => performance.now() - c.at < 400;
acts.ctAdj = (t, by) => {
  const c = tl.count; if (!c || ctBusy(c)) return;
  if (Number(by)) { c.n = Math.max(0, c.n + Number(by)); c.was = 0; } else { if (!c.n) return; c.was = c.n; c.wasAt = Date.now(); c.n = 0; setTimeout(() => { if (tl.count === c && c.was && ctHere()) { c.was = 0; render(); } }, 4100); }
  sfx.step(); buzz('select'); render();
};
acts.ctBack = () => { const c = tl.count; if (!c || !c.was) return; c.n = c.was; c.was = 0; sfx.undo(); buzz('select'); render(); };
acts.ctSave = () => {
  const c = tl.count; if (!c || !c.n || ctBusy(c)) return;
  const tk = c.tid ? E.task(S, c.tid) : null, stay = !onTop('counter');   // on the Train tab the counter stays open
  tl.count = null;
  if (!tk) { if (stay) { tl.count = ctNew(''); sfx.tap(); render(); } else closePage(); return; }
  const ev = E.logReps(S, tk.id, c.n, now()), done = ev.find(e => e.type === 'done');
  if (stay) tl.count = ctNew(done ? ctNext(tk.id) || tk.id : tk.id);   // a finished exercise hands over to the next one not done
  commit(); if (!stay) closePage();
  if (done) { sfx.done(); toastAfter(`${ic('check')} <b>${esc(E.title(tk, today()))}</b> done. +${done.xp} XP`, 'xp', 3000); } else toastAfter(`${ic('plus')} ${c.n} added to ${esc(E.H(tk).name)}.`, 'good');
  celebrate(ev, { quiet: true });
};

// ----- book summaries -----
// The page says first which book is next; the end of one book is the door to the next (DES-52).
const bkNext = not => D.BOOKS.find(b => !S.tools.books[b.id] && b.id !== not) || null;
const bkHero = (b, over) => `<button class="thero bknext" data-act="page:book:${b.id}" data-key="bk-next">${cover(b.art)}<i class="shade"></i><p class="mono">${over}</p><h2>${b.title}</h2><p class="bkmeta"><span>${b.who}</span><span>${b.ideas.length} ideas · about 5 min</span></p><em class="key cr">${ic('book')}Read</em></button>`;
PAGES.books = () => {
  const read = D.BOOKS.filter(b => S.tools.books[b.id]).length, b = D.BOOKS[WHEELS.books.sel()], done = !!S.tools.books[b.id];
  return `${phead('Book summaries')}<div class="pbody stage set books" data-key="st-bk">
    <div class="st-inst">${tdial({ id: 'bk', n: b.ideas.length, p: done ? 1 : 0, art: b.art, scene: 'book', big: read + '/' + D.BOOKS.length, small: 'Books', cls: 'bkdial' })}</div>
    ${stGo(`<p class="st-status st-nm">${b.title}</p><p class="st-status">${b.who} · ${b.year}</p><p class="st-today"><span>${plural(b.ideas.length, 'idea')}</span></p>`, 'page:book:' + b.id, 'Read', 'book')}
    ${stDial('books', 'Book summaries', true)}</div>`;
};
// "Ink and page" (A-112, his pick K-60): a summary reads as a book, not as boxes. The painting and the title stand at the
// top (on the open Duo they fill the left half with the ideas as contents, the page across the fold as an open book);
// each idea is a short chapter with its numeral, the first opens with a large initial. Japanese, Korean and Chinese
// count in their own digits: Roman numerals read as decoration there.
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const ideaNo = i => (/^(ja|ko|zh)/.test(L10N.on ? L10N.tag : 'en') ? String(i + 1) : ROMAN[i] || String(i + 1));
PAGES.book = p => {
  const b = D.BOOKS.find(x => x.id === p.a); if (!b) return phead('Summary');
  const read = S.tools.books[b.id], next = bkNext(b.id);
  return `${phead(b.title)}
    <aside class="bkfront" data-key="bkf-${b.id}">${cover(b.art)}<i class="shade"></i>
      <div class="bktp"><p class="mono">${b.who} · ${b.year}</p><p class="bkt" aria-hidden="true">${b.title}</p><p class="bkit">About 5 minutes, in plain words</p>
      <ol class="bktoc">${b.ideas.map((x, i) => `<li data-toc="${i + 1}"${i ? '' : ' class="on" aria-current="true"'}><b data-l10n-off aria-hidden="true">${ideaNo(i)}</b><span>${x[0]}</span></li>`).join('')}</ol></div></aside>
    <div class="pbody tool book ink">
    ${b.ideas.map((x, i) => `<section class="idea" data-idea="${i + 1}"><p class="bkrn" data-l10n-off aria-hidden="true">${ideaNo(i)}</p><h3>${x[0]}</h3><p${i ? '' : ' class="drop"'}>${x[1]}</p></section>`).join('')}
    <blockquote class="bktry"><p class="jsc"><span>Try this</span></p><p>${b.act}</p></blockquote>
    ${read ? `<p class="pill">${ic('check')} Read on ${longDate(read)}</p>${next ? `<section>${lab('Next book')}${bkHero(next, next.who)}</section>` : ''}` : `<button class="key or big" data-act="bkDone:${b.id}">${ic('check')}I read it · +10 XP</button>`}
    <p class="fine center">A summary written for this app. The book itself is long out of copyright and free to read.</p></div>`;
};
// As the ideas pass the middle of the screen the contents light the one being read, and once the painting has gone by,
// the page's own title shows in its header. Written when the page scrolls and nowhere else.
document.addEventListener('scroll', e => {
  const pg = e.target; if (!pg || !pg.classList || !pg.classList.contains('p-book')) return;
  const ideas = pg.querySelectorAll('[data-idea]'), mid = pg.getBoundingClientRect().top + pg.clientHeight * .55; let at = 1;
  for (const n of ideas) if (n.getBoundingClientRect().top < mid) at = Number(n.dataset.idea);
  for (const li of pg.querySelectorAll('[data-toc]')) { const on = Number(li.dataset.toc) === at; li.classList.toggle('on', on); if (on) li.setAttribute('aria-current', 'true'); else li.removeAttribute('aria-current'); }
  const f = pg.querySelector('.bkfront'); pg.classList.toggle('past', !!f && pg.scrollTop > f.offsetHeight - 80);
}, { capture: true, passive: true });
acts.bkDone = (t, id) => { const ev = E.finishBook(S, id, now()); commit(); sfx.done(); buzz('success'); const q = fx.at(t); fx.burst(q[0], q[1], 22); celebrate(ev); };

// ----- fuel log -----
// One card says how much protein is left and where the day's calories come from. Under it the player writes what they ate,
// the way they would say it ("2 eggs, 150 g chicken and a banana"): each part is read against the food table on the phone
// (E.readMeal) and its calories and macros change with every letter (A-114). The foods to tap come in three small groups
// with the player's usual ones first; a food the table does not know is set by hand on a sheet (DES-52).
const FOOD_GROUPS = [['Protein', [0, 1, 2, 3, 6, 7, 8, 9, 18]], ['Grains and fruit', [4, 5, 10, 11, 12, 15]], ['The rest', [13, 14, 16, 17, 19]]];
function usualFoods() {
  const n = {}; for (const k in S.tools.fuel) for (const f of S.tools.fuel[k]) n[f.n] = (n[f.n] || 0) + 1;
  return D.FOODS.map((x, i) => [i, n[x[0]] || 0]).filter(x => x[1] > 1).sort((a, b) => b[1] - a[1]).slice(0, 4).map(x => x[0]);
}
const foodChip = i => { const x = D.FOODS[i]; return `<button class="chip" data-act="fuAdd:${i}" data-key="fd-${i}"><span>${x[0]}</span><small>+${x[2]} g</small></button>`; };
const g1 = v => E.num(Math.round(v));
// Protein, carbs and fat as three columns of grams in their colours: the colours are named once, in the totals and on the card.
const macs = x => `<span class="fmac" aria-label="${g1(x.p)} g protein, ${g1(x.c || 0)} g carbs, ${g1(x.f || 0)} g fat"><span class="mp">${g1(x.p)}</span><span class="mc">${g1(x.c || 0)}</span><span class="mf">${g1(x.f || 0)}</span></span>`;
// The parts of the box as the player wrote them, without those that are in now.
const parts = (items, drop) => [...new Set(items.filter(drop).map(x => x.src))].join(', ');
// Where the calories come from: protein and carbs give 4 kcal a gram, fat 9.
const kbar = x => { const p = x.protein * 4, c = x.carbs * 4, f = x.fat * 9, t = p + c + f; return t ? `<i class="fbar" aria-hidden="true" style="--fp:${(p / t).toFixed(3)};--fc:${(c / t).toFixed(3)};--ff:${(f / t).toFixed(3)}"><i class="mp"></i><i class="mc"></i><i class="mf"></i></i>` : '<i class="fbar none" aria-hidden="true"></i>'; };
const meal = () => E.readMeal(ui.meal || '');
function mealHtml() {
  const r = meal(), any = r.items.length, known = r.items.filter(x => !x.unknown).length;
  return `<div class="fwrite${any ? ' on' : ''}" data-key="fwrite">
    <textarea class="field area fmeal" data-in="fuText" rows="2" maxlength="300" placeholder="2 eggs, 150 g chicken, a banana" aria-label="Write what you ate" autocomplete="off" autocorrect="off" spellcheck="false">${esc(ui.meal || '')}</textarea>
    ${any ? `<ul class="fread">${r.items.map((x, i) => x.unknown
      ? `<li class="unk" data-key="fr-${i}-u"><span><b data-l10n-off>${esc(x.label)}</b><small>Not in the food list</small></span><button class="chip sm" data-act="fuOther:${i}">Set it</button></li>`
      : `<li data-key="fr-${i}-${esc(x.food)}"><span><b data-l10n-off>${esc(x.label)}</b><small>${E.num(x.g)} g · ${E.num(x.k)} kcal</small></span>${macs(x)}</li>`).join('')}</ul>
    ${known ? `<div class="ftot"><span class="fk"><b data-roll="${r.kcal}" data-keep>${fmt(r.kcal)}</b><small>kcal</small></span><span class="mp"><b data-roll="${r.protein}" data-keep>${r.protein}</b><small>g protein</small></span><span class="mc"><b data-roll="${r.carbs}" data-keep>${r.carbs}</b><small>g carbs</small></span><span class="mf"><b data-roll="${r.fat}" data-keep>${r.fat}</b><small>g fat</small></span></div>
    <button class="key or big" data-act="fuMeal">${ic('plus')}Add it to today</button>` : ''}`
    : ''}
  </div>`;
}
PAGES.fuel = () => {
  const f = E.fuel(S, now()), t = liveDay(), tk = t ? E.tasksOn(S, t).find(x => x.habit === 'protein') : null, goal = tk ? E.target(tk, t) : 0, usual = usualFoods(), left = Math.max(0, goal - f.protein);
  return `${phead('Fuel log')}<div class="pbody tool fuel">${sceneBack('fuel')}<i class="lspace" aria-hidden="true"></i>
    <div class="fuelcard${goal ? '' : ' plain'}" data-key="fuelcard">
      ${goal ? `<div class="tinst gauge${f.protein >= goal ? ' over' : ''}" style="--p:${clamp(f.protein / goal, 0, 1).toFixed(4)}">${gauge(goal, f.protein)}<div class="dread"><b data-roll="${f.protein}" data-keep>${f.protein}</b></div><p class="gcap">of ${E.num(goal)} g</p></div>`
        : `<div class="ffig"><b data-roll="${f.protein}" data-keep>${f.protein}</b><small>g protein today</small></div>`}
      <div class="fside">${goal ? `<p class="fleft">${left ? `<b>${E.num(left)} g</b> protein to go` : `${ic('check')}<b>Protein goal reached</b>`}</p>` : ''}<div class="ffig sm"><b data-roll="${f.kcal}" data-keep>${fmt(f.kcal)}</b><small>kcal today</small></div>
        <div class="fday"><span class="mc"><b data-roll="${f.carbs}" data-keep>${f.carbs}</b><small>g carbs</small></span><span class="mf"><b data-roll="${f.fat}" data-keep>${f.fat}</b><small>g fat</small></span></div>${kbar(f)}</div>
    </div>
    <section>${lab('Write what you ate')}${mealHtml()}</section>
    ${usual.length ? `<section>${lab('Your usual')}<div class="foods">${usual.map(foodChip).join('')}</div></section>` : ''}
    ${FOOD_GROUPS.map(g => `<section>${lab(g[0])}<div class="foods">${g[1].filter(i => !usual.includes(i)).map(foodChip).join('')}</div></section>`).join('')}
    <button class="rowbtn" data-act="sheet:food">${ic('plus')}<span><b>Something else</b><small>Type its name, calories and macros.</small></span>${ic('right')}</button>
    <section>${lab('Today', f.list.length ? plural(f.list.length, 'item') : '')}
    ${f.list.length ? `<ul class="flist">${f.list.map((x, i) => `<li><span><b${D.FOODS.some(d => d[0] === x.n) ? '' : ' data-l10n-off'}>${esc(x.n)}</b><small>${E.num(x.k)} kcal</small></span>${macs(x)}<button class="setundo" data-act="fuDrop:${i}" aria-label="Remove">${ic('x')}</button></li>`).join('')}</ul>` : empty('bowl', 'Nothing logged today', 'Write it above, or tap a food.')}</section>
    <p class="fine center">The numbers are typical portions, read on your phone: nothing you write is sent anywhere. This is a rough log, not nutrition advice.</p></div>`;
};
// The sheet for a food the table does not know. A name it does know fills in the numbers the player has not typed yet.
SHEETS.food = () => {
  const c = ui.food || (ui.food = { n: '', k: '', p: '', c: '', f: '', own: {} }), fld = (id, label, ph) => `<label>${label}<input class="field" data-in="fu${id.toUpperCase()}" inputmode="decimal" placeholder="${ph}" value="${esc(c[id])}"></label>`;
  return `<div class="sh-body foodsh"><h2 class="sh-h">Something else</h2>
    <label class="fl">What was it?<input class="field" data-in="fuN" placeholder="Soup, 1 bowl" maxlength="40" value="${esc(c.n)}" autocomplete="off"></label>
    <div class="fl two">${fld('k', 'Calories', 'kcal')}${fld('p', 'Protein', 'grams')}</div>
    <div class="fl two">${fld('c', 'Carbs', 'grams')}${fld('f', 'Fat', 'grams')}</div>
    <button class="key or big" data-act="fuCustom">${ic('plus')}Add it to today</button></div>`;
};
function fuelAdd(item, from) {
  const ev = E.logFood(S, item, now()), done = ev.find(e => e.type === 'done'); commit(); if (!done) sfx.count(); buzz('select');
  if (from && from.isConnected) { const q = fx.at(from); fx.burst(q[0], q[1], 8); }
  if (done) { sfx.done(); toastAfter(`${ic('check')} Protein goal reached. +${done.xp} XP`, 'xp', 3000); }   // it waits for a window this may open
  celebrate(ev, { quiet: true });
}
acts.fuAdd = (t, i) => { const x = D.FOODS[i]; if (x) fuelAdd({ n: x[0], k: x[1], p: x[2], c: x[3], f: x[4] }, t); };
ins.fuText = t => { ui.meal = t.value; render(); };
// The meal goes in as one entry a food. A part the table did not know stays in the box, to be reworded or set by hand.
acts.fuMeal = t => {
  const r = meal(), known = r.items.filter(x => !x.unknown); if (!known.length) return;
  ui.meal = parts(r.items, x => x.unknown);
  const box = $('.fmeal'); if (box) box.value = ui.meal;   // a box that still has the cursor is not redrawn
  if (!ui.meal) dropKeys();
  fuelAdd(known.map(x => ({ n: x.label, k: x.k, p: x.p, c: x.c, f: x.f })), t);
};
acts.fuOther = (t, i) => { const x = meal().items[i]; if (!x) return; ui.food = { n: x.label, k: '', p: '', c: '', f: '', own: {}, from: x.src }; dropKeys(); openSheet('food'); };
ins.fuN = t => {
  const c = ui.food; c.n = t.value;
  const r = E.readMeal(c.n), known = r.items.some(x => !x.unknown);
  for (const [k, v] of [['k', r.kcal], ['p', r.protein], ['c', r.carbs], ['f', r.fat]]) if (!c.own[k]) c[k] = known ? String(v) : '';
  render();
};
for (const k of ['k', 'p', 'c', 'f']) ins['fu' + k.toUpperCase()] = t => { ui.food[k] = t.value; ui.food.own[k] = t.value.trim() !== ''; };
acts.fuCustom = () => {
  const c = ui.food; if (!c || !c.n.trim()) { toast('Give it a name first.', 'bad'); return; }
  const n = v => parseFloat(String(v).replace(',', '.')) || 0, item = { n: c.n.trim(), k: n(c.k), p: n(c.p), c: n(c.c), f: n(c.f) };
  // A part of the written meal that was set here leaves the box.
  if (c.from && ui.meal) { ui.meal = parts(E.readMeal(ui.meal).items, x => x.src !== c.from); const box = $('.fmeal'); if (box) box.value = ui.meal; }
  ui.food = null; if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  closeSheet(); fuelAdd(item, null);
};
acts.fuDrop = (t, i) => { E.dropFood(S, Number(i), now()); sfx.undo(); buzz('select'); commit(); };

// ----- the ticker: moves the numbers of whatever is running -----
// It runs four times a second so that an end is seen on time, but it writes to the page only when a second has turned.
function toolsTick() {
  const n = Date.now(), f = tl.focus, k = tl.lock, w = tl.lift;
  if (f && !f.paused) { const left = f.end - n; if (left <= 0) focusDone(f.min, true, whenReal(f.end)); else { const t = mmss(left / 1000); setText('#fo-t', t); setDial('#fo', 1 - Math.ceil(left / 1000) * 1000 / (f.min * 60000)); setText('#lv-focus', t); } }
  if (tl.calm) { if (!tl.calm.paused) setText('#lv-calm', mmss((tl.calm.end - n) / 1000)); calmTick(tl.calm); }
  if (k) {
    const left = k.end - n;
    if (left <= 0) lockEnd('done');
    else { const t = mmss(left / 1000); setText('#lk-t', t); setDial('#lk', 1 - Math.ceil(left / 1000) * 1000 / (k.min * 60000)); setText('#lv-lock', t); if (!k.rest && n - k.seen > 10000 && onTop('lock')) { k.rest = true; render(); } }
  }
  if (w) {
    setText('#li-time', mmss((n - w.t0) / 1000)); setText('#lv-lift', tl.rest > n ? 'rest ' + mmss((tl.rest - n) / 1000) : mmss((n - w.t0) / 1000));
    // The rest: a light tap at three, two and one; at nought the ring is full and says Go for a moment, then the dock leaves.
    if (tl.rest) {
      const left = tl.rest - n, sec = Math.ceil(left / 1000);
      if (left <= 0) { tl.rest = 0; tl.go = n + 900; sfx.count(); setTimeout(() => sfx.count(), 200); buzz('success'); render(); }
      else if (sec !== tl.rsec) { tl.rsec = sec; setText('#li-rest', restText(left)); const r = $('#li-ring'); if (r) r.style.setProperty('--p', clamp(left / (tl.restOf || REST), 0, 1).toFixed(3)); if (sec <= 3 && onTop('lift')) buzz('step'); }
    } else if (tl.go && tl.go <= n) { tl.go = 0; render(); }
  }
}
