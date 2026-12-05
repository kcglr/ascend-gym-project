// ---------- the road: its own tab, where the chapter climbs to its boss ----------
// A program is a road of ten chapters. A chapter is six places and then its boss's (without Character Mode: seven steps).
// The Road tab draws the chapter the player is in as a map that climbs from its foot to the boss, whose painting fills the
// top. With Character Mode the six places stand on the chapter's map (E.chart): four lanes, each place leading to one or
// two places of the row above. Before every step the places the one you stand on leads to glow, and one tap picks one: a
// Shadow, a Long Shadow, a Cache, a Camp, a Crossroads, a Page or a Mist (D.PLACES), each in its own colour (.k-<kind> in
// 45-road.css). Today keeps a strip of the chapter that opens the tab, and the chapter's page (the boss, the goals that
// rise, the ten chapters) opens from the boss.

const PLACE = k => D.PLACES[k] || D.PLACES.shadow;
// A place is shown by its icon (assets/pl-<kind>.webp, set by the kind's class in 45-road.css; A-98).
const plIco = (k, cls) => `<i class="plc k-${k}${cls ? ' ' + cls : ''}" aria-hidden="true"></i>`;
// The Key and the road page list the two fights first, then the quiet places, then the Mist (DES-85).
const KEY_ORDER = () => ['shadow', 'long'].concat(E.KINDS.filter(k => k !== 'shadow' && k !== 'long'), 'mist');
// The kind of place at place `k` of the chapter `w` stands in: the one picked, else the first the place before leads to.
const kindOf = (w, k) => (S.program.way || [])[w.c * w.places + k] || (E.nodesAt(S, w.c, k)[0] || { is: 'shadow' }).is;
// The seven places of the chapter as `w` (E.place) stands in it: 'done' behind the player, 'now' under them, 'next'
// ahead. `fell`: the chapter ended today, so all seven are behind.
const roadSpots = (w, fell) => Array.from({ length: w.places }, (_, i) => (fell || i + 1 < w.at ? 'done' : i + 1 === w.at ? 'now' : 'next'));
// What the chapter leads to, in words: its boss, or without Character Mode the end of the chapter.
function roadHead(w, fell) {
  const char = !!S.program.char, name = esc(w.boss.name);
  if (fell) return char ? `${name} has fallen` : `Chapter ${w.chapter} is walked`;
  if (w.atBoss) return char ? (w.tries ? `Try ${w.tries + 1} against ${name}` : `${name} stands here`) : `The last step of chapter ${w.chapter}`;
  return char ? `${plural(w.left, 'step')} to ${name}` : `${plural(w.left + 1, 'step')} to the end of chapter ${w.chapter}`;
}
// The boss of the chapter on its own painting: the small cut on the strip, the whole painting on the map. A boss's painting
// keeps its own colours (`own`), as everywhere else it is shown: the theme's tint would turn its ink and embers pastel.
const bossDisc = (cls, b, small) => `<i class="${cls}"><i class="pic cover${b.art ? ' own' : ''}" style="background-image:url(${art(b.art ? b.art + (small ? '-s' : '') : 'boss')});background-position:50% 16%"></i></i>`;
// The dare of a Crossroads in words: the habit as it reads a rung higher.
function dareText(d, t) {
  const x = d && d.id ? E.task(S, d.id) : null;
  return x ? E.title(Object.assign({}, x, { ease: null, up: (x.up || []).concat([t]) }), t) : 'The whole board';
}

// On Today, above the day's foe and card: the chapter as seven places, which opens the Road tab. While a pick waits
// there, the strip says so.
function roadStrip(t) {
  const P = S.program, w = E.place(S, t);
  if (!w.road || w.over) return '';
  const fell = w.end === t, char = !!P.char, st = roadSpots(w, fell), pick = char ? E.way(S, t) : null, soon = pick && pick.when === 'next' && pick.c === w.c ? pick : null;
  const spots = st.map((s, i) => {
    if (i === w.places - 1) return char ? bossDisc('sn boss ' + s, w.boss, true) : `<i class="sn end ${s}">${ic(s === 'done' ? 'check' : 'flag')}</i>`;
    if (!char) return `<i class="sn ${s}">${s === 'done' ? ic('check') : ''}</i>`;
    const k = s === 'now' ? (pick && pick.when === 'today' ? pick.chosen : E.hidden(S, t) ? 'mist' : kindOf(w, i)) : soon && soon.at - 1 === i && soon.chosen ? soon.chosen : null;
    return `<i class="sn ${s}${k ? ' kc k-' + k + (QUIET_SHAPE.includes(k) ? ' sq' : '') : ''}">${s === 'done' ? ic('check') : ''}</i>`;               // a place: its token (45-road.css)
  }).join('');
  const lit = fell ? 1 : (w.at - 1) / (w.places - 1), ask = pick && !pick.chosen;
  const top = `<span class="rd-top"><span><small>The road</small><b>${roadHead(w, fell)}</b></span><em${ask ? ' class="ask"' : ''}>${ask ? (pick.when === 'today' ? 'Pick today’s place' : 'Pick tomorrow’s') : 'Map'}${ic('right')}</em></span><span class="rline" style="--lit:${lit.toFixed(3)}">${spots}</span>`;
  return `<button class="tile rd${w.atBoss && !fell ? ' atboss' : ''}${ask ? ' asks' : ''}" data-act="road" data-key="tile-road">${top}</button>`;
}

// How a quiet place stands, in a few words: what is left of what it asks, or what it gave.
function stayText(o, t) {
  if (o.no) return 'Not today';
  if (o.got) return o.kind === 'camp' ? 'Rest day packed' : o.kind === 'cross' ? 'Dare met' : 'Found';
  if (o.kind === 'cache') return `${Math.round(o.have * 100)}% of ${Math.round(o.need * 100)}%`;
  if (o.kind === 'camp') return `${o.have} / ${o.need} tasks`;
  if (o.kind === 'page') return `${o.have} / ${o.need} lines`;
  return dareText(o.dare, t);
}
// On Today, in the foe's place, while today's place is a Mist that has not shown what it is.
const mistTile = () => `<button class="tile foe place k-mist" data-act="road" data-key="tile-foe">${plIco('mist', 'mini')}<span><small><i>Today’s </i>place</small><b>${PLACE('mist').name}</b><em class="no">Your first task shows it</em></span></button>`;
// On Today, in the foe's place: a quiet place, what it asks and how far that is.
function placeTile(b, t) {
  const k = b.foe.place, o = E.stay(S, t);
  const state = o.got ? `<em>${ic('check')}${stayText(o, t)}</em>` : o.no ? `<em class="no">${stayText(o, t)}</em>`
    : o.kind === 'cross' ? `<span class="hp dare"><i>${esc(stayText(o, t))}</i></span>` : `<span class="hp">${meter(o.have / o.need)}<i>${stayText(o, t)}</i></span>`;
  return `<button class="tile foe place k-${k}${o.got ? ' won' : ''}" data-act="page:road" data-key="tile-foe">${plIco(k, 'mini')}<span><small><i>Today’s </i>place</small><b>${PLACE(k).name}</b>${state}</span></button>`;
}

