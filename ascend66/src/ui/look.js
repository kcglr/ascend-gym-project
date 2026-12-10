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
// The mark of the app is its icon: the eye and the band of light of the home-screen picture (assets/mark.webp, cut from art/src/icon.png by art/icon-variants.py).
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

// The badge of a league (art/badges.md): one frame for each league, drawn by the owner, growing up the ladder around the same dark
// hexagon. The division (III, II, I) is written in that hexagon in the display type, the same in every language; Legend has no
// divisions and holds a star.
// A badge given no division, or asked to stand bare, shows the empty hexagon.
const BADGE = { rookie: art('lg-rookie'), adept: art('lg-adept'), veteran: art('lg-veteran'), elite: art('lg-elite'), master: art('lg-master'), legend: art('lg-legend') };
function crest(t, cls, bare) {
  const src = BADGE[t.name.toLowerCase()] || BADGE.rookie, dv = bare || !t.div ? '' : `<b class="dv" data-l10n-off>${['', 'I', 'II', 'III'][t.div]}</b>`;
  return `<span class="crest ${tierClass(t)} ${cls || ''}" aria-hidden="true"><img src="${src}" alt="" draggable="false">${dv}</span>`;
}

// A tab in two panes. On a phone they are no boxes at all (display: contents), so the blocks of both stand in one column in this
// order; on a wide screen each pane is one half of the screen with its own scroll. Blocks only a wide screen shows are .wideonly.
const panes = (a, b) => `<div class="pane pa" data-key="pa">${a}</div><div class="pane pb" data-key="pb">${b}</div>`;
function toTop() { const how = { top: 0, behavior: calm.matches ? 'auto' : 'smooth' }; el.view.scrollTo(how); for (const p of $$('.tabview .pane')) p.scrollTo(how); }

