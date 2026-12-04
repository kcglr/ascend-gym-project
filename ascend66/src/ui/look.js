// ---------- the pieces every screen is built from ----------
// Where the subject of each picture sits (x%, y%) and how far a task card zooms in on it.
const FOCUS = {
  run: [64, 50, 1.75], strength: [38, 40, 1.3], meditate: [56, 46, 1.55], read: [58, 38, 1.3], water: [52, 46, 1.25], wake: [58, 44, 1.45],
  shower: [44, 36, 1.3], sleep: [42, 52, 1.35], phone: [56, 62, 1.35], desk: [52, 40, 1.3], meal: [60, 62, 1.25], hero: [58, 58, 1],
};
// The task paintings (t-*) share one frame: the subject just right of centre, the right edge quiet under the check. One
// focus serves them all, with a few that sit lower.
const TASK_FOCUS = [62, 40, 1.15];
Object.assign(FOCUS, { 't-pushups': [66, 56, 1.15], 't-x-swim': [62, 52, 1.15], 't-cold': [70, 40, 1.15], 't-situps': [66, 52, 1.15], 't-squats': [62, 48, 1.15], 't-x-rope': [62, 44, 1.15] });
// The boss paintings share a frame too: the boss fills the upper two thirds, the one who faces it stands small at the foot.
const BOSS_FOCUS = [50, 14, 1];
const focusOf = name => FOCUS[name] || (name.startsWith('t-') ? TASK_FOCUS : name.startsWith('boss-') ? BOSS_FOCUS : [50, 50, 1.3]);
// A wide card sizes the picture by its width. A tile that is nearly square sizes it by its height (`tall`), so it is always filled.
const artBg = (name, zoom, tall) => { const f = focusOf(name), z = Math.round(Math.max(tall ? 1 : 0, f[2] * (zoom || 1)) * 100); return `background-image:url(${art(name)});background-position:${f[0]}% ${f[1]}%;background-size:${tall ? 'auto ' + z + '%' : z + '% auto'}`; };
const pic = (name, cls, zoom, tall) => `<i class="pic ${cls || ''}" style="${artBg(name, zoom, tall)}"></i>`;
const cover = (name, cls) => { const f = focusOf(name); return `<i class="pic cover ${cls || ''}" style="background-image:url(${art(name)});background-position:${f[0]}% ${f[1]}%"></i>`; };

const STAT = {}; for (const s of D.STATS) STAT[s.id] = s;

// ---------- the painting a task wears ----------
// A task wears the painting the player picked for it, else its habit's own. The picker shows the paintings of the task's
// main stat first, then the rest, then the eleven older scenes.
const taskArt = tk => tk.pic || E.H(tk).art || 'desk';
const topStat = st => Object.keys(st || { dis: 1 }).sort((a, b) => st[b] - st[a])[0];
const HABIT_ART = Object.keys(D.HABITS).map(id => D.HABITS[id].art), TASK_ART = HABIT_ART.concat(Object.keys(D.EXTRA_ART));
const statArt = s => Object.keys(D.HABITS).filter(id => topStat(D.HABITS[id].stat) === s).map(id => D.HABITS[id].art).concat(Object.keys(D.EXTRA_ART).filter(a => D.EXTRA_ART[a] === s));
const EXTRA_NAME = { 't-x-cook': 'Cooking', 't-x-plants': 'Watering plants', 't-x-sketch': 'Sketching', 't-x-learn': 'Learning on the go', 't-x-cycle': 'Cycling', 't-x-swim': 'Swimming', 't-x-rope': 'Skipping rope', 't-x-music': 'Playing music' };
const artName = a => EXTRA_NAME[a] || (HABIT_ART.includes(a) ? D.HABITS[a.slice(2)].name : 'Classic ' + a);
// A new task of the player's own wears the painting of its stat that the board uses least, the extras before the habits'.
function freshArt(stat) {
  const used = {};
  for (const t of S.program.tasks) if (!t.end) { const a = taskArt(t); used[a] = (used[a] || 0) + 1; }
  return statArt(stat).map((a, i) => [a, (used[a] || 0) * 100 + (D.EXTRA_ART[a] ? 0 : 50) + i]).sort((x, y) => x[1] - y[1])[0][0];
}
const bars = n => `<span class="bars b${n}" aria-hidden="true"><i></i><i></i><i></i></span>`;
const meter = (p, cls) => `<span class="meter ${cls || ''}"><i style="--p:${clamp(p, 0, 1).toFixed(4)}"></i></span>`;
const phead = (title, right) => `<header class="phead"><button class="key sq" data-act="back" aria-label="Back">${ic('back')}</button><h1>${title}</h1>${right || '<i class="sq"></i>'}</header>`;
const lab = (text, right) => `<p class="lab"><span>${text}</span>${right ? `<b>${right}</b>` : ''}</p>`;
const empty = (icon, title, text) => `<div class="empty">${ic(icon)}<b>${title}</b><p>${text}</p></div>`;
// The mark of the app is its icon: the same picture as on the home screen (assets/mark.webp is art/src/icon.png, scaled down).
const logo = cls => `<i class="logo ${cls || ''}" aria-hidden="true"></i>`;