// What a boss asks besides its share of the chapter, from the second chapter on (E.term), as a line of its panel.
function termRow(x, won) {
  if (!x) return '';
  const h = x.id ? E.task(S, x.id) : null, ok = won || x.met;
  const say = x.kind === 'board' ? ['Clear the whole board once', 'Any day of this chapter, every task done.']
    : x.kind === 'three' ? [x.need === 1 ? 'Do three quarters of a day’s board' : `Do three quarters of the board on ${x.need} days`, 'Any days of this chapter.']
    : [`${esc(h ? E.title(h, today()) : '')} on ${plural(x.need, 'day')}`, 'The habit you did least in the last chapter.'];
  return `<div class="term own${ok ? ' ok' : ''}">${ic(ok ? 'check' : 'ring')}<div><b>${say[0]}</b><small>${say[1]}</small></div><em>${x.got} / ${x.need}</em></div>`;
}

// Today's place on the road's page: what stands there, what it asks and gives, and for a quiet place how far it is.
function hereNow(w, t, fell, last, kept) {
  const char = !!S.program.char;
  if (fell) return [char ? 'end' : 'flag', char ? `${esc(w.boss.name)} has fallen` : `Chapter ${w.chapter} is walked`, last ? 'The road is walked. Your keepsake is made, and tomorrow you hold or you climb.' : `Chapter ${w.chapter + 1} begins tomorrow, and your goals step up.`];
  if (w.atBoss && char) return ['end', 'The boss’s place', `${esc(w.boss.name)} stands here until it falls. ${kept ? 'Today is kept, so today is a try.' : 'Keep the day, and the day is a try.'}`];
  if (!char) return ['flag', w.atBoss ? 'The last step' : 'A step', kept ? 'Today is kept: the step is yours.' : 'Two tasks keep the day, and a kept day is a step.'];
  const f = E.foe(S, t), k = f.place || 'shadow', step = kept ? 'Today is kept: the step is yours.' : 'Keep the day and you take the step, whatever it gives.';
  if (k === 'long') return [k, 'A Long Shadow', `${esc(f.name)} falls only to the whole board, and leaves a piece of gear for sure. ${step}`];
  if (k === 'shadow') return [k, 'A Shadow', `${esc(f.name)} falls at three quarters of today’s work. ${kept ? 'Today is kept: the step is yours.' : 'Keep the day and you take the step, whether it falls or not.'}`];
  const say = { cache: 'Do half of today’s board, and a card you do not have yet is yours.', camp: 'Keep the day, and a rest day goes into your pack. A rest day covers a day you miss: your streak stands and the road waits.', page: 'Write three lines in your journal today. You get 20 XP and a card drawn twice, the rarer one kept.', cross: 'Do one habit a rung above today’s goal, and the boss of this chapter asks 5 points less. Or let it be: the step is yours either way.' };
  return [k, 'A ' + PLACE(k).name, k === 'cache' || k === 'page' ? `${say[k]} ${step}` : say[k]];
}
// For a quiet place: how far what it asks is, and what can be done about it here.
function hereStay(t) {
  const o = E.stay(S, t);
  if (!o) return '';
  const pct = v => Math.round(v * 100);
  if (o.kind === 'cross') {
    const d = o.dare, x = d.id ? E.task(S, d.id) : null;
    return `<div class="term dare${o.got ? ' ok' : ''}">${ic(o.got ? 'check' : o.no ? 'x' : 'fork')}<div><b>${esc(dareText(d, t))}</b><small>${o.got ? '+25 XP, and the boss asks 5 points less.' : o.no ? 'Not today. The step is still yours if the day is kept.' : x ? `Today’s goal is ${esc(E.title(x, t))}.` : 'Every task of today.'}</small></div></div>
      ${!o.got && !o.no ? `<div class="row">${x ? `<button class="key or" data-act="dare">${ic('check')}I did it</button>` : ''}<button class="key gh" data-act="dareNot">Not today</button></div>` : ''}`;
  }
  const bar = `<span class="bar"><i style="width:${Math.min(100, pct(o.have / o.need))}%"></i></span>`;
  const row = (b, s, em) => `<div class="term${o.got ? ' ok' : ''}">${ic(o.got ? 'check' : 'ring')}<div><b>${b}</b><small>${s}</small></div><em>${em}</em>${o.got ? '' : bar}</div>`;
  if (o.kind === 'cache') return row(o.got ? 'Found' : 'Half of today’s board', 'Everything you do today counts.', `${Math.min(100, pct(o.have))}%`);
  if (o.kind === 'camp') return row(o.got ? 'Rest day packed' : 'Keep the day', o.pack ? `Your pack holds ${plural(o.pack, 'rest day')}, at most ${E.PACK}.` : `Your pack holds at most ${E.PACK}.`, `${o.have} / ${o.need}`);
  return row(o.got ? 'Found' : 'Three lines in your journal', 'A long line counts for as many as it wraps into.', `${o.have} / ${o.need}`) + (o.got ? '' : `<div class="row"><button class="key or" data-act="write">${ic('feather')}Write in the journal</button></div>`);
}

