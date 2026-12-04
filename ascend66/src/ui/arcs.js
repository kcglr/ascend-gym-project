// ---------- after the last week: graduating, the look back, the keepsake, Hold or Climb, and the pause ----------
// The first arc is the road the questions built: ten chapters. Its tenth boss falling graduates it (a Hold arc is ten
// weeks, and keeping its last day does): a look back over
// the arc opens, ends on a keepsake card and asks what comes next. Without an answer the next day holds by itself, and
// for a week the Today page still offers the choice.

// The number a day carries in the header: the arc day, or in a Hold the days since Day 1 of the first arc.
const dayNo = (P, day) => (P.hold ? (P.before || 0) + day : day);
const keepOf = id => S.keeps.find(k => k.id === id) || null;
// How long a finished arc was, in words: its weeks, or its days for an arc from before arcs were whole weeks.
const kWeeks = k => Math.ceil((k.len || E.LEN) / 7);
const kSpan = k => ((k.len || E.LEN) % 7 ? plural(k.len, 'day') : kWeeks(k) === 10 ? 'ten weeks' : plural(kWeeks(k), 'week'));
// The keepsake the choice on Today is about: this arc's on its last day, the one before in the first week of the next.
function choiceKeep(c) { const P = S.program; return c === 'last' ? keepOf(P.id) : S.keeps.filter(k => k.arc === (P.arc || 1) - 1).pop() || null; }
const clsName = id => (D.CLASSES[id] || D.CLASSES.all).name;
const overallOf = r => (r && Object.keys(r).length ? E.overall(r) : 0);