// A face for each of the five moods.
function face(m, cls) {
  const mouth = ['', 'M8 16.800q4-3.600 8 0', 'M8.500 16.200q3.500-1.800 7 0', 'M8.500 15.500h7', 'M8.500 14.500q3.500 2.600 7 0', 'M7.800 13.800q4.200 5 8.400 0'][m] || 'M8.500 15.500h7';
  const eyes = m === 1 ? '<path d="M7.200 9.200l2.800 1.300M16.800 9.200L14 10.500"/>' : m === 5 ? '<path d="M7.400 10.600q1.400-2 2.800 0M13.800 10.600q1.400-2 2.800 0"/>' : '<circle class="f" cx="9" cy="10" r="1.100"/><circle class="f" cx="15" cy="10" r="1.100"/>';
  return `<svg class="ic face m${m} ${cls || ''}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/>${eyes}<path d="${mouth}"/></svg>`;
}
// A shadow: one of five silhouettes, frayed at the edges by a noise filter, with two ember eyes.
const SHAPES = [
  ['M60 12c18 0 28 14 28 32 0 14 6 22 10 34 3 10-4 18-10 14-5-3-8 6-14 6s-8-8-14-8-8 8-14 8-9-9-14-6c-6 4-13-4-10-14 4-12 10-20 10-34 0-18 10-32 28-32z', 50, 42, 70, 42],
  ['M12 80c0-24 16-42 42-42 10 0 16 4 24 4 16 0 30 10 30 28 0 12-8 22-18 22-6 0-8-6-14-6s-10 8-18 8-10-6-18-6c-12 0-28 6-28-8z', 44, 60, 62, 58],
  ['M60 32c6-14 24-22 40-16 8 14 2 32-12 40 10 4 16 16 12 28-12 4-26-2-32-14-2 10-6 18-8 18s-6-8-8-18c-6 12-20 18-32 14-4-12 2-24 12-28-14-8-20-26-12-40 16-6 34 2 40 16z', 54, 54, 66, 54],
  ['M32 30c0-8 8-14 28-14s28 6 28 14v10c10 2 18 12 18 26 0 10-4 18-10 18 0 12-8 22-18 22H42c-10 0-18-10-18-22-6 0-10-8-10-18 0-14 8-24 18-26z', 48, 42, 72, 42],
  ['M38 20c4 8 8 14 14 16 4-2 12-2 16 0 6-2 10-8 14-16 6 10 6 24 0 32 8 8 12 20 8 34-6 12-18 18-30 18s-24-6-30-18c-4-14 0-26 8-34-6-8-6-22 0-32z', 50, 58, 70, 58],
];
function foeSvg(shape, cls) {
  const s = SHAPES[shape % SHAPES.length];
  return `<svg class="foe ${cls || ''}" viewBox="0 0 120 120" aria-hidden="true"><g filter="url(#smoke)"><path d="${s[0]}" fill="#070605"/><path d="${s[0]}" fill="none" stroke="#2a1608" stroke-width="2"/></g><ellipse cx="${s[1]}" cy="${s[2]}" rx="7" ry="4" fill="url(#eyeglow)"/><ellipse cx="${s[3]}" cy="${s[4]}" rx="7" ry="4" fill="url(#eyeglow)"/></svg>`;
}
// What a foe looks like wherever it is shown: a boss wears its own painting, a shadow is drawn.
// Small places take the small copy of the painting (<art>-s), so a list of ten bosses does not open ten large pictures.
const foeArt = (f, cls) => (f.art ? `<i class="foe-pic ${cls || ''}" style="background-image:url(${art(f.art + (cls === 'big' ? '' : '-s'))})"></i>` : foeSvg(f.shape, cls));
const DEFS = '<svg class="defs" width="0" height="0" aria-hidden="true"><defs><filter id="smoke" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="13"/></filter><linearGradient id="sheen" x1="0" y1="0" x2=".55" y2="1"><stop offset=".08" style="stop-color:var(--sh1)"/><stop offset=".5" style="stop-color:var(--sh2)"/><stop offset=".94" style="stop-color:var(--sh3)"/></linearGradient><linearGradient id="dsheen" gradientUnits="userSpaceOnUse" x1="30" y1="20" x2="270" y2="280"><stop offset=".08" style="stop-color:var(--sh1)"/><stop offset=".5" style="stop-color:var(--sh2)"/><stop offset=".94" style="stop-color:var(--sh3)"/></linearGradient><linearGradient id="dmoon" gradientUnits="userSpaceOnUse" x1="30" y1="20" x2="270" y2="280"><stop offset="0" style="stop-color:var(--moon1)"/><stop offset="1" style="stop-color:var(--moon2)"/></linearGradient><radialGradient id="core" cx=".5" cy=".64" r=".56"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><radialGradient id="eyeglow"><stop offset="0" stop-color="#fff3d0"/><stop offset=".35" stop-color="#ff9a3a"/><stop offset="1" stop-color="#ff5a00" stop-opacity="0"/></radialGradient></defs></svg>';

