// ---------- the pages behind the chips, and the two tabs that read the journey back ----------
const topPage = () => ui.pages[ui.pages.length - 1] || null;
const pct = v => Math.round(v * 100) + '%';
// ----- one sheet asks before anything that cannot be taken back -----
// What goes, what stays, then the key that does it and Cancel under it. Three strengths: a cream key for what is easily
// mended (`plain`), a red key for what is lost (`red`), and a red key that must be held for what ends everything (`hold`).
// The key takes no tap in its first 600 ms, so the second tap of a double tap cannot land on it; the scrim, the grab bar, a
// swipe down and Escape all mean no.
//   ask({ icon, title, lost, kept, yes, no, tone, run, extra })
function ask(o) { openSheet('sure', Object.assign({ at: performance.now() }, o)); buzz('select'); }
SHEETS.sure = p => `<div class="sh-body ask ${p.tone || 'red'}" data-key="ask">
  <i class="ask-ic">${ic(p.icon || 'trash')}</i>
  <h2 class="sh-h">${p.title}</h2>
  ${p.lost ? `<p class="ask-l">${p.lost}</p>` : ''}
  ${p.kept ? `<p class="ask-k">${ic('check')}<span>${p.kept}</span></p>` : ''}
  ${p.extra || ''}
  <button class="key big ${p.tone === 'plain' ? 'cr' : 'rd'}${p.tone === 'hold' ? ' hold' : ''}${p.holding ? ' holding' : ''}" data-act="sureYes" data-key="ask-yes"${p.tone === 'hold' ? ' data-hold aria-description="Press and hold"' : ''}>${p.tone === 'hold' ? '<i class="holdfill"></i>' : ''}<span>${p.yes}</span></button>
  <button class="key big gh" data-act="closeSheet">${p.no || 'Cancel'}</button>
</div>`;
function sureRun() { const s = ui.sheet; if (!s || s.id !== 'sure' || s.out) return; const run = s.run; s.run = null; closeSheet(); if (run) run(); }
// A tap does it, except on the key that must be held: there a tap only says so. A key pressed from a keyboard or by a
// screen reader (no finger went down) counts as held.
acts.sureYes = (t, e) => {
  const s = ui.sheet; if (!s || s.id !== 'sure' || s.out || performance.now() - s.at < 600) return;
  if (s.tone === 'hold' && e && e.detail !== 0) { if (!s.hint) { s.hint = true; toast('Hold the red key to erase.', '', 1800); } return; }
  sureRun();
};
(() => {
  let held = null, timer = 0;   // the sheet whose key is being held; the fill is drawn from its `holding`, so a redraw keeps it
  const end = () => { clearTimeout(timer); if (held) { const s = held; held = null; if (s.holding) { s.holding = false; if (ui.sheet === s) render(); } } };
  document.addEventListener('pointerdown', e => {
    const k = e.target.closest && e.target.closest('[data-hold]'), s = ui.sheet; if (!k || !s || s.id !== 'sure' || s.out || performance.now() - s.at < 600) return;
    end(); held = s; s.holding = true; render(); buzz('step');
    timer = setTimeout(() => { if (held !== s) return; held = null; buzz('penalty'); sureRun(); }, calm.matches ? 800 : 1200);
  }, { passive: true });
  for (const ev of ['pointerup', 'pointercancel']) document.addEventListener(ev, end, { passive: true });
})();

// ----- achievements -----
// An achievement as its icon: a bold item of its own (assets/a-<id>.webp) on a light in the colour of its tier. One
// that is not earned yet shows the same item unlit, so the page is a window of what there is to win.
function achArt(a, big, locked) {
  return `<span class="aart t${a.tier}${big ? ' big' : ''}${locked ? ' no' : ''}"><i style="background-image:url(${art(`a-${a.id}`)})"></i></span>`;
}
PAGES.ach = () => {
  const list = E.achievements(S, now()), got = list.filter(x => x.got).length;
  const tiers = [1, 2, 3, 4].map(n => { const of = list.filter(x => x.a.tier === n); return `<div class="t${n}"><b>${of.filter(x => x.got).length}<small>/${of.length}</small></b><span>${D.TIERS[n]}</span></div>`; }).join('');
  return `${phead('Achievements')}<div class="pbody">
    <div class="achtop"><p class="bignum"><b data-roll="${got}" data-from="0" data-keep>${got}</b><em>/ ${list.length}</em></p>${meter(got / list.length, 'fat')}<div class="tiers">${tiers}</div></div>
    <div class="agrid">${list.map(x => `<button class="atile t${x.a.tier}${x.got ? ' got' : ''}" data-act="sheet:ach:${x.a.id}" data-key="a-${x.a.id}">${achArt(x.a, false, !x.got)}<span>${esc(x.a.name)}</span>${x.got ? '' : `<i class="apg"><i style="--p:${(x.have / x.a.n).toFixed(3)}"></i></i>`}</button>`).join('')}</div>
  </div>`;
};
SHEETS.ach = p => {
  const x = E.achievements(S, now()).find(y => y.a.id === p.a); if (!x) return '';
  const a = x.a;
  return `<div class="sh-body achsheet t${a.tier}">${achArt(a, true, !x.got)}<p class="mono">${D.TIERS[a.tier]}</p><h2 class="sh-h">${esc(a.name)}</h2><p class="sub center">${esc(a.desc)}</p>
    ${x.got ? `<p class="pill">${ic('check')} Unlocked on ${longDate(x.got)}</p>` : `${meter(x.have / a.n, 'fat')}<p class="mono">${fmt(x.have)} / ${fmt(a.n)}</p>`}
    <button class="key cr big" data-act="closeSheet">Close</button></div>`;
};

// ----- the rating -----
PAGES.rating = p => {
  const when = p.when || 'now', r0 = E.ratings(S, 'day1'), r = E.ratings(S, when), cur = E.ratings(S, 'now'), L = E.level(S.xp), kl = E.klass(cur), P = S.program, gear = E.gearBonus(S), gsum = Object.keys(gear).reduce((n, k) => n + gear[k], 0);
  const seg = (k, name) => `<button class="${when === k ? 'on' : ''}" data-act="rWhen:${k}">${name}</button>`;
  const d = E.overall(r) - E.overall(r0);
  return `${phead('Rating')}<div class="pbody">
    <div class="seg2 three">${seg('day1', 'Day 1')}${seg('now', 'Current')}${seg('top', lastWeek())}</div>
    <div class="overall${when === 'top' ? ' hot' : ''}"><b data-roll="${E.overall(r)}" data-from="0" data-keep>${E.overall(r)}</b><div><span>Overall</span><em>${when === 'day1' ? 'where the questions put you' : d > 0 ? ic('tri') + '+' + d + (when === 'now' ? ' since Day 1' : ' if you keep showing up') : 'out of 99'}</em></div></div>
    ${statRows(r, when === 'day1' ? null : r0)}
    ${when === 'now' && gsum ? `<p class="fine">${ic('sword')} Includes +${gsum} from the gear you are wearing.</p>` : ''}
    <div class="lvl"><div class="lvring sm"><i></i><b>${L.n}</b></div><div class="lv-t"><b>Level ${L.n}</b><span>${fmt(L.into)} / ${fmt(L.need)} XP to level ${L.n + 1}</span>${meter(L.into / L.need)}</div><em><b data-roll="${S.xp}" data-keep>${fmt(S.xp)}</b>XP</em></div>
    <div class="classcard">${cover(kl.art)}<i class="shade"></i><span class="mono">Your class</span><b>${kl.name}</b><em>${kl.line}</em></div>
    <div class="panel">${lab('What moves each bar')}${D.STATS.map(s => {
      const feed = P.tasks.filter(t => !t.end && (E.H(t).stat || {})[s.id]).map(t => esc(E.H(t).name));
      return `<div class="feedrow h-${s.hue}"><i class="sic">${ic(s.icon)}</i><div><b>${s.name}</b><p>${s.line}</p><small>${feed.length ? feed.join(' · ') : 'Nothing in your program feeds this yet.'}</small></div></div>`;
    }).join('')}</div>
    <p class="fine">Every finished task adds to the bars it feeds, and a little to Discipline and Confidence. ${lastWeek()} is where this program can take you if nothing is missed.</p>
  </div>`;
};
acts.rWhen = (t, w) => { const p = topPage(); if (p) { p.when = w; sfx.tap(); render(); } };