// The chapter in words: today's place, the boss and what it asks, the goals that rise when it falls, the places and the
// ten chapters. The page that opens from the boss, and on a wide screen the right half of the Road tab.
function roadPanels(t) {
  const P = S.program, w = E.place(S, t);
  if (!w.road) return empty('shield', 'You are holding', 'A Hold has no road: the same goals, week after week. A Climb is the next road.');
  const char = !!P.char, fell = w.end === t || w.over, last = w.chapter === w.chapters, g = E.siege(S, t), b = char ? E.battle(S, t) : null, pct = v => Math.round(v * 100);
  const kept = E.keptRaw(S, t) === true, here = hereNow(w, t, fell, last, kept);
  const quiet = char && !fell && !w.atBoss && b && b.quiet;
  // What the next rung asks: the goals that step up when this chapter ends.
  const ups = last ? [] : P.tasks.filter(x => !x.end && x.up && x.from != null && (x.start || 1) <= t).map(x => [x, E.title(x, t), E.title(Object.assign({}, x, { ease: null, up: x.up.concat([t]) }), t)]).filter(x => x[1] !== x[2]);
  const tier = last ? 4 : w.c >= E.CHAPTERS / 2 - 1 ? 3 : 2, list = E.bosses(S, t), walked = P.ch.length - 1 + (P.grad ? 1 : 0);
  const won = !!(b && b.foe.boss && b.won), x = g.term;
  const boss = !char ? '' : `<div class="panel" data-key="rd-boss">${lab('The boss', 'Boss ' + w.chapter + ' of ' + w.chapters)}
      <div class="term${won || g.ratio >= g.mark ? ' ok' : ''}">${ic(won || g.ratio >= g.mark ? 'check' : 'ring')}<div><b>Do ${pct(g.mark)}% of this chapter’s work</b><small>Everything you do in this chapter counts, on any day.</small></div><em>${Math.min(100, pct(g.ratio))}%</em><span class="bar"><i style="width:${Math.min(100, pct(g.ratio / g.mark))}%"></i></span></div>
      ${termRow(x, won)}
      <div class="term${won || (w.atBoss && kept) ? ' ok' : ''}">${ic(won || (w.atBoss && kept) ? 'check' : 'ring')}<div><b>Reach it and keep the day</b><small>It falls on a kept day at its place, not before.</small></div><em>${Math.min(w.at - 1, w.places - 1)} / ${w.places - 1}</em></div>
      ${w.tries && !won ? `<div class="term tired">${ic('hourglass')}<div><b>It has stood ${w.tries === 1 ? '1 try' : w.tries + ' tries'}</b><small>After every try it asks 3 points less, never under ${pct(E.MARK_MIN)}%.${x && x.kind !== 'board' ? ' Every second try, its own demand asks one day less.' : ''}</small></div><em>−${pct(E.BOSS_AT - g.mark)}</em></div>` : ''}
      ${E.EDGE && g.mark < E.BOSS_AT && !w.tries ? `<div class="term tired">${ic('fork')}<div><b>Your dares took ${pct(E.BOSS_AT - g.mark)} points off</b><small>Every dare met at a Crossroads of this chapter takes 5.</small></div><em>−${pct(E.BOSS_AT - g.mark)}</em></div>` : ''}
      <p class="stands">${ic('sun')}<span><b>Not beaten at once? It stays, and so do you.</b> Every kept day is another try, and it asks a little less each time. Nothing resets.</span></p>
      <div class="facts three"><div><b>+100</b><span>XP</span></div><div><b>${D.TIERS[tier]}</b><span>gear</span></div><div><b>${last ? 'Keepsake' : 'Step up'}</b><span>${last ? 'the road is walked' : 'your goals'}</span></div></div></div>`;
  return `
    <div class="panel${quiet ? ' k-' + b.foe.place : ''}" data-key="rd-here">${lab('Today', 'step ' + (fell ? w.places : w.at) + ' of ' + w.places)}<div class="nowrow">${char ? plIco(here[0], 'mini') : `<i class="pl-ico">${ic(here[0])}</i>`}<div><b>${here[1]}</b><p>${here[2]}</p></div></div>
      ${quiet ? hereStay(t) : ''}${char && P.pack && !(quiet && b.foe.place === 'camp') ? `<p class="fine pack">${ic('bed')}Your pack holds ${plural(P.pack, 'rest day')}. One covers the next day you miss.</p>` : ''}</div>
    ${boss}
    ${last ? '' : `<div class="panel" data-key="rd-ups">${lab(char ? 'When it falls' : 'After this chapter', ups.length === 1 ? '1 goal steps up' : ups.length ? ups.length + ' goals step up' : '')}${ups.length ? ups.map(x => `<div class="uprow">${ic(E.H(x[0]).icon || 'spark')}<b>${esc(x[1])}</b>${ic('right')}<b class="to">${esc(x[2])}</b></div>`).join('') : '<p class="fine">Your goals are where they end up. The road goes on.</p>'}
      <p class="fine">Goals rise when a chapter ends, never by the calendar. Miss a day and the road waits.</p></div>`}
    ${char ? `<div class="panel" data-key="rd-kinds">${lab('Places on the road', 'one to pick before every step')}${KEY_ORDER().map(k => `<div class="kindrow">${plIco(k)}<div><b>${PLACE(k).name}</b><small>${PLACE(k).asks}</small></div><em>${PLACE(k).gives}</em></div>`).join('')}</div>` : ''}
    <div class="panel" data-key="rd-all">${lab('Ten chapters', walked + ' of ' + w.chapters + ' walked')}<div class="chs">${list.map(x => `<i class="ch ${!char && x.st === 'lost' ? 'won' : x.st}${x.n === w.chapter && !w.over ? ' cur' : ''}">${x.st === 'won' || (!char && x.st === 'lost') ? ic('check') : x.n}</i>`).join('')}</div></div>
  `;
}
PAGES.road = () => { const t = Math.min(today(), S.program.len), w = E.place(S, t); return `${phead(w.road ? 'Chapter ' + w.chapter : 'The road')}<div class="pbody road">${roadPanels(t)}</div>`; };

// ----- the Road tab: the map -----
// The map is drawn 390 points wide (RM.W) and centred. Rows climb from the chapter's foot to the boss at RM.TOP; a place
// stands on one of four lanes, nudged a little off them by `rmJit` so the map does not look ruled. The boss's painting
// fills the top, under the gate of the next chapter.
const RM = { W: 390, LX: [64, 150, 240, 326], TOP: 470, ROW: 96 };
// On the open Duo the road runs across instead (A-105; the owner's pick of 5 Dec 2026, "A Across"): the whole screen right
// of the rail is the map (RA.W x RA.H), nothing scrolls, and the player and the boss are on it at once. The six rows are
// columns, three in each half (X, clear of the fold at x 339 by more than a place's width), the four lanes are tracks
// (Y), every place keeps its own small sway, the ways run left to right from the chapter's foot (FOOT) and meet at the
// boss (BOSS), whose painting fills the right half and whose gold title stands at its top (PLATE).
const RA = { W: 784, H: 626, FOLD: 339, X: [104, 182, 260, 414, 500, 586], Y: [262, 358, 454, 550], FOOT: { x: 34, y: 405 }, BOSS: { x: 700, y: 406 }, PLATE: { x: 561, y: 58 } };
const across = () => wide.matches;
const rmY = i => RM.TOP + 160 + (E.ROWS - 1 - i) * RM.ROW, rmFoot = () => rmY(0) + RM.ROW, RM_H = () => rmFoot() + 250;
const rmJit = (c, i, l) => ((c * 13 + i * 37 + l * 61) % 17) - 8;
const QUIET_SHAPE = ['cache', 'camp', 'cross', 'page', 'mist'];          // the quiet places are rounded squares, the fights round
// One way between two places, lower to upper, as a soft S; on the road across, left to right.
const rmCurve = (A, B, h) => { if (h) { const x = (A.x + B.x) / 2; return `M${A.x} ${A.y}C${x} ${A.y} ${x} ${B.y} ${B.x} ${B.y}`; } const m = (A.y - B.y) * .5; return `M${A.x} ${A.y}C${A.x} ${A.y - m} ${B.x} ${B.y + m} ${B.x} ${B.y}`; };

