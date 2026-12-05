// ---------- Today: the day counter, the board of tasks, and everything a task can do ----------
const viewDay = () => { const P = S.program, t = today(); return clamp(ui.day || t, 1, P.len); };
const isToday = () => viewDay() === today();

// The coach line says the player's name before the first task of the day, at the time of day it is. Not for the default
// name or the sample journey.
function hello() {
  const n = String(S.name || '').trim(); if (!n || n === 'Player' || S.sample) return '';
  const h = new Date(now()).getHours();
  return h >= 4 && h < 12 ? `Morning, ${esc(n)}. ` : h >= 12 && h < 17 ? `Afternoon, ${esc(n)}. ` : h >= 17 && h < 22 ? `Evening, ${esc(n)}. ` : `Still up, ${esc(n)}? `;
}
function sayLine(day, t, n, done) {
  const P = S.program;
  if (day > t) return `Day ${dayNo(P, day)} is ${plural(day - t, 'day')} away. This is what it will ask of you.`;
  if (day < t) return `${dateText(E.dateOf(S, day))} · ${done} of ${n} done${S.days[day] && S.days[day].bonus ? ' · board cleared' : E.repaired(S, day) ? ' · mended' : E.restDay(S, day) ? ' · rest day' : E.kept(S, day) ? ' · streak kept' : n && E.mendable(S, t) && day === t - 1 ? ' · can still count' : n && E.kept(S, day) === false ? ' · fell short' : ''}`;
  if (!n) return 'Nothing is scheduled today. Rest counts too.';
  // Yesterday fell short and today can still mend it: that is the one thing to say.
  if (E.mendable(S, t)) { const need = E.mendNeed(S, t); return `<span class="mend">${ic('undo')}<b>${Math.min(done, need)} of ${need}</b></span> Do ${need} of today’s ${n} and yesterday counts again.`; }
  if (done >= n) return 'Board cleared. The next day starts at 4:00.';
  if (E.inBack(P, t) && !done) return `Welcome back${S.name && S.name !== 'Player' && !S.sample ? ', ' + esc(S.name) : ''}. A lighter board today, and a little more each day until it is whole.`;
  // At a boss's place the day is a try: that is the one thing to say before the first task.
  const w = P.char ? placeOf(t) : null;
  if (!done && w && w.road && w.atBoss && !w.end) return hello() + `${esc(w.boss.name)} stands here. Two tasks today is a try.`;
  if (!done) return hello() + (day === 1 && (P.arc || 1) === 1 ? 'Day 1 is light on purpose. Start with the easiest one.' : P.hold ? `Two done keeps the streak.${restLeft(t) ? ' This week’s free rest day is still unused.' : ''}` : 'Start with the easiest one. Two done keeps the streak.');
  if (done === 1 && n > 1) return 'One down. One more locks in the streak.';
  return `Streak is safe. ${n - done} to go for a clean board.`;
}
// In a Hold: whether this 7-day block still has its free rest day.
function restLeft(t) { const P = S.program; if (!P.hold || P.hard) return false; for (let d = E.blockStart(P, t); d < t; d++) if (E.restDay(S, d)) return false; return true; }
// The state of a day as one mark (the streak sheet draws them): c a cleared board, k a kept streak, m a miss, p a miss
// that today can still mend, z a free rest day, r a day that asked for nothing, n today (h while paused), f a day to come.
function tickOf(d, t) {
  if (d > t) return 'f';
  if (d === t) return E.paused(S, now()) ? 'n h' : 'n';
  if (S.days[d] && S.days[d].bonus) return 'c';
  const k = E.kept(S, d);
  return k ? 'k' : k === false ? (d === t - 1 && E.mendable(S, t) ? 'p' : 'm') : E.restDay(S, d) ? 'z' : 'r';
}
// The streak of one task on its card: the bare number from 2 (sessions of this task in a row, so never "days"). It waits,
// unlit, until today's is done, then lights. From 7 it takes the sheen, from half an arc (35) a glow, and on the day it passes the task's
// old best it carries a small star.
function tstreak(n, lit, best) {
  if (n < 2) return '';
  return `<span class="tst${lit ? ' lit' : ''}${n >= E.LEN / 2 ? ' r33' : n >= 7 ? ' r7' : ''}" aria-label="Streak: ${n} in a row${best ? ', a new best' : ''}">${ic('flame')}<b>${n}</b>${best ? ic('star') : ''}</span>`;
}
// The habit today's Crossroads dares, while the dare is open.
const dareOn = t => { const o = S.program.char ? E.stay(S, t) : null; return o && o.kind === 'cross' && !o.got && !o.no ? o.dare.id : null; };
// The card of one task, a quest window: dark glass with lit corners in the colour of the stat it builds, the task's painting on
// the right under a shade. Three rows and a key, each fact in one place and no pills: the stat (and how often the task comes,
// a Dare while today's Crossroads dares it) with what it pays on the right, in gold once earned, or how a day that is over
// ended; the title; a gauge of ten segments with the amount so far and the task's own run. The key fills from the bottom as an
// amount is logged and turns to first light when the task is cleared.
function taskCard(x, day, t) {
  const tk = x.t, s = x.s, id = tk.id, live = day === t, d = Math.min(day, t), st = E.taskStreak(S, id, d), e = E.entry(S, d, id), prog = E.progressText(tk, day, s.v);
  const state = s.st === 'done' ? 'Done' : s.st === 'skip' ? 'Skipped' : day < t ? 'Missed' : '', sk = STAT[topStat(E.H(tk).stat)] || STAT.dis, run = tstreak(st, s.st === 'done', !!(e && e.nb));
  const pct = s.st === 'done' ? 1 : clamp(s.pct || 0, 0, 1), lit = s.st === 'done' ? 10 : pct > 0 ? Math.max(1, Math.floor(pct * 10)) : 0, title = esc(E.title(tk, day));
  const right = s.st === 'skip' || (day < t && s.st !== 'done') ? `<span class="qx st">${state}</span>` : day >= t ? `<b class="qx">+${E.XP[tk.diff]} XP</b>` : `<span class="qx st">${state}</span>`;
  const gauge = day <= t && (prog || s.st === 'done') ? `<span class="qseg" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i${i < lit ? ' class="on"' : ''}></i>`).join('')}</span>${prog ? `<small>${prog}</small>` : ''}` : '';
  const key = live ? (s.st === 'skip' ? `<button class="check back" data-act="unskip:${id}" aria-label="Put back">${ic('undo')}</button>`
      : `<button class="check" data-act="tick:${id}" aria-label="${s.st === 'done' ? 'Undo' : 'Done'}: ${title}" aria-pressed="${s.st === 'done'}" style="--p:${pct.toFixed(4)}"><i class="fill" aria-hidden="true"></i>${ic('check')}</button>`)
    : `<span class="check ro">${ic(day > t ? 'lock' : s.st === 'done' ? 'check' : s.st === 'skip' ? 'ban' : 'x')}</span>`;
  return `<article class="task ${s.st}${live ? '' : ' ro'}${day < t && s.st === 'todo' ? ' miss' : ''}${live && ui.settling.has(id) && s.st === 'done' ? ' hit' : ''}" data-key="task-${id}" data-id="${id}" style="--sc:${STAT_HUE[sk.hue]}">
    ${live && s.st === 'todo' ? `<div class="task-acts"><button class="ta d" data-act="tick:${id}" tabindex="-1">${ic('check')}Done</button><button class="ta s" data-act="skip:${id}" tabindex="-1">${ic('ban')}Skip</button></div>` : ''}
    <div class="task-in" data-act="task:${id}"${live && s.st === 'todo' ? ' data-swipe' : ''} role="button" tabindex="0">
      ${pic(taskArt(tk))}<i class="shade"></i><i class="scan" aria-hidden="true"></i><i class="sheen" aria-hidden="true"></i><i class="qc a" aria-hidden="true"></i><i class="qc b" aria-hidden="true"></i>
      <div class="task-txt">
        <p class="qh"><span class="qs">${ic(sk.icon)}<span>${sk.name}</span>${tk.freq < 7 ? `<span class="qq">${E.freqText(tk)}</span>` : ''}</span>${live && dareOn(t) === id ? `<span class="qd">${ic('fork')}<span>Dare</span></span>` : ''}${right}</p>
        <h3>${title}</h3>
        ${gauge || run ? `<div class="qg">${gauge}${run}</div>` : ''}
      </div>
      ${key}
    </div>
  </article>`;
}
// The two small tiles under the day: the shadow of the day and the card of the day.
function rail(t) {
  const P = S.program, b = P.char ? E.battle(S, t) : null, c = E.card(S, now(), false);
  const foe = !b ? '' : E.hidden(S, t) ? mistTile() : b.quiet ? placeTile(b, t) : `<button class="tile foe${b.won ? ' won' : ''}${b.foe.boss ? ' boss' : ''}${b.foe.long ? ' long' : ''}" data-act="page:hero" data-key="tile-foe">${foeArt(b.foe, 'mini')}<span><small>${b.foe.boss ? `Boss<i> ${b.foe.n} of ${D.BOSSES.length}</i>` : b.foe.long ? 'Long shadow' : '<i>Today’s </i>shadow'}</small><b>${esc(b.foe.name)}</b>${b.won ? `<em>${ic('check')}Defeated</em>` : `<span class="hp">${meter(b.hp / 100)}<i>${b.hp} HP</i></span>`}</span></button>`;
  const card = `<button class="tile card${c.drawn ? ' drawn r-' + c.rarity.id : ''}" data-act="card" data-key="tile-card"><i class="cardback">${c.drawn ? ic(STAT[c.quote.s].icon) : ic('cards')}</i><span><small>Card<i> of the day</i></small><b>${c.drawn ? esc(c.rarity.name) + ' · ' + STAT[c.quote.s].name : 'Tap to draw'}</b><em class="q"><span>${c.drawn ? esc(c.quote.who) : 'Some are rare<i>.</i>'}</span></em></span></button>`;
  return `<div class="rail${b ? '' : ' one'}">${foe}${card}${roadStrip(t)}</div>`;
}

// Each stat's colour for small text and marks on the plum ground (Strength's red and Wisdom's violet are lifted).
const STAT_HUE = { bl: 'var(--bl)', cy: 'var(--cy)', rd: 'var(--st-rd)', gr: 'var(--gr)', pu: 'var(--st-pu)' };

// The card comes in when the page is new (the first draw), never when Today is drawn again.
let boardKey = null, boardAt = 0;
function boardEnter(k) { if (k !== boardKey) { boardKey = k; boardAt = performance.now(); } return performance.now() - boardAt < 900; }
// ----- the player card -----
// The top of Today is the player's own card (the owner, 4 Dec 2026: "i want to see the playercard style (add insight somewhere
// there too) on the todays page as well. but make sure to make it much more cooler"; he picked the two-sided card). The front
// is who they are: the painting of their level (a new one every five levels), class and level, their name, the way to the
// next level and their rating, with the streak, all XP (where flying XP lands) and the achievements. A tap on the card turns
// it over to Insight: how much of the last two weeks was kept, a bar a day, the five stats, the strongest day and the task
// that gets away, and the way to the whole of Insight. The card is who the player is now, the same on every day; under it,
// the day: what is next (or how the day went) with a bar for each task. A tick, another day or another tab turns it back.
// Paused, the card dims and its line says how far the pause has come (`still`).
const KEEP_FROM = 3;                                             // Insight speaks once this many days have been counted
function hcard(day, t, still) {
  const P = S.program, L = E.level(S.xp), r = E.ratings(S, 'now'), r0 = E.ratings(S, 'day1'), kl = E.klass(r), here = placeOf(day);
  const who = String(S.name || '').trim(), title = who || kl.name, size = title.length > 12 ? ' xl' : title.length > 9 ? ' l' : title.length > 6 ? ' m' : '';
  const ov = E.overall(r), up = ov - E.overall(r0), streak = E.streak(S, t), ach = Object.keys(S.ach).length, num = here.road ? here.step : dayNo(P, day);
  if (ui.hcDay !== day) { ui.hcDay = day; ui.hcTurned = false; }
  const turned = !still && !!ui.hcTurned, first = boardEnter('hc:' + P.id);
  // The last two weeks, up to yesterday: today is still being played, so its open tasks are not misses yet.
  const bars = []; let kept = 0, due = 0;
  for (let d = Math.max(1, t - 14); d < t; d++) { const ts = E.tasksOn(S, d), k = ts.filter(x => E.status(S, d, x).st === 'done').length; kept += k; due += ts.length; bars.push(ts.length ? k / ts.length : null); }
  while (bars.length < 14) bars.unshift(undefined);
  const counted = bars.filter(v => v != null).length, speaks = counted >= KEEP_FROM && due > 0, pct = speaks ? Math.round(kept / due * 100) : null;
  const ra = E.rates(S, t), WDN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const wd = ra.weekdays.map((v, i) => [v, i]).filter(x => x[0] != null), hi = speaks && wd.length >= 3 ? wd.reduce((a, b) => (b[0] > a[0] ? b : a)) : null;
  const away = speaks && ra.worst && ra.best && ra.worst.rate < ra.best.rate - .1 ? ra.worst : null, ideas = E.suggestions(S, t).length;
  const spark = bars.map(v => `<i class="${v === undefined ? 'nd' : v == null ? 'na' : v >= 1 ? 'all' : ''}" style="--v:${v == null ? .1 : Math.max(.14, v).toFixed(2)}"></i>`).join('');
  const stats = D.STATS.map(s => `<div class="hc-st h-${s.hue}"><p>${ic(s.icon)}<b>${r[s.id]}</b></p><i style="--p:${(r[s.id] / 99).toFixed(3)}"></i><small>${s.short}</small></div>`).join('');
  const where = still ? `<h1 class="day"><span>${here.road ? 'Step' : 'Day'}</span> <b data-roll="${num}" data-keep>${num}</b> <em>${still}</em></h1>`
    : `<h1 class="day"><span>${here.road ? 'Step' : 'Day'}</span> <b data-roll="${num}" data-keep>${num}</b> <em>${P.hold ? 'Hold' : `${(P.arc || 1) > 1 ? `Arc ${P.arc} · ` : ''}${here.road ? stageOf(day) : 'of ' + P.len}`}</em></h1>`;
  const off = turned ? ' inert aria-hidden="true"' : '', boff = turned ? '' : ' inert aria-hidden="true"';
  return `<div class="hcard${turned ? ' turned' : ''}${still ? ' still' : ''}${first ? ' enter' : ''}" data-key="hcard">
    <div class="hc-in">
      <div class="hc-face hc-front"${still ? '' : ' data-act="hcTurn"'}${off}>
        <i class="pic cover own hc-art" style="background-image:url(${LV_ART[lvScene(L.n)]})"></i><i class="hc-sh" aria-hidden="true"></i><i class="hc-foil" aria-hidden="true"></i>
        <div class="hc-top">${where}${still ? '' : `<button class="hc-chip" data-act="hcTurn" aria-label="Turn the card over to Insight">${ic('chart')}<span>Insight</span>${pct != null ? `<b>${pct}%</b>` : ''}${ideas && !S.program.hard ? '<i class="dot"></i>' : ''}</button>`}</div>
        <div class="hc-id">
          <button class="hc-rate" data-act="page:rating" aria-label="Rating ${ov}${up > 0 ? ', up ' + up + ' since Day 1' : ''}"><b data-roll="${ov}" data-keep>${ov}</b><span><small>Rating</small>${up > 0 ? `<em>${ic('tri')}${up}</em>` : ''}</span></button>
          <p class="hc-cls">${ic('shield')}<span>${esc(kl.name)}</span><span>Lv ${L.n}</span></p>
          <p class="hc-nm${size}"${who ? ' data-l10n-off' : ''}>${esc(title)}</p>
          <span class="hc-xp" aria-hidden="true"><i style="--p:${clamp(L.into / L.need, 0, 1).toFixed(4)}"></i></span>
          <p class="hc-xpt"><b>${fmt(L.need - L.into)} XP</b> to level ${L.n + 1}</p>
        </div>
        <div class="hc-boxes">
          <button class="hc-box fire${streak ? ' lit' : ''}" data-act="sheet:streak" aria-label="Streak: ${plural(streak, 'day')}">${ic(still ? 'pause' : 'flame')}<b data-roll="${streak}" data-delay="200" data-keep>${streak}</b><small>streak</small></button>
          <button class="hc-box xp" id="xpchip" data-wait data-act="page:rating" aria-label="${fmt(S.xp)} XP in all">${ic('spark')}<b class="xpt" data-roll="${S.xp}" data-keep>${fmt(S.xp)}</b><small>XP</small></button>
          <button class="hc-box" data-act="page:ach" aria-label="Achievements: ${ach} of ${D.ACH.length}">${ic('trophy')}<b data-roll="${ach}" data-keep>${ach}</b><small>of ${D.ACH.length}</small></button>
        </div>
      </div>
      ${still ? '' : `<div class="hc-face hc-back" data-act="hcTurn"${boff}>
        <i class="pic cover own hc-art" style="background-image:url(${LV_ART[lvScene(L.n)]})"></i><i class="hc-bsh" aria-hidden="true"></i><i class="hc-foil" aria-hidden="true"></i>
        <div class="hc-top"><p class="hc-bh">${ic('chart')}<span>Insight</span></p><button class="hc-chip" data-act="hcTurn" aria-label="Turn the card back">${ic('undo')}<span>Card</span></button></div>
        <div class="hc-big">${speaks ? `<p><b>${pct}<i>%</i></b><small>of your tasks kept, up to yesterday</small></p>` : `<p class="wait"><small>Your first read comes after day ${KEEP_FROM}.</small></p>`}<div class="hc-sp"><span class="hc-spark" aria-hidden="true">${spark}</span><small>last two weeks</small></div></div>
        <div class="hc-stats">${stats}</div>
        ${hi || away ? `<div class="hc-lines">
          ${hi ? `<p>${ic('trend')}<span><b>${WDN[hi[1]]}</b> is your strongest day</span><em>${Math.round(hi[0] * 100)}%</em></p>` : ''}
          ${away ? `<p>${ic('target')}<span><b>${esc(E.H(away.t).name)}</b> gets away</span><em>${Math.round(away.rate * 100)}%</em></p>` : ''}
        </div>` : ''}
        <button class="hc-open" data-act="page:insight"><span>All of Insight</span>${ideas ? `<i>${plural(ideas, 'idea')}</i>` : ''}${ic('right')}</button>
      </div>`}
    </div>
  </div>`;
}
// The day under the card: what is next and one bar for each task. Today it opens that task; done, it says so; another day
// says how it went. On the open Duo the list stands beside it with the same task first, so there it only counts.
function hday(day, t) {
  const live = day === t, all = E.tasksOn(S, day).map(x => ({ t: x, s: E.status(S, day, x) })), n = all.length, done = all.filter(x => x.s.st === 'done').length;
  if (!n) return `<div class="hday free" data-key="hday"><p class="hd-l">${ic('moon')}<span><b>A free day.</b> Rest counts too.</span></p></div>`;
  const lead = live ? all.find(x => x.s.st === 'todo') : null, full = done >= n;
  const seg = x => `<i class="${x.s.st === 'done' ? 'on' : x.s.st === 'skip' ? 'no' : day < t ? 'ms' : live && x === lead ? 'nx' : ''}"></i>`;
  const bars = `<span class="hd-seg" aria-hidden="true">${all.map(seg).join('')}</span>`, cnt = `<span class="hd-n" aria-label="${done} of ${n} done"><b data-roll="${done}" data-keep>${done}</b><i>/${n}</i></span>`;
  if (lead) {
    const own = lead.t.my;
    return `<button class="hday next" data-act="task:${lead.t.id}" data-key="hday" aria-label="Up next: ${esc(E.title(lead.t, day))}"><p class="hd-l">${ic('play')}<small>Next</small><b>${esc(E.title(lead.t, day))}</b><span class="hd-of">${done} of ${n} done</span></p>${cnt}${own ? `<p class="hd-why" data-l10n-off>“${esc(own)}”</p>` : ''}${bars}</button>`;
  }
  const line = live && full ? `${ic('check')}<small>Day complete</small><span class="hd-t">+${fmt(S.xpLog[E.dateOf(S, day)] || 0)} XP today</span>`
    : live ? `${ic('check')}<small>Nothing left to do</small>` : day < t ? `${ic('calendar')}<span class="hd-t"><b>${done} of ${n}</b> kept</span>` : `${ic('calendar')}<small>Planned</small><span class="hd-t">${plural(n, 'task')}</span>`;
  return `<div class="hday${live && full ? ' full' : ''}${live ? '' : ' off'}" data-key="hday"><p class="hd-l">${line}</p>${live ? cnt : ''}${bars}</div>`;
}
// The card turns over on a tap anywhere on it (its keys keep their own), or follows a finger sideways and turns when let go
// past halfway or flicked. A tap during a turn sends it back from wherever it is. It turns in place, not redrawn: the card
// lifts at the halfway point, the foil passes over the face that arrives, and a second light tap lands with it.
let hcLand = 0;
function hcSet(turned, e) {
  const el = $('.hcard'); if (!el || el.classList.contains('still')) return false;
  ui.hcAt = performance.now(); ui.hcTurned = turned; el.classList.toggle('turned', turned); el.classList.remove('enter');
  const f = $('.hc-front', el), b = $('.hc-back', el), inn = $('.hc-in', el), to = turned ? b : f;
  for (const [n, on] of [[f, !turned], [b, turned]]) if (n) { n.inert = !on; if (on) n.removeAttribute('aria-hidden'); else n.setAttribute('aria-hidden', 'true'); }
  clearTimeout(hcLand);
  if (!calm.matches && inn && inn.animate) {
    inn.animate([{ scale: 1 }, { scale: 1.035, offset: .32 }, { scale: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
    const foil = to && $('.hc-foil', to);
    if (foil) foil.animate([{ opacity: .7, transform: `translateX(${turned ? -45 : 45}%)` }, { opacity: 0, transform: `translateX(${turned ? 45 : -45}%)` }], { duration: 700, delay: 110, easing: 'cubic-bezier(.4,0,.2,1)' });
    hcLand = setTimeout(() => buzz('land'), 300);
  }
  // Without a finger (VoiceOver, a keyboard) the focus goes to the key of the face that arrived.
  if (e && e.detail === 0) setTimeout(() => { const k = to && $('.hc-chip', to); if (k) k.focus({ preventScroll: true }); }, 130);
  return true;
}
acts.hcTurn = (t, e) => {
  if (performance.now() - (ui.hcAt || 0) < 120) return;            // one tap fires once
  if (hcSet(!ui.hcTurned, e)) buzz('select');
};
// Before XP flies to the card or the day moves, the front comes back. True when it had to turn.
const hcFront = () => { if (!ui.hcTurned) return false; return hcSet(false) || (ui.hcTurned = false); };
// On the open Duo, Insight opened from the card's back stands beside the card: the card turns back to the player, so the two
// halves never read the same lines side by side (DES-2). On a phone the page covers the card, which stays turned.
{ const page = acts.page; acts.page = (t, id, a) => { if (wide.matches && id === 'insight' && t.closest('.hc-back')) hcFront(); page(t, id, a); }; }
(() => {
  let s = null;
  document.addEventListener('pointerdown', e => {
    const card = e.target.closest('.hcard'); s = null;
    if (!card || calm.matches || card.classList.contains('still') || e.target.closest('button:not(.hc-face)') || (e.pointerType === 'mouse' && e.button)) return;
    const inn = $('.hc-in', card);
    s = { card, inn, x: e.clientX, y: e.clientY, lock: 0, base: ui.hcTurned ? 180 : 0, a: 0, w: card.offsetWidth, pts: [], half: false };
  }, { passive: true });
  document.addEventListener('pointermove', e => {
    if (!s) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (!s.lock) { if (Math.abs(dx) < 9 && Math.abs(dy) < 9) return; s.lock = Math.abs(dx) > Math.abs(dy) * 1.2 ? 1 : 2; if (s.lock === 1) s.inn.style.transition = 'none'; }
    if (s.lock !== 1) return;
    s.a = clamp(s.base + dx / s.w * 180, s.base - 180, s.base + 180);
    s.inn.style.transform = `rotateY(${s.a.toFixed(1)}deg)`;
    s.pts.push([performance.now(), e.clientX]); if (s.pts.length > 8) s.pts.shift();
    const half = Math.abs(s.a - s.base) > 90; if (half !== s.half) buzz('select'); s.half = half;
  }, { passive: true });
  const end = () => {
    if (!s) return;
    if (s.lock === 1) {
      dragged = true; setTimeout(() => { dragged = false; }, 60);
      const v = velocity(s.pts), moved = s.a - s.base, go = Math.abs(moved) > 90 || (Math.abs(v) > .45 && Math.sign(v) === Math.sign(moved) && Math.abs(moved) > 12);
      const inn = s.inn;
      // Land on the face it is nearer to: the next turn of 180 in the way it was going, or back where it started.
      const target = go ? s.base + (moved > 0 ? 180 : -180) : s.base;
      inn.style.transition = ''; void inn.offsetWidth; inn.style.transform = `rotateY(${target}deg)`;
      if (go) { hcSet(!ui.hcTurned); }
      setTimeout(() => { if (inn.isConnected) { inn.style.transition = 'none'; inn.style.transform = ''; void inn.offsetWidth; inn.style.transition = ''; } }, 640);
    }
    s = null;
  };
  document.addEventListener('pointerup', end, { passive: true });
  document.addEventListener('pointercancel', end, { passive: true });
})();
const WDL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

TABS.home = () => {
  const P = S.program, t = Math.min(today(), P.len);
  if (E.paused(S, now())) return pausedHome(t);
  const day = viewDay(), live = day === t, tasks = E.tasksOn(S, day).map(x => ({ t: x, s: E.status(S, day, x) }));
  const held = x => live && ui.filter === 'todo' && ui.settling.has(x.t.id) && x.s.st === 'done';
  const g = { todo: tasks.filter(x => x.s.st === 'todo' || held(x)), done: tasks.filter(x => x.s.st === 'done' && !held(x)), skip: tasks.filter(x => x.s.st === 'skip') };
  const list = g[ui.filter] || g.todo, later = P.tasks.filter(x => !x.end && (x.start || 1) > day).sort((a, b) => a.start - b.start);
  const ach = Object.keys(S.ach).length, streak = E.streak(S, t), wd = E.noon(E.dateOf(S, day)).getDay();
  const seg = (k, name) => `<button class="seg${ui.filter === k ? ' on' : ''}" data-act="filter:${k}" data-key="seg-${k}">${name}<b>${g[k].length}</b></button>`;
  let body = list.map(x => taskCard(x, day, t)).join('');
  if (!list.length) {
    if (ui.filter === 'todo' && tasks.length && g.done.length === tasks.length) body = `<div class="cleared" data-key="cleared">${cover('hero')}<i class="shade"></i><p class="pill">${ic('check')} Day ${day}</p><h3>Board cleared</h3><p>${live ? `+${S.xpLog[E.dateOf(S, day)] || 0} XP today. Rest well.` : 'Every task was done.'}</p></div>`;
    else if (ui.filter === 'todo') body = empty('check', tasks.length ? 'Nothing left to do' : 'A free day', tasks.length ? 'Everything is either done or skipped.' : 'No tasks are scheduled.');
    else if (ui.filter === 'done') body = empty('spark', 'Nothing ticked yet', live ? 'The first one is the hardest. Pick the easiest.' : 'No task was completed on this day.');
    else body = empty('ban', 'Nothing skipped', 'Good. Keep it that way.');
  }
  return `<div class="home" data-key="home">${panes(`
    ${S.sample ? `<button class="banner" data-act="newProgram" data-key="sample">${ic('eye')}<span><b>Sample journey.</b> None of this is yours yet.</span><em>Start my own ${ic('right')}</em></button>` : ''}
    ${S.settings.shift ? `<button class="banner" data-act="lab:0" data-key="labbar">${ic('hourglass')}<span><b>The clock is ${plural(Math.round(S.settings.shift / E.DAY), 'day')} ahead.</b> Going back undoes the skip.</span><em>Real time ${ic('right')}</em></button>` : ''}
    <header class="hd">
      <div class="chips">
        <span class="when">${E.onRoad(P) ? 'Day ' + dayNo(P, day) : 'Week ' + Math.ceil(dayNo(P, day) / 7)} · <b><span class="lg">${WDL[wd]}</span><span class="sm">${WD[wd]}</span></b></span>
        ${P.hard ? `<span class="chip hard" role="img" aria-label="Hard Mode">${ic('skull')}<span>Hard</span></span>` : ''}
        <i class="sp"></i>
        <div class="arrows"><button class="key sq" data-act="day:-1" aria-label="Previous day"${day <= 1 ? ' disabled' : ''}>${ic('left')}</button><button class="key sq" data-act="day:1" aria-label="Next day"${day >= P.len ? ' disabled' : ''}>${ic('right')}</button></div>
        <button class="key sq" data-act="page:settings" aria-label="Settings">${ic('gear')}</button>
      </div>
      ${hcard(day, t)}
      ${hday(day, t)}
      <p class="say">${live ? '' : `<button class="backnow" data-act="day:0">${ic('undo')}Today</button>`}<span class="sayl" aria-live="polite">${sayLine(day, t, tasks.length, tasks.filter(x => x.s.st === 'done').length)}</span></p>
    </header>
    ${live ? arcCard() || rail(t) : ''}`, `
    <div class="segs"><div class="seg-row">${seg('todo', 'To do')}${seg('done', 'Done')}${seg('skip', 'Skipped')}</div><button class="key sq cr" data-act="sheet:add" aria-label="Add a task">${ic('plus')}</button></div>
    <div class="list${listEnter(ui.filter + day) ? ' enter' : ''}" data-key="list-${ui.filter}-${day}">${body}</div>
    ${ui.filter === 'todo' && later.length ? `<div class="later">${lab('Opening soon')}${later.slice(0, 3).map(x => `<p>${ic('lock')}<span><b>Day ${x.start}</b> ${esc(E.title(x, x.start))}</span></p>`).join('')}</div>` : ''}`)}
  </div>`;
};

// The cards of a list come in one after another when the list is new (the first draw, another day, another filter) and
// for the 700 ms after, never when Today is drawn again or the player comes back to it from another tab.
let listKey = null, listAt = 0;
function listEnter(k) { if (k !== listKey) { listKey = k; listAt = performance.now(); } return performance.now() - listAt < 700; }
acts.filter = (t, k) => { if (ui.filter === k) return; ui.filter = k; sfx.tap(); render(); };
acts.day = (t, by) => { const d = Number(by) ? clamp(viewDay() + Number(by), 1, S.program.len) : today(); ui.day = d === today() ? 0 : d; ui.filter = 'todo'; sfx.step(); render(); };

// ----- a tick: the card lights in place, its XP flies to the chip, and the ticked cards fold away together -----
// A ticked card stays where it was, in its done look, while more cards are being ticked (ui.settling), so nothing moves
// under the thumb. 700 ms after the last tick every settled card leaves at once and the rest close up from where they
// were (measured before, animated after: transform and opacity only). The Done count swells to show where they went.
// Whatever the ticks set off (a window, a toast) waits until the cards have folded and the XP has landed.
const cardOf = id => $(`.list .task[data-id="${CSS.escape(id)}"]`);
const SETTLE = 700;
let foldT = 0, after = [];
const settleSoon = () => { clearTimeout(foldT); foldT = setTimeout(fold, SETTLE); };
async function leave(ids) {
  const cards = $$('.list > .task'), top = new Map(cards.map(c => [c, c.getBoundingClientRect().top]));
  const going = cards.filter(c => ids.includes(c.dataset.id));
  if (going.length && document.body.animate) {
    const out = calm.matches ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(28px) scale(.96)' }];
    await Promise.all(going.map(c => c.animate(out, { duration: 200, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' }).finished.catch(() => {})));
  }
  for (const id of ids) ui.settling.delete(id);
  render();
  if (calm.matches) return;
  for (const c of $$('.list > .task')) {
    const was = top.get(c); if (was == null) continue;
    const dy = was - c.getBoundingClientRect().top;
    if (Math.abs(dy) > 1) c.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }
}
async function fold() {
  const ids = Array.from(ui.settling.keys());
  if (ids.length) {
    if (ui.filter === 'todo' && isToday() && !ui.sheet) await leave(ids);
    else { for (const id of ids) ui.settling.delete(id); render(); }
    swell($('[data-key="seg-done"] b'), 1.25, 360);
  }
  if (ui.settling.size) return;                                  // a tick landed while these folded: its own fold follows
  const evs = after; after = [];
  const all = [].concat.apply([], evs);
  if (!all.length) return;
  const cleared = $('.list .cleared');
  if (cleared && all.some(e => e.type === 'clear')) cleared.animate([{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.3,1.25,.5,1)' });
  await wait(all.some(e => e.type === 'clear') ? 300 : 0);
  celebrate(all, { quiet: true });
}
// The streak of one task lights on its own card: the flame flares as the number turns, and a mark or a new best says so in
// one line on the card. Never a window: the day's own moments are louder, and when the day streak reaches a mark on the
// same tick, it alone speaks.
function taskMoment(id, ev) {
  const card = cardOf(id), d = ev.find(e => e.type === 'done' && e.id === id); if (!card || !d) return;
  const chip = $('.tst', card);
  if (chip) { chip.classList.remove('ign'); void chip.offsetWidth; chip.classList.add('ign'); }
  if (ev.some(e => e.type === 'milestone')) return;
  const m = ev.find(e => (e.type === 'taskMark' || e.type === 'taskBest') && e.id === id);
  if (m) setTimeout(() => floatText(chip || card, m.type === 'taskBest' ? `New best: ${m.n}` : `${m.n} in a row`, 'mark'), 160);
}
async function finishTask(id, from) {
  const tk = E.task(S, id);
  if (!tk || !isToday()) return;
  let card = cardOf(id);
  const btn0 = from || (card && $('.check', card)), at = btn0 && btn0.isConnected ? btn0.getBoundingClientRect() : null;
  const ev = E.complete(S, id, now()), done = ev.find(e => e.type === 'done');
  if (!done) { save(); render(); return; }
  // The tap shows in the next frame: the sound, the tap and the light come first, the save straight after.
  sfx.done(); buzz(ev.some(e => e.type === 'streak') ? 'success' : 'tick');
  if (card && ui.filter === 'todo') ui.settling.set(id, now());
  const back = hcFront();
  render();
  setTimeout(save, 0);
  card = cardOf(id);
  const btn = (card && $('.check', card)) || btn0;
  if (btn && btn.isConnected) { const p = fx.at(btn); fx.burst(p[0], p[1], 22); }
  else if (at) fx.burst(at.left + at.width / 2, at.top + at.height / 2, 22);
  if (card) { const c = $('.check', card); if (c) c.classList.add('drawn'); sweep($('.task-in', card) || card, c); }
  taskMoment(id, ev);
  after.push(ev);
  mote(btn && btn.isConnected ? btn : $('#xpchip'), done.xp);
  if (ev.some(e => e.type === 'streak')) { if (back) setTimeout(ignite, 320); else ignite(); }
  if (ui.settling.size) settleSoon(); else setTimeout(fold, 600);
}
// The second task of the day keeps the streak: the flame in the card's streak box flares, embers rise from it, and its number turns
// at the peak.
function ignite() {
  const chip = $('.hc-box.fire'); if (!chip || calm.matches) return;
  const fl = $('.ic', chip);
  if (fl && fl.animate) fl.animate([{ transform: 'none' }, { transform: 'translateY(-3px) scale(1.45) rotate(-6deg)', offset: .45 }, { transform: 'scale(.96) rotate(4deg)', offset: .75 }, { transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.34,1.56,.64,1)' });
  chip.animate([{ boxShadow: '0 0 0 0 rgba(255,150,60,0)' }, { boxShadow: '0 0 22px 4px rgba(255,150,60,.55)', offset: .4 }, { boxShadow: '0 0 0 0 rgba(255,150,60,0)' }], { duration: 560 });
  const p = fx.at(chip); fx.burst(p[0], p[1], 10, ['#ffb35c', '#ffd27a', tok('--or2')], .5);
}
// A tick on a task that is already done takes it back. A second tap within the tick's own moment (while its card still
// glows in place) is the same tick, not an undo.
const ticking = new Set(), tickedAt = new Map();
acts.tick = async (t, id) => {
  if (!isToday()) { toast(`${ic('lock')} Only today can be changed.`, '', 1800); return; }
  if (ticking.has(id) || ui.settling.has(id) || performance.now() - (tickedAt.get(id) || -1e9) < SETTLE) return;
  ticking.add(id);
  try {
    const e = E.entry(S, today(), id);
    if (e && e.done) {
      E.undo(S, id, now()); sfx.undo(); buzz('undo');
      const held = ui.settling.delete(id); save();
      if (!held && ui.filter === 'done') await leave([id]); else render();
      return;
    }
    if (ui.sheet && ui.sheet.id === 'task') await closeSheet();
    tickedAt.set(id, performance.now());
    await finishTask(id, t.classList.contains('check') ? t : null);
  } finally { ticking.delete(id); }
};
acts.skip = async (t, id) => {
  if (!isToday()) return;
  const ev = E.skip(S, id, now()); sfx.skip(); buzz(ev.some(e => e.type === 'penalty') ? 'penalty' : 'skip'); save();
  if (ui.sheet) await closeSheet();
  if (ui.filter === 'todo' && cardOf(id)) await leave([id]); else render();
  celebrate(ev);
};
acts.unskip = async (t, id) => { E.unskip(S, id, now()); sfx.tap(); buzz('select'); save(); if (ui.filter === 'skip' && cardOf(id)) await leave([id]); else render(); };
acts.task = (t, id) => { if (t.closest('.task') && t.closest('.task').classList.contains('open')) { closeSwipes(); return; } sfx.tap(); openSheet('task', { tid: id, day: viewDay() }); };

// ----- swiping a card to the left shows Done and Skip behind it -----
const SWIPE = 148;
function closeSwipes(except) { for (const c of $$('.task.open')) if (c !== except) { c.classList.remove('open'); const i = $('.task-in', c); if (i) i.style.transform = ''; } }
(() => {
  let s = null;
  document.addEventListener('pointerdown', e => {
    const inn = e.target.closest('[data-swipe]');
    if (!inn) { if (!e.target.closest('.task-acts')) closeSwipes(); return; }
    if (e.target.closest('.check')) return;
    const card = inn.closest('.task');
    closeSwipes(card);
    s = { inn, card, x: e.clientX, y: e.clientY, base: card.classList.contains('open') ? -SWIPE : 0, lock: 0, dx: 0, pts: [], w: inn.offsetWidth, full: false, past: false };
  }, { passive: true });
  document.addEventListener('pointermove', e => {
    if (!s) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (!s.lock) { if (Math.abs(dx) < 9 && Math.abs(dy) < 9) return; s.lock = Math.abs(dx) > Math.abs(dy) * 1.2 ? 1 : 2; if (s.lock === 1) s.inn.classList.add('drag'); }
    if (s.lock !== 1) return;
    // Past the buttons the card keeps following, more slowly; past 60% of its width the Done button fills the row and a
    // release ticks the task. Crossing either line gives one light tap.
    let x = s.base + dx; if (x > 0) x = x * .2; if (x < -SWIPE) x = -SWIPE + (x + SWIPE) * .6;
    s.dx = x; s.inn.style.transform = `translate3d(${x}px,0,0)`;
    s.pts.push([performance.now(), e.clientX]); if (s.pts.length > 8) s.pts.shift();
    const past = x < -SWIPE * .42, full = x < -s.w * .6;
    if (past !== s.past || full !== s.full) buzz('select');
    s.past = past; s.full = full; s.card.classList.toggle('full', full);
    s.card.style.setProperty('--sw', Math.min(1, -x / SWIPE).toFixed(3));
  }, { passive: true });
  const end = () => {
    if (!s) return;
    if (s.lock === 1) {
      dragged = true; setTimeout(() => { dragged = false; }, 60);
      const v = velocity(s.pts), id = s.card.dataset.id;
      s.inn.classList.remove('drag'); s.card.classList.remove('full');
      if (s.full) { s.inn.style.transform = ''; s.card.style.removeProperty('--sw'); acts.tick(s.inn, id); s = null; return; }
      const open = s.dx < -SWIPE * .42 || (v < -.35 && s.dx < -12);
      s.card.classList.toggle('open', open); s.inn.style.transform = open ? `translate3d(${-SWIPE}px,0,0)` : '';
      s.card.style.setProperty('--sw', open ? '1' : '0');
      if (open) sfx.step();
    }
    s = null;
  };
  document.addEventListener('pointerup', end, { passive: true });
  document.addEventListener('pointercancel', end, { passive: true });
})();

// ----- the sheet of one task: what it is, why it is there, and the logger -----
const TOOL_NAMES = { counter: ['Rep counter', 'hand'], calm: ['Guided session', 'lotus'], focus: ['Focus timer', 'timer'], lift: ['Workout tracker', 'dumbbell'], fuel: ['Fuel log', 'bowl'], lock: ['Phone down', 'phone'] };
const stepsFor = tk => { const s = E.H(tk).step || 1; return [s, s * 2, s * 4]; };
SHEETS.task = p => {
  const tk = E.task(S, p.tid); if (!tk) return '';
  const t = today(), day = p.day, live = day === t, h = E.H(tk), s = E.status(S, day, tk), week = E.week(S, tk.id, Math.min(day, t)), st = Object.keys(h.stat || { dis: 1 });
  const tool = h.tool && TOOL_NAMES[h.tool];
  let mid = '';
  if (h.kind === 'count') {
    mid = `<div class="logger${s.st === 'done' ? ' full' : ''}">
      <div class="readout"><strong data-roll="${Math.round(s.v * 100)}" data-scale="100" data-keep>${E.num(s.v)}</strong><span>/ ${E.num(s.goal)} ${esc(h.unit)}</span></div>
      ${meter(s.pct, 'fat')}
      ${live && s.st !== 'done' ? `<div class="quick">${stepsFor(tk).map(v => `<button class="key gh" data-act="add:${tk.id}:${v}">+${E.num(v)}</button>`).join('')}<button class="key gh" data-act="add:${tk.id}:-${h.step || 1}" aria-label="Take one step back">${ic('minus')}</button></div>` : ''}
    </div>`;
  } else if (h.kind === 'time') mid = `<p class="aim">${ic('clock')}<span>${tk.habit === 'screen' ? 'Check your screen time report tonight and be honest.' : 'There is no timer on this one. Tick it when it is true.'}</span></p>`;
  const f = E.taskFacts(S, tk.id, Math.min(day, t)), facts = [];
  if (f.of) facts.push(`${f.done} of ${f.of} scheduled days`);
  if (f.amt) facts.push(`${E.num(f.amt)} ${esc(f.unit)} in all`);
  else if (f.times > 1 && f.times > f.done) facts.push(`Done ${f.times} times in all`);
  if (f.part) facts.push(`Usually ticked in the ${f.part}`);
  const run = f.n ? `<b>${f.n}</b> in a row${f.best > f.n ? ` · Best ${f.best}` : f.n >= 3 ? ' · Your best' : ''}` : f.best ? `Best ${f.best} in a row` : 'No run yet';
  const call = !live || !f.open ? '' : f.n ? `Do it today for ${f.next} in a row.` : 'Start a run today.';
  // A built-in habit's reason; reading says what the player's own goal adds up to (at 300 pages a book).
  const why = tk.habit === 'read' && s.goal ? `${E.num(s.goal)} pages a day is about ${Math.max(1, Math.round(s.goal * 365 / 300))} books a year.` : tk.habit ? h.why : '';
  return `<div class="sh-art">${cover(taskArt(tk))}<i class="shade"></i><button class="picbtn" data-act="sheet:pic:${tk.id}" aria-label="Change the painting">${ic('image')}</button><div class="sh-title"><p class="mono">${E.freqText(tk)} · ${E.DIFF[tk.diff]} · +${E.XP[tk.diff]} XP</p><h2>${esc(E.title(tk, day))}</h2>${tk.my ? `<p class="my" data-l10n-off>${esc(tk.my)}</p>` : ''}</div></div>
  <div class="sh-body">
    ${mid}
    ${live ? `<div class="sh-acts">
      ${s.st === 'done' ? `<button class="key gh big" data-act="tick:${tk.id}">${ic('undo')}Undo</button>` : `<button class="key or big" data-act="tick:${tk.id}">${ic('check')}${h.kind === 'count' ? 'Mark it done' : 'Done'}</button>`}
      ${tool && s.st !== 'done' ? `<button class="key cr big" data-act="tool:${h.tool}:${tk.id}">${ic(tool[1])}${tool[0]}</button>` : ''}
    </div>` : `<p class="aim">${ic('lock')}<span>${day > t ? 'This day has not started yet.' : 'This day is closed. Only today can be changed.'}</span></p>`}
    <section class="record" data-key="record-${tk.id}">
      <p class="run${f.n >= 2 ? ' on' : ''}">${ic('flame')}<span>${run}</span></p>
      ${facts.length ? `<p class="tfacts">${facts.join(' · ')}</p>` : ''}
      <div class="week">${week.map(w => `<i class="${!w.on ? 'off' : w.done ? 'ok' : w.day === t ? 'now' : w.day > 0 ? 'no' : 'off'}"><b>${w.day > 0 ? L10N.wd1(E.weekdayOf(S, w.day)) : ''}</b></i>`).join('')}</div>
      ${call ? `<p class="call">${call}</p>` : ''}
    </section>
    <section class="whys">
      ${why ? `<p class="whytext">${esc(why)}</p>` : ''}
      <div class="feeds">${st.map(k => `<span class="chip h-${STAT[k].hue}">${ic(STAT[k].icon)}${STAT[k].name}</span>`).join('')}${tk.from != null && tk.to !== tk.from ? `<span class="chip">${ic('trend')}${lastChapter()}: ${esc(E.topTitle(tk))}</span>` : ''}</div>
      <label class="mine">${ic('feather')}<input class="field" data-in="mine" data-id="${tk.id}" maxlength="${E.MY_LEN}" placeholder="Your own reason for it" value="${esc(tk.my || '')}" aria-label="Your own reason for this task"></label>
    </section>
    ${live ? `<div class="row">${s.st === 'todo' ? `<button class="key gh" data-act="skip:${tk.id}">${ic('ban')}Skip today</button>` : s.st === 'skip' ? `<button class="key gh" data-act="unskip:${tk.id}">${ic('undo')}Put back</button>` : ''}${E.canEdit(S) ? `<button class="key gh" data-act="sheet:edit:${tk.id}">${ic('edit')}Edit</button>` : `<span class="locked">${ic('lock')}Hard Mode: no edits</span>`}</div>` : ''}
  </div>`;
};
// The player's own reason is saved as it is typed; the line under the title follows when the sheet is drawn again.
ins.mine = t => { if (E.setMine(S, t.dataset.id, t.value)) save(); };
document.addEventListener('focusout', e => { if (e.target.matches && e.target.matches('[data-in="mine"]')) setTimeout(() => { if (!isField(document.activeElement)) render(); }, 150); });

// ----- the painting of a task: its stat's paintings first, then the rest, then the older scenes -----
SHEETS.pic = p => {
  const tk = E.task(S, p.a); if (!tk) return '';
  const cur = taskArt(tk), s = topStat(E.H(tk).stat), mine = statArt(s), rest = TASK_ART.filter(a => !mine.includes(a));
  const tile = a => `<button class="htile pk${a === cur ? ' on' : ''}" data-act="setPic:${tk.id}:${a}" data-key="pk-${a}" aria-pressed="${a === cur}" aria-label="${esc(artName(a))}">${pic(a, '', .8, true)}<i class="shade"></i><i class="tick">${ic('check')}</i></button>`;
  return `<div class="sh-body"><h2 class="sh-h">Its painting</h2><p class="sub">Only the look changes${E.canEdit(S) ? '' : ', so Hard Mode allows it'}.</p>
    ${lab(STAT[s].name)}<div class="hgrid pk">${mine.map(tile).join('')}</div>
    ${lab('All the others')}<div class="hgrid pk">${rest.map(tile).join('')}</div>
    ${lab('Classic')}<div class="hgrid pk">${D.CLASSIC_ART.map(tile).join('')}</div></div>`;
};
acts.setPic = (t, id, a) => { if (!E.setPic(S, id, a)) return; sfx.tap(); buzz('select'); save(); openSheet('task', { tid: id, day: viewDay() }); };

// A step on the logger rolls the amount and swells it. Reaching the goal launches the XP from the amount; the sheet goes
// down while it flies, and the card waits on the board, done, and folds away once the sheet is gone.
acts.add = (t, id, by) => {
  const e = E.entry(S, today(), id), was = e ? e.v : 0, ev = E.setAmount(S, id, Math.max(0, was + Number(by)), now()), done = ev.find(x => x.type === 'done');
  if (!done) sfx.count();
  buzz('step'); save();
  if (done && ui.filter === 'todo' && cardOf(id)) ui.settling.set(id, now());
  render();
  const r = $('.sheet .readout strong'); swell(r, 1.1, 160);
  if (!done) return;
  sfx.done(); buzz('success');
  if (r) { const p = fx.at(r); fx.burst(p[0], p[1], 26); }
  after.push(ev);
  mote(r || $('#xpchip'), done.xp, null, true);
  if (ev.some(x => x.type === 'streak')) setTimeout(ignite, 620);
  setTimeout(async () => { await closeSheet(); taskMoment(id, ev); if (ui.settling.size) settleSoon(); else fold(); }, 300);
};

// ----- adding and editing tasks -----
SHEETS.add = p => {
  if (!E.canEdit(S)) return `<div class="sh-body"><h2 class="sh-h">Locked</h2><p class="aim">${ic('skull')}<span>Hard Mode does not allow changes to the program. That is the deal you made on Day 1.</span></p></div>`;
  const P = S.program, has = id => P.tasks.some(t => t.habit === id && !t.end), free = PICK_ORDER.filter(id => !has(id)), c = ui.custom || (ui.custom = { title: '', kind: 'check', goal: 10, unit: 'min', freq: 7, diff: 2, stat: 'dis', art: freshArt('dis') });
  if (p.a === 'custom') return `<div class="sh-body"><h2 class="sh-h">Your own task</h2>
    <label class="fl">What is it?<input class="field" data-in="cTitle" maxlength="40" placeholder="Practise guitar" value="${esc(c.title)}"></label>
    <div class="fl">How is it measured?<div class="pick2"><button class="${c.kind === 'check' ? 'on' : ''}" data-act="cSet:kind:check">Done or not</button><button class="${c.kind === 'count' ? 'on' : ''}" data-act="cSet:kind:count">An amount</button></div></div>
    ${c.kind === 'count' ? `<div class="fl two"><label>Goal<input class="field" data-in="cGoal" inputmode="decimal" value="${esc(c.goal)}"></label><label>Unit<input class="field" data-in="cUnit" maxlength="8" value="${esc(c.unit)}"></label></div>` : ''}
    <div class="fl">How often?<div class="pickn">${[1, 2, 3, 4, 5, 6, 7].map(n => `<button class="${c.freq === n ? 'on' : ''}" data-act="cSet:freq:${n}">${n === 7 ? 'Daily' : n + '×'}</button>`).join('')}</div></div>
    <div class="fl">How hard is it?<div class="pick2 three">${[1, 2, 3].map(n => `<button class="${c.diff === n ? 'on' : ''}" data-act="cSet:diff:${n}">${E.DIFF[n]} <small>+${E.XP[n]} XP</small></button>`).join('')}</div></div>
    <div class="fl">Which stat does it build?<div class="pickn">${D.STATS.map(s => `<button class="h-${s.hue}${c.stat === s.id ? ' on' : ''}" data-act="cSet:stat:${s.id}">${ic(s.icon)}${s.short}</button>`).join('')}</div></div>
    <div class="fl">Its painting<div class="pkrow">${statArt(c.stat).map(a => `<button class="pkt${a === c.art ? ' on' : ''}" data-act="cSet:art:${a}" aria-pressed="${a === c.art}" aria-label="${esc(artName(a))}">${pic(a, '', .8, true)}</button>`).join('')}</div></div>
    <button class="key or big" data-act="cAdd"${c.title.trim() ? '' : ' disabled'}>Add it to today</button></div>`;
  return `<div class="sh-body"><h2 class="sh-h">Add a task</h2><p class="sub">It joins the program today and climbs its own ladder to ${lastChapter()}.</p>
    <button class="rowbtn" data-act="sheet:add:custom">${ic('edit')}<span><b>Write your own</b><small>Any habit, any goal.</small></span>${ic('right')}</button>
    <div class="hgrid">${free.map(id => { const h = D.HABITS[id], t = E.makeTask(id, S.quiz, S.quiz ? S.quiz.pace : 1, false); return `<button class="htile" data-act="addHabit:${id}">${pic(h.art, '', .8, true)}<i class="shade"></i><b>${h.name}</b><small>${esc(E.title(t, Math.min(today(), S.program.len)))} · ${E.freqText(t)}</small></button>`; }).join('')}</div>
    ${free.length ? '' : '<p class="sub">Every built-in habit is already in your program.</p>'}</div>`;
};
ins.cTitle = t => { ui.custom.title = t.value; const b = $('.sheet [data-act="cAdd"]'); if (b) b.disabled = !t.value.trim(); };
ins.cGoal = t => { ui.custom.goal = t.value; };
ins.cUnit = t => { ui.custom.unit = t.value; };
acts.cSet = (t, k, v) => { const c = ui.custom; c[k] = k === 'freq' || k === 'diff' ? Number(v) : v; if (k === 'stat') c.art = freshArt(v); sfx.tap(); render(); };
acts.cAdd = () => {
  const c = ui.custom; if (!c.title.trim()) return;
  E.addTask(S, { title: c.title.trim(), kind: c.kind, goal: parseFloat(String(c.goal).replace(',', '.')) || 1, unit: c.unit.trim() || 'times', freq: c.freq, diff: c.diff, stat: c.stat, art: c.art || freshArt(c.stat), icon: STAT[c.stat].icon }, now());
  ui.custom = null; ui.filter = 'todo'; ui.day = 0; commit(); closeSheet(); sfx.done(); toast(`${ic('plus')} Added to your program.`, 'good');
};
acts.addHabit = (t, id) => { const tk = E.addTask(S, id, now()); if (!tk) return; ui.filter = 'todo'; ui.day = 0; commit(); closeSheet(); sfx.done(); buzz('tick'); toast(`${ic('plus')} <b>${esc(D.HABITS[id].name)}</b> joins the program today.`, 'good'); };

SHEETS.edit = p => {
  const tk = E.task(S, p.a); if (!tk) return '';
  const h = E.H(tk), unit = h.round || 1;
  // Five places the ladder can end: the goal it has now, two below it and two above, in the steps the habit is counted in.
  const goals = tk.from != null && h.kind === 'count' ? [.6, .8, 1, 1.25, 1.5].map(m => Math.max(unit, Math.round((tk.to * m) / unit) * unit)).filter((v, i, a) => a.indexOf(v) === i) : [];
  return `<div class="sh-body"><h2 class="sh-h">${esc(h.name || tk.title)}</h2><p class="sub">Changes apply from today. What is already logged stays.</p>
    <div class="fl">How often?<div class="pickn">${[1, 2, 3, 4, 5, 6, 7].map(n => `<button class="${tk.freq === n ? 'on' : ''}" data-act="eSet:${tk.id}:freq:${n}">${n === 7 ? 'Daily' : n + '×'}</button>`).join('')}</div></div>
    ${tk.freq < 7 ? `<div class="fl">On which days?<div class="pickn days">${[1, 2, 3, 4, 5, 6, 0].map(d => `<button class="${tk.days.includes(d) ? 'on' : ''}" data-act="eDay:${tk.id}:${d}">${WD[d]}</button>`).join('')}</div></div>` : ''}
    <div class="fl">How hard is it?<div class="pick2 three">${[1, 2, 3].map(n => `<button class="${tk.diff === n ? 'on' : ''}" data-act="eSet:${tk.id}:diff:${n}">${E.DIFF[n]} <small>+${E.XP[n]} XP</small></button>`).join('')}</div></div>
    ${goals.length ? `<div class="fl">Where should it end up in ${lastChapter()}?<div class="pickn">${goals.map(v => `<button class="${Math.abs(tk.to - v) < 1e-9 ? 'on' : ''}" data-act="eSet:${tk.id}:to:${v}">${E.num(v)} ${esc(h.unit)}</button>`).join('')}</div></div>` : ''}
    <button class="key gh big danger" data-act="eDrop:${tk.id}">${ic('trash')}Remove from the program</button>
    <button class="key cr big" data-act="closeSheet" data-l10n-as="close">Done</button></div>`;
};
acts.eSet = (t, id, k, v) => { E.editTask(S, id, { [k]: Number(v) }, now()); sfx.tap(); commit(); };
acts.eDay = (t, id, d) => { const tk = E.task(S, id), n = Number(d), days = tk.days.includes(n) ? tk.days.filter(x => x !== n) : tk.days.concat(n); if (!days.length) return; E.editTask(S, id, { days }, now()); sfx.tap(); commit(); };
acts.eDrop = (t, id) => { const tk = E.task(S, id); if (!tk) return; ask({ icon: 'trash', tone: 'red', title: 'Remove this task?', lost: `<b>${esc(E.title(tk, today()))}</b> leaves the program from today.`, kept: 'What you did so far stays in the journal.', yes: 'Remove', run: () => { E.removeTask(S, id, now()); sfx.skip(); commit(); toast(`${ic('trash')} Removed from the program.`); } }); };

// ----- the streak sheet -----
// The big flame grows with the streak: small on day 1 and at its fullest on the last day of an arc. Its size follows the logarithm of the streak,
// so each of the first days adds the most. Each milestone lights another part of it: a white core and two side tongues at 7,
// rising embers at 14, a halo and more embers at half an arc, a ring of light at a whole one. Drawn on the flame of the icons, in a box cut close
// round it (x 3 to 21, y 0.5 to 18.5), so the number sits in the round body of the flame at 65% of the height.
const FLAME_D = ICONS.flame.match(/ d="([^"]+)"/)[1];
const FLAME_CORE = 'M12.3 8.2c.6 2 2.9 3.2 2.9 5.4a2.9 2.9 0 0 1-5.8 0c0-2.2 2.3-3.4 2.9-5.4z';
const EMBERS = [[-.16, 0], [.15, .9], [-.04, 1.7], [.22, .45], [-.24, 1.3], [.07, 2.15], [-.12, .6], [.26, 1.95], [-.28, 2.5], [.02, 1.1]];
function flameBig(n) {
  const f = Math.min(1, Math.log(Math.max(1, n)) / Math.log(E.LEN)), tier = n >= E.LEN ? 4 : n >= E.LEN / 2 ? 3 : n >= 14 ? 2 : n >= 7 ? 1 : 0, embers = [0, 0, 4, 7, 10][tier];
  const tongues = tier ? `<g transform="rotate(-22 9.8 17) translate(3.8 4.616) scale(.5 .72)"><path class="tg" d="${FLAME_D}"/></g><g transform="rotate(22 14.2 17) translate(20.2 4.616) scale(-.5 .72)"><path class="tg" d="${FLAME_D}"/></g>` : '';
  return `<div class="flame-big${n ? ' lit t' + tier : ''}${n > 9 ? ' dd' : ''}" style="--sz:${Math.round(48 + 120 * f)}px"><svg class="fl" viewBox="3 .5 18 18" aria-hidden="true">${tongues}<path class="f" d="${FLAME_D}"/>${n ? `<path class="core" d="${FLAME_CORE}"/>` : ''}</svg>`
    + (embers ? `<i class="embers">${EMBERS.slice(0, embers).map(([x, d]) => `<i style="--x:${x};--d:${d}s"></i>`).join('')}</i>` : '') + (n ? `<b>${n}</b>` : '') + '</div>';
}
SHEETS.streak = p => {
  if (p && p.pause) return pausePane();
  const t = Math.min(today(), S.program.len), n = E.streak(S, t), P = S.program, safe = E.kept(S, t) === true, paused = E.paused(S, now());
  let cells = '';
  for (let d = 1; d <= P.len; d++) { const k = d === t && !paused ? (safe ? 'k n' : 'n') : tickOf(d, t); cells += `<i class="${k}">${dayNo(P, d)}</i>`; }
  // The milestones: the marks of the first arc at first; past them the next four marks. Each pays its XP once.
  let marks = Object.keys(E.MILESTONES).map(Number);
  if (Math.max(n, S.best) >= E.LEN) { marks = []; for (let m = E.nextMark(Math.max(n, E.LEN) - 1); marks.length < 4; m = E.nextMark(m)) marks.push(m); }
  const plan = E.planned(S, now()), mend = !paused && E.mendable(S, t);
  return `<div class="sh-body streak">${flameBig(n)}<h2 class="sh-h">${n ? plural(n, 'day') + ' in a row' : 'No streak yet'}</h2>
    <p class="sub">${paused ? 'Paused. It waits for you.' : mend ? `Yesterday can still count: do ${E.mendNeed(S, t)} of today’s tasks. Mend it, and the tasks you missed yesterday keep their own runs too.` : safe ? 'Today is safe.' : 'Two tasks today keep it alive.'} Your best so far is ${plural(S.best, 'day')}.</p>
    <div class="miles">${marks.map(m => `<div class="${S.marks[m] || S.best >= m ? 'got' : ''}"><b>${m}</b><span>+${E.markXp(m)} XP</span></div>`).join('')}</div>
    <div class="cal">${cells}</div>
    <p class="legend"><i class="c"></i>Board cleared<i class="k"></i>Streak kept<i class="m"></i>Missed${P.hold ? '<i class="z"></i>Rest day' : ''}</p>
    ${plan ? `<p class="line">${ic('pause')}<span>A pause starts tomorrow and runs to ${dateText(plan.to)}.</span><button class="link" data-act="resume">Call it off</button></p>`
      : E.canPause(S, now()) ? `<button class="key gh big" data-act="pauseOpen">${ic('pause')}Pause the arc</button>` : ''}</div>`;
};

// ----- the card of the day -----
// Every card has a painting of its own, made for its line (assets/q-01.webp is card No. 01; art/card-prompts.md): in the
// shape of a card, with the subject in the upper half, where the quote does not sit. The Collection shows a small copy
// (q-01-s), so a page of fifty cards never opens fifty large paintings.
const cardArt = (q, small) => `<i class="qart" style="background-image:url(${art(`q-${String(q.id + 1).padStart(2, '0')}${small ? '-s' : ''}`)})"></i>`;
const gems = r => `<i class="gems" aria-hidden="true">${[0, 1, 2, 3].map(i => `<i${i <= r ? ' class="on"' : ''}></i>`).join('')}</i>`;
// The back every card shares: a softly glowing violet crystal in a frame of dark steel with copper corners, painted in the
// look of the achievement relics (assets/card-back.webp, art/card-prompts.md). A locked card of the Collection shows its small copy.
const CARD_BACK = `<i class="cback" style="background-image:url(${art('card-back')})" aria-hidden="true"></i>`;
const CARD_BACK_S = `<i class="cback" style="background-image:url(${art('card-back-s')})" aria-hidden="true"></i>`;
// One card, as it is drawn, kept and collected. `r` is the rarity it was drawn in (0 to 3).
function cardFace(q, r, big) {
  const s = STAT[q.s], ra = D.RARITY[r], n = q.text.length;
  return `<div class="qcard r-${ra.id} h-${s.hue}${big ? ' big' : ''}${n > 120 ? ' xl' : n > 70 ? ' lg' : ''}"${big ? ' data-tilt' : ''}>${cardArt(q)}<i class="qveil"></i><i class="qfoil"></i><i class="qglare"></i>${r >= 2 ? '<i class="qspark"><i></i><i></i><i></i><i></i><i></i></i>' : ''}<i class="qframe"></i>
    <p class="qtop"><span>${ic(s.icon)}${s.name}</span><em>${gems(r)}${ra.name}</em></p>
    <div class="qtext"><blockquote>${esc(q.text).replace(/ \/ /g, '<br>')}</blockquote><p class="qby"><b>${esc(q.who)}</b><span>${esc(q.book)}</span><small>No. ${String(q.id + 1).padStart(2, '0')}</small></p></div></div>`;
}
// The card of today, or with `m.q` one card out of the collection.
MODALS.card = m => {
  const own = m.q != null, c = own ? null : E.card(S, now(), false), q = own ? D.QUOTES[m.q] : c.quote, r = own ? (S.deck[m.q] || 1) - 1 : c.r;
  return `<div class="mbox cardbox${staged(m, ' bare')}"><p class="pill">${ic('cards')} ${own ? 'From your collection' : 'Card of the day'}</p><div class="flip r-${D.RARITY[r].id}${m.flip ? ' go' : ''}"><i class="burst"></i><div class="back">${CARD_BACK}</div><div class="turn">${cardFace(q, r, true)}</div></div><p class="mtext small">${own ? 'Drag across the card to turn it in the light.' : 'One draw a day. A new card arrives at 4:00.'}</p><div class="row"><button class="key gh" data-act="shareCard${own ? ':' + m.q : ''}">${ic('share')}Share</button>${own ? '' : `<button class="key gh" data-act="deck">${ic('cards')}Collection</button>`}</div><button class="key or big" data-act="closeModal">${own ? 'Close' : 'Keep it'}</button></div>`;
};
// A first draw of the day turns the card over. The turn starts once the window has landed (.flip.go in 30-layers.css), and
// its sound, its taps and the confetti of a rare card wait with it.
acts.card = () => {
  const had = E.card(S, now(), false).drawn;
  if (!had) { const ev = E.drawCard(S, now()); save(); render(); showModal('card', { flip: true, cine: {}, enter: () => { const c = E.card(S, now(), false), wait = calm.matches ? 0 : 450; if (cardIn(ui.modal, c.r >= 2)) return; setTimeout(() => { sfx.card(); buzz('card'); setTimeout(() => buzz('card'), 40); }, wait); if (c.r >= 2) setTimeout(() => fx.confetti(), 700 + wait); } }); celebrate(ev, { quiet: true }); }
  else showModal('card', {});
};
// A card a place of the road gave: the Cache's, one the collection did not hold; the Page's, drawn twice and the rarer kept.
MODALS.found = m => {
  const e = m.e, c = e.card, page = e.type === 'page';
  return `<div class="mbox cardbox${staged(m, ' bare')}"><p class="pill">${ic(page ? 'feather' : 'cards')} ${page ? 'Found on the Page' : 'Found in the Cache'}</p><div class="flip go r-${c.rarity.id}"><i class="burst"></i><div class="back">${CARD_BACK}</div><div class="turn">${cardFace(c.quote, c.r, true)}</div></div><p class="mtext small">${page ? `Drawn twice, the rarer one kept. +${e.xp} XP` : 'A card you did not have yet. It is in your collection.'}</p><button class="key or big" data-act="closeModal">Keep it</button></div>`;
};
acts.cardOpen = (t, id) => { if (S.deck[id]) { sfx.tap(); showModal('card', { q: Number(id) }); } };
acts.shareCard = (t, id) => { const q = id != null ? D.QUOTES[id] : (E.card(S, now(), false).quote); if (q) shareText(`“${L10N.lines(q.text)}”\n${L10N.s(q.who)}, ${L10N.s(q.book)}`); };
acts.deck = () => { closeModal(true); openPage('deck'); };
PAGES.deck = () => {
  const have = Object.keys(S.deck).length;
  const mini = q => { const r = S.deck[q.id]; return r ? `<button class="dcard r-${D.RARITY[r - 1].id}" data-act="cardOpen:${q.id}" data-key="dq-${q.id}" aria-label="${esc(q.who)}, ${D.RARITY[r - 1].name}">${cardArt(q, true)}<i class="qveil"></i><i class="qfoil"></i>${gems(r - 1)}<b>${esc(q.who)}</b></button>` : `<div class="dcard no" data-key="dq-${q.id}">${CARD_BACK_S}${ic('lock')}</div>`; };
  return `${phead('Collection')}<div class="pbody"><p class="sub center">You have drawn <b>${have}</b> of ${D.QUOTES.length} cards. Every line is from a real book, with its author. Tap a card to hold it.</p>
    ${S.keeps.length ? `<div class="decksec h-go">${lab(ic('crown') + ' Arcs', plural(S.keeps.length, 'keepsake'))}<div class="deck">${S.keeps.map(k => `<button class="dcard kd r-m" data-act="keepOpen:${k.id}" data-key="dk-${k.id}" aria-label="Arc ${k.arc} keepsake"><i class="qart" style="background-image:url(${art('keepsake')})"></i><i class="qveil"></i><i class="qfoil"></i>${gems(3)}<b>Arc ${k.arc}${k.hold ? ' · Hold' : ''}</b></button>`).join('')}</div></div>` : ''}
    ${D.STATS.map(s => { const all = D.QUOTES.filter(q => q.s === s.id); return `<div class="decksec h-${s.hue}">${lab(ic(s.icon) + ' ' + s.name, all.filter(q => S.deck[q.id]).length + ' / ' + all.length)}<div class="deck">${all.map(mini).join('')}</div></div>`; }).join('')}</div>`;
};
// A card that is held turns toward the finger, and its foil and glare follow. The sway is paused, not taken away: the finger's
// turn is added to where the sway stood (--hx, --hy, --hmx, --hmy), and eases back to nothing when the finger lifts.
(() => {
  let on = null, base = null, meet = 0;
  const num = (c, k) => parseFloat(c.getPropertyValue(k)) || 0;
  const set = e => {
    if (!on.isConnected) { on = null; return; }
    on.classList.add('held');                                                // a redraw of the window writes the card's classes afresh
    const b = on.getBoundingClientRect(), x = clamp((e.clientX - b.left) / b.width, 0, 1), y = clamp((e.clientY - b.top) / b.height, 0, 1);
    on.style.setProperty('--hmx', (x * 100 - base.mx).toFixed(1)); on.style.setProperty('--hmy', (y * 100 - base.my).toFixed(1));
    on.style.setProperty('--hy', ((x - .5) * 26 - base.ry).toFixed(2) + 'deg'); on.style.setProperty('--hx', ((.5 - y) * 20 - base.rx).toFixed(2) + 'deg');
  };
  const end = () => { clearTimeout(meet); if (!on) return; on.classList.remove('held', 'meet'); for (const k of ['--hmx', '--hmy', '--hx', '--hy']) on.style.removeProperty(k); on = null; };
  document.addEventListener('pointerdown', e => {
    const c = e.target.closest && e.target.closest('[data-tilt]'); if (!c || calm.matches) return;
    end(); on = c; c.classList.add('held', 'meet'); meet = setTimeout(() => c.classList.remove('meet'), 160);   // it comes to the finger, then follows it
    const cs = getComputedStyle(c); base = { rx: num(cs, '--rx'), ry: num(cs, '--ry'), mx: num(cs, '--mx'), my: num(cs, '--my') };   // where the sway stands, now that it is paused
    set(e);
  }, { passive: true });
  document.addEventListener('pointermove', e => { if (on) set(e); }, { passive: true });
  document.addEventListener('pointerup', end, { passive: true });
  document.addEventListener('pointercancel', end, { passive: true });
})();

// ----- the big moments -----
// A window that plays as a scene of its own (look.js, stage()) says so in its class; `more` is what it adds when it does.
const staged = (m, more) => m.cine && !calm.matches ? ' staged' + (more || '') : '';
// The board-cleared window plays as a scene (clearIn in look.js): the painting of the task that cleared the day behind it, the
// step setting in letter by letter, CLEARED with its glow, sound and heavy tap, then the tally, which counts once it is seen.
// Under Reduce Motion the box settles and the stamp lands as before (celebrate in look.js times the taps).
MODALS.clear = m => `<div class="mbox clear${staged(m, ' bare')}">
  <p class="pill">${ic('check')} Every task done</p>
  <h2 class="stamp"${staged(m) ? ' data-keep' : ''}>${hereOf(Math.min(today(), S.program.len))}<br><em>cleared</em></h2>
  <div class="tally"><div><b data-roll="${m.xp}" data-from="0" data-delay="${staged(m) ? CLEAR_T.stats + 50 : 420}" data-keep>0</b><span>XP today</span></div><div class="fire"><b data-roll="${m.streak}" data-from="0" data-delay="${staged(m) ? CLEAR_T.stats + 50 : 420}" data-keep>0</b><span>day streak</span></div><div><b>${m.lv}</b><span>level</span></div></div>
  ${m.mile ? `<p class="line up">${ic('flame')}<span><b>${m.mile.n} days</b> in a row.${m.mile.xp ? ` +${m.mile.xp} XP.` : ''}</span></p>` : ''}
  ${m.mend ? `<p class="line up">${ic('undo')}<span><b>Day ${dayNo(S.program, m.mend.day)}</b> counts again.</span></p>` : ''}
  ${m.kill ? `<p class="line">${ic('sword')}<span><b>${esc(m.kill.foe.name)}</b> falls. +${m.kill.xp} XP${m.kill.gear ? `, and it dropped <b>${esc(m.kill.gear.name)}</b>` : ''}.</span></p>` : ''}
  <button class="key or big" data-act="closeModal">Onward</button>