// ----- insight -----
function lineChart(you, plan) {
  const W = 320, H = 150, L = 6, R = 6, T = 12, B = 22, len = plan.length, max = Math.max(1, plan[len - 1]);
  const x = i => L + (i / Math.max(1, len - 1)) * (W - L - R), y = v => T + (1 - v / max) * (H - T - B);
  const path = a => a.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1)).join('');
  const n = you.length, lx = x(Math.max(0, n - 1)), ly = y(you[n - 1] || 0);
  let weeks = ''; for (let d = 7; d < len; d += 7) weeks += `<path d="M${x(d - 1).toFixed(1)} ${T}V${H - B}"/>`;
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Tasks completed against the plan"><defs><linearGradient id="g-you" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--or);stop-opacity:.45"/><stop offset="1" style="stop-color:var(--or);stop-opacity:0"/></linearGradient></defs>
    <g class="grid">${weeks}<path d="M${L} ${H - B}H${W - R}"/></g><path class="plan" d="${path(plan)}"/>
    ${n > 1 ? `<path class="area" d="${path(you)}L${lx.toFixed(1)} ${H - B}L${L} ${H - B}Z" fill="url(#g-you)"/><path class="you" d="${path(you)}"/>` : ''}
    <circle class="halo" cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="9"/><circle class="dot" cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="4"/>
    <g class="axis"><text x="${L}" y="${H - 6}">Day 1</text><text x="${x(Math.round(len / 2) - 1).toFixed(1)}" y="${H - 6}" text-anchor="middle">Week ${Math.round(len / 14)}</text><text x="${W - R}" y="${H - 6}" text-anchor="end">Week ${Math.ceil(len / 7)}</text></g></svg>`;
}
// Insight is The Read (A-117; the owner, 5 Dec 2026: "the insight page re-design it, it looks outdated", his pick K-62 "A The
// Read"). What the days say leads in one gold line, and the numbers that bear it out stand under it; then the chart edge to
// edge, the week as a lit strip, then and now, the ideas and the tips, as rows on the page with hairlines between them and
// no boxes. The class card is the Rating page's and the mood is on each Journal day, so neither is shown here a second time.
// It is only a page now, in one half of the open Duo, so it has no halves of its own.
TABS.insight = () => {
  const P = S.program, t = Math.min(today(), P.len), r = E.ratings(S, 'now');
  const se = E.series(S, t), plan = E.series(S, P.len).plan, ra = E.rates(S, today()), sug = E.suggestions(S, t), sh = E.shifts(S, t);
  // The count stops at yesterday: today is still being played, so its open tasks are not misses yet.
  const upto = today() > P.len ? 'the whole arc' : 'up to yesterday', did = ra.done, due = ra.total;
  const WDN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], wd = ra.weekdays, known = wd.filter(v => v != null), top = known.length ? Math.max.apply(null, known) : -1;
  // What the days say, once there are enough of them: the strongest day and the one where it slips, the surest habit and
  // the one that gets away, and the time of day most of it is done.
  const enough = ra.total >= 6, days = wd.map((v, i) => [v, i]).filter(x => x[0] != null);
  const hi = enough && days.length >= 4 ? days.reduce((x, y) => (y[0] > x[0] ? y : x)) : null, lo = hi ? days.reduce((x, y) => (y[0] < x[0] ? y : x)) : null, spread = hi && hi[0] - lo[0] >= .1;
  const best = enough && ra.best, away = enough && ra.worst && ra.best && ra.worst.rate < ra.best.rate - .1 ? ra.worst : null;
  const when = enough && ra.done >= 8 ? ['in the morning', 'in the afternoon', 'in the evening', 'late at night'][ra.hours.indexOf(Math.max.apply(null, ra.hours))] : '';
  const weak = D.STATS.slice().sort((x, y) => r[x.id] - r[y.id]).map(x => x.id), tips = D.TIPS.slice().sort((x, y) => weak.indexOf(x.stat) - weak.indexOf(y.stat)).slice(0, 4);
  const name = h => esc(E.H(h.t).name);
  // The gold line is the strongest day, or else the surest habit; the numbers under it are what the line does not say. The
  // share of tasks kept is the chart's own label, so it is not a number here a second time (DES-7), and the card on Today,
  // which counts two weeks, is never set beside another count with the same words (DES-2).
  const lead = spread ? `<h2><b>${WDN[hi[1]]}</b> is your strongest day</h2><p><b>${WDN[lo[1]]}</b> is where it slips (${pct(lo[0])}). Put the easy ones first that day.</p>`
    : best ? `<h2><b>${name(best)}</b> is your surest habit</h2><p>Done ${pct(best.rate)} of the time.</p>`
    : `<p class="dim">There is not enough to read yet. Come back after a few days.</p>`;
  const nums = [spread && best ? [pct(best.rate), `<b>${name(best)}</b>, your surest`] : null, away ? [pct(away.rate), `<b>${name(away)}</b> gets away`] : null].filter(Boolean);
  // The section names are headings, so VoiceOver can step through a page of rows with no boxes (A11Y review).
  const hl = (a, b) => lab(a, b).replace('<p class="lab"', '<p class="lab" role="heading" aria-level="2"');
  return `<div class="insight" data-key="insight">
    <header class="thead"><h1>Insight</h1><p>${hereOf(t)}${P.hold ? '' : ' · ' + stageOf(t)}</p></header>
    <div class="ir">
    <section class="ir-lead" data-key="ir-lead"><p class="ir-eb">What the days say</p>${lead}</section>
    ${nums.length ? `<div class="ir-nums" data-key="ir-nums">${nums.map(x => `<p><b>${x[0]}</b><small>${x[1]}</small></p>`).join('')}</div>` : ''}
    <section class="ir-sec" data-key="ir-chart">${hl('Tasks completed', due ? `${did} of ${due} · ${upto}` : '')}<div class="ir-chart">${lineChart(se.you, plan)}</div><p class="legend"><i class="you"></i>You<i class="plan"></i>The plan</p></section>
    <section class="ir-sec" data-key="ir-week">${hl('By weekday', 'share of tasks done')}<div class="ir-wk">${[1, 2, 3, 4, 5, 6, 0].map(w => `<p class="${wd[w] == null ? 'na' : wd[w] === top ? 'top' : ''}" style="--p:${(wd[w] || 0).toFixed(3)}"><b aria-hidden="true">${L10N.wd1(w)}</b><span class="vh">${WDN[w]}</span><small>${wd[w] == null ? '' : Math.round(wd[w] * 100)}${wd[w] == null ? '' : '<span class="vh">%</span>'}</small></p>`).join('')}</div>
      ${when ? `<p class="ir-when">${ic('clock')}<span>You get most of it done <b>${when}</b>.</span></p>` : ''}</section>
    ${sh.length ? `<section class="ir-sec" data-key="ir-shifts">${hl('Then and now')}${sh.map(x => `<div class="ir-tn${x.good ? ' good' : ''}"><b>${esc(x.name)}</b><p><span class="vh">Before</span><span class="was">${esc(x.before)}</span>${ic('right')}<span class="vh">Now</span><em>${esc(x.now)}</em>${ic(x.good ? 'trend' : 'hourglass', 'mark')}${x.good ? '<span class="vh">Steady</span>' : ''}</p></div>`).join('')}</section>` : ''}
    ${sug.length ? `<section class="ir-sec" data-key="sugs">${hl('Suggested for you', sug.length > 1 ? sug.length + ' ideas' : '')}${sug.map((x, i) => `<div class="ir-idea" data-key="sug-${x.id}">${x.kind === 'add' ? `<i class="ir-th">${pic(D.HABITS[x.habit].art, '', 1, true)}</i>` : `<i class="ir-th up">${ic('trend')}</i>`}<div><small>${x.kind === 'raise' ? 'Step up' : 'New habit'}</small><b id="sug-t-${x.id}">${esc(x.title)}</b><p>${esc(x.why)}</p></div>
      <div class="ir-keys"><button class="key ${i ? 'gh' : 'or'}" data-act="sugTake:${x.id}" aria-describedby="sug-t-${x.id}">${ic(x.kind === 'raise' ? 'trend' : 'plus')}${x.kind === 'raise' ? 'Raise it' : 'Add it'}</button><button class="ir-skip" data-act="sugSkip:${x.id}" aria-describedby="sug-t-${x.id}">Not now</button></div></div>`).join('')}</section>` : ''}
    <section class="ir-sec" data-key="ir-tips">${hl('For your weakest side')}${tips.map(x => `<div class="ir-tip h-${STAT[x.stat].hue}"><p class="mono">${ic(STAT[x.stat].icon)}${STAT[x.stat].name}</p><b>${esc(x.title)}</b><p>${esc(x.text)}</p></div>`).join('')}</section>
    </div>
  </div>`;
};
// Insight opens as a page from the player card on Today (it left the Road's header, A-117).
PAGES.insight = () => `${phead('Insight')}<div class="pbody insight-page">${TABS.insight().replace(/<header class="thead">[\s\S]*?<\/header>/, '')}</div>`;
const findSug = id => E.suggestions(S, Math.min(today(), S.program.len)).find(s => s.id === id);
acts.sugTake = (t, id) => { const s = findSug(id); if (!s) return; const tk = E.takeSuggestion(S, s, now()); commit(); sfx.done(); buzz('success'); toast(`${ic('check')} ${s.kind === 'raise' ? 'Goal raised.' : `<b>${esc(tk ? E.H(tk).name : s.title)}</b> joins your program today.`}`, 'good', 3000); };
acts.sugSkip = (t, id) => { S.dismissed[id] = 1; sfx.tap(); commit(); };

// ----- the journal -----
// "Ink and page" (A-111, his pick K-60): a diary, not a stack of cards. Today is a date in the reading face, a question
// with the five moods as words under it, and a note written on ruled lines; the days behind are entries with their
// number in the margin, kept apart by a small star of ink. No boxes, no dashes, no chevrons.
const photoKey = d => S.program.id + ':' + d;
// The day's full name, in the reader's own language ("Saturday 5 December"); the short form where Intl cannot.
const dayLong = key => { try { return new Intl.DateTimeFormat(L10N.on ? L10N.tag : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).format(E.noon(key)); } catch (e) { return dateText(key); } };
const moodName = m => (D.MOODS.find(x => x.id === m) || {}).name || '';
function jrow(d, t) {
  const r = S.days[d] || { t: {} }, ts = E.tasksOn(S, d), done = E.doneCount(S, d), open = !!ui.open['j' + d], k = E.kept(S, d);
  const tasks = open ? `<ul class="jtasks">${ts.map(x => { const s = E.status(S, d, x); return `<li class="${s.st}">${ic(s.st === 'done' ? 'check' : s.st === 'skip' ? 'ban' : 'x')}<span>${esc(E.title(x, d))}</span>${s.kind === 'count' && s.st !== 'done' && s.v ? `<em>${E.num(s.v)} / ${E.num(s.goal)}</em>` : ''}</li>`; }).join('')}</ul>` : '';
  return `<article class="jrow${open ? ' open' : ''}${r.bonus ? ' clear' : k === false ? ' miss' : ''}" data-key="j-${d}">
    <b class="jday" aria-hidden="true">${d}</b>
    <div class="jbody"><button class="jhead" data-act="fold:j${d}" aria-expanded="${open}"><span class="vh">Day ${d}</span><span>${dateText(E.dateOf(S, d))}</span>${r.mood ? `<span class="jm m${r.mood}">${moodName(r.mood)}</span>` : ''}</button>
    ${r.note && r.note.trim() ? `<p class="jnote"${S.sample ? '' : ' data-l10n-off'}>${esc(r.note)}</p>` : ''}
    <p class="jsum">${ts.length ? `${done} of ${ts.length} done${r.bonus ? ' · board cleared' : k ? ' · streak kept' : ' · streak broken'}` : 'Rest day'}</p>
    ${r.photo ? (t - d <= 7 || open ? `<img class="jimg" data-photo="${photoKey(d)}" alt="Photo from Day ${d}">` : `<p class="jhas">${ic('camera')}A photo is kept for this day</p>`) : ''}
    ${tasks}</div>
  </article>`;
}
// Earlier runs keep their journal. Each run folds open to its days, newest first; its photos keep the run's own id.
const runSpan = x => (x.start && x.end ? `${longDate(x.start)} to ${longDate(x.end)}` : 'An earlier run');
function pastRun(x, i) {
  const k = 'r' + i, open = !!ui.open[k];
  const days = open ? x.journal.slice().reverse().map(j => `<article class="jrow" data-key="pj-${i}-${j.d}">
    <b class="jday" aria-hidden="true">${j.d}</b>
    <div class="jbody"><p class="jhead"><span class="vh">Day ${j.d}</span><span>${j.date ? dateText(j.date) : 'Day ' + j.d}</span>${j.mood ? `<span class="jm m${j.mood}">${moodName(j.mood)}</span>` : ''}</p>
    ${j.note ? `<p class="jnote" data-l10n-off>${esc(j.note)}</p>` : ''}
    <p class="jsum">${j.of ? `${j.done} of ${j.of} done` : 'Rest day'}</p>
    ${j.photo ? `<img class="jimg" data-photo="${x.id}:${j.d}" alt="Photo from Day ${j.d}">` : ''}</div>
  </article>`).join('') : '';
  return `<div class="jrun${open ? ' open' : ''}" data-key="jrun-${i}"><button class="jrunb" data-act="fold:${k}" aria-expanded="${open}"><span><b>${runSpan(x)}</b><small>Reached Day ${x.day || 1} · ${plural(x.journal.length, 'entry').replace('entrys', 'entries')}</small></span>${ic('down', 'chev')}</button>${days ? `<div class="diary">${days}</div>` : ''}</div>`;
}
// More (A-125, the owner's pick K-64 "B Train tab and More"): what is not used every day, gathered in one list of lit rows,
// each with what is new there. Nothing left the app: Journal is still a whole tab (More stays lit on it), Insight still also
// opens from the back of the player card, Settings still from the gear on Today.
TABS.more = () => {
  const have = Object.keys(S.deck).length, ach = E.achievements(S, now()), got = ach.filter(x => x.got).length, jd = journalDue();
  const list = `<header class="thead mhead"><h1 data-l10n-as="tab">More</h1></header>
    ${S.sample ? `<button class="banner" data-act="newProgram" data-key="sample">${ic('eye')}<span><b>Sample journey.</b> None of this is yours yet.</span><em>Start my own ${ic('right')}</em></button>` : ''}
    ${pcard(true)}`, rows = `
    ${grp('Your story', [
      srow({ act: 'tab:journal', icon: 'feather', hue: 'h-pu', name: 'Journal', sub: jd ? 'How was today?' : '', end: 'right', cls: jd ? 'due' : '' }),
      srow({ act: 'page:insight', icon: 'chart', hue: 'h-cy', name: 'Insight', end: 'right' }),
      srow({ act: 'page:deck', icon: 'cards', hue: 'h-bl', name: 'Collection', val: have + ' of ' + D.QUOTES.length, end: 'right' }),
      srow({ act: 'page:ach', icon: 'trophy', name: 'Achievements', val: got + ' of ' + ach.length, end: 'right' }),
    ])}
    ${grp('', [
      srow({ act: 'tab:tools', icon: 'grid', hue: 'h-gr', name: 'All tools', sub: TOOLS.map(x => x.short).join(' · '), end: 'right' }),
      srow({ act: 'page:settings', icon: 'gear', hue: 'h-off', name: 'Settings', end: 'right' }),
    ])}`;
  // On the open Duo the player's card stands in the left half and the rows in the right one.
  return `<div class="more settings" data-key="more">${panes(list, rows)}</div>`;
};
TABS.journal = () => {
  const P = S.program, t = today(), live = t <= P.len, r = (live && S.days[t]) || {}, hasJ = live && E.tasksOn(S, t).some(x => x.habit === 'journal');
  let rows = '', notes = 0;
  const runs = S.past.map((x, i) => (x.journal && x.journal.length ? i : -1)).filter(i => i >= 0).reverse();
  for (let d = Math.min(t - 1, P.len); d >= 1; d--) { rows += jrow(d, t); if (S.days[d] && S.days[d].note && S.days[d].note.trim()) notes++; }
  return `<div class="journal ink" data-key="journal">${panes(`
    <header class="jtop"><p class="jsc"><span>Journal</span>${live ? `<span>Day ${t}</span>` : ''}</p><h1${live ? ' data-l10n-off' : ''}>${live ? dayLong(E.dateOf(S, t)) : 'The whole road'}</h1></header>
    ${live ? `<section class="jtoday" data-key="jtoday">
      <p class="jq"><span id="jq">How was today?</span>${r.mood ? '' : '<b>+5 XP</b>'}</p>
      <div class="jfelt" role="radiogroup" aria-labelledby="jq">${D.MOODS.map(m => `<button class="mood m${m.id}${r.mood === m.id ? ' on' : ''}" role="radio" aria-checked="${r.mood === m.id}" data-act="mood:${m.id}">${m.name}</button>`).join('')}</div>
      <p class="jq"><span id="jlines">A few lines</span>${r.noted ? '' : '<b>+5 XP</b>'}</p>
      <textarea class="jarea" id="jnote" data-in="note" maxlength="2000" rows="4" aria-labelledby="jlines" placeholder="What worked today? What did not? Three lines are enough.">${esc(r.note || '')}</textarea>
      ${hasJ ? `<p class="fine">${ic('feather')} Writing here ticks your Journal task.</p>` : ''}
      ${r.photo ? `<div class="jphoto"><img data-photo="${photoKey(t)}" alt="Photo of the day"><button class="key sq" data-act="jDrop" aria-label="Remove the photo">${ic('x')}</button></div>` : ''}
      <button class="jpic" data-act="jPhoto">${ic('camera')}<span>${r.photo ? 'Change the photo' : 'Add a photo of the day'}</span></button>
    </section>` : ''}`, `
    <p class="jsc jlab"><span>The road so far</span>${notes ? `<span>${plural(notes, 'entry').replace('entrys', 'entries')}</span>` : ''}</p>
    <div class="diary">${rows || empty('feather', 'Nothing behind you yet', 'Tomorrow, today will be the first entry here.')}</div>
    ${runs.length ? `<p class="jsc jlab"><span>Earlier runs</span><span>${plural(runs.length, 'run')}</span></p><div class="runs">${runs.map(i => pastRun(S.past[i], i)).join('')}</div>` : ''}`)}
  </div>`;
};
acts.mood = (t, m) => { if (today() > S.program.len) return; const ev = E.setMood(S, Number(m), now()); sfx.tap(); buzz('select'); commit(); celebrate(ev); };
// The note is saved a moment after the typing stops, and at once when the app is put away.
let noteT = 0, noteV = null;
function flushNote() {
  clearTimeout(noteT);
  if (noteV == null) return;
  const v = noteV; noteV = null;
  if (!S || !S.program || today() > S.program.len) return;
  const ev = E.setNote(S, v, now()); commit();
  if (ev.some(e => e.type === 'done')) ev.push({ type: 'noteTick' });
  celebrate(ev);
}
ins.note = t => { noteV = t.value; clearTimeout(noteT); noteT = setTimeout(flushNote, 600); };
acts.jPhoto = async () => {
  const url = await pickPhoto(); if (!url) { return; }
  const t = today(), k = photoKey(t);
  await photos.put(k, url);
  (S.days[t] || (S.days[t] = { t: {} })).photo = 1;
  commit();
  for (const img of $$('img[data-photo]')) if (img.dataset.photo === k) img.src = url;
  toast(`${ic('camera')} Photo kept on this device.`, 'good');
};
acts.jDrop = () => ask({ icon: 'image', tone: 'plain', title: 'Remove today’s photo?', lost: 'The photo leaves the journal.', yes: 'Remove', run: async () => { const d = today(); await photos.del(photoKey(d)); if (S.days[d]) delete S.days[d].photo; commit(); } });

// ----- Character Mode -----
PAGES.hero = () => {
  const P = S.program, t = Math.min(today(), P.len);
  if (!P.char) return `${phead('Character Mode')}<div class="pbody"><div class="arena boss off">${cover(D.BOSSES[0].art, 'own')}<i class="shade"></i><p class="pill">${ic('sword')} Switched off</p><h2>Shadows and bosses</h2><p class="mtext">Every day a shadow of an old habit shows up, and your tasks are the hits. A boss waits at the end of each chapter.</p></div><button class="key or big" data-act="setChar">Switch it on</button></div>`;
  const b = E.battle(S, t), f = b.foe, gearOf = id => D.GEAR.find(g => g.id === id), bag = S.hero.gear.map(gearOf).filter(Boolean).sort((x, y) => y.tier - x.tier || y.n - x.n);
  let week = ''; for (let d = Math.max(1, t - 6); d <= t; d++) { const x = E.foe(S, d), o = x.quiet ? E.stay(S, d) : null, won = o ? o.got : !!(S.days[d] && S.days[d].won); week += `<div class="wk${won ? ' won' : d === t ? ' now' : ' lost'}${x.boss ? ' boss' : ''}${x.quiet ? ' place' : ''}">${x.boss ? ic('skull') : x.quiet ? ic(x.icon) : foeSvg(x.shape, 'mini')}<b>${d}</b><small>${o ? (won ? 'Done' : d === t ? 'Today' : 'Passed') : won ? 'Fell' : d === t ? 'Today' : 'Got away'}</small></div>`; }
  // A quiet place has no fight: the arena says where the player is, and the road's page says the rest.
  const arena = f.quiet ? `<div class="arena place k-${f.place}">${plIco(f.place, 'big')}<p class="pill">${ic('eye')} No fight today</p><h2>${esc(f.name)}</h2><p class="mtext"><b>${f.asks}</b></p><p class="fine">${f.gives}</p>
      ${b.won ? `<p class="felled">${ic('check')}Done</p>` : ''}<button class="key gh" data-act="road">${ic('right')}See it on the road</button></div>` : '';
  return `${phead('Character Mode')}<div class="pbody">
    ${arena || `<div class="arena${f.boss ? ' boss' : ''}${f.long ? ' long' : ''}${b.won ? ' won' : ''}">${f.boss ? cover(f.art, 'own') + '<i class="shade"></i>' : foeSvg(f.shape, 'big')}
      <p class="pill">${ic(f.boss ? 'skull' : 'eye')} ${f.boss ? 'Boss ' + f.n + ' of ' + D.BOSSES.length : f.long ? 'Long Shadow of Day ' + t : 'Shadow of Day ' + t}</p><h2>${esc(f.name)}</h2><p class="mtext">${esc(f.line)}</p>
      ${b.won ? `<p class="felled">${ic('check')}Defeated</p>` : `<div class="hpbar">${meter(b.hp / 100, 'fat')}<span><b>${b.hp}</b> HP</span></div>`}
      <p class="fine">${f.long ? 'A Long Shadow falls only when the whole board is done. It always leaves a piece of gear.' : !f.boss ? 'It falls when three quarters of today’s work is done. Harder tasks hit harder.' : E.onRoad(P) ? `A boss looks at its whole chapter. It falls when ${Math.round(b.at * 100)}% of the chapter’s work is done, on a day you keep. If it stands, it asks a little less at every try.` : 'A boss looks at the whole week. It falls when 70% of the last seven days of work is done, and the last hit has to land today.'}</p>
    </div>`}
    <div class="facts"><div><b>${E.power(S)}</b><span>power</span></div><div><b>${S.hero.kills}</b><span>shadows</span></div><div><b>${S.hero.bosses}</b><span>bosses</span></div><div><b>${S.hero.gear.length}</b><span>gear</span></div></div>
    <div class="panel">${lab('Wearing', 'counts toward your rating')}<div class="slots">${D.SLOTS.map(s => { const g = gearOf(S.hero.on[s.id]); return `<div class="slot${g ? ' t' + g.tier : ''}"><small>${s.name}</small><b>${g ? esc(g.name) : 'Empty'}</b>${g ? `<em class="h-${STAT[g.stat].hue}">+${g.n} ${STAT[g.stat].name}</em>` : '<em>Shadows drop gear</em>'}</div>`; }).join('')}</div>
      ${bag.length ? `<div class="bag">${bag.map(g => { const on = S.hero.on[g.slot] === g.id; return `<button class="gear t${g.tier}${on ? ' on' : ''}" data-act="equip:${g.id}" aria-pressed="${on}"><span><b>${esc(g.name)}</b><small>${D.TIERS[g.tier]} ${D.SLOTS.find(s => s.id === g.slot).name.toLowerCase()} · +${g.n} ${STAT[g.stat].name}</small></span>${on ? `<em data-l10n-as="worn">${ic('check')}On</em>` : '<em>Wear</em>'}</button>`; }).join('')}</div>` : `<p class="fine">Nothing in the bag yet. About one shadow in three drops something. Bosses always do.</p>`}
    </div>
    <div class="panel">${lab(E.onRoad(P) ? 'The last seven days' : 'This week')}<div class="wkrow">${week}</div></div>
    <div class="panel">${lab('Bosses', S.hero.bosses + ' of ' + D.BOSSES.length)}${E.bosses(S, t).map(x => { const st = x.st, far = E.onRoad(P) ? x.n > placeOf(t).chapter + 1 : x.day - t > 7; return `<div class="bossrow ${st}${st === 'next' && far ? ' far' : ''}"><b>${x.n}</b>${foeArt(x, 'row')}<div><b>${st === 'next' && far ? '???' : esc(x.name)}</b><small>${st === 'won' ? 'Defeated' : st === 'lost' ? 'Got away' : st === 'now' ? 'Today' : (E.onRoad(P) ? 'Chapter ' : 'Week ') + x.n}</small></div>${ic(st === 'won' ? 'check' : st === 'lost' ? 'x' : st === 'now' ? 'sword' : 'lock')}</div>`; }).join('')}</div>
    <button class="key gh big" data-act="setChar">Switch Character Mode off</button>
  </div>`;
};
acts.equip = (t, id) => { E.equip(S, id); sfx.tap(); buzz('select'); commit(); };
acts.setChar = () => { S.program.char = !S.program.char; sfx.tap(); commit(); toast(S.program.char ? `${ic('sword')} Character Mode is on.` : 'Character Mode is off. Your gear is kept.'); };

// ----- settings -----
// A grouped list in the manner of the phone's own settings, in the app's colours. A row is a tinted tile, a label with at most
// one line under it, and what follows: a value, a switch or a chevron. One hue to a group, and a lit tile means the thing is on.
const tile = (icon, cls) => `<i class="stile${cls ? ' ' + cls : ''}">${ic(icon)}</i>`;
function srow(o) {
  const tag = o.href ? 'a' : o.act && !o.div ? 'button' : 'div', sw = o.sw != null;
  const end = sw ? '<i class="sw"><i></i></i>' : o.val != null || o.end ? `<span class="end">${o.val != null ? `<em>${o.val}</em>` : ''}${o.end ? ic(o.end) : ''}</span>` : '';
  return `<${tag} class="rowbtn${sw ? ' tog' : ''}${o.sw ? ' on' : ''}${tag === 'div' ? ' static' : ''}${o.cls ? ' ' + o.cls : ''}" data-key="sr-${o.key || o.act}"${o.act ? ` data-act="${o.act}"` : ''}${o.href ? ` href="${o.href}" target="_blank" rel="noopener"` : ''}${sw ? ` aria-pressed="${!!o.sw}"` : ''}${o.dis ? ' disabled' : ''}>${o.lead || (o.icon ? tile(o.icon, o.hue) : '')}<span><b>${o.name}</b>${o.sub ? `<small>${o.sub}</small>` : ''}</span>${end}</${tag}>`;
}
const grp = (head, rows, foot, cls) => `<section>${head ? `<p class="grp-h">${head}</p>` : ''}<div class="grp${cls ? ' ' + cls : ''}">${rows.filter(Boolean).join('')}</div>${foot ? `<p class="fine">${foot}</p>` : ''}</section>`;
// Who the player is, as one card: the league's frame around the initial, the class, the day and the level, on the class's painting.
function pcard(link) {
  const P = S.program, kl = E.klass(E.ratings(S, 'now')), sx = S.season ? E.seasonXp(S, S.season.id, S.season.joined) : 0;
  const inner = `${cover(kl.art)}<i class="shade"></i>${avatar(S.name, 'big', E.tier(sx).name.toLowerCase())}<span class="who"><em>${kl.name}</em><b data-l10n-off>${esc(S.name)}</b><small>${hereOf(Math.min(today(), P.len))}${P.hold ? '' : ' · ' + stageOf(today())} · Level ${E.level(S.xp).n}</small></span>`;
  return link ? `<button class="pcard" data-act="page:profile" data-key="pcard" aria-label="Your profile">${inner}${ic('right')}</button>` : `<div class="pcard" data-key="pcard">${inner}</div>`;
}
// ----- your hero -----
// The player picks who is painted into the level scenes: the card on Today and every level-up show that hero.
// The faces are cut from the pull-up scene, where every hero looks at the viewer.
const faceBg = h => `background-image:url(${lvArt('bar', h)})`;
PAGES.face = () => {
  const me = S.settings.face || 1, n = E.level(S.xp).n;
  let grid = ''; for (let h = 1; h <= E.FACES; h++) grid += `<button class="facet${h === me ? ' picked' : ''}" data-act="facePick:${h}" data-key="face-${h}" role="radio" aria-checked="${h === me}" aria-label="Hero ${h}"><i class="face-img" style="${faceBg(h)}"></i>${ic('check')}</button>`;
  return `${phead('Your hero')}<div class="pbody settings face-page">
    <div class="face-show" data-key="face-show"><i class="face-art" data-key="face-art-${me}" style="background-image:url(${lvArt(lvScene(n), me)})"></i><i class="face-sh"></i><span class="face-lv">Level ${n}</span></div>
    <section><div class="faceg" role="radiogroup" aria-label="Your hero">${grid}</div><p class="fine">Your hero is painted into the card on Today and into every level-up.</p></section>
  </div>`;
};
acts.facePick = (t, h) => { h = Number(h); if (S.settings.face === h) return; S.settings.face = h; buzz('select'); touch(1, 1); commit(); };
const whoName = () => (VOICES.find(v => v[0] === voiceWho()) || VOICES[VOICES.length - 1])[1];
PAGES.settings = () => {
  const P = S.program, set = S.settings, sh = Shell, native = !!(sh && sh.native), files = !!(sh || filer), before = beforeRestore(), live = P.tasks.filter(x => !x.end).length;
  const install = !sh || native ? '' : sh.standalone ? srow({ key: 'inst', icon: 'check', name: 'Installed', sub: 'You opened this from your home screen.' })
    : sh.canInstall ? srow({ act: 'appInstall', icon: 'download', name: 'Install the app', sub: 'Puts Logged In on your home screen, full screen.', end: 'right' })
    : sh.ios ? srow({ key: 'inst', icon: 'share', name: 'Add it to your home screen', sub: 'In Safari, tap Share, then “Add to Home Screen”. It opens full screen and keeps its data longer.' })
    : srow({ key: 'inst', icon: 'download', name: 'Install from the browser menu', sub: 'Look for “Install app” or “Add to Home screen”.' });
  return `${phead('Settings')}<div class="pbody settings">
    ${S.sample ? `<button class="banner" data-act="newProgram" data-key="sample">${ic('eye')}<span><b>Sample journey.</b> None of this is yours yet.</span><em>Start my own ${ic('right')}</em></button>` : ''}
    ${pcard(true)}
    ${grp('Program', [
      srow({ act: 'page:tasks', icon: 'list', name: 'Your tasks', val: live, end: 'right' }),
      srow({ act: 'set:char', icon: 'sword', name: 'Character Mode', sw: !!P.char }),
      P.hard ? srow({ act: 'hardWhy', div: 1, icon: 'skull', hue: 'h-danger', name: 'Hard Mode', sub: `${P.pass ? 'Your pass was used on Day ' + P.pass + '. The next miss starts the run over.' : 'Your one pass is unused.'}${P.resets ? ' Resets so far: ' + P.resets + '.' : ''}`, val: 'On', end: 'lock', cls: 'hardrow' })
        : srow({ act: 'hardWhy', div: 1, icon: 'shield', hue: 'h-off', name: 'Hard Mode', val: 'Off', end: 'lock' }),
      S.past.length ? srow({ act: 'page:runs', icon: 'flag', name: 'Earlier runs', val: S.past.length, end: 'right' }) : '',
    ], P.hard ? 'Hard Mode cannot be switched off.' : 'Hard Mode can only be chosen when a program starts.')}
    ${grp('Sound and feel', [
      srow({ act: 'set:sound', icon: 'sound', name: 'Sound', sw: !!set.sound }),
      srow({ act: 'page:tap', icon: 'target', name: 'Tap sound', val: !set.sound || tapId() === 'off' ? 'Off' : (TAPS[tapId()] || TAPS.A)[0], end: 'right', cls: set.sound && tapId() !== 'off' ? 'on' : 'unlit' }),
      srow({ act: 'set:haptic', icon: 'hand', name: 'Vibration', sw: !!set.haptic }),
      srow({ act: 'page:voice', icon: 'mic', name: 'Spoken guidance', val: set.voice ? whoName() : 'Off', end: 'right', cls: set.voice ? 'on' : 'unlit' }),
    ], 'Sound is the ticks, chimes and the bell. It stays quiet when the phone is on silent.', 'h-pink')}
    ${grp('', [langRow()], '', 'h-plain')}
    <section>${saveOk ? '' : `<p class="aim bad">${ic('ban')}<span>${native ? 'This iPhone is not storing your progress. Make a backup file now.' : 'This browser is not letting the app save (private mode does that). Keep a backup.'}</span></p>`}
      <p class="grp-h">Your data</p><div class="grp h-lilac">
      ${srow({ act: 'page:backup', icon: 'download', name: 'Backup', val: backupWhen(), end: 'right', cls: backupAge() == null && !S.sample && today() >= 3 ? 'warm' : '' })}
      </div></section>
    ${sh && !native ? grp('App', [
      srow({ key: 'offl', icon: 'wifi', name: sh.offline ? 'Works offline' : 'Not kept offline yet', sub: sh.offline ? 'A copy of the app is kept on this device.' : 'The offline copy is made after the first full load.' }),
      install,
      sh.updateReady ? srow({ act: 'appUpdate', icon: 'bolt', name: 'A new version is ready', sub: 'Tap to switch to it.', end: 'right', cls: 'hot' })
        : srow({ act: 'appCheck', icon: 'refresh', name: 'Check for a new version', sub: sh.built ? 'This one is from ' + sh.built + '.' : 'Usually it updates by itself.' }),
    ], '', 'h-plain') : ''}
    ${grp('About', [
      srow({ act: 'page:privacy', icon: 'lock', name: 'Privacy', end: 'right' }),
      srow({ act: 'page:credits', icon: 'feather', name: 'Credits and licences', end: 'right' }),
      srow({ href: D.LEGAL.supportUrl, key: 'help', icon: 'heart', name: 'Help and contact', end: 'out' }),
    ], native ? 'Installed app. Everything is inside it, so it works without a connection. New versions arrive as app updates.' : '', 'h-plain')}
    ${set.shift || ui.open.lab ? grp('Lab', [
      srow({ act: 'lab:1', icon: 'hourglass', name: 'Skip to tomorrow', sub: 'Moves the app’s clock one day ahead. What is not done today counts as missed.' }),
      set.shift ? srow({ act: 'lab:0', icon: 'undo', name: 'Back to real time', sub: `The clock is ${plural(Math.round(set.shift / E.DAY), 'day')} ahead. Going back undoes everything since the first skip.`, cls: 'hot' }) : '',
    ], '', 'h-plain') : grp('', [srow({ act: 'fold:lab', icon: 'hourglass', name: 'Lab', end: 'right', cls: 'unlit' })], '', 'h-plain')}
    ${grp('', [srow({ act: 'page:startover', icon: 'refresh', hue: 'h-off', name: 'Start over', sub: 'Retake the questions, restart or erase.', end: 'right' })], '', 'h-plain')}
    <footer class="foot">${logo()}<b data-l10n-off>Logged In</b>${sh ? `<small>version ${sh.version}</small>` : ''}
      <p class="fine center">The pictures and words were made for this app; the quotes are from public-domain books.<br>Not medical advice. Check with a doctor before a new exercise plan.</p></footer>
  </div>`;
};
// Hard Mode cannot be changed here, and a row that looks like the others has to say so when it is touched.
acts.hardWhy = t => {
  buzz('select');
  const lock = t.querySelector('.end .ic'), foot = t.closest('section').querySelector('.fine');
  if (lock && lock.animate && !calm.matches) lock.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-2px)' }, { transform: 'translateX(2px)' }, { transform: 'translateX(-2px)' }, { transform: 'translateX(0)' }], { duration: 240 });
  if (foot && foot.animate) foot.animate([{ color: 'var(--ink)' }, { color: 'var(--dim)' }], { duration: 900, easing: 'ease-out' });
};
const factRow = (key, name, val) => `<div class="rowbtn static fact" data-key="pf-${key}"><span><b>${name}</b></span><span class="end"><em>${val}</em></span></div>`;
PAGES.profile = () => {
  const P = S.program, L = E.level(S.xp), paused = E.pausedDays(P);
  return `${phead('Profile')}<div class="pbody settings">
    ${pcard(false)}
    <section><div class="grp"><label class="rowbtn namerow" data-key="pf-name"><span><b>Name</b></span><input class="namein" data-in="sName" maxlength="20" value="${esc(S.name)}" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="done" data-enter="nameDone" aria-label="Name"></label></div>
      <p class="fine">The name on your card, in the league table and on a friend code.</p></section>
    ${grp('', [srow({ act: 'page:face', lead: `<i class="stile lg face-dot" style="${faceBg(S.settings.face)}"></i>`, name: 'Your hero', sub: 'Painted into your card and every level-up.', end: 'right', cls: 'two' })])}
    ${grp('This run', [
      factRow('start', (P.arc || 1) > 1 ? `Arc ${P.arc}${P.hold ? ', a Hold,' : ''} started` : 'Started', longDate(P.start)),
      E.onRoad(P) && !P.grad ? factRow('end', 'Ends when the tenth chapter does', 'No last day') : factRow('end', P.hold ? 'Rolls on by itself' : 'The road is walked', longDate(E.dateOf(S, P.len))),
      paused ? factRow('paused', 'Paused in this arc', plural(paused, 'day')) : '',
      factRow('four', 'A new day starts', '4:00'),
    ])}
    ${grp('So far', [
      factRow('lvl', 'Level', L.n),
      factRow('xp', 'XP', fmt(S.xp)),
      factRow('best', 'Best streak', plural(S.best, 'day')),
      srow({ act: 'page:rating', key: 'pf-rating', name: 'Your rating', end: 'right', cls: 'fact' }),
    ])}
  </div>`;
};
acts.nameDone = t => t.blur();
PAGES.tasks = () => {
  const P = S.program, t = today(), edit = E.canEdit(S);
  return `${phead('Your tasks')}<div class="pbody settings">
    ${grp('', [
      ...P.tasks.filter(x => !x.end).map(x => srow({ act: edit ? `sheet:edit:${x.id}` : '', key: 'tk-' + x.id, lead: `<i class="stile lg" style="--hue:${STAT_HUE[(STAT[topStat(E.H(x).stat)] || STAT.dis).hue]}">${cover(taskArt(x))}</i>`, name: esc(E.title(x, Math.min(t, P.len))), sub: `${E.freqText(x)} · ${E.DIFF[x.diff]}${(x.start || 1) > t ? ' · opens on Day ' + x.start : ''}`, end: edit ? 'edit' : 'lock', cls: edit ? 'two' : 'two locked' })),
      edit ? srow({ act: 'sheet:add', lead: `<i class="stile lg plus">${ic('plus')}</i>`, name: 'Add a task', sub: 'From the list, or write your own.', cls: 'two add' }) : '',
    ], edit ? 'A change counts from today. The days already played stay as they were.' : P.hard ? 'In Hard Mode the tasks are fixed for the whole run.' : '')}
  </div>`;
};
PAGES.runs = () => {
  const WHY = { new: 'replaced by a new program', hard: 'reset by Hard Mode', restart: 'restarted', done: 'completed' };
  return `${phead('Earlier runs')}<div class="pbody settings">
    ${S.past.length ? grp('', S.past.slice().reverse().map((x, i) => { const k = S.keeps.find(y => y.id === x.id); return srow({ act: k ? 'keepOpen:' + k.id : '', key: 'run-' + i, icon: k ? 'crown' : 'flag', hue: k ? '' : 'h-off', name: `${(x.arc || 1) > 1 ? `Arc ${x.arc}${x.hold ? ' · Hold' : ''} · ` : ''}${runSpan(x)}`, sub: `Reached Day ${Number(x.day) || 1} · ${plural(Number(x.tasks) || 0, 'task')} · best streak ${Number(x.best) || 0}${x.hard ? ' · Hard Mode' : ''} · ${esc(WHY[x.why] || String(x.why))}`, end: k ? 'right' : '', cls: 'two' }); }), 'A run that reached its last day keeps a keepsake you can open.') : empty('flag', 'No earlier runs', 'A run you restart or replace is kept here.')}
  </div>`;
};
// The voice of the guided sessions: on or off, then who speaks. The row picks; the round button plays a sample.
PAGES.voice = () => {
  const on = !!S.settings.voice, who = voiceWho(), list = clipsOn() ? VOICES : VOICES.filter(v => v[0] === 'device');
  return `${phead('Spoken guidance')}<div class="pbody settings">
    ${grp('', [srow({ act: 'set:voice', icon: 'mic', name: 'Spoken guidance', sw: on })], speech || CLIPS ? 'A voice reads each line of a guided session. The lines are shown as well.' : 'This browser has no voice, so the lines are shown instead.', 'h-pink')}
    <section class="${on ? '' : 'dimmed'}"><p class="grp-h">Voice</p><div class="grp h-pink" role="radiogroup">
      ${list.map(v => `<div class="rowbtn vrow two${who === v[0] ? ' picked' : ''}" data-key="v-${v[0]}"><button class="vplay${ui.preview === v[0] ? ' playing' : ''}" data-act="voicePlay:${v[0]}" data-key="vp-${v[0]}" style="--dur:${(CLIPS && CLIPS[v[0] + '-hello']) || 3}s" aria-label="Play ${v[1]}’s sample"${on ? '' : ' disabled'}><svg class="vring" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18.250"/></svg>${ic('play')}<i class="stopsq"></i></button><button class="vpick" data-act="voicePick:${v[0]}" role="radio" aria-checked="${who === v[0]}"${on ? '' : ' disabled'}><span><b>${v[1]}</b><small>${v[2]}</small></span></button><span class="end">${ic('check')}</span></div>`).join('')}
    </div><p class="fine">${clipsOn() ? 'Maren and Edmund are voices made for this app. They play even when the phone is on silent, and other audio pauses while a session runs.' : L10N.mute ? 'This phone has no voice for this language, so the lines are shown without one. A voice can be added in the phone’s settings, under Accessibility, Spoken Content.' : CLIPS ? 'The two recorded voices of the guided sessions speak English. In another language your phone’s own voice reads the lines.' : 'The voice comes from this device.'}</p></section>
  </div>`;
};
// The tap sound: which touch the app's keys make, and how present it is. A row picks it and plays it at once; the keys under
// the list are the app's own, so it is heard the way it will be used. Step, count and undo are made from the same recipe.
PAGES.tap = () => {
  const set = S.settings, id = tapId(), vol = set.tapVol || 1, on = !!set.sound;
  const TAG = { A: 'Dry, no pitch', B: 'Bright', C: 'Warm', D: 'Playful', E: 'Most character', F: 'Dark and soft', G: 'Musical', H: 'The shortest', note: 'The click before', off: 'Touch only' };
  const tile = (k, name, sub) => `<button class="tapt${id === k ? ' picked' : ''}" data-act="tapPick:${k}" data-key="tap-${k}" role="radio" aria-checked="${id === k}" aria-label="${name}. ${sub}"${on ? '' : ' disabled'}><b>${name}</b><small>${TAG[k]}</small>${ic('check')}</button>`;
  return `${phead('Tap sound')}<div class="pbody settings">
    ${on ? '' : `<p class="aim">${ic('sound')}<span>Sound is switched off in Settings, so nothing plays here.</span></p>`}
    <section class="${on ? '' : 'dimmed'}"><div class="tapg" role="radiogroup" aria-label="Tap sound">${Object.keys(TAPS).map(k => tile(k, TAPS[k][0], TAPS[k][1])).join('')}${tile('off', 'Off', 'No sound on a tap. The touch you feel stays.')}</div></section>
    <section class="${on && id !== 'off' ? '' : 'dimmed'}"><p class="grp-h">How present</p><div class="seg2 three" role="radiogroup" aria-label="How present">${TAP_VOL.map(v => `<button class="${vol === v[0] ? 'on' : ''}" data-act="tapVol:${v[0]}" role="radio" aria-checked="${vol === v[0]}"${on && id !== 'off' ? '' : ' disabled'}>${v[1]}</button>`).join('')}</div></section>
    <section class="${on && id !== 'off' ? '' : 'dimmed'}"><p class="grp-h">Try it</p><div class="taptry">
      <button class="key cr" data-act="tapTry:tap">Tap</button>
      <div class="stepper" role="group" aria-label="Step"><button data-act="tapTry:down" aria-label="Less">${ic('minus')}</button><b data-key="tapn">${ui.tapN || 5}</b><button data-act="tapTry:up" aria-label="More">${ic('plus')}</button></div>
      <button class="key" data-act="tapTry:undo">${ic('undo')} Undo</button>
      <button class="key wide${ui.tapRun ? ' busy' : ''}" data-act="tapTry:ten" data-key="tapten">Ten in a row</button>
    </div><p class="fine">A step is the same sound a little lower, a count is firmer, and an undo is two that fall. All of them stay quiet when the phone is on silent.</p></section>
  </div>`;
};
acts.tapPick = (t, k) => { S.settings.tap = k; commit(); touch(1, 1); buzz('select'); };
acts.tapVol = (t, v) => { S.settings.tapVol = Number(v); commit(); sfx.tap(); };
// Ten taps at the pace of real use, uneven on purpose: a sound that is pleasant once can be tiring the tenth time.
acts.tapTry = (t, k) => {
  if (k === 'tap') sfx.tap();
  else if (k === 'undo') { sfx.undo(); buzz('select'); }
  else if (k === 'ten') { if (ui.tapRun) return; ui.tapRun = true; render(); let at = 0; for (const gap of [0, 260, 180, 340, 220, 150, 400, 240, 190, 310]) { at += gap; setTimeout(() => sfx.tap(), at); } setTimeout(() => { ui.tapRun = false; render(); }, at + 200); }
  else { ui.tapN = clamp((ui.tapN || 5) + (k === 'up' ? 1 : -1), 0, 99); sfx.step(); buzz('select'); render(); }
};
acts.voicePick = (t, id) => { if (voiceWho() === id) return; S.settings.voiceWho = id; buzz('select'); commit(); };
acts.voicePlay = (t, id) => { if (ui.preview === id) previewStop(); else previewPlay(id); };
// The small print, from the same text the site's pages are written from (D.LEGAL).
const legalBody = list => list.map(([h, ps]) => `<section class="legal"><h2>${h}</h2>${ps.map(t => `<p>${t}</p>`).join('')}</section>`).join('');
PAGES.privacy = () => `${phead('Privacy')}<div class="pbody"><p class="sub">Last updated ${D.LEGAL.updated}.</p>${legalBody(D.LEGAL.privacy)}
  <section class="legal"><h2>Contact</h2><p>Questions about this policy go through <a href="${D.LEGAL.supportUrl}" target="_blank" rel="noopener">the support page</a>.</p><p class="fine">The same policy is published at ${D.LEGAL.privacyUrl.replace('https://', '')}</p></section></div>`;
PAGES.credits = () => `${phead('Credits')}<div class="pbody">${legalBody(D.LEGAL.credits)}</div>`;
ins.sName = t => { S.name = t.value.slice(0, 20).trim() || 'Player'; save(); render(); };   // the card above the field shows the name as it is typed
// Every switch answers the thumb, both ways: a soft tap and a touch. Sound and vibration introduce themselves when they come on.
acts.set = (t, k) => {
  if (k === 'char') { S.program.char = !S.program.char; sfx.tap(); buzz('select'); commit(); return; }
  S.settings[k] = !S.settings[k];
  if (k === 'voice' && !S.settings.voice) previewStop();
  commit();
  if (k === 'sound' && S.settings.sound) sfx.done(); else sfx.tap();
  buzz(k === 'haptic' && S.settings.haptic ? 'tick' : 'select');
};
acts.restartRun = () => ask({ icon: 'flag', tone: 'red', title: 'Restart from Day 1?', lost: 'The same program starts again today.', kept: 'Your XP, level and achievements stay.', yes: 'Restart', run: () => {
  stopTools(); E.restart(S, now()); ui.pages = []; ui.day = 0; ui.tab = 'home'; ui.seen = 0; commit(); sfx.clear();
  toast(`${ic('flag')} Day 1 again. Your XP, level and achievements stay.`, 'good', 3600);
} });

// ----- backup -----
// The page says when a backup file last left the app, and nothing more: the app cannot see where the file was put, so it
// never says "safe". The date is written only when a file was handed over, never for a copied text (DES-47, QA-14, QA-18).
const PHONE = Shell && Shell.native ? 'this iPhone' : 'this device';
// A date the other languages can write their own way: "Wed 18 Mar" this year, "18 Mar 2025" before it.
const dayMon = key => (E.noon(key).getFullYear() === new Date().getFullYear() ? dateText(key) : longDate(key));
// Days since the last backup file; null when there is none or its date cannot be right.
const backupAge = () => { const r = realSave(), k = r && r.settings.backupAt; if (!k) return null; const d = E.diffDays(E.dayKey(Date.now()), k); return d < 0 ? null : d; };
const backupWhen = () => { const a = backupAge(); return a == null ? 'Never' : a === 0 ? 'Today' : dayMon(realSave().settings.backupAt); };
const sumOf = (s, at) => ({ name: s.name, day: clamp(E.today(s, at), 1, s.program.len), level: E.level(s.xp).n, xp: s.xp });
PAGES.backup = () => {
  const r = realSave(), files = !!(Shell || filer), age = backupAge(), me = sumOf(r, Date.now() + (r.settings.shift || 0)), before = beforeRestore(), state = age == null ? 'never' : age <= 7 ? 'fresh' : age <= 30 ? 'half' : 'old';
  return `${phead('Backup')}<div class="pbody backup" data-key="bk">
    ${saveOk ? '' : `<p class="aim bad">${ic('ban')}<span>${Shell && Shell.native ? 'This iPhone is not storing your progress. Make a backup file now.' : 'This browser is not letting the app save (private mode does that). Keep a backup.'}</span></p>`}
    <div class="bkcard ${state}" data-key="bkcard-${r.settings.backupAt || 'none'}"><i class="bkmark"><svg class="bkring" viewBox="0 0 48 48" aria-hidden="true"><circle class="t" cx="24" cy="24" r="21"/><circle class="a" cx="24" cy="24" r="21" pathLength="100"/></svg>${ic(age == null ? 'download' : 'check')}</i>
      <div><h2>${S.sample ? 'Sample journey' : age == null ? 'No backup file yet' : age === 0 ? 'Backup file made today' : 'Backup file made ' + dayMon(r.settings.backupAt)}</h2>
      <p>${S.sample ? 'Nothing of yours to back up yet.' : `<span data-l10n-off>${esc(me.name)}</span> · Day ${me.day} · Level ${me.level} · ${fmt(me.xp)} XP`}</p></div></div>
    ${S.sample ? '' : files ? `<button class="key or big${ui.bkBusy ? ' busy' : ''}" data-act="backupSave" data-key="bk-save">${ic('download')}Back up now</button>` : `<button class="key or big" data-act="backupCopy" data-key="bk-copy">${ic('copy')}Copy the backup as text</button>`}
    ${ui.bkNote ? `<p class="aim${ui.bkNote[1] ? ' bad' : ''}" data-key="bk-note">${ic(ui.bkNote[1] ? 'ban' : 'info')}<span>${ui.bkNote[0]}</span></p>` : ''}
    <p class="fine">There are no accounts, so a backup file is the only other copy of your progress. Keep it in Files or iCloud Drive. Journal photos are not in it.${r !== S ? ' While the Lab’s clock is ahead, a backup holds your progress from before the first skip.' : ''}</p>
    <div class="grp h-lilac">
      ${srow({ act: 'restoreFile', icon: 'upload', name: 'Restore from a backup', sub: 'You see what is in it before anything changes.', end: 'right' })}
      ${before ? srow({ act: 'unrestore', icon: 'undo', name: 'Undo the last restore', sub: `Brings back ${esc(before.name)}, Day ${runDay(before, Date.now())}, level ${E.level(before.xp).n}.` }) : ''}
    </div>
    <div class="grp h-plain">
      ${srow({ act: 'fold:bkways', key: 'bkways', icon: 'dots', hue: 'h-off', name: 'Other ways', sub: 'A backup as text, for where a file cannot go.', end: ui.open.bkways ? 'down' : 'right' })}
      ${ui.open.bkways ? (S.sample || !files ? '' : srow({ act: 'backupCopy', icon: 'copy', hue: 'h-off', name: 'Copy the backup as text' })) + srow({ act: 'restore', icon: 'edit', hue: 'h-off', name: 'Restore from pasted text', end: 'right' }) : ''}
    </div>
  </div>`;
};
const backupName = () => { const r = realSave(), d = new Date(); return `Logged-In-Day${clamp(E.today(r, Date.now() + (r.settings.shift || 0)), 1, r.program.len)}-${d.getDate()}${MON[d.getMonth()]}${d.getFullYear()}.json`; };
// The day a file left the app, written into the save that is really the player's (the one kept aside while the Lab is ahead).
function backupDone() { const k = E.dayKey(Date.now()); S.settings.backupAt = k; labSave.set('backupAt', k); commit(); }
// The backup as a file where one can be saved, and always as text: copied, or shown to be copied by hand.
acts.backupSave = async () => {
  if (ui.bkBusy) return;                           // one share sheet at a time
  ui.bkBusy = true; ui.bkNote = null; render();
  const viewer = !!filer || !!(Shell && Shell.native), name = backupName(), how = await saveFile(name, backupText());
  ui.bkBusy = false;
  if (how === 'saved') { backupDone(); buzz('success'); sfx.done(); if (!onTop('backup')) toast(`${ic('download')} ${viewer ? 'Backup file handed over.' : `<span>Saved as <b data-l10n-off>${esc(name)}</b></span>`}`, 'good', 3600); }
  else if (how === 'copied') ui.bkNote = ['The backup was copied as text. Paste it into a note to keep it; no file was made.', 0];
  else if (how === 'wait') ui.bkNote = ['One moment, then try again.', 0];
  else if (how === 'failed') { const still = !!(Shell || filer); ui.bkNote = [still ? 'A file could not be made here. Copy the backup as text instead, under Other ways.' : 'A file cannot be made here. Copy the backup as text instead.', 1]; if (still) ui.open.bkways = true; sfx.bad(); }
  render();
};
acts.backupCopy = async () => {
  const text = backupText();
  if (!(await copyText(text, 'Backup copied. Paste it into a note to keep it.'))) openSheet('bktext', { text });
};
SHEETS.bktext = p => `<div class="sh-body bk">
  <h2 class="sh-h">Your backup</h2>
  <p class="mtext">Select all of the text in the box, copy it, and paste it into a note to keep it.</p>
  <textarea class="field area raw" id="bk-out" rows="6" readonly spellcheck="false">${esc(p.text)}</textarea>
  <button class="key or big" data-act="bkSelect">${ic('copy')}Select all of it</button>