// With Character Mode the ways end at the foot of the boss's gold title, not behind its words (the owner, 4 Dec 2026, on
// the gold title: "push the text a little upwards it overlaps with the path"); the plain road's plate still covers its end.
// Where the player stands on the chapter's map on day `t`, and what every place and way on it is to them. `stand` is the row
// of the place they stand on (-1: the foot); while today's place is still to pick they stand where yesterday left them.
function roadModel(t) {
  const P = S.program, w = E.place(S, t), char = !!P.char, fell = w.end === t || !!w.over, c = w.c, R = E.ROWS;
  const pick = char && !w.over ? E.way(S, t) : null, open = pick && pick.c === c ? pick : null, today = !!(open && open.when === 'today');
  const row = fell || w.atBoss ? R : w.at - 1, stand = today ? row - 1 : Math.min(row, R - 1);
  const rows = char ? E.chart(S, c).rows : Array.from({ length: R }, (_, i) => [{ lane: 1.5, kind: 'step', is: 'step', to: i < R - 1 ? [1.5] : [] }]);
  const lanes = char && stand >= 0 ? E.route(S, c, stand) : Array(Math.max(0, stand + 1)).fill(1.5);
  const atBoss = w.atBoss || fell, onRow = (i, l) => lanes[i] === l, h = across();
  const from = stand >= 0 ? (rows[stand].find(n => onRow(stand, n.lane)) || {}).to || [] : rows[0].map(n => n.lane);
  const nodes = rows.map((row, i) => row.map(n => {
    const jx = n.lane % 1 ? 0 : rmJit(c, i, n.lane), jy = rmJit(c, n.lane, i) * .8;
    const x = h ? RA.X[i] + jy : n.lane % 1 ? RM.W / 2 : RM.LX[n.lane] + jx, y = h ? (n.lane % 1 ? RA.Y[i % 2 ? 1 : 2] : RA.Y[n.lane]) + jx : rmY(i) + jy;
    let st = 'ahead';
    if (i <= stand) st = onRow(i, n.lane) ? (i === stand && !atBoss ? 'now' : 'done') : 'passed';
    else if (open && i === open.at - 1 && open.nodes.some(o => o.lane === n.lane)) st = open.lane === n.lane ? 'chosen' : 'open';
    else if (i === stand + 1 && from.includes(n.lane)) st = 'near';
    const seen = n.kind === 'mist' && (st === 'done' || st === 'now' && !E.hidden(S, t));     // a Mist shows itself with its day's first task
    return { i, lane: n.lane, kind: seen ? n.is : n.kind, cleared: seen, to: n.to, x, y, st };
  }));
  const foot = h ? RA.FOOT : { x: RM.W / 2, y: rmFoot() }, boss = h ? RA.BOSS : { x: RM.W / 2, y: RM.TOP + (char ? 110 : 70) };
  const links = [];
  for (const n of nodes[0]) links.push({ A: foot, B: n, st: stand >= 0 ? (onRow(0, n.lane) ? 'taken' : 'passed') : n.st === 'chosen' ? 'lit' : n.st === 'open' ? (open.lane != null ? 'faded' : 'open') : 'near' });
  for (let i = 0; i < R - 1; i++) for (const n of nodes[i]) for (const l of n.to) {
    const m = nodes[i + 1].find(x => x.lane === l); if (!m) continue;
    let st = i < stand ? (onRow(i, n.lane) && onRow(i + 1, l) ? 'taken' : 'passed') : 'ahead';
    if (i === stand && onRow(i, n.lane)) st = m.st === 'chosen' ? 'lit' : m.st === 'open' ? (open.lane != null ? 'faded' : 'open') : 'near';
    else if (i === stand) st = 'passed';
    links.push({ A: n, B: m, st });
  }
  for (const n of nodes[R - 1]) links.push({ A: n, B: boss, st: atBoss ? (onRow(R - 1, n.lane) ? 'taken' : 'passed') : stand === R - 1 && onRow(R - 1, n.lane) ? 'near' : stand === R - 1 ? 'passed' : 'ahead' });
  const you = atBoss ? null : stand >= 0 ? nodes[stand].find(n => n.st === 'now') || null : null;
  return { w, char, fell, c, open, today, stand, atBoss, nodes, links, foot, boss, you, across: h };
}

// The chapter's boss: how far the chapter's work is against what it asks, and whether it has fallen.
function bossOf(m, t) {
  const w = m.w, g = E.siege(S, t), b = m.char ? E.battle(S, t) : null, won = m.fell || !!(b && b.foe.boss && b.won), pct = v => Math.round(v * 100);
  // The try is the quest line's to say, on the days the player stands before the boss (DES-1).
  return { won, line: won ? `${ic('check')}Fallen` : `${Math.min(100, pct(g.ratio))}% of ${pct(g.mark)}% done`, bar: won ? 100 : Math.min(100, pct(g.ratio / g.mark)) };
}
// The end of the road. With Character Mode the boss's name is the Road's own title, in its header (rmHead), so nothing lies
// on its painting (the owner, 5 Dec 2026: "the title covers the art we dont want that", his pick K-61 "A Name in the
// header"). Where the ways meet at its feet stands the finish, painted like the places (A-118, art/place-prompts.md); on
// the boss's day the player stands there. Without Character Mode the chapter ends at a plate at the top of the map: its
// goals step up.
function rmBoss(m, t) {
  const w = m.w;
  if (!m.char) { const at = m.across ? { x: RA.BOSS.x - 40, y: RA.BOSS.y - 70 } : { x: RM.W / 2, y: RM.TOP }; return `<button class="mboss end${m.fell ? ' won' : ''}" data-act="page:road" style="left:${at.x}px;top:${at.y}px" data-key="mboss"><span class="bplate">${ic(m.fell ? 'check' : 'flag')}<small>Chapter ${w.chapter} ends</small><b>Goals step up</b></span></button>`; }
  const at = m.across ? RA.BOSS : m.boss, won = bossOf(m, t).won;
  // Seen, not heard: the header and the quest line say where the player stands (A11Y review). On the day the boss falls the
  // player still stands on it, lit: the win is not a closed door (DES-6).
  const at2 = w.atBoss || m.fell;
  return `<i class="mn foot bend${at2 ? ' here' : ''}${won ? ' won' : ''}" style="left:${at.x}px;top:${at.y}px" aria-hidden="true">${at2 ? '<small>You</small>' : ''}</i>`;
}
// The Road's header. With Character Mode it is the boss's title: its rank, its name in gold leaf, and the chapter's work
// under it as a lit line. The name opens the chapter's page, as the plate on the painting did.
function rmHead(m, t, steps) {
  const w = m.w;
  if (!m.char) return `<header class="rhead" data-key="rhead"><div><p class="eyebrow">Chapter ${w.chapter} of ${w.chapters}</p><h1>The road</h1></div>${steps}</header>`;
  const B = bossOf(m, t);
  // The heading is the name alone, and the line of the chapter's work follows it, so VoiceOver reads the rank, the name, the
  // work, then the steps (A11Y review); a tap on the line opens the chapter too.
  return `<header class="rhead boss${B.won ? ' won' : w.atBoss ? ' here' : ''}" data-key="rhead"><p class="eyebrow">Boss ${w.chapter} of ${w.chapters}</p>
    <h1><button class="rtitle" data-act="page:road" data-key="rtitle"><b>${esc(w.boss.name)}</b></button></h1>
    <p class="rbar" data-act="page:road"><i class="bbar"><i style="width:${B.bar}%"></i></i><em>${B.line}</em></p>${steps}</header>`;
}

// A place on the map. A place that glows is picked with one tap; any other tells what it is.
function rmNode(n, m) {
  const k = n.kind, sq = QUIET_SHAPE.includes(k) ? ' sq' : '', p = m.char ? PLACE(k) : null;
  const label = n.st === 'now' ? '<i class="you"><b>You</b></i>' : (n.st === 'open' || n.st === 'chosen') && p ? `<i class="nm">${p.name}</i>` : '';
  const inner = m.char ? '<i class="tok"></i>' : n.st === 'done' ? ic('check') : `<b>${n.i + 1}</b>`;
  return `<button class="mn k-${k}${sq}${m.char ? ' tk' : ''} ${n.st}${n.cleared ? ' cleared' : ''}" style="left:${n.x.toFixed(1)}px;top:${n.y.toFixed(1)}px" data-act="spot:${n.i}:${n.lane}" data-key="mn-${m.c}-${n.i}-${n.lane}" aria-label="${p ? p.name : 'Step ' + (n.i + 1)}">${inner}${label}</button>`;
}

