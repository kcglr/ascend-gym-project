// ---------- the road: the chapter as a strip on Today, and the road's own page ----------
// A program is a road of ten chapters. A chapter is six steps and then its boss's place (without Character Mode: seven
// steps). The strip and the map draw the chapter the player is in, left to right, toward the sunrise the boss stands in.
// With Character Mode every place before the boss is one of two the road offers, picked before its step: a Shadow, a Long
// Shadow, a Cache, a Camp, a Crossroads or a Page (D.PLACES), each in its own colour (.k-<kind> in 45-road.css).

const PLACE = k => D.PLACES[k] || D.PLACES.shadow;
const plIco = (k, cls) => `<i class="plc k-${k}${cls ? ' ' + cls : ''}">${ic(PLACE(k).icon)}</i>`;
// The kind of place at place `k` of the chapter `w` stands in: the one picked, else the first the road offered there.
const kindOf = (w, k) => (S.program.way || [])[w.c * w.places + k] || (E.offers(S, w.c)[k] || ['shadow'])[0];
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

// The pick before a step: the two places the road offers, side by side, the one that will be walked lit. Today's can
// change until the first task of the day, tomorrow's until tomorrow's first task.
function pickBox(w) {
  const on = w.chosen || w.offer[0];
  return `<div class="pick" data-key="pick-${w.slot}"><p class="pk-h"><b>${w.when === 'today' ? 'Pick today’s place' : 'Where to tomorrow?'}</b><small>${w.when === 'today' ? 'Until your first task' : 'Until tomorrow’s first task'}</small></p>
    <div class="pk-two">${w.offer.map(k => { const p = PLACE(k); return `<button class="pk k-${k}${k === on ? ' on' : ''}" data-act="way:${k}" aria-pressed="${k === on}" data-key="pk-${w.slot}-${k}"><span class="pk-t">${plIco(k)}<b>${p.name}</b></span><small>${p.asks}</small><em>${p.gives}</em><i class="pk-tick">${ic('check')}</i></button>`; }).join('')}</div></div>`;
}

