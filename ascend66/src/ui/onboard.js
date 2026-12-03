// ---------- the opening: a poster, a few honest questions, a rating, and a program built from the answers ----------
const QN = D.QUIZ.length;
const obNew = step => ({ step: step || 'welcome', q: 0, quiz: {}, name: (S && !S.sample && S.name) || '', picks: null, hero: false, hard: false, char: true, when: 'day1', scan: 0, again: !!(S && S.program && !S.sample) });
const OB = {};
// A step is drawn under two parts that outlast it: the bar at the top (a way back, how far along this is) and, behind a
// question, its painting. Each question is a new part and comes in afresh; the bar and the painting stay where they are,
// so the line glides on and one painting dissolves into the next instead of the whole top blinking eleven times.
const OB_STEPS = ['name', 'quiz', 'scan', 'rating', 'pick', 'modes'], OB_BAR = new Set(['name', 'quiz', 'rating', 'pick', 'modes']);
function obView() { const o = ui.ob || (ui.ob = obNew()); if (o.step !== 'quiz') o.pic = o.old = null; return (o.step === 'quiz' ? obBan(o) : '') + (OB_BAR.has(o.step) ? obTop(o) : '') + OB[o.step](o); }
// The painting of each step of the opening. A question shows what it asks about: across the top of a phone, and filling the
// upright left half of an open Duo. That half shows a picture two and a half times larger than a task card does, so these
// eleven are kept a second time (`big`): at their full height, cut to the upright part around the subject. `x` is where
// across the painting the subject stands (percent): the phone places the small painting by it, and art/opening.py, which
// makes the large ones, cuts by the same number. A phone never loads the large ones.
const OB_ART = {
  wake: { art: 't-wake', big: art('big-t-wake'), x: 84 }, water: { art: 't-water', big: art('big-t-water'), x: 60 }, move: { art: 't-run', big: art('big-t-run'), x: 84 },
  sleep: { art: 't-sleep', big: art('big-t-sleep'), x: 62 }, phone: { art: 't-screen', big: art('big-t-screen'), x: 50 }, read: { art: 't-read', big: art('big-t-read'), x: 91 },
  focus: { art: 't-deepwork', big: art('big-t-deepwork'), x: 68 }, grit: { art: 't-journal', big: art('big-t-journal'), x: 64 }, self: { art: 't-meditate', big: art('big-t-meditate'), x: 88 },
  pace: { art: 't-workout', big: art('big-t-workout'), x: 76 },
};
// The step that picks the quests, and every other step: the welcome painting, which is upright already (`at` is where it is
// held in the Duo's half, `top` how far down it is held in a phone's band).
const OB_PICK = { art: 't-walk', big: art('big-t-walk'), x: 70 }, OB_HERO = { art: 'hero', big: art('hero'), x: 58, top: 40, at: '58% 30%' };
const obArt = o => (o.step === 'quiz' && OB_ART[D.QUIZ[o.q].id]) || (o.step === 'pick' ? OB_PICK : OB_HERO);
// The bar at the top of every step after the poster: a way back and how far along this is. Over a painting it has no ground.
function obTop(o) {
  const at = o.step === 'name' ? 0 : o.step === 'quiz' ? 1 + o.q : o.step === 'scan' || o.step === 'rating' ? QN + 1 : o.step === 'pick' ? QN + 2 : QN + 3;
  return `<header class="ob-top${o.step === 'quiz' ? ' over' : ''}" data-key="ob-top"><button class="key sq" data-act="obBack" aria-label="Back">${ic('back')}</button>${meter(at / (QN + 3), 'thin')}</header>`;
}
// The painting across the top of a question, on a phone (an open Duo shows it in its left half instead). The one before
// stays underneath while the new one fades in over it.
function obBan(o) {
  const a = obArt(o);
  if (o.pic !== a) { o.old = o.pic; o.pic = a; }
  const layer = (p, cls) => (p ? `<i class="ban-pic${cls}" data-key="ban-${p.art}" style="background-image:url(${art(p.art)});background-position:${p.x}% ${p.top || 0}%"></i>` : '');
  return `<div class="ob-ban" data-key="ob-ban" aria-hidden="true"><div class="ban-move">${layer(o.old, '')}${layer(o.pic, ' in')}</div><i class="ban-shade"></i></div>`;
}
// The program the answers point at, built on the side so the rating screen can show where it leads.
function obDraft(o) {
  const T = E.fresh(1);
  E.begin(T, o.quiz, o.picks || E.suggest(o.quiz), { hero: o.hero }, now());
  return T;
}

