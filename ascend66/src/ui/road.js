// ---------- the road: the chapter as a strip on Today, and the road's own page ----------
// A program is a road of ten chapters. A chapter is six steps and then its boss's place (without Character Mode: seven
// steps). The strip and the map draw the chapter the player is in, left to right, toward the sunrise the boss stands in.
// Every place on the way is a shadow's for now; the map is drawn place by place so that other kinds can take their own.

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
const bossDisc = cls => `<i class="${cls}"><i class="pic cover" style="background-image:url(${art('boss')});background-position:54% 18%"></i></i>`;

// On Today, above the day's foe and card: the chapter as seven places, and the way into the road's page.
function roadStrip(t) {
  const P = S.program, w = E.place(S, t);
  if (!w.road || w.over) return '';
  const fell = w.end === t, char = !!P.char, st = roadSpots(w, fell);
  const spots = st.map((s, i) => (i === w.places - 1
    ? (char ? bossDisc('sn boss ' + s) : `<i class="sn end ${s}">${ic(s === 'done' ? 'check' : 'flag')}</i>`)
    : `<i class="sn ${s}">${s === 'done' ? ic('check') : char ? ic('shade') : ''}</i>`)).join('');
  const lit = fell ? 1 : (w.at - 1) / (w.places - 1);
  return `<button class="tile rd${w.atBoss && !fell ? ' atboss' : ''}" data-act="page:road" data-key="tile-road"><span class="rd-top"><span><small>The road</small><b>${roadHead(w, fell)}</b></span><em>Map${ic('right')}</em></span><span class="rline" style="--lit:${lit.toFixed(3)}">${spots}</span></button>`;
}

// The chapter as a map: the road runs left to right into the sunrise.
function roadMap(w, fell) {
  const char = !!S.program.char, W = 390, H = 190, Y = 92, X = k => 32 + k * 47, BX = 338, st = roadSpots(w, fell), pc = (v, of) => (v / of * 100).toFixed(2) + '%';
  const at = fell ? BX : w.atBoss ? BX - 46 : X(w.at - 1);
  let rays = ''; for (let i = 0; i < 26; i++) { const a = Math.PI * 2 * (i + .5) / 26, r1 = 50, r2 = i % 2 ? 64 : 78; rays += `<path d="M${(BX + Math.cos(a) * r1).toFixed(1)} ${(Y + Math.sin(a) * r1).toFixed(1)}L${(BX + Math.cos(a) * r2).toFixed(1)} ${(Y + Math.sin(a) * r2).toFixed(1)}"/>`; }
  const spots = st.slice(0, -1).map((s, i) => `<i class="nd ${s}" style="left:${pc(X(i), W)};top:${pc(Y, H)}">${s === 'done' ? ic('check') : char ? ic('shade') : `<b>${i + 1}</b>`}${s === 'now' ? '<small class="you">Today</small>' : ''}</i>`).join('');
  const last = st[st.length - 1];
  return `<div class="rband${fell ? ' fell' : ''}" data-key="rband"><i class="rsky"><i class="pic" style="background-image:url(${art('hero')})"></i></i>
    <svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs><linearGradient id="rd-way" x1="0" y1="0" x2="1" y2="0"><stop offset="0" style="stop-color:var(--sh1)"/><stop offset="1" style="stop-color:var(--sh2)"/></linearGradient></defs>
      <g class="rays">${rays}</g><path class="e ahead" d="M-12 ${Y}H${BX - 40}"/><path class="e taken" d="M-12 ${Y}H${at}"/></svg>
    ${spots}
    ${char ? bossDisc('bossnd ' + last) : `<i class="endnd ${last}" style="left:${pc(BX, W)};top:${pc(Y, H)}">${ic(last === 'done' ? 'check' : 'flag')}</i>`}
    <p class="bosslab${char ? '' : ' endlab'}" style="left:${pc(BX, W)};top:${pc(Y + 52, H)}"><small>${char ? ic('crown') + 'Boss ' + w.chapter : 'Chapter ' + w.chapter + ' ends'}</small>${last === 'now' ? '<small class="you">Today</small>' : ''}</p></div>`;
}