// The tab bar, which is a rail at the side on a wide screen.
// Since A-125 (10 Dec 2026, the owner's pick K-64 "B Train tab and More"): the rep counter is what is used most, so it has a
// tab of its own, Train, which opens on it; the other tools are one tap away from there. Journal, Insight, the Collection,
// the achievements and Settings are gathered in More. A tab that is reached from another lights the one it belongs to.
const NAV = [['road', 'route', 'Road'], ['train', 'hand', 'Train'], ['home', 'logo', 'Today'], ['league', 'trophy', 'League'], ['more', 'dots', 'More']];
const NAV_OF = { tools: 'train', journal: 'more' };
const navOn = () => NAV_OF[ui.tab] || ui.tab;
// The ground of the tab bar is drawn as one shape: the pill and, over Today, a rise that holds the sun key. The rise is an arc
// of 33 around the key's centre (0, 6), joined to the top edge by two fillets of 14, so the edge flows over it without a corner.
// On Today the key's warmth lies on the bar around it (.w): the bar's outline under the rise, filled with a round glow that
// fades out inside it, so nothing has to cut it. The rise's lit rim (.r) is a second line over the plain one. The light is
// the same on both sides of the key: the rim's gradient (#nvr) mirrors itself.
const NAV_RISE = 'M-42.53 0A14 14 0 0 0-29.86-8.04A33 33 0 0 1 29.86-8.04A14 14 0 0 0 42.53 0';
const NAV_BG = `<svg class="nav-bg" aria-hidden="true"><defs><linearGradient id="nvf" gradientUnits="userSpaceOnUse" x1="0" y1="-27" x2="0" y2="62"><stop offset="0" class="a"/><stop offset="1" class="b"/></linearGradient><linearGradient id="nve" gradientUnits="userSpaceOnUse" x1="0" y1="-27" x2="0" y2="62"><stop offset="0" class="a"/><stop offset=".32" class="b"/><stop offset="1" class="c"/></linearGradient><linearGradient id="nvr" gradientUnits="userSpaceOnUse" x1="-43" y1="0" x2="43" y2="0"><stop offset="0" class="a"/><stop offset=".24" class="b"/><stop offset=".5" class="c"/><stop offset=".76" class="b"/><stop offset="1" class="a"/></linearGradient><linearGradient id="nvm" gradientUnits="userSpaceOnUse" x1="9" y1="4" x2="15" y2="20.500"><stop offset="0" class="a"/><stop offset=".5" class="b"/><stop offset="1" class="c"/></linearGradient><radialGradient id="nvw" gradientUnits="userSpaceOnUse" cx="0" cy="6" r="46"><stop offset=".5" class="a"/><stop offset=".74" class="m"/><stop offset="1" class="b"/></radialGradient></defs><rect class="g" width="100%" height="100%" rx="24"/><svg class="rise" x="50%" overflow="visible"><path class="g f" d="${NAV_RISE}V3H-42.53Z"/><path class="w" d="M-60 0H-42.53${NAV_RISE.slice(NAV_RISE.indexOf('A'))}H60V62H-60Z"/><path class="g e" d="${NAV_RISE}"/><path class="r" d="${NAV_RISE}"/></svg></svg>`;
// The Today key carries today's step on the Road (A-104; the owner's pick of 5 Dec 2026, "A Step number", in place of the
// painted eye he found did not look good), so the key itself says where the player stands. A Hold, which has no road, shows
// its day. Before a program starts the key keeps the mark. The number is a picture; VoiceOver hears it after the tab's word.
function sunKey() {
  if (!S || !S.program) return `<i class="sun" aria-hidden="true">${ic('logo')}</i>`;
  const d = Math.min(today(), S.program.len), w = placeOf(d), n = w.road ? w.step : dayNo(S.program, d);
  return `<i class="sun num${String(n).length > 2 ? ' long' : ''}" aria-hidden="true"><b>${n}</b></i>`;
}
const sunSay = () => { if (!S || !S.program) return ''; const d = Math.min(today(), S.program.len), w = placeOf(d); return `<span class="vh">${w.road ? 'Step ' + w.step : 'Day ' + dayNo(S.program, d)}</span>`; };
// The word under the sun key is marked as the tab's own ("Today [tab]" in the tables): a language whose word for today
// is too long for a tab can name the tab differently there and keep the long word everywhere else.
// What calls for the player on the tab bar: one dot at a time (A-125), the most pressing first: today's place on the Road
// still to choose, then today's journal lines (in More), then a season to join.
const journalDue = () => { const t = today(); return !!(S.program && t <= S.program.len && !(S.days[t] && S.days[t].mood)); };
function navDots() {
  const t = today();
  if (S.program && (w => w && !w.chosen)(E.way(S, Math.min(t, S.program.len)))) return 'road';
  if (journalDue()) return 'more';
  if (!S.season) return 'league';
  return '';
}
function navHtml() {
  const on = navOn(), d = navDots(), dots = { [d]: !!d };
  return `<div class="nav-in${on === 'home' ? ' home' : ''}" data-key="nav-in" role="tablist">${NAV_BG}` + NAV.map(n => `<button class="nv${n[0] === 'home' ? ' mid' : ''}${on === n[0] ? ' on' : ''}" role="tab" aria-selected="${on === n[0]}" data-act="tab:${n[0]}" data-key="nv-${n[0]}">${n[0] === 'home' ? sunKey() : ic(n[1])}<span${n[0] === 'home' || n[0] === 'train' || n[0] === 'more' ? ' data-l10n-as="tab"' : ''}>${n[2]}</span>${n[0] === 'home' ? sunSay() : ''}${dots[n[0]] ? '<i class="dot"></i>' : ''}</button>`).join('') + '</div>';
}
acts.tab = (t, id) => {
  if (id === 'train' && !trainCounts()) id = 'tools';             // a day with nothing to count: Train is the tools
  const open = wide.matches && ui.pages.length;                   // on a wide screen the pages beside the tab belong to it
  if (ui.tab === id) {                                           // a tap on the tab you are on still answers: back to the top, and Today back to today
    if (open) { ui.pages = []; sfx.tap(); render(); return; }
    sfx.tap(); buzz('select'); if (id === 'road') roadFocus(true); else toTop();
    if (id === 'home') { if (ui.day) { ui.day = 0; render(); } const sun = $('#nav .sun'); if (sun && !calm.matches) { sun.classList.remove('swell'); void sun.offsetWidth; sun.classList.add('swell'); } }
    return;
  }
  if (id === 'tools') ui.wsel = null;                            // the Tools wheel opens on what leads: a running tool, else the next one
  ui.tab = id; ui.day = 0; ui.filter = 'todo'; ui.spot = null; ui.hcTurned = false; if (open) ui.pages = []; sfx.tap(); render(); el.view.scrollTop = 0;
  if (id === 'road') roadFocus(false);                           // the Road opens where the player stands
  if (id === 'league') leagueFocus();                           // and the League on the player's row (on the open Duo)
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
// The player's hero is painted into every scene: hero 1 is the first painting, the others carry -h2 to -h12.
const lvArt = (scene, h) => { h = h || (S && S.settings.face) || 1; scene = LV_ART[scene] ? scene : 'roof'; return h > 1 ? art(`lv-${scene}-h${h}`) : LV_ART[scene]; };
const lvScene = n => LV_SCENES[Math.floor(Math.max(1, n) / 5) % LV_SCENES.length];
function levelUp(level, short) {
  const L = E.level(S.xp), P = S.program, kl = E.klass(E.ratings(S, 'now')), big = level.n % 5 === 0, hit = calm.matches ? 0 : short ? LVT.short : LVT.hit;
  // Everything the window shows is read now, so a later level, a restore or the day turning cannot change it under the player.
  showModal('level', { cine: {}, n: level.n, from: clamp(level.from || level.n - 1, 1, level.n - 1), big, grand: level.n % 10 === 0, art: lvScene(level.n), short: !!short, cls: kl.name, left: L.need - L.into,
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

// ---------- the big moments, staged (A-72) ----------
// His pick (4 Dec 2026, K-27): the cinematic. A big window plays as one scene on one clock: letterbox bars close in (render()
// draws them from m.cine), behind a cleared day the painting of the task that cleared it comes up and slowly pushes in, the
// words set in one after another, and one soft hit, a glow with its sound and its tap, lands on the word that matters. Then
// what was earned comes up line by line. A tap before the end brings everything in at once (m.early, acts.early); a window
// that closes drops what it had planned. Under Reduce Motion none of this runs and the plain entrances stay.
const EASE = 'cubic-bezier(.16, 1, .3, 1)', TURN = 'cubic-bezier(.65, 0, .35, 1)';
function stage(m, play) {
  const box = $('.modal .mbox.staged');
  if (!box || calm.matches) return false;
  const cues = [], own = [], here = () => ui.modal === m && !m.out, hit = { done: true, fn: null };
  const cue = (ms, fn) => cues.push(setTimeout(() => { if (here()) fn(); }, ms));
  const mv = (n, kf, sp, delay, o) => { const a = move(n, kf, sp, delay, o); if (a) own.push(a); return a; };
  const end = play({ box, cue, mv, hit });
  m.at = performance.now(); m.hold = m.at + end;
  m.early = () => {
    cues.forEach(clearTimeout); cues.length = 0; m.hold = 0;
    for (const a of own) if (a.playState !== 'finished') a.finish();
    for (const a of el.layer.getAnimations({ subtree: true })) if (a.animationName === 'fade' || a.animationName === 'cinebar') a.finish();   // the dim, the bars and the painting are there
    for (const n of box.querySelectorAll('[data-roll]')) n._t0 = Math.min(n._t0 || 0, performance.now());                                     // and the numbers count now
    if (!hit.done && hit.fn) hit.fn(true);                       // what was still to be heard and felt comes at once, without its glow
  };
  m.leave = () => { cues.forEach(clearTimeout); own.forEach(a => a.cancel()); };
  return true;
}
acts.early = () => { const m = ui.modal; if (m && m.early && m.hold && performance.now() < m.hold) m.early(); };
// The letters of a line, each in its own box, so they can set in one by one (grapheme by grapheme where the browser can tell).
function letters(node) {
  if (!node || node.dataset.split) return [];
  node.dataset.split = '1';
  const out = [];
  for (const t of Array.from(node.childNodes)) {
    if (t.nodeType !== 3 || !t.textContent.trim()) continue;
    const seg = window.Intl && Intl.Segmenter ? Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(t.textContent), x => x.segment) : Array.from(t.textContent);
    const f = document.createDocumentFragment();
    for (const ch of seg) { const i = document.createElement('i'); i.className = 'let'; i.textContent = ch; f.appendChild(i); out.push(i); }
    node.replaceChild(f, t);
  }
  return out;
}
const rise = (mv, n, at, dy, ms) => mv(n, [{ opacity: 0, transform: `translateY(${dy || 10}px)` }, { opacity: 1, transform: 'none' }], { ms: ms || 600, easing: EASE }, at);
const glowAt = (n, k) => { if (!n) return; const [x, y] = fx.at(n); fx.drift(x, y, k || 14); };
// A day cleared: the bars close, the painting comes up behind, the pill and the step set in letter by letter, and CLEARED
// opens out of a wide spacing at 820 ms with its glow, its sound and its heavy tap; a light crosses the word. The numbers come
// up after and count once they are seen, then the key.
const CLEAR_T = { hit: 820, stats: 1350 };
function clearIn(m, xp) {
  return stage(m, ({ box, cue, mv, hit }) => {
    const pill = $('.pill', box), h = $('.stamp', box), em = h && $('em', h), tally = $('.tally', box), stats = tally ? Array.from(tally.children) : [], key = $('.key', box);
    const rest = Array.from(box.children).filter(n => ![pill, h, tally, key].includes(n)), T = CLEAR_T.hit;
    const ls = letters(h);
    if (em && !$('.cl-sweep', em)) { const t = esc(em.textContent); em.insertAdjacentHTML('beforeend', `<span class="cl-bloom" aria-hidden="true">${t}</span><span class="cl-sweep" aria-hidden="true">${t}</span>`); }
    rise(mv, pill, 300, 8, 500);
    ls.forEach((l, i) => mv(l, [{ opacity: 0, transform: 'translateY(10px)', filter: 'blur(4px)' }, { opacity: 1, transform: 'none', filter: 'none' }], { ms: 420, easing: EASE }, 420 + i * 45));
    mv(em, [{ opacity: 0, transform: 'scale(1.12)', letterSpacing: '.12em' }, { opacity: 1, transform: 'none', letterSpacing: '0em' }], { ms: 300, easing: EASE }, T);
    mv(em && $('.cl-bloom', em), [{ opacity: 0 }, { opacity: 1, offset: .25 }, { opacity: .45 }], { ms: 1400, easing: 'ease-out' }, T);
    mv(em && $('.cl-sweep', em), [{ backgroundPosition: '160% 0' }, { backgroundPosition: '-60% 0' }], { ms: 800, easing: 'cubic-bezier(.4, 0, .2, 1)' }, T + 230);
    stats.forEach((n, i) => rise(mv, n, CLEAR_T.stats + i * 90, 14));
    rest.forEach((n, i) => rise(mv, n, 1600 + i * 80));
    rise(mv, key, 1800, 14);
    hit.done = false;
    hit.fn = quiet => { hit.done = true; sfx.clear(); buzz('stamp'); if (!quiet) { glowAt(em); fx.rise(60); } };
    cue(T, () => hit.fn());
    cue(CLEAR_T.stats + 50 + clamp(xp * 14, 420, 1100), () => buzz('success'));
    return 1800;                                                  // the key is there: from now a tap on it closes
  });
}
// The card of the day: the bars close and the card rises face down; it turns slowly, and at the instant it stands edge-on the
// face takes the back's place (so its face is never seen from behind), with a soft glow, the sound and a tap. The rays open
// behind it, then the lines and keys come up.
const CARD_T = { turn: 760, ms: 1200 };
function cardIn(m, rare) {
  return stage(m, ({ box, cue, mv, hit }) => {
    const pill = $('.pill', box), flip = $('.flip', box), face = flip && $('.turn', flip), back = flip && $('.back', flip), burst = flip && $('.burst', flip);
    const go = !!(flip && flip.classList.contains('go')), rest = Array.from(box.children).filter(n => n !== pill && n !== flip);
    rise(mv, pill, 260, 8);
    mv(flip, [{ opacity: 0, transform: 'translateY(70px) scale(.86)' }, { opacity: 1, transform: 'none' }], { ms: 1100, easing: EASE }, 120);
    if (!go) { rest.forEach((n, i) => rise(mv, n, 500 + i * 90)); return 500 + Math.max(0, rest.length - 1) * 90; }
    const T = CARD_T.turn + CARD_T.ms / 2, turn = { ms: CARD_T.ms, easing: TURN };
    mv(back, [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(180deg)' }], turn, CARD_T.turn);
    mv(face, [{ transform: 'rotateY(-180deg)' }, { transform: 'none' }], turn, CARD_T.turn);
    mv(face, [{ opacity: 0 }, { opacity: 1 }], { ms: 1, easing: 'linear' }, T);
    mv(back, [{ opacity: 1 }, { opacity: 0 }], { ms: 1, easing: 'linear' }, T);
    mv(burst, [{ opacity: 0, transform: 'scale(.8)' }, { opacity: .8, transform: 'scale(1)', offset: .35 }, { opacity: .25, transform: 'scale(1.1) rotate(10deg)' }], { ms: 2600, easing: 'ease-out' }, T - 110);
    rest.forEach((n, i) => rise(mv, n, 1900 + i * 90));
    hit.done = false;
    hit.fn = quiet => { hit.done = true; sfx.card(); buzz('reveal'); if (!quiet) { flash(.28, 600); glowAt(flip, 18); } };
    cue(T, () => hit.fn());
    if (rare) cue(T + 300, () => fx.confetti());
    return 1900 + Math.max(0, rest.length - 1) * 90;
  });
}
// A shadow or a boss falls: the bars close, the foe draws a breath, the slash crosses (30-layers.css times it from 0.4 s) and
// the one hit lands as it goes through: a soft glow, the sound, the strike in the hand. Then the name, the line and the loot.
const KILL_T = 540;
function killIn(m, boss, party) {
  return stage(m, ({ box, cue, mv, hit }) => {
    const pill = $('.pill', box), slain = $('.slain', box), rest = Array.from(box.children).filter(n => n !== pill && n !== slain), loot = $('.loot', box), T = KILL_T;
    rise(mv, pill, 120, 8, 500);
    mv(slain, [{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'scale(1.04)', offset: .85 }, { opacity: 1, transform: 'scale(1.04)' }], { ms: T, easing: 'cubic-bezier(.5, 0, .9, .5)' }, 0, { fill: 'backwards' });
    mv(slain, [{ transform: 'scale(1.04)' }, { transform: 'none' }], { ms: 900, easing: EASE }, T, { fill: 'forwards' });
    rest.forEach((n, i) => rise(mv, n, T + 260 + i * 90));
    hit.done = false;
    hit.fn = quiet => { hit.done = true; sfx.hit(); buzz('kill'); if (!quiet) { flash(boss ? .34 : .22, 600); glowAt(slain, boss ? 22 : 14); if (party) fx.confetti(party); } };
    cue(T, () => hit.fn());
    if (loot) cue(T + 260 + rest.indexOf(loot) * 90 + 200, () => buzz('land'));
    return T + 260 + Math.max(0, rest.length - 1) * 90;
  });
}
// The painting behind a cleared day: the task whose tick cleared it, else the last one done today.
function clearArt(ev) {
  const d = ev.find(e => e.type === 'done'), t = today(), tk = d ? E.task(S, d.id) : E.tasksOn(S, t).slice().reverse().find(x => E.status(S, t, x).st === 'done');
  return tk ? taskArt(tk) : 'desk';
}

// A ticked task: a band of light crosses its card and the check glows down to its colour, the cinematic's touch on an
// everyday tap. The band lies over the card on its own layer, so a redraw of the list cannot cut it short.
function sweep(card, chk) {
  if (!card || calm.matches || !document.body.animate) return;
  const r = card.getBoundingClientRect(), b = document.createElement('i');
  b.className = 'tsweep'; b.setAttribute('aria-hidden', 'true'); b.innerHTML = '<i></i>';
  Object.assign(b.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', borderRadius: getComputedStyle(card).borderRadius });
  document.body.appendChild(b);
  b.firstChild.animate([{ transform: 'translateX(-110%)' }, { transform: `translateX(${Math.round(r.width * 2.4)}px)` }], { duration: 520, easing: 'cubic-bezier(.4, 0, .2, 1)', fill: 'both' }).onfinish = () => b.remove();
  if (chk && chk.animate) chk.animate([{ filter: 'brightness(1.6)' }, { filter: 'none' }], { duration: 600, easing: EASE });
}
// The window of a fallen foe: staged when it can be, else its sound and strike as it opens. A boss falls in front of its own
// painting, between the bars. `party` throws the confetti of a win that stands alone (not after a cleared day).
const killWin = (kill, party) => {
  const cf = party ? [tok('--or'), tok('--cream'), tok('--orhi')] : null;
  return { kill, cine: kill.foe.boss && kill.foe.art ? { art: kill.foe.art } : {}, enter: () => { if (killIn(ui.modal, kill.foe.boss, cf)) return; sfx.hit(); buzz('kill'); if (cf) fx.confetti(cf); } };
};

// ---------- what follows from a change: one place decides how loudly each thing is celebrated ----------
// Rewards earned while the player is typing (a journal note) wait until the keyboard is put away, then play together.
let held = [];
function release() { if (!held.length || isField(document.activeElement)) return; const ev = held; held = []; celebrate(ev); }
function celebrate(ev, opt) {
  opt = opt || {};
  if (isField(document.activeElement)) { held = held.concat(ev); return; }
  skillUps(ev);                                                    // a tool's skill that went up (tools.js)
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
  if (ends) { if (slain) showModal('kill', killWin(kill)); if (level) levelUp(level, slain); setTimeout(() => { const k = S.keeps.find(x => x.id === S.program.id); if (k) lookOpen(k.id); }, kill ? 0 : 350); }
  else if (clear) {
    // A boss or a shadow with loot that falls on the clearing tick gets its own window after the day's (DES-71); a plain shadow
    // is a line in the day's window.
    const xp = S.xpLog[E.dayKey(now())] || 0;
    showModal('clear', { xp, streak: E.streak(S, today()), lv: level ? level.from || level.n - 1 : E.level(S.xp).n, kill: slain ? null : kill, mile, mend, cine: { art: clearArt(ev) }, enter: () => {
      const m = ui.modal, here = () => ui.modal === m && !m.out;
      if (clearIn(m, xp)) return;
      setTimeout(() => { if (here()) { sfx.clear(); buzz('stamp'); fx.rise(90); } }, calm.matches ? 0 : 485); setTimeout(() => { if (here()) buzz('success'); }, calm.matches ? 0 : 420 + clamp(xp * 14, 420, 1100));
    } });
    if (slain) showModal('kill', killWin(kill));
    if (level) levelUp(level, true);
  }
  else {
    if (kill) { if (slain) showModal('kill', killWin(kill, true)); else { say(`${ic('sword')} <b>${esc(kill.foe.name)}</b> falls. +${kill.xp} XP`, 'kill', 3000); sfx.hit(); } }
    if (level) levelUp(level, slain);
    if (mend) say(`${ic('undo')} Day ${dayNo(S.program, mend.day)} counts again.`, 'good', 3200);
    else if (mile) say(`${ic('flame')} ${mile.n}-day streak.${mile.xp ? ` +${mile.xp} XP` : ''}`, 'xp', 3200);
    else if (streak && streak.n > 1) say(`${ic('flame')} Streak safe: <b>${streak.n} days</b>`, 'fire', 2600);
  }
  // The places of the road: the pick said back in a line, a card found in its own window, the rest as lines.
  // A pick is said on the map itself (UI-44); a Mist that shows itself with the day's first task is said here.
  const mist = one('mist'), found = one('cache') || one('page'), camp = one('camp'), dare = one('dare');
  if (mist) say(`${ic('mist')} The mist clears. Today is a <b>${D.PLACES[mist.kind].name}</b>.`, 'good', 3600);
  if (found) showModal('found', { e: found, cine: {}, enter: () => { if (cardIn(ui.modal, found.card.r >= 2)) return; const wait = calm.matches ? 0 : 450; setTimeout(() => { sfx.card(); buzz('card'); }, wait); if (found.card.r >= 2) setTimeout(() => fx.confetti(), 700 + wait); } });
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
