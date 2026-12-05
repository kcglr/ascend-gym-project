// Rule tests for Ascend 66. Run: node ascend66/tests/engine.test.js
const assert = require('node:assert/strict');
const E = require('../src/engine.js');
const D = E.D, LEN = E.LEN;                                             // a road is seventy steps, a Hold arc ten weeks

let passed = 0;
const failures = [];
function test(name, fn) { try { fn(); passed++; } catch (err) { failures.push({ name, err }); } }

const START = '2026-03-05';                                            // a Thursday
const QUIZ = { goal: 3, wake: 1, water: 0, move: 1, sleep: 1, phone: 1, read: 0, focus: 1, grit: 1, self: 1, pace: 1 };
const HABITS = ['wake', 'water', 'run', 'pushups', 'meditate', 'read', 'screen', 'journal'];
const at = (key, hour) => E.dayStart(key) + ((hour == null ? 9 : hour) - 4) * 36e5;     // a moment of that app day, by the clock on the wall
function start(opt, habits, quiz) { const S = E.fresh(7); S.name = 'Tester'; E.begin(S, quiz || QUIZ, habits || HABITS, opt || {}, at(START)); return S; }
const on = (S, day, hour) => at(E.dateOf(S, day), hour);
const todo = (S, day) => E.tasksOn(S, day).filter(t => E.status(S, day, t).st === 'todo');
// Plays a day: settles what came before it, then finishes the first `n` tasks (all of them by default).
function play(S, day, n) {
  let ev = E.settle(S, on(S, day, 5));
  const list = E.tasksOn(S, day);
  list.slice(0, n == null ? list.length : n).forEach((t, i) => { ev = ev.concat(E.complete(S, t.id, on(S, day, 8 + i * .5))); });
  return ev;
}
const types = ev => ev.map(e => e.type);
// An arc as the app made them before the road: by the calendar, a rung a week and a boss on every seventh day.
function calendar(S, len) { delete S.program.ch; for (const t of S.program.tasks) delete t.up; if (len) S.program.len = len; return S; }
const sumLog = S => Object.keys(S.xpLog).reduce((n, k) => n + S.xpLog[k], 0);

// ---------- days ----------
test('a day starts at four in the morning', () => {
  assert.equal(E.dayKey(new Date(2026, 2, 5, 3, 59).getTime()), '2026-03-04');
  assert.equal(E.dayKey(new Date(2026, 2, 5, 4, 0).getTime()), '2026-03-05');
  const S = start();
  assert.equal(E.today(S, at(START, 4)), 1);
  assert.equal(E.today(S, at(START, 27.9)), 1);                          // 3:54 the next morning is still Day 1
  assert.equal(E.today(S, at(START, 28)), 2);
  assert.equal(E.dateOf(S, LEN), E.addDays(START, LEN - 1));
});
test('dates survive a month end and a clock change', () => {
  assert.equal(E.addDays('2026-01-31', 1), '2026-02-01');
  assert.equal(E.addDays('2026-03-28', 2), '2026-03-30');               // across the European clock change
  assert.equal(E.diffDays('2026-11-02', '2026-10-24'), 9);              // across the American one
});

// ---------- the program ----------
test('the questions give a rating between 22 and 58 for every stat', () => {
  for (const v of [0, 1, 2, 3]) {
    const q = {}; for (const x of D.QUIZ) q[x.id] = Math.min(v, x.a.length - 1);
    const r = E.baseRating(q);
    for (const s of D.STATS) assert.ok(r[s.id] >= 22 && r[s.id] <= 58, s.id + ' ' + r[s.id]);
  }
  const low = E.baseRating({ wake: 0, water: 0, move: 0, sleep: 0, phone: 0, read: 0, focus: 0, grit: 0, self: 0 }), high = E.baseRating({ wake: 3, water: 3, move: 3, sleep: 3, phone: 3, read: 3, focus: 3, grit: 3, self: 3 });
  assert.ok(E.overall(high) > E.overall(low) + 20);
});
test('the suggested program has as many habits as the chosen pace asks for, with no repeats', () => {
  for (const pace of [0, 1, 2]) for (const goal of [0, 1, 2, 3, 4]) {
    const pick = E.suggest(Object.assign({}, QUIZ, { pace, goal }));
    assert.equal(pick.length, D.PACE[pace].habits);
    assert.equal(new Set(pick).size, pick.length);
    for (const h of pick) assert.ok(D.HABITS[h], h);
  }
});
test('Day 1 is light: three tasks at most, the easiest ones, and the rest open one a day', () => {
  const S = start(), P = S.program;
  assert.equal(P.tasks.length, HABITS.length);
  assert.ok(E.tasksOn(S, 1).length <= 3 && E.tasksOn(S, 1).length >= 1);
  assert.equal(P.tasks.filter(t => t.start === 1).length, 3);
  assert.ok(P.tasks.every(t => t.start >= 1 && t.start <= 5));
  const first = Math.max.apply(null, P.tasks.filter(t => t.start === 1).map(t => t.diff)), later = Math.min.apply(null, P.tasks.filter(t => t.start > 1).map(t => t.diff));
  assert.ok(first <= later, 'the easy ones open first');
  assert.equal(E.tasksOn(S, 0).length, 0);
  assert.equal(E.tasksOn(S, LEN + 1).length, 0);
});
test('a goal steps up when a boss falls, never by the calendar, and reaches its end after the ninth', () => {
  const S = start();
  for (const t of S.program.tasks) {
    if (t.from == null) { assert.equal(E.target(t, 10), null); continue; }
    assert.equal(E.target(t, 1), t.from);
    assert.equal(E.target(t, 64), t.from, 'no boss has fallen: the goal stands where it began');
    assert.ok(E.title(t, 1).length > 3);
  }
  for (let d = 1; d <= 63; d++) play(S, d);                             // nine chapters, each boss beaten on its first day
  assert.deepEqual(S.program.ch, [1, 8, 15, 22, 29, 36, 43, 50, 57, 64]);
  for (const t of S.program.tasks) {
    if (t.from == null) continue;
    assert.equal(E.target(t, 7), t.from, 'the boss falls on day 7 and the goal steps up the day after');
    assert.equal(E.target(t, 64), t.to);
    assert.equal(E.rung(t, 7), 0); assert.equal(E.rung(t, 8), 1); assert.equal(E.rung(t, 64), 9);
    const up = t.to >= t.from;
    for (let d = 2; d <= LEN; d++) assert.ok(up ? E.target(t, d) >= E.target(t, d - 1) : E.target(t, d) <= E.target(t, d - 1), t.id + ' day ' + d);
    assert.equal(E.topTitle(t), E.title(t, 64));
  }
  const water = E.task(S, 'water');
  assert.notEqual(E.target(water, 8), E.target(water, 1));
});
test('the hero routine ends at 100, 100, 100 and 5 km, every day', () => {
  const S = start({ hero: true }, D.HERO.concat(['read']));
  for (const h of D.HERO) { const t = E.task(S, h); assert.equal(t.to, D.HERO_TO[h]); assert.equal(t.freq, 7); assert.ok(t.from <= t.to); }
  assert.equal(E.topTitle(E.task(S, 'pushups')), '100 push-ups');
  assert.equal(E.topTitle(E.task(S, 'run')), 'Run 5 km');
});

// ---------- doing tasks ----------
test('a finished task pays by its difficulty, and undoing takes exactly that back', () => {
  const S = start(), t = E.tasksOn(S, 1)[0];
  const ev = E.complete(S, t.id, on(S, 1));
  assert.equal(ev.find(e => e.type === 'done').xp, E.XP[t.diff]);
  assert.equal(S.xp, E.XP[t.diff]);
  assert.equal(E.status(S, 1, t).st, 'done');
  assert.equal(E.complete(S, t.id, on(S, 1, 10)).filter(e => e.type === 'done').length, 0, 'a second tick pays nothing');
  E.undo(S, t.id, on(S, 1, 11));
  assert.equal(S.xp, 0);
  assert.equal(E.status(S, 1, t).st, 'todo');
  assert.equal(sumLog(S), 0);
});
test('a cleared board pays 25 once, and loses it when a task is undone', () => {
  const S = start({ char: false });
  const ev = play(S, 1), list = E.tasksOn(S, 1);
  assert.equal(ev.filter(e => e.type === 'clear').length, 1);
  assert.equal(S.xp, list.reduce((n, t) => n + E.XP[t.diff], 0) + E.CLEAR);
  E.undo(S, list[0].id, on(S, 1, 12));
  assert.equal(S.xp, list.slice(1).reduce((n, t) => n + E.XP[t.diff], 0));
  assert.ok(!S.days[1].bonus);
  E.complete(S, list[0].id, on(S, 1, 13));
  assert.equal(S.xp, list.reduce((n, t) => n + E.XP[t.diff], 0) + E.CLEAR);
});
test('an amount task completes at its goal and opens again below it', () => {
  const S = start({ char: false }, ['water', 'read', 'journal']);
  const t = E.task(S, 'water'), goal = E.target(t, 1);
  assert.equal(types(E.setAmount(S, 'water', goal / 2, on(S, 1))).includes('done'), false);
  assert.equal(E.status(S, 1, t).pct, .5);
  assert.ok(types(E.addAmount(S, 'water', goal / 2, on(S, 1, 10))).includes('done'));
  assert.equal(E.status(S, 1, t).st, 'done');
  E.setAmount(S, 'water', goal / 2, on(S, 1, 11));
  assert.equal(E.status(S, 1, t).st, 'todo');
  assert.equal(S.xp, 0);
  E.complete(S, 'water', on(S, 1, 12));
  assert.equal(E.status(S, 1, t).v, goal, 'a tick fills it to the goal');
});
test('only today can be changed', () => {
  const S = start({ char: false });
  play(S, 1, 1);
  const before = JSON.stringify(S.days[1]);
  E.settle(S, on(S, 2));
  for (const t of E.tasksOn(S, 1)) E.complete(S, t.id, on(S, 2));      // acts on Day 2, never on Day 1
  assert.equal(JSON.stringify(S.days[1]), before.replace('{"t"', '{"t"').replace(/}$/, ',"closed":1}'));
});
test('a skip is free in a normal program and can be put back', () => {
  const S = start({ char: false }), t = E.tasksOn(S, 1)[0];
  const ev = E.skip(S, t.id, on(S, 1));
  assert.deepEqual(types(ev), ['skip']);
  assert.equal(E.status(S, 1, t).st, 'skip');
  E.unskip(S, t.id, on(S, 1, 10));
  assert.equal(E.status(S, 1, t).st, 'todo');
  assert.equal(S.xp, 0);
});

// ---------- streaks ----------
test('two tasks keep a day, and today does not break the streak until it is over', () => {
  const S = start({ char: false });
  play(S, 1, 2); play(S, 2, 2);
  assert.equal(E.streak(S, 2), 2);
  E.settle(S, on(S, 3));
  assert.equal(E.streak(S, 3), 2, 'Day 3 has not been lost yet');
  E.complete(S, E.tasksOn(S, 3)[0].id, on(S, 3));
  assert.equal(E.streak(S, 3), 2, 'one task is not enough');
  E.complete(S, E.tasksOn(S, 3)[1].id, on(S, 3, 10));
  assert.equal(E.streak(S, 3), 3);
  const ev = E.settle(S, on(S, 5));                                      // Day 4 went by untouched
  assert.deepEqual(ev.filter(e => e.type === 'missed').map(e => [e.day, e.mend]), [[4, true]]);
  assert.equal(E.streak(S, 5), 3, 'while Day 5 can still repair Day 4, the streak stands');
  E.settle(S, on(S, 6));                                                 // Day 5 went by without a cleared board
  assert.equal(E.streak(S, 6), 0);
  assert.equal(S.best, 3);
  assert.equal(E.kept(S, 4), false);
});
test('a week kept pays its milestone once', () => {
  const S = start({ char: false });
  let got = [];
  for (let d = 1; d <= 8; d++) got = got.concat(play(S, d, 2).filter(e => e.type === 'milestone'));
  assert.deepEqual(got.map(e => e.n), [7]);
  assert.equal(got[0].xp, E.MILESTONES[7]);
  assert.equal(E.streak(S, 8), 8);
  assert.equal(sumLog(S), S.xp);
});
test('levels need a little more each time', () => {
  assert.equal(E.level(0).n, 1);
  assert.equal(E.level(99).n, 1);
  assert.equal(E.level(100).n, 2);
  assert.equal(E.level(100 + 115).n, 3);
  assert.equal(E.level(215 + 129).into, 129);
  let total = 0; for (let L = 1; L < 30; L++) total += E.need(L);
  assert.equal(E.level(total).n, 30);
});

// ---------- Hard Mode ----------
test('Hard Mode: a skip costs 10 XP once, the first miss uses the pass, the second starts over', () => {
  const S = start({ hard: true, char: false });
  play(S, 1); play(S, 2);
  const xp = S.xp, t = E.tasksOn(S, 3)[0];
  E.settle(S, on(S, 3));
  assert.ok(types(E.skip(S, t.id, on(S, 3))).includes('penalty'));
  assert.equal(S.xp, xp - 10);
  E.unskip(S, t.id, on(S, 3, 10)); E.skip(S, t.id, on(S, 3, 11));
  assert.equal(S.xp, xp - 10, 'the same task is not charged twice');
  let ev = E.settle(S, on(S, 4));                                        // Day 3: nothing done
  assert.ok(types(ev).includes('pass') && !types(ev).includes('reset'));
  assert.equal(S.program.pass, 3);
  play(S, 4, 2);
  assert.equal(S.program.fails, 1, 'a miss stays on the count until a day is kept');
  E.settle(S, on(S, 5));                                                 // Day 4 was kept
  assert.equal(S.program.fails, 0);
  const kept = S.xp;
  ev = E.settle(S, on(S, 6));                                            // Day 5: nothing done, and the pass is gone
  assert.ok(types(ev).includes('reset') && !types(ev).includes('hardExit'));
  assert.equal(E.today(S, on(S, 1)), 1);
  assert.equal(S.program.start, E.addDays(START, 5), 'the run starts again on the day it was noticed');
  assert.deepEqual(S.days, {});
  assert.equal(S.program.resets, 1);
  assert.equal(S.xp, kept, 'starting over takes the days, not the XP');
  assert.ok(S.xp > xp - 10, 'and Day 4 was paid for');
  assert.equal(S.past.length, 1);
  assert.equal(S.past[0].why, 'hard');
});
test('Hard Mode locks the program', () => {
  const S = start({ hard: true });
  assert.equal(E.canEdit(S), false);
  assert.equal(E.addTask(S, 'cold', on(S, 1)), null);
  const n = S.program.tasks.length;
  E.removeTask(S, 'water', on(S, 1)); E.editTask(S, 'water', { diff: 3 });
  assert.equal(S.program.tasks.length, n);
  assert.equal(E.task(S, 'water').diff, D.HABITS.water.diff);
  assert.deepEqual(E.suggestions(S, 10), []);
  E.leaveHard(S);
  assert.equal(E.canEdit(S), true);
});

// ---------- ratings ----------
test('the rating starts where the questions put it and climbs toward the last week with the work done', () => {
  const S = start({ char: false });
  const day1 = E.ratings(S, 'day1'), top = E.ratings(S, 'top');
  assert.deepEqual(E.ratings(S, 'now'), day1);
  assert.deepEqual(day1, E.baseRating(QUIZ));
  for (const s of D.STATS) assert.ok(top[s.id] > day1[s.id] && top[s.id] <= 99, s.id);
  for (let d = 1; d <= 20; d++) play(S, d);
  const now = E.ratings(S, 'now');
  for (const s of D.STATS) assert.ok(now[s.id] > day1[s.id] && now[s.id] < top[s.id], s.id + ' ' + day1[s.id] + ' ' + now[s.id] + ' ' + top[s.id]);
  for (let d = 21; d <= LEN; d++) play(S, d);
  assert.deepEqual(E.ratings(S, 'now'), top, 'a program with nothing missed ends at its potential');
  assert.ok(E.klass(top).name);
});
test('gear adds to the current rating in Character Mode only, and only what is worn', () => {
  const S = start({ char: true });
  const g = D.GEAR.find(x => x.slot === 'blade'), g2 = D.GEAR.find(x => x.slot === 'blade' && x.id !== g.id);
  const base = E.ratings(S, 'now');
  S.hero.gear.push(g.id, g2.id);
  assert.deepEqual(E.ratings(S, 'now'), base, 'owned is not worn');
  E.equip(S, g.id);
  assert.equal(E.ratings(S, 'now')[g.stat], Math.min(99, base[g.stat] + g.n));
  E.equip(S, 'no-such-thing'); E.equip(S, D.GEAR.find(x => !S.hero.gear.includes(x.id)).id);
  assert.equal(S.hero.on.blade, g.id, 'gear that is not owned cannot be worn');
  assert.deepEqual(E.ratings(S, 'day1'), E.baseRating(QUIZ));
  S.program.char = false;
  assert.deepEqual(E.ratings(S, 'now'), base);
});