</div>`;
acts.bkSelect = () => { const f = $('#bk-out'); if (!f) return; f.focus(); f.select(); try { f.setSelectionRange(0, f.value.length); } catch (e) {} };
acts.lab = (t, k) => {
  const go = () => {
    if (k === '0') { const was = labSave.take(); if (was) { was.settings.shift = 0; S = was; } else S.settings.shift = 0; ui.pages = ui.pages.filter(p => p.id === 'settings'); }
    else { if (!S.settings.shift) labSave.keep(); S.settings.shift = (S.settings.shift || 0) + E.DAY; }
    const ev = E.settle(S, now()); ui.day = 0; ui.seen = E.today(S, now()); commit(); sfx.step();
    toast(k === '0' ? `${ic('clock')} Back to real time. Everything is as it was before the skip.` : `${ic('hourglass')} It is now ${dateText(E.dayKey(now()))}.`, '', 2600);
    afterSettle(ev);
  };
  if (k !== '0' && !S.sample) ask({ icon: 'hourglass', tone: 'plain', title: 'Skip to tomorrow?', lost: 'Unfinished tasks will count as missed.', kept: 'Going back to real time undoes it.', yes: 'Skip a day', run: go }); else go();
};
// ----- start over: three ways, the mildest first -----
PAGES.startover = () => `${phead('Start over')}<div class="pbody startover">
  <p class="sub">Three ways to begin again, the mildest first.</p>
  <button class="socard" data-act="newProgram">${tile('edit', 'h-off')}<span><b>Retake the questions</b><small>A new program from your answers. This run moves to Earlier runs.</small></span>${ic('right')}</button>
  <button class="socard warm" data-act="restartRun">${tile('flag')}<span><b>Restart from Day 1</b><small>The same program again. Your XP, level and achievements stay.</small></span>${ic('right')}</button>
  <button class="socard red" data-act="wipe">${tile('trash', 'h-danger')}<span><b>Erase everything</b><small>Removes the journey, the journal and its photos from ${PHONE}.</small></span>${ic('right')}</button>