OB.welcome = () => `<section class="ob ob-welcome" data-key="ob-welcome">
  <i class="ob-art" style="background-image:url(${art('hero')})"></i><i class="ob-shade"></i><i class="embers"></i>
  <div class="ob-brand">${logo()}<span data-l10n-off><b>Logged</b> In</span></div>
  <div class="ob-copy">
    <p class="eyebrow">A road with no deadline</p>
    <h1 class="poster">Ten chapters. Ten bosses.<br><em>One new baseline.</em></h1>
    <p class="lead">Your habits become daily quests. Clear them to earn XP, hold your streak and watch five stats climb.</p>
    <button class="key or big" data-act="obStart">Begin ${ic('right')}</button>
    <button class="link" data-act="obSample">${ic('eye')} Look around first with a sample Day 14</button>
    <button class="link dim" data-act="restore">Restore a backup</button>
    ${langLink()}
  </div>
</section>`;

OB.name = o => `<section class="ob ob-name" data-key="ob-name">
  <div class="ob-body">
    <p class="eyebrow">First things first</p>
    <h1 class="h-q">What should we call you?</h1>
    <p class="lead">It shows on your league row and on the code you share with friends. A first name or a nickname is plenty.</p>
    <input class="field big" id="ob-name" data-in="obName" data-enter="obNext" maxlength="20" placeholder="Your name" value="${esc(o.name)}" autocomplete="given-name" autocapitalize="words" enterkeyhint="next">
    <p class="why">${ic('info')}<span><b>How long does it take?</b> Researchers at University College London advise expecting a new daily habit to take around ten weeks to become automatic. People differ a lot. Keep every day and the road is ten weeks long. Miss a day and the road waits.</span></p>
  </div>
  <div class="ob-foot"><button class="key or big" data-act="obNext"${o.name.trim() ? '' : ' disabled'}>Continue ${ic('right')}</button></div>
</section>`;

OB.quiz = o => {
  const q = D.QUIZ[o.q], sel = o.quiz[q.id];
  return `<section class="ob ob-quiz" data-key="ob-quiz-${o.q}">
  <div class="ob-body">
    <p class="eyebrow">Question ${o.q + 1} of ${QN}</p>
    <h1 class="h-q">${esc(q.q)}</h1>
    <p class="lead">${esc(q.sub)}</p>
    <div class="opts${q.a.length > 4 ? ' many' : ''}">${q.a.map((a, i) => `<button class="opt${sel === i ? ' on' : ''}" data-act="obAns:${i}"><i>${'ABCDE'[i]}</i><span>${esc(a)}</span>${ic('right')}</button>`).join('')}</div>
  </div>
</section>`;
};

const SCAN = ['Mornings and sleep', 'Body and energy', 'Attention and screens', 'Follow-through', 'Laying out your road'];
OB.scan = o => `<section class="ob ob-scan" data-key="ob-scan">
  <div class="ob-body mid">
    <div class="scan-ring"><i></i><i></i>${logo()}</div>
    <h1 class="h-q">Reading your answers</h1>
    <ul class="scan-list">${SCAN.map((s, i) => `<li class="${o.scan > i ? 'on' : o.scan === i ? 'now' : ''}">${ic(o.scan > i ? 'check' : 'dots')}<span>${s}</span></li>`).join('')}</ul>
  </div>
</section>`;