// ----- the choice -----
// The most striking raise a Climb would bring, as "Push-ups 40 → 50 reps".
function bestRaise(list) {
  let best = null;
  for (const x of list) { if (x.to <= x.from) continue; const r = x.to / x.from; if (!best || r > best.r) best = Object.assign({ r }, x); }
  if (!best) return null;
  const tk = E.task(S, best.id), h = E.H(tk);
  return { tk, h, text: `${esc(h.name || tk.title)} ${E.num(best.from)} → ${E.num(best.to)} ${esc(h.unit || '')}`.trim() };
}
function arcChoice(c, inLook) {
  const P = S.program, cl = E.climbs(S), up = cl.filter(x => x.to > x.from), raise = bestRaise(cl), next = c === 'auto' ? P.arc : (P.arc || 1) + 1;
  const pick = ui.arcPick || (c === 'auto' && !P.hold ? 'climb' : 'hold'), streak = E.streak(S, today());
  const hold = `<button class="mode arcm${pick === 'hold' ? ' on' : ''}" data-act="arcPick:hold" aria-pressed="${pick === 'hold'}">${cover('meditate')}<i class="shade"></i><span class="sw"><i></i></span><b>Hold</b><p>Every habit stays at the goal it has now. One free rest day a week. No end day.</p></button>`;
  const climb = `<button class="mode arcm${pick === 'climb' ? ' on' : ''}" data-act="arcPick:climb" aria-pressed="${pick === 'climb'}">${cover(raise ? raise.h.art || 'strength' : 'strength')}<i class="shade"></i><span class="sw"><i></i></span><b>Climb <small>Arc ${next} · ten chapters</small></b><p>${up.length ? `${up.length} of ${cl.length} habits climb, up to a quarter more. ${raise ? `<span class="raise">${raise.text}</span>` : ''}` : 'Your habits are at their ceilings. A Climb brings back the bosses and lets the bars rise.'}</p></button>`;
  const head = c === 'last' ? `<h2 class="arch">Tomorrow: hold or climb?</h2><p class="sub">Choose now and Day ${dayNo(P, P.len) + 1} starts the way you want. If you don’t, you hold.</p>`
    : `<h2 class="arch">Hold what you built, or climb?</h2><p class="sub">${P.hold ? 'You are holding for now.' : 'You are climbing.'} You can change it until Day ${(P.before || 0) + 7}, and your streak stays either way.</p>`;
  const go = pick === 'hold' ? (c === 'auto' && P.hold ? 'Keep holding' : 'Hold what I built') : `Climb into Arc ${next}`;
  return `${head}<div class="arcmodes">${hold}${climb}</div>
    ${c === 'last' && streak ? `<p class="line up">${ic('flame')}<span>Your <b>${streak}-day streak</b> comes along.</span></p>` : ''}
    <button class="key or big" data-act="arcGo">${go} ${ic('right')}</button>
    ${inLook ? `<button class="link" data-act="lookDone">Decide later</button>` : c === 'auto' ? `<button class="link" data-act="newProgram">Start over with new questions</button>` : ''}`;
}
// On Today: the keepsake of the arc just finished and the choice, while it is open.
function arcCard() {
  const P = S.program, c = E.choice(S, now());
  if (!c || (c === 'last' && !P.grad)) return '';
  if (c === 'chosen') return `<p class="line up arcnext" data-key="arcnext">${ic(P.next.hold ? 'shield' : 'trend')}<span>Tomorrow: <b>${P.next.hold ? 'Hold' : 'Climb into Arc ' + ((P.arc || 1) + 1)}</b>. Your streak comes along.</span><button class="link" data-act="arcUndo">Change</button></p>`;
  const k = choiceKeep(c);
  return `<section class="arccard" data-key="arccard">
    ${k ? `<button class="kpill" data-act="look:${k.id}">${keepMini(k)}<span><b>${k.hold ? 'Held ' + kSpan(k) : 'Graduated'}</b><small>Level ${k.level} · ${esc(clsName(k.cls))} · ${k.kept} of ${k.len} days kept</small></span>${ic('right')}</button>` : ''}
    ${arcChoice(c)}</section>`;
}
SHEETS.arc = p => {
  const P = S.program, live = P.tasks.filter(t => !t.end), keep = ui.arcKeep || (ui.arcKeep = live.map(t => t.id)), min = Math.min(3, live.length), hold = p.hold;
  const cl = {}; for (const x of E.climbs(S)) cl[x.id] = x;
  const row = t => {
    const on = keep.includes(t.id), h = E.H(t), x = cl[t.id], unit = h.unit ? ' ' + esc(h.unit) : '';
    const val = v => (h.kind === 'time' ? (h.span ? E.span(v) : E.clock(v)) : E.num(v) + unit);
    const what = hold || !x ? (x ? `Stays at ${val(x.from)}` : E.freqText(t)) : x.to > x.from ? `${E.num(x.from)} → <b>${E.num(x.to)}</b>${unit} by ${lastChapter()}` : `Holds at ${val(x.from)}`;
    return `<button class="arcrow${on ? ' on' : ''}" data-act="arcKeep:${t.id}" aria-pressed="${on}">${ic(h.icon || 'spark')}<span><b>${esc(h.name || t.title)}</b><small>${what}</small></span><i class="tick">${ic('check')}</i></button>`;
  };
  const modes = [P.char ? 'Character Mode on' : 'Character Mode off', P.hard ? 'Hard Mode on' : ''].filter(Boolean).join(' · ');
  return `<div class="sh-body"><h2 class="sh-h">${hold ? 'Hold these habits' : 'Climb with these habits'}</h2>
    <p class="sub">${hold ? 'Untick any you want to drop. At least three stay.' : 'Each climbs a little with every chapter. Water, protein, a daily run and the clock habits hold where they are, because more is not healthier there.'}</p>
    <div class="arcrows">${live.map(row).join('')}</div>
    ${hold ? '' : `<p class="fine">You can add up to two new habits with the + on Today.</p>`}
    <p class="fine">${modes}, as before.</p>
    <button class="key or big" data-act="arcDo:${hold ? 1 : 0}"${keep.length < min ? ' disabled' : ''}>${hold ? 'Hold' : 'Climb'} with ${plural(keep.length, 'habit')}</button></div>`;
};
acts.arcPick = (t, k) => { ui.arcPick = k; sfx.tap(); render(); };
acts.arcGo = () => { const hold = (ui.arcPick || (S.program.hold || E.choice(S, now()) === 'last' ? 'hold' : 'climb')) === 'hold'; ui.arcKeep = null; sfx.tap(); openSheet('arc', { hold }); };
acts.arcKeep = (t, id) => { const k = ui.arcKeep || []; ui.arcKeep = k.includes(id) ? k.filter(x => x !== id) : k.concat(id); sfx.tap(); render(); };
acts.arcDo = (t, h) => {
  const P = S.program, hold = h === '1', live = P.tasks.filter(x => !x.end), keep = (ui.arcKeep || []).filter(id => live.some(x => x.id === id));
  const c = E.choice(S, now()), ev = E.choose(S, { hold, keep: keep.length === live.length ? null : keep }, now());
  if (!ev.length) return;
  ui.arcPick = null; ui.arcKeep = null; ui.day = 0;
  if (ui.ob && ui.ob.step === 'look') { const k = keepOf(ui.ob.id); if (k) E.seeKeep(S, k.id); ui.ob = null; }
  sfx.rise(); buzz('level');
  commit(); closeSheet();
  if (c === 'last') toast(`${ic(hold ? 'shield' : 'trend')} Tomorrow you ${hold ? 'hold' : 'climb into Arc ' + (P.arc + 1)}.`, 'good', 3200);
  else toast(`${ic(hold ? 'shield' : 'trend')} ${hold ? 'You hold.' : 'Arc ' + S.program.arc + ' is a Climb now.'} Your streak stays.`, 'good', 3200);
  celebrate(ev.filter(e => e.type !== 'arc'));
};
acts.arcUndo = () => { E.unchoose(S); sfx.tap(); commit(); };