// On Today, above the day's foe and card: the chapter as seven places, and the way into the road's page. While a pick is
// open, the two places offered are under the line.
function roadStrip(t) {
  const P = S.program, w = E.place(S, t);
  if (!w.road || w.over) return '';
  const fell = w.end === t, char = !!P.char, st = roadSpots(w, fell), pick = char ? E.way(S, t) : null, soon = pick && pick.when === 'next' && pick.c === w.c ? pick : null;
  const spots = st.map((s, i) => {
    if (i === w.places - 1) return char ? bossDisc('sn boss ' + s, w.boss, true) : `<i class="sn end ${s}">${ic(s === 'done' ? 'check' : 'flag')}</i>`;
    if (!char) return `<i class="sn ${s}">${s === 'done' ? ic('check') : ''}</i>`;
    const k = s === 'now' ? kindOf(w, i) : soon && soon.at - 1 === i ? soon.chosen || soon.offer[0] : null;
    return `<i class="sn ${s}${k ? ' kc k-' + k : ''}">${s === 'done' ? ic('check') : k ? ic(PLACE(k).icon) : ''}</i>`;
  }).join('');
  const lit = fell ? 1 : (w.at - 1) / (w.places - 1);
  const top = `<span class="rd-top"><span><small>The road</small><b>${roadHead(w, fell)}</b></span><em>Map${ic('right')}</em></span><span class="rline" style="--lit:${lit.toFixed(3)}">${spots}</span>`;
  if (!pick) return `<button class="tile rd${w.atBoss && !fell ? ' atboss' : ''}" data-act="page:road" data-key="tile-road">${top}</button>`;
  return `<div class="tile rd picking" data-key="tile-road-pick"><button class="rd-go" data-act="page:road">${top}</button>${pickBox(pick)}</div>`;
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
// On Today, in the foe's place: a quiet place, what it asks and how far that is.
function placeTile(b, t) {
  const k = b.foe.place, o = E.stay(S, t);
  const state = o.got ? `<em>${ic('check')}${stayText(o, t)}</em>` : o.no ? `<em class="no">${stayText(o, t)}</em>`
    : o.kind === 'cross' ? `<span class="hp dare"><i>${esc(stayText(o, t))}</i></span>` : `<span class="hp">${meter(o.have / o.need)}<i>${stayText(o, t)}</i></span>`;
  return `<button class="tile foe place k-${k}${o.got ? ' won' : ''}" data-act="page:road" data-key="tile-foe">${plIco(k, 'mini')}<span><small><i>Today’s </i>place</small><b>${PLACE(k).name}</b>${state}</span></button>`;
}

// The chapter as a map: the road runs left to right into the sunrise. A place behind shows what stood there, today's
// place is large, and every place ahead shows the two it will offer, the one picked for tomorrow lit.
function roadMap(w, fell, t) {
  const char = !!S.program.char, W = 390, H = 190, Y = 92, X = k => 32 + k * 47, BX = 338, st = roadSpots(w, fell), pc = (v, of) => (v / of * 100).toFixed(2) + '%';
  const at = fell ? BX : w.atBoss ? BX - 46 : X(w.at - 1), pick = char ? E.way(S, t) : null, soon = pick && pick.when === 'next' && pick.c === w.c ? pick : null;
  let rays = ''; for (let i = 0; i < 26; i++) { const a = Math.PI * 2 * (i + .5) / 26, r1 = 50, r2 = i % 2 ? 64 : 78; rays += `<path d="M${(BX + Math.cos(a) * r1).toFixed(1)} ${(Y + Math.sin(a) * r1).toFixed(1)}L${(BX + Math.cos(a) * r2).toFixed(1)} ${(Y + Math.sin(a) * r2).toFixed(1)}"/>`; }
  const offers = char ? E.offers(S, w.c) : [];
  const spots = st.slice(0, -1).map((s, i) => {
    const pos = `left:${pc(X(i), W)};top:${pc(Y, H)}`;
    if (!char) return `<i class="nd ${s}" style="${pos}">${s === 'done' ? ic('check') : `<b>${i + 1}</b>`}${s === 'now' ? '<small class="you">Today</small>' : ''}</i>`;
    if (s !== 'next') { const k = kindOf(w, i); return `<i class="nd ${s} kc k-${k}" style="${pos}">${ic(PLACE(k).icon)}${s === 'now' ? '<small class="you">Today</small>' : ''}</i>`; }
    // Ahead: a small mark on the way, with the two places it offers above and below it.
    const two = offers[i] || [], lit = soon && soon.at - 1 === i ? soon.chosen || soon.offer[0] : null;
    return `<i class="nd next fork" style="${pos}"></i>${two.map((k, j) => `<i class="ndo k-${k}${lit === k ? ' lit' : lit ? ' off' : ''}" style="left:${pc(X(i), W)};top:${pc(Y + (j ? 27 : -27), H)}">${ic(PLACE(k).icon)}</i>`).join('')}`;
  }).join('');
  const last = st[st.length - 1];
  return `<div class="rband${fell ? ' fell' : ''}" data-key="rband"><i class="rsky"><i class="pic" style="background-image:url(${art('hero')})"></i></i>
    <svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs><linearGradient id="rd-way" x1="0" y1="0" x2="1" y2="0"><stop offset="0" style="stop-color:var(--sh1)"/><stop offset="1" style="stop-color:var(--sh2)"/></linearGradient></defs>
      <g class="rays">${rays}</g><path class="e ahead" d="M-12 ${Y}H${BX - 40}"/><path class="e taken" d="M-12 ${Y}H${at}"/></svg>
    ${spots}
    ${char ? bossDisc('bossnd ' + last, w.boss) : `<i class="endnd ${last}" style="left:${pc(BX, W)};top:${pc(Y, H)}">${ic(last === 'done' ? 'check' : 'flag')}</i>`}
    <p class="bosslab${char ? '' : ' endlab'}" style="left:${pc(BX, W)};top:${pc(Y + 52, H)}"><small>${char ? ic('crown') + 'Boss ' + w.chapter : 'Chapter ' + w.chapter + ' ends'}</small>${last === 'now' ? '<small class="you">Today</small>' : ''}</p></div>`;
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
  if (fell) return [char ? 'crown' : 'flag', char ? `${esc(w.boss.name)} has fallen` : `Chapter ${w.chapter} is walked`, last ? 'The road is walked. Your keepsake is made, and tomorrow you hold or you climb.' : `Chapter ${w.chapter + 1} begins tomorrow, and your goals step up.`];
  if (w.atBoss && char) return ['crown', 'The boss’s place', `${esc(w.boss.name)} stands here until it falls. ${kept ? 'Today is kept, so today is a try.' : 'Keep the day, and the day is a try.'}`];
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

PAGES.road = () => {
  const P = S.program, t = Math.min(today(), P.len), w = E.place(S, t);
  if (!w.road) return `${phead('The road')}<div class="pbody road">${empty('shield', 'You are holding', 'A Hold has no road: the same goals, week after week. A Climb is the next road.')}</div>`;
  const char = !!P.char, fell = w.end === t || w.over, last = w.chapter === w.chapters, g = E.siege(S, t), b = char ? E.battle(S, t) : null, pct = v => Math.round(v * 100);
  const kept = E.keptRaw(S, t) === true, here = hereNow(w, t, fell, last, kept), pick = char && !w.over ? E.way(S, t) : null;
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
  return `${phead('The road')}<div class="pbody road">
    <div class="rhead"><h2><small>${stageOf(t)}</small>${char ? 'Toward ' + esc(w.boss.name) : last ? 'Toward the end' : 'Toward chapter ' + (w.chapter + 1)}</h2><p><b>${fell ? w.places : w.at - 1} / ${w.places}</b>steps</p></div>
    ${roadMap(w, fell, t)}
    ${pick ? `<div class="panel pickp" data-key="rd-pick">${pickBox(pick)}</div>` : ''}
    <div class="panel${quiet ? ' k-' + b.foe.place : ''}" data-key="rd-here">${lab('Today', 'step ' + (fell ? w.places : w.at) + ' of ' + w.places)}<div class="nowrow"><i class="pl-ico${char && !fell && !w.atBoss ? ' k-' + here[0] : ''}">${ic(char && !fell && !w.atBoss ? PLACE(here[0]).icon : here[0])}</i><div><b>${here[1]}</b><p>${here[2]}</p></div></div>
      ${quiet ? hereStay(t) : ''}${char && P.pack && !(quiet && b.foe.place === 'camp') ? `<p class="fine pack">${ic('bed')}Your pack holds ${plural(P.pack, 'rest day')}. One covers the next day you miss.</p>` : ''}</div>
    ${boss}
    ${last ? '' : `<div class="panel" data-key="rd-ups">${lab(char ? 'When it falls' : 'After this chapter', ups.length === 1 ? '1 goal steps up' : ups.length ? ups.length + ' goals step up' : '')}${ups.length ? ups.map(x => `<div class="uprow">${ic(E.H(x[0]).icon || 'spark')}<b>${esc(x[1])}</b>${ic('right')}<b class="to">${esc(x[2])}</b></div>`).join('') : '<p class="fine">Your goals are where they end up. The road goes on.</p>'}
      <p class="fine">Goals rise when a chapter ends, never by the calendar. Miss a day and the road waits.</p></div>`}
    ${char ? `<div class="panel" data-key="rd-kinds">${lab('Places on the road', 'two to pick from before every step')}${E.KINDS.map(k => `<div class="kindrow">${plIco(k)}<div><b>${PLACE(k).name}</b><small>${PLACE(k).asks}</small></div><em>${PLACE(k).gives}</em></div>`).join('')}</div>` : ''}
    <div class="panel" data-key="rd-all">${lab('Ten chapters', walked + ' of ' + w.chapters + ' walked')}<div class="chs">${list.map(x => `<i class="ch ${!char && x.st === 'lost' ? 'won' : x.st}${x.n === w.chapter && !w.over ? ' cur' : ''}">${x.st === 'won' || (!char && x.st === 'lost') ? ic('check') : x.n}</i>`).join('')}</div></div>
  </div>`;
};

// The pick, the dare and the way to the journal.
acts.way = (t, k) => { const ev = E.goTo(S, k, now()); if (!ev.some(e => e.type === 'way')) return; sfx.tap(); buzz('select'); commit(); celebrate(ev); };
acts.dare = () => { const o = E.stay(S, today()); if (!o || o.kind !== 'cross' || !o.dare.id) return; const ev = E.setAmount(S, o.dare.id, o.dare.to, now()); commit(); celebrate(ev); };
acts.dareNot = () => { const ev = E.decline(S, now()); sfx.tap(); commit(); celebrate(ev); };
acts.write = () => { ui.pages = []; ui.tab = 'journal'; ui.day = 0; sfx.tap(); render(); el.view.scrollTop = 0; setTimeout(() => { const f = $('#jnote'); if (f) f.focus(); }, 350); };