// A square with an initial, coloured from the name. The frame comes from the league.
function avatar(name, cls, frame) {
  const h = Math.abs(E.hash(String(name))) % 360;
  return `<span class="ava ${cls || ''}${frame ? ' fr-' + frame : ''}" style="--h:${h}">${esc(L10N.up(String(name || '?').trim().charAt(0)) || '?')}</span>`;
}
const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dateText = key => { const d = E.noon(key); return WD[d.getDay()] + ' ' + d.getDate() + ' ' + MON[d.getMonth()]; };
const longDate = key => { const d = E.noon(key); return d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear(); };
function leftText(ms) {
  const m = Math.max(0, Math.floor(ms / 60000)), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60);
  return d ? d + 'd ' + h + 'h' : h ? h + 'h ' + (m % 60) + 'm' : (m % 60) + 'm';
}
const mmss = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const tierClass = t => 'lg-' + t.name.toLowerCase();

// The crest of a league: its ink painting (art/badges.md), with one pip per division left to climb under it.
const BADGE = { bronze: art('lg-bronze'), silver: art('lg-silver'), gold: art('lg-gold'), platinum: art('lg-platinum'), diamond: art('lg-diamond'), ascendant: art('lg-ascendant') };
function crest(t, cls, bare) {
  const pips = bare || !t.div ? '' : `<i class="pips">${[1, 2, 3].map(i => `<i class="${i > 3 - t.div ? 'on' : ''}"></i>`).join('')}</i>`;
  return `<span class="crest ${tierClass(t)} ${cls || ''}" aria-hidden="true"><img src="${BADGE[t.name.toLowerCase()] || BADGE.bronze}" alt="" draggable="false">${pips}</span>`;
}

// A tab in two panes. On a phone they are no boxes at all (display: contents), so the blocks of both stand in one column in this
// order; on a wide screen each pane is one half of the screen with its own scroll. Blocks only a wide screen shows are .wideonly.
const panes = (a, b) => `<div class="pane pa" data-key="pa">${a}</div><div class="pane pb" data-key="pb">${b}</div>`;
function toTop() { const how = { top: 0, behavior: calm.matches ? 'auto' : 'smooth' }; el.view.scrollTo(how); for (const p of $$('.tabview .pane')) p.scrollTo(how); }