PAGES.road = () => {
  const P = S.program, t = Math.min(today(), P.len), w = E.place(S, t);
  if (!w.road) return `${phead('The road')}<div class="pbody road">${empty('shield', 'You are holding', 'A Hold has no road: the same goals, week after week. A Climb is the next road.')}</div>`;
  const char = !!P.char, fell = w.end === t || w.over, last = w.chapter === w.chapters, g = E.siege(S, t), b = char ? E.battle(S, t) : null, pct = v => Math.round(v * 100);
  const f = E.foe(S, t), kept = E.keptRaw(S, t) === true;
  // Today's place, and what it asks and gives.
  const here = fell ? [char ? 'crown' : 'flag', char ? `${esc(w.boss.name)} has fallen` : `Chapter ${w.chapter} is walked`, last ? 'The road is walked. Your keepsake is made, and tomorrow you hold or you climb.' : `Chapter ${w.chapter + 1} begins tomorrow, and your goals step up.`]
    : w.atBoss && char ? ['crown', 'The boss’s place', `${esc(w.boss.name)} stands here until it falls. ${kept ? 'Today is kept, so today is a try.' : 'Keep the day, and the day is a try.'}`]
    : char ? ['shade', 'A shadow', `${esc(f.name)} falls at three quarters of today’s work. ${kept ? 'Today is kept: the step is yours.' : 'Keep the day and you take the step, whether it falls or not.'}`]
    : ['flag', w.atBoss ? 'The last step' : 'A step', kept ? 'Today is kept: the step is yours.' : 'Two tasks keep the day, and a kept day is a step.'];
  // What the next rung asks: the goals that step up when this chapter ends.
  const ups = last ? [] : P.tasks.filter(x => !x.end && x.up && x.from != null && (x.start || 1) <= t).map(x => [x, E.title(x, t), E.title(Object.assign({}, x, { ease: null, up: x.up.concat([t]) }), t)]).filter(x => x[1] !== x[2]);
  const tier = last ? 4 : w.c >= E.CHAPTERS / 2 - 1 ? 3 : 2, list = E.bosses(S, t), walked = P.ch.length - 1 + (P.grad ? 1 : 0);
  const boss = !char ? '' : `<div class="panel" data-key="rd-boss">${lab('The boss', 'Boss ' + w.chapter + ' of ' + w.chapters)}
      <div class="term${b.won || g.ratio >= g.mark ? ' ok' : ''}">${ic(b.won || g.ratio >= g.mark ? 'check' : 'ring')}<div><b>Do ${pct(g.mark)}% of this chapter’s work</b><small>Everything you do in this chapter counts, on any day.</small></div><em>${Math.min(100, pct(g.ratio))}%</em><span class="bar"><i style="width:${Math.min(100, pct(g.ratio / g.mark))}%"></i></span></div>
      <div class="term${b.won || (w.atBoss && kept) ? ' ok' : ''}">${ic(b.won || (w.atBoss && kept) ? 'check' : 'ring')}<div><b>Reach it and keep the day</b><small>It falls on a kept day at its place, not before.</small></div><em>${Math.min(w.at - 1, w.places - 1)} / ${w.places - 1}</em></div>
      ${w.tries && !b.won ? `<div class="term tired">${ic('hourglass')}<div><b>It has stood ${w.tries === 1 ? '1 try' : w.tries + ' tries'}</b><small>After every try it asks 3 points less, never under ${pct(E.MARK_MIN)}%.</small></div><em>−${pct(E.BOSS_AT - g.mark)}</em></div>` : ''}
      <p class="stands">${ic('sun')}<span><b>Not beaten at once? It stays, and so do you.</b> Every kept day is another try, and it asks a little less each time. Nothing resets.</span></p>
      <div class="facts three"><div><b>+100</b><span>XP</span></div><div><b>${D.TIERS[tier]}</b><span>gear</span></div><div><b>${last ? 'Keepsake' : 'Step up'}</b><span>${last ? 'the road is walked' : 'your goals'}</span></div></div></div>`;
  return `${phead('The road')}<div class="pbody road">
    <div class="rhead"><h2><small>${stageOf(t)}</small>${char ? 'Toward ' + esc(w.boss.name) : last ? 'Toward the end' : 'Toward chapter ' + (w.chapter + 1)}</h2><p><b>${fell ? w.places : w.at - 1} / ${w.places}</b>steps</p></div>
    ${roadMap(w, fell)}
    <div class="panel" data-key="rd-here">${lab('Today', 'step ' + (fell ? w.places : w.at) + ' of ' + w.places)}<div class="nowrow"><i class="pl-ico">${ic(here[0])}</i><div><b>${here[1]}</b><p>${here[2]}</p></div></div></div>
    ${boss}
    ${last ? '' : `<div class="panel" data-key="rd-ups">${lab(char ? 'When it falls' : 'After this chapter', ups.length === 1 ? '1 goal steps up' : ups.length ? ups.length + ' goals step up' : '')}${ups.length ? ups.map(x => `<div class="uprow">${ic(E.H(x[0]).icon || 'spark')}<b>${esc(x[1])}</b>${ic('right')}<b class="to">${esc(x[2])}</b></div>`).join('') : '<p class="fine">Your goals are where they end up. The road goes on.</p>'}
      <p class="fine">Goals rise when a chapter ends, never by the calendar. Miss a day and the road waits.</p></div>`}
    <div class="panel" data-key="rd-all">${lab('Ten chapters', walked + ' of ' + w.chapters + ' walked')}<div class="chs">${list.map(x => `<i class="ch ${!char && x.st === 'lost' ? 'won' : x.st}${x.n === w.chapter && !w.over ? ' cur' : ''}">${x.st === 'won' || (!char && x.st === 'lost') ? ic('check') : x.n}</i>`).join('')}</div></div>
  </div>`;
};
