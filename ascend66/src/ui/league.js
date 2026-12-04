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
    ${S.seasons.length ? `<div class="panel">${lab('Earlier seasons')}${S.seasons.slice().reverse().map(s => `<div class="pastrow">${crest(pastCrest(s.tier), 'sm', true)}<span><b>${E.monthName(s.id)}</b><small>${esc(s.tier)} · ${fmt(s.xp)} XP</small></span></div>`).join('')}</div>` : ''}`)}
  </div>`;
}
function xpBars(b) {
  const days = []; for (let d = Math.max(b.from, b.dayN - 13); d <= b.dayN; d++) days.push([d, b.daily[d - 1] || 0]);
  const max = Math.max(b.avg * 1.25, 60, Math.max.apply(null, days.map(x => x[1])));
  return `<div class="xbars" style="--avg:${(b.avg / max).toFixed(3)}">${days.map(x => `<div class="${x[0] === b.dayN ? 'now' : ''}${x[1] >= b.avg && b.avg ? ' over' : ''}"><i style="--p:${(x[1] / max).toFixed(3)}"></i><b>${x[0]}</b></div>`).join('')}${b.avg ? `<em class="avg"><span>league avg ${b.avg}</span></em>` : ''}</div>`;
}
function tableView(b) {
  let rows = '', last = '';
  for (const r of b.rows) {
    const tr = E.tier(r.xp), mv = r.prev - r.rank;
    if (tr.name !== last) { rows += `<p class="bdiv ${tierClass(tr)}" data-key="bd-${tr.name}">${crest({ name: tr.name }, 'sm', true)}<b>${tr.name}</b><i></i></p>`; last = tr.name; }
    rows += `<div class="brow${r.you ? ' you' : ''}" data-key="br-${r.you ? 'you' : r.i}"><b class="rk${r.rank <= 3 ? ' top' : ''}">${r.rank}</b>${avatar(r.name, '', tr.name.toLowerCase())}<span class="who"><b><span data-l10n-off>${esc(r.name)}</span>${r.you ? ' <i>you</i>' : ''}${r.flag ? ' <span class="fl-g">' + r.flag + '</span>' : ''}</b><small${r.you && r.oath && !S.sample ? ' data-l10n-off' : ''}>${esc(r.oath) || 'No oath'}</small></span><span class="mv${mv > 0 ? ' up' : mv < 0 ? ' dn' : ''}">${mv ? ic('tri') + Math.abs(mv) : ''}</span><span class="xp"><b>${fmt(r.xp)}</b><small>${r.streak ? ic('flame') + r.streak : ''}</small></span></div>`;
  }
  return `<div class="panel lg-chart">${lab('Your XP by day', b.me.today ? '+' + b.me.today + ' today' : 'nothing yet today')}${xpBars(b)}</div>
    <div class="board" data-key="board">${rows}</div>
    <p class="fine center">${ic('info')} Rivals are simulated on this device. The table counts from the day you took the oath.</p>
    ${S.seasons.length ? `<div class="panel">${lab('Earlier seasons')}${S.seasons.slice().reverse().map(s => `<div class="pastrow">${crest(pastCrest(s.tier), 'sm', true)}<span><b>${E.monthName(s.id)}</b><small>${esc(s.tier)} · ${fmt(s.xp)} XP</small></span></div>`).join('')}</div>` : ''}`;
}
function friendsView() {
  const code = E.myCode(S, now());
  return `<div class="panel mycode">${lab('Your code', 'a snapshot of today')}<p class="code" data-l10n-off>${code.slice(0, 26)}…${code.slice(-6)}</p>
      <div class="row"><button class="key cr" data-act="codeCopy">${ic('copy')}Copy</button><button class="key gh" data-act="codeShare">${ic('share')}Share</button></div>
      <p class="fine">Send it to a friend. It holds your day, streak, level and last few tasks, and nothing else. Send a new one whenever you want them to see where you are.</p></div>
    <div class="panel addf">${lab('Add a friend')}<div class="row"><input class="field" id="fcode" data-enter="friendAdd" placeholder="Paste their code" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="key or" data-act="friendAdd">Add</button></div></div>
    ${S.friends.length ? `<div class="board">${S.friends.slice().sort((a, b) => b.xp - a.xp).map(f => `<button class="brow frow" data-act="sheet:friend:${Number(f.uid)}" data-key="fr-${Number(f.uid)}">${avatar(f.name, '', frameOf(f.tier))}<span class="who"><b data-l10n-off>${esc(f.name)}</b><small>Day ${Number(f.day)} · ${esc(f.tier)}${f.at ? ' · as of ' + dateText(f.at) : ''}</small></span><span class="xp"><b>${ic('flame')}${Number(f.streak)}</b><small>Lv ${Number(f.level)}</small></span>${ic('right', 'go')}</button>`).join('')}</div>` : empty('users', 'No friends here yet', 'Swap codes with someone who is on their own ten weeks.')}`;
}
TABS.league = () => {
  const b = E.board(S, now());
  if (!b.joined) return oathView(b);
  const view = ui.lg === 'friends' ? 'friends' : 'table', tr = b.tier;
  return `<div class="league" data-key="league">${panes(`
    <header class="lg-top ${tierClass(tr)}">${crest(tr, 'big')}<div><p class="mono">${b.name} · ${leftText(b.left)} left</p><h1>${tr.label}</h1><p class="oath">${ic('flag')}<span${S.season.oath && !S.sample ? ' data-l10n-off' : ''}>${esc(S.season.oath) || 'No oath'}</span></p></div><b class="rankbig">#${b.me.rank}<small>of ${b.rows.length}</small></b></header>
    <div class="panel lg-prog ${tierClass(tr)}"><div class="row"><b class="sx"><span data-roll="${b.me.xp}" data-keep>${fmt(b.me.xp)}</span> XP this season</b><span>${tr.next ? fmt(tr.next - b.me.xp) + ' to ' + tr.nextLabel : 'The top league'}</span></div>${meter(tr.pct, 'fat')}
      <div class="ladder">${D.LEAGUE.map((l, i) => `<span class="${tierClass(l)}${i === tr.i ? ' on' : i < tr.i ? ' past' : ''}">${crest(i === tr.i ? tr : l, 'sm', true)}<small>${l.name}</small></span>`).join('')}</div></div>`, `
    <div class="seg2"><button class="${view === 'table' ? 'on' : ''}" data-act="lgView:table">The table</button><button class="${view === 'friends' ? 'on' : ''}" data-act="lgView:friends">Friends${S.friends.length ? ' · ' + S.friends.length : ''}</button></div>
    ${view === 'table' ? tableView(b) : friendsView()}`)}
  </div>`;
};
ins.oath = t => { ui.oath = t.value; const b = $('[data-act="oathGo"]'); if (b) b.disabled = !t.value.trim(); };
acts.oathPick = (t, i) => { ui.oath = OATHS[i]; sfx.tap(); render(); const f = $('#oath'); if (f) f.value = ui.oath; };
acts.oathGo = () => {
  const o = (ui.oath || '').trim(); if (!o) return;
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  const ev = E.joinSeason(S, o, now()); ui.oath = ''; ui.lg = 'table'; commit(); el.view.scrollTop = 0;
  sfx.clear(); buzz('success'); fx.rise(60);
  toast(`${ic('flag')} You are in. The table counts from today.`, 'good', 3200);
  celebrate(ev);
};
acts.lgView = (t, v) => { if (ui.lg === v) return; ui.lg = v; sfx.tap(); render(); };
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