// What a tapped place is, beside it: what it asks and gives, and what it is to the player.
function rmCall(m, t) {
  const at = ui.spot; if (!at || at.c !== m.c) return '';
  const n = (m.nodes[at.i] || []).find(x => String(x.lane) === String(at.lane)); if (!n || !m.char) return '';
  const p = PLACE(n.kind), next = m.open && m.open.when === 'next';
  const head = { chosen: next ? 'Tomorrow’s place' : 'Today’s place', open: 'You can go here', now: 'Where you stand', done: 'Walked', passed: 'A way not taken', near: 'Next on your way', ahead: 'Further on' }[n.st];
  const foot = n.st === 'chosen' ? (next ? 'Picked. You can change it until tomorrow’s first task.' : 'Picked. You can change it until your first task.')
    : n.st === 'near' ? 'Keep today, and tomorrow you pick it or its neighbour.' : n.st === 'ahead' ? 'A lit way leads there, or none does.' : '';
  // Across, the card stays in the half its place is in, never on the fold, and opens below a place only on the top row.
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const x = m.across ? (n.x < RA.FOLD ? cl(n.x, 124, RA.FOLD - 16 - 118) : cl(n.x, RA.FOLD + 16 + 118, RA.W - 124)) : cl(n.x, 134, RM.W - 134), down = m.across ? n.y < (RA.Y[0] + RA.Y[1]) / 2 : n.i >= E.ROWS - 2;
  // Today's place just picked: the card under the map steps aside for this one, so its way to Today comes along (DES-79).
  const go = n.st === 'chosen' && !next ? `<button class="key or" data-act="tab:home">Today${ic('right')}</button>` : '';
  return `<div class="mcall k-${n.kind}${down ? ' dn' : ''}" style="left:${x.toFixed(1)}px;top:${(down ? n.y + 44 : n.y - 40).toFixed(1)}px" data-key="mcall-${at.i}-${at.lane}" role="status"><i class="arr" style="left:${(n.x - x + 118).toFixed(1)}px"></i>
    <p class="mc-h">${plIco(n.kind)}<span><small>${head}</small><b>${n.cleared ? 'Mist: ' : ''}${p.name}</b></span></p><p class="mc-l"><span>Asks</span><span>${p.asks}</span></p><p class="mc-l g"><span>Gives</span><span>${p.gives}</span></p>${foot ? `<p class="mc-f">${foot}</p>` : ''}${go}</div>`;
}

// The top of the map: the boss's painting. It lives (A-86): it draws slowly nearer, the light in it breathes, embers rise
// and mist drifts across its foot, all drawn here and in 45-road.css from the one painting. On the iPhone the boss's own
// loop plays over it (roadLoop). Across the open Duo the painting is the boss's wide one (`<boss>-w`, and its own wide
// loop): the scene goes on to the left, so the road walks through it (A-109; the owner, 5 Dec 2026: "for duo we should
// have a extended version of the images so the left side wont look as empty"). The day the boss falls its painting dims and stills. The box of the next chapter that stood
// above it is gone (A-102; the owner, 5 Dec 2026: "the boxed texted on top of boss is unnecessary"): the card under the
// map says when the next chapter begins, and the chapter's page shows all ten.
function rmTop(m) {
  const w = m.w, a = w.boss.art && m.across ? w.boss.art + '-w' : w.boss.art;   // across the open Duo, the boss widened to the whole screen (A-109)
  const pic = m.char && w.boss.art ? `url(${art(a)})` : '';
  const loop = pic && !m.fell && LOOPS.includes(a) ? `<video class="mloop" data-key="loop-${a}" src="motion/${a}.mp4" muted playsinline loop preload="none" disablepictureinpicture disableremoteplayback tabindex="-1"></video>` : '';
  const sky = pic ? `<i class="mart" aria-hidden="true"><i class="pic cover own" style="background-image:${pic}"></i>${m.fell ? '' : `<i class="pic cover own mlight" style="background-image:${pic}"></i><i class="embers"></i>${loop}`}</i>` : '';
  const tone = pic ? ` style="--bc:${w.boss.hue || '#ffb08a'}"` : '';
  return `<i class="msky${pic && w.atBoss && !m.fell ? ' here' : ''}"${tone}>${sky}<i class="mmist" aria-hidden="true"></i><i class="mshade"></i></i><i class="mstars"></i>`;
}

// What to do now, under the map: pick today's place, what today's place asks, or the boss. Once today is kept the card
// goes: a bar that only speaks of tomorrow is one thing too many (A-96, 4 Dec 2026: "The tomorrow noti bar should go").
// The glowing places on the map still ask for tomorrow's pick, and the place's own card tells what it asks.
function rmNext(m, t) {
  const w = m.w, kept = E.keptRaw(S, t) === true, P = S.program, step = `step ${m.fell ? w.places : w.at} of ${w.places}`;
  // The card is a quest line (A-107; the owner's pick of 5 Dec 2026, "A Quest line", after the box was "way too big"): no
  // box, the place's token standing on the map, its name in the gold leaf of the boss's title, what it asks, the day's two
  // pips, and a gold diamond to Today. A dark haze behind the words (::before) keeps them readable over the map.
  const go = `<button class="rgo" data-act="tab:home" aria-label="Today">${ic('right')}</button>`;
  const n = Math.min(E.doneCount(S, t), 2), pips = `<span class="rpips"><i${n > 0 ? ' class="on"' : ''}></i><i${n > 1 ? ' class="on"' : ''}></i><u>${n} of 2 done</u></span>`;
  if (w.over) return `<div class="rnext" data-key="rnext-over"><i class="rn-i">${ic('flag')}</i><span><small>The road</small><b>Ten chapters walked</b><em>The road is walked. Your keepsake is made, and tomorrow you hold or you climb.</em></span></div>`;
  if (m.fell) return `<div class="rnext won${m.char ? ' k-end' : ''}" data-key="rnext-fell">${m.char ? plIco('end') : `<i class="rn-i">${ic('flag')}</i>`}<span><small>Today · ${step}</small><b>${m.char ? 'Boss defeated' : 'Chapter ' + w.chapter + ' is walked'}</b><em>${w.chapter === w.chapters ? 'The road is walked. Your keepsake is made, and tomorrow you hold or you climb.' : `Chapter ${w.chapter + 1} begins tomorrow, and your goals step up.`}</em></span></div>`;
  if (m.open && !m.today) return '';
  if (m.open && !m.open.chosen) {
    const first = PLACE(m.open.nodes[0].kind).name;
    return `<div class="rnext ask" data-key="rnext-ask"><i class="rn-i">${ic('route')}</i><span><small>Today · ${step}</small><b>Choose today’s place</b><em>Tap a glowing place.${m.open.nodes[0].kind === 'mist' ? '' : ` Choose none and you go to the ${first}.`}</em></span></div>`;
  }
  if (m.open) {
    const k = m.open.chosen, p = PLACE(k);
    return `<div class="rnext on k-${k}" data-key="rnext-on">${plIco(k)}<span><small>Today · ${step}</small><b>${p.name}</b><em>${k === 'mist' ? 'Your first task there shows what it is.' : p.asks}</em>${pips}</span>${go}</div>`;
  }
  if (w.atBoss && m.char) return `<div class="rnext boss k-end" data-key="rnext-boss">${plIco('end')}<span><small>Today${w.tries ? ' · try ' + (w.tries + 1) : ''}</small><b>The boss</b><em>${kept ? 'Today is kept, so today is a try.' : 'Keep the day, and the day is a try.'}</em>${kept ? '' : pips}</span>${go}</div>`;
  if (kept) return '';
  const k = m.char ? (E.hidden(S, t) ? 'mist' : E.spot(S, t)) : null, p = k && k !== 'boss' ? PLACE(k) : null;
  return `<div class="rnext on${p ? ' k-' + k : ''}" data-key="rnext-now">${p ? plIco(k) : `<i class="rn-i">${ic('flag')}</i>`}<span><small>Today · ${step}</small><b>${p ? p.name : 'Keep the day'}</b><em>${p ? (k === 'mist' ? 'Your first task there shows what it is.' : p.asks) : `Two tasks keep the day: ${n} of 2 done.`}</em>${p ? pips : ''}</span>${go}</div>`;
}