// ---------- Character Mode ----------
test('the shadow of the day falls at three quarters of the work, once', () => {
  const S = start({ char: true });
  E.settle(S, on(S, 6));
  const list = E.tasksOn(S, 6), all = list.reduce((n, t) => n + t.diff, 0);
  assert.equal(E.battle(S, 6).hp, 100);
  let got = 0, kills = [];
  for (const t of list) {
    const ev = E.complete(S, t.id, on(S, 6, 9 + kills.length));
    got += t.diff;
    const k = ev.filter(e => e.type === 'kill');
    assert.equal(k.length, got / all >= .75 && !kills.length ? 1 : 0, 'at ' + got + ' of ' + all);
    kills = kills.concat(k);
  }
  assert.equal(kills.length, 1);
  assert.equal(kills[0].xp, 15);
  assert.equal(E.battle(S, 6).won, true);
  assert.equal(S.hero.kills, 1);
  E.undo(S, list[0].id, on(S, 6, 20));
  assert.equal(E.battle(S, 6).won, true, 'a win is not taken back');
});
test('the boss of a chapter looks at the whole chapter, and a shadow that was not beaten gets away', () => {
  const S = start({ char: true });
  for (let d = 1; d <= 6; d++) { assert.equal(E.foe(S, d).boss, false); play(S, d); }
  assert.equal(E.foe(S, 7).boss, true);
  E.settle(S, on(S, 7));
  assert.equal(E.battle(S, 7).hp, 5, 'a strong chapter leaves the boss one hit from falling');
  assert.equal(types(E.drawCard(S, on(S, 7, 6))).includes('kill'), false, 'and only a kept day is that hit');
  assert.equal(types(E.setMood(S, 4, on(S, 7, 6))).includes('kill'), false);
  assert.equal(types(play(S, 7, 1)).includes('kill'), false, 'one task does not keep the day');
  const ev = play(S, 7, 2);
  assert.ok(ev.some(e => e.type === 'kill' && e.foe.boss), 'six full days carry the chapter');
  assert.deepEqual(ev.filter(e => e.type === 'chapter').map(e => [e.n, e.day]), [[2, 7]], 'and the next chapter begins');
  assert.equal(E.battle(S, 7).hp, 0);
  assert.equal(S.hero.bosses, 1);
  assert.ok(ev.find(e => e.type === 'kill').gear, 'a boss always drops something');
  assert.ok(S.hero.gear.length >= 1);
  S.program.way[7] = 'shadow';                                           // the first place of chapter 2, a Shadow
  const away = E.settle(S, on(S, 9)).filter(e => e.type === 'escaped');
  assert.deepEqual(away.map(e => e.day), [8]);
  const plain = start({ char: false });
  assert.equal(play(plain, 1).filter(e => e.type === 'kill').length, 0);
});

// ---------- the places of the road ----------
test('each chapter is a map: a pick decides what can come next, the first chapter is drawn by hand', () => {
  const S = start({ char: true }), shown = n => n.kind + (n.kind === 'mist' ? ':' + n.is : '');
  // The first chapter: its first step a Shadow; after it every route has a pick at four steps or more, and a player who
  // never picks meets no Long Shadow.
  const m0 = E.chart(S, 0);
  assert.deepEqual(m0.rows.map(r => r.map(n => n.lane + ' ' + shown(n))), [['1 shadow'], ['1 shadow', '2 cache'], ['0 page', '1 shadow', '2 cross'], ['0 shadow', '1 camp', '2 long', '3 cache'], ['1 shadow', '2 page', '3 shadow'], ['0 cache', '1 shadow', '2 mist:page', '3 cache']]);
  const routes = [[]]; for (let i = 0; i < E.ROWS; i++) { const next = []; for (const r of routes) { const from = i ? m0.rows[i - 1].find(n => n.lane === r[i - 1]).to : m0.rows[0].map(n => n.lane); for (const l of from) next.push(r.concat(l)); } routes.splice(0, routes.length, ...next); }
  for (const r of routes) assert.ok(r.slice(0, -1).filter((l, i) => m0.rows[i].find(n => n.lane === l).to.length > 1).length >= 4, 'picks on ' + r);
  assert.deepEqual(Array.from({ length: E.ROWS }, (_, i) => E.nodesAt(S, 0, i)[0].kind), ['shadow', 'shadow', 'shadow', 'camp', 'shadow', 'shadow']);
  // Every other map, for many players: rows of places on four lanes, ways to the next row that never cross, every place
  // reached, the places one place leads to never of a kind, no Long Shadow first, a Crossroads or a Page and a Camp in
  // each, no route with more than two Long Shadows, two Crossroads or one Camp.
  const count = {}, total = { n: 0 };
  for (let seed = 1; seed <= 60; seed++) {
    const T = E.fresh(seed); T.program = { arc: 1 + (seed % 3) };
    for (let c = 1; c < E.CHAPTERS; c++) {
      const m = E.chart(T, c);
      assert.equal(m.rows.length, E.ROWS);
      assert.deepEqual(E.chart(T, c), m, 'the same on every look');
      m.rows.forEach((row, i) => {
        assert.ok(row.length >= (i ? 3 : 2) && row.length <= E.LANES, `chapter ${c + 1}, row ${i + 1}: ${row.length} places`);
        for (const n of row) {
          count[n.kind] = (count[n.kind] || 0) + 1; total.n++;
          assert.ok(n.kind === 'mist' ? E.MIST_IS.includes(n.is) : n.is === n.kind && E.KINDS.includes(n.kind));
          if (i === 0) assert.notEqual(n.kind, 'long', 'never a Long Shadow first');
          if (i === E.ROWS - 1) { assert.deepEqual(n.to, []); continue; }
          assert.ok(n.to.length >= 1 && n.to.length <= 2);
          if (n.to.length === 1) assert.notEqual(m.rows[i + 1].find(x => x.lane === n.to[0]).kind, 'long', 'one way on never leads only to a Long Shadow');
          for (const l of n.to) { assert.ok(Math.abs(l - n.lane) <= 1); assert.ok(m.rows[i + 1].some(x => x.lane === l)); }
          for (const o of row) for (const l of n.to) for (const k of o.to) assert.ok(!(n.lane < o.lane && l > k) && !(n.lane > o.lane && l < k), 'ways never cross');
        }
        if (i) for (const n of row) assert.ok(m.rows[i - 1].some(x => x.to.includes(n.lane)), 'every place is reached');
        const groups = i ? m.rows[i - 1].map(x => row.filter(y => x.to.includes(y.lane))) : [row];
        for (const g of groups) { assert.equal(new Set(g.map(x => x.kind)).size, g.length); assert.equal(new Set(g.map(x => x.is)).size, g.length); }
      });
      assert.ok([].concat(...m.rows).some(n => n.kind === 'cross' || n.kind === 'page'));
      const most = k => { let best = m.rows[0].map(n => +(n.is === k)); for (let i = 1; i < E.ROWS; i++) best = m.rows[i].map(n => Math.max(...m.rows[i - 1].map((x, j) => (x.to.includes(n.lane) ? best[j] : -9))) + (n.is === k)); return Math.max(...best); };
      assert.ok(most('long') <= 2 && most('camp') <= 1 && most('cross') <= 2);
      assert.ok([].concat(...m.rows).some(n => n.is === 'camp'), 'a Camp on every map');
    }
    assert.notDeepEqual(E.chart(T, 1), E.chart(T, 2), 'chapters differ');
  }
  // The kinds come about as often as they are meant to.
  for (const [k, share] of Object.entries({ shadow: .37, long: .1, cache: .14, cross: .1, camp: .07, page: .1, mist: .12 })) assert.ok(Math.abs(count[k] / total.n - share) < .06, k + ': ' + (count[k] / total.n).toFixed(3));
  assert.equal(E.way(start({ char: false }), 1), null, 'without Character Mode the road has no places');
});

test('a pick decides what the next step offers, a Mist shows what it is with its day’s first task', () => {
  const S = start({ char: true });
  play(S, 1);
  assert.deepEqual(E.way(S, 1).offer, ['shadow', 'cache']);
  E.goTo(S, 'cache', on(S, 1, 20)); play(S, 2);
  assert.deepEqual(E.way(S, 2).offer, ['shadow', 'cross'], 'from the Cache');
  assert.deepEqual(E.route(S, 0, 1), [1, 2]);
  const U = start({ char: true });
  play(U, 1); play(U, 2);
  assert.deepEqual(E.way(U, 2).offer, ['shadow', 'page'], 'from the Shadow');
  // Up lane 2 to its Page: the next step is a Shadow or a Mist, and a Mist is picked by its lane.
  for (const [d, k] of [[3, 'cross'], [4, 'long'], [5, 'page']]) { E.goTo(S, k, on(S, d - 1, 21)); play(S, d); }
  assert.equal(E.spot(S, 5), 'page');
  const w = E.way(S, 5);
  assert.deepEqual(w.offer, ['shadow', 'mist']);
  assert.equal(types(E.goTo(S, 'mist', on(S, 5, 21))).includes('way'), false, 'a Mist is not picked by a kind');
  const ev = E.goTo(S, 2, on(S, 5, 21)).find(e => e.type === 'way');
  assert.deepEqual([ev.kind, ev.lane], ['mist', 2], 'nothing says what it is');
  assert.deepEqual([E.way(S, 5).chosen, E.way(S, 5).lane], ['mist', 2]);
  // The next morning it is still a Mist; the first task shows what it is, and from then on the day is that place.
  E.settle(S, on(S, 6, 5));
  assert.equal(E.hidden(S, 6), true);
  assert.equal(E.spot(S, 6), 'page', 'the rules know');
  const shown = E.complete(S, E.tasksOn(S, 6)[0].id, on(S, 6, 8)).find(e => e.type === 'mist');
  assert.deepEqual([shown.kind, E.hidden(S, 6), S.program.way[5]], ['page', false, 'page']);
  assert.deepEqual(E.route(S, 0, 5), [1, 2, 2, 2, 2, 2]);
});

test('a kind the map cannot reach is not taken on an open day, and two dares at most take points off a boss', () => {
  const S = start({ char: true });
  play(S, 1); E.settle(S, on(S, 2, 5));
  S.program.way[1] = 'camp';                                             // an edited save: no Camp on the second row
  assert.equal(E.spot(S, 2), 'shadow');
  play(S, 2, 1);
  assert.equal(S.program.way[1], 'shadow', 'the pick holds as the place it was');
  for (let k = 0; k < 6; k++) { S.program.way[7 + k] = 'cross'; (S.program.got || (S.program.got = {}))[7 + k] = 9; }
  assert.equal(E.edge(S, 1), 2 * E.EDGE);
});

test('a pick can change until the first task of its day, and tomorrow’s opens once today is kept', () => {
  const S = start({ char: true });
  E.settle(S, on(S, 1, 5));
  assert.equal(E.way(S, 1), null, 'the first step is a Shadow');
  assert.equal(E.spot(S, 1), 'shadow');
  play(S, 1);
  const w = E.way(S, 1);
  assert.deepEqual([w.when, w.offer, w.chosen], ['next', ['shadow', 'cache'], null]);
  assert.ok(types(E.goTo(S, 'cache', on(S, 1, 20))).includes('way'));
  assert.equal(E.spot(S, 2), 'cache');
  E.goTo(S, 'long', on(S, 1, 20));
  assert.equal(E.spot(S, 2), 'cache', 'only what is offered');
  E.settle(S, on(S, 2, 5));
  assert.deepEqual([E.way(S, 2).when, E.way(S, 2).chosen], ['today', 'cache']);
  E.goTo(S, 'shadow', on(S, 2, 6));
  assert.equal(E.spot(S, 2), 'shadow', 'changed before anything is done');
  play(S, 2, 1);
  assert.equal(E.way(S, 2), null, 'held from the first task until the day is kept');
  E.goTo(S, 'cache', on(S, 2, 12));
  assert.equal(E.spot(S, 2), 'shadow');
  // A step nobody picked takes the first offered, and holds from its first task.
  play(S, 2); E.settle(S, on(S, 3, 5));
  assert.equal(E.spot(S, 3), 'shadow');
  play(S, 3, 1);
  assert.equal(S.program.way[2], 'shadow');
});

test('each quiet place asks something of the same board and pays once', () => {
  const S = start({ char: true });
  play(S, 1);
  // Day 2, a Cache: half the board opens a card the collection does not hold yet.
  E.goTo(S, 'cache', on(S, 1, 20));
  E.settle(S, on(S, 2, 5));
  assert.equal(E.foe(S, 2).quiet, true);
  const list = E.tasksOn(S, 2), half = Math.ceil(list.length / 2);
  let ev = [];
  list.forEach((t, i) => { ev = ev.concat(E.complete(S, t.id, on(S, 2, 8 + i * .2))); if (i === half - 1) assert.ok(E.stay(S, 2).have > 0); });
  const c = ev.filter(e => e.type === 'cache');
  assert.equal(c.length, 1, 'once');
  assert.ok(S.deck[c[0].card.q] >= 1);
  assert.equal(E.stay(S, 2).got, true);
  E.undo(S, list[0].id, on(S, 2, 12)); assert.equal(types(E.complete(S, list[0].id, on(S, 2, 12.5))).includes('cache'), false, 'not twice');
  const gone = E.settle(S, on(S, 3, 5));
  assert.equal(gone.filter(e => e.type === 'escaped' || e.type === 'stands').length, 0, 'a place neither gets away nor stands');
  // Another road, on the first lane: day 3 a Page, day 4 a Camp.
  const U = start({ char: true });
  play(U, 1); play(U, 2);
  // Day 3, a Page: three lines in the journal.
  E.settle(U, on(U, 3, 5)); E.goTo(U, 'page', on(U, 3, 6));
  const xp = U.xp;
  assert.equal(types(E.setNote(U, 'One line only.', on(U, 3, 7))).includes('page'), false);
  ev = E.setNote(U, 'Up early.\nRan the long way round.\nTired, but it was mine.', on(U, 3, 7.5));
  const pg = ev.find(e => e.type === 'page');
  assert.ok(pg && pg.xp === E.PAGE_XP && pg.card.r >= 0);
  assert.ok(U.xp >= xp + E.PAGE_XP);
  play(U, 3);
  // Day 4, a Camp: kept, it packs a rest day, and the first missed day spends it.
  E.goTo(U, 'camp', on(U, 3, 21));
  ev = play(U, 4);
  assert.deepEqual(ev.filter(e => e.type === 'camp').map(e => e.pack), [1]);
  const made = E.made(U, 4), streak = E.streak(U, 4);
  ev = E.settle(U, on(U, 6, 5));                                       // day 5 missed
  assert.deepEqual(ev.filter(e => e.type === 'rested').map(e => [e.day, e.pack]), [[5, 0]]);
  assert.equal(ev.filter(e => e.type === 'missed').length, 0);
  assert.equal(E.kept(U, 5), null, 'a rest: neither kept nor missed');
  assert.equal(E.made(U, 5), made, 'the road waited');
  play(U, 6);
  assert.equal(E.streak(U, 6), streak + 1, 'and the streak held');
  assert.equal(U.program.pack, 0);
});

test('a Long Shadow falls only to the whole board, a Crossroads dares one habit a rung higher, and a dare can be turned down', () => {
  const S = start({ char: true });
  play(S, 1); E.goTo(S, 'cache', on(S, 1, 21));
  play(S, 2); E.goTo(S, 'cross', on(S, 2, 21));
  // Day 3, a Crossroads: one habit a rung higher.
  E.settle(S, on(S, 3, 5));
  const d = E.dareOf(S, 3), t = S.program.tasks.find(x => x.id === d.id);
  assert.ok(t && d.to > d.from, 'a habit and its next rung');
  assert.ok(!['cold', 'run', 'water', 'protein', 'nosugar', 'wake', 'sleep'].includes(t.habit), 'never a body, food or clock habit');
  E.setAmount(S, t.id, d.from, on(S, 3, 8));
  assert.equal(E.stay(S, 3).got, false, 'the goal of the day is not the dare');
  const xp = S.xp, ev2 = E.setAmount(S, t.id, d.to, on(S, 3, 9));
  assert.ok(ev2.some(e => e.type === 'dare'));
  assert.equal(S.xp, xp + E.CROSS_XP);
  play(S, 3);
  // Day 4 offers a Long Shadow or a Cache.
  assert.deepEqual(E.way(S, 3).offer, ['cache', 'long']);
  E.goTo(S, 'long', on(S, 3, 21));
  E.settle(S, on(S, 4, 5));
  assert.equal(E.foe(S, 4).long, true);
  const list = E.tasksOn(S, 4);
  list.slice(0, -1).forEach((x, i) => E.complete(S, x.id, on(S, 4, 8 + i * .2)));
  assert.ok(E.battle(S, 4).ratio >= E.KILL_AT && E.battle(S, 4).hp > 0, 'three quarters is not enough');
  const ev = E.complete(S, list[list.length - 1].id, on(S, 4, 12));
  const k = ev.find(e => e.type === 'kill');
  assert.ok(k && k.long && k.gear, 'a sure piece of gear');
  assert.equal(k.xp, E.LONG_XP);
  play(S, 5); play(S, 6);
  E.settle(S, on(S, 7, 5));
  assert.equal(E.siege(S, 7).mark, Math.round((E.BOSS_AT - E.EDGE) * 100) / 100, 'the dare took five points off the boss');
  // Another road: the dare turned down.
  const T = start({ char: true });
  play(T, 1); E.goTo(T, 'cache', on(T, 1, 21)); play(T, 2); E.goTo(T, 'cross', on(T, 2, 21)); E.settle(T, on(T, 3, 5));
  assert.ok(types(E.decline(T, on(T, 3, 6))).includes('declined'));
  const u = E.dareOf(T, 3);
  assert.equal(types(E.setAmount(T, u.id, u.to, on(T, 3, 8))).includes('dare'), false);
  assert.equal(E.stay(T, 3).no, true);
});