// ----- the keepsake card -----
function keepMini(k) { return `<i class="kmini" style="background-image:url(${art('keepsake')})"><b>${kWeeks(k)}</b></i>`; }
function keepFace(k, big) {
  const top = E.klass(k.r1).top, s = STAT[top] || D.STATS[0], o0 = overallOf(k.r0), o1 = overallOf(k.r1);
  return `<div class="qcard kcard r-m h-${s.hue}${big ? ' big' : ''}"${big ? ' data-tilt' : ''}><i class="qart" style="background-image:url(${art('keepsake')})"></i><i class="qveil"></i><i class="qfoil"></i><i class="qglare"></i><i class="qspark"><i></i><i></i><i></i><i></i><i></i></i><i class="qframe"></i>
    <p class="qtop"><span>${ic(s.icon)}${esc(clsName(k.cls))}</span><em>${gems(3)}Mythic</em></p>
    <div class="ktext"><p class="kn"><em>${kWeeks(k)}</em> weeks</p><p class="kname" data-l10n-off>${esc(k.name || 'Player')}</p><p class="kdate">${k.start ? longDate(k.start) + ' – ' : ''}${k.date ? longDate(k.date) : ''}</p>
      <div class="krows">${D.STATS.map(x => `<p class="h-${x.hue}"><span>${x.name}</span><b>${k.r0[x.id] != null ? k.r0[x.id] : '–'} → <em>${k.r1[x.id] != null ? k.r1[x.id] : '–'}</em></b></p>`).join('')}</div>
      <p class="kfoot"><span>Overall ${o0} → ${o1}</span><span>${k.hold ? 'Hold · ' : ''}Arc ${k.arc}</span></p></div></div>`;
}
// The keepsake as a picture to keep: 1080 x 1512, the painting, the fade, the frame and the words. Foil and glare stay on screen.
async function keepPicture(k) {
  const W = 1080, H = 1512, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  try { await Promise.all(['900 120px Saira', '700 40px Figtree', '600 30px "JetBrains Mono"'].map(f => document.fonts.load(f))); } catch (e) {}
  const img = await new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = art('keepsake'); });
  g.fillStyle = '#17111d'; g.fillRect(0, 0, W, H);
  if (img) { const s = Math.max(W / img.width, H / img.height); g.drawImage(img, (W - img.width * s) / 2, (H - img.height * s) / 2, img.width * s, img.height * s); }
  const fade = g.createLinearGradient(0, 0, 0, H);
  fade.addColorStop(0, 'rgba(27,20,34,.45)'); fade.addColorStop(.14, 'rgba(27,20,34,0)'); fade.addColorStop(.3, 'rgba(27,20,34,0)'); fade.addColorStop(.52, 'rgba(27,20,34,.82)'); fade.addColorStop(1, 'rgba(27,20,34,.97)');
  g.fillStyle = fade; g.fillRect(0, 0, W, H);
  const gold = tok('--go') || '#f0c053', pearl = tok('--or2') || '#ffd0b0', ink = tok('--ink') || '#fff4ec', mut = tok('--mut') || '#c8b5bd';
  const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const edge = g.createLinearGradient(0, 0, W, H); edge.addColorStop(0, '#fff3c4'); edge.addColorStop(.3, gold); edge.addColorStop(.55, '#7a5a1c'); edge.addColorStop(.8, gold); edge.addColorStop(1, '#fff3c4');
  g.lineWidth = 14; g.strokeStyle = edge; rr(7, 7, W - 14, H - 14, 54); g.stroke();
  g.lineWidth = 2; g.strokeStyle = 'rgba(240,192,83,.5)'; rr(30, 30, W - 60, H - 60, 38); g.stroke();
  g.textBaseline = 'alphabetic';
  g.font = '600 30px "JetBrains Mono", monospace'; g.fillStyle = gold; g.textAlign = 'right'; g.fillText('◆◆◆◆ ' + L10N.up(L10N.s('Mythic')), W - 70, 100);
  g.textAlign = 'left'; g.fillStyle = pearl; g.fillText(L10N.up(L10N.s(clsName(k.cls))), 70, 100);
  let y = 760;
  g.font = '900 190px Saira, "Arial Narrow", sans-serif'; g.fillStyle = ink; const n = String(kWeeks(k));
  const sheen = g.createLinearGradient(70, 0, 70 + g.measureText(n).width, 0); sheen.addColorStop(0, tok('--sh1') || '#ffd27a'); sheen.addColorStop(.5, tok('--sh2') || '#ff9a8b'); sheen.addColorStop(1, tok('--sh3') || '#d39bff');
  g.fillStyle = sheen; g.fillText(n, 70, y); const w = g.measureText(n + ' ').width; g.fillStyle = ink; g.fillText(L10N.up(L10N.s('weeks')), 70 + w, y);
  y += 92; g.font = '800 84px Saira, sans-serif'; g.fillStyle = ink; g.fillText(L10N.up(k.name || L10N.s('Player')), 70, y);
  y += 52; g.font = '500 28px "JetBrains Mono", monospace'; g.fillStyle = mut; g.fillText(L10N.up((k.start ? L10N.s(longDate(k.start)) + ' – ' : '') + (k.date ? L10N.s(longDate(k.date)) : '')), 70, y);
  y += 40;
  for (const s of D.STATS) {
    y += 64; g.font = '700 40px Figtree, sans-serif'; g.fillStyle = tok('--' + s.hue) || ink; g.textAlign = 'left'; g.fillText(L10N.s(s.name), 70, y);
    g.textAlign = 'right'; g.font = '800 44px Saira, sans-serif'; const a = (k.r0[s.id] != null ? k.r0[s.id] : '–') + ' → ', b = String(k.r1[s.id] != null ? k.r1[s.id] : '–');
    g.fillStyle = ink; g.fillText(b, W - 70, y); g.fillStyle = mut; g.fillText(a, W - 70 - g.measureText(b).width, y);
  }
  y += 70; g.strokeStyle = 'rgba(240,192,83,.4)'; g.lineWidth = 2; g.beginPath(); g.moveTo(70, y - 44); g.lineTo(W - 70, y - 44); g.stroke();
  g.font = '600 30px "JetBrains Mono", monospace'; g.textAlign = 'left'; g.fillStyle = gold; g.fillText(L10N.up(L10N.s(`Overall ${overallOf(k.r0)} → ${overallOf(k.r1)}`)), 70, y);
  g.textAlign = 'right'; g.fillText(L10N.up(L10N.s(`${k.hold ? 'Hold · ' : ''}Arc ${k.arc}`)) + (appName() ? ' · ' + appName().toUpperCase() : ''), W - 70, y);
  return new Promise(res => c.toBlob(b => res(b), 'image/png'));
}
// The app's name as the page's head gives it, so the keepsake follows a rename of the app without its own copy.
const appName = () => ((document.querySelector('meta[name="application-name"]') || {}).content || document.title || '').trim();
async function keepGive(k, share) {
  const blob = await keepPicture(k); if (!blob) { toast('Could not make the picture.', 'bad'); return; }
  const app = appName(), line = L10N.s(`${k.kept} of ${k.len} days kept in ${kSpan(k)}. Arc ${k.arc}${app ? ' of ' + app : ''}.`);
  const name = (app.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'keepsake') + '-arc' + k.arc + '.png', file = typeof File === 'function' ? new File([blob], name, { type: 'image/png' }) : null;
  try { if (file && navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: app || undefined, text: share ? line : undefined }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  if (share) { shareText(line); return; }
  try { const a = document.createElement('a'), url = URL.createObjectURL(blob); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000); toast(`${ic('download')} Saved as a picture.`, 'good'); }
  catch (e) { toast('This view cannot save pictures. Try the app on your phone.', 'bad'); }
}
acts.keepSave = (t, id) => { const k = keepOf(id); if (k) keepGive(k, false); };
acts.keepShare = (t, id) => { const k = keepOf(id); if (k) keepGive(k, true); };
MODALS.keep = m => { const k = keepOf(m.id); return k ? `<div class="mbox cardbox"><p class="pill">${ic('crown')} Keepsake · Arc ${k.arc}</p><div class="flip kflip"><div class="turn">${keepFace(k, true)}</div></div><div class="row"><button class="key gh" data-act="keepSave:${k.id}">${ic('download')}Save</button><button class="key gh" data-act="keepShare:${k.id}">${ic('share')}Share</button></div><button class="key gh" data-act="look:${k.id}">Look back again</button><button class="key or big" data-act="closeModal">Close</button></div>` : ''; };
acts.keepOpen = (t, id) => { if (keepOf(id)) { sfx.tap(); showModal('keep', { id }); } };