// The tab bar, which is a rail at the side on a wide screen.
const NAV = [['road', 'route', 'Road'], ['journal', 'feather', 'Journal'], ['home', 'logo', 'Today'], ['league', 'trophy', 'League'], ['tools', 'grid', 'Tools']];
// The ground of the tab bar is drawn as one shape: the pill and, over Today, a rise that holds the sun key. The rise is an arc
// of 33 around the key's centre (0, 6), joined to the top edge by two fillets of 14, so the edge flows over it without a corner.
// On Today the key's warmth lies on the bar around it (.w): the bar's outline under the rise, filled with a round glow that
// fades out inside it, so nothing has to cut it. The rise's lit rim (.r) is a second line over the plain one. The light is
// the same on both sides of the key: the rim's gradient (#nvr) mirrors itself.
const NAV_RISE = 'M-42.53 0A14 14 0 0 0-29.86-8.04A33 33 0 0 1 29.86-8.04A14 14 0 0 0 42.53 0';
const NAV_BG = `<svg class="nav-bg" aria-hidden="true"><defs><linearGradient id="nvf" gradientUnits="userSpaceOnUse" x1="0" y1="-27" x2="0" y2="62"><stop offset="0" class="a"/><stop offset="1" class="b"/></linearGradient><linearGradient id="nve" gradientUnits="userSpaceOnUse" x1="0" y1="-27" x2="0" y2="62"><stop offset="0" class="a"/><stop offset=".32" class="b"/><stop offset="1" class="c"/></linearGradient><linearGradient id="nvr" gradientUnits="userSpaceOnUse" x1="-43" y1="0" x2="43" y2="0"><stop offset="0" class="a"/><stop offset=".24" class="b"/><stop offset=".5" class="c"/><stop offset=".76" class="b"/><stop offset="1" class="a"/></linearGradient><linearGradient id="nvm" gradientUnits="userSpaceOnUse" x1="9" y1="4" x2="15" y2="20.500"><stop offset="0" class="a"/><stop offset=".5" class="b"/><stop offset="1" class="c"/></linearGradient><radialGradient id="nvw" gradientUnits="userSpaceOnUse" cx="0" cy="6" r="46"><stop offset=".5" class="a"/><stop offset=".74" class="m"/><stop offset="1" class="b"/></radialGradient></defs><rect class="g" width="100%" height="100%" rx="24"/><svg class="rise" x="50%" overflow="visible"><path class="g f" d="${NAV_RISE}V3H-42.53Z"/><path class="w" d="M-60 0H-42.53${NAV_RISE.slice(NAV_RISE.indexOf('A'))}H60V62H-60Z"/><path class="g e" d="${NAV_RISE}"/><path class="r" d="${NAV_RISE}"/></svg></svg>`;
// The sun key: the two chevrons of the mark, drawn, so they stay sharp at any size.
const SUN = `<i class="sun" aria-hidden="true"><svg viewBox="0 0 24 24">${ICONS.logo}</svg></i>`;
// The word under the sun key is marked as the tab's own ("Today [tab]" in the tables): a language whose word for today
// is too long for a tab can name the tab differently there and keep the long word everywhere else.
function navHtml() {
  const t = today(), dots = { journal: S.program && t <= S.program.len && !(S.days[t] && S.days[t].mood), league: !S.season, road: !!(S.program && (w => w && !w.chosen)(E.way(S, Math.min(t, S.program.len)))) };
  return `<div class="nav-in${ui.tab === 'home' ? ' home' : ''}" data-key="nav-in" role="tablist">${NAV_BG}` + NAV.map(n => `<button class="nv${n[0] === 'home' ? ' mid' : ''}${ui.tab === n[0] ? ' on' : ''}" role="tab" aria-selected="${ui.tab === n[0]}" data-act="tab:${n[0]}" data-key="nv-${n[0]}">${n[0] === 'home' ? SUN : ic(n[1])}<span${n[0] === 'home' ? ' data-l10n-as="tab"' : ''}>${n[2]}</span>${dots[n[0]] ? '<i class="dot"></i>' : ''}</button>`).join('') + '</div>';
}
acts.tab = (t, id) => {
  const open = wide.matches && ui.pages.length;                   // on a wide screen the pages beside the tab belong to it
  if (ui.tab === id) {                                           // a tap on the tab you are on still answers: back to the top, and Today back to today
    if (open) { ui.pages = []; sfx.tap(); render(); return; }
    sfx.tap(); buzz('select'); if (id === 'road') roadFocus(true); else toTop();
    if (id === 'home') { if (ui.day) { ui.day = 0; render(); } const sun = $('#nav .sun'); if (sun && !calm.matches) { sun.classList.remove('swell'); void sun.offsetWidth; sun.classList.add('swell'); } }
    return;
  }
  ui.tab = id; ui.day = 0; ui.filter = 'todo'; ui.spot = null; if (open) ui.pages = []; sfx.tap(); render(); el.view.scrollTop = 0;
  if (id === 'road') roadFocus(false);                           // the Road opens where the player stands
};