test('from the second chapter a boss asks something of its own, and asks less after every second try', () => {
  const S = start({ char: true });
  for (let d = 1; d <= 7; d++) play(S, d);
  assert.equal(S.hero.bosses, 1, 'the first boss has no demand of its own');
  assert.equal(E.bosses(S, 8)[0].term, null);
  assert.equal(E.bosses(S, 8)[1].term, 'board');
  // Chapter 2: every task but one, every day. The work is there, the whole board never is.
  let d = 8;
  for (; d <= 14; d++) { E.settle(S, on(S, d, 5)); const l = E.tasksOn(S, d); l.slice(0, -1).forEach((t, i) => E.complete(S, t.id, on(S, d, 8 + i * .2))); }
  const g = E.siege(S, 14);
  assert.ok(g.ratio >= g.mark, 'the work is done');
  assert.deepEqual([g.term.kind, g.term.got, g.term.need, g.term.met], ['board', 0, 1, false]);
  assert.equal(S.hero.bosses, 1, 'and the boss stands');
  assert.equal(E.battle(S, 14).hp, 5);
  const ev = play(S, 15);                                              // the whole board, at its place
  assert.ok(ev.some(e => e.type === 'kill' && e.foe.boss));
  assert.equal(S.hero.bosses, 2);
});

// ---------- changing the program ----------
test('a habit can be added today and removed again without a trace', () => {
  const S = start({ char: false });
  play(S, 1);
  const xp = S.xp;
  const t = E.addTask(S, 'cold', on(S, 1, 15));
  assert.equal(t.start, 1);
  assert.ok(E.tasksOn(S, 1).includes(t) || !t.days.includes(E.weekdayOf(S, 1)));
  assert.equal(E.addTask(S, 'cold', on(S, 1, 15)), null, 'not twice');
  assert.equal(E.addTask(S, 'no-such-habit', on(S, 1, 15)), null);
  E.removeTask(S, 'cold', on(S, 1, 16));
  assert.equal(E.task(S, 'cold'), null);
  assert.equal(S.xp, xp);
});
test('the bonus for a cleared board follows the board when a task joins or leaves', () => {
  const S = start({ char: false }, ['water', 'read', 'journal']);
  play(S, 1);
  const xp = S.xp;
  assert.equal(S.days[1].bonus, E.CLEAR);
  E.addTask(S, { title: 'Practise guitar', kind: 'check', freq: 7, diff: 2, stat: 'foc' }, on(S, 1, 15));
  assert.equal(S.xp, xp - E.CLEAR, 'the board is open again');
  const mine = S.program.tasks.find(t => !t.habit);
  assert.equal(E.title(mine, 1), 'Practise guitar');
  E.complete(S, mine.id, on(S, 1, 16));
  assert.equal(S.xp, xp + E.XP[2]);
  E.removeTask(S, mine.id, on(S, 1, 17));
  assert.equal(S.xp, xp);
});
test('a removed task keeps its history, and coming back gets a new id', () => {
  const S = start({ char: false });
  for (let d = 1; d <= 6; d++) play(S, d);
  E.settle(S, on(S, 7));
  E.removeTask(S, 'water', on(S, 7));
  const old = E.task(S, 'water');
  assert.equal(old.end, 6);
  assert.ok(E.tasksOn(S, 6).includes(old) && !E.tasksOn(S, 7).includes(old));
  const again = E.addTask(S, 'water', on(S, 7, 10));
  assert.notEqual(again.id, 'water');
  assert.ok(E.tasksOn(S, 7).includes(again));
});
test('editing changes how often, how hard and where a task ends', () => {
  const S = start({ char: false });
  E.editTask(S, 'run', { freq: 5 });
  assert.deepEqual(E.task(S, 'run').days, E.FREQ_DAYS[5]);
  E.editTask(S, 'run', { days: [0, 6] });
  assert.equal(E.task(S, 'run').freq, 2);
  E.editTask(S, 'run', { diff: 1, to: 8 });
  assert.equal(E.task(S, 'run').diff, 1);
  assert.equal(E.task(S, 'run').to, 8);
  assert.equal(E.topTitle(E.task(S, 'run')), 'Run 8 km');
});
test('a suggestion that is taken or turned down does not come back', () => {
  const S = start({ char: false }, ['workout', 'water', 'read']);
  const list = E.suggestions(S, 3);
  assert.ok(list.length >= 1 && list.length <= 5);
  for (const s of list) assert.ok(s.kind === 'add' ? D.HABITS[s.habit] && !E.task(S, s.habit) : E.task(S, s.task));
  const s = list.find(x => x.kind === 'add');
  const t = E.takeSuggestion(S, s, on(S, 3));
  assert.equal(t.habit, s.habit);
  assert.ok(!E.suggestions(S, 3).some(x => x.id === s.id));
});

// ---------- the league ----------
test('the leagues: three divisions each, and no division at the top', () => {
  assert.equal(E.tier(0).label, 'Rookie III');
  assert.equal(E.tier(D.LEAGUE[1].min - 1).label, 'Rookie I');
  assert.equal(E.tier(D.LEAGUE[1].min).label, 'Adept III');
  assert.equal(E.tier(D.LEAGUE[1].min - 1).nextLabel, 'Adept III');
  const top = E.tier(D.LEAGUE[D.LEAGUE.length - 1].min + 5);
  assert.equal(top.div, 0); assert.equal(top.next, null); assert.equal(top.pct, 1);
  assert.equal(E.tier(D.LEAGUE[D.LEAGUE.length - 1].min - 1).nextLabel, D.LEAGUE[D.LEAGUE.length - 1].name);
  let last = -1;
  for (let xp = 0; xp < 7000; xp += 37) { const t = E.tier(xp); assert.ok(t.step >= last && t.pct >= 0 && t.pct <= 1); last = t.step; }
});
test('the table counts from the oath, ranks everyone once and is the same every time it is asked', () => {
  const S = start({ char: false });
  for (let d = 1; d <= 9; d++) play(S, d);
  const now = on(S, 10, 15);
  E.settle(S, now);
  assert.equal(E.board(S, now).joined, false);
  E.joinSeason(S, '  Run 5 km without stopping  ', now);
  assert.equal(S.season.oath, 'Run 5 km without stopping');
  E.complete(S, E.tasksOn(S, 10)[0].id, now);
  const b = E.board(S, now);
  assert.equal(b.joined, true);
  assert.equal(b.rows.length, D.RIVALS.length + 1);
  assert.deepEqual(b.rows.map(r => r.rank), b.rows.map((r, i) => i + 1));
  assert.equal(b.rows.filter(r => r.you).length, 1);
  assert.equal(b.me.xp, S.xpLog[E.dayKey(now)], 'only what was earned since the oath');
  assert.equal(b.from, Number(E.dayKey(now).slice(8)));
  assert.ok(b.left > 0 && b.left < 32 * E.DAY);
  assert.deepEqual(JSON.stringify(E.board(S, now)), JSON.stringify(b));
  const later = E.board(S, now + 3 * 36e5);
  for (const r of b.rows) assert.ok(later.rows.find(x => x.name === r.name && x.you === r.you).xp >= r.xp, 'nobody loses XP during a day');
});
test('a season closes with the month and is kept in the record', () => {
  const S = start({ char: false });
  play(S, 1);
  E.joinSeason(S, 'Read two books', on(S, 1, 12));
  play(S, 2);
  const ev = E.settle(S, at('2026-04-01', 9));
  const end = ev.find(e => e.type === 'seasonEnd');
  assert.equal(end.id, '2026-03');
  assert.equal(S.season, null);
  assert.deepEqual(S.seasons.map(s => s.id), ['2026-03']);
  assert.equal(S.seasons[0].xp, E.seasonXp(S, '2026-03', START));
  assert.equal(E.monthName('2026-03'), 'March 2026');
});

test('league labels from before the rename become the titles in the same place', () => {
  const S = start({ char: false });
  S.seasons.push({ id: '2026-01', xp: 1500, tier: 'Gold II', oath: '' }, { id: '2026-02', xp: 6000, tier: 'Ascendant', oath: '' });
  S.friends.push({ name: 'Old', day: 3, streak: 1, level: 2, xp: 4500, tier: 'Diamond I', oath: '', todayDone: 0, recent: [], at: '', uid: 7 });
  const back = E.load(JSON.stringify(S));
  assert.deepEqual(back.seasons.slice(-2).map(x => x.tier), ['Veteran II', 'Legend']);
  assert.equal(back.friends[back.friends.length - 1].tier, 'Master I');
  const old = 'BBD-' + Buffer.from(JSON.stringify({ n: 'Old', d: 3, t: 'Silver III' })).toString('base64url');
  assert.equal(E.readCode(old).tier, 'Adept III');
  assert.deepEqual(D.LEAGUE.map(l => l.name), ['Rookie', 'Adept', 'Veteran', 'Elite', 'Master', 'Legend']);
});

// ---------- friends ----------
test('a friend code carries a snapshot and nothing else', () => {
  const S = start({ char: false });
  S.name = 'Zoë Ünal';
  play(S, 1); play(S, 2);
  const code = E.myCode(S, on(S, 2, 20)), f = E.readCode('here it is: ' + code + ' !');
  assert.match(code, /^BBD-[A-Za-z0-9_-]+$/);
  assert.equal(f.name, 'Zoë Ünal');
  assert.equal(f.day, 2); assert.equal(f.streak, 2); assert.equal(f.level, E.level(S.xp).n);
  assert.ok(f.recent.length >= 1 && f.recent.length <= 5);
  assert.equal(JSON.stringify(f).includes('quiz'), false);
  const T = E.fresh(99);
  assert.equal(E.addFriend(T, code, on(S, 3)).fresh, true);
  assert.equal(E.addFriend(T, code, on(S, 3)).fresh, false, 'the same person is updated, not added twice');
  assert.equal(T.friends.length, 1);
  assert.equal(E.addFriend(S, code, on(S, 3)).ok, false, 'not your own');
  for (const bad of ['', 'BBD-', 'A66-', 'BBD-not-base64-json', 'hello', 'BBD-' + Buffer.from('{"n":5}').toString('base64')]) assert.equal(E.addFriend(T, bad, on(S, 3)).ok, false, bad);
});

// ---------- the card of the day ----------
test('one card a day, the same one however often it is asked for', () => {
  const S = start({ char: false });
  assert.equal(E.card(S, on(S, 1), false).drawn, false);
  E.drawCard(S, on(S, 1));
  const c = E.card(S, on(S, 1, 20), false);
  assert.equal(c.drawn, true);
  assert.ok(c.quote.text && c.quote.who && c.quote.book && c.rarity.name);
  E.drawCard(S, on(S, 1, 21));
  assert.deepEqual(E.card(S, on(S, 1, 22), false), c);
  assert.equal(Object.keys(S.deck).length, 1);
  assert.equal(E.card(S, on(S, 2), false).drawn, false);
  const odds = D.RARITY.reduce((n, r) => n + r.odds, 0);
  assert.ok(Math.abs(odds - 1) < 1e-9, 'the odds add up to one');
});

// ---------- the journal and the tools ----------
test('a mood and a few lines pay 5 XP each once a day, and writing ticks the journal task', () => {
  const S = start({ char: false }, ['journal', 'water', 'read']);
  assert.equal(E.setMood(S, 4, on(S, 1)).find(e => e.type === 'bonus').xp, 5);
  assert.equal(E.setMood(S, 2, on(S, 1, 10)).filter(e => e.type === 'bonus').length, 0);
  assert.equal(S.days[1].mood, 2);
  const ev = E.setNote(S, 'A good start.', on(S, 1, 11));
  assert.ok(types(ev).includes('bonus') && types(ev).includes('done'));
  assert.equal(E.status(S, 1, E.task(S, 'journal')).st, 'done');
  E.setNote(S, '', on(S, 1, 12)); E.setNote(S, 'Rewritten.', on(S, 1, 13));
  assert.equal(S.xp, 5 + 5 + E.XP[D.HABITS.journal.diff], 'emptying and rewriting does not pay again');
});
test('a tool feeds the task it belongs to', () => {
  const S = start({ char: false }, ['deepwork', 'meditate', 'water', 'pushups', 'protein', 'phonebed']);
  for (let d = 1; d <= 5; d++) play(S, d, 2);
  E.settle(S, on(S, 6));                                                 // a Tuesday, with everything open
  const deep = E.task(S, 'deepwork'), goal = E.target(deep, 6);
  assert.ok(E.tasksOn(S, 6).includes(deep));
  assert.ok(goal > 5);
  let ev = E.logFocus(S, goal - 5, on(S, 6, 9));                         // a session that stops short of the goal
  assert.ok(types(ev).includes('fed') && !types(ev).includes('done'));
  assert.equal(E.status(S, 6, deep).v, goal - 5);
  assert.equal(E.status(S, 6, deep).st, 'todo');
  ev = E.logFocus(S, 5, on(S, 6, 10));                                   // and the rest of it
  assert.ok(types(ev).includes('done'));
  assert.equal(E.status(S, 6, deep).st, 'done');
  ev = E.logFocus(S, 25, on(S, 6, 10.5));                                // more focus after that is logged, and changes nothing on the board
  assert.ok(!types(ev).includes('done') && !types(ev).includes('fed'));
  assert.equal(S.tools.focus.length, 3);
  ev = E.logCalm(S, 'box', E.target(E.task(S, 'meditate'), 6), on(S, 6, 11));
  assert.equal(E.status(S, 6, E.task(S, 'meditate')).st, 'done');
  ev = E.logLift(S, { name: 'No Kit', min: 20, moves: [{ name: 'Push-up', sets: [{ reps: 500, kg: 0 }] }, { name: 'Plank (sec)', sets: [] }] }, on(S, 6, 12));
  assert.equal(E.status(S, 6, E.task(S, 'pushups')).st, 'done', 'push-ups logged in a workout count as push-ups');
  assert.equal(S.tools.lifts[0].sets, 1);
  ev = E.logLock(S, 500, on(S, 6, 13));
  assert.equal(E.status(S, 6, E.task(S, 'phonebed')).st, 'done');
});
test('the bonus XP of a tool is capped per day', () => {
  const S = start({ char: false }, ['water', 'read', 'journal']);
  let paid = 0;
  for (let i = 0; i < 8; i++) paid += E.logFocus(S, 15, on(S, 1, 8 + i)).filter(e => e.type === 'bonus').length;
  assert.equal(paid, 4);
  assert.equal(S.xp, 20);
  assert.equal(E.logFocus(S, 15, on(S, 2, 8)).filter(e => e.type === 'bonus').length, 1, 'and opens again the next day');
  assert.equal(E.finishBook(S, D.BOOKS[0].id, on(S, 2, 9)).find(e => e.type === 'bonus').xp, 10);
  assert.equal(E.finishBook(S, D.BOOKS[0].id, on(S, 2, 10)).length, 0, 'a book is read once');
});
test('the fuel log adds up the protein and completes the protein task', () => {
  const S = start({ char: false }, ['protein', 'water', 'read']);
  const t = E.task(S, 'protein'), d = t.start;
  E.settle(S, on(S, d));
  const goal = E.target(t, d);
  E.logFood(S, { n: 'Eggs', k: 150, p: goal - 10 }, on(S, d, 9));
  assert.equal(E.status(S, d, t).st, 'todo');
  assert.ok(types(E.logFood(S, { n: 'Shake', k: 130, p: 24 }, on(S, d, 10))).includes('done'));
  assert.deepEqual([E.fuel(S, on(S, d, 11)).protein, E.fuel(S, on(S, d, 11)).kcal], [goal + 14, 280]);
  E.dropFood(S, 1, on(S, d, 12));
  assert.equal(E.status(S, d, t).st, 'todo');
  assert.equal(E.fuel(S, on(S, d, 12)).list.length, 1);
  assert.equal(E.fuel(S, on(S, d + 1, 9)).list.length, 0, 'a new day starts empty');
});
test('a written meal is read into foods with their calories and macros, in English and in Turkish (A-114)', () => {
  const r = E.readMeal('2 eggs, 150 g chicken breast and a banana');
  assert.deepEqual(r.items.map(x => [x.food, x.g]), [['egg', 100], ['chicken breast', 150], ['banana', 118]]);
  assert.deepEqual(r.items.map(x => x.label), ['2 eggs', '150 g chicken breast', 'a banana'], 'each food keeps the words the player wrote');
  assert.equal(r.kcal, 143 + 248 + 105);
  assert.ok(r.protein >= 59 && r.protein <= 61 && r.carbs >= 27 && r.carbs <= 29 && r.fat >= 14 && r.fat <= 16, JSON.stringify(r));
  const g = t => E.readMeal(t).items.map(x => (x.unknown ? '?' : x.food + ' ' + x.g));
  assert.deepEqual(g('iki yumurta, yarım ekmek ve bir bardak süt'), ['egg 100', 'ekmek 125', 'milk 240']);
  assert.deepEqual(g('3 dilim ekmek'), ['ekmek 90'], 'a unit the food has (a slice of bread) wins over the general one');
  assert.deepEqual(g('tavuk göğsü 200 gr'), ['chicken breast 200'], 'an amount after the food counts too');
  assert.deepEqual(g('bir buçuk porsiyon pilav'), ['pilaf 300']);
  assert.deepEqual(g('half a banana'), ['banana 59']);
  assert.deepEqual(g('1 1/2 cups oats'), ['oats 120']);
  assert.deepEqual(g('eggs x3'), ['egg 150']);
  assert.deepEqual(g('yumurtalar'), ['egg 50'], 'a Turkish ending is read');
  assert.deepEqual(g('yağsız süt'), ['skim milk 240'], 'the longest name wins');
  assert.deepEqual(g('rice'), ['rice 200'], 'no amount is a serving');
  assert.deepEqual(g('10 olives'), ['olives 40'], 'a count is pieces');
  assert.deepEqual(g('zorgblat 3'), ['?']);
  assert.equal(E.readMeal('zorgblat').items[0].label, 'zorgblat', 'what is not known comes back with its words');
  assert.deepEqual(E.readMeal('').items, []);
  assert.ok(E.readMeal('9999 kg rice').items[0].g <= 5000, 'an amount has a ceiling');
  // The table reads: every food has four numbers and a piece, and no name stands for two foods.
  for (const f of E.FOODTAB.foods) assert.ok([f.kcal, f.p, f.c, f.f, f.pc, f.sv].every(v => Number.isFinite(v) && v >= 0) && f.pc > 0, f.name);
  const names = D.FOODDB.split('\n').filter(l => l.trim()).flatMap(l => l.split(';')[0].split('|').map(x => x.trim().toLocaleLowerCase('tr')));
  assert.deepEqual(names.filter((x, i) => names.indexOf(x) !== i), [], 'a name is in the table once');
});
test('a written meal goes in as one entry a food, with carbs and fat, and a backup keeps them', () => {
  const S = start({ char: false }, ['protein', 'water', 'read']);
  const t = E.task(S, 'protein'), d = t.start;
  E.settle(S, on(S, d));
  const meal = E.readMeal('2 eggs, 150 g chicken breast').items.map(x => ({ n: x.label, k: x.k, p: x.p, c: x.c, f: x.f }));
  E.logFood(S, meal, on(S, d, 9));
  const f = E.fuel(S, on(S, d, 10));
  assert.equal(f.list.length, 2);
  assert.deepEqual([f.kcal, f.protein, f.carbs, f.fat], [143 + 248, 13 + 47, 1, 10 + 5]);
  assert.equal(E.entry(S, d, t.id).v, 60, 'the protein task counts the meal');
  const back = E.load(JSON.parse(JSON.stringify(S)));
  assert.deepEqual(back.tools.fuel[E.dayKey(on(S, d, 10))].map(x => [x.c, x.f]), [[1, 10], [0, 5]]);
  assert.equal(E.logFood(S, [], on(S, d, 11)).length, 0, 'an empty meal changes nothing');
});