// ----- the look back: the opening played backwards, one thing per step -----
function lookSteps(k) {
  const full = k.arc === 1, s = ['poster'];
  if (!k.hold) s.push('bars');
  s.push('days');
  if (full && k.tot && k.tot.length) s.push('tot');
  if (full && k.wk) s.push('week');
  if (full && (k.j0 || (k.ph && k.ph.length))) s.push('words');
  s.push('card');
  const c = E.choice(S, now());
  if ((c === 'auto' || (c === 'last' && S.program.id === k.id)) && choiceKeep(c) === k) s.push('next');
  return s;
}
function lookOpen(id) {
  const k = keepOf(id); if (!k) return;
  closeSheet(); ui.pages = []; ui.arcPick = null;
  ui.ob = { step: 'look', id, i: 0 }; el.view.scrollTop = 0; render();
  sfx.clear(); buzz('stamp'); fx.confetti(); fx.rise(90);
}
function lookDone() { const o = ui.ob; if (o && o.step === 'look') { E.seeKeep(S, o.id); ui.ob = null; commit(); } }
acts.look = (t, id) => { closeModal(true); lookOpen(id); };
acts.lookDone = () => { sfx.tap(); lookDone(); };
acts.lookNext = () => { const o = ui.ob, n = lookSteps(keepOf(o.id)).length; sfx.step(); if (o.i + 1 >= n) { lookDone(); return; } o.i++; el.view.scrollTop = 0; render(); };
acts.lookBack = () => { const o = ui.ob; sfx.tap(); if (o.i <= 0) { lookDone(); return; } o.i--; el.view.scrollTop = 0; render(); };
const habitTotal = x => { const h = D.HABITS[x.h]; return h.kind === 'count' && x.n ? `${E.num(Math.round(x.n * 10) / 10)} ${esc(h.unit)}` : plural(x.d, 'day'); };
OB.look = o => {
  const k = keepOf(o.id); if (!k) { ui.ob = null; return ''; }
  const steps = lookSteps(k), i = Math.min(o.i, steps.length - 1), step = steps[i], last = i === steps.length - 1;
  const top = `<header class="ob-top"><button class="key sq" data-act="lookBack" aria-label="Back">${ic('back')}</button>${meter((i + 1) / steps.length, 'thin')}</header>`;
  const foot = label => `<div class="ob-foot"><button class="key or big" data-act="lookNext">${label} ${ic('right')}</button></div>`;
  const P = S.program, tomorrow = S.program.id === k.id;
  let body = '', btn = 'Next';
  if (step === 'poster') {
    return `<section class="ob ob-welcome ob-look look-poster" data-key="look-${k.id}-0">
      <i class="ob-art" style="background-image:url(${art('keepsake')})"></i><i class="ob-shade"></i><i class="embers"></i>
      <header class="ob-top clear"><button class="key sq" data-act="lookBack" aria-label="Close">${ic('x')}</button>${meter(1 / steps.length, 'thin')}</header>
      <div class="ob-copy">
        <p class="eyebrow">${k.hold ? kSpan(k).replace(/^./, c => c.toUpperCase()) + ' held' : k.arc === 1 ? 'Program complete' : 'Arc ' + k.arc + ' complete'}</p>
        <h1 class="poster"><em>${kWeeks(k)}</em> / ${kWeeks(k)}</h1>
        <p class="lead">${k.arc === 1 ? `${esc(k.name || 'You')}, ${kSpan(k)} ago you answered a few questions about yourself. Look at what you built.` : `${esc(k.name || 'You')}, another ${kSpan(k)}. Here is what they held.`}</p>
        <button class="key or big" data-act="lookNext">Look back ${ic('right')}</button>
      </div></section>`;
  }
  if (step === 'bars') {
    const o0 = overallOf(k.r0), o1 = overallOf(k.r1);
    body = `<p class="eyebrow">${k.arc === 1 ? 'Day 1 against the last day' : 'Start of the arc against its end'}</p>
      <div class="overall hot"><b data-roll="${o1}" data-from="${o0}" data-keep>${o1}</b><div><span>Overall</span><em>${ic('tri')}+${o1 - o0} from ${o0}</em></div></div>
      ${statRows(k.r1, k.r0, { roll: true })}
      <p class="pill">${ic('medal')} Class: ${esc(clsName(k.cls))}</p>`;
  } else if (step === 'days') {
    const cells = (k.days || '').split('').map((x, d) => `<i class="${x === 'r' ? 'r' : x}">${d + 1}</i>`).join('');
    body = `<p class="eyebrow">Day by day</p><h1 class="poster lk"><em>${k.kept}</em> <small>of ${k.len} days kept</small></h1>
      <div class="cal lcal">${cells}</div>
      <div class="facts three"><div><b>${k.clear}</b><span>boards cleared</span></div><div><b>${k.best}</b><span>best streak</span></div><div><b>${k.level}</b><span>level</span></div></div>`;
  } else if (step === 'tot') {
    const list = k.tot.slice(), lead = list.filter(x => D.HABITS[x.h].kind === 'count' && x.n).sort((a, b) => b.d - a.d)[0] || list[0], h = D.HABITS[lead.h];
    body = `<p class="eyebrow">What the days added up to</p>
      <div class="lktot">${cover(h.art || 'desk')}<i class="shade"></i><b>${habitTotal(lead)}</b><span>${esc(h.name)}</span></div>
      <div class="lkrows">${list.filter(x => x !== lead).map(x => `<p>${ic(D.HABITS[x.h].icon || 'spark')}<span>${esc(D.HABITS[x.h].name)}</span><b>${habitTotal(x)}</b></p>`).join('')}</div>`;
  } else if (step === 'week') {
    const w = k.wk, ticks = (k.days || '').slice((w.n - 1) * 7, w.n * 7).split('').map(x => `<i class="${x}"></i>`).join('');
    body = w.kept === 7 ? `<p class="eyebrow">The hardest week</p><h1 class="h-q">Week ${w.n} asked the most, and you kept all seven days.</h1><div class="strip big7">${ticks}</div><p class="lead">No week broke you.</p>`
      : `<p class="eyebrow">The hardest week</p><h1 class="h-q">Week ${w.n}: ${w.kept} of ${w.of} days kept.</h1><div class="strip big7">${ticks}</div>
        <p class="lead">${w.aof ? `The week after, you kept ${w.after} of ${w.aof}. ${w.after > w.kept ? 'You came back.' : 'You kept going.'}` : 'You kept going.'}</p>`;
  } else if (step === 'words') {
    const ph = k.ph || [];
    body = `<p class="eyebrow">In your own words</p>
      ${k.j0 ? `<blockquote class="lkq">“<span data-l10n-off>${esc(k.j0.note)}</span>”<small>Day ${k.j0.d}</small></blockquote>` : ''}
      ${ph.length ? `<div class="lkph${ph[1] !== ph[0] ? ' two' : ''}"><figure><img data-photo="${k.id}:${ph[0]}" alt="Photo from Day ${ph[0]}"><figcaption>Day ${ph[0]}</figcaption></figure>${ph[1] !== ph[0] ? `<figure><img data-photo="${k.id}:${ph[1]}" alt="Photo from Day ${ph[1]}"><figcaption>Day ${ph[1]}</figcaption></figure>` : ''}</div>`
        : k.jl ? `<blockquote class="lkq">“<span data-l10n-off>${esc(k.jl.note)}</span>”<small>Day ${k.jl.d}</small></blockquote>` : ''}`;
  } else if (step === 'card') {
    body = `<p class="eyebrow">Your keepsake</p><div class="lkcard">${keepFace(k, true)}</div>
      <div class="row"><button class="key gh" data-act="keepSave:${k.id}">${ic('download')}Save picture</button><button class="key gh" data-act="keepShare:${k.id}">${ic('share')}Share</button></div>
      <p class="fine center">It stays in your Collection.</p>`;
    btn = last ? 'Back to today' : tomorrow ? `Day ${dayNo(P, P.len) + 1} starts tomorrow` : 'What comes next';
  } else if (step === 'next') {
    const c = E.choice(S, now());
    return `<section class="ob ob-look look-next" data-key="look-${k.id}-${i}">${top}<div class="ob-body"><p class="eyebrow">${c === 'last' ? `Day ${dayNo(P, P.len) + 1} starts tomorrow` : `Day ${dayNo(P, today())} has begun`}</p>${arcChoice(c, true)}</div></section>`;
  }
  if (last && step !== 'card') btn = 'Back to today';
  return `<section class="ob ob-look look-${step}" data-key="look-${k.id}-${i}">${top}<div class="ob-body">${body}</div>${foot(btn)}</section>`;
};