// ---------- level up ----------
// The moment in time, in ms from the window opening. The ring of the old level fills until `hit`; there the plate lands with
// the new number on it, and the light, the sound and the heavy tap arrive together: one accent, on the new number. After a
// cleared board or a fallen boss the build-up is left out (`short`), because that window was the build-up. The styles read the
// same time (--lh on .lustage), so what is seen, heard and felt cannot drift apart. `arm` is how long after the landing the
// key starts to close the window: before that, any tap only brings the rest in at once.
const LVT = { hit: 560, short: 120, arm: 420 };
// The paintings of the level-up card: the app's own hero, in colour. Ten scenes in the order of his road, a new one every
// five levels (levels 1 to 4 the first, 5 to 9 the second), and after the tenth the road begins again.
// (The build reads the names of the pictures from this list, so each one is written out.)
const LV_ART = { roof: art('lv-roof'), stairs: art('lv-stairs'), hill: art('lv-hill'), bag: art('lv-bag'), rain: art('lv-rain'), track: art('lv-track'), bar: art('lv-bar'), bridge: art('lv-bridge'), path: art('lv-path'), edge: art('lv-edge') };
const LV_SCENES = Object.keys(LV_ART);
const lvScene = n => LV_SCENES[Math.floor(Math.max(1, n) / 5) % LV_SCENES.length];
function levelUp(level, short) {
  const L = E.level(S.xp), P = S.program, kl = E.klass(E.ratings(S, 'now')), big = level.n % 5 === 0, hit = calm.matches ? 0 : short ? LVT.short : LVT.hit;
  // Everything the window shows is read now, so a later level, a restore or the day turning cannot change it under the player.
  showModal('level', { n: level.n, from: clamp(level.from || level.n - 1, 1, level.n - 1), big, grand: level.n % 10 === 0, art: lvScene(level.n), short: !!short, cls: kl.name, left: L.need - L.into,
    when: P ? `Reached on Day ${dayNo(P, Math.min(today(), P.len))}` : `Reached on ${longDate(E.dayKey(now()))}`,
    enter: () => {
      const m = ui.modal, here = () => ui.modal === m && !m.out && !m.skip, cues = [];
      const cue = (ms, fn) => cues.push(setTimeout(() => { if (here()) fn(); }, ms));
      const well = () => { const w = $('.lu-well'); return w ? fx.at(w) : [window.innerWidth / 2, window.innerHeight * .42]; };
      const land = () => { buzz('level'); fx.rise(big ? 110 : 70); const [x, y] = well(); fx.burst(x, y, big ? 54 : 34, null, 1.5); if (big) fx.confetti([tok('--sh1'), tok('--sh2'), tok('--sh3'), tok('--cream')]); };
      m.at = performance.now(); m.hold = m.at + hit + (calm.matches ? 300 : LVT.arm);
      let hush = sfx.level(big, hit / 1000);
      if (!hit) land();
      else {
        if (!short) { for (const at of [.07, .32, .57, .77]) cue(hit * at, () => { const [x, y] = well(); fx.gather(x, y, 12); }); for (const [at, k] of [[.29, 'step'], [.54, 'step'], [.75, 'tick']]) cue(hit * at, () => buzz(k)); }
        cue(hit, land);
      }
      if (big) cue(hit + 520, () => buzz('success'));
      // A tap before the landing: the plate is simply there, with the hit and its light, and what was still to come is dropped.
      m.early = () => { if (m.skip) return; const before = performance.now() - m.at < hit; cues.forEach(clearTimeout); m.skip = true; m.hold = performance.now() + 150; if (before) { hush(); hush = sfx.level(big, 0); buzz('tick'); } render(); };
      m.leave = () => { cues.forEach(clearTimeout); if (performance.now() - m.at < hit) hush(); };
    } });
}