// The first visit: three notes, one after another, on the boss, on the player and on the places that glow.
const RM_WALK = [
  ['mboss', 'The boss waits at the top', 'Do 70% of this chapter’s work, on any day, and it falls when you reach it.'],
  ['you', 'This is you', 'Every day you keep, two tasks done, moves you one place up the road.'],
  ['open', 'Pick where to go', 'The glowing places are where you can go next. Tap one to see what it asks and gives. Where you go decides what comes after.'],
];
function rmWalk(m) {
  const n = ui.walk; if (n == null || !m.char) return '';
  const T = RM_WALK[n];
  return `<div class="rcoach" data-key="rcoach" data-to="${T[0]}"><i class="spot"></i><div class="tip"><small>The road · ${n + 1} of ${RM_WALK.length}</small><b>${T[1]}</b><p>${T[2]}</p><div class="row"><span class="dots">${RM_WALK.map((x, i) => `<i class="${i === n ? 'on' : ''}"></i>`).join('')}</span><button class="key" data-act="walk">${n === RM_WALK.length - 1 ? 'Got it' : 'Next'}</button></div></div></div>`;
}

TABS.road = () => {
  const P = S.program, t = Math.min(today(), P.len), w = E.place(S, t);
  if (!w.road) return `<div class="road-tab" data-key="road-hold">${panes(`<header class="thead"><h1>The road</h1><p>${hereOf(t)}</p></header>${empty('shield', 'You are holding', 'A Hold has no road: the same goals, week after week. A Climb is the next road.')}`, '')}</div>`;
  const m = roadModel(t);
  if (m.char && ui.walk == null && !S.seen.walk && !S.sample) ui.walk = 0;
  // A way on a character's map is cut in stone like the tokens: a rim (.me) and a bed (.mb) under it, and in the bed a vein
  // (.ml) lit in the colour of the place it leads to (A-87). The ways drawn later lie on top, the walked one last.
  const order = ['passed', 'ahead', 'near', 'faded', 'open', 'taken', 'lit'], by = f => order.map(st => m.links.filter(l => l.st === st).map(f).join('')).join('');
  const kc = l => (m.char && l.B.kind ? ' k-' + l.B.kind : '');
  const cv = l => rmCurve(l.A, l.B, m.across), W = m.across ? RA.W : RM.W, H = m.across ? RA.H : RM_H();
  const lines = (m.char ? by(l => `<path class="me ${l.st}${kc(l)}" d="${cv(l)}"/>`) + by(l => `<path class="mb ${l.st}${kc(l)}" d="${cv(l)}"/>`) : '')
    + by(l => `<path class="ml ${l.st}${kc(l)}" d="${cv(l)}" pathLength="1"/>`);
  // Insight is not on the Road: it opens from the player card on Today (A-117; the owner, 5 Dec 2026: "the insights on the
  // road tab, is it necessary?").
  const head = rmHead(m, t, `<div class="rh-r"><p class="rstep"><b>${m.fell ? w.places : w.atBoss ? w.places - 1 : w.at - 1 + (E.keptRaw(S, t) === true ? 1 : 0)}</b><span>/${w.places}</span><small>steps</small></p>${m.char ? `<button class="rbtn" data-act="sheet:roadKey" aria-label="What is on the road">${ic('list')}<span>Key</span></button>` : ''}</div>`);
  const call = rmCall(m, t);
  const map = `<div class="rmap${m.char ? '' : ' plain'}${m.fell ? ' fell' : ''}${m.across ? ' across' : ''}" style="height:${H}px" data-key="rmap-${m.c}${m.across ? '-a' : ''}" data-act="spotOff">${rmTop(m)}
      <svg class="mlines${m.char ? ' stone' : ''}" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${lines}</svg>
      ${rmBoss(m, t)}<i class="mn foot${m.stand < 0 ? ' here' : ''}" style="left:${m.foot.x}px;top:${m.foot.y}px" aria-hidden="true">${m.char ? '' : ic('flag')}<small>${m.stand < 0 && !m.today ? 'You' : 'Chapter ' + w.chapter}</small></i>
      ${m.nodes.flat().map(n => rmNode(n, m)).join('')}${call}</div>`;
  // While a place's card is open, the card under the map steps aside: the two would lie over each other, and after a pick
  // they say the same thing (A-84).
  // Hidden, it is inert too, so Full Keyboard Access and Switch Control cannot land on its diamond.
  const next = call ? rmNext(m, t).replace('<div class="rnext', '<div aria-hidden="true" inert class="rnext away') : rmNext(m, t);
  // Across, the right half is the boss's: the chapter's page opens there from the gold title, as on the phone. The quest line
  // stands over the map there, so VoiceOver reads it before the map, in the order it is seen.
  return `<div class="road-tab${m.across ? ' across' : ''}" data-key="road">${panes(m.across ? `${head}${next}${map}${rmWalk(m)}` : `${head}${map}${next}${rmWalk(m)}`, m.across ? '' : `<div class="wideonly rpanels">${roadPanels(t)}</div>`)}</div>`;
};