</div>`;
// Level up: a plate with the new level and the class (the moment's order and times: levelUp in look.js, 30-layers.css).
// The old level stands in a ring that fills; the plate lands on it with the new number. Three plates by how rare the level
// is: plum for every level, foil for every fifth, the player's class scene painted on every tenth. At rest the plate turns
// under a finger like a card of the day. All it shows was read when the level was reached (m).
MODALS.level = m => `<div class="mbox levelup lustage${m.big ? ' big' : ''}${m.grand ? ' grand' : ''}${m.short ? ' short' : ''}${m.skip ? ' skip' : ''}" style="--lh:${(m.short ? LVT.short : LVT.hit) / 1000}s" data-act="luSkip">
  <div class="lu-well">
    <i class="lu-rays"></i><i class="lu-glow"></i><i class="lu-flash"></i><i class="lu-shock"></i>${m.big ? '<i class="lu-shock b"></i>' : ''}<div class="lu-stars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
    ${m.short ? '' : `<div class="lu-charge" aria-hidden="true"><svg viewBox="0 0 120 120"><defs><linearGradient id="lug" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--sh1)"/><stop offset=".5" stop-color="var(--sh2)"/><stop offset="1" stop-color="var(--sh3)"/></linearGradient></defs><circle class="tr" cx="60" cy="60" r="56"/><circle class="fl" cx="60" cy="60" r="56" pathLength="100"/></svg><small>Level</small><b>${m.from}</b></div>`}
    <div class="lu-plate"><div class="lup" data-tilt role="img" aria-label="Level ${m.n}, ${esc(m.cls)}">
      <i class="lup-rim"></i><i class="lup-face"></i><i class="lup-art" style="background-image:url(${LV_ART[m.art] || LV_ART.roof})"></i>${m.grand ? '<i class="lup-holo"></i>' : ''}<i class="lup-catch"></i><i class="lup-foil"></i><i class="lup-glare"></i>
      <svg class="lup-seal" viewBox="0 0 24 24" aria-hidden="true">${ICONS.logo}</svg>
      <small>Level</small>
      <b class="lup-n${m.n > 99 ? ' d3' : ''}">${m.n}</b>
      <h3>${esc(m.cls)}</h3>
      <p>${m.when}</p>
    </div></div>
  </div>
  ${m.big ? `<p class="lu-crown">${ic('star')} Milestone level</p>` : ''}
  <p class="lu-line"><b>${fmt(m.left)} XP</b> to level ${m.n + 1}</p>
  <button class="key or big" data-act="closeModal">Keep going</button>