// ---------- what follows from a change: one place decides how loudly each thing is celebrated ----------
// Rewards earned while the player is typing (a journal note) wait until the keyboard is put away, then play together.
let held = [];
function release() { if (!held.length || isField(document.activeElement)) return; const ev = held; held = []; celebrate(ev); }
function celebrate(ev, opt) {
  opt = opt || {};
  if (isField(document.activeElement)) { held = held.concat(ev); return; }
  const get = t => ev.filter(e => e.type === t), one = t => get(t)[0];
  const clear = one('clear'), kill = one('kill'), level = one('level'), streak = one('streak'), mile = one('milestone'), mend = one('mended'), grad = one('graduate'), ach = get('ach');
  const slain = kill && (kill.foe.boss || kill.gear), ends = grad && S.program.grad;
  // Nothing lies over a window: when this change opens one, its small notes wait until the last window is closed.
  const say = clear || level || slain || ends || ach.length ? toastAfter : toast;
  for (const e of get('fed')) { const t = E.task(S, e.id); if (t) say(`${ic('check')} Counted toward <b>${esc(E.title(t, today()))}</b>`, 'good'); }
  const bonus = get('bonus').reduce((n, e) => n + e.xp, 0);
  if (one('noteTick')) { sfx.done(); say(`${ic('feather')} Journal task ticked.${bonus ? ` +${bonus} XP` : ''}`, 'good'); }
  else if (bonus && !opt.quiet) say(`${ic('spark')} +${bonus} XP`, 'xp', 1600);
  for (const e of get('penalty')) say(`${ic('ban')} Hard Mode: -${e.xp} XP for skipping`, 'bad');
  // The order of the windows: what was done (the board, the boss), then the level it earned, then achievements. A level that
  // comes with a cleared board or a boss gets its plate after that window, without the build-up.
  // Keeping the last day of an arc graduates it: the look back opens in place of the day's own window.
  if (ends) { if (slain) showModal('kill', { kill, enter: () => { sfx.hit(); buzz('kill'); } }); if (level) levelUp(level, slain); setTimeout(() => { const k = S.keeps.find(x => x.id === S.program.id); if (k) lookOpen(k.id); }, kill ? 0 : 350); }
  else if (clear) {
    const xp = S.xpLog[E.dayKey(now())] || 0;
    showModal('clear', { xp, streak: E.streak(S, today()), lv: level ? level.from || level.n - 1 : E.level(S.xp).n, kill, mile, mend, enter: () => {
      const m = ui.modal, here = () => ui.modal === m && !m.out;
      setTimeout(() => { if (here()) { sfx.clear(); buzz('stamp'); fx.rise(90); } }, calm.matches ? 0 : 485); setTimeout(() => { if (here()) buzz('success'); }, calm.matches ? 0 : 420 + clamp(xp * 14, 420, 1100));
    } });
    if (level) levelUp(level, true);
  }
  else {
    if (kill) { if (slain) showModal('kill', { kill, enter: () => { sfx.hit(); buzz('kill'); fx.confetti([tok('--or'), tok('--cream'), tok('--orhi')]); } }); else { say(`${ic('sword')} <b>${esc(kill.foe.name)}</b> falls. +${kill.xp} XP`, 'kill', 3000); sfx.hit(); } }
    if (level) levelUp(level, slain);
    if (mend) say(`${ic('undo')} Day ${dayNo(S.program, mend.day)} counts again.`, 'good', 3200);
    else if (mile) say(`${ic('flame')} ${mile.n}-day streak.${mile.xp ? ` +${mile.xp} XP` : ''}`, 'xp', 3200);
    else if (streak && streak.n > 1) say(`${ic('flame')} Streak safe: <b>${streak.n} days</b>`, 'fire', 2600);
  }
  // The places of the road: the pick said back in a line, a card found in its own window, the rest as lines.
  // A pick is said on the map itself (UI-44); a Mist that shows itself with the day's first task is said here.
  const mist = one('mist'), found = one('cache') || one('page'), camp = one('camp'), dare = one('dare');
  if (mist) say(`${ic('mist')} The mist clears. Today is a <b>${D.PLACES[mist.kind].name}</b>.`, 'good', 3600);
  if (found) showModal('found', { e: found, enter: () => { const wait = calm.matches ? 0 : 450; setTimeout(() => { sfx.card(); buzz('card'); }, wait); if (found.card.r >= 2) setTimeout(() => fx.confetti(), 700 + wait); } });
  if (camp) { sfx.done(); say(`${ic('bed')} Camp made. Your pack holds <b>${plural(camp.pack, 'rest day')}</b>.`, 'good', 3200); }
  if (dare) { sfx.done(); buzz('success'); say(`${ic('fork')} Dare met. +${dare.xp} XP${dare.edge ? ', and the boss asks 5 points less' : ''}.`, 'xp', 3200); }
  if (one('declined')) say(`${ic('fork')} Not today. Keep the day, and the step is still yours.`, '', 2600);
  // A chapter of the road ended: the next begins tomorrow, a rung up.
  const ch = one('chapter');
  if (ch && !grad) say(`${ic('trend')} Chapter ${ch.n - 1} is walked. Your goals step up tomorrow.`, 'good', 4200);
  ach.slice(0, 2).forEach((e, i) => showModal('ach', { a: D.ACH.find(a => a.id === e.id), i, of: Math.min(2, ach.length), enter: () => { sfx.ach(); buzz('ach'); } }));
  if (ach.length > 2) say(`${ic('trophy')} ${ach.length - 2} more achievement${ach.length > 3 ? 's' : ''} unlocked`, 'xp', 3200);
  toastsOut();
}