// The five stats as rows with a bar: used here, on the rating page and on a friend's card.
function statRows(r, from, opt) {
  opt = opt || {};
  return `<div class="stats">${D.STATS.map(s => {
    const v = r[s.id], d = from ? v - from[s.id] : 0;
    return `<div class="stat h-${s.hue}" data-key="stat-${s.id}"><i class="sic">${ic(s.icon)}</i><b class="sn">${s.name}</b>${meter(v / 99)}<b class="sv" data-roll="${v}" data-keep${opt.roll ? ' data-from="0"' : ''}>${v}</b><span class="sd${d > 0 ? ' up' : ''}">${d > 0 ? ic('tri') + '+' + d : ''}</span></div>`;
  }).join('')}</div>`;
}
OB.rating = o => {
  const base = E.baseRating(o.quiz), T = obDraft(o), top = E.ratings(T, 'top'), r = o.when === 'day1' ? base : top;
  const ids = D.STATS.map(s => s.id), hi = ids.reduce((a, b) => (base[b] > base[a] ? b : a)), lo = ids.reduce((a, b) => (base[b] < base[a] ? b : a));
  return `<section class="ob ob-rating" data-key="ob-rating">
  <div class="ob-body">
    <p class="eyebrow">${esc(o.name.trim() || 'Player')}, here is where you start</p>
    <div class="seg2"><button class="${o.when === 'day1' ? 'on' : ''}" data-act="obWhen:day1">Day 1 rating</button><button class="${o.when === 'top' ? 'on' : ''}" data-act="obWhen:top">${lastWeek()} potential</button></div>
    <div class="overall${o.when === 'top' ? ' hot' : ''}"><b data-roll="${E.overall(r)}" data-from="0" data-keep>${E.overall(r)}</b><div><span>Overall</span><em>${o.when === 'top' ? ic('tri') + '+' + (E.overall(top) - E.overall(base)) + ' in ten weeks' : 'out of 99'}</em></div></div>
    ${statRows(r, o.when === 'top' ? base : null, { roll: true })}
    <p class="note">${o.when === 'day1' ? `Your strongest side today is <b>${STAT[hi].name}</b>. The most room to grow is in <b>${STAT[lo].name}</b>, so the program leans on it.` : `This is where the program can take you if you keep showing up. Two tasks a day keep the streak alive. Every task moves a bar.`}</p>
  </div>
  <div class="ob-foot"><button class="key or big" data-act="obNext">Build my program ${ic('right')}</button></div>
</section>`;
};

const PICK_ORDER = Object.keys(D.HABITS).sort((a, b) => (D.HABITS[b].core || 0) - (D.HABITS[a].core || 0));
OB.pick = o => {
  const sug = E.suggest(o.quiz), n = o.picks.length;
  const tile = id => {
    const h = D.HABITS[id], t = E.makeTask(id, o.quiz, o.quiz.pace, o.hero), on = o.picks.includes(id);
    return `<button class="htile${on ? ' on' : ''}" data-act="obPick:${id}" data-key="ht-${id}" aria-pressed="${on}">${pic(h.art, '', .8, true)}<i class="shade"></i>${sug.includes(id) ? '<span class="tag">For you</span>' : ''}<i class="tick">${ic('check')}</i><b>${h.name}</b><small>${esc(E.title(t, E.LEN))} · ${E.freqText(t)}</small></button>`;
  };
  return `<section class="ob ob-pick" data-key="ob-pick">
  <div class="ob-body">
    <p class="eyebrow">Your program</p>
    <h1 class="h-q">Pick your quests</h1>
    <p class="lead">The ones your answers point at are already ticked. Change anything you like. What you see on each one is where it ends up in ${lastChapter()}.</p>
    <button class="herocard${o.hero ? ' on' : ''}" data-act="obHero" aria-pressed="${o.hero}">${pic('strength', '', 1)}<i class="shade"></i><i class="tick">${ic('check')}</i><span class="tag hot">Classic</span><b>Hero routine</b><small>100 push-ups, 100 sit-ups, 100 squats and a 5 km run. Every day, by ${lastChapter()}.</small></button>
    <div class="hgrid">${PICK_ORDER.map(tile).join('')}</div>
  </div>
  <div class="ob-foot"><p class="count"><b>${n}</b> quest${n === 1 ? '' : 's'} · ${n < 3 ? 'pick at least 3' : n > 10 ? '10 at most' : 'Day 1 opens with ' + Math.min(3, n)}</p><button class="key or big" data-act="obNext"${n < 3 || n > 10 ? ' disabled' : ''}>Continue ${ic('right')}</button></div>
</section>`;
};

