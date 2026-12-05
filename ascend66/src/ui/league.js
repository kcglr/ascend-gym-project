// ---------- the league: a season a month long, an oath, a table of rivals, and friends by code ----------
// There is no server. The rivals on the table are simulated on this device (the screen says so), and friends
// reach each other with a code that holds a snapshot of where they stand.
const OATHS = ['Run 5 km without stopping', 'Read two books', 'Up before seven, every weekday', 'No phone in bed', 'Train twelve times this month', 'Clear the board ten times'];
const frameOf = label => String(label || 'Rookie').split(' ')[0].toLowerCase();
// The badge a past season ended on: its league, and its division from the label ("Veteran II").
const pastCrest = label => { const w = String(label || 'Rookie').split(' '); return { name: w[0].toLowerCase(), div: { III: 3, II: 2, I: 1 }[w[1]] || 0 }; };

function oathView(b) {
  return `<div class="league join" data-key="league-join">${panes(`
    <div class="lg-hero">${crest(E.tier(0), 'huge', true)}<p class="eyebrow">${b.name} season · ${leftText(b.left)} left</p><h1 class="poster">Take the <em>oath</em></h1><p class="lead">Name one thing you will have done by the last day of the month. It stands next to your name on the table.</p></div>`, `
    <input class="field big" id="oath" data-in="oath" data-enter="oathGo" maxlength="60" placeholder="Run 5 km without stopping" value="${esc(ui.oath || '')}" autocomplete="off" enterkeyhint="go">
    <div class="chips wrap">${OATHS.map((o, i) => `<button class="chip" data-act="oathPick:${i}">${o}</button>`).join('')}</div>
    <button class="key or big" data-act="oathGo"${(ui.oath || '').trim() ? '' : ' disabled'}>Enter the league ${ic('right')}</button>
    <div class="panel">${lab('Six leagues', 'XP earned this month')}<div class="ladder full">${D.LEAGUE.map(l => `<span class="${tierClass(l)}">${crest(l, 'sm', true)}<b>${l.name}</b><small>${fmt(l.min)}+</small></span>`).join('')}</div></div>
    <p class="why">${ic('info')}<span><b>This is a practice league.</b> The app has no accounts and no server, so the ${D.RIVALS.length} rivals on the table are simulated on this device. Friends are real: swap codes with them once you are in.</span></p>
    ${pastSeasons()}`)}
  </div>`;
}
function friendsView() {
  const code = E.myCode(S, now());
  return `<div class="panel mycode">${lab('Your code', 'a snapshot of today')}<p class="code" data-l10n-off>${code.slice(0, 26)}…${code.slice(-6)}</p>
      <div class="row"><button class="key cr" data-act="codeCopy">${ic('copy')}Copy</button><button class="key gh" data-act="codeShare">${ic('share')}Share</button></div>
      <p class="fine">Send it to a friend. It holds your day, streak, level and last few tasks, and nothing else. Send a new one whenever you want them to see where you are.</p></div>
    <div class="panel addf">${lab('Add a friend')}<div class="row"><input class="field" id="fcode" data-enter="friendAdd" placeholder="Paste their code" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="key or" data-act="friendAdd">Add</button></div></div>
    ${S.friends.length ? `<div class="board">${S.friends.slice().sort((a, b) => b.xp - a.xp).map(f => `<button class="brow frow" data-act="sheet:friend:${Number(f.uid)}" data-key="fr-${Number(f.uid)}">${avatar(f.name, '', frameOf(f.tier))}<span class="who"><b data-l10n-off>${esc(f.name)}</b><small>Day ${Number(f.day)} · ${esc(f.tier)}${f.at ? ' · as of ' + dateText(f.at) : ''}</small></span><span class="xp"><b>${ic('flame')}${Number(f.streak)}</b><small>Lv ${Number(f.level)}</small></span>${ic('right', 'go')}</button>`).join('')}</div>` : empty('users', 'No friends here yet', 'Swap codes with someone who is on their own ten weeks.')}`;
}
// ----- the season: the Spire -----
// The owner, 5 Dec 2026: "leauge page, I want new cooler variants"; of three looks he picked this one. The top is the
// player's badge in a ring that fills toward the next division, their place on one side and the days left on the other.
// Under it the table is one climb up a lit line: each league's badge is a gate on the line, a division a dashed rule,
// every player a step and the player a glowing bead that says how far the one above is. The leagues nobody has reached
// yet fold into one dim gate at the top. On the open Duo the climb has the right half and opens on the player's row.