// ---------- achievements ----------
test('achievements unlock once, with the day they were earned', () => {
  const S = start({ char: false });
  const ev = play(S, 1);
  const got = ev.filter(e => e.type === 'ach').map(e => e.id);
  assert.ok(got.length >= 1);
  assert.equal(new Set(got).size, got.length);
  for (const id of got) assert.equal(S.ach[id], START);
  assert.equal(play(S, 2).filter(e => e.type === 'ach' && got.includes(e.id)).length, 0);
  const list = E.achievements(S, on(S, 2, 20));
  assert.equal(list.length, D.ACH.length);
  for (const x of list) { assert.ok(x.have >= 0 && x.have <= x.a.n); if (x.got) assert.equal(x.have, x.a.n); }
  assert.equal(new Set(D.ACH.map(a => a.id)).size, D.ACH.length);
});

// ---------- the end, and starting again ----------
test('keeping the last day of week ten graduates the arc, once, and the next day begins a Hold by itself', () => {
  const S = start({ char: false });
  let grad = [];
  for (let d = 1; d <= LEN; d++) grad = grad.concat(play(S, d, 2).filter(e => e.type === 'graduate'));
  assert.equal(grad.length, 1); assert.equal(grad[0].arc, 1);
  assert.equal(S.program.grad, E.addDays(START, LEN - 1));
  assert.equal(S.keeps.length, 1);
  const k = S.keeps[0];
  assert.equal(k.kept, LEN); assert.equal(k.seen, 0); assert.equal(k.name, 'Tester'); assert.equal(k.date, E.addDays(START, LEN - 1));
  assert.deepEqual(k.r0, E.ratings(S, 'day1')); assert.deepEqual(k.r1, E.ratings(S, 'bare'));
  assert.equal(play(S, LEN).filter(e => e.type === 'graduate').length, 0, 'the rest of the last day plays as usual');
  assert.equal(E.streak(S, LEN), LEN);
  assert.equal(E.choice(S, on(S, LEN, 21)), 'last');
  const ev = E.settle(S, on(S, LEN + 1));
  const arc = ev.find(e => e.type === 'arc');
  assert.ok(arc && arc.auto && arc.hold && arc.carry === LEN && arc.was.kept === LEN, JSON.stringify(arc));
  assert.ok(!types(ev).includes('finished'), 'no dead end');
  assert.equal(S.program.auto, true); assert.equal(S.program.hold, true);
  assert.equal(E.choice(S, at(E.addDays(START, LEN))), 'auto');
  assert.ok(E.tasksOn(S, 1).length > 0);
  assert.equal(S.keeps.length, 1, 'the keepsake is brought up to date, not made twice');
  assert.ok(S.keeps[0].clear > 0);
  E.seeKeep(S, k.id); assert.equal(S.keeps[0].seen, 1);
  assert.ok(S.ach && Object.keys(S.ach).length > 10);
  const r = E.load(JSON.stringify(S));
  assert.deepEqual(r.keeps, S.keeps); assert.equal(r.program.auto, true);
});
test('a restart keeps XP, level and achievements, and counts the old run', () => {
  const S = start({ char: false });
  for (let d = 1; d <= 5; d++) play(S, d);
  const xp = S.xp, ach = Object.keys(S.ach).length, tasks = E.counts(S, on(S, 5, 20)).tasks;
  const now = on(S, 6);                                                  // taken before the restart: afterwards Day 1 is this day
  E.restart(S, now);
  assert.equal(E.today(S, now), 1);
  assert.equal(S.program.start, E.addDays(START, 5));
  assert.deepEqual(S.days, {});
  assert.equal(S.xp, xp);
  assert.equal(Object.keys(S.ach).length, ach);
  assert.equal(E.counts(S, now).tasks, tasks, 'what was done still counts toward achievements');
  assert.equal(S.past[0].why, 'restart');
  assert.equal(E.tasksOn(S, 1).length <= 3, true, 'and Day 1 is light again');
});
test('a new program after a finished one keeps the person, not the days', () => {
  const S = start({ char: true });
  for (let d = 1; d <= 3; d++) play(S, d);
  const xp = S.xp, gear = S.hero.gear.slice();
  E.begin(S, Object.assign({}, QUIZ, { pace: 2 }), ['water', 'read', 'run'], { hard: true }, on(S, 4));
  assert.equal(S.program.tasks.length, 3);
  assert.equal(S.program.hard, true);
  assert.deepEqual(S.days, {});
  assert.equal(S.xp, xp);
  assert.deepEqual(S.hero.gear, gear);
  assert.equal(S.past.length, 1);
});

// ---------- the save ----------
test('a save survives being written and read, and anything else is turned away', () => {
  const S = start();
  for (let d = 1; d <= 4; d++) play(S, d);
  const back = E.load(JSON.stringify(S));
  assert.deepEqual(back, JSON.parse(JSON.stringify(S)));
  assert.deepEqual(E.load(JSON.stringify(E.backup(S, on(S, 4, 20)))), JSON.parse(JSON.stringify(S)), 'a backup file opens the same way');
  for (const bad of ['', 'null', '[]', '{}', 'not json', '{"app":"other","v":1}', JSON.stringify(Object.assign({}, S, { v: 99 })), JSON.stringify(Object.assign({}, S, { program: { tasks: 'x' } }))]) assert.equal(E.load(bad), null, bad.slice(0, 30));
  const old = JSON.parse(JSON.stringify(S)); delete old.tools; delete old.settings.voice; delete old.settings.face; delete old.friends;
  const up = E.load(old);
  assert.deepEqual(up.tools, E.fresh(1).tools);
  assert.equal(up.settings.voice, true);
  assert.equal(up.settings.voiceWho, 'f', 'a save from before the recorded voices gets the first of them');
  for (const [had, gets] of [['m', 'm'], ['device', 'device'], ['f', 'f'], ['someone', 'f'], [7, 'f']]) assert.equal(E.load(JSON.stringify(Object.assign({}, S, { settings: Object.assign({}, S.settings, { voiceWho: had }) }))).settings.voiceWho, gets);
  assert.equal(up.settings.face, 1, 'a save from before the heroes gets the first hero');
  for (const [had, gets] of [[4, 4], [12, 12], [13, 12], [0, 1], ['3', 3], ['x', 1], [2.6, 3]]) assert.equal(E.load(JSON.stringify(Object.assign({}, S, { settings: Object.assign({}, S.settings, { face: had }) }))).settings.face, gets);
  assert.deepEqual(up.friends, []);
});