OB.modes = o => `<section class="ob ob-modes" data-key="ob-modes">
  <div class="ob-body">
    <p class="eyebrow">Last step</p>
    <h1 class="h-q">How do you want to play?</h1>
    <button class="mode${o.char ? ' on' : ''}" data-act="obMode:char" aria-pressed="${o.char}">${cover(D.BOSSES[0].art, 'own')}<i class="shade"></i><span class="sw"><i></i></span><b>Character Mode</b><p>Every day a shadow of an old habit shows up. Your tasks are the hits. Do three quarters of the day and it falls. A boss waits at the end of each chapter, and what they drop is yours to wear.</p></button>
    <button class="mode hard${o.hard ? ' on' : ''}" data-act="obMode:hard" aria-pressed="${o.hard}"><span class="sw"><i></i></span><b>${ic('skull')} Hard Mode</b><ul><li>Miss a day and the run starts over at Day 1.</li><li>You get one pass. It is used on your first miss. No pauses, and no mending a missed day.</li><li>The program cannot be edited once it starts.</li><li>Skipping a task costs 10 XP.</li><li>It cannot be switched off.</li></ul></button>
    <p class="why">${ic('clock')}<span>A new day starts at <b>4:00 in the morning</b>. Two tasks a day keep the streak alive. A missed day can be mended the next day, and the program can be paused when life gets in the way.</span></p>
  </div>
  <div class="ob-foot"><button class="key or big" data-act="obGo">Start Day 1 ${ic('right')}</button></div>
</section>`;