// The seasons before this one, newest first: the badge each ended on, its month and its XP.
const pastSeasons = () => S.seasons.length ? `<div class="panel">${lab('Earlier seasons')}${S.seasons.slice().reverse().map(s => `<div class="pastrow">${crest(pastCrest(s.tier), 'sm', true)}<span><b>${E.monthName(s.id)}</b><small>${esc(s.tier)} · ${fmt(s.xp)} XP</small></span></div>`).join('')}</div>` : '';
// A division of the climb by its step (0 is Rookie III, 15 is Legend, as E.tier counts them) and the XP it starts at.
// The first division of a league is that league's gate.
function rungAt(s) {
  const L = D.LEAGUE, i = Math.min(L.length - 1, Math.floor(s / 3)), top = i === L.length - 1, k = top ? 0 : s % 3;
  return { i, name: L[i].name, gate: k === 0, label: L[i].name + (top ? '' : ' ' + ['III', 'II', 'I'][k]), floor: top ? L[i].min : Math.round(L[i].min + k * (L[i + 1].min - L[i].min) / 3) };
}
const rungRow = (r, s) => r.gate
  ? `<div class="lsp-gate ${tierClass(r)}" data-key="sg-${s}">${crest(r, 'sm', true)}<b>${r.name}</b><i></i><small>${fmt(r.floor)} XP</small></div>`
  : `<div class="lsp-div ${tierClass(r)}" data-key="sg-${s}"><b>${r.label}</b><i></i><small>${fmt(r.floor)}</small></div>`;