// ----- the pause -----
// The streak sheet offers it outside Hard Mode: 3 to 14 days, starting today unless today is already kept.
function pausePane() {
  const P = S.program, t = today(), left = E.pauseLeft(S), n = clamp(ui.pauseN || Math.min(7, left), E.PAUSE_MIN, Math.min(E.PAUSE_MAX, left));
  const k = E.dayKey(now()), from = E.keptRaw(S, t) === true ? E.addDays(k, 1) : k, back = E.addDays(from, n), waits = from === k ? t : t + 1;
  return `<div class="sh-body"><h2 class="sh-h">${ic('pause')} Pause the arc</h2>
    <p class="sub">For illness, travel or a week that needs you elsewhere. The day, the goals and the streak wait. ${plural(left, 'pause day')} left in this arc.</p>
    <div class="pickn">${[3, 7, 14].map(d => `<button class="${d === n ? 'on' : ''}" data-act="pauseN:${d}"${d > left ? ' disabled' : ''}>${d} days</button>`).join('')}</div>
    <p class="line">${ic('calendar')}<span>${from === k ? 'Starts today.' : 'Today is kept, so it starts tomorrow.'} Back on <b>${dateText(back)}</b>, and Day ${dayNo(P, waits)} waits for you. You can end it early from its third day.</span></p>
    <button class="key or big" data-act="pauseGo:${n}">Pause for ${n} days</button>
    <button class="key gh big" data-act="sheet:streak">Not now</button></div>`;
}
acts.pauseOpen = () => { ui.pauseN = 0; sfx.tap(); openSheet('streak', { pause: true }); };
acts.pauseN = (t, d) => { ui.pauseN = Number(d); sfx.tap(); render(); };
acts.pauseGo = (t, d) => { if (!E.pause(S, Number(d), now())) return; sfx.skip(); ui.day = 0; ui.seen = E.today(S, now()) + (E.paused(S, now()) ? 'p' : ''); commit(); closeSheet(); toast(`${ic('pause')} Paused. Rest well.`, 'good'); };
acts.resume = () => { if (!E.resume(S, now())) return; sfx.rise(); ui.day = 0; const ev = E.settle(S, now()); ui.seen = E.today(S, now()); commit(); closeSheet(); toast(`${ic('play')} Welcome back. Day ${dayNo(S.program, today())} is yours.`, 'good'); afterSettle(ev); };
// Today while paused: the day that waits, one block that says when it ends, and the waiting board.
function pausedHome(t) {
  const P = S.program, g = E.pauseOf(S, now()), k = E.dayKey(now()), of = E.diffDays(g.to, g.from) + 1, at = E.diffDays(k, g.from) + 1, end = E.addDays(g.to, 1), can = E.resumeOn(S, now()) <= k;
  const streak = E.streak(S, t), tasks = E.tasksOn(S, t).map(x => ({ t: x, s: E.status(S, t, x) }));
  return `<div class="home paused" data-key="home-paused">${panes(`
    <header class="hd">
      <div class="chips"><span class="when">${E.onRoad(P) ? 'Day ' + dayNo(P, t) : 'Week ' + Math.ceil(dayNo(P, t) / 7)} · <b>Paused</b></span><i class="sp"></i><button class="key sq" data-act="page:settings" aria-label="Settings">${ic('gear')}</button></div>
      ${episode(t, t, true)}
      ${stones(streak, Object.keys(S.ach).length)}
    </header>
    <div class="pausebox" data-key="pausebox">${cover('sleep')}<i class="shade"></i><p class="pill">${ic('pause')} Paused · ${at} of ${of} days</p><h3>Back on ${WD[E.noon(end).getDay()]}${of - at >= 6 ? ' ' + E.noon(end).getDate() + ' ' + MON[E.noon(end).getMonth()] : ''}</h3><p>Day ${dayNo(P, t)} waits for you, and so does your streak.</p>
      ${can ? `<button class="key gh" data-act="resume">${ic('play')}End the pause today</button>` : `<p class="fine">You can end it early from ${dateText(E.resumeOn(S, now()))}.</p>`}</div>`, `
    ${lab('Waiting for you')}
    <div class="list" data-key="list-paused">${tasks.map(x => taskCard(x, t, t - 1)).join('')}</div>`)}
  </div>`;
}