ins.obName = t => { ui.ob.name = t.value; render(); };
acts.obStart = t => { sfx.tap(); buzz('select'); ui.ob.step = 'name'; render(); setTimeout(() => { const f = $('#ob-name'); if (f && !touchy.matches) f.focus(); }, 380); };
acts.obBack = () => {
  const o = ui.ob; sfx.tap();
  if (o.step === 'quiz' && o.q > 0) o.q--;
  else if (o.step === 'name' && o.again) { ui.ob = null; render(); return; }
  else if (o.step === 'quiz' && o.again && !o.askName) { ui.ob = null; render(); return; }
  else { const i = OB_STEPS.indexOf(o.step), to = i <= 0 ? 'welcome' : OB_STEPS[i - 1] === 'scan' ? 'quiz' : OB_STEPS[i - 1]; o.step = to; if (to === 'quiz') o.q = QN - 1; }
  el.view.scrollTop = 0; render();
};
function obScan() {
  const o = ui.ob; o.step = 'scan'; o.scan = 0; render();
  const tick = () => { if (ui.ob !== o || o.step !== 'scan') return; o.scan++; sfx.step(); if (o.scan > SCAN.length) { o.step = 'rating'; o.when = 'day1'; o.picks = o.picks || E.suggest(o.quiz); el.view.scrollTop = 0; render(); setTimeout(() => { if (ui.ob === o && o.step === 'rating' && o.when === 'day1' && !o.touched) { o.when = 'top'; render(); } }, calm.matches ? 60 : 2600); return; } render(); setTimeout(tick, calm.matches ? 30 : 560); };
  setTimeout(tick, calm.matches ? 30 : 620);
}
acts.obAns = (t, i) => {
  const o = ui.ob, q = D.QUIZ[o.q];
  if (o.busy) return;
  o.quiz[q.id] = Number(i); o.picks = null; o.busy = true; sfx.tap(); buzz('select'); render();
  setTimeout(() => { o.busy = false; if (o.q < QN - 1) { o.q++; el.view.scrollTop = 0; render(); } else obScan(); }, calm.matches ? 0 : 240);
};
acts.obWhen = (t, w) => { ui.ob.when = w; ui.ob.touched = true; sfx.tap(); render(); };
acts.obNext = () => {
  const o = ui.ob; sfx.tap();
  if (o.step === 'name') { if (!o.name.trim()) return; o.step = 'quiz'; o.q = 0; if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); }
  else if (o.step === 'rating') o.step = 'pick';
  else if (o.step === 'pick') { if (o.picks.length < 3 || o.picks.length > 10) return; o.step = 'modes'; }
  el.view.scrollTop = 0; render();
};
acts.obPick = (t, id) => { const o = ui.ob, i = o.picks.indexOf(id); if (i >= 0) o.picks.splice(i, 1); else o.picks.push(id); if (!D.HERO.every(h => o.picks.includes(h))) o.hero = false; sfx.tap(); buzz('select'); render(); };
acts.obHero = () => {
  const o = ui.ob; o.hero = !o.hero;
  if (o.hero) { for (const h of D.HERO) if (!o.picks.includes(h)) o.picks.push(h); } else o.picks = o.picks.filter(h => h !== 'situps' && h !== 'squats');
  sfx.tap(); buzz('select'); render();
};
acts.obMode = (t, k) => { ui.ob[k] = !ui.ob[k]; sfx.tap(); buzz('select'); render(); };
acts.obGo = t => {
  const o = ui.ob, real = labSave.take();
  if (real) S = real;                                                            // begun while the Lab's clock was ahead: it starts from the save as it really is,
  if (!S || S.sample) S = E.fresh();
  S.settings.shift = 0;                                                          // and a new program always starts in real time
  S.name = o.name.trim().slice(0, 20) || 'Player';
  E.begin(S, o.quiz, o.picks, { hard: o.hard, char: o.char, hero: o.hero }, now());
  ui.ob = null; ui.tab = 'home'; ui.day = 0; ui.filter = 'todo'; ui.pages = []; ui.sheet = null; ui.seen = 0;
  save(); sfx.clear(); buzz('stamp'); el.view.scrollTop = 0; render(); fx.rise(60);
  showModal('start', {});
};
acts.obSample = () => {
  S = E.sample(Date.now()); labSave.drop(); ui.ob = null; ui.tab = 'home'; ui.day = 0; ui.seen = 0; save(); sfx.tap(); el.view.scrollTop = 0; render();
  toast(`${ic('eye')} This is a sample journey. Start your own from the banner or from Settings.`, '', 4200);
};
// Starts the questions again for a new program (from Settings, or from the banner on the sample).
acts.newProgram = () => { closeSheet(); ui.pages = []; ui.ob = obNew(S.sample ? 'welcome' : 'quiz'); if (!S.sample) ui.ob.askName = false; el.view.scrollTop = 0; render(); };
// A backup, from a file or pasted as text. It is read and checked, then shown beside what is on the phone, and only the
// key on that sheet puts it in place. What was on the phone is kept aside first, and the Backup page offers it back.
const BEFORE = KEY + '.before-restore', BEFORE_OF = BEFORE + '.of';
const runDay = (s, at) => clamp(E.today(s, at), 1, s.program.len);
const stamp = s => JSON.stringify([s.xp, E.lastActive(s), s.program.start]);
// The save on the phone is a restore nobody has played since: the copy kept aside is still the player's own journey and
// must not be written over by a second restore (the wrong file first, then the right one; QA-12).
const untouched = was => { try { return !!localStorage.getItem(BEFORE) && localStorage.getItem(BEFORE_OF) === stamp(was); } catch (e) { return false; } };
function keepAside(was) {
  if (untouched(was)) return true;
  try { const text = JSON.stringify(was); localStorage.setItem(BEFORE, text); return localStorage.getItem(BEFORE) === text; } catch (e) { return false; }
}
const BAD = { empty: ['That file is empty', 'There is nothing in it to restore.'], notours: ['This is not a backup from this app', 'Choose the file the app made when you backed up.'],
  newer: ['This backup is from a newer version', 'Update the app, then restore it. The file is fine.'], damaged: ['This backup is damaged', 'It is a backup from this app, but it cannot be read.'], big: ['That file is too big to be a backup', 'Choose the file the app made when you backed up.'] };