// ---------- ten weeks: the shape of an arc, and saves from before it ----------
test('a road is ten chapters of six steps and a boss, and the app can say where a day stands on it', () => {
  assert.equal(LEN, 70); assert.equal(E.CHAPTERS, 10); assert.equal(E.PLACES, 7); assert.equal(E.WEEKS, 10);
  const S = start();
  assert.ok(E.onRoad(S.program)); assert.deepEqual(S.program.ch, [1]);
  assert.deepEqual(E.bosses(S, 1).map(b => [b.n, b.st]), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => [n, 'next']));
  for (let d = 1; d <= LEN; d++) {                                      // a clean road: every day kept, every boss beaten at once
    E.settle(S, on(S, d, 5));
    const w = E.place(S, d), c = Math.ceil(d / 7), i = (d - 1) % 7;
    assert.deepEqual([w.road, w.chapter, w.chapters, w.at, w.left, w.step, w.steps, w.boss.n, w.atBoss], [true, c, 10, i + 1, 6 - i, d, 70, c, i === 6], 'Day ' + d);
    assert.equal(E.foe(S, d).boss, i === 6, 'Day ' + d);
    assert.equal(E.choice(S, on(S, d, 6)), null, 'nothing to choose while the road runs');
    const ev = play(S, d);
    assert.equal(types(ev).includes('graduate'), d === LEN, 'Day ' + d);
    assert.equal(S.program.len, LEN, 'a kept day never moves the end');
  }
  assert.equal(S.hero.bosses, 10); assert.equal(S.program.grad, E.dateOf(S, LEN));
  assert.deepEqual(E.bosses(S, LEN).map(b => [b.st, b.day]), [7, 14, 21, 28, 35, 42, 49, 56, 63, 70].map(d => ['won', d]));
  assert.equal(E.choice(S, on(S, LEN, 21)), 'last', 'the day the tenth boss falls is the last day');
  assert.equal(S.keeps[0].len, LEN); assert.equal(S.keeps[0].kept, LEN);
  assert.deepEqual(E.ratings(S, 'bare'), E.ratings(S, 'top'), 'a clean road gives all it can');
  assert.ok(S.ach.d66 && S.ach.d50 && S.ach.d7);
  const H = start({ char: false }); playArc(H, 2); E.settle(H, on(H, LEN + 1, 6));
  assert.equal(H.program.hold, true); assert.equal(E.onRoad(H.program), false);
  const h = E.place(H, 9);
  assert.deepEqual([h.road, h.week, h.weeks, h.boss, h.left], [false, 2, 10, null, null], 'a Hold has weeks and no boss');
  assert.deepEqual(E.bosses(H, 9), []);
});
test('a kept day is a step, and a day that is not kept is a day the road waits', () => {
  const S = start({ char: false });
  play(S, 1); play(S, 2);
  play(S, 3, 1);                                                        // one task: the day is not kept
  E.settle(S, on(S, 4, 5));
  assert.equal(E.road(S, 3).step, 3); assert.equal(E.road(S, 4).step, 3, 'still on the third step');
  assert.equal(S.program.len, LEN + 1, 'and the end of the road is a day further');
  play(S, 4);                                                           // a whole board: yesterday is mended
  assert.equal(E.kept(S, 3), true); assert.equal(E.streak(S, 4), 4, 'the streak keeps its own rules');
  assert.equal(E.road(S, 5).step, 4, 'a mended day holds the streak and is no step');
  const ev = E.settle(S, on(S, 7, 5));                                  // two days with nothing done
  assert.deepEqual(ev.filter(e => e.type === 'missed').map(e => e.day), [5, 6]);
  assert.equal(E.road(S, 7).step, 4); assert.equal(S.program.len, LEN + 3);
  assert.equal(S.program.resets, 0); assert.equal(Object.keys(S.days).length, 6, 'nothing is taken away');
  assert.equal(E.target(E.task(S, 'water'), 7), E.task(S, 'water').from, 'and no goal has moved');
  // The road has no last day: on day 70 of the calendar it simply goes on.
  for (let d = 7; d <= LEN + 3; d++) { const e = play(S, d, 2); assert.equal(types(e).includes('arc'), false); assert.equal(types(e).includes('graduate'), d === LEN + 3, 'Day ' + d); }
  assert.equal(S.program.arc, 1); assert.equal(S.program.len, LEN + 3); assert.equal(E.made(S, LEN + 3), LEN);
  assert.equal(S.keeps[0].len, LEN + 3); assert.equal(S.keeps[0].kept, LEN + 1, 'seventy steps and a mended day');
  assert.equal(E.choice(S, on(S, LEN + 3, 21)), 'last');
  const next = E.settle(S, on(S, LEN + 4, 6)).find(e => e.type === 'arc');
  assert.ok(next && next.hold && S.program.arc === 2, 'then the Hold begins');
});
test('a boss that is not beaten stays, keeps its wounds and tires: every kept day is another try', () => {
  const S = start();
  for (let d = 1; d <= 6; d++) play(S, d, 2);                           // six thin days
  E.settle(S, on(S, 7, 5));
  let r = E.road(S, 7);
  assert.deepEqual([r.atBoss, r.tries, r.mark, r.step], [true, 0, .7, 7]);
  assert.equal(types(play(S, 7, 2)).includes('kill'), false, 'two tasks a day is far from seven tenths of the chapter');
  const hp7 = E.battle(S, 7).hp;
  let ev = E.settle(S, on(S, 8, 5));
  assert.deepEqual(ev.filter(e => e.type === 'stands').map(e => [e.day, e.foe.n, e.tries, e.mark]), [[7, 1, 1, .67]]);
  assert.equal(types(ev).includes('escaped'), false, 'a boss does not get away');
  r = E.road(S, 8);
  assert.deepEqual([r.atBoss, r.tries, r.mark, r.step, r.chapter], [true, 1, .67, 7, 1]);
  assert.equal(E.foe(S, 8).n, 1); assert.equal(S.program.len, LEN + 1);
  assert.ok(E.battle(S, 8).hp < hp7, 'it asks less, and yesterday’s work still counts');
  for (const t of S.program.tasks) if (t.from != null) assert.equal(E.target(t, 8), t.from, 'no goal steps up while it stands');
  play(S, 8, 1);                                                        // a day that is not kept is no try
  ev = E.settle(S, on(S, 9, 5));
  assert.equal(types(ev).includes('stands'), false); assert.equal(E.road(S, 9).tries, 1);
  const hps = []; let d = 9;
  for (; !S.hero.bosses && d < 40; d++) { ev = play(S, d, 2); hps.push(E.battle(S, d).hp); }
  assert.equal(S.hero.bosses, 1, 'it falls in the end: ' + hps.join(' '));
  for (let i = 1; i < hps.length; i++) assert.ok(hps[i] < hps[i - 1], 'weaker every day: ' + hps.join(' '));
  const kill = ev.find(e => e.type === 'kill');
  assert.ok(kill.foe.boss && kill.tries === E.road(S, d - 1).tries && kill.tries >= 2);
  assert.deepEqual(ev.filter(e => e.type === 'chapter').map(e => [e.n, e.day]), [[2, d - 1]]);
  r = E.road(S, d);
  assert.deepEqual([r.chapter, r.at, r.step, r.tries, r.mark], [2, 1, 8, 0, .7]);
  const water = E.task(S, 'water');
  assert.equal(E.target(water, d - 1), water.from); assert.ok(E.target(water, d) > water.from, 'the goals step up the day after it falls');
  assert.equal(E.bosses(S, d)[0].st, 'won'); assert.equal(E.bosses(S, d)[0].day, d - 1);
  // The mark never falls below two fifths, however long it stands.
  const T = start(); for (let x = 1; x <= 6; x++) play(T, x, 2);
  for (let x = 7; x <= 30; x++) { E.settle(T, on(T, x, 5)); const t2 = E.tasksOn(T, x).slice().sort((p, q) => p.diff - q.diff).slice(0, 2); for (const t of t2) E.complete(T, t.id, on(T, x, 9)); if (T.hero.bosses) break; assert.ok(E.road(T, x).mark >= .4); }
  // And a whole board on the day of a try can be the blow that was missing.
  const U = start(); for (let x = 1; x <= 6; x++) play(U, x, 3);
  play(U, 7, 2); assert.equal(U.hero.bosses, 0);
  let x = 8; for (; !U.hero.bosses && x < 20; x++) play(U, x);
  assert.ok(U.hero.bosses === 1 && x <= 11, 'whole boards bring it down within days: day ' + (x - 1));
});
test('skipping every weekend, the road is walked in fourteen weeks and no boss is lost', () => {
  const S = start();                                                    // begins on a Thursday
  let last = 0;
  for (let d = 1; d <= 120 && !S.program.grad; d++) {
    const wd = E.weekdayOf(S, d);
    if (wd === 0 || wd === 6) continue;
    const ev = play(S, d); last = d;
    for (const e of ev.filter(x => x.type === 'kill' && x.foe.boss)) assert.equal(e.tries, 0, 'boss ' + e.foe.n + ' falls at the first try');
    assert.equal(types(ev).includes('back'), false, 'two days off are no stretch away');
  }
  assert.equal(last, 98, 'seventy weekdays from a Thursday');
  assert.equal(S.hero.bosses, 10); assert.equal(S.program.len, 98); assert.equal(S.program.arc, 1);
  assert.deepEqual(E.ratings(S, 'bare'), E.ratings(S, 'top'), 'whole boards on every step: the road gave all it can');
  assert.equal(S.keeps[0].len, 98); assert.equal(S.keeps[0].kept, LEN + 14, 'seventy steps, and a Sunday mended by every Monday');
});
test('without Character Mode a chapter ends with its seventh step', () => {
  const S = start({ char: false });
  for (let d = 1; d <= 6; d++) assert.equal(types(play(S, d, 2)).includes('chapter'), false);
  assert.equal(types(play(S, 7, 1)).includes('chapter'), false, 'the day must be kept');
  const ev = play(S, 7, 2);
  assert.deepEqual(ev.filter(e => e.type === 'chapter').map(e => e.n), [2]);
  assert.equal(types(ev).includes('kill'), false); assert.equal(S.hero.bosses, 0);
  assert.deepEqual(S.program.ch, [1, 8]);
  assert.equal(types(E.undo(S, E.tasksOn(S, 7)[0].id, on(S, 7, 12))).includes('chapter'), false);
  assert.deepEqual(S.program.ch, [1, 8], 'a chapter that ended stays ended');
});
test('Hard Mode on a road: the second missed day starts the road over at its first step', () => {
  const S = start({ hard: true });
  for (let d = 1; d <= 9; d++) play(S, d);
  assert.deepEqual(S.program.ch, [1, 8]);
  const water = E.task(S, 'water'); assert.ok(E.target(water, 9) > water.from);
  play(S, 11); assert.equal(S.program.pass, 10, 'the first miss takes the pass');
  const ev = E.settle(S, on(S, 13, 5));
  assert.ok(types(ev).includes('reset'));
  assert.deepEqual(S.program.ch, [1]); assert.equal(S.program.len, LEN);
  for (const t of S.program.tasks) assert.deepEqual(t.up, []);
  assert.equal(E.road(S, 1).step, 1); assert.equal(E.target(E.task(S, 'water'), 1), water.from);
});
test('days away are taken out of a road, and its end follows the days that are left', () => {
  const S = start({ char: false });
  for (let d = 1; d <= 5; d++) play(S, d);
  play(S, 6, 1);
  E.settle(S, at(E.addDays(START, 7), 9));                              // opened two days later, nothing done
  assert.equal(S.program.settled, 7); assert.equal(S.program.len, LEN + 2, 'two closed days without a step');
  const ev = E.settle(S, at(E.addDays(START, 10), 9));                  // and again three days after that: a stretch away
  assert.ok(types(ev).includes('back'));
  assert.equal(E.today(S, at(E.addDays(START, 10), 9)), 7, 'the arc goes on from the day after the last one played');
  assert.equal(S.program.len, LEN + 1, 'only the played day that made no step is still counted');
  assert.equal(E.road(S, 7).step, 6);
  play(S, 7); assert.equal(E.road(S, 8).step, 7);
});
test('a habit added on the road joins on the rung its chapter stands on', () => {
  const S = start();
  for (let d = 1; d <= 14; d++) play(S, d);
  E.settle(S, on(S, 15, 5));
  const t = E.addTask(S, 'squats', on(S, 15, 9));
  assert.deepEqual(t.up, [15, 15]); assert.equal(E.rung(t, 15), 2);
  assert.ok(E.target(t, 15) > t.from && E.target(t, 15) < t.to);
  assert.equal(E.rung(E.task(S, 'water'), 15), 2);
  const back = E.load(JSON.stringify(S));
  assert.deepEqual(back, JSON.parse(JSON.stringify(S)), 'a road is saved and read back as it is');
  const bare = JSON.parse(JSON.stringify(S)); for (const x of bare.program.tasks) delete x.up;
  assert.deepEqual(E.load(JSON.stringify(bare)).program.tasks.map(x => x.up), S.program.tasks.map(x => x.up), 'and a ladder that went missing is put back from the chapters');
});
test('a save from before the road is carried over: the arc becomes a road where it stands, the marks move, nothing is paid twice', () => {
  const S = calendar(start({ char: false }), 66);                       // an arc as the first form of the app made them
  for (let d = 1; d <= 40; d++) play(S, d, 2);
  const old = JSON.parse(JSON.stringify(S));
  old.v = 1;
  old.program.marks = { 7: 1, 14: 1, 33: 1 }; old.marks = { 7: 1, 14: 1, 33: 1, 66: 1, 100: 1, 132: 1, 365: 1, 50: 1 };
  const up = E.load(JSON.stringify(old));
  assert.equal(up.v, 3);
  assert.deepEqual(up.program.ch, [1, 8, 15, 22, 29, 36], 'the five weeks behind it are chapters walked');
  assert.deepEqual([E.road(up, 40).chapter, E.road(up, 40).at, E.road(up, 40).step], [6, 5, 40], 'and the days kept this week are steps of the sixth');
  assert.equal(up.program.len, LEN, 'seventy steps: thirty more after today');
  assert.deepEqual(up.program.marks, { 7: 1, 14: 1, 35: 1 });
  assert.deepEqual(up.marks, { 7: 1, 14: 1, 35: 1, 70: 1, 100: 1, 140: 1, 365: 1 }, 'half an arc, an arc and two arcs, and what was never a mark is gone');
  assert.deepEqual(up.days, JSON.parse(JSON.stringify(S.days)), 'the days played are untouched');
  for (const t of S.program.tasks) for (let d = 1; d <= 42; d++) assert.equal(E.target(E.task(up, t.id), d), E.target(t, d), 'no goal moves on the day of the update: ' + t.id + ' day ' + d);
  assert.deepEqual(E.ratings(up, 'day1'), E.ratings(S, 'day1'));
  for (const w of ['now', 'top']) for (const st of D.STATS) assert.ok(Math.abs(E.ratings(up, w)[st.id] - E.ratings(S, w)[st.id]) <= 2, 'a bar moves by two points at most (' + w + ' ' + st.id + ')');
  assert.deepEqual(E.load(JSON.stringify(up)), up, 'and it is carried over once');
  let paid = [];
  for (let d = 41; d <= LEN; d++) paid = paid.concat(play(up, d, 2).filter(e => e.type === 'milestone'));
  assert.deepEqual(paid.map(e => [e.n, e.xp]), [[70, 0]], 'the mark of a whole arc was paid as 66 and is not paid again');
  assert.equal(up.program.grad, E.dateOf(up, LEN), 'the road is walked on its seventieth step');
  assert.ok(up.ach.d66);
  assert.equal(up.keeps[0].len, LEN);
  // A save of the ten-week form with no arc running is taken as it is: 33 and 66 are no marks in it.
  const now = JSON.parse(JSON.stringify(start({ char: false }))); now.v = 2; now.marks = { 33: 1, 66: 1, 100: 1 };
  assert.deepEqual(E.load(JSON.stringify(now)).marks, { 100: 1 });
  assert.equal(E.load(JSON.stringify(now)).program.len, LEN);
});
test('a save of the ten-week form becomes a road where it stands: bosses beaten stay beaten, one that got away stays gone', () => {
  const S = calendar(start());                                          // by the calendar: a rung a week, a boss every seventh day
  for (let d = 1; d <= 23; d++) play(S, d, d >= 8 && d <= 14 ? 2 : d === 18 ? 0 : undefined);
  assert.equal(S.hero.bosses, 2, 'the boss of the thin second week got away');
  const old = JSON.parse(JSON.stringify(S)); old.v = 2;
  const up = E.load(JSON.stringify(old));
  assert.equal(up.v, 3);
  assert.deepEqual(up.program.ch, [1, 8, 15, 22]);
  assert.deepEqual(E.bosses(up, 23).map(b => b.st), ['won', 'lost', 'won', 'next', 'next', 'next', 'next', 'next', 'next', 'next']);
  assert.deepEqual(E.bosses(up, 23).slice(0, 3).map(b => b.day), [7, 14, 21]);
  for (const d of [7, 14, 21]) assert.equal(E.foe(up, d).boss, true, 'the days behind show what stood on them: ' + d);
  assert.deepEqual([E.road(up, 23).chapter, E.road(up, 23).at, E.road(up, 23).step], [4, 2, 23]);
  assert.equal(up.program.len, LEN);
  for (const t of S.program.tasks) for (let d = 1; d <= 28; d++) assert.equal(E.target(E.task(up, t.id), d), E.target(t, d), t.id + ' day ' + d);
  for (const w of ['day1', 'now', 'top']) assert.deepEqual(E.ratings(up, w), E.ratings(S, w), 'the bars do not move on the day of the update: ' + w);
  assert.equal(up.xp, S.xp); assert.equal(up.hero.bosses, 2);
  for (let d = 24; d <= 27; d++) play(up, d);
  assert.equal(E.foe(up, 28).boss, true);
  assert.ok(play(up, 28).some(e => e.type === 'kill' && e.foe.n === 4), 'and the fourth boss stands where the fourth week ends');
  assert.deepEqual(up.program.ch, [1, 8, 15, 22, 29]);
  // A Hold is no road, before or after.
  const H = calendar(start({ char: false })); playArc(H, 2); E.settle(H, on(H, LEN + 1, 6));
  const h = JSON.parse(JSON.stringify(H)); h.v = 2;
  assert.equal(E.load(JSON.stringify(h)).program.ch, null);
});
test('an arc graduated at 66 days stays over, keeps its keepsake, and the next arc is a road', () => {
  const S = calendar(start(), 66);
  for (let d = 1; d <= 66; d++) play(S, d);
  assert.equal(S.program.grad, E.dateOf(S, 66));
  assert.equal(E.foe(S, 66).boss, true); assert.equal(E.foe(S, 66).n, 10);
  const old = JSON.parse(JSON.stringify(S));
  old.v = 1; delete old.keeps[0].len;
  old.program.marks = { 7: 1, 14: 1, 33: 1, 66: 1 }; old.marks = { 7: 1, 14: 1, 33: 1, 66: 1 };
  const up = E.load(JSON.stringify(old));
  assert.equal(up.program.len, 66, 'its last day stays its last day');
  assert.equal(up.program.ch, null, 'and it ends by the calendar it was begun on');
  assert.equal(up.keeps[0].len, 66); assert.equal(up.keeps[0].kept, 66);
  assert.equal(E.choice(up, on(up, 66, 21)), 'last');
  assert.deepEqual(up.marks, { 7: 1, 14: 1, 35: 1, 70: 1 });
  assert.deepEqual(E.bosses(up, 66).map(b => b.day), [7, 14, 21, 28, 35, 42, 49, 56, 63, 66]);
  // Opened three days later, in Hard Mode too, the streak and the days are where they were: the next arc began by itself.
  for (const hard of [false, true]) {
    const late = JSON.parse(JSON.stringify(old)); late.program.hard = hard;
    const L = E.load(JSON.stringify(late)), ev = E.settle(L, on(L, 69, 9));
    assert.ok(!types(ev).includes('reset'), 'no reset (Hard Mode ' + hard + ')');
    assert.equal(L.program.arc, 2); assert.equal(L.program.hold, true); assert.equal(L.program.len, LEN);
    assert.equal(L.program.carry, 66);
  }
  assert.equal(E.choose(up, { hold: false }, on(up, 66, 21)).length, 1);
  const ev = E.settle(up, on(up, 67, 6)), arc = ev.find(e => e.type === 'arc');
  assert.ok(arc && arc.carry === 66 && !arc.hold, JSON.stringify(arc));
  assert.equal(up.program.len, LEN); assert.equal(up.program.arc, 2);
  assert.deepEqual(up.program.ch, [1], 'the Climb is a road');
  for (const t of up.program.tasks) assert.deepEqual(t.up, []);
  // The streak walks on: 67, 68, 69, 70. Day 70 of the streak was paid as 66 and is not paid again; 100 is.
  let paid = [];
  for (let d = 1; d <= 34; d++) paid = paid.concat(play(up, d, 2).filter(e => e.type === 'milestone'));
  assert.deepEqual(paid.map(e => [e.n, e.xp]), [[70, 0], [100, 250]]);
});
test('a keepsake remembers how long its arc was, and a run that starts again is a whole new road', () => {
  const S = start({ char: false });
  playArc(S, 2);
  assert.equal(S.keeps[0].len, LEN);
  assert.equal(E.load(JSON.stringify(S)).keeps[0].len, LEN);
  const R = calendar(start(), 66);
  for (let d = 1; d <= 66; d++) play(R, d, 2);
  assert.ok(R.program.grad);
  E.restart(R, on(R, 66, 22));
  assert.equal(R.program.len, LEN); assert.equal(R.program.grad, null);
  assert.deepEqual(R.program.ch, [1]);
});
test('a friend code from before the new prefix is still read', () => {
  const S = start({ char: false }); play(S, 1);
  const code = E.myCode(S, on(S, 1, 20));
  assert.equal(E.readCode('A66-' + code.slice(4)).name, 'Tester');
  assert.equal(E.readCode('X66-' + code.slice(4)), null);
});