// A tap on a place: one that glows is picked at once (no confirm: it can be changed until its day's first task); any
// other tells what it is. A tap anywhere else on the map puts the note away.
acts.spot = (el, i, lane) => {
  const m = roadModel(Math.min(today(), S.program.len)), n = (m.nodes[+i] || []).find(x => String(x.lane) === lane);
  if (!n) return;
  if (n.st === 'open') { const ev = E.goTo(S, +lane, now()); if (ev.some(e => e.type === 'way')) { sfx.tap(); buzz('select'); ui.spot = { c: m.c, i: +i, lane }; commit(); roadGlint(); roadSpotFit(); return; } }
  const same = ui.spot && ui.spot.c === m.c && ui.spot.i === +i && ui.spot.lane === lane;
  ui.spot = same ? null : { c: m.c, i: +i, lane }; sfx.tap(); render(); roadSpotFit();
};
// A place's card and its place glide into the clear part of the screen: under the header, above the tab bar (A-84).
function roadSpotFit() {
  const c = $('.rmap .mcall'), at = ui.spot && $(`.rmap .mn[data-act="spot:${ui.spot.i}:${ui.spot.lane}"]`), box = wide.matches ? $('.t-road .pa') : el.view;
  if (!c || !at || !box || $('.rmap.across')) return;                                    // across, nothing scrolls
  // The card is still rising in (it grows from its arrow's end), so its size is taken from its layout, not from the screen.
  const map = $('.rmap'), z = map.getBoundingClientRect().width / map.offsetWidth || 1, cr = c.getBoundingClientRect(), h = c.offsetHeight * z, dn = c.classList.contains('dn');
  const ar = at.getBoundingClientRect(), ct = dn ? cr.top : cr.bottom - h, top = Math.min(ct, ar.top), bottom = Math.max(ct + h, ar.bottom);
  const head = $('.t-road .rhead'), b = box.getBoundingClientRect(), pad = 12;
  const from = (head ? head.getBoundingClientRect().bottom - 14 : b.top) + pad, to = (wide.matches || el.nav.hidden ? b.bottom : el.nav.getBoundingClientRect().top) - pad;
  const d = top < from ? top - from : bottom > to ? Math.min(bottom - to, top - from) : 0;
  if (Math.abs(d) > 2) box.scrollBy({ top: d, behavior: calm.matches ? 'auto' : 'smooth' });
}
// A pick: as its way draws in (.ml.lit), a ring of light spreads once from the place it reaches and the place glows (A-72's
// touch on a ticked task, here on the map). The ring is drawn with transform and opacity only (UI-47); a redraw that comes
// before it ends simply drops it.
function roadGlint() {
  const to = $('.rmap .mn.chosen');
  if (!to || calm.matches || !to.animate) return;
  const r = document.createElement('i');
  r.className = 'mring ' + Array.from(to.classList).filter(c => c.startsWith('k-') || c === 'sq').join(' '); r.setAttribute('aria-hidden', 'true');
  r.style.left = to.style.left; r.style.top = to.style.top; to.after(r);
  r.animate([{ transform: 'scale(.9)', opacity: .9 }, { transform: 'scale(2.4)', opacity: 0 }], { duration: 720, delay: 200, easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'both' }).onfinish = () => r.remove();
  to.animate([{ filter: 'brightness(1.6)' }, { filter: 'none' }], { duration: 620, delay: 200, easing: 'cubic-bezier(.16, 1, .3, 1)' });
}
acts.spotOff = () => { if (ui.spot) { ui.spot = null; render(); } };
// The Road tab from anywhere: what was open over the tabs closes, and the map opens where the player stands.
acts.road = () => { ui.pages = []; ui.sheet = null; ui.spot = null; if (ui.tab !== 'road') { ui.tab = 'road'; ui.day = 0; } sfx.tap(); render(); roadFocus(false); };
acts.walk = () => {
  ui.walk = ui.walk == null ? null : ui.walk + 1;
  if (ui.walk >= RM_WALK.length) { ui.walk = null; S.seen.walk = 1; save(); }
  sfx.tap(); render(); if (ui.walk != null) roadFocus(true, RM_WALK[ui.walk][0]);
};
// Brings a part of the map to the middle of the screen: the player, by default.
function roadFocus(smooth, what) {
  if (what == null && ui.walk != null) what = RM_WALK[ui.walk][0];            // the first visit begins at the boss
  const box = wide.matches ? $('.t-road .pa') : el.view, map = $('.rmap');
  if (!box || !map || map.classList.contains('across')) return;
  const at = what === 'mboss' ? $('.rmap .mboss .bplate, .rmap .mn.foot.bend') : what === 'open' ? $('.rmap .mn.open, .rmap .mn.chosen, .rmap .mn.near') : $('.rmap .mn.now, .rmap .mboss.won, .rmap .mn.foot.here, .rmap .mn.foot.bend.won') || $('.rmap .mn.open');
  if (!at) return;
  const r = at.getBoundingClientRect(), b = box.getBoundingClientRect(), top = box.scrollTop + r.top - b.top - (box.clientHeight || innerHeight) * (what === 'mboss' ? .3 : .48);
  box.scrollTo({ top: Math.max(0, top), behavior: smooth && !calm.matches ? 'smooth' : 'auto' });
}
// After every draw: the first visit's note is placed on what it points at, and a step made since the map was last seen is
// played once: the way draws, the player lands, the next places light one after another.
function roadAfter() {
  roadSky();
  if (ui.tab !== 'road' || !S || !S.program) return;
  roadFit();
  roadCoach();
  roadShy();
  roadReplay();
}
// On the open Duo the map is drawn at the width of the left half, the fold's distance clear of it on both sides. The
// morph lays the map's style anew with every draw, so this follows every draw.
function roadFit() {
  const map = $('.t-road .rmap'), pa = $('.t-road .pa'); if (!map) return;
  // Across, the whole map is in view: drawn smaller only on a wide screen smaller than the open Duo.
  const z = !wide.matches || !pa ? 1 : map.classList.contains('across') ? Math.min(1, pa.clientWidth / RA.W, pa.clientHeight / RA.H) : Math.min(1, (pa.clientWidth - 32) / RM.W);
  map.style.zoom = z < 1 ? z.toFixed(4) : ''; map.style.setProperty('--rz', z.toFixed(4));
  const head = $('.t-road .across .rhead'), tab = $('.t-road .road-tab');
  if (head && tab) tab.style.setProperty('--rhh', head.offsetHeight + 'px');
}
// The note of the first visit stands on what it is about, wherever the map has scrolled to.
function roadCoach() {
  const c = $('.rcoach');
  if (c) {
    const to = c.dataset.to, els = to === 'mboss' ? $$('.rmap .mboss .bplate, .t-road .rhead .rtitle') : to === 'you' ? $$('.rmap .mn.now, .rmap .mn.foot.here') : $$('.rmap .mn.open, .rmap .mn.chosen, .rmap .mn.near');
    if (els.length) {
      const rs = els.map(e => e.getBoundingClientRect()), L = Math.min(...rs.map(r => r.left)), T = Math.min(...rs.map(r => r.top)), Rr = Math.max(...rs.map(r => r.right)), B = Math.max(...rs.map(r => r.bottom));
      const pad = 16, sp = c.querySelector('.spot'), tip = c.querySelector('.tip'), below = (T + B) / 2 < innerHeight * .5;
      const st = Math.max(4, T - pad), sb = Math.min(innerHeight - 4, B + pad);
      sp.style.cssText = `left:${L - pad}px;top:${st}px;width:${Rr - L + pad * 2}px;height:${sb - st}px`;
      if ($('.rmap.across')) {
        // Across, the note stands in the other half, level with what it points at, so neither it nor its key is on the fold.
        const f = innerWidth / 2, gap = 16 + 8, sal = parseFloat(getComputedStyle(root).getPropertyValue('--sal')) || 0, sar = parseFloat(getComputedStyle(root).getPropertyValue('--sar')) || 0;
        const left = (L + Rr) / 2 > f;
        tip.style.left = (left ? Math.max(20, sal + 12) : f + gap) + 'px'; tip.style.right = (left ? innerWidth - f + gap : Math.max(20, sar)) + 'px'; tip.style.margin = '0';
        tip.style.top = Math.max(12, Math.min(innerHeight - tip.offsetHeight - 12, (st + sb) / 2 - tip.offsetHeight / 2)) + 'px';
      } else tip.style.top = (below ? B + pad + 14 : Math.max(12, T - pad - 14 - tip.offsetHeight)) + 'px';
    }
  }
}
// The card under the map steps aside while it would lie over the end of the road at the top of the map: the boss's plate,
// or with Character Mode the painted finish at its feet (DES-83). Where it would rest is read without the slide it may be
// in the middle of.
function roadShy() {
  const c = $('.t-road .rnext'), p = $('.rmap .mboss .bplate, .rmap .mn.foot.bend');
  if (!c || !p || c.classList.contains('away')) return;
  const r = c.getBoundingClientRect(), dy = parseFloat(String(getComputedStyle(c).translate).split(' ')[1]) || 0, pr = p.getBoundingClientRect();
  const on = pr.bottom > r.top - dy - 10 && pr.top < r.bottom - dy && pr.left < r.right && pr.right > r.left;   // across, they stand side by side
  if (on === c.classList.contains('shy')) return;
  c.classList.toggle('shy', on);
  c.inert = on; if (on) c.setAttribute('aria-hidden', 'true'); else c.removeAttribute('aria-hidden');
}
let coachFrame = 0;
const roadScroll = () => { if (ui.tab === 'road' && !coachFrame) coachFrame = requestAnimationFrame(() => { coachFrame = 0; if (ui.walk != null) roadCoach(); roadShy(); }); };
el.view.addEventListener('scroll', roadScroll, { passive: true });
document.addEventListener('scroll', e => { if (e.target.classList && e.target.classList.contains('pa')) roadScroll(); }, { passive: true, capture: true });
// The boss's own loop (A-86; his pick of 4 Dec 2026, "Seedance loops for all ten"). The iPhone app carries a short video of
// each boss (motion/: the painting itself, moved only where a video model moved it; how each was made is in
// art/motion-prompts.md). It plays over the painting only while someone can see it: the Road on top with nothing over it,
// the painting in view, the app in front, Reduce Motion off (PERF-R2). It has no sound and is started from here, never by
// `autoplay`, so a phone that will not play it (Low Power Mode, a hot phone) shows no play button: the painting holds
// still, and so does the sky drawn over it (`sky-still`). Without the loop (the web app, an Artifact, a phone that cannot
// play HEVC) the sky drawn in 45-road.css is the motion.
const LOOPS = (() => { try { return Shell && Array.isArray(Shell.loops) && document.createElement('video').canPlayType('video/mp4; codecs="hvc1"') ? Shell.loops : []; } catch (e) { return []; } })();
let skyAt = null, skyWatch = null, loopAt = null, refused = new WeakSet();
function roadSky() {
  const sky = ui.tab === 'road' ? $('.t-road .rmap .msky .mart') : null;
  if (sky !== skyAt) {
    if (skyWatch) skyWatch.disconnect();
    skyAt = sky; skyWatch = null; root.classList.remove('sky-off');
    // The painting counts as seen while more than a strip of it shows below the Road's header, which stays on top as the
    // map scrolls and hides what lies under it.
    const head = $('.t-road .rhead'), cut = Math.round((head ? head.getBoundingClientRect().height : 0) + 40);
    if (sky && window.IntersectionObserver) { skyWatch = new IntersectionObserver(es => { root.classList.toggle('sky-off', !es[es.length - 1].isIntersecting); roadLoop(); }, { rootMargin: `-${cut}px 0px 0px 0px` }); skyWatch.observe(sky); }
  }
  roadLoop();
}
function roadLoop() {
  const v = skyAt && skyAt.querySelector('.mloop');
  if (v !== loopAt) {
    // A loop taken off the page (the Duo folded or unfolded, another tab) lets go of its player and frames at once (PERF-26).
    if (loopAt && !loopAt.isConnected) { loopAt.removeAttribute('src'); loopAt.load(); }
    loopAt = v; root.classList.remove('sky-live', 'sky-set', 'sky-still');
  }
  if (!v) return;
  const seen = !document.hidden && !calm.matches && !root.classList.contains('covered') && !root.classList.contains('sky-off');
  if (!seen) { if (!v.paused) v.pause(); return; }
  if (!v.paused || refused.has(v)) return;
  v.muted = true;
  const p = v.play();
  if (p && p.catch) p.catch(e => {
    if (!e || e.name === 'AbortError') return;                     // paused again before it began: the next look starts it
    refused.add(v);
    if (e.name === 'NotAllowedError' && loopAt === v) root.classList.add('sky-still');
  });
}
// The loop has its first frame: it comes in over the still painting, and once it is in, the sky drawn here makes way.
document.addEventListener('playing', e => { const v = e.target; if (v !== loopAt) return; root.classList.add('sky-live'); setTimeout(() => { if (loopAt === v) root.classList.add('sky-set'); }, 950); }, true);
document.addEventListener('error', e => { const v = e.target; if (v !== loopAt) return; refused.add(v); root.classList.remove('sky-live', 'sky-set'); }, true);
// Back in front, a phone that saved power may play again.
document.addEventListener('visibilitychange', () => { if (!document.hidden) { refused = new WeakSet(); root.classList.remove('sky-still'); } roadLoop(); });
if (calm.addEventListener) calm.addEventListener('change', roadLoop);
// Folding or unfolding the Duo turns the map (across on the open screen, a climb on the closed one): it is drawn again for
// the new screen, with any place's card put away, and opens where the player stands.
const roadRefold = () => { if (ui.tab !== 'road' || !S || !S.program) return; ui.spot = null; render(); roadFocus(false); };
if (wide.addEventListener) wide.addEventListener('change', roadRefold); else if (wide.addListener) wide.addListener(roadRefold);
// A step made since the map was last seen, played once.
function roadReplay() {
  const m = $('.rmap'), mark = (S.program.id || '') + ':' + $$('.rmap .ml.taken').length + ':' + ($('.rmap .mboss.won, .rmap .mn.foot.bend.won') ? 1 : 0);
  if (!m || S.seen.road === mark) return;
  const first = S.seen.road == null || String(S.seen.road).split(':')[0] !== String(S.program.id || '');
  S.seen.road = mark; save();
  if (first) return;
  const now = $('.rmap .mn.now, .rmap .mn.foot.bend.here, .rmap .mn.foot.bend.won, .rmap .mboss.won .bplate'), way = $$('.rmap .ml.taken').pop(), next = $$('.rmap .mn.open, .rmap .mn.near');
  if (calm.matches) { if (now) now.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180 }); return; }
  // The app's motion (the cinematic): the way draws in, the player rises onto the new place with one tap, and the places
  // that open next set in after it, each a little later. No bounce, no shake. `translate` leaves each part's own
  // transform (the plate's centring, a glowing place's bob) as it is.
  const SET = 'cubic-bezier(.16,1,.3,1)';
  if (way) way.animate([{ strokeDashoffset: 1, strokeDasharray: '1 1' }, { strokeDashoffset: 0, strokeDasharray: '1 1' }], { duration: 480, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'backwards' });
  if (now) now.animate([{ translate: '0 12px', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 560, delay: 380, easing: SET, fill: 'backwards' });
  next.forEach((e, j) => e.animate([{ opacity: 0, translate: '0 8px' }, { opacity: 1, translate: '0 0' }], { duration: 420, delay: 760 + j * 70, easing: SET, fill: 'backwards' }));
  // The boss has fallen: its painting dims, from the keyframe given (offset 0) to the look its rules give it.
  const pic = $('.rmap.fell .msky .pic');
  if (pic) pic.animate([{ opacity: 1, filter: 'none', offset: 0 }], { duration: 1200, delay: 500, easing: SET, fill: 'backwards' });
  if (now) setTimeout(() => buzz('select'), 520);
}