</div>`;
acts.backupFirst = () => { closeSheet(); openPage('backup'); };
acts.wipe = () => {
  const r = realSave(), me = sumOf(r, Date.now() + (r.settings.shift || 0));
  ask({ icon: 'trash', tone: 'hold', title: 'Erase everything?', lost: `<b>Day ${me.day}, level ${me.level}, ${fmt(me.xp)} XP</b>, the journal and its photos will be removed from ${PHONE}. This cannot be undone.`,
    extra: S.sample || backupAge() === 0 ? '' : `<button class="key big" data-act="backupFirst">${ic('download')}Back up first</button>`, yes: 'Hold to erase', run: wipeNow });
};
// Everything that runs is stopped and the first screen is drawn before anything is waited for, so nothing can save or
// sound in between (QA-16).
async function wipeNow() {
  buzz('penalty'); stopTools(); ui.queue = [];
  try { localStorage.removeItem(KEY); localStorage.removeItem(BEFORE); localStorage.removeItem(BEFORE_OF); } catch (e) {}
  labSave.drop();
  S = null; ui.pages = []; ui.sheet = null; ui.tab = 'home'; ui.day = 0; ui.seen = 0; ui.bkNote = null; ui.ob = obNew(); el.view.scrollTop = 0; render();
  await photos.wipe();
  try { if (Shell && Shell.forget) await Shell.forget(); } catch (e) {}       // the native app's second copy of the save
  toast(`Everything on ${PHONE} was erased.`);
}
acts.appInstall = async () => { if (Shell) { const ok = await Shell.install(); if (ok) toast(`${ic('check')} Installed.`, 'good'); render(); } };
acts.appUpdate = () => { if (Shell) Shell.update(); };
acts.appCheck = async t => {
  if (!Shell) return;
  t.classList.add('busy');
  const r = await Shell.check();
  t.classList.remove('busy'); render();
  toast(r === 'ready' ? `${ic('bolt')} A new version is ready.` : r === 'current' ? `${ic('check')} You have the newest version.` : r === 'offline' ? 'You seem to be offline.' : 'This browser keeps no offline copy, so it always loads the newest version.', r === 'ready' || r === 'current' ? 'good' : '');
};