// ---------- what must never break a player's trust ----------
test('a program begun in the evening cannot lose its Day 1', () => {
  for (const hour of [22.5, 25.5]) {                                     // 22:30, and 1:30 after midnight (still Day 1 until 4:00)
    const S = E.fresh(7); E.begin(S, QUIZ, HABITS, { hard: true }, at(START, hour));
    assert.equal(S.program.late, true, 'begun at ' + hour);
    const ev = play(S, 2);
    assert.ok(!types(ev).includes('missed') && !types(ev).includes('pass'), 'nothing is lost: ' + types(ev).join(', '));
    assert.equal(E.kept(S, 1), null);
    assert.equal(S.program.pass, 0, 'the Hard Mode pass is still there');
    assert.equal(E.streak(S, 2), 1);
  }
  const S = E.fresh(7); E.begin(S, QUIZ, HABITS, {}, at(START, 21));
  E.tasksOn(S, 1).slice(0, 2).forEach((t, i) => E.complete(S, t.id, at(START, 21.5 + i * .1)));
  assert.equal(E.kept(S, 1), true, 'two tasks done that night still count');
  play(S, 2);
  assert.equal(E.streak(S, 2), 2);
  assert.equal(start().program.late, false, 'a morning start is an ordinary Day 1');
  const wakeDay = S => E.task(S, S.program.tasks.find(x => x.habit === 'wake').id).start || 1;
  assert.equal(wakeDay(start({}, ['wake', 'pushups', 'run', 'cold'])), 1);
  const night = E.fresh(7); E.begin(night, QUIZ, ['wake', 'pushups', 'run', 'cold'], {}, at(START, 23));
  assert.ok(wakeDay(night) > 1, 'no "Wake up by" on a board opened at night');
});
test('an edit to a task applies from today and leaves the days before it alone', () => {
  const S = start({ char: false });
  for (let d = 1; d <= 20; d++) play(S, d, 2);
  E.settle(S, on(S, 21, 5));
  const daily = S.program.tasks.find(t => t.freq === 7 && (t.start || 1) === 1);
  const plans = [], streak0 = E.streak(S, 21);
  for (let d = 1; d <= 20; d++) plans.push(E.tasksOn(S, d).map(t => t.id));
  E.editTask(S, daily.id, { freq: 3, days: [1, 3, 5], diff: 3 }, on(S, 21, 6));
  for (let d = 1; d <= 20; d++) assert.deepEqual(E.tasksOn(S, d).map(t => t.id), plans[d - 1], 'Day ' + d + ' keeps its plan');
  assert.equal(E.streak(S, 21), streak0);
  assert.equal(E.task(S, daily.id).freq, 3);
  assert.equal(E.tasksOn(S, 21).some(t => t.id === daily.id), [1, 3, 5].includes(E.weekdayOf(S, 21)), 'from today the new plan holds');
  E.editTask(S, daily.id, { diff: 1 }, on(S, 21, 7));                    // a second edit on the same day keeps one record of the old plan
  assert.equal(E.task(S, daily.id).was.length, 1);
  const back = E.load(JSON.stringify(S));
  assert.equal(E.streak(back, 21), streak0, 'and the old plans are saved');
  const r0 = E.overall(E.ratings(S, 'now'));                             // making every task Hard cannot raise what was already earned
  for (const x of S.program.tasks) E.editTask(S, x.id, { diff: 3 }, on(S, 21, 8));
  assert.ok(E.overall(E.ratings(S, 'now')) <= r0);
});
test('the Raise idea has a ceiling and comes at most twice for a task', () => {
  const S = start({ pace: 2, char: false }, ['water', 'pushups', 'run', 'read']);
  let raised = 0;
  for (let d = 1; d <= LEN; d++) {
    play(S, d);
    for (const s of E.suggestions(S, d)) if (s.kind === 'raise') { E.takeSuggestion(S, s, on(S, d, 21)); raised++; assert.ok(!/^Raise [a-z]/.test(s.title), s.title); }
  }
  assert.ok(raised >= 1, 'a perfect player is offered a raise');
  for (const t of S.program.tasks) {
    assert.ok((t.ups || 0) <= 2, t.habit + ' raised ' + t.ups + ' times');
    const h = E.H(t), cap = Math.max(Math.max.apply(null, h.to) * 1.2, D.HERO_TO[t.habit] || 0);
    if (h.to) assert.ok(t.to <= cap + 1e-9, t.habit + ' went to ' + t.to);
  }
  assert.ok(S.program.tasks.find(t => t.habit === 'water').to <= 3.5);
});
test('a long absence waits for the player instead of running out, without the Day achievements', () => {
  for (const hard of [false, true]) {
    const S = start({ char: false, hard });
    for (let d = 1; d <= 3; d++) play(S, d);
    const back = E.addDays(START, 99), ev = E.settle(S, at(back));
    for (const id of ['d7', 'd14', 'd33', 'd50', 'd66']) assert.equal(S.ach[id], undefined, id + ' (Hard Mode ' + hard + ')');
    if (!hard) {
      assert.ok(!types(ev).includes('finished') && !types(ev).includes('missed'), types(ev).join(', '));
      assert.deepEqual(ev.filter(e => e.type === 'back').map(e => e.day), [4], 'the arc goes on from the day after the last one played');
      assert.equal(E.today(S, at(back)), 4);
      assert.equal(E.lastActive(S), 3);
      E.begin(S, QUIZ, HABITS, {}, at(back, 10));
      assert.equal(S.past[S.past.length - 1].day, 4, 'Earlier runs says Day 4, not the last day');
    } else assert.ok(types(ev).includes('reset') && !types(ev).includes('finished'), types(ev).join(', '));
  }
});
test('a Hard Mode run that starts over after its last day gets its own finale later', () => {
  const S = start({ char: false, hard: true });
  for (let d = 1; d <= 60; d++) play(S, d, 2);
  const ev = E.settle(S, on(S, 70));
  assert.ok(types(ev).includes('reset'), types(ev).join(', '));
  assert.ok(!types(ev).includes('finished'), 'no finale for a run that just started over');
  assert.equal(S.program.finished, null);
  assert.equal(S.past[S.past.length - 1].day, 60, 'the run ended where it was played, not on the last day');
  for (let d = 1; d <= LEN - 1; d++) play(S, d, 2);
  assert.equal(play(S, LEN, 2).filter(e => e.type === 'graduate').length, 1);
  const end = E.settle(S, on(S, LEN + 1)).filter(e => e.type === 'arc');
  assert.equal(end.length, 1);
  assert.equal(end[0].was.quiet, false);
  assert.equal(S.program.hard, true, 'Hard Mode comes along into the Hold');
  assert.equal(E.canPause(S, on(S, 1)), false);
});
test('the journal of a run that ends is kept, with its own photos', () => {
  const S = start({ char: false });
  for (let d = 1; d <= 5; d++) { play(S, d); E.setMood(S, 1 + (d % 5), on(S, d, 21)); if (d !== 3) E.setNote(S, 'Day ' + d + ' went fine.', on(S, d, 21.5)); }
  S.days[2].photo = 1;
  const id = S.program.id;
  E.restart(S, on(S, 6));
  const run = S.past[S.past.length - 1];
  assert.equal(run.id, id);
  assert.equal(run.day, 6, 'a run the player ends reached the day it was ended on');
  assert.notEqual(S.program.id, id, 'the new run keeps its photos apart');
  assert.deepEqual(run.journal.map(j => j.d), [1, 2, 3, 4, 5]);
  assert.equal(run.journal[0].note, 'Day 1 went fine.');
  assert.equal(run.journal[2].note, '');
  assert.equal(run.journal[1].photo, 1);
  assert.ok(run.journal.every(j => j.mood > 0 && j.of > 0 && j.done === j.of && j.date === E.addDays(START, j.d - 1)));
  assert.deepEqual(S.days, {});
  const S2 = start({ char: false, hard: true });                         // a Hard Mode fall keeps it the same way
  for (let d = 1; d <= 3; d++) { play(S2, d, d === 1 ? 2 : 0); E.setNote(S2, 'note ' + d, on(S2, d, 22)); }
  E.settle(S2, on(S2, 4));                                               // Day 2 used the pass, Day 3 starts the run over
  assert.equal(S2.past.length, 1);
  assert.deepEqual(S2.past[0].journal.map(j => j.note), ['note 1', 'note 2', 'note 3']);
  assert.deepEqual(E.load(JSON.stringify(S2)).past, JSON.parse(JSON.stringify(S2.past)), 'and saved');
});
test('a backup made by hand is cleaned field by field, or turned away', () => {
  const S = start();
  for (let d = 1; d <= 3; d++) play(S, d);
  E.restart(S, on(S, 4));
  const bad = JSON.parse(JSON.stringify(S)), tag = '<img src=x onerror=alert(1)>';
  bad.xp = 'NaN'; bad.best = -5; bad.name = tag + 'x'.repeat(50);
  bad.program.tasks[0].art = '"><b>'; bad.program.tasks[1].days = 'monday';
  bad.past[0].why = tag; bad.past[0].day = tag; bad.past[0].journal = [{ d: 2, date: tag, note: tag }];
  bad.friends = [{ name: tag, day: tag, streak: '9', level: {}, xp: 1, tier: tag, uid: tag, recent: 'x' }];
  bad.days = { 1: { t: { [S.program.tasks[0].id]: { done: 'yes', v: 1e400 } }, mood: 99, note: 7 }, x: 'y' };
  const text = JSON.stringify(bad).replace('"xp":"NaN"', '"xp":1e999'), s = E.load(text);
  assert.ok(s && s.program, 'a damaged backup still opens');
  assert.ok(Number.isFinite(s.xp) && s.xp >= 0 && s.xp <= 1e9, 'xp ' + s.xp);
  assert.ok(s.best >= 0 && s.name.length <= 20);
  for (const t of s.program.tasks) { assert.ok(/^[\w.:-]+$/.test(t.id), t.id); assert.ok(Array.isArray(t.days)); assert.ok(!t.art || /^[a-z0-9-]+$/.test(t.art), t.art); }
  assert.ok(['new', 'hard', 'restart'].includes(s.past[0].why) && Number.isFinite(s.past[0].day));
  assert.equal(s.past[0].journal[0].date, '');
  for (const f of s.friends) { for (const k of ['day', 'streak', 'level', 'uid']) assert.ok(Number.isFinite(f[k]), k + ' ' + f[k]); assert.ok(Array.isArray(f.recent)); }
  assert.ok(s.days[1].mood <= 5 && typeof s.days[1].note === 'string' && !('x' in s.days));
  assert.doesNotThrow(() => { E.settle(s, on(s, 9)); E.level(s.xp); E.ratings(s, 'now'); E.counts(s, on(s, 9)); });
  const raw = JSON.stringify(s).replace(/"note":"[^"]*"/g, '');           // markup may only survive inside a note, which is escaped on screen
  assert.ok(!/<img|onerror|"><b>/.test(raw.replace(/"name":"[^"]*"/g, '').replace(/"tier":"[^"]*"/g, '')), 'no markup outside the text the screens escape');
  const badId = JSON.parse(JSON.stringify(bad)); badId.program.tasks[0].id = tag;                // an id ends up inside markup: such a backup is turned away
  for (const broken of [badId, Object.assign({}, bad, { program: Object.assign({}, bad.program, { start: tag }) })]) { const r = E.load(JSON.stringify(broken)); assert.ok(!r || !r.program); }
});
test('the sample comes back from a save exactly as it was', () => {
  const S = E.sample(at('2026-11-20', 10));
  assert.deepEqual(E.load(JSON.stringify(S)), JSON.parse(JSON.stringify(S)));
});

// ---------- insight ----------
test('the numbers behind Insight add up', () => {
  const S = E.sample(at('2026-03-18', 10));
  const t = E.today(S, at('2026-03-18', 10));
  assert.equal(t, 14);
  const se = E.series(S, t), ra = E.rates(S, t);
  assert.equal(se.you.length, 14);
  for (let i = 1; i < 14; i++) assert.ok(se.you[i] >= se.you[i - 1] && se.plan[i] >= se.plan[i - 1] && se.you[i] <= se.plan[i]);
  assert.equal(ra.done, se.you[12]);
  assert.equal(ra.total, se.plan[12]);
  for (const w of ra.weekdays) assert.ok(w === null || (w >= 0 && w <= 1));
  assert.ok(ra.best.rate >= ra.worst.rate);
  assert.equal(ra.hours.reduce((a, b) => a + b, 0), ra.done);
  const wk = E.week(S, 'water', t);
  assert.equal(wk.length, 7); assert.equal(wk[6].day, 14);
  for (const s of E.shifts(S, t)) assert.ok(s.name && s.before && s.now);
});

// ---------- the sample journey ----------
test('the sample is a believable Day 14 on any date', () => {
  for (const key of ['2026-03-18', '2026-11-30', '2026-12-01', '2027-01-03', '2028-02-29', '2026-03-29']) {
    const now = at(key, 10), S = E.sample(now);
    assert.equal(E.today(S, now), 14, key);
    assert.equal(S.sample, true);
    assert.ok(E.doneCount(S, 14) >= 1, key + ': something is already done today');
    assert.ok(todo(S, 14).length >= 2, key + ': and something is left to do');
    assert.ok(S.season && S.season.id === key.slice(0, 7), key + ': in the league of this month');
    assert.equal(sumLog(S), S.xp, key);
    assert.ok(E.level(S.xp).n >= 6 && Object.keys(S.ach).length >= 10 && S.hero.kills >= 5, key);
    assert.ok(E.streak(S, 14) >= 3, key);
    const b = E.board(S, now);
    assert.ok(b.joined && b.me.rank >= 1 && b.me.rank <= 40, key);
    assert.deepEqual(JSON.parse(JSON.stringify(E.sample(now))), JSON.parse(JSON.stringify(S)), key + ': the same every time');
    assert.ok(JSON.stringify(S).length < 40000, key + ': ' + JSON.stringify(S).length);
  }
});

// ---------- a long, careless run ----------
test('ten weeks of doing whatever keeps every number in range', () => {
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const hard = seed % 3 === 0, S = E.fresh(seed);
    S.name = 'Soak';
    const pace = seed % 3, quiz = Object.assign({}, QUIZ, { pace, goal: seed % 5 });
    E.begin(S, quiz, E.suggest(quiz), { hard, char: seed % 2 === 0, hero: seed === 4 }, at(START));
    let clock = at(START), i = 0;
    const r = () => E.rnd(seed, i++, 5);
    for (let n = 0; n < 75; n++) {
      clock += E.DAY * (r() < .08 ? 2 : 1);
      E.settle(S, clock);
      const t = E.today(S, clock);
      if (t > S.program.len) break;
      for (const x of E.tasksOn(S, t)) {
        const k = r(), when = clock + Math.floor(r() * 12) * 36e5;
        if (k < .62) E.complete(S, x.id, when); else if (k < .7) E.skip(S, x.id, when);
        else if (k < .8 && E.H(x).kind === 'count') E.addAmount(S, x.id, E.target(x, t) * r() * 1.4, when);
        else if (k < .84) { E.complete(S, x.id, when); E.undo(S, x.id, when + 1000); }
      }
      if (r() < .5) E.setMood(S, 1 + Math.floor(r() * 5), clock);
      if (r() < .4) E.setNote(S, 'note ' + n, clock);
      if (r() < .5) E.drawCard(S, clock);
      if (r() < .3) E.logFocus(S, 25, clock);
      if (r() < .2) E.logFood(S, { n: 'x', k: 300, p: 40 }, clock);
      if (!hard && r() < .06) { const free = Object.keys(D.HABITS).find(h => !S.program.tasks.some(q => q.habit === h)); if (free) E.addTask(S, free, clock); }
      if (!hard && r() < .04 && S.program.tasks.filter(q => !q.end).length > 3) E.removeTask(S, S.program.tasks.filter(q => !q.end)[0].id, clock);
      if (n === 12) E.joinSeason(S, 'Keep going', clock);
      // what must always hold
      const day = Math.min(E.today(S, clock), S.program.len);
      assert.ok(Number.isFinite(S.xp) && S.xp >= 0, 'xp ' + S.xp);
      if (!hard) assert.equal(sumLog(S), S.xp, 'seed ' + seed + ' day ' + day + ': XP and its log agree');
      assert.ok(E.streak(S, day) <= day + (S.program.carry || 0) && E.streak(S, day) <= S.best);
      const now = E.ratings(S, 'now'), top = E.ratings(S, 'top'), base = E.ratings(S, 'day1');
      for (const s of D.STATS) { assert.ok(Number.isInteger(now[s.id]) && now[s.id] >= base[s.id] && now[s.id] <= 99, s.id + ' ' + now[s.id]); assert.ok(top[s.id] >= base[s.id] && top[s.id] <= 99); }
      for (const x of E.tasksOn(S, day)) { const st = E.status(S, day, x); assert.ok(st.pct >= 0 && st.pct <= 1 && ['todo', 'done', 'skip'].includes(st.st)); assert.ok(st.goal == null || st.goal > 0); }
      const b = E.board(S, clock);
      assert.equal(b.rows.length, D.RIVALS.length + 1);
      assert.ok(b.me.xp >= 0 && b.tier.pct >= 0 && b.tier.pct <= 1);
      assert.ok(E.battle(S, day).hp >= 0 && E.battle(S, day).hp <= 100);
      assert.ok(E.readCode(E.myCode(S, clock)));
    }
    const raw = JSON.stringify(S);
    assert.ok(raw.length < 120000, 'the save stays small: ' + raw.length);
    assert.deepEqual(E.load(raw), JSON.parse(raw));
  }
});

// ---------- what the app knows ----------
test('every habit, quote, book and piece of gear is complete', () => {
  for (const id of Object.keys(D.HABITS)) {
    const h = D.HABITS[id];
    assert.ok(h.name && h.art && h.icon && h.why && [1, 2, 3].includes(h.diff) && h.freq >= 1 && h.freq <= 7 && ['check', 'count', 'time'].includes(h.kind), id);
    assert.ok(Object.keys(h.stat).every(s => D.STATS.some(x => x.id === s)), id);
    if (h.kind !== 'check') { assert.equal(h.from.length, 4, id); assert.equal(h.to.length, 4, id); assert.ok(h.round > 0, id); }
    assert.ok(E.title(E.makeTask(id, QUIZ, 1, false), LEN).length > 3, id);
  }
  for (const h of D.HERO) assert.ok(D.HABITS[h] && D.HERO_TO[h]);
  assert.equal(new Set(D.QUOTES.map(q => q.id)).size, D.QUOTES.length);
  for (const q of D.QUOTES) assert.ok(q.text && q.who && q.book && D.STATS.some(s => s.id === q.s), q.text);
  // A card may only name a translator who died more than 70 years ago; any other line is this app's own translation.
  const FREE = ['George Long', 'James Legge', 'T. W. Higginson', 'F. Max Müller'];
  for (const q of D.QUOTES) { const m = /tr\. ([^)]+)/.exec(q.book); if (m) assert.ok(FREE.includes(m[1]), q.book + ': add the translator to the list only if they died before 1955'); }
  for (const who of ['Will Durant', 'Helen Keller']) assert.ok(!D.QUOTES.some(q => q.who === who), who + ' is still in copyright outside the United States');
  // The small print is one text for the app and the site.
  assert.ok(D.LEGAL.privacy.length >= 10 && D.LEGAL.credits.length >= 5);
  for (const [h, ps] of [...D.LEGAL.privacy, ...D.LEGAL.credits]) assert.ok(h && ps.length && ps.every(t => t && !/[<>]/.test(t)), h);
  assert.ok(D.LEGAL.privacyUrl.startsWith(D.LEGAL.site) && D.LEGAL.supportUrl.startsWith(D.LEGAL.site));
  for (const b of D.BOOKS) { assert.equal(b.ideas.length, 5, b.id); assert.ok(b.title && b.who && b.act && b.art, b.id); }
  for (const g of D.GEAR) assert.ok(D.SLOTS.some(s => s.id === g.slot) && D.STATS.some(s => s.id === g.stat) && g.n > 0 && g.tier >= 1 && g.tier <= 4, g.id);
  for (const tier of [1, 2, 3, 4]) assert.ok(D.GEAR.some(g => g.tier === tier), 'gear of tier ' + tier);
  assert.deepEqual(D.BOSSES.map(b => b.day), [7, 14, 21, 28, 35, 42, 49, 56, 63, 70]);
  assert.equal(D.RIVALS.length, 39);
  for (let i = 1; i < D.LEAGUE.length; i++) assert.ok(D.LEAGUE[i].min > D.LEAGUE[i - 1].min);
  for (const q of D.QUIZ) assert.ok(q.q && q.a.length >= 3 && q.a.length <= 5, q.id);
  for (const s of D.CALM) { assert.equal(s.breath.length, 4, s.id); assert.ok(s.min > 0 && s.say.every(x => x[0] < s.min), s.id); }
});