</div>`;
// A tap on the stage brings in whatever has not arrived yet; only the key closes the window.
acts.luSkip = () => { const m = ui.modal; if (m && m.id === 'level' && m.early && performance.now() < m.hold) m.early(); };
MODALS.kill = m => { const k = m.kill; return `<div class="mbox killbox${staged(m)}"><p class="pill">${ic(k.foe.boss ? 'skull' : 'sword')} ${k.foe.boss ? 'Boss defeated' : k.foe.long ? 'Long Shadow defeated' : 'Shadow defeated'}</p><div class="slain">${foeArt(k.foe, 'big')}<i class="slash"></i></div><h2 class="mh">${esc(k.foe.name)}</h2><p class="mtext">${esc(k.foe.line)} Not today. <b>+${k.xp} XP</b></p>${k.gear ? `<div class="loot t${k.gear.tier}">${ic('gift')}<span><small>${D.TIERS[k.gear.tier]} ${D.SLOTS.find(s => s.id === k.gear.slot).name.toLowerCase()}</small><b>${esc(k.gear.name)}</b><em>+${k.gear.n} ${STAT[k.gear.stat].name}</em></span></div>` : ''}<button class="key or big" data-act="closeModal">Take it</button></div>`; };
MODALS.ach = m => `<div class="mbox achbox t${m.a.tier}"><p class="pill">${ic('trophy')} New achievement${m.of > 1 ? ` · ${m.i + 1} of ${m.of}` : ''}</p><h2 class="mh">${esc(m.a.name)}</h2><div class="achcard">${achArt(m.a, true)}</div><div class="achwhy"><p>${ic('star')}<span>${esc(m.a.desc)}</span></p><small>${D.TIERS[m.a.tier]} · unlocked on ${longDate(S.ach[m.a.id] || E.dayKey(now()))}</small></div><button class="key cr big" data-act="closeModal">Got it</button></div>`;
// The closing line when nothing was lost: the streak is still there.
const stands = t => { const n = E.streak(S, t); return n > 0 ? `Your ${n}-day streak stands. Two tasks keep it.` : 'Two tasks today start a streak.'; };
// What happened on the days the app was not opened. It never says a streak was lost: it says what is kept and what
// today asks. Hard Mode says what it costs.
MODALS.away = m => {
  const ev = m.ev, P = S.program, t = today(), road = E.onRoad(P), missed = ev.filter(e => e.type === 'missed'), esc_ = ev.filter(e => e.type === 'escaped'), still = ev.filter(e => e.type === 'stands').pop(), reset = ev.find(e => e.type === 'reset'), pass = ev.find(e => e.type === 'pass'), exit = ev.find(e => e.type === 'hardExit'), season = ev.find(e => e.type === 'seasonEnd'), back = ev.filter(e => e.type === 'back').pop(), rest = ev.filter(e => e.type === 'rested');
  const mend = !reset && !back && E.mendable(S, t) ? missed.find(e => e.mend) : null, shortfall = missed.filter(e => e !== mend);
  const title = reset ? 'Back to Day 1' : back ? 'Welcome back' : mend ? 'Yesterday can still count' : missed.length ? (missed.length === 1 ? 'A day fell short' : missed.length + ' days fell short') : season ? 'The season closed' : 'A new day';
  const kept = `<div class="facts three"><div><b>${E.level(S.xp).n}</b><span>level</span></div><div><b>${S.best}</b><span>best streak</span></div><div><b>${Object.keys(S.ach).length}</b><span>achievements</span></div></div>`;
  return `<div class="mbox away"><p class="pill">${ic('clock')} While you were away</p><h2 class="mh">${title}</h2>
    ${reset ? `<p class="line bad">${ic('skull')}<span>Hard Mode: Day ${reset.day} did not reach two tasks and your pass was already used. The run starts again today. Your XP and level stay.</span></p>` : ''}
    ${pass && !reset ? `<p class="line">${ic('shield')}<span>Hard Mode: Day ${pass.day} fell short. Your one pass is now used.</span></p>` : ''}
    ${back ? `${kept}<p class="line">${ic('calendar')}<span>${road ? `The road waited ${plural(back.away, 'day')} for you. You stand on <b>${hereOf(back.day)}</b>, and everything you built is kept.` : `${plural(back.away, 'day')} away are taken out of the arc. It goes on from <b>Day ${dayNo(P, back.day)}</b>, and everything you built is kept.`}</span></p>
      <p class="line up">${ic('trend')}<span>${back.again ? 'Today has your whole board.' : `Today asks <b>${E.tasksOn(S, t).length} of your easiest tasks</b>, a little lighter. The rest come back over the next few days.`}</span></p>` : ''}
    ${mend ? `<p class="line up">${ic('undo')}<span>Day ${dayNo(P, mend.day)} reached ${mend.done} of ${mend.of}. Do <b>${E.mendNeed(S, t)} of today’s ${E.tasksOn(S, t).length} tasks</b> and it counts as kept.</span></p>` : ''}
    ${!reset && !back && shortfall.length ? `<p class="line">${ic('calendar')}<span>${shortfall.length === 1 ? `Day ${dayNo(P, shortfall[0].day)} reached ${shortfall[0].done} of ${shortfall[0].of}.` : `${shortfall.length} days fell short of two tasks.`} Your best streak, ${plural(S.best, 'day')}, stays on your record.</span></p>` : ''}
    ${rest.length ? `<p class="line up">${ic('bed')}<span>${rest.length === 1 ? `A rest day from your pack covered Day ${dayNo(P, rest[0].day)}.` : `${rest.length} rest days from your pack covered the days you missed.`} Your streak stands, and the road waited.</span></p>` : ''}
    ${!reset && esc_.length ? `<p class="line">${ic('eye')}<span>${esc_.length === 1 ? `<b>${esc(esc_[0].foe.name)}</b> got away.` : `${esc_.length} shadows got away.`}</span></p>` : ''}
    ${!reset && still ? `<p class="line">${ic('crown')}<span><b>${esc(still.foe.name)}</b> still stands. It asks ${Math.round(still.mark * 100)}% of the chapter now.</span></p>` : ''}
    ${season ? `<p class="line up">${ic('trophy')}<span>${E.monthName(season.id)} closed. You finished in <b>${esc(season.tier)}</b> with ${fmt(season.xp)} XP. A new season is open.</span></p>` : ''}
    <p class="mtext small">${reset ? 'This is what you signed up for. Go again.' : back ? 'Two tasks today start the next streak.' : mend ? (E.streak(S, t) > 0 ? `Your ${E.streak(S, t)}-day streak holds until tonight. Mend yesterday and it goes on.` : stands(t)) : missed.length ? (road ? 'The road waited. Two tasks today are the next step.' : 'Today is a clean board. Two tasks today start the next streak.') : stands(t)}</p>
    ${exit ? `<button class="key gh big" data-act="leaveHard">Leave Hard Mode</button>` : ''}
    <button class="key or big" data-act="closeModal">${reset ? 'Start Day 1' : 'Back to it'}</button></div>`;
};
acts.leaveHard = () => { E.leaveHard(S); commit(); closeModal(); toast(`${ic('shield')} Hard Mode is off. The program goes on.`); };
