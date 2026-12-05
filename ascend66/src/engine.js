// ---------- Ascend 66: the rules. Pure functions over one state object; nothing here touches the page. ----------
// The game is played in arcs. The first arc is the program the questions build, and it is a road: ten chapters, each of
// six steps and then its boss. A kept day is one step. A day that is not kept is a day the road waits, so a road has no
// last day until its tenth boss falls. The goals step up when a boss falls and never by the calendar. Once the road is
// walked the player holds what they built (Hold: the same goals, a free rest day a week, an arc of ten weeks that rolls
// on by itself) or climbs a harder road (Climb), and the streak comes along. A day starts at 4:00 in the morning. Outside
// Hard Mode an arc can be paused, a single missed day is repaired by clearing the whole next board, and a week or more
// away is taken out of the arc and followed by a light Return week. Every function that changes the state takes `now` (a timestamp), so
// the tests and the sample journey can play days at will. Functions that change something answer with a list of events
// ({ type, ... }) for the page to celebrate.
const E66 = (() => {
  const D = typeof D66 !== 'undefined' ? D66 : require('./data.js');
  // A road is LEN steps: CHAPTERS chapters of PLACES places, the last place of each its boss's. A Hold arc is LEN days,
  // WEEKS weeks. OLD_LEN is the length arcs had in saves of format 1: a graduated arc of that length keeps it for its last
  // day, and a keepsake made at that length says so. FAR is the most days one arc can hold.
  // FORMAT 2 was the save with arcs of LEN days and the streak marks that go with them. FORMAT 3 is the road: a running
  // arc that is not a Hold becomes one where it stands (`toRoad`).
  const WEEKS = 10, LEN = WEEKS * 7, OLD_LEN = 66, DAY = 864e5, CUT = 4 * 36e5, FORMAT = 3;
  const CHAPTERS = 10, PLACES = LEN / CHAPTERS, FAR = 4000;
  const MY_LEN = 80;                                              // the longest reason a player can write for a task
  const FACES = 8;                                              // heroes a player can pick, painted into every level scene
  const XP = [0, 10, 20, 30], CLEAR = 25, SKIP_COST = 10;
  // The streak's marks fall on boss days: the first and second week, the middle of the arc and its last day.
  const MILESTONES = { 7: 50, 14: 100, [LEN / 2]: 200, [LEN]: 400 };
  // Past the first arc the streak keeps its marks: 100 days, every further arc's length (140, 210 and so on), and a year.
  // Each mark pays its XP once in a lifetime; reached again after a break it is still celebrated.
  const markXp = n => MILESTONES[n] || (n === 100 ? 250 : n === 365 ? 1000 : n >= 2 * LEN && n % LEN === 0 ? 400 : 0);
  // The marks of a format 1 save (33, 66 and every 66th day), and the mark that stands for each now, so that a streak
  // that was paid for one is not paid for it again.
  const OLD_MARKS = n => (n === 33 ? LEN / 2 : n >= OLD_LEN && n % OLD_LEN === 0 ? (n / OLD_LEN) * LEN : n);
  const nextMark = n => { let m = Math.max(0, n) + 1; while (!markXp(m)) m++; return m; };
  const KILL_AT = .75, BOSS_AT = .7, KILL_XP = 15, BOSS_XP = 100, LAST_HIT = 5;
  // A boss of the road that is not beaten stays where it is. Every kept day there is another try, and after each try
  // that fails it asks TIRE less of the chapter's work, down to MARK_MIN.
  const TIRE = .03, MARK_MIN = .4;
  // The places of a road, with Character Mode on. The last of each chapter is its boss's; the six before it stand on the
  // chapter's map (`chart`), and before every step the player picks the next place among those the one they stand on
  // leads to; taking none is taking the first. A Shadow and a Long Shadow are fights; the QUIET places have no shadow and
  // ask something else of the same board. A Mist hides its kind until it is picked (one of MIST_IS). What each pays,
  // once a place: a Long Shadow falls only to the whole board, for LONG_XP and a sure piece of gear (LONG_BARE when no
  // piece is left); a Cache opens at CACHE_AT of the
  // board with a card not yet in the collection; a Camp kept puts a rest day in the pack (PACK at most), which spends
  // itself on the first missed day, so the streak holds and the road waits; a Crossroads dares one of the player's own
  // habits a rung higher for the day (never one of DARE_NOT, and it can be turned down) for CROSS_XP and EDGE off the
  // chapter's boss; a Page asks PAGE_LINES lines in the journal for PAGE_XP and a card drawn with better odds.
  const KINDS = ['shadow', 'page', 'camp', 'cache', 'cross', 'long'], QUIET = ['page', 'camp', 'cache', 'cross'];
  const LONG_XP = 40, LONG_BARE = 60, CACHE_AT = .5, PACK = 2, CROSS_XP = 25, EDGE = .05, PAGE_XP = 20, PAGE_LINES = 3;
  const DARE_NOT = ['cold', 'run', 'water', 'protein', 'nosugar', 'wake', 'sleep'];
  // What each boss asks besides the chapter's work, from the second on: the whole board once ('board'), the habit that
  // was put off most in the chapter before, four times (twice when it is not daily) ('habit'), or three days at three
  // quarters ('three'). The counts run from the chapter's first day and ask one less after every second failed try.
  const TERMS = [null, 'board', 'habit', 'three', 'board', 'habit', 'three', 'habit', 'three', 'board'];
  // After the first arc a Climb goal is CLIMB times the goal of the last week. AWAY days in a row with nothing done start a Return:
  // the board comes back over at most BACK days (unless the last Return was under BACK_AGAIN days before). A pause is at
  // PAUSE_MIN to PAUSE_MAX days at a time and at most PAUSE_ARC days in one arc. A missed day is mended by MEND of the next
  // day's board, once in a 7-day block. A board pays its clear bonus from three tasks on.
  const CLIMB = 1.25, AWAY = 3, BACK = 5, BACK_AGAIN = 14, BACK_EASE = .6, PAUSE_MIN = 3, PAUSE_MAX = 14, PAUSE_ARC = 21, MEND = .75;

  // ----- days -----
  const pad = n => String(n).padStart(2, '0');
  const keyOf = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const dayKey = ts => keyOf(new Date(ts - CUT));
  const noon = key => { const p = key.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2], 12); };
  const addDays = (key, n) => { const d = noon(key); d.setDate(d.getDate() + n); return keyOf(d); };
  const diffDays = (a, b) => Math.round((noon(a) - noon(b)) / DAY);
  const dayStart = key => { const d = noon(key); d.setHours(4, 0, 0, 0); return d.getTime(); };   // the moment that app day begins
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const snap = (v, r) => Math.round(Math.round(v / r) * r * 1000) / 1000;
  // A repeatable "random" number in 0..1 from three whole numbers.
  function rnd(a, b, c) {
    let x = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 1274126177)) | 0;
    x = Math.imul(x ^ (x >>> 15), 2246822519); x = Math.imul(x ^ (x >>> 13), 3266489917); x ^= x >>> 16;
    return (x >>> 0) / 4294967296;
  }
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h | 0; };

  // ----- wording of amounts -----
  const clock = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return Math.floor(m / 60) + ':' + pad(m % 60); };
  const span = m => { const h = Math.floor(m / 60), r = Math.round(m % 60); return h ? h + ' h' + (r ? ' ' + r + ' min' : '') : r + ' min'; };
  const num = v => (Math.abs(v) >= 1000 ? Math.round(v).toLocaleString('en-US') : String(Math.round(v * 100) / 100));
  const TITLES = {
    wake: v => 'Wake up by ' + clock(v), sleep: v => 'Lights out by ' + clock(v), screen: v => 'Screen time under ' + span(v),
    water: v => 'Drink ' + num(v) + ' L of water', run: v => 'Run ' + num(v) + ' km', pushups: v => num(v) + ' push-ups', situps: v => num(v) + ' sit-ups', squats: v => num(v) + ' squats',
    meditate: v => 'Meditate ' + num(v) + ' min', read: v => 'Read ' + num(v) + ' pages', cold: v => 'Cold shower, ' + num(v) + ' sec', journal: () => 'Write in your journal',
    deepwork: v => 'Deep work, ' + num(v) + ' min', walk: v => 'Walk ' + num(v) + ' steps', workout: v => 'Train for ' + num(v) + ' min', stretch: v => 'Stretch ' + num(v) + ' min',
    protein: v => 'Eat ' + num(v) + ' g of protein', nosugar: () => 'No added sugar', study: v => 'Study ' + num(v) + ' min', bed: () => 'Make your bed', phonebed: v => 'Phone down ' + num(v) + ' min before bed',
  };
  const FREQ_DAYS = { 1: [6], 2: [2, 5], 3: [1, 3, 5], 4: [1, 2, 4, 6], 5: [1, 2, 3, 4, 5], 6: [1, 2, 3, 4, 5, 6], 7: [0, 1, 2, 3, 4, 5, 6] };
  const DIFF = ['', 'Easy', 'Medium', 'Hard'];

  // ----- a new save -----
  function fresh(seed) {
    return {
      app: 'ascend66', v: FORMAT, name: '', seed: seed == null ? Math.floor(Math.random() * 2147483647) : seed,
      quiz: null, base: null, program: null, days: {}, xp: 0, xpLog: {}, best: 0,
      life: { tasks: 0, perfect: 0, journal: 0, mood: 0, habit: {}, day: 0, tasks2: {} },   // counts carried over from finished or restarted programs
      ach: {}, seen: {}, cards: {}, deck: {}, season: null, seasons: [], friends: [],
      hero: { gear: [], on: {}, kills: 0, bosses: 0 },
      tools: { focus: [], calm: [], lifts: [], lock: [], books: {}, fuel: {}, cap: {}, mx: {} },
      past: [], keeps: [], marks: {}, tbest: {}, dismissed: {}, settings: { sound: true, haptic: true, tap: 'off', tapVol: 1, voice: true, voiceWho: 'f', face: 1, shift: 0, backupAt: '' }, sample: false,
    };
  }
  // Brings a save from disk or from a backup file up to date. Answers null when it is not one of ours.
  function load(raw) {
    let s = raw;
    try { if (typeof s === 'string') s = JSON.parse(s); } catch (e) { return null; }
    if (s && s.state && s.app === 'ascend66') s = s.state;                 // a backup file wraps the save
    if (!s || typeof s !== 'object' || s.app !== 'ascend66' || !(s.v >= 1) || s.v > FORMAT) return null;
    const f = fresh(s.seed || 1);
    for (const k of Object.keys(f)) {
      if (s[k] == null) s[k] = f[k];
      else if (f[k] && typeof f[k] === 'object' && !Array.isArray(f[k])) for (const j of Object.keys(f[k])) if (s[k][j] == null) s[k][j] = f[k][j];
    }
    const was = s.v, out = clean(s, was < 2);
    if (out) { if (was < 3) toRoad(out); out.v = FORMAT; }
    return out;
  }
  // Why a text cannot be restored, so the page can say it: '' (it can), 'empty', 'notours' (not this app's backup),
  // 'newer' (made by a later version of the app: the file is fine) or 'damaged' (ours, but it cannot be used).
  function why(raw) {
    const text = String(raw == null ? '' : raw).trim(); if (!text) return 'empty';
    let o; try { o = JSON.parse(text); } catch (e) { return 'notours'; }
    if (!o || typeof o !== 'object' || o.app !== 'ascend66') return 'notours';
    const st = o.state && typeof o.state === 'object' ? o.state : o;
    if (o.format > FORMAT || st.v > FORMAT) return 'newer';
    let s = null; try { s = load(text); } catch (e) {}
    return s && s.program ? '' : 'damaged';
  }
  // A save from disk or from a backup is rebuilt field by field, each of its own type and size, so a damaged or hand-made
  // file can neither break the rules nor put markup on a screen. Answers null when its program cannot be used.
  const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const fnum = (v, lo, hi, d) => { v = typeof v === 'boolean' ? NaN : Number(v); return v === v && isFinite(v) ? clamp(v, lo, hi) : d; };
  const fint = (v, lo, hi, d) => { const n = fnum(v, lo, hi, d); return n === d ? d : Math.round(n); };
  const fstr = (v, n) => (typeof v === 'string' ? v : v == null ? '' : String(v)).slice(0, n);
  const fid = v => (typeof v === 'string' && /^[\w.:-]{1,48}$/.test(v) ? v : null);       // ids end up inside markup: letters, digits, _ . : - only
  const fdate = v => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null);
  const flist = (v, fn) => (Array.isArray(v) ? v : []).filter(isObj).map(fn).filter(Boolean);
  const fmap = (v, key, fn) => { const out = {}; if (isObj(v)) for (const k of Object.keys(v)) { const kk = key(k); if (kk != null) { const x = fn(v[k], kk); if (x != null) out[kk] = x; } } return out; };
  const TS = 9e15;
  function cleanTask(t) {
    const id = fid(t.id); if (!id) return null;
    const o = { id, habit: D.HABITS[t.habit] ? t.habit : null, diff: fint(t.diff, 1, 3, 2), freq: fint(t.freq, 1, 7, 7) };
    o.days = Array.isArray(t.days) ? t.days.map(d => fint(d, 0, 6, 0)).filter((d, i, a) => a.indexOf(d) === i) : FREQ_DAYS[o.freq].slice();
    o.start = fint(t.start, 1, FAR, 1);
    if (t.end != null) o.end = fint(t.end, 0, FAR, 0);
    if (t.from != null) { o.from = fnum(t.from, 0, 1e6, 0); o.to = fnum(t.to, 0, 1e6, o.from); }
    if (t.title != null) o.title = fstr(t.title, 40);
    if (!o.habit) {
      o.name = fstr(t.name || t.title || 'My task', 40); o.kind = t.kind === 'count' ? 'count' : 'check';
      o.stat = fmap(t.stat, k => (D.STATS.some(s => s.id === k) ? k : null), v => fnum(v, 0, 1, null));
      if (!Object.keys(o.stat).length) o.stat = { dis: 1 };
      o.art = /^[a-z0-9-]{1,24}$/.test(t.art) ? t.art : 'desk'; o.icon = /^[a-z0-9-]{1,24}$/.test(t.icon) ? t.icon : 'spark';
      o.why = fstr(t.why, 200);
      if (o.kind === 'count') { o.unit = fstr(t.unit || 'times', 8); o.round = fnum(t.round, .001, 1e4, 1); o.step = fnum(t.step, .001, 1e5, 1); if (o.from == null) o.from = o.to = 1; }
    }
    if (Array.isArray(t.was)) o.was = flist(t.was, w => ({ until: fint(w.until, 0, FAR, 0), freq: fint(w.freq, 1, 7, 7), days: Array.isArray(w.days) ? w.days.map(d => fint(d, 0, 6, 0)) : FREQ_DAYS[7].slice(), diff: fint(w.diff, 1, 3, 2), from: w.from == null ? undefined : fnum(w.from, 0, 1e6, 0), to: w.to == null ? undefined : fnum(w.to, 0, 1e6, 0) })).sort((a, b) => a.until - b.until);
    if (t.ups != null) o.ups = fint(t.ups, 0, 10, 0);
    if (t.ts != null) o.ts = fint(t.ts, 0, 1e5, 0);
    if (t.pic != null && /^[a-z0-9-]{1,24}$/.test(t.pic)) o.pic = t.pic;
    if (t.my != null) { const m = fstr(t.my, MY_LEN); if (m) o.my = m; }
    if (isObj(t.ease)) o.ease = { from: fint(t.ease.from, 1, FAR, 1), to: fint(t.ease.to, 1, FAR, 1), at: fint(t.ease.at, 1, FAR, 1), light: fint(t.ease.light, 0, FAR, 0) };
    if (Array.isArray(t.up)) o.up = t.up.slice(0, CHAPTERS - 1).map(d => fint(d, 1, FAR, 1));
    return o;
  }
  // Calendar days that are not days of the arc: a pause, or a stretch away that a Return week took out.
  const cleanGaps = v => flist(v, g => (fdate(g.from) && fdate(g.to) && g.to >= g.from ? { from: g.from, to: g.to, why: g.why === 'away' ? 'away' : 'pause' } : null)).sort((a, b) => (a.from < b.from ? -1 : 1));
  const cleanNext = v => (isObj(v) ? { hold: !!v.hold, keep: Array.isArray(v.keep) ? v.keep.map(fid).filter(Boolean).slice(0, 40) : null } : null);
  const cleanMarks = (v, old) => fmap(v, k => { const n = old ? OLD_MARKS(Number(k)) : Number(k); return markXp(n) ? String(n) : null; }, () => 1);
  const ratingOf = v => (isObj(v) ? fmap(v, k => (D.STATS.some(x => x.id === k) ? k : null), x => fint(x, 0, 99, 30)) : {});
  function clean(s, old) {
    s.name = fstr(s.name, 20); s.seed = fint(s.seed, 1, 2147483647, 1); s.xp = fint(s.xp, 0, 1e9, 0); s.best = fint(s.best, 0, 1e4, 0); s.sample = !!s.sample;
    s.xpLog = fmap(s.xpLog, fdate, v => fint(v, 0, 1e6, 0));
    s.quiz = isObj(s.quiz) ? fmap(s.quiz, k => (D.QUIZ.some(q => q.id === k) ? k : null), v => fint(v, 0, 4, 1)) : null;
    s.base = isObj(s.base) ? fmap(s.base, k => (D.STATS.some(x => x.id === k) ? k : null), v => fint(v, 0, 99, 30)) : null;
    if (s.program != null) {
      const P = s.program;
      if (!isObj(P) || !Array.isArray(P.tasks) || !fdate(P.start)) return null;
      const tasks = P.tasks.filter(isObj).map(cleanTask);
      if (tasks.some(x => !x)) return null;
      // A road is as long as its days so far and the steps still to make (`relen`). An arc by the calendar is LEN days,
      // or the old length when it was begun at it and has only its graduated last day left. `ch` makes an arc a road:
      // the day each of its chapters began on, in order.
      const ch = P.hold || !Array.isArray(P.ch) ? null : P.ch.slice(0, CHAPTERS).map(d => fint(d, 1, FAR, 1)).filter((d, i, a) => !i || d > a[i - 1]);
      s.program = { id: fid(P.id) || 'p0', start: P.start, late: !!P.late, len: ch && ch.length ? fint(P.len, 1, FAR, LEN) : Number(P.len) === OLD_LEN ? OLD_LEN : LEN, hard: !!P.hard, char: P.char !== false, tasks,
        ch: ch && ch.length ? ch : null,
        settled: fint(P.settled, 0, FAR, 0), pass: fint(P.pass, 0, FAR, 0), fails: fint(P.fails, 0, 1e4, 0), resets: fint(P.resets, 0, 1e4, 0),
        marks: cleanMarks(P.marks, old), finished: fdate(P.finished), n: fint(P.n, 0, 1e4, 0),
        arc: fint(P.arc, 1, 1e4, 1), hold: !!P.hold, auto: !!P.auto, held: fint(P.held, 0, LEN, 0), week: fint(P.week, 0, 6, 0), grad: fdate(P.grad),
        carry: fint(P.carry, 0, 1e5, 0), before: fint(P.before, 0, 1e7, 0), cut: P.cut ? fint(P.cut, 1, LEN, LEN) : 0, gaps: cleanGaps(P.gaps),
        back: isObj(P.back) ? { from: fint(P.back.from, 1, FAR, 1), to: fint(P.back.to, 0, FAR, 0), step: fint(P.back.step, 1, 100, 1), ids: (Array.isArray(P.back.ids) ? P.back.ids : []).map(fid).filter(Boolean).slice(0, 40) } : null, next: cleanNext(P.next) };
      // A road's places: the kind picked for each slot, the day each place paid on (-1: a dare turned down), the pack.
      if (s.program.ch) Object.assign(s.program, { way: (Array.isArray(P.way) ? P.way : []).slice(0, LEN).map(k => (KINDS.includes(k) ? k : null)),
        got: fmap(P.got, k => (/^\d+$/.test(k) && k < LEN ? String(Number(k)) : null), v => fint(v, -1, FAR, 0) || null), pack: fint(P.pack, 0, PACK, 0) });
    }
    s.marks = cleanMarks(s.marks, old);
    s.tbest = fmap(s.tbest, fid, v => (isObj(v) ? { n: fint(v.n, 0, 1e5, 0), cur: v.cur ? 1 : 0 } : null));
    if (s.program) for (const k of Object.keys(s.program.marks)) s.marks[k] = 1;
    s.days = fmap(s.days, k => (/^\d+$/.test(k) && k >= 1 && k <= FAR ? String(Number(k)) : null), r => {
      if (!isObj(r)) return null;
      const o = { t: fmap(r.t, fid, e => { if (!isObj(e)) return null; const x = { v: fnum(e.v, 0, 1e6, 0), done: fint(e.done, 0, TS, 0), skip: fint(e.skip, 0, TS, 0), xp: fint(e.xp, 0, 1e3, 0) }; if (e.pen != null) x.pen = fint(e.pen, 0, 1e3, 0); if (e.mk != null) x.mk = fint(e.mk, 0, 1e5, 0); if (e.nb) x.nb = 1; return x; }) };
      for (const f of ['bonus', 'won', 'mood', 'noted', 'closed', 'photo', 'rest']) if (r[f] != null) o[f] = fint(r[f], 0, f === 'mood' ? 5 : TS, 0);
      if (r.note != null) o.note = fstr(r.note, 2000);
      return o;
    });
    const L = isObj(s.life) ? s.life : {};
    s.life = { tasks: fint(L.tasks, 0, 1e7, 0), perfect: fint(L.perfect, 0, 1e7, 0), journal: fint(L.journal, 0, 1e7, 0), mood: fint(L.mood, 0, 1e7, 0), habit: fmap(L.habit, k => (D.HABITS[k] ? k : null), v => fint(v, 0, 1e7, 0)), day: fint(L.day, 0, LEN, 0), tasks2: fmap(L.tasks2, fid, v => (isObj(v) ? { n: fint(v.n, 0, 1e7, 0), amt: fnum(v.amt, 0, 1e9, 0) } : null)) };
    s.ach = fmap(s.ach, k => (D.ACH.some(a => a.id === k) ? k : null), fdate);
    s.seen = isObj(s.seen) ? s.seen : {};
    s.cards = fmap(s.cards, fdate, c => (isObj(c) ? { q: fint(c.q, 0, D.QUOTES.length - 1, 0), r: fint(c.r, 0, D.RARITY.length - 1, 0) } : null));
    s.deck = fmap(s.deck, k => (/^\d+$/.test(k) && k < D.QUOTES.length ? k : null), v => fint(v, 1, D.RARITY.length, 1));
    const month = v => (typeof v === 'string' && /^\d{4}-\d{2}$/.test(v) ? v : null);
    s.season = isObj(s.season) && month(s.season.id) ? { id: s.season.id, oath: fstr(s.season.oath, 60), joined: fdate(s.season.joined) || s.season.id + '-01' } : null;
    s.seasons = flist(s.seasons, x => (month(x.id) ? { id: x.id, xp: fint(x.xp, 0, 1e9, 0), tier: tierLabel(fstr(x.tier, 20)), oath: fstr(x.oath, 60) } : null));
    s.friends = flist(s.friends, f => ({ name: fstr(f.name, 20), day: fint(f.day, 0, 1e4, 0), streak: fint(f.streak, 0, 1e4, 0), level: fint(f.level, 0, 1e4, 0), xp: fint(f.xp, 0, 1e9, 0), tier: tierLabel(fstr(f.tier || 'Rookie III', 20)), oath: fstr(f.oath, 60), todayDone: fint(f.todayDone, 0, 100, 0),
      recent: (Array.isArray(f.recent) ? f.recent : []).slice(0, 5).filter(Array.isArray).map(r => [fstr(r[0], 48), fint(r[1], 0, 1e4, 0), fint(r[2], 0, 1e4, 0)]), at: fdate(f.at) || '', uid: fint(f.uid, 0, 2147483647, 0), added: fdate(f.added) || '', ...(f.sample ? { sample: true } : {}) }));
    const h = isObj(s.hero) ? s.hero : {}, gear = (Array.isArray(h.gear) ? h.gear : []).filter((g, i, a) => D.GEAR.some(x => x.id === g) && a.indexOf(g) === i);
    s.hero = { gear, on: fmap(h.on, k => (D.SLOTS.some(x => x.id === k) ? k : null), g => (gear.includes(g) ? g : null)), kills: fint(h.kills, 0, 1e6, 0), bosses: fint(h.bosses, 0, 1e6, 0) };
    const T = isObj(s.tools) ? s.tools : {}, log = x => { const o = { at: fint(x.at, 0, TS, 0), min: fnum(x.min, 0, 1e4, 0) }; if (x.id != null) o.id = fid(x.id) || 'box'; return o; };
    s.tools = { focus: flist(T.focus, log), calm: flist(T.calm, log), lock: flist(T.lock, log),
      lifts: flist(T.lifts, x => ({ at: fint(x.at, 0, TS, 0), name: fstr(x.name, 40), min: fnum(x.min, 0, 1e4, 0), sets: fint(x.sets, 0, 1e4, 0), vol: fint(x.vol, 0, 1e9, 0), moves: (Array.isArray(x.moves) ? x.moves : []).filter(Array.isArray).map(m => [fstr(m[0], 40), fint(m[1], 0, 1e3, 0)]) })),
      books: fmap(T.books, fid, fdate), fuel: fmap(T.fuel, fdate, l => (Array.isArray(l) ? l.filter(isObj).map(f => ({ n: fstr(f.n, 40), k: fint(f.k, 0, 1e5, 0), p: fint(f.p, 0, 1e4, 0), c: fint(f.c, 0, 1e4, 0), f: fint(f.f, 0, 1e4, 0) })) : null)),
      cap: fmap(T.cap, fdate, c => fmap(c, fid, v => fint(v, 0, 1e3, 0))) };
    // How much each tool has been used in all (its skill, A-81), kept apart from the logs, which are cut short. A save from
    // before skills starts from what its logs still hold.
    s.tools.mx = isObj(T.mx) ? fmap(T.mx, k => (SKILL[k] ? k : null), v => fnum(v, 0, 1e9, 0)) : skillSeed(s.tools);
    s.keeps = flist(s.keeps, k => ({ id: fid(k.id) || 'p0', arc: fint(k.arc, 1, 1e4, 1), hold: !!k.hold, date: fdate(k.date) || '', start: fdate(k.start) || '', name: fstr(k.name, 20), cls: fid(k.cls) || 'all', r0: ratingOf(k.r0), r1: ratingOf(k.r1),
      // `len` is how many days the arc had: a keepsake made before arcs were ten weeks long has none, and was 66 days.
      len: fint(k.len, 1, FAR, OLD_LEN), kept: fint(k.kept, 0, FAR, 0), clear: fint(k.clear, 0, FAR, 0), best: fint(k.best, 0, 1e5, 0), level: fint(k.level, 1, 1e4, 1), seen: k.seen ? 1 : 0,
      days: fstr(k.days, FAR).replace(/[^ckmr]/g, 'r'), tot: flist(k.tot, x => (D.HABITS[x.h] ? { h: x.h, n: fnum(x.n, 0, 1e9, 0), d: fint(x.d, 0, FAR, 0) } : null)).slice(0, 20),
      wk: isObj(k.wk) ? { n: fint(k.wk.n, 1, FAR, 1), kept: fint(k.wk.kept, 0, 7, 0), of: fint(k.wk.of, 1, 7, 7), after: fint(k.wk.after, 0, 7, 0), aof: fint(k.wk.aof, 0, 7, 0) } : null,
      j0: isObj(k.j0) ? { d: fint(k.j0.d, 1, FAR, 1), note: fstr(k.j0.note, 160) } : null, jl: isObj(k.jl) ? { d: fint(k.jl.d, 1, FAR, 1), note: fstr(k.jl.note, 160) } : null,
      ph: (Array.isArray(k.ph) ? k.ph : []).slice(0, 2).map(d => fint(d, 1, FAR, 1)) })).slice(-50);
    s.past = flist(s.past, x => ({ id: fid(x.id) || 'p0', start: fdate(x.start) || '', end: fdate(x.end) || '', why: ['new', 'hard', 'restart', 'done'].includes(x.why) ? x.why : 'new', day: fint(x.day, 0, FAR, 0),
      arc: fint(x.arc, 1, 1e4, 1), hold: !!x.hold, paused: fint(x.paused, 0, 1e4, 0),
      tasks: fint(x.tasks, 0, 1e6, 0), perfect: fint(x.perfect, 0, 1e6, 0), best: fint(x.best, 0, 1e4, 0), hard: !!x.hard, habits: fint(x.habits, 0, 100, 0),
      journal: flist(x.journal, j => ({ d: fint(j.d, 1, FAR, 1), date: fdate(j.date) || '', note: fstr(j.note, 2000), mood: fint(j.mood, 0, 5, 0), photo: j.photo ? 1 : 0, done: fint(j.done, 0, 100, 0), of: fint(j.of, 0, 100, 0) })) }));
    s.dismissed = fmap(s.dismissed, fid, () => 1);
    const st = isObj(s.settings) ? s.settings : {};
    s.settings = { sound: st.sound !== false, haptic: st.haptic !== false, tap: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'note'].includes(st.tap) ? st.tap : 'off', tapVol: [.63, 1.58].includes(st.tapVol) ? st.tapVol : 1,
      voice: st.voice !== false, voiceWho: ['m', 'device'].includes(st.voiceWho) ? st.voiceWho : 'f', face: fint(st.face, 1, FACES, 1), shift: fnum(st.shift, -1e12, 1e12, 0),
      backupAt: fdate(st.backupAt) || '' };   // the day a backup file last left the app; '' is never
    if (s.program && s.program.ch) {
      // On a road every task has its ladder, and no chapter begins after the days the arc has.
      const P = s.program;
      for (const t of P.tasks) if (!t.up) t.up = P.ch.slice(1).map(d => Math.max(d, t.start || 1));
      relen(s);
    } else if (s.program) for (const t of s.program.tasks) delete t.up;
    return s;
  }
  // A save from before the road: a running arc that is not a Hold becomes a road where it stands. Each week it has behind
  // it is a chapter walked, the goals stay on the rung they were on, and the week it is in is a chapter whose steps are
  // the days kept in it so far. An arc already graduated ends by the calendar it was begun on.
  function toRoad(S) {
    const P = S.program;
    if (!P || P.hold || P.ch || P.grad || P.cut) return;
    P.ch = [1];
    for (let k = 1; k < CHAPTERS && 7 * k + 1 <= P.settled + 1; k++) P.ch.push(7 * k + 1);
    for (const t of P.tasks) t.up = P.ch.slice(1).map(d => Math.max(d, t.start || 1));
    relen(S);
    // Every place already walked was a Shadow, as every day was then.
    const r = road(S, P.settled + 1);
    P.way = r ? Array(slotOf(r)).fill('shadow') : []; P.got = {}; P.pack = 0;
  }
  function backup(S, now) {
    const t = today(S, now);
    return { app: 'ascend66', format: FORMAT, exportedAt: new Date(now).toISOString(), name: S.name, day: t, level: level(S.xp).n, state: S };
  }

  // ----- the opening questions -----
  function baseRating(quiz) {
    const out = {};
    for (const s of D.STATS) {
      let v = 0;
      for (const q of Object.keys(D.BASE[s.id])) v += D.BASE[s.id][q] * (clamp(quiz[q] == null ? 1 : quiz[q], 0, 3) / 3);
      out[s.id] = Math.round(22 + v * 36);
    }
    return out;
  }
  function suggest(quiz) {
    const want = D.PACE[clamp(quiz.pace == null ? 1 : quiz.pace, 0, 2)].habits, pick = [];
    const add = h => { if (h && !pick.includes(h) && pick.length < want) pick.push(h); };
    for (const h of D.GOAL_HABITS[clamp(quiz.goal || 0, 0, 4)]) add(h);
    const weak = Object.keys(D.FIX).map(q => [quiz[q] == null ? 1 : quiz[q], q]).sort((a, b) => a[0] - b[0]);
    for (const w of weak) add(D.FIX[w[1]]);
    for (const h of ['water', 'read', 'meditate', 'wake', 'pushups', 'sleep', 'run', 'screen']) add(h);
    return pick;
  }

  // ----- tasks -----
  const H = t => D.HABITS[t.habit] || t;                         // a custom task carries its own definition
  function makeTask(habit, quiz, pace, hero) {
    const h = D.HABITS[habit], t = { id: habit, habit, diff: h.diff, freq: h.freq, days: FREQ_DAYS[h.freq].slice(), start: 1 };
    if (h.kind === 'check') return t;
    const a = clamp(quiz && h.ask && quiz[h.ask] != null ? quiz[h.ask] : 1, 0, 3), mult = D.PACE[clamp(pace == null ? 1 : pace, 0, 2)].mult;
    let from = h.from[a], to = h.to[a];
    if (h.kind === 'count') to = Math.max(from, snap(from + (to - from) * mult, h.round));
    else to = snap(to + (from > to ? 1 : -1) * 30 * (1 - clamp(pace == null ? 1 : pace, 0, 2)), h.round);   // gentle asks for half an hour less, intense for half an hour more
    if (hero && D.HERO_TO[habit]) { to = D.HERO_TO[habit]; from = Math.min(from, to); t.freq = 7; t.days = FREQ_DAYS[7].slice(); }
    t.from = from; t.to = to;
    return t;
  }
  // Day 1 is light on purpose: the three easiest tasks, then one more opens each day.
  // Day 1 holds the three easiest tasks, and one more opens each day. A run begun in the evening keeps "Wake up by" for a later day.
  function ramp(tasks, late) {
    const later = t => (late && t.habit === 'wake' ? 1 : 0);
    const order = tasks.map((t, i) => [t, i]).sort((a, b) => later(a[0]) - later(b[0]) || a[0].diff - b[0].diff || a[1] - b[1]);
    order.forEach((o, i) => { o[0].start = Math.min(5, 1 + Math.max(0, i - 2)); });
    return tasks;
  }
  // A run begun from five in the evening on has only a few hours of Day 1 left, so that day can be kept but never missed.
  const lateStart = now => { const h = new Date(now).getHours(); return h >= 17 || h < 4; };
  function buildProgram(quiz, habits, opt, now) {
    opt = opt || {};
    const tasks = ramp(habits.filter(h => D.HABITS[h]).map(h => makeTask(h, quiz, quiz.pace, opt.hero)), lateStart(now));
    for (const t of tasks) t.up = [];
    return { id: 'p' + now.toString(36), start: dayKey(now), late: lateStart(now), len: LEN, ch: [1], way: [], got: {}, pack: 0, hard: !!opt.hard, char: opt.char !== false, tasks, settled: 0, pass: 0, fails: 0, resets: 0, marks: {}, finished: null, n: 0,
      arc: 1, hold: false, auto: false, held: 0, week: 0, grad: null, carry: 0, before: 0, cut: 0, gaps: [], back: null, next: null };
  }
  function begin(S, quiz, habits, opt, now) {
    S.quiz = quiz; S.base = baseRating(quiz);
    // New questions in the first week of a Hold that began by itself replace that Hold: the streak comes along.
    const P = S.program, t = P ? today(S, now) : 0, on = !!P && !S.sample && !!P.auto && t >= 1 && t <= 7;
    const carry = on ? streak(S, t - 1, true) : 0, arc = on ? P.arc : 1, before = on ? P.before || 0 : 0;
    // A habit that was in the program before keeps the painting the player picked for it, and in the first week of a Hold
    // its streak as well, and the player's own reason for it. Its longest streak is kept by habit (S.tbest).
    const old = {};
    if (P) for (const x of P.tasks) old[x.id] = { ts: on && carry ? taskStreak(S, x.id, t - 1, true) : 0, pic: x.pic, my: x.my };
    if (P) archive(S, now, 'new');
    S.program = buildProgram(quiz, habits, opt, now);
    if (on) Object.assign(S.program, { arc, carry, before, id: S.program.id + 'a' + arc });
    for (const x of S.program.tasks) { const o = old[x.id]; if (!o) continue; if (o.ts) x.ts = o.ts; if (o.pic) x.pic = o.pic; if (o.my) x.my = o.my; }
    S.days = {};
    return S;
  }
  const task = (S, id) => (S.program ? S.program.tasks.find(t => t.id === id) : null) || null;
  // The days of an arc run from its start, leaving out the calendar days of its gaps (a pause, or a stretch away taken
  // out by a Return week). On a day inside a gap, `today` is the arc day that comes after it.
  function gapBefore(P, key) {
    let n = 0;
    for (const g of P.gaps || []) if (g.from < key) n += diffDays(g.to < key ? g.to : addDays(key, -1), g.from) + 1;
    return n;
  }
  const dayAt = (P, key) => diffDays(key, P.start) + 1 - gapBefore(P, key);
  const today = (S, now) => (S.program ? dayAt(S.program, dayKey(now)) : 0);
  function dateOf(S, day) {
    let k = addDays(S.program.start, day - 1);
    for (const g of S.program.gaps || []) if (g.from <= k) k = addDays(k, diffDays(g.to, g.from) + 1);
    return k;
  }
  const weekdayOf = (S, day) => noon(dateOf(S, day)).getDay();
  const pauseOf = (S, now) => { const P = S.program, k = dayKey(now); return (P && (P.gaps || []).find(g => g.why === 'pause' && g.from <= k && k <= g.to)) || null; };
  const paused = (S, now) => !!pauseOf(S, now);
  // The last day of the arc. For a Hold it is the last day of its tenth week, or earlier when it was cut short for a
  // Climb that starts the day after. For a road it is the day its last step would be made on if every day from here on
  // were kept: it moves out by a day with every day the road waits, and stands still once the tenth boss has fallen.
  const lastDay = P => (P.cut ? Math.min(P.cut, P.len) : P.len);
  // A task's plan on a given day. An edit applies from the day it is made, so the days before keep the plan they had.
  const sched = (t, day) => { if (t.was) for (const w of t.was) if (day <= w.until) return w; return t; };
  // A Return brings the board back in steps: the three easiest tasks on its first day, then more each day.
  const inBack = (P, day) => !!(P.back && day >= P.back.from && day <= P.back.to);
  const backCount = (P, day) => 3 + (day - P.back.from) * (P.back.step || 1);
  function tasksOn(S, day) {
    const P = S.program;
    if (!P || day < 1 || day > lastDay(P)) return [];
    const wd = weekdayOf(S, day);
    const list = P.tasks.filter(t => { const s = sched(t, day); return day >= (t.start || 1) && (!t.end || day <= t.end) && (s.freq >= 7 || s.days.includes(wd)); });
    if (!inBack(P, day)) return list;
    // Coming back: of the tasks the day has, the easiest few (a task added since comes along as well).
    const rank = t => P.back.ids.indexOf(t.id), light = list.filter(t => rank(t) >= 0).sort((a, b) => rank(a) - rank(b)).slice(0, backCount(P, day));
    return list.filter(t => rank(t) < 0 || light.includes(t));
  }
  // The rung of its ladder a task stands on on a given day, 0 to 9. On a road a task carries the days it stepped up on
  // (`up`: the day after a boss fell), so its goal rises when a boss falls and stays where it is while one stands. Off
  // the road a ladder climbs by the calendar, a rung a week.
  const rung = (t, day) => (t.up ? t.up.filter(d => d <= day).length : Math.floor((Math.max(1, day) - 1) / 7));
  // What a task asks for on a given day. It steps up rung by rung and reaches its goal on the last one. For a week after
  // a Return it asks what it asked on the last day the player played, and an amount asks three fifths of that while the
  // board is still coming back.
  function target(t, day) {
    const s = sched(t, day);
    if (s.from == null) return null;
    const e = t.ease && day >= t.ease.from && day <= t.ease.to ? t.ease : null, h = H(t), round = h.round || 1;
    const d = e ? Math.min(day, e.at) : day, p = Math.min(1, rung(t, d) / (CHAPTERS - 1));
    const v = snap(s.from + (s.to - s.from) * p, round);
    return e && day <= (e.light || 0) && h.kind === 'count' ? Math.max(round, snap(v * BACK_EASE, round)) : v;
  }
  function title(t, day) {
    if (t.title) return t.title;
    const f = TITLES[t.habit];
    return f ? f(target(t, day)) : H(t).name;
  }
  // What a task asks for at the top of its ladder: the goal the last chapter holds.
  function topTitle(t) {
    if (t.title) return t.title;
    const f = TITLES[t.habit];
    return f && t.to != null ? f(t.to) : H(t).name;
  }
  // What the card says about progress: "0 / 5 km". Empty for a task that is simply done or not.
  function progressText(t, day, v) {
    const h = H(t);
    if (h.kind !== 'count') return '';
    return num(v || 0) + ' / ' + num(target(t, day)) + ' ' + h.unit;
  }
  const freqText = t => (t.freq >= 7 ? 'Daily' : t.freq + '×/week');
  const entry = (S, day, id) => (S.days[day] && S.days[day].t[id]) || null;
  const rec = (S, day) => S.days[day] || (S.days[day] = { t: {} });
  const touch = (S, day, id) => { const r = rec(S, day); return r.t[id] || (r.t[id] = { v: 0, done: 0, skip: 0, xp: 0 }); };
  function status(S, day, t) {
    const e = entry(S, day, t.id), goal = target(t, day), kind = H(t).kind;
    const v = e ? e.v : 0, done = !!(e && e.done), skip = !!(e && e.skip);
    return { st: done ? 'done' : skip ? 'skip' : 'todo', v, goal, kind, pct: done ? 1 : kind === 'count' && goal ? clamp(v / goal, 0, 1) : 0, at: e ? e.done || e.skip : 0 };
  }
  const doneCount = (S, day) => tasksOn(S, day).filter(t => { const e = entry(S, day, t.id); return e && e.done; }).length;
  function allDone(S, day) { const ts = tasksOn(S, day); return ts.length > 0 && ts.every(t => { const e = entry(S, day, t.id); return e && e.done; }); }
  // A cleared board of three tasks or more: it pays the clear bonus.
  const fullBoard = (S, day) => tasksOn(S, day).length >= 3 && allDone(S, day);
  // A day keeps the streak when two tasks are done (or the only one, on a day that has just one). The first day of a run
  // begun in the evening is kept by two tasks, and otherwise left out: it neither breaks the streak nor costs the pass.
  function keptRaw(S, day) {
    const n = tasksOn(S, day).length; if (!n) return null;
    const ok = doneCount(S, day) >= Math.min(2, n);
    return !ok && day === 1 && S.program.late ? null : ok;
  }
  // Outside Hard Mode a day that fell short is not always lost. While holding, the first such day of each 7-day block is
  // a free rest day: it neither breaks the streak nor adds to it. Any other single missed day is mended, and counts as
  // kept, once three quarters of the next day's board is done.
  function kept(S, day) {
    const k = keptRaw(S, day); if (k !== false) return k;
    const P = S.program;
    if (P.hard) return false;
    if (restDay(S, day) || (S.days[day] && S.days[day].rest)) return null;
    return day < lastDay(P) && mends(S, day + 1) && !mendUsed(S, day);
  }
  // The days held: all of a Hold arc, or the first days of one that turned into a Climb.
  const holding = (P, day) => !!P.hold || day <= (P.held || 0);
  // The first day of the 7-day block a day is in. The blocks run on across Hold arcs that roll into each other: `week`
  // is how far into a block day 1 falls.
  const blockStart = (P, day) => Math.max(1, day - (day - 1 + (P.week || 0)) % 7);
  function restDay(S, day) {
    const P = S.program;
    if (P.hard || !holding(P, day) || keptRaw(S, day) !== false) return false;
    for (let d = blockStart(P, day); d < day; d++) if (keptRaw(S, d) === false) return false;
    return true;
  }
  const mendNeed = (S, day) => Math.ceil(MEND * tasksOn(S, day).length);
  const mends = (S, day) => tasksOn(S, day).length > 0 && doneCount(S, day) >= mendNeed(S, day);
  // An earlier day of the same block was already mended.
  function mendUsed(S, day) {
    for (let d = blockStart(S.program, day); d < day; d++) if (keptRaw(S, d) === false && !restDay(S, d) && mends(S, d + 1)) return true;
    return false;
  }
  const repaired = (S, day) => keptRaw(S, day) === false && kept(S, day) === true;
  // Yesterday fell short, and clearing today's whole board would still repair it.
  const mendable = (S, day) => { const P = S.program; return !!P && !P.hard && day > 1 && day <= lastDay(P) && kept(S, day - 1) === false && !mendUsed(S, day - 1) && tasksOn(S, day).length > 0; };
  // The days kept in a row up to `day`, with the streak the arc carried in from the arc before. Until `day` is over it only
  // counts once it is safe, and a miss on the day before it still waits for a repair; with `closed`, `day` is over.
  // A stretch away that a Return week took out ends the streak, a pause does not.
  function streak(S, day, closed) {
    const P = S.program; if (!P) return 0;
    let from = 1, away = false;
    for (const g of P.gaps || []) if (g.why === 'away') { const b = dayAt(P, g.from); if (b <= day) { from = Math.max(from, b); away = true; } }
    let n = 0;
    for (let d = Math.min(day, lastDay(P)); d >= from; d--) {
      const k = kept(S, d);
      if (k === null || (!k && d === day && !closed)) continue;
      if (!k) { if (!closed && d === day - 1 && mendable(S, day)) continue; return n; }
      n++;
    }
    return away ? n : n + (P.carry || 0);
  }
  // ----- the road -----
  // An arc with `ch` is a road. `ch` lists the day each of its chapters began on: the first is where the road begins
  // (day 1, or later in a Hold that turned into a Climb), and every next one is the day after a boss fell. Where a day
  // stands in its chapter is counted and never stored: the days kept before it since the chapter began, each one a
  // step, up to the boss's place. There the chapter waits until its boss has fallen.
  const onRoad = P => !!P && Array.isArray(P.ch) && P.ch.length > 0;
  const chapterOf = (P, day) => { let c = 0; while (c + 1 < P.ch.length && P.ch[c + 1] <= day) c++; return c; };
  // The day a chapter's boss fell on, 0 while the chapter is open. The tenth falls on the day the arc is graduated.
  const chapterEnd = (P, c) => (c + 1 < P.ch.length ? P.ch[c + 1] - 1 : P.grad && c === CHAPTERS - 1 ? P.len : 0);
  const bossOf = c => Object.assign({}, D.BOSSES[c], { n: c + 1, day: null, term: TERMS[c] || null });
  // Where `day` stands on the road, or null off it. `chapter` and `chapters`; `at`, its place in the chapter (1 to
  // PLACES, the last the boss's) and `left`, the steps between it and the boss; `step`, its number on the whole road;
  // `from`, the chapter's first day, and `end`, the day its boss fell on (0 while it stands); `tries`, the kept days
  // spent at the boss's place before this one without beating it, and `mark`, the share of the chapter's work it asks
  // on this day. `over` once the road is walked.
  function road(S, day) {
    const P = S.program;
    if (!onRoad(P) || day < P.ch[0]) return null;
    const c = chapterOf(P, day), from = P.ch[c], end = chapterEnd(P, c), over = !!end && day > end;
    let k = 0;
    for (let d = from; d < day; d++) if (keptRaw(S, d) === true) k++;
    // A chapter walked in exactly its seven days had a step on each of them: so had a week of the calendar this road
    // took over (`toRoad`), whatever was kept in it.
    const at = end && end - from === PLACES - 1 ? Math.min(day - from, PLACES - 1) : Math.min(k, PLACES - 1);
    const atBoss = at === PLACES - 1, tries = atBoss ? Math.max(0, k - (PLACES - 1)) : 0;
    return { c, chapter: c + 1, chapters: CHAPTERS, from, end, at: at + 1, places: PLACES, left: PLACES - 1 - at, step: over ? LEN : c * PLACES + at + 1, steps: LEN, made: over ? LEN : c * PLACES + at,
      atBoss, tries, mark: Math.max(MARK_MIN, Math.round((BOSS_AT - TIRE * tries) * 100) / 100), boss: bossOf(c), over };
  }
  // The steps made by the end of `day`.
  const made = (S, day) => { const r = road(S, day + 1); return r ? r.made : 0; };
  // Which of the road's days up to `upTo` were steps, by day number.
  function stepDays(S, upTo) {
    const P = S.program, out = [];
    let c = 0, k = 0;
    for (let d = P.ch[0]; d <= upTo; d++) {
      while (c + 1 < P.ch.length && P.ch[c + 1] <= d) { c++; k = 0; }
      const end = chapterEnd(P, c), ok = keptRaw(S, d) === true;
      out[d] = !!end && end - P.ch[c] === PLACES - 1 ? d <= end : ok && (k < PLACES - 1 || d === end);
      if (ok) k++;
    }
    return out;
  }
  // A road's last day follows its days: the days closed so far, and a day for each step still to make.
  function relen(S) {
    const P = S.program;
    if (!onRoad(P)) return;
    const base = Math.max(P.settled || 0, P.ch[0] - 1);
    P.len = clamp(base + LEN - made(S, base), 1, FAR);
  }
  // A chapter ends on `day`: its boss has fallen (or, without Character Mode, its last step is made). The next chapter
  // begins tomorrow and every goal steps up a rung. The tenth chapter ends the road: the arc is graduated there and
  // then, and its keepsake is made.
  function endChapter(S, day, now, ev) {
    const P = S.program, c = chapterOf(P, day);
    if (chapterEnd(P, c)) return;
    if (c < CHAPTERS - 1) {
      P.ch.push(day + 1);
      for (const t of P.tasks) if (!t.end && t.up) t.up.push(day + 1);
      ev.push({ type: 'chapter', n: c + 2, day });
    } else if (!S.sample) {
      P.grad = dayKey(now); P.len = day;
      keepsake(S, now);
      ev.push({ type: 'graduate', arc: P.arc || 1, hold: false });
    }
  }

  // ----- the streak of one task -----
  // Each task keeps its own streak: how many of its own days in a row it was done. Its days are the days it is on the board:
  // every day for a daily task, its weekdays for one that runs three times a week, under the plan each day had. A day it is
  // not on the board (another weekday, a paused day, the days a Return took out, a day the Return week left it off) is not
  // one of its days. A task's streak forgives what the day's streak forgives: a day the whole board was let off (the late
  // first day of a run begun in the evening, a Hold's free rest day), a missed day that was mended, and yesterday while it
  // can still be mended. Outside Hard Mode one skip in a 7-day block leaves it standing, unless the task's day before was
  // skipped too. Today counts once it is done and never breaks it while it is open. Anything else ends it. A stretch away
  // ends it, a pause does not, and it carries into the next arc (`ts` on the task) unless the run starts over.
  const tkey = t => t.habit || t.id;            // a habit keeps its record under its own name, whatever its id in a program
  function skipFree(S, t, d) {
    const P = S.program, e = entry(S, d, t.id); if (P.hard || !e || !e.skip || e.done) return false;
    for (let x = d - 1; x >= blockStart(P, d); x--) { if (!tasksOn(S, x).includes(t)) continue; const f = entry(S, x, t.id); if (f && f.skip && !f.done) return false; }
    for (let x = d - 1; x >= 1; x--) if (tasksOn(S, x).includes(t)) { const f = entry(S, x, t.id); return !(f && f.skip && !f.done); }
    return true;
  }
  // A stretch away up to `day` ends every streak: the first arc day after it.
  function awayFrom(P, day) { let from = 1; for (const g of P.gaps || []) if (g.why === 'away') { const b = dayAt(P, g.from); if (b <= day) from = Math.max(from, b); } return from; }
  // With `closed`, `day` is over: a task still open on it breaks it.
  function taskStreak(S, id, day, closed) {
    const P = S.program, t = task(S, id); if (!P || !t) return 0;
    const from = awayFrom(P, day);
    let n = 0;
    for (let d = Math.min(day, lastDay(P)); d >= Math.max(from, t.start || 1); d--) {
      if (!tasksOn(S, d).includes(t)) continue;
      const e = entry(S, d, id);
      if (e && e.done) { n++; continue; }
      if (d === day && !closed) continue;
      const k = kept(S, d);
      if (k === null || (k === true && keptRaw(S, d) === false)) continue;            // a day let off, or a mended one
      if (!closed && d === day - 1 && mendable(S, day)) continue;                    // yesterday, while it can be mended
      if (skipFree(S, t, d)) continue;
      return n;
    }
    // Back to the start of the arc without a break: the streak the task carried in comes along, unless a stretch away cut it.
    return n + (from > 1 || (t.start || 1) > 1 ? 0 : t.ts || 0);
  }
  // The amount logged and the days done of each task in this arc, by habit (or own id): { key: { n, amt } }.
  function tallies(S) {
    const out = {};
    for (const k of Object.keys(S.days)) { const r = S.days[k]; for (const id of Object.keys(r.t || {})) { const e = r.t[id], t = task(S, id); if (!t || (!e.done && !e.v)) continue; const x = out[tkey(t)] || (out[tkey(t)] = { n: 0, amt: 0 }); if (e.done) x.n++; if (H(t).kind === 'count') x.amt += e.v || 0; } }
    return out;
  }
  // What the task's sheet says about it, all from the player's own days: the streak now and its best, how many of its days
  // this arc were done (from three on), how much of it was ever logged, when it is usually ticked (from five ticks, when
  // three in five fall in one part of the day), and whether doing it today lifts the streak.
  const PARTS = ['morning', 'afternoon', 'evening', 'night'];
  const partOf = hr => (hr < 4 ? 3 : hr < 12 ? 0 : hr < 17 ? 1 : hr < 22 ? 2 : 3);
  function taskFacts(S, id, day) {
    const P = S.program, t = task(S, id); if (!P || !t) return null;
    const n = taskStreak(S, id, day), b = S.tbest[tkey(t)], h = H(t);
    let of = 0, done = 0;
    const parts = [0, 0, 0, 0];
    for (let d = t.start || 1; d <= Math.min(day, lastDay(P)); d++) {
      if (!tasksOn(S, d).includes(t)) continue;
      const e = entry(S, d, id);
      if (e && e.done) { done++; parts[partOf(new Date(e.done).getHours())]++; }
      if (d < day || (e && e.done)) of++;
    }
    const top = parts.indexOf(Math.max.apply(null, parts)), life = (S.life.tasks2 || {})[tkey(t)] || { n: 0, amt: 0 }, now_ = tallies(S)[tkey(t)] || { n: 0, amt: 0 };
    const e = entry(S, day, id), on = tasksOn(S, day).includes(t) && !(e && e.done);
    return {
      n, best: Math.max(b ? b.n : 0, n), done, of: of >= 3 ? of : 0,
      times: life.n + now_.n, amt: h.kind === 'count' ? snap(life.amt + now_.amt, .01) : 0, unit: h.unit || '',
      part: done >= 5 && parts[top] / done >= .6 ? PARTS[top] : null,
      open: on, next: on ? n + 1 : 0, daily: sched(t, day).freq >= 7,
    };
  }
  // The longest streak each habit has had (S.tbest, by habit or own id), kept from the days that are over. `cur` says the
  // best is the streak that is still going, so a run that passes an older best can be celebrated once.
  function taskBest(S, day, closed) {
    const P = S.program; if (!P || day < 1) return;
    for (const t of P.tasks) {
      if ((t.start || 1) > day || !tasksOn(S, day).includes(t)) continue;
      const n = taskStreak(S, t.id, day, closed), k = tkey(t), b = S.tbest[k] || (S.tbest[k] = { n: 0, cur: 0 });
      if (n > b.n) { b.n = n; b.cur = 1; } else if (n < b.n) b.cur = 0;
    }
  }
  // The task streak marks are the day streak's (markXp): 7, 14, the middle and the end of an arc, 100, and so on. A moment on the card,
  // no XP: the day streak pays for those days already.
  const taskMark = n => n > 0 && !!markXp(n);

  // ----- XP and levels -----
  const need = L => 100 + 15 * (L - 1);
  function level(xp) { let L = 1, left = Math.max(0, xp); while (left >= need(L)) { left -= need(L); L++; } return { n: L, into: left, need: need(L), total: xp }; }
  function gain(S, n, key) { S.xp = Math.max(0, S.xp + n); S.xpLog[key] = Math.max(0, (S.xpLog[key] || 0) + n); }

  // Runs a change and adds what follows from it: a slain shadow, a longer streak, achievements, a new level.
  // While the arc is paused the board is closed: the change runs on day 0, which holds no tasks and keeps no journal,
  // so a tool can still be used and logged but nothing is ticked.
  function act(S, now, fn) {
    const ev = [], t = today(S, now), L0 = level(S.xp).n, xp0 = S.xp, s0 = S.program ? streak(S, t) : 0, m0 = !!S.program && mendable(S, t);
    fn(ev, S.program && paused(S, now) ? 0 : t);
    if (S.program) {
      if (m0 && S.program && kept(S, t - 1) === true) ev.push({ type: 'mended', day: t - 1 });
      lockWay(S, t, ev);
      strike(S, t, now, ev);
      const s1 = streak(S, t);
      if (s1 > s0) {
        ev.push({ type: 'streak', n: s1 });
        // A repaired day can lift the streak by two at once, so every milestone passed on the way counts.
        for (let m = s0 + 1; m <= s1 && m <= s0 + 70; m++) if (markXp(m) && !S.program.marks[m]) {
          const xp = S.marks[m] ? 0 : markXp(m);
          S.program.marks[m] = 1; S.marks[m] = 1; if (xp) gain(S, xp, dayKey(now));
          ev.push({ type: 'milestone', n: m, xp });
        }
      }
      S.best = Math.max(S.best, s1);
      // A task that reaches one of its streak marks today: celebrated once a day, whatever is ticked and unticked after.
      // A task past its own best of an earlier run (3 or more) says so once a day too.
      for (const e of ev.filter(x => x.type === 'done')) {
        const tk = task(S, e.id), n = taskStreak(S, e.id, t), en = entry(S, t, e.id), b = tk && S.tbest[tkey(tk)];
        e.streak = n;
        if (!tk || !en || S.sample) continue;
        if (taskMark(n) && en.mk !== n) { en.mk = n; ev.push({ type: 'taskMark', id: e.id, n }); }
        else if (b && !b.cur && b.n >= 3 && n === b.n + 1 && !en.nb) { en.nb = 1; ev.push({ type: 'taskBest', id: e.id, n, was: b.n }); }
      }
      // The last day of a Hold arc kept: the arc is graduated there and then, and its keepsake is made. A road is
      // graduated when its tenth boss falls (`endChapter`).
      const P = S.program;
      if (!S.sample && !onRoad(P) && !P.grad && !P.cut && t === P.len && keptRaw(S, t) === true) { P.grad = dayKey(now); keepsake(S, now); ev.push({ type: 'graduate', arc: P.arc || 1, hold: !!P.hold }); }
    }
    earn(S, now, ev);
    const L1 = level(S.xp).n;
    if (L1 > L0) ev.push({ type: 'level', n: L1, from: L0 });
    if (S.xp !== xp0) ev.push({ type: 'xp', n: S.xp - xp0 });
    return ev;
  }
  function finish(S, day, t, now, ev) {
    const e = touch(S, day, t.id), key = dateOf(S, day);
    if (e.done) return;
    e.done = now; e.skip = 0; e.xp = XP[t.diff] || 10;
    gain(S, e.xp, key);
    ev.push({ type: 'done', id: t.id, xp: e.xp });
    const r = rec(S, day);
    if (fullBoard(S, day) && !r.bonus) { r.bonus = CLEAR; gain(S, CLEAR, key); ev.push({ type: 'clear', day, xp: CLEAR }); }
  }
  function unfinish(S, day, t) {
    const e = entry(S, day, t.id), r = S.days[day], key = dateOf(S, day);
    if (!e || !e.done) return;
    gain(S, -e.xp, key); e.done = 0; e.xp = 0;
    if (r.bonus) { gain(S, -r.bonus, key); r.bonus = 0; }
  }
  // Ticks a task off. An amount task is filled to its goal.
  function complete(S, id, now) {
    return act(S, now, (ev, day) => {
      const t = task(S, id); if (!t || !tasksOn(S, day).includes(t)) return;
      const e = touch(S, day, id), goal = target(t, day);
      if (H(t).kind === 'count') e.v = Math.max(e.v, goal);
      finish(S, day, t, now, ev);
    });
  }
  // Sets how much of an amount task is logged. Reaching the goal completes it; dropping below takes that back.
  function setAmount(S, id, v, now) {
    return act(S, now, (ev, day) => {
      const t = task(S, id); if (!t || H(t).kind !== 'count' || !tasksOn(S, day).includes(t)) return;
      const e = touch(S, day, id), goal = target(t, day);
      e.v = Math.max(0, snap(v, .001)); e.skip = 0;
      if (e.v >= goal) finish(S, day, t, now, ev); else unfinish(S, day, t);
    });
  }
  const addAmount = (S, id, by, now) => { const e = entry(S, today(S, now), id); return setAmount(S, id, (e ? e.v : 0) + by, now); };
  // Reps counted on the rep counter: added to their task, and to the counter's skill.
  const logReps = (S, id, by, now) => { const ev = addAmount(S, id, by, now); grow(S, 'counter', by, ev); return ev; };
  function undo(S, id, now) {
    return act(S, now, (ev, day) => { const t = task(S, id), e = entry(S, day, id); if (!t || !e) return; unfinish(S, day, t); e.v = 0; e.skip = 0; });
  }
  // Skipping is allowed, but it is not free in Hard Mode.
  function skip(S, id, now) {
    return act(S, now, (ev, day) => {
      const t = task(S, id); if (!t || !tasksOn(S, day).includes(t)) return;
      unfinish(S, day, t);
      const e = touch(S, day, id); e.skip = now;
      if (S.program.hard && !e.pen) { e.pen = SKIP_COST; gain(S, -SKIP_COST, dateOf(S, day)); ev.push({ type: 'penalty', xp: SKIP_COST }); }
      ev.push({ type: 'skip', id });
    });
  }
  function unskip(S, id, now) { return act(S, now, (ev, day) => { const e = entry(S, day, id); if (e) e.skip = 0; }); }

  // ----- the journal -----
  function setMood(S, mood, now) {
    return act(S, now, (ev, day) => { if (day < 1) return; const r = rec(S, day); if (!r.mood) { gain(S, 5, dayKey(now)); ev.push({ type: 'bonus', what: 'mood', xp: 5 }); } r.mood = mood; });
  }
  function setNote(S, text, now) {
    return act(S, now, (ev, day) => {
      if (day < 1) return;
      const r = rec(S, day), had = !!(r.note && r.note.trim()), has = !!text.trim();
      r.note = text;
      if (has && !had && !r.noted) { r.noted = 1; gain(S, 5, dayKey(now)); ev.push({ type: 'bonus', what: 'note', xp: 5 }); }
      const j = tasksOn(S, day).find(t => t.habit === 'journal');
      if (has && j) finish(S, day, j, now, ev);
    });
  }

  // ----- ratings -----
  // Every completion is worth its difficulty, shared between the stats its habit feeds. The work of an arc is the work
  // of all its boards. On a road those are the boards of its steps: a day the road waited on is no step, so its board
  // is not part of the road's work, though whatever was done on it counts as done.
  function points(S, onlyDone) {
    const out = { dis: 0, foc: 0, str: 0, con: 0, wis: 0 }, P = S.program;
    if (!P) return out;
    const steps = !onlyDone && onRoad(P) ? stepDays(S, P.settled) : null;
    for (let d = 1; d <= P.len; d++) if (!steps || d > P.settled || steps[d]) for (const t of tasksOn(S, d)) {
      if (onlyDone) { const e = entry(S, d, t.id); if (!e || !e.done) continue; }
      const st = H(t).stat || { dis: 1 }, diff = sched(t, d).diff;
      for (const k of Object.keys(st)) out[k] += diff * st[k];
      out.dis += diff * .1; out.con += diff * .1;                // every kept promise builds a little of both
    }
    return out;
  }
  // when: 'day1' (where the questions, or the arc before, put you), 'now', 'bare' (now without the gear) or 'top'
  // (where this arc can take you). An arc after the first starts where the last one ended; a Hold arc keeps those bars.
  function ratings(S, when) {
    const base = S.base || { dis: 30, foc: 30, str: 30, con: 30, wis: 30 }, out = {};
    if (when === 'day1') return Object.assign({}, base);
    if (S.program && S.program.hold) {
      const r = Object.assign({}, base);
      if (when === 'now') { const g = gearBonus(S); for (const k of Object.keys(g)) r[k] = Math.min(99, r[k] + g[k]); }
      return r;
    }
    // The first arc can lift a stat by up to 64. A Climb after it closes at most half the gap that is left to 99.
    const all = points(S, false), got = when === 'top' ? all : points(S, true), later = S.program && (S.program.arc || 1) > 1;
    for (const s of D.STATS) {
      const room = later ? (99 - base[s.id]) * .5 : 64;
      const cap = Math.min(99, base[s.id] + Math.round(room * Math.min(1, Math.sqrt(all[s.id] / 170))));
      out[s.id] = Math.round(base[s.id] + (cap - base[s.id]) * (all[s.id] ? Math.min(1, got[s.id] / all[s.id]) : 0));
    }
    if (when === 'now') { const g = gearBonus(S); for (const k of Object.keys(g)) out[k] = Math.min(99, out[k] + g[k]); }
    return out;
  }
  // What the gear being worn adds to the current rating (Character Mode only).
  function gearBonus(S) {
    const out = {};
    if (!S.program || !S.program.char) return out;
    for (const s of D.SLOTS) { const g = D.GEAR.find(x => x.id === S.hero.on[s.id]); if (g) out[g.stat] = (out[g.stat] || 0) + g.n; }
    return out;
  }
  const overall = r => Math.round(D.STATS.reduce((n, s) => n + r[s.id], 0) / D.STATS.length);
  function klass(r) {
    const ids = D.STATS.map(s => s.id), top = ids.reduce((a, b) => (r[b] > r[a] ? b : a));
    const lo = Math.min.apply(null, ids.map(i => r[i]));
    return Object.assign({ id: r[top] - lo <= 5 ? 'all' : top, top }, D.CLASSES[r[top] - lo <= 5 ? 'all' : top]);
  }

  // ----- achievements -----
  function counts(S, now) {
    const c = { tasks: S.life.tasks, perfect: S.life.perfect, journal: S.life.journal, mood: S.life.mood, habit: Object.assign({}, S.life.habit) };
    for (const d of Object.keys(S.days)) {
      const r = S.days[d];
      for (const id of Object.keys(r.t)) if (r.t[id].done) { c.tasks++; const t = task(S, id), h = t ? t.habit : null; if (h) c.habit[h] = (c.habit[h] || 0) + 1; }
      if (r.bonus) c.perfect++;
      if (r.note && r.note.trim()) c.journal++;
      if (r.mood) c.mood++;
    }
    // How far the player has come: the steps made on a road, the days of an arc by the calendar. The last day of such
    // an arc counts as the last day of week ten, whatever length the arc was begun at.
    const P = S.program, pl = P ? P.len : 0, la = P ? Math.min(lastActive(S), pl) : 0;
    c.day = Math.max(S.life.day, onRoad(P) ? made(S, Math.min(Math.max(1, today(S, now)), lastDay(P))) : la >= pl && pl ? Math.max(pl, LEN) : la);
    c.streak = S.best; c.level = level(S.xp).n;
    c.focus = S.tools.focus.length; c.calm = S.tools.calm.length; c.lift = S.tools.lifts.length; c.books = Object.keys(S.tools.books).length;
    c.kills = S.hero.kills + S.hero.bosses; c.bosses = S.hero.bosses; c.cards = Object.keys(S.deck).length;
    return c;
  }
  const achValue = (a, c) => (a.t === 'habit' ? c.habit[a.h] || 0 : c[a.t] || 0);
  function earn(S, now, ev) {
    const c = counts(S, now);
    for (const a of D.ACH) if (!S.ach[a.id] && achValue(a, c) >= a.n) { S.ach[a.id] = dayKey(now); ev.push({ type: 'ach', id: a.id }); }
  }
  function achievements(S, now) {
    const c = counts(S, now);
    return D.ACH.map(a => ({ a, got: S.ach[a.id] || null, have: Math.min(a.n, achValue(a, c)) }));
  }

  // ----- Character Mode -----
  // Every day has a foe. On a road it is a shadow on the way and the chapter's boss at the boss's place, for as many
  // days as the boss stands. A Hold arc has shadows only: its weeks end without a boss. An arc by the calendar that is
  // no Hold (a graduated arc from before the road, on its last day) has its bosses on the last day of every week.
  const calBosses = P => D.BOSSES.map((b, i) => Object.assign({}, b, { n: i + 1, day: i < D.BOSSES.length - 1 ? Math.min((i + 1) * 7, P.len - 1) : P.len }));
  // The ten bosses as they stand on `day`: `st` is 'won', 'lost' (it got away, in a week of the calendar), 'now' (the
  // player stands before it today) or 'next', and `day` the day it fell or got away on, or stands on today.
  function bosses(S, day) {
    const P = S.program;
    if (!P || P.hold) return [];
    const won = d => !!(S.days[d] && S.days[d].won);
    if (!onRoad(P)) return calBosses(P).map(b => Object.assign(b, { st: won(b.day) ? 'won' : b.day < day ? 'lost' : b.day === day ? 'now' : 'next' }));
    const r = road(S, clamp(day, P.ch[0], P.len));
    return D.BOSSES.map((x, c) => {
      const end = chapterEnd(P, c), b = bossOf(c);
      if (end && end <= day) return Object.assign(b, { day: end, st: !P.char || won(end) ? 'won' : 'lost' });
      return Object.assign(b, { st: r && r.c === c && r.atBoss ? 'now' : 'next', day: r && r.c === c && r.atBoss ? day : null });
    });
  }
  // Where a day stands in its arc, for the screens. On a road: what `road` answers, with `road: true`. A day after
  // `t` (today, when it is given) is not walked yet: it stands where the road would be if every day until then were a
  // step (`ahead`). Off the road: the day's week and how many weeks the arc has, and off a Hold the boss that week
  // ends with and the days left until it.
  function place(S, day, t) {
    const P = S.program, r = road(S, t && day > t ? t : day);
    if (r && t && day > t && !r.over) {
      const step = Math.min(LEN, r.step + day - t), c = Math.floor((step - 1) / PLACES), at = (step - 1) % PLACES;
      return Object.assign({ road: true }, r, { c, chapter: c + 1, at: at + 1, left: PLACES - 1 - at, step, made: step - 1, atBoss: at === PLACES - 1, tries: 0, mark: BOSS_AT, boss: bossOf(c), end: 0, ahead: true });
    }
    if (r) return Object.assign({ road: true }, r);
    const weeks = Math.ceil(P.len / 7), week = clamp(Math.ceil(day / 7), 1, weeks), b = P.hold ? null : calBosses(P).find(x => x.day >= day) || null;
    return { road: false, week, weeks, boss: b, left: b ? b.day - day : null };
  }
  // What stands on a day: its boss, a quiet place (`quiet`, no fight), or a shadow, which on a Long Shadow is `long`.
  const foe = (S, day) => {
    const P = S.program, r = road(S, day);
    const b = r ? (r.atBoss ? r.boss : null) : P && !P.hold ? calBosses(P).find(x => x.day === day) : null;
    if (b) return Object.assign({ boss: true }, b);
    const k = r && P.char ? spot(S, day) : 'shadow';
    if (QUIET.includes(k)) return Object.assign({ boss: false, quiet: true, place: k }, D.PLACES[k]);
    return Object.assign({ boss: false, long: k === 'long', place: k || 'shadow' }, D.SHADOWS[Math.floor(rnd(S.seed, day, 3) * D.SHADOWS.length)]);
  };

  // ----- the places -----
  // The place of a road a day stands on is a slot: its chapter's places one after another, LEN of them. `P.way` holds
  // the kind picked for each slot, and `P.got` the day each place paid on (-1: a dare turned down).
  const slotOf = r => r.c * PLACES + r.at - 1;
  // ----- the map of a chapter -----
  // A chapter's map holds ROWS rows of places below its boss, each place on one of LANES lanes. The chapter begins at its
  // foot, which leads to every place of the first row; each place leads to one or two places of the row above, on its own
  // lane or the next, and no two ways cross. Every place can be reached, and each of the last row leads to the boss. So a
  // pick decides what can come after it. The places one place leads to are never of the same kind, hidden or not, so the
  // kind picked for a step (`P.way`) says which place it was and the route is never stored apart from it. A Mist picked is
  // kept as 'mist' until the first task of its day, and only then shows what it is (BAL-38). The first chapter is drawn by
  // hand (FIRST); the others are drawn from the player's seed by WAYS walks up the map, the same on every look: nothing
  // about a map is ever for sale or drawn again (BAL-39: eight walks give a pick at most steps).
  const LANES = 4, ROWS = PLACES - 1, WAYS = 8, MIST_IS = ['shadow', 'cache', 'camp', 'page'];
  // How often each kind is drawn, and the most of a kind one route up a map may meet (ROUTE_MAX; BAL-37: dares at most
  // two, so the boss never asks under 0.60 for them). Every map holds a Camp (BAL-41). One side of each map, drawn by the
  // seed, draws fights twice as often and the other quiet places (SIDE, BAL-42), so where a way leads can be read.
  const SHARE = { shadow: 40, long: 12, cache: 12, cross: 10, camp: 8, page: 8, mist: 10 }, ROUTE_MAX = { long: 2, camp: 1, cross: 2 }, SIDE = 2;
  // The first chapter: [lane, kind, the lanes of the next row it leads to, what a Mist is]. Its first step is a Shadow;
  // after it every route has a pick at four steps or more, and its one Long Shadow stands beside a Camp (BAL-44).
  const FIRST = [
    [[1, 'shadow', [1, 2]]],
    [[1, 'shadow', [0, 1]], [2, 'cache', [1, 2]]],
    [[0, 'page', [0, 1]], [1, 'shadow', [1, 2]], [2, 'cross', [2, 3]]],
    [[0, 'shadow', [1]], [1, 'camp', [1, 2]], [2, 'long', [2, 3]], [3, 'cache', [3]]],
    [[1, 'shadow', [0, 1]], [2, 'page', [1, 2]], [3, 'shadow', [2, 3]]],
    [[0, 'cache', []], [1, 'shadow', []], [2, 'mist', [], 'page'], [3, 'cache', []]],
  ];
  // The order the places one place leads to are listed in, which is also the one taken when none is picked: a Shadow
  // first, a Long Shadow last, so a player who never picks never meets one (BAL-40).
  const RANK = ['shadow', 'page', 'camp', 'cache', 'mist', 'cross', 'long'], byRank = (x, y) => RANK.indexOf(x.kind) - RANK.indexOf(y.kind) || x.lane - y.lane;
  // A map: `rows`, each a list of places by lane: { lane, kind (as shown), is (what it is: a Mist's hidden kind), to }.
  const maps = new Map();
  function chart(S, c) {
    const key = S.seed + ':' + ((S.program && S.program.arc) || 1) + ':' + c;
    if (!maps.has(key)) maps.set(key, Object.freeze(c ? drawMap(S.seed, (((S.program && S.program.arc) || 1) * 31 + c)) : handMap()));
    return maps.get(key);
  }
  const handMap = () => ({ rows: FIRST.map(row => row.map(([lane, kind, to, is]) => ({ lane, kind, is: is || kind, to }))) });
  function drawMap(seed, s) {
    for (let n = 0; n < 1000; n++) { const m = tryMap(seed, s, n); if (m) return m; }
    return handMap();
  }
  // Each kind a place could be drawn as, by its share, for a place whose fellows (the places the same place leads to)
  // already hold `taken`.
  const FIGHT = ['shadow', 'long'];
  function draw(r, kinds, taken, side) {
    const opts = kinds.filter(k => !taken.includes(k)), wt = k => (SHARE[k] || 10) * (side > 0 && FIGHT.includes(k) || side < 0 && QUIET.includes(k) ? SIDE : 1);
    let x = r() * opts.reduce((n, k) => n + wt(k), 0);
    for (const k of opts) { x -= wt(k); if (x < 0) return k; }
    return opts[opts.length - 1] || null;
  }
  function tryMap(seed, s, n) {
    let q = 0; const r = () => rnd(seed, s * 211 + n, 300 + q++);
    // The ways: walks from the foot to the last row, each moving at most one lane a row and never across a way already
    // drawn; a place leads to two at most.
    const cells = Array.from({ length: ROWS }, () => new Map()), edges = Array.from({ length: ROWS }, () => []);
    const first = Math.floor(r() * (LANES - 1)), fights = r() < .5 ? 0 : 1;   // the fights' side: lanes 0 and 1, or 2 and 3
    for (let p = 0; p < WAYS; p++) {
      let lane = first + (p % 2);
      if (!cells[0].has(lane)) cells[0].set(lane, new Set());
      for (let i = 1; i < ROWS; i++) {
        const out = cells[i - 1].get(lane);
        let opts = [lane - 1, lane, lane + 1].filter(l => l >= 0 && l < LANES && !edges[i - 1].some(([a, b]) => (a < lane && b > l) || (a > lane && b < l)));
        if (out.size >= 2) opts = opts.filter(l => out.has(l));
        const next = opts[Math.floor(r() * opts.length)];
        if (!out.has(next)) { out.add(next); edges[i - 1].push([lane, next]); }
        if (!cells[i].has(next)) cells[i].set(next, new Set());
        lane = next;
      }
    }
    if (cells.slice(1).some(m => m.size < 3)) return null;
    const rows = cells.map(m => [...m.keys()].sort((a, b) => a - b).map(lane => ({ lane, kind: null, is: null, to: [...m.get(lane)].sort((a, b) => a - b) })));
    // The kinds, row by row: never a Long Shadow first; the places one place leads to are of different kinds, shown and
    // hidden. The foot leads to the whole first row.
    for (let i = 0; i < ROWS; i++) {
      for (const node of rows[i]) {
        const fellows = i ? rows[i - 1].filter(x => x.to.includes(node.lane)).flatMap(x => rows[i].filter(y => x.to.includes(y.lane))) : rows[0];
        const shown = fellows.filter(x => x.kind).map(x => x.kind), is = fellows.filter(x => x.is).map(x => x.is);
        const side = (node.lane < LANES / 2 ? 0 : 1) === fights ? 1 : -1;
        node.kind = draw(r, Object.keys(SHARE).filter(k => !(i === 0 && k === 'long') && !is.includes(k)), shown, side);
        if (!node.kind) return null;
        node.is = node.kind === 'mist' ? draw(r, MIST_IS, is) : node.kind;
        if (!node.is) return null;
      }
    }
    const all = [].concat(...rows);
    // Every chapter holds a Crossroads or a Page and a Camp, a place that leads to one place only never leads to a Long
    // Shadow, and no route meets more of a kind than ROUTE_MAX allows.
    if (!all.some(x => x.kind === 'cross' || x.kind === 'page') || !all.some(x => x.is === 'camp')) return null;
    for (let i = 0; i < ROWS - 1; i++) for (const x of rows[i]) if (x.to.length === 1 && rows[i + 1].find(y => y.lane === x.to[0]).kind === 'long') return null;
    for (const [k, most] of Object.entries(ROUTE_MAX)) {
      let best = new Map(rows[0].map(x => [x.lane, +(x.is === k)]));
      for (let i = 1; i < ROWS; i++) {
        const next = new Map();
        for (const x of rows[i]) next.set(x.lane, Math.max(...rows[i - 1].filter(y => y.to.includes(x.lane)).map(y => best.get(y.lane))) + (x.is === k));
        best = next;
      }
      if (Math.max(...best.values()) > most) return null;
    }
    return { rows };
  }
  // The places a player standing at row `i - 1` of chapter `c` can go to at row `i`, in RANK order.
  function nodesAt(S, c, i) {
    const m = chart(S, c), w = S.program.way || [];
    let from = m.rows[0].map(x => x.lane);
    for (let k = 0; ; k++) {
      const opts = m.rows[k].filter(x => from.includes(x.lane)).sort(byRank);
      if (k === i) return opts;
      const x = opts.find(y => y.is === w[c * PLACES + k] || y.kind === w[c * PLACES + k]) || opts[0];
      from = x.to;
    }
  }
  // The lanes walked in chapter `c` up to row `upTo`.
  function route(S, c, upTo) {
    const w = S.program.way || [], out = [];
    for (let k = 0; k <= upTo && k < ROWS; k++) { const o = nodesAt(S, c, k); out.push((o.find(y => y.is === w[c * PLACES + k] || y.kind === w[c * PLACES + k]) || o[0]).lane); }
    return out;
  }
  // The kind of place a day stands on, on a road with Character Mode: 'boss' at the boss's, else the one picked, else the
  // first the place before leads to.
  function spot(S, day) {
    const P = S.program, r = P && P.char ? road(S, day) : null;
    if (!r || r.over) return null;
    if (r.atBoss) return 'boss';
    const n = placeOn(S, r, day);
    return n ? n.is : (P.way || [])[slotOf(r)] || 'shadow';
  }
  // The place of the map a day stands on: the one picked, else the first. A day already closed keeps what was picked
  // for it, even where the map has no such place (`null`: saves from before the map); an open day takes only a place
  // the map can reach (BAL-43).
  function placeOn(S, r, day) {
    const P = S.program, k = (P.way || [])[slotOf(r)], o = nodesAt(S, r.c, r.at - 1);
    const n = k ? o.find(y => y.is === k || y.kind === k) : null;
    return n || (k && day <= (P.settled || 0) ? null : o[0] || null);
  }
  // A Mist that is picked (or first) for `day` and has not shown what it is: until the day's first task.
  function hidden(S, day) {
    const P = S.program, r = P && P.char ? road(S, day) : null;
    if (!r || r.over || r.atBoss) return false;
    const n = placeOn(S, r, day);
    return !!n && n.kind === 'mist' && (P.way || [])[slotOf(r)] !== n.is;
  }
  // The pick the road offers on day `t`: today's place while nothing is done today, and once today is kept, tomorrow's.
  // A pick can be changed until the first task of its day is done; then it holds (`lockWay`). A place that leads to one
  // place only offers no pick. `offer` is what the places are; `nodes` how they stand on the map.
  function way(S, t) {
    const P = S.program;
    if (!P || !P.char || !onRoad(P) || P.grad || t < 1) return null;
    const r = road(S, t); if (!r || r.over) return null;
    const pick = (x, when) => {
      if (x.atBoss) return null;
      const nodes = nodesAt(S, x.c, x.at - 1), chosen = (P.way || [])[slotOf(x)] || null;
      const on = chosen ? nodes.find(n => n.kind === chosen || n.is === chosen) : null;
      return nodes.length > 1 ? { when, slot: slotOf(x), c: x.c, at: x.at, offer: nodes.map(n => n.kind), nodes, chosen: on ? on.kind : null, lane: on ? on.lane : null } : null;
    };
    if (!doneCount(S, t)) { const w = pick(r, 'today'); if (w) return w; }
    if (keptRaw(S, t) === true) { const n = road(S, t + 1); if (n && !n.over && n.step > r.step) return pick(n, 'next'); }
    return null;
  }
  function lockWay(S, t, ev) {
    const P = S.program, r = P && P.char && t >= 1 ? road(S, t) : null;
    if (!r || r.over || r.atBoss || !doneCount(S, t)) return;
    const i = slotOf(r), w = P.way || (P.way = []), n = placeOn(S, r, t);
    if (!n || w[i] === n.is) return;
    if (n.kind === 'mist' && ev) ev.push({ type: 'mist', kind: n.is, day: t });
    w[i] = n.is;
  }
  // Picks a place: by its lane on the map, or by its kind when it is not hidden.
  function goTo(S, to, now) {
    return act(S, now, (ev, day) => {
      const w = way(S, day), n = w && w.nodes.find(x => (typeof to === 'number' ? x.lane === to : x.kind === to && x.kind !== 'mist')); if (!n) return;
      (S.program.way || (S.program.way = []))[w.slot] = n.kind;
      ev.push({ type: 'way', kind: n.kind, when: w.when, lane: n.lane });
    });
  }
  // Lines in a journal note, as a phone shows them: a long line counts for as many as it would wrap into.
  const lines = note => String(note || '').split('\n').map(x => x.trim()).filter(x => x.length >= 2).reduce((n, x) => n + Math.ceil(x.length / 40), 0);
  // The dare of a Crossroads: one of the day's own habits, a rung higher than its goal today. A habit of DARE_NOT, one
  // that counts down or one already at its top is never dared. When none can be, the dare is the whole board.
  function dareOf(S, day) {
    const r = road(S, day); if (!r) return null;
    const opts = tasksOn(S, day).filter(t => t.habit && !DARE_NOT.includes(t.habit) && H(t).kind === 'count' && sched(t, day).to > sched(t, day).from)
      .map(t => ({ t, from: target(t, day), to: target(Object.assign({}, t, { ease: null, up: (t.up || []).concat([day]) }), day) })).filter(x => x.to > x.from);
    if (!opts.length) return { id: null, met: fullBoard(S, day) };
    const x = opts[Math.floor(rnd(S.seed, slotOf(r) + 1, 23) * opts.length)], e = entry(S, day, x.t.id);
    return { id: x.t.id, from: x.from, to: x.to, met: !!e && e.v >= x.to - 1e-9 };
  }
  // How a quiet place stands on a day: what it asks (`need`), how far that is (`have`) and whether it has paid (`got`).
  function stay(S, day) {
    const P = S.program, k = spot(S, day);
    if (!QUIET.includes(k)) return null;
    const r = road(S, day), i = slotOf(r), g = (P.got || {})[i] || 0, n = tasksOn(S, day).length;
    const o = { kind: k, slot: i, got: g > 0, no: g < 0, pack: P.pack || 0, have: 0, need: 1, dare: null };
    if (k === 'cache') { o.have = ratio(S, day, day); o.need = CACHE_AT; }
    else if (k === 'camp') { o.need = Math.min(2, n) || 2; o.have = Math.min(o.need, doneCount(S, day)); }
    else if (k === 'page') { o.need = PAGE_LINES; o.have = Math.min(PAGE_LINES, lines(S.days[day] && S.days[day].note)); }
    else { o.dare = dareOf(S, day); o.have = o.dare.met ? 1 : 0; }
    return o;
  }
  // A card a place gives: the Cache's is one the collection does not hold yet; the Page's is drawn twice and the rarer
  // draw kept (its better odds).
  function placeCard(S, day, better) {
    const all = D.QUOTES.map((x, i) => i), fresh = all.filter(q => !S.deck[q]), pool = better || !fresh.length ? all : fresh;
    const q = pool[Math.floor(rnd(S.seed, day, 31) * pool.length)];
    const pick = x => { let acc = 0; for (let i = 0; i < D.RARITY.length; i++) { acc += D.RARITY[i].odds; if (x < acc) return i; } return D.RARITY.length - 1; };
    const r = better ? Math.max(pick(rnd(S.seed, day, 32)), pick(rnd(S.seed, day, 33))) : pick(rnd(S.seed, day, 32));
    S.deck[q] = Math.max(S.deck[q] || 0, r + 1);
    return { quote: D.QUOTES[q], rarity: D.RARITY[r], q, r };
  }
  // A quiet place pays once, on the day what it asks is done.
  function arrive(S, day, now, ev) {
    const P = S.program, o = stay(S, day);
    if (!o || o.got || o.no) return;
    const key = dayKey(now), paid = () => { (P.got || (P.got = {}))[o.slot] = day; };
    if (o.kind === 'cache' && o.have >= o.need) { paid(); ev.push({ type: 'cache', card: placeCard(S, day, false) }); }
    else if (o.kind === 'camp' && keptRaw(S, day) === true) { paid(); P.pack = Math.min(PACK, (P.pack || 0) + 1); ev.push({ type: 'camp', pack: P.pack }); }
    else if (o.kind === 'page' && o.have >= o.need) { paid(); gain(S, PAGE_XP, key); ev.push({ type: 'page', xp: PAGE_XP, card: placeCard(S, day, true) }); }
    else if (o.kind === 'cross' && o.dare.met) { paid(); gain(S, CROSS_XP, key); ev.push({ type: 'dare', xp: CROSS_XP, edge: !!P.char }); }
  }
  // Turns today's dare down: the day is a plain step, and the Crossroads pays nothing.
  function decline(S, now) {
    return act(S, now, (ev, day) => { const o = stay(S, day); if (o && o.kind === 'cross' && !o.got && !o.no) { (S.program.got || (S.program.got = {}))[o.slot] = -1; ev.push({ type: 'declined' }); } });
  }
  // How much a chapter's dares took off its boss.
  function edge(S, c) {
    const P = S.program, w = P.way || [], g = P.got || {};
    let n = 0; for (let k = 0; k < PLACES - 1; k++) { const i = c * PLACES + k; if (w[i] === 'cross' && g[i] > 0) n++; }
    return Math.min(2, n) * EDGE;
  }
  // The habit a boss names ('habit'): the one done least often in the chapter before, of those still on the board.
  function named(S, c) {
    const P = S.program, from = P.ch[c - 1], to = P.ch[c] - 1;
    let best = null, low = 2;
    for (const t of P.tasks) {
      if (t.end || (t.start || 1) > P.ch[c]) continue;
      let due = 0, done = 0;
      for (let d = from; d <= to; d++) if (tasksOn(S, d).includes(t)) { due++; const e = entry(S, d, t.id); if (e && e.done) done++; }
      const rate = due ? done / due + rnd(S.seed, c, hash(t.id)) * 1e-3 : 1.5;
      if (rate < low) { low = rate; best = t; }
    }
    return best;
  }
  // Where a boss's own demand stands on `day`.
  function term(S, r, day) {
    let kind = TERMS[r.c] || null;
    if (!kind) return null;
    const cut = Math.floor(r.tries / 2), t = kind === 'habit' ? named(S, r.c) : null;
    if (kind === 'habit' && !t) kind = 'three';
    let got = 0, need = 1;
    if (kind === 'board') for (let d = r.from; d <= day; d++) { if (fullBoard(S, d)) got++; }
    else if (kind === 'three') { need = Math.max(1, 3 - cut); for (let d = r.from; d <= day; d++) { const w = work(S, d); if (w[1] && w[0] >= KILL_AT * w[1] - 1e-9) got++; } }
    else { need = Math.max(1, (sched(t, r.from).freq >= 7 ? 4 : 2) - cut); for (let d = r.from; d <= day; d++) { const e = entry(S, d, t.id); if (e && e.done) got++; } }
    return { kind, need, got: Math.min(got, need), met: got >= need, id: t ? t.id : null };
  }
  // The work of one day, by difficulty: [done, due].
  function work(S, day) {
    let got = 0, all = 0;
    for (const t of tasksOn(S, day)) { const w = sched(t, day).diff; all += w; const e = entry(S, day, t.id); if (e && e.done) got += w; }
    return [got, all];
  }
  function ratio(S, from, to) {
    let got = 0, all = 0;
    for (let d = Math.max(1, from); d <= to; d++) { const w = work(S, d); got += w[0]; all += w[1]; }
    return all ? got / all : 0;
  }
  // How a chapter's work stands against its boss on `day`: everything done since the chapter began, over the work of
  // its seven boards. Those are the boards of its first seven kept days; while fewer than seven are behind, `day`
  // stands for the next one and the rest are taken to be like the ones so far. So a boss that stands keeps its wounds:
  // every further day adds to what is done and nothing to what is asked.
  function siege(S, day) {
    const r = road(S, day);
    if (!r) return null;
    let got = 0, all = 0, n = 0;
    for (let d = r.from; d <= day; d++) {
      const w = work(S, d);
      got += w[0];
      if (n < PLACES && w[1] && (d === day || keptRaw(S, d) === true)) { all += w[1]; n++; }
    }
    if (n && n < PLACES) all = all * PLACES / n;
    const mark = Math.max(MARK_MIN, Math.round((r.mark - edge(S, r.c)) * 100) / 100);
    return { ratio: all ? got / all : 0, mark, tries: r.tries, boards: n, term: S.program.char ? term(S, r, day) : null };
  }
  // The shadow of the day falls when three quarters of the day's work is done. A boss of the road looks at its whole
  // chapter (`siege`) and falls on a day that is kept: however strong the chapter was, it needs that day's two tasks.
  // A boss by the calendar looks at its week and needs one task on its day.
  // A Long Shadow falls only to the whole board. A quiet place is no fight: its `won` is whether it has paid.
  function battle(S, day) {
    const f = foe(S, day);
    if (f.quiet) { const o = stay(S, day); return { foe: f, ratio: ratio(S, day, day), hp: o && o.got ? 0 : 100, won: !!(o && o.got), at: 1, tries: 0, quiet: true }; }
    const won = !!(S.days[day] && S.days[day].won), g = f.boss ? siege(S, day) : null;
    const r = g ? g.ratio : f.boss ? ratio(S, day - 6, day) : ratio(S, day, day), at = g ? g.mark : f.boss ? BOSS_AT : f.long ? 1 : KILL_AT;
    const floor = !f.boss ? 0 : g ? (keptRaw(S, day) === true && (!g.term || g.term.met) ? 0 : LAST_HIT) : doneCount(S, day) ? 0 : LAST_HIT;
    return { foe: f, ratio: r, hp: won ? 0 : Math.max(floor, Math.round(100 - (r / at) * 100)), won, at, tries: g ? g.tries : 0, term: g ? g.term : null };
  }
  function power(S) { return level(S.xp).n * 10 + D.SLOTS.reduce((n, s) => { const g = D.GEAR.find(x => x.id === S.hero.on[s.id]); return n + (g ? g.n * 5 : 0); }, 0); }
  // What a foe leaves behind. A boss: a piece of its tier (the last boss, the second half of the road, the first half).
  // A shadow: now and then a common piece, and past the twentieth step a better one at times.
  function drop(S, day, boss, sure) {
    const P = S.program, r = road(S, day);
    // A Long Shadow's piece is sure: of the shadows' tiers, the better one first past the twentieth step.
    if (sure) {
      for (const tr of r && r.step > 20 ? [2, 1] : [1, 2]) { const pool = D.GEAR.filter(g => g.tier === tr && !S.hero.gear.includes(g.id)); if (pool.length) return pool[Math.floor(rnd(S.seed, day, 13) * pool.length)]; }
      return null;
    }
    let tier = 0;
    if (boss) tier = r ? (r.c >= CHAPTERS - 1 ? 4 : r.c >= CHAPTERS / 2 - 1 ? 3 : 2) : day >= P.len ? 4 : day >= P.len / 2 ? 3 : 2;
    else { const x = rnd(S.seed, day, 9); tier = x < .08 && (r ? r.step : day) > 20 ? 2 : x < .33 ? 1 : 0; }
    if (!tier) return null;
    const pool = D.GEAR.filter(g => g.tier === tier && !S.hero.gear.includes(g.id));
    return pool.length ? pool[Math.floor(rnd(S.seed, day, 11) * pool.length)] : null;
  }
  function strike(S, day, now, ev) {
    const P = S.program;
    if (day < 1 || day > lastDay(P)) return;
    const r = road(S, day);
    // Without Character Mode a chapter has no boss: the kept day at its last place ends it.
    if (!P.char) { if (r && r.atBoss && !r.end && keptRaw(S, day) === true) endChapter(S, day, now, ev); return; }
    if (r && !r.atBoss && QUIET.includes(spot(S, day))) return arrive(S, day, now, ev);
    const b = battle(S, day);
    if (b.won || b.hp > 0) return;
    rec(S, day).won = now;
    const g = drop(S, day, b.foe.boss, !!b.foe.long), xp = b.foe.boss ? BOSS_XP : b.foe.long ? (g ? LONG_XP : LONG_BARE) : KILL_XP;
    if (b.foe.boss) S.hero.bosses++; else S.hero.kills++;
    gain(S, xp, dayKey(now));
    if (g) { S.hero.gear.push(g.id); const cur = D.GEAR.find(x => x.id === S.hero.on[g.slot]); if (!cur || cur.n < g.n) S.hero.on[g.slot] = g.id; }
    ev.push({ type: 'kill', foe: b.foe, xp, gear: g, tries: b.tries, long: !!b.foe.long });
    if (b.foe.boss && r) endChapter(S, day, now, ev);
  }
  function equip(S, id) { const g = D.GEAR.find(x => x.id === id); if (g && S.hero.gear.includes(id)) S.hero.on[g.slot] = id; }

  // ----- days that passed while the app was closed -----
  // The last day of this run on which the player did something: a task, a mood or a note.
  // Whether the player did something on a day of this arc: a task, a mood, a note or a photo.
  const played = (S, day) => { const r = S.days[day]; return !!(r && ((r.mood || r.photo || (r.note && r.note.trim())) || Object.keys(r.t || {}).some(id => r.t[id].done))); };
  function lastActive(S) {
    let n = 0;
    for (const k of Object.keys(S.days)) { const d = Number(k); if (d > n && played(S, d)) n = d; }
    return n;
  }
  // A run that ends (a new program, a restart, a Hard Mode fall, an arc done) is kept in S.past, with its journal: the
  // notes, moods and photos of its days. Photos stay under the run's own id, so the next run starts with a new one.
  function archive(S, now, why) {
    const P = S.program; if (!P) return;
    // How far the run got: all of it when it was done; the day the player is on when they end it themselves; or the last
    // day they did something when it ended without them (a Hard Mode fall found on return, or a run whose days ran out).
    const t = today(S, now), c = counts(S, now), end = lastDay(P), journal = [];
    const day = why === 'done' ? end : t <= end && why !== 'hard' ? Math.max(1, t) : Math.max(1, Math.min(lastActive(S), end));
    for (let d = 1; d <= P.len; d++) {
      const r = S.days[d]; if (!r) continue;
      const note = r.note && r.note.trim() ? r.note : '';
      if (note || r.mood || r.photo) journal.push({ d, date: dateOf(S, d), note, mood: r.mood || 0, photo: r.photo ? 1 : 0, done: doneCount(S, d), of: tasksOn(S, d).length });
    }
    S.past.push({ id: P.id, start: P.start, end: dayKey(now), why, day, arc: P.arc || 1, hold: !!P.hold, paused: pausedDays(P), tasks: c.tasks - S.life.tasks, perfect: c.perfect - S.life.perfect, best: S.best, hard: P.hard, habits: P.tasks.filter(t => !t.end).length, journal });
    const tl = Object.assign({}, S.life.tasks2 || {}), now_ = tallies(S);
    for (const k of Object.keys(now_)) { const x = tl[k] || { n: 0, amt: 0 }; tl[k] = { n: x.n + now_[k].n, amt: snap(x.amt + now_[k].amt, .001) }; }
    S.life = { tasks: c.tasks, perfect: c.perfect, journal: c.journal, mood: c.mood, habit: c.habit, day: Math.min(LEN, Math.max(S.life.day, onRoad(P) ? made(S, day) : day)), tasks2: tl };
  }
  // A run that starts again keeps its tasks, but the plans of its old days, its raises, its pauses and its streak belong
  // to the old run.
  function newRun(S, now) {
    const P = S.program;
    for (const t of P.tasks) delete t.ts;
    S.days = {}; P.id = 'p' + now.toString(36); P.start = dayKey(now); P.late = lateStart(now); P.settled = 0; P.pass = 0; P.marks = {}; P.finished = null;
    P.carry = 0; P.cut = 0; P.gaps = []; P.back = null; P.next = null;
    P.len = LEN; P.grad = null;                                    // a run that starts again is a whole arc that nobody has graduated yet
    P.ch = P.hold ? null : [1];                                    // and, unless it is a Hold, a road from its first step
    if (P.ch) Object.assign(P, { way: [], got: {}, pack: 0 }); else { delete P.way; delete P.got; delete P.pack; }
    for (const t of P.tasks) { delete t.was; delete t.ups; delete t.ease; if (P.ch) t.up = []; else delete t.up; }
  }
  // Hard Mode: a day that did not keep the streak costs the one pass, and after that the run starts over: on a road, at
  // its first step.
  function hardReset(S, now, ev, day) {
    const P = S.program;
    archive(S, now, 'hard');
    newRun(S, now); P.resets++;
    ev.push({ type: 'reset', day });
    if (P.fails >= 2) ev.push({ type: 'hardExit' });
  }

  // ----- after an arc: Hold or Climb -----
  // The highest goal a habit is raised to: a fifth above the most its questions can ask, or the hero routine's 100 and 5.
  const ceiling = t => { const h = H(t), round = h.round || 1; return Math.max(snap(Math.max.apply(null, h.to) * 1.2, round), D.HERO_TO[t.habit] || 0); };
  // A Climb goal: a quarter above the goal of the last week, up to the ceiling. Water, protein, a daily run and the clock habits
  // (wake up by, lights out, screen time) hold where they are, since past them more is not healthier; the player's own
  // tasks keep their goal too.
  const HOLDS = ['water', 'protein'];
  function climbTo(t, goal) {
    const h = H(t);
    if (!t.habit || h.kind !== 'count' || HOLDS.includes(t.habit) || (t.habit === 'run' && t.freq >= 7)) return goal;
    const cap = ceiling(t), round = h.round || 1;
    return goal >= cap ? goal : Math.min(cap, Math.max(goal + round, snap(goal * CLIMB, round)));
  }
  // A task as the next arc takes it: open from Day 1, starting at what it asked on the last day. Held, it stays there;
  // climbed, it steps up boss by boss to its new goal.
  function arcTask(t, hold, end) {
    const n = {};
    for (const k of Object.keys(t)) if (!['was', 'ups', 'ease', 'end', 'start', 'up'].includes(k)) n[k] = Array.isArray(t[k]) ? t[k].slice() : isObj(t[k]) ? Object.assign({}, t[k]) : t[k];
    n.start = 1;
    if (!hold) n.up = [];
    const goal = target(Object.assign({}, t, { ease: null }), end);
    if (goal != null) { n.from = goal; n.to = hold ? goal : climbTo(t, goal); }
    return n;
  }
  // What a Climb would ask of each task the arc has now: [{ id, from, to }], `to` above `from` for the ones that climb.
  function climbs(S) {
    const P = S.program; if (!P) return [];
    const end = Math.min(lastDay(P), P.auto ? P.len : lastDay(P));
    return P.tasks.filter(t => !t.end && t.from != null).map(t => { const g = P.auto ? t.from : target(Object.assign({}, t, { ease: null }), end); return { id: t.id, from: g, to: climbTo(t, g) }; });
  }
  // The keepsake of an arc: the player's name, where the bars began and ended, how many days it had and how it went. Made
  // when its last day is kept, and brought up to date when the arc ends.
  function keepsake(S, now) {
    const P = S.program, end = Math.min(Math.max(1, today(S, now)), lastDay(P)), r1 = ratings(S, 'bare');
    let k = S.keeps.find(x => x.id === P.id);
    if (!k) { k = { id: P.id, arc: P.arc || 1, hold: !!P.hold, start: P.start, seen: 0 }; S.keeps.push(k); if (S.keeps.length > 50) S.keeps.shift(); }
    let kp = 0, cl = 0, j0 = null, jl = null, p0 = 0, p1 = 0, days = '';
    const tot = {}, weeks = [];
    for (let d = 1; d <= end; d++) {
      const r = S.days[d], kd = kept(S, d), w = Math.floor((d - 1) / 7);
      if (kd) kp++;
      days += r && r.bonus ? 'c' : kd ? 'k' : kd === false ? 'm' : 'r';
      (weeks[w] || (weeks[w] = { n: w + 1, kept: 0, of: 0 })).of++; if (kd !== false) weeks[w].kept++;
      if (!r) continue;
      if (r.bonus) cl++;
      if (r.note && r.note.trim()) { const j = { d, note: r.note.trim().slice(0, 160) }; if (!j0) j0 = j; jl = j; }
      if (r.photo) { if (!p0) p0 = d; p1 = d; }
      for (const id of Object.keys(r.t)) {
        const e = r.t[id], t = task(S, id); if (!t || !e.done || !t.habit) continue;
        const x = tot[t.habit] || (tot[t.habit] = { h: t.habit, n: 0, d: 0 });
        x.d++; if (H(t).kind === 'count') x.n += Math.max(e.v || 0, target(t, d) || 0);
      }
    }
    // The hardest week: the one with the fewest days kept, and how the week after it went. With none missed, the last.
    let wk = null;
    for (const w of weeks) if (w && w.of === 7 && (!wk || w.kept <= wk.kept)) wk = w;
    if (wk) { const after = weeks[wk.n]; wk = { n: wk.n, kept: wk.kept, of: wk.of, after: after ? after.kept : 0, aof: after ? after.of : 0 }; }
    Object.assign(k, { len: lastDay(P), date: dateOf(S, lastDay(P)), name: S.name || '', cls: klass(r1).id, r0: ratings(S, 'day1'), r1, kept: kp, clear: cl, best: S.best, level: level(S.xp).n,
      days, tot: Object.keys(tot).map(h => tot[h]).sort((a, b) => b.d - a.d), wk, j0, jl: jl && j0 && jl.d !== j0.d ? jl : null, ph: p0 ? [p0, p1] : [] });
    return k;
  }
  const seeKeep = (S, id) => { const k = S.keeps.find(x => x.id === id); if (k) k.seen = 1; };
  // The next arc begins on the day `from`. It keeps the habits the player kept, the modes of the arc before, and the
  // stat bars where that arc left them. `carry` is the streak it brings along. A Hold that begins by itself (`auto`)
  // cannot miss its first day.
  function startArc(S, opt, from, carry, now) {
    const P = S.program, end = lastDay(P), bars = ratings(S, 'bare'), keep = opt.keep && opt.keep.length ? opt.keep : null;
    const tasks = P.tasks.filter(t => !t.end && (t.start || 1) <= end && (!keep || keep.includes(t.id))).map(t => arcTask(t, !!opt.hold, end));
    // Each task's own streak comes along with it, as the day's streak does when there is one to carry.
    taskBest(S, end, true);
    for (const n of tasks) n.ts = carry ? taskStreak(S, n.id, end, true) : 0;
    if (!P.cut) keepsake(S, now);
    archive(S, now, 'done');
    S.base = bars;
    const arc = (P.arc || 1) + 1, auto = !!opt.auto;
    S.program = { id: 'p' + now.toString(36) + 'a' + arc, start: from, late: auto || (from === dayKey(now) && lateStart(now)), len: LEN, ch: opt.hold ? null : [1], hard: P.hard, char: P.char, tasks, settled: 0, pass: 0, fails: 0, resets: 0, marks: {}, finished: null, n: 0,
      arc, hold: !!opt.hold, auto, held: 0, week: opt.hold && P.hold ? ((P.week || 0) + end) % 7 : 0, grad: null, carry, before: (P.before || 0) + end, cut: 0, gaps: [], back: null, next: null };
    if (!opt.hold) Object.assign(S.program, { way: [], got: {}, pack: 0 });
    S.days = {};
  }
  // Takes a task off the board from `day` on. Its earlier days keep it.
  function dropTask(S, t, day) {
    const P = S.program;
    if (S.days[day] && S.days[day].t[t.id]) { unfinish(S, day, t); delete S.days[day].t[t.id]; }
    if (Object.keys(S.days).some(d => S.days[d].t[t.id])) t.end = day - 1; else P.tasks.splice(P.tasks.indexOf(t), 1);
  }
  // What the player can choose today: 'auto' in the first week of a Hold that began by itself (Hold, Climb, or new
  // questions, all in place, streak and all), 'last' on the last day of an arc (the next arc then starts tomorrow), or
  // 'chosen' once that is decided. The last day of a road is the day its tenth boss fell.
  function choice(S, now) {
    const P = S.program; if (!P || S.sample) return null;
    const t = today(S, now);
    if (P.auto && t >= 1 && t <= 7) return 'auto';
    if (onRoad(P) && !P.grad) return null;                         // a road ends when its tenth boss has fallen, on that day
    if (t === P.len && !P.cut) return P.next ? 'chosen' : 'last';
    return null;
  }
  // The player's choice: hold what was built, or climb. `keep` lists the tasks to take along (all of them when empty;
  // at least three). Chosen on the last day of an arc, the next arc starts the day after it and the streak comes along.
  // In the first week of a Hold that began by itself, it changes that arc in place. A Hold can turn into a Climb at any
  // other time too: it ends today and the Climb starts tomorrow.
  function choose(S, opt, now) {
    const P = S.program; if (!P || S.sample) return [];
    const t = today(S, now), live = P.tasks.filter(x => !x.end);
    const o = { hold: !!(opt && opt.hold), keep: opt && Array.isArray(opt.keep) && opt.keep.length ? opt.keep.filter(id => live.some(x => x.id === id)) : null };
    if (o.keep && o.keep.length < Math.min(3, live.length)) return [];
    if (P.auto && t >= 1 && t <= 7) {
      P.auto = false;
      if (o.keep) { for (const x of live) if (!o.keep.includes(x.id)) dropTask(S, x, t); syncClear(S, t); }
      if (!o.hold) { P.hold = false; P.held = t - 1; P.ch = [t]; P.way = []; P.got = {}; P.pack = 0; for (const x of P.tasks) { x.up = []; if (!x.end && x.from != null) x.to = climbTo(x, x.from); } relen(S); }
      return act(S, now, ev => ev.push({ type: 'arc', arc: P.arc, hold: o.hold, carry: P.carry || 0, was: null, here: true }));
    }
    if (P.hold && !o.hold && t >= 1 && t <= P.len) { P.cut = t; P.next = o; return [{ type: 'next', hold: false, day: t }]; }
    if (t < lastDay(P) || (onRoad(P) && !P.grad)) return [];
    if (t === lastDay(P)) { P.next = o; return [{ type: 'next', hold: o.hold, day: t }]; }
    const carry = t === lastDay(P) + 1 ? streak(S, lastDay(P), true) : 0;
    const was = { arc: P.arc || 1, hold: !!P.hold };
    startArc(S, o, dayKey(now), carry, now);
    return act(S, now, ev => ev.push({ type: 'arc', arc: S.program.arc, hold: o.hold, carry, was }));
  }
  const unchoose = S => { const P = S.program; if (P && P.next) { P.next = null; P.cut = 0; } };

  // ----- coming back -----
  // A pause takes calendar days out of the arc: the day, the goals and the streak wait. It lasts PAUSE_MIN to PAUSE_MAX
  // days and starts today, unless today is already kept; then it starts tomorrow. Whatever was done today waits on the
  // day. Not in Hard Mode, and at most PAUSE_ARC days in one arc.
  const pausedDays = P => (P.gaps || []).filter(g => g.why === 'pause').reduce((n, g) => n + diffDays(g.to, g.from) + 1, 0);
  const pauseLeft = S => (S.program ? Math.max(0, PAUSE_ARC - pausedDays(S.program)) : 0);
  const planned = (S, now) => { const P = S.program, k = dayKey(now); return (P && (P.gaps || []).find(g => g.why === 'pause' && g.from > k)) || null; };
  function canPause(S, now) {
    const P = S.program; if (!P || P.hard || S.sample || P.finished || paused(S, now) || planned(S, now)) return false;
    const t = today(S, now);
    return t >= 1 && t <= lastDay(P) && pauseLeft(S) >= PAUSE_MIN;
  }
  function pause(S, days, now) {
    if (!canPause(S, now)) return false;
    const P = S.program, k = dayKey(now), n = clamp(Math.round(days) || PAUSE_MAX, PAUSE_MIN, Math.min(PAUSE_MAX, pauseLeft(S)));
    const from = keptRaw(S, today(S, now)) === true ? addDays(k, 1) : k;
    P.gaps.push({ from, to: addDays(from, n - 1), why: 'pause' });
    P.gaps.sort((a, b) => (a.from < b.from ? -1 : 1));
    return true;
  }
  // The first day a pause can be ended on: PAUSE_MIN days after it began. One set today can be called off today.
  const resumeOn = (S, now) => { const g = pauseOf(S, now) || planned(S, now); return g ? (g.from >= dayKey(now) ? dayKey(now) : addDays(g.from, PAUSE_MIN)) : null; };
  function resume(S, now) {
    const P = S.program, k = dayKey(now); if (!P) return false;
    const g = pauseOf(S, now) || planned(S, now); if (!g) return false;
    if (g.from >= k) { P.gaps.splice(P.gaps.indexOf(g), 1); return true; }
    if (k < addDays(g.from, PAUSE_MIN)) return false;
    g.to = addDays(k, -1);
    return true;
  }
  // The tasks of the arc on a day, easiest first: the order a Return brings them back in.
  function easiest(S, day) {
    return S.program.tasks.map((t, i) => [t, i]).filter(x => !x[0].end && (x[0].start || 1) <= day)
      .sort((a, b) => sched(a[0], day).diff - sched(b[0], day).diff || sched(b[0], day).freq - sched(a[0], day).freq || a[1] - b[1]).map(x => x[0].id);
  }
  // AWAY days or more of the arc with nothing done: those days leave the arc (the streak does not carry over them) and
  // the arc goes on from the day after the last one played. The board comes back in steps: the three easiest tasks at
  // three fifths of that last day's goals, then more each day, the whole board within BACK days. The goals hold at that
  // last day's for a week, then climb again. A second Return within BACK_AGAIN days of the last one only takes the days
  // out. Not in Hard Mode, where days away cost what they cost.
  function welcomeBack(S, now, ev) {
    const P = S.program, t = today(S, now), last = lastActive(S), end = lastDay(P);
    if (P.hard || P.finished || paused(S, now) || last >= end || t - 1 - last < AWAY) return;
    const day = last + 1, from = dateOf(S, day), to = addDays(dayKey(now), -1);
    const again = (P.gaps || []).some(g => g.why === 'away' && g.to < from && diffDays(from, g.to) <= BACK_AGAIN);
    for (let d = day; d <= Math.min(t - 1, P.len); d++) delete S.days[d];
    P.gaps = P.gaps.filter(g => g.to < from || g.from > to);
    P.gaps.push({ from, to, why: 'away' });
    P.gaps.sort((a, b) => (a.from < b.from ? -1 : 1));
    P.settled = Math.min(P.settled, last);
    relen(S);
    P.back = null;
    for (const tk of P.tasks) delete tk.ease;
    if (!again) {
      const ids = easiest(S, day), step = Math.max(1, Math.ceil((ids.length - 3) / (BACK - 1)));
      const end1 = lastDay(P);
      P.back = { from: day, to: Math.min(end1, day + Math.ceil(Math.max(0, ids.length - 3) / step) - 1), step, ids };
      for (const tk of P.tasks) if (!tk.end) tk.ease = { from: day, to: Math.min(end1, day + 6), at: Math.max(1, last), light: Math.max(day, P.back.to) };
    }
    ev.push({ type: 'back', day, away: t - 1 - last, again, ids: P.back ? P.back.ids.slice(0, 3) : [] });
  }

  // ----- days that passed while the app was closed -----
  function settle(S, now) {
    const ev = [];
    if (!S.program) return ev;
    const L0 = level(S.xp).n;
    for (let i = 0; i < 100 && settleArc(S, now, ev); i++);
    if (S.season && S.season.id !== seasonId(now)) {
      const old = S.season, xp = seasonXp(S, old.id, old.joined);
      S.seasons.push({ id: old.id, xp, tier: tier(xp).label, oath: old.oath });
      S.season = null;
      ev.push({ type: 'seasonEnd', id: old.id, xp, tier: tier(xp).label });
    }
    earn(S, now, ev);
    if (level(S.xp).n > L0) ev.push({ type: 'level', n: level(S.xp).n, from: L0 });
    return ev;
  }
  // Closes the days of the arc that are behind. Answers true when the arc ended and the next one began, whose days are
  // then closed in turn.
  function settleArc(S, now, ev) {
    const P = S.program;
    welcomeBack(S, now, ev);
    const t = today(S, now);
    let reset = false;
    // A road's last day moves out with every day that closes without a step, so the end is read again each time.
    for (let d = P.settled + 1; d <= Math.min(t - 1, lastDay(P)); d++) {
      const r = rec(S, d);
      // A missed day on a road spends a rest day from the pack, if there is one: the streak holds and the road waits.
      if (onRoad(P) && !P.hard && (P.pack || 0) > 0 && !r.rest && keptRaw(S, d) === false && !restDay(S, d)) { r.rest = 1; P.pack--; ev.push({ type: 'rested', day: d, pack: P.pack }); }
      const k = kept(S, d), n = tasksOn(S, d).length, f = P.char && n && !r.won ? foe(S, d) : null;
      // A shadow that was not beaten is gone with its day. A boss of the road stays: a kept day spent before it was a
      // try, and it asks a little less at the next one.
      if (f && !f.quiet && !(f.boss && onRoad(P))) ev.push({ type: 'escaped', day: d, foe: f, ratio: battle(S, d).ratio });
      else if (f && f.boss && keptRaw(S, d) === true) { const b = battle(S, d); ev.push({ type: 'stands', day: d, foe: f, ratio: b.ratio, tries: b.tries + 1, mark: Math.max(MARK_MIN, Math.round((BOSS_AT - TIRE * (b.tries + 1) - edge(S, road(S, d).c)) * 100) / 100) }); }
      r.closed = 1; P.settled = d;
      relen(S);
      taskBest(S, d, true);
      if (k === false) {
        // The latest missed day can still be mended today, outside Hard Mode.
        ev.push({ type: 'missed', day: d, done: doneCount(S, d), of: n, mend: d === t - 1 && mendable(S, t) });
        if (P.hard) {
          P.fails++;
          if (!P.pass) { P.pass = d; ev.push({ type: 'pass', day: d }); }
          else { hardReset(S, now, ev, d); reset = true; break; }
        }
      } else if (k === true) P.fails = 0;
    }
    const end = lastDay(P);
    if (reset || t <= end) return false;
    // The arc is over. The next one starts the day after its last day, with the streak: the one chosen, or else a Hold
    // that begins by itself and can still be changed in its first week. `quiet` when the last week went unplayed.
    const auto = !P.next, next = P.next || { hold: true, keep: null, auto: true };
    const was = { arc: P.arc || 1, hold: !!P.hold, id: P.id, quiet: lastActive(S) < end - 6, kept: 0, clear: 0 };
    for (let d = 1; d <= end; d++) { if (kept(S, d)) was.kept++; if (S.days[d] && S.days[d].bonus) was.clear++; }
    const carry = streak(S, end, true);
    startArc(S, next, addDays(dateOf(S, end), 1), carry, now);
    ev.push({ type: 'arc', arc: S.program.arc, hold: !!next.hold, auto, carry, was });
    return true;
  }
  function leaveHard(S) { if (S.program) { S.program.hard = false; S.program.fails = 0; } }
  function restart(S, now) {
    const P = S.program; if (!P) return;
    archive(S, now, 'restart');
    newRun(S, now); P.fails = 0; P.n++;
    for (const t of P.tasks.slice()) if (t.end) P.tasks.splice(P.tasks.indexOf(t), 1);
    ramp(P.tasks, P.late);
  }

  // ----- changing the program (not in Hard Mode) -----
  const canEdit = S => !!S.program && !S.program.hard;
  function addTask(S, what, now) {
    const P = S.program; if (!canEdit(S)) return null;
    const day = clamp(today(S, now), 1, P.len);
    let t;
    if (typeof what === 'string') {
      if (!D.HABITS[what] || P.tasks.some(x => x.habit === what && !x.end)) return null;
      t = makeTask(what, S.quiz, S.quiz ? S.quiz.pace : 1, false);
      const old = P.tasks.find(x => x.id === what);
      if (old) t.id = what + '-' + day;                              // it was in the plan before and still has history under the old name
    } else {
      const kind = what.kind === 'count' ? 'count' : 'check', freq = clamp(what.freq || 7, 1, 7);
      t = { id: 'c' + now.toString(36), habit: null, title: String(what.title || 'My task').slice(0, 40), name: String(what.title || 'My task').slice(0, 40), kind, diff: clamp(what.diff || 2, 1, 3), freq, days: FREQ_DAYS[freq].slice(),
        stat: { [what.stat || 'dis']: 1 }, art: /^[a-z0-9-]{1,24}$/.test(what.art) ? what.art : 'desk', icon: what.icon || 'spark', why: '' };
      if (kind === 'count') { t.unit = String(what.unit || 'times').slice(0, 8); t.from = t.to = Math.max(1, Number(what.goal) || 1); t.round = 1; t.step = Math.max(1, Math.round(t.to / 10)); }
    }
    t.start = day;
    if (onRoad(P)) t.up = P.ch.slice(1).map(d => Math.max(d, day));  // on a road it joins on the rung the chapter stands on
    P.tasks.push(t);
    syncClear(S, day);
    return t;
  }
  // The bonus for a cleared board follows the board: a task added or taken away today can change it.
  function syncClear(S, day) {
    if (day < 1 || day > S.program.len) return;
    const r = rec(S, day), key = dateOf(S, day), all = fullBoard(S, day);
    if (all && !r.bonus) { r.bonus = CLEAR; gain(S, CLEAR, key); } else if (!all && r.bonus) { gain(S, -r.bonus, key); r.bonus = 0; }
  }
  function removeTask(S, id, now) {
    const P = S.program, t = task(S, id); if (!t || !canEdit(S)) return;
    const day = today(S, now);
    dropTask(S, t, day);
    syncClear(S, day);
  }
  // The painting a task wears and the player's own reason for it are only how it looks to them, so Hard Mode allows both.
  // A built-in habit's own painting is the default and is not stored.
  function setPic(S, id, name) {
    const t = task(S, id); if (!t || !/^[a-z0-9-]{1,24}$/.test(String(name))) return false;
    if (name === H(t).art) delete t.pic; else t.pic = name;
    return true;
  }
  function setMine(S, id, text) {
    const t = task(S, id); if (!t) return false;
    const m = String(text == null ? '' : text).replace(/\s+/g, ' ').trim().slice(0, MY_LEN);
    if (m) t.my = m; else delete t.my;
    return true;
  }
  function editTask(S, id, ch, now) {
    const t = task(S, id); if (!t || !canEdit(S)) return;
    const day = now == null ? 1 : clamp(today(S, now), 1, S.program.len);
    if ((ch.freq || ch.days || ch.diff || ch.to != null) && day > (t.start || 1)) {   // keep the plan the days before today had
      const was = t.was || (t.was = []), last = was[was.length - 1];
      if (!last || last.until < day - 1) was.push({ until: day - 1, freq: t.freq, days: t.days.slice(), diff: t.diff, from: t.from, to: t.to });
    }
    if (ch.freq) { t.freq = clamp(ch.freq, 1, 7); t.days = FREQ_DAYS[t.freq].slice(); }
    if (ch.days) { t.days = ch.days.slice().sort(); t.freq = t.days.length; }
    if (ch.diff) t.diff = clamp(ch.diff, 1, 3);
    if (ch.to != null && t.from != null) { t.to = ch.to; if (!t.habit) t.from = ch.to; }
    if (ch.title && !t.habit) t.title = t.name = String(ch.title).slice(0, 40);
  }

  // ----- the season -----
  const seasonId = now => dayKey(now).slice(0, 7);
  const monthDays = id => { const p = id.split('-').map(Number); return new Date(p[0], p[1], 0).getDate(); };
  const monthName = id => ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][Number(id.slice(5)) - 1] + ' ' + id.slice(0, 4);
  function seasonXp(S, id, joined) { let n = 0; for (const k of Object.keys(S.xpLog)) if (k.slice(0, 7) === id && (!joined || k >= joined)) n += S.xpLog[k]; return n; }
  // A league label kept from before the leagues were renamed ("Gold II") becomes the title in the same place ("Veteran II").
  const tierLabel = v => String(v || '').replace(/^(Bronze|Silver|Gold|Platinum|Diamond|Ascendant)\b/, w => D.OLD_LEAGUE[w]);
  // Each league has three divisions (III, II, I). The top league has none.
  function tier(xp) {
    const L = D.LEAGUE;
    let i = 0; while (i + 1 < L.length && xp >= L[i + 1].min) i++;
    if (i === L.length - 1) return { i, div: 0, name: L[i].name, label: L[i].name, floor: L[i].min, next: null, nextLabel: null, pct: 1, step: i * 3 };
    const size = (L[i + 1].min - L[i].min) / 3, k = Math.min(2, Math.floor((xp - L[i].min) / size)), names = ['III', 'II', 'I'];
    const floor = Math.round(L[i].min + k * size), next = Math.round(L[i].min + (k + 1) * size);
    return { i, div: 3 - k, name: L[i].name, label: L[i].name + ' ' + names[k], floor, next, nextLabel: k < 2 ? L[i].name + ' ' + names[k + 1] : L[i + 1].name + (i + 1 < L.length - 1 ? ' III' : ''), pct: (xp - floor) / (next - floor), step: i * 3 + k };
  }
  function joinSeason(S, oath, now) { S.season = { id: seasonId(now), oath: String(oath || '').trim().slice(0, 60), joined: dayKey(now) }; return act(S, now, () => {}); }
  // The table. Rivals are simulated: each has a pace, good and bad days, and the odd day off.
  function board(S, now) {
    const id = seasonId(now), key = dayKey(now), dayN = Number(key.slice(8)), h = hash(id), part = clamp((now - dayStart(key)) / DAY, 0, 1);
    const rivalDay = (i, d) => { const r = rnd(h, i, d); return r < .11 ? 0 : Math.round(D.RIVALS[i].pace * (.55 + .9 * rnd(h, i + 77, d)) / 5) * 5; };
    const joined = !!(S.season && S.season.id === id), from = joined ? Number(S.season.joined.slice(8)) : 1;   // the table counts from the day you took the oath, so a late start is still a fair race
    const rows = D.RIVALS.map((r, i) => {
      let before = 0; for (let d = from; d < dayN; d++) before += rivalDay(i, d);
      const full = rivalDay(i, dayN), now_ = Math.round(full * Math.min(1, part * 1.15) / 5) * 5;
      let st = Math.floor(rnd(h, i, 99) * 9); for (let d = dayN - 1; d >= 1 && rivalDay(i, d) > 0; d--) st++;
      return { you: false, name: r.name, flag: r.flag, oath: r.oath, xp: before + now_, today: now_, was: before, streak: st + (now_ > 0 ? 1 : 0), i };
    });
    const mine = joined ? seasonXp(S, id, S.season.joined) : 0, mineToday = joined ? S.xpLog[key] || 0 : 0;
    rows.push({ you: true, name: S.name || 'You', flag: '', oath: S.season ? S.season.oath : '', xp: mine, today: mineToday, was: mine - mineToday, streak: S.program ? streak(S, today(S, now)) : 0 });
    const rank = (list, f) => list.slice().sort((a, b) => f(b) - f(a) || (a.you ? 1 : -1)).forEach((r, n) => { r[f === byNow ? 'rank' : 'prev'] = n + 1; });
    const byNow = r => r.xp, byWas = r => r.was;
    rank(rows, byNow); rank(rows, byWas);
    rows.sort((a, b) => a.rank - b.rank);
    const me = rows.find(r => r.you);
    // What the people in your league make on an average day, for the dotted line on the chart.
    const mates = rows.filter(r => !r.you && tier(r.xp).i === tier(me.xp).i);
    const avg = mates.length ? Math.round(mates.reduce((n, r) => n + D.RIVALS[r.i].pace * .9, 0) / mates.length) : 0;
    const daily = []; for (let d = 1; d <= dayN; d++) daily.push(joined && d >= from ? S.xpLog[id + '-' + pad(d)] || 0 : 0);
    return { id, name: monthName(id), rows, me, tier: tier(me.xp), avg, daily, from, dayN, days: monthDays(id), left: dayStart(addDays(id + '-' + pad(monthDays(id)), 1)) - now, joined };
  }

  // ----- friends: a snapshot code, since there is no server to keep anyone in touch -----
  const b64 = { to: s => btoa(String.fromCharCode.apply(null, new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''),
    from: s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))) };
  function myCode(S, now) {
    const t = clamp(today(S, now), 0, S.program ? S.program.len : LEN), recent = [];
    for (let d = t; d >= 1 && recent.length < 5; d--) for (const x of tasksOn(S, d)) { const e = entry(S, d, x.id); if (e && e.done && recent.length < 5) recent.push([title(x, d), d, e.xp]); }
    const sx = S.season ? seasonXp(S, S.season.id, S.season.joined) : 0;
    return 'BBD-' + b64.to(JSON.stringify({ n: (S.name || 'Player').slice(0, 20), d: t, s: S.program ? streak(S, t) : 0, l: level(S.xp).n, x: sx, t: tier(sx).label, o: S.season ? S.season.oath : '', k: doneCount(S, t), r: recent, a: dayKey(now), u: S.seed }));
  }
  function readCode(code) {
    try {
      const m = /(?:BBD|A66)-([A-Za-z0-9_-]+)/.exec(String(code)); if (!m) return null;   // A66 is what codes began with before 3 Dec 2026
      const o = JSON.parse(b64.from(m[1]));
      if (!o || typeof o.n !== 'string' || typeof o.d !== 'number') return null;
      return { name: o.n.slice(0, 20), day: o.d | 0, streak: o.s | 0, level: o.l | 0, xp: o.x | 0, tier: tierLabel(String(o.t || 'Rookie III').slice(0, 20)), oath: String(o.o || '').slice(0, 60), todayDone: o.k | 0,
        recent: Array.isArray(o.r) ? o.r.slice(0, 5).map(r => [String(r[0]).slice(0, 48), r[1] | 0, r[2] | 0]) : [], at: String(o.a || ''), uid: o.u | 0 };
    } catch (e) { return null; }
  }
  function addFriend(S, code, now) {
    const f = readCode(code);
    if (!f) return { ok: false, why: 'That does not look like a friend code from this app.' };
    if (f.uid === S.seed) return { ok: false, why: 'That is your own code.' };
    const i = S.friends.findIndex(x => x.uid === f.uid);
    f.added = i >= 0 ? S.friends[i].added : dayKey(now);
    if (i >= 0) S.friends[i] = f; else S.friends.push(f);
    return { ok: true, friend: f, fresh: i < 0 };
  }

  // ----- the card of the day -----
  function card(S, now, draw) {
    const key = dayKey(now);
    if (!S.cards[key] && draw) {
      const h = hash(key), r = rnd(S.seed, h, 1);
      let acc = 0, ri = 0; for (let i = 0; i < D.RARITY.length; i++) { acc += D.RARITY[i].odds; if (r < acc) { ri = i; break; } ri = i; }
      const q = Math.floor(rnd(S.seed, h, 2) * D.QUOTES.length);
      S.cards[key] = { q, r: ri };
      S.deck[q] = Math.max(S.deck[q] || 0, ri + 1);
    }
    const c = S.cards[key];
    return c ? { drawn: true, quote: D.QUOTES[c.q], rarity: D.RARITY[c.r], r: c.r } : { drawn: false };
  }
  const drawCard = (S, now) => act(S, now, () => { card(S, now, true); });

  // ----- the tools: each one feeds the matching task of the day -----
  // A tool's skill grows with use and gives nothing but its level: [how much use the first level takes, how much more each
  // next level takes], in minutes, sets, reps, books or meals. A book is one level each, so the eight books are eight levels.
  const SKILL = { focus: [25, 1], calm: [10, 1], lift: [12, 1], counter: [60, 1], books: [1, 0], lock: [30, 1], fuel: [6, 1] };
  const sum = (l, f) => l.reduce((n, x) => n + f(x), 0);
  function skillSeed(T) {
    const m = { focus: sum(T.focus, x => x.min), calm: sum(T.calm, x => x.min), lock: sum(T.lock, x => x.min), lift: sum(T.lifts, x => x.sets),
      books: Object.keys(T.books).length, fuel: Object.values(T.fuel).reduce((n, l) => n + l.length, 0) };
    for (const k in m) if (!m[k]) delete m[k];
    return m;
  }
  // Level n of a skill, how far into it, and what it takes: { n, into, need, p }.
  function skill(S, id) {
    const k = SKILL[id]; let pts = (S.tools.mx || {})[id] || 0, n = 1, need = k[0];
    while (pts >= need && n < 99) { pts -= need; n++; need = k[0] * (1 + k[1] * (n - 1)); }
    return { n, into: pts, need, p: pts / need };
  }
  function grow(S, id, by, ev) {
    if (!SKILL[id] || !(by > 0)) return;
    const was = skill(S, id).n, mx = S.tools.mx || (S.tools.mx = {});
    mx[id] = snap((mx[id] || 0) + by, .001);
    const n = skill(S, id).n; if (n > was) ev.push({ type: 'skill', id, n });
  }
  function capped(S, now, what, max) { const k = dayKey(now), c = S.tools.cap[k] || (S.tools.cap = { [k]: {} })[k]; if ((c[what] || 0) >= max) return true; c[what] = (c[what] || 0) + 1; return false; }
  function feed(S, tool, by, now, ev, day) {
    const t = tasksOn(S, day).find(x => H(x).tool === tool && !(entry(S, day, x.id) || {}).done);
    if (!t) return;
    const e = touch(S, day, t.id); e.v = snap(e.v + by, .001); e.skip = 0;
    if (e.v >= target(t, day)) finish(S, day, t, now, ev); else ev.push({ type: 'fed', id: t.id, by });
  }
  function toolXp(S, now, ev, what, max, xp) { if (!capped(S, now, what, max)) { gain(S, xp, dayKey(now)); ev.push({ type: 'bonus', what, xp }); } }
  const logFocus = (S, min, now) => act(S, now, (ev, day) => { S.tools.focus.push({ at: now, min }); grow(S, 'focus', min, ev); toolXp(S, now, ev, 'focus', 4, 5); feed(S, 'focus', min, now, ev, day); });
  const logCalm = (S, id, min, now) => act(S, now, (ev, day) => { S.tools.calm.push({ at: now, id, min }); grow(S, 'calm', min, ev); toolXp(S, now, ev, 'calm', 2, 5); feed(S, 'calm', min, now, ev, day); });
  const logLock = (S, min, now) => act(S, now, (ev, day) => { S.tools.lock.push({ at: now, min }); grow(S, 'lock', min, ev); toolXp(S, now, ev, 'lock', 2, 5); feed(S, 'lock', min, now, ev, day); });
  // session: { name, min, moves: [{ name, sets: [{ reps, kg }] }] }
  function logLift(S, session, now) {
    return act(S, now, (ev, day) => {
      let sets = 0, vol = 0; const reps = { pushups: 0, situps: 0, squats: 0 };
      for (const m of session.moves) for (const s of m.sets) {
        sets++; vol += (s.kg || 0) * (s.reps || 0);
        const n = m.name.toLowerCase();
        if (n.indexOf('push-up') === 0) reps.pushups += s.reps; else if (n.indexOf('sit-up') === 0) reps.situps += s.reps; else if (n === 'squat' && !s.kg) reps.squats += s.reps;
      }
      S.tools.lifts.push({ at: now, name: session.name, min: session.min, sets, vol: Math.round(vol), moves: session.moves.filter(m => m.sets.length).map(m => [m.name, m.sets.length]) });
      if (S.tools.lifts.length > 60) S.tools.lifts.shift();
      grow(S, 'lift', sets, ev);
      toolXp(S, now, ev, 'lift', 1, 10);
      feed(S, 'lift', session.min, now, ev, day);
      for (const h of Object.keys(reps)) if (reps[h]) { const t = tasksOn(S, day).find(x => x.habit === h); if (t && !(entry(S, day, t.id) || {}).done) { const e = touch(S, day, t.id); e.v += reps[h]; if (e.v >= target(t, day)) finish(S, day, t, now, ev); } }
    });
  }
  const finishBook = (S, id, now) => act(S, now, ev => { if (!S.tools.books[id]) { S.tools.books[id] = dayKey(now); grow(S, 'books', 1, ev); gain(S, 10, dayKey(now)); ev.push({ type: 'bonus', what: 'book', xp: 10 }); } });
  // One food, or several written as one meal: each is { n, k, p, c, f } (name, kcal, protein, carbs and fat in g).
  const cut40 = t => Array.from(String(t)).slice(0, 40).join('');
  const foodOf = item => ({ n: cut40(item.n), k: Math.max(0, Math.round(item.k) || 0), p: Math.max(0, Math.round(item.p) || 0), c: Math.max(0, Math.round(item.c) || 0), f: Math.max(0, Math.round(item.f) || 0) });
  function logFood(S, item, now) {
    const items = (Array.isArray(item) ? item : [item]).filter(x => x && String(x.n).trim());
    return act(S, now, (ev, day) => {
      if (!items.length) return;
      const k = dayKey(now), list = S.tools.fuel[k] || (S.tools.fuel[k] = []);
      for (const x of items) list.push(foodOf(x));
      grow(S, 'fuel', items.length, ev);
      const t = tasksOn(S, day).find(x => x.habit === 'protein'), sum = list.reduce((n, f) => n + f.p, 0);
      if (t) { const e = touch(S, day, t.id); e.v = sum; e.skip = 0; if (sum >= target(t, day)) finish(S, day, t, now, ev); }
    });
  }
  function dropFood(S, i, now) {
    return act(S, now, (ev, day) => {
      const list = S.tools.fuel[dayKey(now)]; if (!list || !list[i]) return;
      list.splice(i, 1);
      const t = tasksOn(S, day).find(x => x.habit === 'protein'), sum = list.reduce((n, f) => n + f.p, 0);
      if (t) { const e = touch(S, day, t.id); e.v = sum; if (sum < target(t, day)) unfinish(S, day, t); }
    });
  }
  const fuel = (S, now) => { const list = S.tools.fuel[dayKey(now)] || [], sum = k => list.reduce((n, f) => n + (f[k] || 0), 0); return { list, kcal: sum('k'), protein: sum('p'), carbs: sum('c'), fat: sum('f') }; };

  // ----- reading a meal the player writes -----
  // "2 eggs, 150 g chicken and a banana" or "iki yumurta, yarım ekmek" becomes items with their calories and macros, from
  // the food table in data.js (D.FOODDB). Pure and offline: nothing is sent anywhere. Each part of the text between commas,
  // "and", "with", "+" or a new line is read for an amount (a number, a word for one, a fraction), a unit (g, cup, slice,
  // bowl...) and a food (its longest name that fits). A part with no food it knows comes back as unknown, with its words.
  const fold = t => String(t).toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/ß/g, 'ss');
  const FOODTAB = (() => {
    const foods = [], names = new Map();
    for (const line of String(D.FOODDB || '').split('\n')) {
      if (!line.trim()) continue;
      const [nm, nums, por] = line.split(';').map(x => x.trim()), [kcal, p, c, f] = nums.split(/\s+/).map(Number);
      const bits = por.split(',').map(x => x.trim()), units = {};
      let pc = Number(bits[0]), sv = 0;
      for (const b of bits.slice(1)) { const m = /^([a-z]+)=([\d.]+)$/.exec(b); if (m) units[m[1]] = Number(m[2]); else if (b) sv = Number(b); }
      const all = nm.split('|').map(x => x.trim()).filter(Boolean), food = { name: all[0], kcal, p, c, f, pc, sv: sv || pc, units };
      foods.push(food);
      for (const a of all) { const key = fold(a).split(/\s+/).join(' '); if (!names.has(key)) names.set(key, food); }
    }
    return { foods, names, longest: Math.max(1, ...[...names.keys()].map(k => k.split(' ').length)) };
  })();
  // Units, in grams or as the food's own piece or serving ('pc', 'sv'). Words are folded (no accents, dotless i is i).
  const UNITS = [
    [['g', 'gr', 'gram', 'grams', 'gramme', 'grammes', 'grm'], 1], [['kg', 'kilo', 'kilos', 'kilogram', 'kilograms'], 1000],
    [['mg'], .001], [['oz', 'ounce', 'ounces'], 28.35], [['lb', 'lbs', 'pound', 'pounds'], 453.6],
    [['ml', 'mls', 'milliliter', 'millilitre', 'milliliters', 'millilitres'], 1], [['cl'], 10], [['dl'], 100], [['l', 'lt', 'liter', 'litre', 'liters', 'litres', 'litre'], 1000],
    [['cup', 'cups', 'su bardagi', 'su bardak'], 'cup', 240], [['glass', 'glasses', 'bardak', 'bardagi'], 'glass', 240], [['mug', 'mugs', 'kupa', 'fincan'], 'mug', 250],
    [['tbsp', 'tablespoon', 'tablespoons', 'yemek kasigi', 'yk', 'kasik', 'kasigi'], 'tbsp', 15], [['tsp', 'teaspoon', 'teaspoons', 'tatli kasigi', 'cay kasigi', 'tk'], 'tsp', 5],
    [['scoop', 'scoops', 'olcek'], 'scoop', 30], [['handful', 'handfuls', 'avuc', 'avucu'], 'handful', 30],
    [['slice', 'slices', 'dilim', 'dilimi'], 'slice', 30], [['can', 'cans', 'tin', 'tins', 'kutu', 'konserve'], 'can', 330], [['bar', 'bars'], 'bar', 0],
    [['bowl', 'bowls', 'kase', 'kasesi'], 'sv', 0], [['plate', 'plates', 'tabak', 'tabagi', 'portion', 'portions', 'porsiyon', 'serving', 'servings'], 'sv', 0],
    [['piece', 'pieces', 'pc', 'pcs', 'adet', 'tane', 'whole', 'medium', 'large', 'small', 'big'], 'pc', 0],
  ];
  const UNIT = new Map(); for (const [ws, u, g] of UNITS) for (const w of ws) UNIT.set(w, typeof u === 'number' ? { g: u } : { u, g });
  const WORDS = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, couple: 2, few: 3, some: 0, half: .5, quarter: .25, dozen: 12,
    bir: 1, iki: 2, uc: 3, dort: 4, bes: 5, alti: 6, yedi: 7, sekiz: 8, dokuz: 9, yarim: .5, ceyrek: .25, birkac: 3 };
  const FRAC = { '½': .5, '¼': .25, '¾': .75, '⅓': 1 / 3, '⅔': 2 / 3 };
  const plain = w => [w, w.replace(/ies$/, 'y'), w.replace(/es$/, ''), w.replace(/s$/, ''), w.replace(/(lar|ler)$/, '')];
  function readPart(text) {
    const raw = text.trim(); if (!raw) return [];
    // Numbers stuck to a unit or a times sign are split off: 150g, 2x, x2, 1.5kg, 2,5.
    const words = fold(raw).replace(/(\d),(\d{3})(?!\d)/g, '$1$2').replace(/(\d),(\d)/g, '$1.$2').replace(/([½¼¾⅓⅔])/g, ' $1 ').replace(/(\d)([a-z])/g, '$1 $2').replace(/([a-z])(\d)/g, '$1 $2')
      .replace(/[^a-z0-9.\/½¼¾⅓⅔\s-]/g, ' ').split(/[\s-]+/).filter(Boolean);
    const out = []; let qty = null, unit = null, gram = null, found = false;
    const numAt = i => { const w = words[i]; if (w == null) return null; if (/^\d+(\.\d+)?$/.test(w)) return Number(w); if (/^\d+\/\d+$/.test(w)) { const [a, b] = w.split('/').map(Number); return b ? a / b : null; } if (w in FRAC) return FRAC[w]; if (w in WORDS && WORDS[w]) return WORDS[w]; return null; };
    const unitAt = i => { for (let n = 2; n >= 1; n--) { const u = UNIT.get(words.slice(i, i + n).join(' ')); if (u && i + n <= words.length) return [u, n]; } return null; };
    const foodAt = i => {
      for (let n = Math.min(FOODTAB.longest, words.length - i); n >= 1; n--) {
        const ws = words.slice(i, i + n), last = ws[n - 1];
        for (const end of plain(last)) { const f = FOODTAB.names.get(ws.slice(0, -1).concat(end).join(' ')); if (f) return [f, n]; }
        // A Turkish ending on the last word (yumurtalar, tavuklu, ekmekten): a name of four letters or more that it starts with.
        // But -li, -lu (with, made from) before another word names an ingredient of that dish: "tavuklu pilav" is the pilav.
        if (last.length > 4) for (let cut = 1; cut <= 4 && last.length - cut >= 4; cut++) { if (/^l[iu]/.test(last.slice(-cut)) && i + n < words.length) continue; const f = FOODTAB.names.get(ws.slice(0, -1).concat(last.slice(0, -cut)).join(' ')); if (f) return [f, n]; }
      }
      return null;
    };
    const take = (food, label) => {
      let g;
      if (gram != null) g = gram * (qty == null ? 1 : qty);
      else if (unit) { const each = unit.u === 'pc' ? food.pc : unit.u === 'sv' ? food.sv : food.units[unit.u] || unit.g || food.sv; g = each * (qty == null ? 1 : qty); }
      else g = qty == null ? food.sv : food.pc * qty;
      g = Math.max(0, Math.min(g, 5000));
      const r = v => Math.round(v * g / 100);           // whole grams, as they are kept, so the sum shown is the sum logged
      out.push({ label, food: food.name, g: Math.round(g), k: Math.round(food.kcal * g / 100), p: r(food.p), c: r(food.c), f: r(food.f) });
      qty = unit = gram = null; found = true;
    };
    let from = 0;
    for (let i = 0; i < words.length;) {
      const w = words[i], n = numAt(i);
      // Two amounts in a row: "1 1/2" adds, "half a" multiplies, "bir buçuk" is one and a half.
      if (n != null) { qty = qty == null ? n : qty >= 1 && n < 1 ? qty + n : qty < 1 && n >= 1 ? qty * n : n; i++; continue; }
      if (w === 'bucuk' && qty != null) { qty += .5; i++; continue; }
      const u = unitAt(i);
      if (u) { if (u[0].u) unit = u[0]; else gram = u[0].g; i += u[1]; continue; }
      // "3 yumurtalı omlet": the amount belongs to the ingredient, so the dish that follows is one serving of itself.
      if (i + 1 < words.length && /l[iu]$/.test(w) && w.length > 5 && FOODTAB.names.has(w.slice(0, -2))) { qty = unit = gram = null; i++; continue; }
      const f = foodAt(i);
      if (f) {
        i += f[1];
        // An amount may come after the food too: "rice 200 g", "eggs x3".
        if (qty == null && gram == null && !unit) { if (words[i] === 'x') i++; const n2 = numAt(i); if (n2 != null) { qty = n2; i++; const u2 = unitAt(i); if (u2) { if (u2[0].u) unit = u2[0]; else gram = u2[0].g; i += u2[1]; } } }
        take(f[0], words.slice(from, i).join(' ')); from = i; continue;
      }
      i++;
    }
    if (!found) return [{ label: cut40(raw).replace(/_/g, ' '), unknown: true, src: raw.replace(/_/g, ' ') }];
    // The words the player wrote name the item: one food in a part keeps the whole part.
    if (out.length === 1) out[0].label = cut40(raw).replace(/_/g, ' ');
    for (const x of out) x.src = raw.replace(/_/g, ' ');
    return out;
  }
  const JOINED = [...FOODTAB.names.keys()].filter(k => / (and|ve) /.test(k)).map(k => new RegExp(k.replace(/ /g, '\\s+'), 'gi'));
  function readMeal(text) {
    // A comma between digits is a decimal (1,5 dilim). A food whose name holds "and" or "ve" is kept whole (mac and cheese).
    let t = String(text || '').slice(0, 600);
    for (const re of JOINED) t = t.replace(re, m => m.replace(/\s+/g, '_'));
    const parts = t.split(/\n|(?<!\d),|,(?!\d)|[;+&]|\s(?:and|with|plus|ve|ile|bir de)\s/i);
    const items = []; for (const p of parts) items.push(...readPart(p));
    const known = items.filter(x => !x.unknown), sum = k => Math.round(known.reduce((n, x) => n + x[k], 0));
    return { items, kcal: sum('k'), protein: sum('p'), carbs: sum('c'), fat: sum('f') };
  }

  // ----- insight -----
  function series(S, day) {
    const you = [], plan = []; let a = 0, b = 0;
    for (let d = 1; d <= Math.min(day, S.program ? S.program.len : 0); d++) { a += doneCount(S, d); b += tasksOn(S, d).length; you.push(a); plan.push(b); }
    return { you, plan, today: S.program ? doneCount(S, day) : 0 };
  }
  // Then and now for the amount habits: what the questions said, against what was logged in the last seven days.
  function shifts(S, day) {
    const out = [], P = S.program; if (!P || !S.quiz) return out;
    for (const t of P.tasks) {
      if (t.end || !t.habit) continue;
      const h = H(t); if (!h.ask || S.quiz[h.ask] == null) continue;
      const q = D.QUIZ.find(x => x.id === h.ask); let n = 0, sum = 0, hit = 0;
      for (let d = day; d >= Math.max(1, day - 13) && n < 7; d--) { if (!tasksOn(S, d).includes(t)) continue; if (d === day && !(entry(S, d, t.id) || {}).done) continue; n++; const e = entry(S, d, t.id); if (e) { sum += e.v; if (e.done) hit++; } }
      if (n < 3) continue;
      out.push({ id: t.id, name: h.name, icon: h.icon, before: q.a[S.quiz[h.ask]], now: h.kind === 'count' ? num(Math.round(sum / n * 10) / 10) + ' ' + h.unit + ' a day' : hit + ' of the last ' + n + ' days', goal: title(t, day), good: hit / n >= .5 });
    }
    return out.sort((a, b) => Number(b.good) - Number(a.good)).slice(0, 4);
  }
  function week(S, id, day) {      // what was logged for one task on each of the last seven days
    const t = task(S, id), out = [];
    for (let d = day - 6; d <= day; d++) { const on = d >= 1 && t && tasksOn(S, d).includes(t), e = on ? entry(S, d, id) : null; out.push({ day: d, on, v: e ? (H(t).kind === 'count' ? e.v : e.done ? 1 : 0) : 0, goal: on ? (H(t).kind === 'count' ? target(t, d) : 1) : 0, done: !!(e && e.done) }); }
    return out;
  }
  function rates(S, day) {         // share of tasks done per weekday, and the best and weakest habit
    const wd = [0, 1, 2, 3, 4, 5, 6].map(() => [0, 0]), per = {}, hours = [0, 0, 0, 0];
    for (let d = 1; d < day; d++) for (const t of tasksOn(S, d)) {
      const e = entry(S, d, t.id), ok = !!(e && e.done), w = weekdayOf(S, d);
      wd[w][1]++; if (ok) wd[w][0]++;
      const p = per[t.id] || (per[t.id] = [0, 0, t]); p[1]++; if (ok) { p[0]++; const hr = new Date(e.done).getHours(); hours[hr < 4 ? 3 : hr < 12 ? 0 : hr < 17 ? 1 : hr < 22 ? 2 : 3]++; }
    }
    const list = Object.keys(per).map(k => ({ t: per[k][2], rate: per[k][0] / per[k][1], n: per[k][1] })).filter(x => x.n >= 2).sort((a, b) => b.rate - a.rate);
    return { weekdays: wd.map(x => (x[1] ? x[0] / x[1] : null)), best: list[0] || null, worst: list.length > 1 ? list[list.length - 1] : null, hours, total: wd.reduce((n, x) => n + x[1], 0), done: wd.reduce((n, x) => n + x[0], 0) };
  }
  function suggestions(S, day) {
    const P = S.program; if (!P || P.hard) return [];
    const has = h => P.tasks.some(t => t.habit === h && !t.end), out = [];
    for (const s of D.SUGGEST) if (!S.dismissed[s.id] && (!s.need.length || s.need.some(has)) && !s.lack.some(has)) out.push({ kind: 'add', id: s.id, habit: s.habit, title: s.title, why: s.why });
    for (const t of P.tasks) {                                    // a task that has been easy for a week can go up a step
      if (P.hold || t.end || t.from == null || !t.habit || H(t).kind !== 'count' || S.dismissed['up-' + t.id + '-' + Math.floor(day / 7)]) continue;
      const w = week(S, t.id, day - 1).filter(x => x.on), to = raiseTo(t);
      // Only near the top of the climb (this week's ask is at least 80% of the goal), at most twice a run, and never past the ceiling.
      if (to && (t.ups || 0) < 2 && target(t, day) >= .8 * t.to && w.length >= 3 && w.every(x => x.done) && day > 7 && day < P.len - 7) {
        const f = TITLES[t.habit];
        out.push({ kind: 'raise', id: 'up-' + t.id + '-' + Math.floor(day / 7), task: t.id, title: f ? f(to) : 'Raise the goal', why: 'You have not missed it in a week. The goal of the last week moves from ' + num(t.to) + ' to ' + num(to) + ' ' + H(t).unit + '.', to });
      }
    }
    return out.slice(0, 5);
  }
  // A raise adds a tenth to the goal, up to a ceiling: the highest goal the questions can give, at the most intense pace.
  function raiseTo(t) {
    const h = H(t), round = h.round || 1, cap = ceiling(t);
    if (t.to >= cap) return 0;
    return Math.min(cap, Math.max(t.to + round, snap(t.to * 1.1, round)));
  }
  function takeSuggestion(S, s, now) {
    S.dismissed[s.id] = 1;
    if (s.kind === 'add') return addTask(S, s.habit, now);
    if (s.kind === 'raise') { const t = task(S, s.task); if (!t) return null; editTask(S, s.task, { to: s.to }, now); t.ups = (t.ups || 0) + 1; return t; }
    return null;
  }

  // ----- a sample journey, so every screen has something to show before the first real day -----
  function sample(now, seed) {
    const S = fresh(seed == null ? 6614 : seed), days = 13, first = addDays(dayKey(now), -days), start = dayStart(first), oath = 'Run 5 km without stopping';
    S.name = 'Kai'; S.sample = true;
    const quiz = { goal: 3, wake: 1, water: 0, move: 1, sleep: 1, phone: 1, read: 0, focus: 1, grit: 1, self: 1, pace: 1 };
    begin(S, quiz, ['wake', 'water', 'run', 'pushups', 'meditate', 'read', 'screen', 'journal'], { char: true }, start + 5 * 36e5);
    S.season = { id: seasonId(start), oath, joined: first };
    const notes = ['Harder than I thought to get out of bed. Did it anyway.', 'Legs are sore. Water is easy, reading is not.', 'First run without stopping to walk.', 'Skipped the phone thing. Annoyed at myself.', 'Woke up before the alarm. Strange feeling.', 'Read on the train instead of scrolling.', 'Bad day at work. Did the two easy ones and went to bed.', 'One week. I did not expect to be here.', 'Push-ups felt lighter today.', 'Meditation is the one I keep wanting to skip.', 'Ran in the rain. Worth it.', 'Finished the book I started in March.', 'Tired but clear headed.'];
    for (let d = 1; d <= days; d++) {
      const base = dayStart(addDays(first, d - 1));
      settle(S, base + 36e5);
      const lazy = d === 7 || d === 4;
      // The sample picks its places as a player would: one of the two, whichever it likes the look of.
      const w = way(S, d); if (w && !w.chosen) goTo(S, w.nodes[rnd(S.seed, d, 60) < .8 ? 0 : 1].lane, base + 2 * 36e5);
      tasksOn(S, d).forEach((t, i) => {
        const r = rnd(S.seed, d, i), at = base + (3 + Math.floor(rnd(S.seed, d, i + 20) * 15)) * 36e5;
        if (r < (lazy ? .45 : .9)) complete(S, t.id, at); else if (r > .97) skip(S, t.id, at);
        else if (H(t).kind === 'count') setAmount(S, t.id, snap(target(t, d) * .5, H(t).round), at);
      });
      setMood(S, lazy ? 2 : 3 + Math.floor(rnd(S.seed, d, 50) * 3), base + 17 * 36e5);
      if (d !== 9 && d !== 11) setNote(S, notes[d - 1], base + 18 * 36e5);
      if (d % 2) drawCard(S, base + 5 * 36e5);
      if (d % 3 === 0) logFocus(S, 25, base + 11 * 36e5);
      if (d % 4 === 0) logCalm(S, 'box', 4, base + 3 * 36e5);
    }
    logLift(S, { name: 'Push Day', min: 42, moves: [{ name: 'Bench press', sets: [{ reps: 8, kg: 60 }, { reps: 8, kg: 60 }, { reps: 7, kg: 60 }, { reps: 6, kg: 60 }] }, { name: 'Overhead press', sets: [{ reps: 6, kg: 35 }, { reps: 6, kg: 35 }, { reps: 5, kg: 35 }] }, { name: 'Dip', sets: [{ reps: 8, kg: 0 }, { reps: 8, kg: 0 }, { reps: 6, kg: 0 }] }] }, dayStart(addDays(first, 11)) + 14 * 36e5);
    S.friends.push({ name: 'Deniz', day: 21, streak: 12, level: 14, xp: 1980, tier: 'Veteran II', oath: 'Run a 10K in November', todayDone: 5, recent: [['Lights out by 23:00', 21, 20], ['Drink 2.5 L of water', 21, 10], ['Run 4 km', 20, 30], ['Read 20 pages', 20, 10]], at: dayKey(now), uid: 424242, added: addDays(first, 3), sample: true });
    settle(S, now);
    if (!S.season) S.season = { id: seasonId(now), oath, joined: seasonId(now) + '-01' };   // the month turned over during the sample: stay in the league
    const t = tasksOn(S, days + 1)[0];
    if (t) complete(S, t.id, Math.min(now, dayStart(dayKey(now)) + 36e5));         // one already done today, so the Done tab is not empty
    return S;
  }

  return { LEN, WEEKS, CHAPTERS, PLACES, TIRE, MARK_MIN, BOSS_AT, KILL_AT, DAY, XP, CLEAR, DIFF, FREQ_DAYS, MILESTONES, markXp, nextMark, CLIMB, AWAY, BACK, MEND, PAUSE_MIN, PAUSE_MAX, PAUSE_ARC, D, dayKey, addDays, diffDays, dayStart, noon, rnd, hash, clock, span, num, fresh, load, backup, baseRating, suggest, makeTask, buildProgram, begin, task, today, dateOf, weekdayOf, tasksOn, target, title, topTitle, rung, onRoad, road, made, siege, why,
    progressText, freqText, H, entry, status, doneCount, allDone, kept, streak, taskStreak, taskFacts, taskMark, tkey, level, need, complete, setAmount, addAmount, undo, skip, unskip, setMood, setNote, ratings, overall, klass, counts, achievements,
    bosses, place, foe, battle, chart, nodesAt, route, spot, hidden, edge, way, goTo, LANES, ROWS, MIST_IS, stay, dareOf, decline, KINDS, QUIET, PACK, CACHE_AT, PAGE_LINES, LONG_XP, CROSS_XP, PAGE_XP, EDGE, TERMS, power, equip, gearBonus, settle, lastActive, leaveHard, restart, canEdit, lastDay, keptRaw, restDay, holding, blockStart, repaired, mendable, mendNeed, mendUsed, fullBoard, paused, pauseOf, planned, pausedDays, pauseLeft, canPause, pause, resume, resumeOn,
    ceiling, climbTo, climbs, keepsake, seeKeep, choice, choose, unchoose, easiest, played, inBack, addTask, removeTask, editTask, setPic, setMine, MY_LEN, seasonId, monthName, seasonXp, tier, joinSeason, board, myCode, readCode, addFriend, card, drawCard,
    logFocus, logCalm, logLock, logLift, finishBook, logReps, skill, SKILL, logFood, dropFood, fuel, readMeal, FOODTAB, series, shifts, week, rates, suggestions, takeSuggestion, sample, FACES };
})();
if (typeof module !== 'undefined') module.exports = E66;