// ---------- after the first arc: Hold or Climb, and coming back ----------
// Plays every day of the arc, two tasks a day (or all of them).
function playArc(S, n) { for (let d = 1; d <= LEN; d++) play(S, d, n); }
test('a choice made on the last day starts the next arc the day after, and the streak comes along', () => {
  const S = start({ char: false });
  playArc(S);
  const last = S.program, goals = {}; for (const t of last.tasks) goals[t.id] = E.target(t, LEN);
  assert.equal(E.choose(S, { hold: false }, on(S, 50)).length, 0, 'not before the last day');
  assert.deepEqual(types(E.choose(S, { hold: false }, on(S, LEN, 20))), ['next']);
  const dayNext = E.addDays(START, LEN), ev = E.settle(S, at(dayNext, 6));
  assert.ok(!types(ev).includes('finished'), 'no dead end');
  const arc = ev.find(e => e.type === 'arc');
  assert.equal(arc.arc, 2); assert.equal(arc.hold, false); assert.equal(arc.carry, LEN); assert.equal(arc.was.kept, LEN);
  const P = S.program;
  assert.equal(P.arc, 2); assert.equal(P.start, dayNext); assert.equal(P.before, LEN); assert.equal(E.today(S, at(dayNext)), 1);
  assert.equal(E.streak(S, 1), LEN, 'the streak stands on the first morning of the new arc');
  assert.equal(S.past[S.past.length - 1].why, 'done'); assert.equal(S.past[S.past.length - 1].day, LEN);
  for (const t of P.tasks) {
    assert.equal(t.start, 1, t.id + ' is open from Day 1');
    if (goals[t.id] == null) continue;
    assert.equal(t.from, goals[t.id], t.id + ' starts where it ended');
    assert.equal(E.target(t, 1), goals[t.id]);
    const h = E.H(t);
    if (h.kind === 'time' || t.habit === 'water') assert.equal(t.to, t.from, t.id + ' holds at a healthy ceiling');
    else { assert.ok(t.to > t.from || t.from >= E.ceiling(t), t.id + ' climbs'); assert.ok(t.to <= E.ceiling(t) + 1e-9, t.id + ' stays under its ceiling'); }
  }
  play(S, 1, 2);
  assert.equal(E.streak(S, 1), LEN + 1);
  assert.equal(S.best, LEN + 1);
  const r = E.load(JSON.stringify(S));
  assert.equal(r.program.arc, 2); assert.equal(r.program.carry, LEN); assert.equal(E.streak(r, 1), LEN + 1);
});
test('without a choice, the day after an arc begins a Hold with the streak, and its first week can still make it a Climb', () => {
  const S = start({ char: false });
  playArc(S, 2);
  const goals = {}; for (const t of S.program.tasks) goals[t.id] = E.target(t, LEN);
  const day = E.addDays(START, LEN + 2), ev = E.settle(S, at(day, 6));   // first opened two days late
  assert.deepEqual(types(ev).filter(x => x === 'finished' || x === 'arc'), ['arc']);
  assert.equal(S.program.start, E.addDays(START, LEN)); assert.equal(S.program.hold, true); assert.equal(S.program.auto, true);
  assert.equal(E.today(S, at(day, 7)), 3);
  assert.equal(E.kept(S, 1), null, 'its first day cannot be missed');
  assert.equal(E.kept(S, 2), null, 'and the next is the free rest day');
  assert.equal(E.streak(S, 3), LEN);
  play(S, 3, 2);
  assert.equal(E.streak(S, 3), LEN + 1);
  assert.equal(E.choose(S, { hold: false, keep: S.program.tasks.slice(0, 2).map(t => t.id) }, on(S, 3, 20)).length, 0, 'at least three habits come along');
  const got = E.choose(S, { hold: false }, on(S, 3, 20)).find(e => e.type === 'arc');
  assert.ok(got && got.here && !got.hold, JSON.stringify(got));
  const P = S.program;
  assert.equal(P.hold, false); assert.equal(P.auto, false); assert.equal(P.arc, 2); assert.equal(P.held, 2);
  assert.equal(E.streak(S, 3), LEN + 1, 'the streak stays');
  assert.equal(E.kept(S, 2), null, 'the days held keep their rest day');
  for (const t of P.tasks) if (goals[t.id] != null) { assert.equal(t.from, goals[t.id]); assert.equal(t.to, E.climbTo(t, t.from)); }
  assert.ok(P.tasks.some(t => t.to > t.from), 'something climbs');
  assert.equal(E.choice(S, on(S, 3, 21)), null);
  // Opened over a week late, the Hold has begun all the same, and a Return takes the days away out.
  const L = start({ char: false });
  playArc(L, 2);
  const late = at(E.addDays(START, LEN + 9), 9), ev2 = E.settle(L, late);
  assert.ok(types(ev2).includes('arc') && types(ev2).includes('back'), types(ev2).join(', '));
  assert.equal(E.today(L, late), 1);
  assert.equal(E.streak(L, 1), 0, 'a stretch away ends the streak');
  assert.equal(L.best, LEN);
});
test('Hold keeps the goals and the bars of the last day, has a free rest day a week and no bosses', () => {
  const S = start({ char: true });
  playArc(S);
  const bars = E.ratings(S, 'bare');
  const keep = S.program.tasks.filter(t => t.habit !== 'journal').map(t => t.id);
  E.choose(S, { hold: true, keep }, on(S, LEN, 20));
  E.settle(S, at(E.addDays(START, LEN), 6));
  const P = S.program;
  assert.equal(P.hold, true);
  assert.ok(!P.tasks.some(t => t.habit === 'journal'), 'a habit left behind stays behind');
  for (const t of P.tasks) if (t.from != null) { assert.equal(t.to, t.from); assert.equal(E.target(t, 1), E.target(t, LEN)); }
  assert.deepEqual(E.ratings(S, 'bare'), bars, 'the bars keep the values of the last day');
  for (let d = 1; d <= LEN; d++) assert.equal(E.foe(S, d).boss, false, 'no boss on Day ' + d);
  play(S, 1, 2); play(S, 2, 2); play(S, 3, 0); play(S, 4, 2);          // Day 3 is the week's rest day
  assert.equal(E.kept(S, 3), null); assert.equal(E.restDay(S, 3), true);
  assert.equal(E.streak(S, 4), LEN + 3);
  play(S, 5, 0); play(S, 6, 2); play(S, 7, 2);                        // a second miss in the same week is a miss
  assert.equal(E.kept(S, 5), false);
  assert.equal(E.streak(S, 7), 2);
  play(S, 8, 0); play(S, 9, 2);                                       // a new week brings a new rest day
  assert.equal(E.kept(S, 8), null);
  assert.equal(E.streak(S, 9), 3);
  const r = E.load(JSON.stringify(S));
  assert.equal(r.program.hold, true); assert.deepEqual(E.ratings(r, 'bare'), bars);
});
test('a Hold arc rolls into the next one by itself, and can turn into a Climb', () => {
  const S = start({ char: false });
  playArc(S, 2);
  E.choose(S, { hold: true }, on(S, LEN, 20));
  E.settle(S, at(E.addDays(START, LEN), 6));
  assert.equal(S.program.auto, false);
  playArc(S, 2);
  const ev = E.settle(S, on(S, LEN + 1, 6));
  const arc = ev.find(e => e.type === 'arc');
  assert.ok(arc && arc.arc === 3 && arc.hold && arc.auto && arc.carry === 2 * LEN, JSON.stringify(arc));
  assert.equal(S.program.week, LEN % 7, 'its 7-day blocks run on from the arc before');
  assert.equal(E.streak(S, 1), 2 * LEN);
  assert.deepEqual(types(E.choose(S, { hold: true }, on(S, 1, 7))).filter(x => x === 'arc'), ['arc'], 'Hold, confirmed');
  play(S, 1, 2); play(S, 2, 2);
  assert.deepEqual(types(E.choose(S, { hold: false }, on(S, 2, 20))), ['next']);
  assert.equal(E.lastDay(S.program), 2);
  E.settle(S, on(S, 3, 6));
  assert.equal(S.program.arc, 4); assert.equal(S.program.hold, false); assert.equal(S.program.before, 2 * LEN + 2);
  assert.equal(E.streak(S, 1), 2 * LEN + 2);
  assert.equal(S.past[S.past.length - 1].day, 2);
  assert.equal(S.keeps.length, 2, 'an arc cut short for a Climb makes no keepsake');
});
test('a single missed day is mended by three quarters of the next board, once a week, never in Hard Mode', () => {
  const S = start({ char: false });
  for (let d = 1; d <= 5; d++) play(S, d, 2);
  play(S, 6, 0);
  let ev = play(S, 7, 1);
  assert.ok(E.mendable(S, 7));
  assert.equal(E.streak(S, 7), 5, 'Day 6 waits for its repair');
  const need = E.mendNeed(S, 7), n = E.tasksOn(S, 7).length;
  assert.equal(need, Math.ceil(n * .75));
  ev = play(S, 7, need);
  assert.equal(E.kept(S, 6), true); assert.equal(E.keptRaw(S, 6), false); assert.equal(E.repaired(S, 6), true);
  assert.equal(E.streak(S, 7), 7);
  assert.deepEqual(ev.filter(e => e.type === 'milestone').map(e => e.n), [7], 'a jump of two still pays the 7-day milestone');
  play(S, 8, 0); play(S, 9, 0); play(S, 10, 2);                         // two days in a row: no repair
  assert.equal(E.kept(S, 8), false);
  assert.equal(E.streak(S, 10), 1);
  play(S, 11, 0); play(S, 12);                                          // a mend in this week (days 8 to 14) ...
  assert.equal(E.kept(S, 11), true);
  play(S, 13, 0); play(S, 14);                                          // ... and no second one
  assert.equal(E.kept(S, 13), false); assert.equal(E.mendable(S, 14), false);
  play(S, 15, 0); play(S, 16);                                          // a new week mends again
  assert.equal(E.kept(S, 15), true);
  const H = start({ char: false, hard: true });
  for (let d = 1; d <= 3; d++) play(H, d, 2);
  play(H, 4, 0); play(H, 5);
  assert.equal(E.kept(H, 4), false, 'Hard Mode stays strict');
  assert.equal(H.program.pass, 4);
});
test('a pause takes days out of the arc: the day, the goals and the streak wait', () => {
  const S = start({ char: false });
  for (let d = 1; d <= 9; d++) play(S, d, 2);
  const t10 = on(S, 10, 7), goal = E.target(E.tasksOn(S, 10)[0], 10);
  play(S, 10, 1);                                                        // one task done, then the day goes wrong
  assert.ok(E.canPause(S, t10));
  assert.equal(E.pause(S, 5, on(S, 10, 12)), true);
  assert.equal(E.paused(S, at(E.addDays(START, 9), 13)), true, 'today is not kept, so the pause starts today');
  const mid = at(E.addDays(START, 11), 12);
  assert.equal(E.today(S, mid), 10);
  E.settle(S, mid);
  assert.deepEqual(E.complete(S, E.tasksOn(S, 10)[1].id, mid).filter(e => e.type === 'done'), [], 'nothing is ticked while paused');
  assert.equal(E.resume(S, mid), false, 'a pause lasts three days at least');
  assert.equal(E.streak(S, 10), 9);
  const after = at(E.addDays(START, 14), 9);
  assert.equal(E.paused(S, after), false);
  assert.equal(E.today(S, after), 10, 'the arc goes on from where it stopped');
  assert.equal(E.dateOf(S, 10), E.addDays(START, 14));
  assert.equal(E.target(E.tasksOn(S, 10)[0], 10), goal);
  assert.equal(E.doneCount(S, 10), 1, 'what was done before the pause waits on the day');
  play(S, 10, 2);
  assert.equal(E.streak(S, 10), 10);
  assert.equal(E.pauseLeft(S), E.PAUSE_ARC - 5);
  // Begun once today is kept, it starts tomorrow; it ends early from its third day; one set today can be called off.
  assert.equal(E.pause(S, 1, on(S, 10, 20)), true);
  assert.equal(E.paused(S, on(S, 10, 21)), false);
  assert.equal(E.resume(S, on(S, 10, 21)), true, 'called off before it began');
  assert.equal(E.pause(S, 9, on(S, 10, 22)), true);
  assert.equal(E.today(S, at(E.addDays(START, 15), 9)), 11);
  assert.equal(E.paused(S, at(E.addDays(START, 15), 9)), true);
  assert.equal(E.resume(S, at(E.addDays(START, 16), 9)), false);
  assert.equal(E.resumeOn(S, at(E.addDays(START, 16), 9)), E.addDays(START, 18));
  assert.equal(E.resume(S, at(E.addDays(START, 18), 9)), true);
  assert.equal(E.paused(S, at(E.addDays(START, 18), 9)), false);
  assert.equal(E.today(S, at(E.addDays(START, 18), 9)), 11);
  assert.equal(E.pausedDays(S.program), 8);
  assert.equal(E.pause(S, 14, at(E.addDays(START, 18), 10)), true);
  assert.equal(E.pausedDays(S.program), E.PAUSE_ARC, 'no more than PAUSE_ARC days in one arc');
  const H = start({ char: false, hard: true });
  assert.equal(E.pause(H, 3, on(H, 2)), false, 'not in Hard Mode');
  const r = E.load(JSON.stringify(S));
  assert.deepEqual(r.program.gaps, S.program.gaps);
  assert.equal(E.today(r, at(E.addDays(START, 16), 9)), 11);
});
test('three days away are taken out of the arc, and the board comes back in steps', () => {
  const S = start({ char: false });
  for (let d = 1; d <= 20; d++) play(S, d);
  const goals = {}; for (const t of S.program.tasks) goals[t.id] = E.target(t, 20);
  const back = at(E.addDays(START, 20 + 4), 9), ev = E.settle(S, back);   // Days 21 to 24 untouched
  const b = ev.find(e => e.type === 'back');
  assert.ok(b && b.day === 21 && b.away === 4 && !b.again && b.ids.length === 3, JSON.stringify(b));
  assert.ok(!types(ev).includes('missed'), 'nothing is reported as missed');
  assert.equal(E.today(S, back), 21);
  const light = E.tasksOn(S, 21);
  assert.equal(light.length, 3);
  const snap = (v, r) => Math.round(Math.round(v / r) * r * 1000) / 1000;
  for (const t of light) if (t.from != null) {
    const h = E.H(t), r = h.round || 1;
    assert.equal(E.target(t, 21), h.kind === 'count' ? Math.max(r, snap(goals[t.id] * .6, r)) : goals[t.id], t.id + ' asks less while the board comes back');
  }
  assert.ok(E.inBack(S.program, 23) && !E.inBack(S.program, 24), 'the whole board is back within five days');
  for (let d = 21; d <= 27; d++) play(S, d);
  for (const t of E.tasksOn(S, 25)) if (goals[t.id] != null) assert.equal(E.target(t, 25), goals[t.id], t.id + ' then asks what it asked on Day 20');
  assert.equal(E.streak(S, 27), 7, 'the streak starts again after the days away');
  assert.equal(S.best, 20);
  assert.equal(E.dateOf(S, 21), E.addDays(START, 24));
  const r = E.load(JSON.stringify(S));
  assert.deepEqual(r.program.back, S.program.back);
  assert.ok(r.program.tasks.some(t => t.ease && t.ease.light === 23));
  // Away again within two weeks: the days are taken out, the board stays whole.
  const again = E.settle(S, at(E.addDays(START, 34), 9)).find(e => e.type === 'back');
  assert.ok(again && again.again && again.day === 28, JSON.stringify(again));
  assert.equal(S.program.back, null);
  assert.ok(!S.program.tasks.some(t => t.ease));
  // A photo alone counts as a day played.
  const P = start({ char: false });
  for (let d = 1; d <= 3; d++) play(P, d, 2);
  P.days[4] = { t: {}, photo: 1 };
  E.settle(P, at(E.addDays(START, 6), 9));
  assert.equal(E.today(P, at(E.addDays(START, 6), 9)), 7);
});
test('new questions on the day after an arc keep the streak too', () => {
  const S = start({ char: false });
  playArc(S, 2);
  const day = E.addDays(START, LEN);
  E.settle(S, at(day, 6));
  E.begin(S, QUIZ, ['pushups', 'read', 'water'], {}, at(day, 7));
  assert.equal(S.program.arc, 2); assert.equal(S.program.carry, LEN);
  assert.equal(E.streak(S, 1), LEN);
});
test('Climb goals stay safe: water and the clock hold, the rest stop at their ceiling', () => {
  for (const [habits, opt] of [[HABITS, {}], [['pushups', 'situps', 'squats', 'run'], { hero: true }], [['water', 'protein', 'cold', 'walk', 'deepwork', 'sleep'], {}]]) {
    const S = start(Object.assign({ char: false }, opt), habits);
    for (let arc = 1; arc <= 4; arc++) {
      playArc(S, 2);
      E.choose(S, { hold: false }, on(S, LEN, 20));
      E.settle(S, on(S, LEN + 1, 6));
      for (const t of S.program.tasks) if (t.from != null && E.H(t).kind === 'count' && t.habit) assert.ok(t.to <= E.ceiling(t) + 1e-9, t.habit + ' in arc ' + S.program.arc + ': ' + t.to);
    }
    const w = S.program.tasks.find(t => t.habit === 'water'); if (w) assert.equal(w.to, w.from);
  }
});
test('streak milestones go on past the end of an arc, and each pays its XP once in a lifetime', () => {
  assert.deepEqual([LEN, 99, 100, 2 * LEN - 1, 300, 350, 364, 365, 395].map(E.nextMark), [100, 100, 2 * LEN, 2 * LEN, 5 * LEN, 365, 365, 6 * LEN, 6 * LEN]);
  assert.equal(E.markXp(100), 250); assert.equal(E.markXp(2 * LEN), 400); assert.equal(E.markXp(365), 1000); assert.equal(E.markXp(7 * LEN), 400); assert.equal(E.markXp(150), 0);
  assert.equal(E.markXp(33), 0); assert.equal(E.markXp(66), 0); assert.equal(E.markXp(132), 0);
  const S = start({ char: false });
  playArc(S, 2);
  E.settle(S, on(S, LEN + 1, 6));
  let paid = [];
  for (let d = 1; d <= 34; d++) paid = paid.concat(play(S, d, 2).filter(e => e.type === 'milestone'));
  assert.deepEqual(paid.map(e => [e.n, e.xp]), [[100, 250]]);
  play(S, 35, 0); play(S, 36, 0); play(S, 37, 0);                      // two rest days, then broken
  assert.equal(E.streak(S, 37, true), 0);
  paid = [];
  for (let d = 38; d <= 45; d++) paid = paid.concat(play(S, d, 2).filter(e => e.type === 'milestone'));
  assert.deepEqual(paid.map(e => [e.n, e.xp]), [[7, 0]], 'seven days again is celebrated, not paid');
  assert.equal(E.load(JSON.stringify(S)).marks[100], 1);
});
test('a cleared board pays its bonus from three tasks on', () => {
  const S = start({ char: false }, ['water', 'pushups']);
  const ev = play(S, 6);
  assert.ok(E.allDone(S, 6) && !types(ev).includes('clear'));
  assert.ok(!S.days[6].bonus);
  const T = start({ char: false }, ['water', 'pushups', 'read']);
  assert.ok(types(play(T, 6)).includes('clear'));
});
test('a Climb closes half the gap to 99, and a Hold keeps the bars', () => {
  const S = start({ char: false });
  playArc(S);
  E.choose(S, { hold: false }, on(S, LEN, 20));
  E.settle(S, on(S, LEN + 1, 6));
  const base = E.ratings(S, 'day1'), top = E.ratings(S, 'top');
  for (const s of D.STATS) assert.ok(top[s.id] <= base[s.id] + Math.round((99 - base[s.id]) * .5), s.id + ' ' + base[s.id] + ' -> ' + top[s.id]);
  assert.ok(D.STATS.some(s => top[s.id] > base[s.id]), 'something still rises');
});
test('protein and a daily run hold in a Climb; new questions after the first week start a fresh streak', () => {
  const S = start({ char: false, hero: true }, ['pushups', 'situps', 'squats', 'run', 'protein']);
  playArc(S, 2);
  E.choose(S, { hold: false }, on(S, LEN, 20));
  E.settle(S, on(S, LEN + 1, 6));
  for (const t of S.program.tasks) {
    if (t.habit === 'run' || t.habit === 'protein') assert.equal(t.to, t.from, t.habit + ' holds');
    else assert.ok(t.to > t.from && t.to <= 120, t.habit + ' climbs to ' + t.to);
  }
  const L = start({ char: false });
  playArc(L, 2);
  E.settle(L, on(L, LEN + 1, 6));
  for (let d = 1; d <= 8; d++) play(L, d, 2);
  E.begin(L, QUIZ, ['pushups', 'read', 'water'], {}, on(L, 9, 7));
  assert.equal(L.program.arc, 1); assert.equal(L.program.carry, 0);
});