// A player's initial in a hexagon of their own colour (the colour the avatar of the same name has).
const hexOf = (name, lit) => `<span class="lsp-hx${lit ? ' lit' : ''}" style="--h:${Math.abs(E.hash(String(name))) % 360}" aria-hidden="true"><i>${esc(L10N.up(String(name || '?').trim().charAt(0)) || '?')}</i></span>`;
function spireRow(r, b) {
  const t = E.tier(r.xp), m = r.prev - r.rank, top = r.rank <= 3;
  let sub = `<small>${esc(r.oath)}</small>`;
  if (r.you) {
    const up = b.rows[r.rank - 2], dn = b.rows[r.rank], who = p => esc(p.name);   // a name stands in the text as itself ({n} in the tables)
    const pass = up ? (up.xp > r.xp ? `<em>${fmt(up.xp - r.xp)} XP</em> behind ${who(up)}` : `Level with ${who(up)}`) : dn ? `<em>${fmt(r.xp - dn.xp)} XP</em> ahead of ${who(dn)}` : '';
    sub = `${pass ? `<small class="pass">${pass}</small>` : ''}<small class="lsp-oath"${S.season.oath && !S.sample ? ' data-l10n-off' : ''}>${ic('flag')}${esc(r.oath) || 'No oath'}</small>`;
  }
  return `<div class="lsp-row ${tierClass(t)}${top ? ' top' : ''}${r.you ? ' you' : ''}" data-key="sr-${r.you ? 'you' : r.i}"><b class="n">${r.rank}</b>${hexOf(r.name, top || r.you)}<span class="who"><b><span data-l10n-off>${esc(r.name)}</span>${r.you ? ' <span class="vh">you</span>' : ''}${r.flag ? ` <span class="fl-g">${r.flag}</span>` : ''}</b>${sub}</span><span class="mv${m > 0 ? ' up' : m < 0 ? ' dn' : ''}">${m ? ic('tri') + Math.abs(m) : ''}</span><span class="xp"><b>${fmt(r.xp)}</b><small>${r.streak ? ic('flame') + r.streak : ''}</small></span></div>`;
}
// The climb: the leagues above everyone folded together, then each player with the divisions between them, then the
// divisions below the last player down to the floor of Rookie.
function spire(b) {
  const L = D.LEAGUE, above = L.slice(Math.max(...b.rows.map(r => E.tier(r.xp).i)) + 1);
  let out = above.length ? `<div class="lsp-fold" data-key="sfold"><span class="cr">${above.slice().reverse().map(l => crest(l, 'sm', true)).join('')}</span><span><b>${above.map(l => l.name).join(' · ')}</b><small>Nobody has climbed this far yet</small></span></div>` : '', at = null;
  for (const r of b.rows) { const s = E.tier(r.xp).step; if (at != null) for (let k = at; k > s; k--) out += rungRow(rungAt(k), k); out += spireRow(r, b); at = s; }
  for (let k = at; k >= 0; k--) out += rungRow(rungAt(k), k);
  return `<div class="lsp-climb" data-key="climb">${out}</div>`;
}
function spireTop(b) {
  const tr = b.tier, me = b.me, R = 46, C = 2 * Math.PI * R, days = Math.max(1, Math.ceil(b.left / 864e5));
  return `<section class="lsp-top" data-key="stop">
    <b class="lsp-side">#${me.rank}<small>of ${b.rows.length}</small></b>
    <div class="lsp-crest"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="${R}" class="bg"/><circle cx="50" cy="50" r="${R}" class="fg" style="stroke-dasharray:${(C * tr.pct).toFixed(1)} ${C.toFixed(1)}"/></svg>${crest(tr, 'huge')}</div>
    <b class="lsp-side">${days}<small>${days === 1 ? 'day left' : 'days left'}</small></b>
    <h1>${tr.label}</h1>
    <p class="lsp-next"><span>${tr.next ? fmt(tr.next - me.xp) + ' to ' + tr.nextLabel : 'The top league'}</span><span><b data-roll="${me.xp}" data-keep>${fmt(me.xp)}</b> XP this season</span></p>
  </section>`;
}
// Two weeks of the player's XP, a capsule a day: today lit, the days still to come dashed, the league's average a line.
function spireDays(b) {
  const from = Math.max(1, b.dayN - 13), to = Math.min(b.days, from + 13), max = Math.max(b.avg * 1.3, 60, ...b.daily.slice(from - 1));
  let cells = '';
  for (let d = from; d <= to; d++) { const x = d <= b.dayN ? b.daily[d - 1] || 0 : 0; cells += `<i class="${d === b.dayN ? 'now' : d > b.dayN ? 'fut' : ''}${d <= b.dayN && b.avg && x >= b.avg ? ' over' : ''}" style="--p:${(x / max).toFixed(3)}"><b>${d}</b></i>`; }
  return `<div class="lsp-days" data-key="sdays">${lab('Your XP by day', `<span>${b.me.today ? '+' + b.me.today + ' today' : 'nothing yet today'}</span>${b.avg ? `<span class="ak">league avg ${b.avg}</span>` : ''}`)}<div class="cells" style="--avg:${(b.avg / max).toFixed(3)}">${cells}${b.avg ? '<em class="avg"></em>' : ''}</div></div>`;
}
const simNote = () => `<p class="lsp-note">${ic('info')}<span>Rivals are simulated on this device. The table counts from the day you took the oath.</span></p>`;
TABS.league = () => {
  const b = E.board(S, now());
  if (!b.joined) return oathView(b);
  const view = ui.lg === 'friends' ? 'friends' : 'table', aside = cls => `<div class="lsp-aside ${cls}">${pastSeasons()}${simNote()}</div>`;
  return `<div class="league lsp ${tierClass(b.tier)}" data-key="league">${panes(`${spireTop(b)}${spireDays(b)}
    <div class="lsp-tabs" role="tablist"><button class="${view === 'table' ? 'on' : ''}" role="tab" aria-selected="${view === 'table'}" data-act="lgView:table">The table</button><button class="${view === 'friends' ? 'on' : ''}" role="tab" aria-selected="${view === 'friends'}" data-act="lgView:friends">Friends${S.friends.length ? ' · ' + S.friends.length : ''}</button></div>
    ${aside('wideonly')}`, view === 'table' ? spire(b) + aside('phoneonly') : friendsView())}
  </div>`;
};
// On the open Duo the climb has a half of its own: it opens on the player's row, a little above the middle.
function leagueFocus() {
  if (!wide.matches) return;
  const box = $('.league .pb'), me = $('.lsp-row.you'); if (!box || !me) return;
  box.scrollTo({ top: Math.max(0, box.scrollTop + me.getBoundingClientRect().top - box.getBoundingClientRect().top - box.clientHeight * .4), behavior: 'auto' });
}
ins.oath = t => { ui.oath = t.value; const b = $('[data-act="oathGo"]'); if (b) b.disabled = !t.value.trim(); };
acts.oathPick = (t, i) => { ui.oath = OATHS[i]; sfx.tap(); render(); const f = $('#oath'); if (f) f.value = ui.oath; };
acts.oathGo = () => {
  const o = (ui.oath || '').trim(); if (!o) return;
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  const ev = E.joinSeason(S, o, now()); ui.oath = ''; ui.lg = 'table'; commit(); el.view.scrollTop = 0; leagueFocus();
  sfx.clear(); buzz('success'); fx.rise(60);
  toast(`${ic('flag')} You are in. The table counts from today.`, 'good', 3200);
  celebrate(ev);
};
acts.lgView = (t, v) => { if (ui.lg === v) return; ui.lg = v; sfx.tap(); render(); if (v === 'table') leagueFocus(); };
acts.codeCopy = () => copyText(E.myCode(S, now()), 'Code copied. Send it to a friend.');
acts.codeShare = () => shareText(L10N.s(`I am ${S.program.hold ? 'on Day ' + dayNo(S.program, Math.min(today(), S.program.len)) : 'in ' + stageOf(today()).toLowerCase()} in the Logged In app. Add me with this code:`) + '\n' + E.myCode(S, now()));
acts.friendAdd = () => {
  const f = $('#fcode'); if (!f) return;
  const r = E.addFriend(S, f.value, now());
  if (!r.ok) { toast(`${ic('ban')} ${r.why}`, 'bad', 3200); sfx.bad(); return; }
  f.value = ''; if (f.blur) f.blur(); commit(); sfx.done(); buzz('success');
  toast(`${ic('users')} <b>${esc(r.friend.name)}</b> ${r.fresh ? 'added' : 'updated'}: Day ${r.friend.day}, a ${r.friend.streak}-day streak.`, 'good', 3200);
};
SHEETS.friend = p => {
  const f = S.friends.find(x => String(x.uid) === String(p.a)); if (!f) return '';
  return `<div class="sh-body friend"><div class="fhead">${avatar(f.name, 'big', frameOf(f.tier))}<div><h2 class="sh-h" data-l10n-off>${esc(f.name)}</h2><p class="mono">Day ${f.day} · ${esc(f.tier)}</p></div></div>
    ${f.oath ? `<p class="aim">${ic('flag')}<span${f.sample ? '' : ' data-l10n-off'}>${esc(f.oath)}</span></p>` : ''}
    <div class="facts"><div><b>${f.streak}</b><span>streak</span></div><div><b>${f.level}</b><span>level</span></div><div><b>${fmt(f.xp)}</b><span>season XP</span></div><div><b>${f.todayDone}</b><span>done that day</span></div></div>
    ${f.recent.length ? `${lab('Last tasks')}<ul class="jtasks">${f.recent.map(r => `<li class="done">${ic('check')}<span>${esc(r[0])}</span><em>Day ${r[1]}</em></li>`).join('')}</ul>` : ''}
    <p class="fine">${f.sample ? 'A sample friend, so this screen has something to show.' : `This is a snapshot from ${f.at ? dateText(f.at) : 'the day they sent it'}. Ask for a new code to see where they are now.`}</p>
    <div class="row"><button class="key or" data-act="nudge:${f.uid}">${ic('send')}Nudge</button><button class="key gh danger" data-act="friendDrop:${f.uid}">${ic('trash')}Remove</button></div></div>`;
};
acts.nudge = (t, uid) => { const f = S.friends.find(x => String(x.uid) === String(uid)); if (f) shareText(L10N.s(`${f.name}, I am on ${E.onRoad(S.program) ? 'step ' + placeOf(today()).step : 'Day ' + dayNo(S.program, Math.min(today(), S.program.len))} with a ${E.streak(S, today())}-day streak. Your move.`)); };
acts.friendDrop = (t, uid) => { const f = S.friends.find(x => String(x.uid) === String(uid)); if (!f) return; ask({ icon: 'users', tone: 'plain', title: 'Remove this friend?', lost: `<b data-l10n-off>${esc(f.name)}</b> leaves your table. Their code can be added again.`, yes: 'Remove', run: () => { S.friends = S.friends.filter(x => String(x.uid) !== String(uid)); commit(); } }); };