SHEETS.badfile = p => `<div class="sh-body ask plain" data-key="badfile">
  <i class="ask-ic">${ic('ban')}</i>
  <h2 class="sh-h">${(BAD[p.why] || BAD.notours)[0]}</h2>
  <p class="ask-l">${p.name ? `<b data-l10n-off>${esc(p.name)}</b><br>` : ''}${(BAD[p.why] || BAD.notours)[1]}</p>
  <button class="key big cr" data-act="restoreFile">${ic('upload')}Choose another file</button>
  <button class="key big gh" data-act="closeSheet">Cancel</button>
</div>`;
const refuse = (why, name) => { sfx.bad(); buzz('fail'); openSheet('badfile', { why, name: name || '' }); return false; };
// Shows the backup beside what is on the phone. Nothing changes here.
function offerBackup(raw, name) {
  const text = String(raw == null ? '' : raw).trim(), bad = E.why(text);
  if (bad) return refuse(bad, name);
  const s = E.load(text), was = realSave(), real = !!(was && was.program && !was.sample), today = E.dayKey(Date.now());
  let at = '', day = 0;
  try { const o = JSON.parse(text); if (o && typeof o.exportedAt === 'string') { const k = E.dayKey(new Date(o.exportedAt).getTime()); if (/^\d{4}-\d{2}-\d{2}$/.test(k) && E.diffDays(today, k) >= 0) at = k; } if (o && o.day >= 1) day = Math.min(o.day, s.program.len); } catch (e) {}
  // What restoring it today really leaves: the days since are settled on a copy that is thrown away (QA-15).
  let land = 0; try { const c = E.load(text); c.settings.shift = 0; E.settle(c, Date.now()); land = runDay(c, Date.now()); } catch (e) {}
  const bk = Object.assign(sumOf(s, at ? E.noon(at).getTime() : Date.now()), { when: at ? (at === today ? 'saved today' : 'saved ' + dayMon(at)) : 'date unknown' }); if (day) bk.day = day;
  const me = real ? Object.assign(sumOf(was, Date.now() + (was.settings.shift || 0)), { when: 'now' }) : null, age = at ? E.diffDays(today, at) : 0, notes = [];
  if (me && age > 0) notes.push(`This backup was made ${plural(age, 'day')} ago. What you did since is not in it.`);
  if (land && land !== bk.day) notes.push(`Restored today, it goes on from Day ${land}.`);
  if (tl.lift && liftSum(tl.lift).sets) notes.push('The open workout will be discarded.');
  let old = null; if (real && !untouched(was)) old = beforeRestore();
  if (old) notes.push(`The copy kept aside from the last restore (<span data-l10n-off>${esc(old.name)}</span>, Day ${runDay(old, Date.now())}) is replaced.`);
  openSheet('compare', { text, me, bk, notes, bat: at, at: performance.now() });
  return true;
}
const cmpCard = (head, o, lit) => `<div class="cmp-c${lit ? ' lit' : ''}"><small>${head}</small><b data-l10n-off>${esc(o.name)}</b><span>Day ${o.day}</span><span>Level ${o.level} · ${fmt(o.xp)} XP</span><em>${o.when}</em></div>`;
SHEETS.compare = p => `<div class="sh-body cmp" data-key="cmp">
  <h2 class="sh-h">Restore this backup?</h2>
  <div class="cmp-row${p.me ? '' : ' one'}">${p.me ? cmpCard('On ' + PHONE, p.me, p.me.xp >= p.bk.xp) : ''}${cmpCard('In the backup', p.bk, !p.me || p.bk.xp > p.me.xp)}</div>
  ${p.me ? '' : `<p class="cmp-n">Nothing of yours is on ${PHONE} yet.</p>`}
  ${p.notes.map(n => `<p class="cmp-n warm">${ic('info')}<span>${n}</span></p>`).join('')}
  ${p.me ? `<p class="ask-k">${ic('check')}<span>What is on ${PHONE} now is kept aside. You can undo this.</span></p>` : ''}
  <button class="key big cr${p.busy ? ' busy' : ''}" data-act="restoreYes" data-key="cmp-yes">${ic('upload')}Restore</button>
  <button class="key big gh" data-act="closeSheet">Cancel</button>
</div>`;
// The key takes no tap in its first 600 ms and runs once, whatever a hurried thumb does.
acts.restoreYes = () => {
  const p = ui.sheet; if (!p || p.id !== 'compare' || p.out || p.busy || performance.now() - p.at < 600) return;
  const was = realSave(), real = !!(was && was.program && !was.sample);
  if (real && !keepAside(was)) { closeSheet(); toast(`${ic('ban')} There is no room to keep your current progress aside. Back it up first.`, 'bad', 4200); sfx.bad(); return; }
  p.busy = true; render();
  setTimeout(() => { closeSheet(); setTimeout(() => applyBackup(p.text, p.bat, real), 250); }, 350);
};
function applyBackup(text, at, real) {
  const s = E.load(text); if (!s || !s.program) return false;
  stopTools(); ui.queue = [];
  s.settings.shift = 0; s.settings.backupAt = at || '';         // a backup never carries a moved clock; its own date is the last backup
  S = s; labSave.drop(); ui.ob = null; ui.pages = []; ui.sheet = null; ui.tab = 'home'; ui.day = 0; ui.bkNote = null;
  const ev = E.settle(S, now()); ui.seen = E.today(S, now()); commit();
  try { if (real) localStorage.setItem(BEFORE_OF, stamp(S)); } catch (e) {}
  buzz('success'); sfx.done();
  if (saveOk) toast(`${ic('check')} <span>Backup restored: <b data-l10n-off>${esc(S.name)}</b>, Day ${Math.min(today(), S.program.len)}.${real ? ' The Backup page can undo this.' : ''}</span>`, 'good', 4200);
  else toast(`${ic('ban')} Restored for now, but ${PHONE} did not store it. Back up now.`, 'bad', 5200);
  setTimeout(() => afterSettle(ev), 1200);                       // the restored journey is seen first
  return true;
}
// Puts back the save that a restore replaced, and keeps the restored one aside in its place, so this can be undone too.
const beforeRestore = () => { try { const raw = localStorage.getItem(BEFORE), s = raw ? E.load(raw) : null; return s && s.program ? s : null; } catch (e) { return null; } };
acts.unrestore = () => {
  const s = beforeRestore(); if (!s) { try { localStorage.removeItem(BEFORE); localStorage.removeItem(BEFORE_OF); } catch (e) {} render(); return; }
  ask({ icon: 'undo', tone: 'plain', title: 'Undo the last restore?', lost: `<b><span data-l10n-off>${esc(s.name)}</span>, Day ${runDay(s, Date.now())}, level ${E.level(s.xp).n}</b> comes back.`, kept: 'What is here now is kept aside in its place.', yes: 'Bring it back', run: () => {
    const was = realSave();
    try { localStorage.setItem(BEFORE, JSON.stringify(was)); } catch (e) {}
    stopTools(); ui.queue = [];
    S = s; S.settings.shift = 0; labSave.drop(); ui.pages = []; ui.sheet = null; ui.tab = 'home'; ui.day = 0;
    const ev = E.settle(S, now()); ui.seen = E.today(S, now()); commit();
    try { localStorage.setItem(BEFORE_OF, stamp(S)); } catch (e) {}
    buzz('success'); toast(`${ic('undo')} <span>Back to <b data-l10n-off>${esc(S.name)}</b>, Day ${Math.min(today(), S.program.len)}.</span>`, 'good', 3600);
    setTimeout(() => afterSettle(ev), 1200);
  } });
};
// From the first screen, and for a backup kept as text: a file first, the text box only when it is asked for.
SHEETS.restore = p => `<div class="sh-body bk">
  <h2 class="sh-h">Restore a backup</h2>
  <p class="mtext">${S && S.program && !S.sample ? 'You see what is in it before anything changes.' : 'Pick up where a backup left off.'}</p>
  <button class="key or big" data-act="restoreFile">${ic('upload')}Choose a file</button>
  ${p.paste ? `<label class="fl">The backup as text<textarea class="field area raw" id="bk-text" data-in="bkText" rows="4" placeholder="Paste the backup text here" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">${esc(p.text || '')}</textarea></label>
  <button class="key gh big" data-act="restorePaste">${ic('check')}Restore this text</button>` : `<button class="link dim" data-act="restoreText">Paste the text instead</button>`}
</div>`;
acts.restore = () => { sfx.tap(); openSheet('restore', { paste: onTop('backup') }); };
acts.restoreText = () => { if (ui.sheet && ui.sheet.id === 'restore') { ui.sheet.paste = true; render(); const f = $('#bk-text'); if (f) f.focus(); } };
ins.bkText = t => { if (ui.sheet && ui.sheet.id === 'restore') ui.sheet.text = t.value; };
// One file field for the whole app, kept in the page: a loose one can be dropped by the phone before it answers. A
// picker that is closed without a choice says nothing, so nothing waits for it (QA-19).
let picker = null;
acts.restoreFile = () => {
  if (!picker) {
    picker = document.createElement('input'); picker.type = 'file'; picker.accept = 'application/json,text/plain,.json,.txt'; picker.hidden = true; picker.setAttribute('aria-hidden', 'true');
    picker.addEventListener('change', () => {
      const f = picker.files && picker.files[0]; if (!f) return;
      if (f.size > 8e6) { refuse('big', f.name); return; }
      const r = new FileReader();
      r.onload = () => offerBackup(r.result, f.name);
      r.onerror = () => refuse('damaged', f.name);
      r.readAsText(f);
    });
    document.body.appendChild(picker);
  }
  picker.value = ''; picker.click();
};
acts.restorePaste = () => {
  const f = $('#bk-text'); if (!f) return;
  const text = f.value.trim();
  if (!text) { toast(`${ic('copy')} Paste the backup text into the box first.`, '', 2800); f.focus(); return; }
  if (f.blur) f.blur();
  offerBackup(text, '');
};

MODALS.start = () => `<div class="mbox start">
  <p class="pill">${ic('flag')} The program has started</p>
  <h2 class="stamp">Day 1</h2>
  <p class="mtext">Today is light on purpose: ${Math.min(3, E.tasksOn(S, 1).length)} quests. One more opens each day until the whole program is in play.</p>
  <ul class="rules"><li>${ic('flame')}<span><b>Two tasks</b> a day keep your streak alive.</span></li>${S.program.late ? `<li>${ic('moon')}<span>Starting in the evening? <b>Tonight counts</b> if you do two, and cannot be missed if you don't.</span></li>` : ''}<li>${ic('flag')}<span><b>A kept day is a step.</b> Miss one and the road waits.</span></li><li>${ic('trend')}<span>Goals step up <b>each time ${S.program.char ? 'a boss falls' : 'a chapter ends'}</b>.</span></li><li>${ic('clock')}<span>A new day starts at <b>4:00</b>.</span></li></ul>
  <button class="key or big" data-act="closeModal">Let’s go</button>
</div>`;