// The places of the road, in a sheet.
SHEETS.roadKey = () => `<div class="sh-body roadkey" data-key="roadkey"><h2 class="sh-h">What’s on the road</h2><div class="keyl">${KEY_ORDER().map(k => `<div>${plIco(k)}<span><b>${PLACE(k).name}</b><small>${PLACE(k).asks} · ${PLACE(k).gives}</small></span></div>`).join('')}</div>
  <p class="fine">The boss of each chapter waits at the top of its map. A place you pick can change until the first task of its day.</p>
  <button class="key cr big" data-act="closeSheet" data-l10n-as="close">Done</button></div>`;

// The pick, the dare and the way to the journal.
acts.way = (t, k) => { const ev = E.goTo(S, /^\d$/.test(k) ? +k : k, now()); if (!ev.some(e => e.type === 'way')) return; sfx.tap(); buzz('select'); commit(); };
acts.dare = () => { const o = E.stay(S, today()); if (!o || o.kind !== 'cross' || !o.dare.id) return; const ev = E.setAmount(S, o.dare.id, o.dare.to, now()); commit(); celebrate(ev); };
acts.dareNot = () => { const ev = E.decline(S, now()); sfx.tap(); commit(); celebrate(ev); };
acts.write = () => { ui.pages = []; ui.tab = 'journal'; ui.day = 0; sfx.tap(); render(); el.view.scrollTop = 0; setTimeout(() => { const f = $('#jnote'); if (f) f.focus(); }, 350); };