// ---------- the streak of each task ----------
const tick = (S, day, id, hour) => E.complete(S, id, on(S, day, hour == null ? 9 : hour));
const idOf = (S, habit) => S.program.tasks.find(t => t.habit === habit).id;
// Opens the day and ticks the given habits (all of the day's tasks by default).
function playOnly(S, day, habits) { E.settle(S, on(S, day, 5)); for (const t of E.tasksOn(S, day)) if (!habits || habits.includes(t.habit)) tick(S, day, t.id); }
test('a task counts its own days in a row, and today does not break it until the day is over', () => {
  const S = start({ char: false }, ['water', 'read', 'pushups']);
  const w = idOf(S, 'water'), from = E.task(S, w).start;
  for (let d = 1; d <= 6; d++) playOnly(S, d, ['water', 'read', 'pushups']);
  const n6 = 6 - from + 1;
  assert.equal(E.taskStreak(S, w, 6), n6);
  E.undo(S, w, on(S, 6, 10));
  assert.equal(E.taskStreak(S, w, 6), n6 - 1, 'an undo takes today back, and today open does not break it');
  assert.equal(E.taskStreak(S, w, 6, true), 0, 'once the day is over, an open day ends it');
  playOnly(S, 7, ['read', 'pushups']);                                    // day 7 kept by the others, water left undone
  E.settle(S, on(S, 8, 5));
  assert.equal(E.kept(S, 7), true);
  assert.equal(E.taskStreak(S, w, 8), 0, 'a kept day does not keep a task that was not done');
  tick(S, 8, w);
  assert.equal(E.taskStreak(S, w, 8), 1);
});
test('a task three times a week counts only its own weekdays', () => {
  const S = start({ char: false }, ['water', 'read', 'run']);
  const r = idOf(S, 'run'), run = E.task(S, r);
  assert.equal(run.freq, 3);
  let n = 0;
  for (let d = 1; d <= 21; d++) {
    playOnly(S, d);
    if (E.tasksOn(S, d).includes(run)) n++;
    assert.equal(E.taskStreak(S, r, d), n, 'day ' + d);
  }
  assert.ok(n >= 7 && n <= 9, 'three a week for three weeks: ' + n);
  let d = 22; while (!E.tasksOn(S, d).includes(run)) d++;
  for (let x = 22; x <= d; x++) playOnly(S, x, ['water', 'read']);
  E.settle(S, on(S, d + 1, 5));
  assert.equal(E.taskStreak(S, r, d + 1), 0, 'its own day missed ends it');
  assert.equal(E.taskFacts(S, r, d + 1).best, n, 'the best stays');
});
test('one skip a week leaves a task streak standing outside Hard Mode; a second, or any in Hard Mode, ends it', () => {
  const S = start({ char: false }, ['water', 'read', 'pushups']);
  const w = idOf(S, 'water');
  for (let d = 1; d <= 8; d++) playOnly(S, d);
  const n8 = E.taskStreak(S, w, 8);
  // Find a day whose 7-day block has room for two of water's days after it.
  let d = 9; while (E.blockStart(S.program, d) !== d) d++;
  for (let x = 9; x < d; x++) playOnly(S, x);
  const base = E.taskStreak(S, w, d - 1);
  E.settle(S, on(S, d, 5)); E.skip(S, w, on(S, d, 9)); tick(S, d, idOf(S, 'read')); tick(S, d, idOf(S, 'pushups'));
  playOnly(S, d + 1);
  assert.equal(E.taskStreak(S, w, d + 1), base + 1, 'one skip: no count, no break');
  E.settle(S, on(S, d + 2, 5)); E.skip(S, w, on(S, d + 2, 9)); tick(S, d + 2, idOf(S, 'read')); tick(S, d + 2, idOf(S, 'pushups'));
  E.settle(S, on(S, d + 3, 5));
  assert.equal(E.taskStreak(S, w, d + 3), 0, 'a second skip in the same week ends it');
  assert.ok(n8 > 0);
  const H = start({ char: false, hard: true }, ['water', 'read', 'pushups']);
  const hw = idOf(H, 'water');
  for (let x = 1; x <= 3; x++) playOnly(H, x);
  E.settle(H, on(H, 4, 5)); E.skip(H, hw, on(H, 4, 9)); tick(H, 4, idOf(H, 'read')); tick(H, 4, idOf(H, 'pushups'));
  E.settle(H, on(H, 5, 5));
  assert.equal(E.taskStreak(H, hw, 5), 0, 'Hard Mode forgives no skip');
});
test('a mended day and a pause leave a task streak standing; days away end it', () => {
  const S = start({ char: false });
  for (let d = 1; d <= 9; d++) play(S, d);
  const w = idOf(S, 'water'), n9 = E.taskStreak(S, w, 9);
  playOnly(S, 10, ['journal']);                                          // day 10 falls short, water undone
  E.settle(S, on(S, 11, 5));
  assert.equal(E.kept(S, 10), false);
  assert.equal(E.taskStreak(S, w, 11), n9, 'yesterday can still be mended: the streak waits');
  play(S, 11);                                                           // the whole board mends day 10
  assert.equal(E.kept(S, 10), true);
  assert.equal(E.taskStreak(S, w, 11), n9 + 1, 'a mended day neither counts nor breaks');
  assert.equal(E.taskStreak(S, w, 11, true), n9 + 1);
  assert.equal(E.pause(S, 3, on(S, 12, 3)), true);
  const back = at(E.addDays(E.dateOf(S, 11), 4), 9);
  assert.equal(E.today(S, back), 12);
  E.settle(S, back);
  for (const t of E.tasksOn(S, 12)) E.complete(S, t.id, back);
  assert.equal(E.taskStreak(S, w, 12), n9 + 2, 'a pause is not one of its days');
  // Four days away: the streak ends with them.
  const away = at(E.addDays(E.dateOf(S, 12), 5), 9);
  E.settle(S, away);
  const t = E.today(S, away);
  assert.equal(E.taskStreak(S, w, t), 0);
  E.complete(S, w, away);
  assert.equal(E.taskStreak(S, w, t), E.tasksOn(S, t).includes(E.task(S, w)) ? 1 : 0);
});
test('a Hold rest day leaves a task streak standing', () => {
  const S = start({ char: false });
  playArc(S);
  E.choose(S, { hold: true }, on(S, LEN, 20));
  E.settle(S, at(E.addDays(START, LEN), 6));
  const w = idOf(S, 'water'), carried = E.task(S, w).ts;
  assert.ok(carried >= 60, 'the streak came along: ' + carried);
  assert.equal(E.taskStreak(S, w, 1), carried);
  playOnly(S, 1); playOnly(S, 2); E.settle(S, on(S, 3, 5)); playOnly(S, 4);
  assert.equal(E.restDay(S, 3), true);
  assert.equal(E.taskStreak(S, w, 4), carried + 3, 'the rest day neither counts nor breaks');
});
test('a task streak carries into the next arc and starts over with the run, keeping its best', () => {
  const S = start({ char: false });
  playArc(S);
  const w = idOf(S, 'water'), atEnd = E.taskStreak(S, w, LEN);
  assert.equal(atEnd, LEN - E.task(S, w).start + 1);
  E.settle(S, at(E.addDays(START, LEN), 6));
  assert.equal(S.program.arc, 2);
  assert.equal(E.taskStreak(S, w, 1), atEnd, 'it stands on the first morning of the next arc');
  play(S, 1);
  assert.equal(E.taskStreak(S, w, 1), atEnd + 1);
  assert.equal(E.taskFacts(S, w, 1).best, atEnd + 1);
  const r = E.load(JSON.stringify(S));
  assert.equal(E.taskStreak(r, w, 1), atEnd + 1, 'a reload keeps it');
  E.restart(S, on(S, 2, 9));
  assert.equal(E.taskStreak(S, w, 1), 0, 'a restart starts it over');
  assert.ok(E.taskFacts(S, w, 1).best >= atEnd, 'and keeps the best');
});
test('a run begun in the evening does not break a task on Day 1', () => {
  const S = E.fresh(7); E.begin(S, QUIZ, ['water', 'read', 'pushups'], { char: false }, E.dayStart(START) + 16 * 36e5);
  assert.equal(S.program.late, true);
  E.settle(S, on(S, 2, 5));
  const w = idOf(S, 'water');
  if (E.tasksOn(S, 2).includes(E.task(S, w))) { tick(S, 2, w); assert.equal(E.taskStreak(S, w, 2), 1); }
  playOnly(S, 2); E.settle(S, on(S, 3, 5));
  assert.ok(E.taskStreak(S, w, 3) >= 1, 'Day 1 left undone did not break it');
});
test('task streak marks and a new best are moments without XP, once a day', () => {
  const S = start({ char: false }, ['water', 'read', 'pushups']);
  const w = idOf(S, 'water'), from = E.task(S, w).start;
  let d = 1, ev = [];
  for (; d <= 20; d++) {
    E.settle(S, on(S, d, 5)); tick(S, d, idOf(S, 'read')); tick(S, d, idOf(S, 'pushups'));
    const xp0 = S.xp; ev = tick(S, d, w);
    if (ev.some(e => e.type === 'taskMark')) { assert.equal(S.xp - xp0, ev.filter(e => e.type === 'done').reduce((n, e) => n + e.xp, 0) + (ev.find(e => e.type === 'clear') || { xp: 0 }).xp + ev.filter(e => e.type === 'milestone').reduce((n, e) => n + e.xp, 0), 'no XP for the mark'); break; }
  }
  const m = ev.find(e => e.type === 'taskMark');
  assert.ok(m && m.n === 7 && m.id === w && d === from + 6, JSON.stringify(m));
  E.undo(S, w, on(S, d, 10));
  assert.ok(!types(tick(S, d, w, 11)).includes('taskMark'), 'not twice in a day');
  // The run ends, then passes its old best of 7 once.
  playOnly(S, d + 1, ['read', 'pushups']);
  E.settle(S, on(S, d + 2, 5));
  assert.equal(E.taskStreak(S, w, d + 2), 0);
  const bests = [];
  for (let x = d + 2; x <= d + 12; x++) { playOnly(S, x, ['read', 'pushups']); bests.push(...tick(S, x, w).filter(e => e.type === 'taskBest')); }
  assert.equal(bests.length, 1); assert.equal(bests[0].n, 8); assert.equal(bests[0].was, 7);
});
test('the facts of a task come from its own days, and its totals outlive the run', () => {
  const S = start({ char: false }, ['water', 'read', 'pushups']);
  const p = idOf(S, 'pushups'), pu = E.task(S, p);
  let sum = 0, done = 0, of = 0;
  for (let d = 1; d <= 12; d++) {
    E.settle(S, on(S, d, 5)); tick(S, d, idOf(S, 'water')); tick(S, d, idOf(S, 'read'));
    if (!E.tasksOn(S, d).includes(pu)) continue;
    of++;
    if (d === 8) continue;
    E.complete(S, p, on(S, d, 7)); sum += E.target(pu, d); done++;
  }
  const f = E.taskFacts(S, p, 12);
  assert.equal(f.of, of); assert.equal(f.done, done); assert.equal(f.part, 'morning');
  assert.equal(f.amt, sum); assert.equal(f.times, done);
  assert.equal(f.n, 4); assert.equal(f.open, false);
  assert.equal(f.best, 8 - pu.start);
  E.settle(S, on(S, 13, 5));
  assert.equal(E.taskFacts(S, p, 13).open, true); assert.equal(E.taskFacts(S, p, 13).next, 5);
  E.restart(S, on(S, 13, 9));
  const g = E.taskFacts(S, p, 1);
  assert.equal(g.amt, sum); assert.equal(g.times, done);
  assert.equal(E.taskFacts(E.load(JSON.stringify(S)), p, 1).amt, sum, 'a reload keeps them');
});

test('a task wears a painting and a reason of the player own, in Hard Mode too, and keeps them through new questions', () => {
  const S = start({ char: false, hard: true }, ['water', 'read', 'pushups']);
  const w = idOf(S, 'water'), t = E.task(S, w);
  assert.equal(E.canEdit(S), false);
  assert.ok(E.setPic(S, w, 't-x-swim')); assert.equal(t.pic, 't-x-swim');
  assert.ok(E.setPic(S, w, D.HABITS.water.art)); assert.equal(t.pic, undefined, 'its own painting is the default and is not stored');
  assert.equal(E.setPic(S, w, '../x'), false); assert.equal(E.setPic(S, w, 'Bad Name'), false);
  assert.ok(E.setMine(S, w, '  For  my   skin  ')); assert.equal(t.my, 'For my skin');
  E.setMine(S, w, 'x'.repeat(200)); assert.equal(t.my.length, E.MY_LEN);
  E.setMine(S, w, '   '); assert.equal(t.my, undefined);
  E.setPic(S, w, 't-x-cook'); E.setMine(S, w, 'Clear head');
  const L = E.load(JSON.stringify(S)), u = E.task(L, w);
  assert.equal(u.pic, 't-x-cook'); assert.equal(u.my, 'Clear head');
  const bad = JSON.parse(JSON.stringify(S)); bad.program.tasks.find(x => x.id === w).my = { evil: 1 }; bad.program.tasks.find(x => x.id === w).pic = '<img>';
  const B = E.load(JSON.stringify(bad)), b = E.task(B, w);
  assert.equal(b.pic, undefined); assert.ok(b.my === undefined || typeof b.my === 'string');
});
test('every habit has its own painting, and none is shared', () => {
  const arts = Object.keys(D.HABITS).map(id => D.HABITS[id].art);
  assert.equal(new Set(arts).size, arts.length);
  for (const id of Object.keys(D.HABITS)) assert.equal(D.HABITS[id].art, 't-' + id);
  for (const a of Object.keys(D.EXTRA_ART)) { assert.ok(/^t-x-[a-z]+$/.test(a)); assert.ok(D.STATS.some(s => s.id === D.EXTRA_ART[a])); }
});

console.log(passed + ' passed, ' + failures.length + ' failed');
for (const f of failures) console.log('\nFAIL ' + f.name + '\n' + (f.err && f.err.stack || f.err));
process.exit(failures.length ? 1 : 0);
