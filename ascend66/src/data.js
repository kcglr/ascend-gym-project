// ---------- Ascend 66: everything the app knows before the player touches it. No logic here. ----------
// Habits and their ladders, the opening questions, classes, achievements, quote cards, monsters, gear, the
// practice league and the small libraries of the tools. engine.js reads this; nothing in here touches the page.
const D66 = (() => {
  // The five stats every habit feeds. Order is the order they are shown in.
  const STATS = [
    { id: 'dis', name: 'Discipline', short: 'DISC.', icon: 'lock', hue: 'bl', line: 'Doing it when you do not feel like it.' },
    { id: 'foc', name: 'Focus', short: 'FOCUS', icon: 'target', hue: 'cy', line: 'One thing at a time, all the way through.' },
    { id: 'str', name: 'Strength', short: 'STRENGTH', icon: 'dumbbell', hue: 'rd', line: 'A body that can carry the plan.' },
    { id: 'con', name: 'Confidence', short: 'CONFID.', icon: 'shield', hue: 'gr', line: 'Proof, kept daily, that you keep your word.' },
    { id: 'wis', name: 'Wisdom', short: 'WISDOM', icon: 'book', hue: 'pu', line: 'Knowing what matters, and why.' },
  ];

  // kind: 'count' is logged as an amount, 'time' is a clock time to beat, 'check' is done or not.
  // from/to are picked by the answer to the question named in `ask` (index 0 = furthest from the goal).
  // stat: how one completion is shared between the five stats. step: what one tap on the logger adds.
  const HABITS = {
    wake:     { name: 'Wake up early', art: 't-wake', icon: 'sun', kind: 'time', diff: 2, freq: 7, core: 1, stat: { dis: .7, con: .3 }, ask: 'wake', from: [600, 540, 465, 405], to: [420, 420, 390, 360], round: 15,
                why: 'The first promise of the day. Keep it and the rest of the list feels lighter.' },
    water:    { name: 'Drink water', art: 't-water', icon: 'drop', kind: 'count', unit: 'L', diff: 1, freq: 7, core: 1, stat: { str: .5, dis: .5 }, ask: 'water', from: [1, 1.5, 2, 2.5], to: [2.5, 2.5, 3, 3], round: .25, step: .25,
                why: 'Energy, skin, appetite and headaches all get easier with enough water.' },
    run:      { name: 'Run', art: 't-run', icon: 'shoe', kind: 'count', unit: 'km', diff: 3, freq: 3, core: 1, stat: { str: .6, dis: .4 }, ask: 'move', from: [1, 2, 3, 4], to: [5, 5, 6, 8], round: .5, step: .5,
                why: 'Nothing clears a head like distance. Slow is fine. Stopping is fine. Starting is the task.' },
    pushups:  { name: 'Push-ups', art: 't-pushups', icon: 'dumbbell', kind: 'count', unit: 'reps', diff: 2, freq: 7, core: 1, stat: { str: .8, dis: .2 }, ask: 'move', from: [8, 12, 20, 30], to: [40, 50, 70, 100], round: 1, step: 5, tool: 'counter',
                why: 'No gym, no kit, no excuse. Split them through the day if you need to.' },
    meditate: { name: 'Meditate', art: 't-meditate', icon: 'lotus', kind: 'count', unit: 'min', diff: 1, freq: 7, core: 1, stat: { foc: .6, wis: .4 }, ask: 'focus', from: [3, 4, 5, 8], to: [10, 12, 15, 20], round: 1, step: 1, tool: 'calm',
                why: 'Sitting still on purpose trains the same muscle that resists the next distraction.' },
    read:     { name: 'Read', art: 't-read', icon: 'book', kind: 'count', unit: 'pages', diff: 1, freq: 7, core: 1, stat: { wis: .8, foc: .2 }, ask: 'read', from: [5, 8, 12, 20], to: [20, 25, 30, 40], round: 1, step: 5,
                why: 'Twenty pages a day is about twenty books a year.' },
    screen:   { name: 'Cut screen time', art: 't-screen', icon: 'phone', kind: 'time', diff: 2, freq: 7, core: 1, stat: { foc: .6, dis: .4 }, ask: 'phone', from: [420, 330, 240, 150], to: [180, 150, 120, 90], round: 15, span: 1,
                why: 'Every hour you take back from the feed goes to something on this list.' },
    cold:     { name: 'Cold shower', art: 't-cold', icon: 'snow', kind: 'count', unit: 'sec', diff: 3, freq: 2, core: 1, stat: { dis: .5, con: .5 }, ask: 'grit', from: [15, 20, 30, 45], to: [90, 120, 150, 180], round: 5, step: 15,
                why: 'Thirty seconds of choosing the hard thing, before the day has asked for anything.' },
    sleep:    { name: 'Lights out', art: 't-sleep', icon: 'moon', kind: 'time', diff: 2, freq: 7, stat: { dis: .6, foc: .4 }, ask: 'sleep', from: [1530, 1500, 1440, 1380], to: [1410, 1410, 1380, 1350], round: 15,
                why: 'Tomorrow is built the night before. Sleep is where the training lands.' },
    journal:  { name: 'Journal', art: 't-journal', icon: 'feather', kind: 'check', diff: 1, freq: 7, stat: { wis: .6, con: .4 },
                why: 'Three lines are enough to see the day clearly. It is ticked for you when you write in the Journal tab.' },
    deepwork: { name: 'Deep work', art: 't-deepwork', icon: 'target', kind: 'count', unit: 'min', diff: 3, freq: 5, stat: { foc: .8, dis: .2 }, ask: 'focus', from: [20, 25, 40, 60], to: [60, 75, 90, 120], round: 5, step: 5, tool: 'focus',
                why: 'One block, one task, phone in another room. This is where the real work gets done.' },
    walk:     { name: 'Walk', art: 't-walk', icon: 'steps', kind: 'count', unit: 'steps', diff: 1, freq: 7, stat: { str: .5, dis: .5 }, ask: 'move', from: [3000, 4000, 6000, 8000], to: [8000, 8000, 10000, 12000], round: 500, step: 1000,
                why: 'The easiest training there is, and the one most people skip.' },
    workout:  { name: 'Train', art: 't-workout', icon: 'dumbbell', kind: 'count', unit: 'min', diff: 3, freq: 3, stat: { str: .8, con: .2 }, ask: 'move', from: [15, 20, 30, 40], to: [40, 45, 60, 60], round: 5, step: 5, tool: 'lift',
                why: 'Lift, pull, push, carry. Strong is a skill and it is trained like one.' },
    situps:   { name: 'Sit-ups', art: 't-situps', icon: 'dumbbell', kind: 'count', unit: 'reps', diff: 2, freq: 7, stat: { str: .8, dis: .2 }, ask: 'move', from: [8, 12, 20, 30], to: [40, 50, 70, 100], round: 1, step: 5, tool: 'counter',
                why: 'A strong middle holds everything else up.' },
    squats:   { name: 'Squats', art: 't-squats', icon: 'dumbbell', kind: 'count', unit: 'reps', diff: 2, freq: 7, stat: { str: .8, dis: .2 }, ask: 'move', from: [10, 15, 25, 35], to: [40, 50, 70, 100], round: 1, step: 5, tool: 'counter',
                why: 'Legs first. They are the biggest engine you have.' },
    stretch:  { name: 'Stretch', art: 't-stretch', icon: 'lotus', kind: 'count', unit: 'min', diff: 1, freq: 7, stat: { str: .5, foc: .5 }, ask: 'move', from: [3, 4, 5, 8], to: [10, 10, 12, 15], round: 1, step: 1,
                why: 'Ten minutes a day buys back years of moving well.' },
    protein:  { name: 'Eat protein', art: 't-protein', icon: 'bowl', kind: 'count', unit: 'g', diff: 2, freq: 7, stat: { str: .7, dis: .3 }, ask: 'move', from: [60, 70, 80, 100], to: [100, 110, 120, 140], round: 5, step: 10, tool: 'fuel',
                why: 'Training breaks muscle down. Protein is what builds it back.' },
    nosugar:  { name: 'No added sugar', art: 't-nosugar', icon: 'bowl', kind: 'check', diff: 2, freq: 7, stat: { dis: .6, str: .4 },
                why: 'Not forever. Just today. Then again tomorrow.' },
    study:    { name: 'Study', art: 't-study', icon: 'book', kind: 'count', unit: 'min', diff: 2, freq: 5, stat: { wis: .6, foc: .4 }, ask: 'focus', from: [15, 20, 25, 30], to: [45, 45, 60, 60], round: 5, step: 5, tool: 'focus',
                why: 'A skill is a habit that went on long enough.' },
    bed:      { name: 'Make your bed', art: 't-bed', icon: 'bed', kind: 'check', diff: 1, freq: 7, stat: { dis: .8, con: .2 },
                why: 'One small finished thing before breakfast.' },
    phonebed: { name: 'Phone down before bed', art: 't-phonebed', icon: 'phone', kind: 'count', unit: 'min', diff: 2, freq: 7, stat: { foc: .5, dis: .5 }, ask: 'phone', from: [15, 15, 20, 30], to: [45, 60, 60, 60], round: 5, step: 15, tool: 'lock',
                why: 'The last screen of the day decides how fast you fall asleep.' },
  };
  // The hero routine: the plan this project started from, kept as one tap.
  const HERO = ['pushups', 'situps', 'squats', 'run'];
  const HERO_TO = { pushups: 100, situps: 100, squats: 100, run: 5 };

  // The opening questions. `a` is ordered from furthest from the goal to closest, so the index is a score 0..3.
  const QUIZ = [
    { id: 'goal', q: 'What do you want most from the road ahead?', sub: 'Pick the one that stings a little.', a: ['More energy', 'A stronger body', 'A calmer mind', 'Sharper focus', 'More self-belief'], free: 1 },
    { id: 'wake', q: 'When do you usually get up?', sub: 'On a normal day, not the best one.', a: ['After 10:00', 'Around 9:00', 'Around 7:30', 'Before 6:30'] },
    { id: 'water', q: 'How much water do you drink in a day?', sub: 'Coffee does not count. Sorry.', a: ['Under 1 L', 'About 1.5 L', 'About 2 L', '3 L or more'] },
    { id: 'move', q: 'How often do you move hard enough to sweat?', sub: 'Runs, lifting, sport, anything.', a: ['Almost never', 'Once a week', 'Two or three times', 'Four times or more'] },
    { id: 'sleep', q: 'When do you actually fall asleep?', sub: 'Not when you go to bed. When the phone goes down.', a: ['After 2:00', 'Around 1:00', 'Around midnight', 'Before 23:00'] },
    { id: 'phone', q: 'How long is your phone in your hand each day?', sub: 'Your screen time report knows.', a: ['7 hours or more', '5 to 6 hours', '3 to 4 hours', 'Under 2 hours'] },
    { id: 'read', q: 'How much do you read?', sub: 'Books and long articles. Not captions.', a: ['Almost never', 'A few pages a week', 'Most days', 'Every day'] },
    { id: 'focus', q: 'How long can you stay on one hard thing?', sub: 'Before you reach for something else.', a: ['About 10 minutes', 'About 25 minutes', 'About 45 minutes', '90 minutes or more'] },
    { id: 'grit', q: 'When you make a plan, how often do you finish it?', sub: 'Be honest. Nobody else sees this.', a: ['Rarely', 'About half the time', 'Usually', 'Almost always'] },
    { id: 'self', q: 'How do you feel about yourself right now?', sub: 'Today, not on your best day.', a: ['Not great', 'Up and down', 'Mostly good', 'Strong'] },
    { id: 'pace', q: 'How hard should this be?', sub: 'You can change it later. Day 1 is always light.', a: ['Gentle', 'Steady', 'Intense'], free: 1 },
  ];
  // Which answers set the Day 1 rating of each stat (weights sum to 1), and which habits fix a weak answer.
  const BASE = {
    dis: { grit: .5, wake: .25, sleep: .25 },
    foc: { focus: .6, phone: .4 },
    str: { move: .7, water: .3 },
    con: { self: .7, grit: .3 },
    wis: { read: .7, focus: .3 },
  };
  const GOAL_STAT = ['str', 'str', 'foc', 'foc', 'con'];           // the stat each goal leans on
  const GOAL_HABITS = [['wake', 'water', 'sleep'], ['pushups', 'run', 'protein'], ['meditate', 'journal', 'sleep'], ['deepwork', 'screen', 'meditate'], ['cold', 'journal', 'pushups']];
  const FIX = { wake: 'wake', water: 'water', move: 'pushups', sleep: 'sleep', phone: 'screen', read: 'read', focus: 'meditate', grit: 'cold', self: 'journal' };
  const PACE = [{ name: 'Gentle', mult: .8, habits: 5 }, { name: 'Steady', mult: 1, habits: 6 }, { name: 'Intense', mult: 1.2, habits: 8 }];

  // The class is read from the shape of the five stats.
  const CLASSES = {
    dis: { name: 'Sentinel', line: 'You hold the line when nobody is watching.', art: 'wake' },
    foc: { name: 'Marksman', line: 'One target. Everything else can wait.', art: 'desk' },
    str: { name: 'Vanguard', line: 'You lead with the body and the mind follows.', art: 'strength' },
    con: { name: 'Trailblazer', line: 'You go first, then find out it was possible.', art: 'run' },
    wis: { name: 'Sage', line: 'You win the day before it starts.', art: 'read' },
    all: { name: 'Wayfarer', line: 'No weak side. No shortcut either.', art: 'meditate' },
  };

  // 50 achievements. `t` is the kind of count the engine checks, `n` the number needed, `h` a habit.
  const A = (id, name, t, n, desc, icon, tier, h) => ({ id, name, t, n, desc, icon, tier: tier || 1, h: h || null });
  const ACH = [
    A('first', 'First Light', 'tasks', 1, 'Complete your first task.', 'spark', 1),
    A('t10', 'Ten Down', 'tasks', 10, 'Complete 10 tasks.', 'check', 1),
    A('t25', 'Finding Rhythm', 'tasks', 25, 'Complete 25 tasks.', 'check', 1),
    A('t50', 'Half a Hundred', 'tasks', 50, 'Complete 50 tasks.', 'check', 2),
    A('t100', 'Centurion', 'tasks', 100, 'Complete 100 tasks.', 'medal', 2),
    A('t200', 'Two Hundred Strong', 'tasks', 200, 'Complete 200 tasks.', 'medal', 3),
    A('t300', 'Relentless', 'tasks', 300, 'Complete 300 tasks.', 'medal', 3),
    A('t400', 'The Long Road', 'tasks', 400, 'Complete 400 tasks.', 'crown', 4),
    A('s3', 'Spark', 'streak', 3, 'Hold a 3-day streak.', 'flame', 1),
    A('s7', 'Iron Week', 'streak', 7, 'Hold a 7-day streak.', 'flame', 1),
    A('s14', 'Fortnight Fire', 'streak', 14, 'Hold a 14-day streak.', 'flame', 2),
    A('s21', 'Twenty-One', 'streak', 21, 'Hold a 21-day streak.', 'flame', 2),
    A('s33', 'Halfway Blaze', 'streak', 35, 'Hold a 35-day streak.', 'flame', 3),
    A('s50', 'Unbroken Fifty', 'streak', 50, 'Hold a 50-day streak.', 'flame', 3),
    A('s66', 'Ten Weeks Unbroken', 'streak', 70, 'Hold a 70-day streak.', 'crown', 4),
    A('p1', 'Clean Sweep', 'perfect', 1, 'Clear every task in a day.', 'star', 1),
    A('p3', 'Hat Trick', 'perfect', 3, 'Clear the board on 3 days.', 'star', 1),
    A('p7', 'Spotless Week', 'perfect', 7, 'Clear the board on 7 days.', 'star', 2),
    A('p14', 'No Loose Ends', 'perfect', 14, 'Clear the board on 14 days.', 'star', 3),
    A('p30', 'Immaculate', 'perfect', 30, 'Clear the board on 30 days.', 'crown', 4),
    A('d7', 'The Initiation', 'day', 7, 'Reach Day 7.', 'flag', 1),
    A('d14', 'Two Weeks In', 'day', 14, 'Reach Day 14.', 'flag', 1),
    A('d33', 'The Turning Point', 'day', 35, 'Reach Day 35, the halfway mark.', 'flag', 2),
    A('d50', 'Deep Water', 'day', 50, 'Reach Day 50.', 'flag', 3),
    A('d66', 'New Baseline', 'day', 70, 'Reach the last day of week ten.', 'crown', 4),
    A('l5', 'Warming Up', 'level', 5, 'Reach level 5.', 'bolt', 1),
    A('l10', 'Double Digits', 'level', 10, 'Reach level 10.', 'bolt', 2),
    A('l20', 'Seasoned', 'level', 20, 'Reach level 20.', 'bolt', 3),
    A('l30', 'Ascendant', 'level', 30, 'Reach level 30.', 'crown', 4),
    A('hwake', 'Dawn Patrol', 'habit', 10, 'Wake up on time 10 times.', 'sun', 2, 'wake'),
    A('hwater', 'Well Watered', 'habit', 15, 'Hit your water goal 15 times.', 'drop', 2, 'water'),
    A('hrun', 'Road Worn', 'habit', 8, 'Finish 8 runs.', 'shoe', 2, 'run'),
    A('hpush', 'Floor Work', 'habit', 15, 'Finish your push-ups 15 times.', 'dumbbell', 2, 'pushups'),
    A('hmed', 'Still Water', 'habit', 15, 'Meditate 15 times.', 'lotus', 2, 'meditate'),
    A('hread', 'Page Turner', 'habit', 15, 'Hit your reading goal 15 times.', 'book', 2, 'read'),
    A('hscreen', 'Signal Lost', 'habit', 10, 'Stay under your screen limit 10 times.', 'phone', 2, 'screen'),
    A('hcold', 'Cold Blooded', 'habit', 6, 'Take 6 cold showers.', 'snow', 3, 'cold'),
    A('hsleep', 'Lights Out', 'habit', 10, 'Make lights out on time 10 times.', 'moon', 2, 'sleep'),
    A('j1', 'Dear Diary', 'journal', 1, 'Write your first journal entry.', 'feather', 1),
    A('j7', 'On the Record', 'journal', 7, 'Write 7 journal entries.', 'feather', 2),
    A('j30', 'The Chronicler', 'journal', 30, 'Write 30 journal entries.', 'feather', 3),
    A('m7', 'Weather Report', 'mood', 7, 'Log your mood on 7 days.', 'heart', 1),
    A('f1', 'Tunnel Vision', 'focus', 1, 'Finish a focus session.', 'timer', 1),
    A('f10', 'Deep Diver', 'focus', 10, 'Finish 10 focus sessions.', 'timer', 2),
    A('c1', 'First Breath', 'calm', 1, 'Finish a guided session.', 'lotus', 1),
    A('w1', 'Logged and Loaded', 'lift', 1, 'Log a workout in the tracker.', 'dumbbell', 1),
    A('b1', 'Five Ideas', 'books', 1, 'Finish a book summary.', 'book', 1),
    A('k1', 'First Blood', 'kills', 1, 'Defeat your first shadow.', 'sword', 1),
    A('kb', 'Giant Slayer', 'bosses', 1, 'Defeat a boss.', 'skull', 3),
    A('q5', 'Collector', 'cards', 5, 'Draw 5 different cards.', 'cards', 2),
  ];
  const TIERS = ['', 'Common', 'Rare', 'Epic', 'Mythic'];

  // Cards: one line from a real book, quoted by the sentence with its author and source. Five suits, one per stat.
  // Every line is free to use anywhere the app is sold: its author and its translator died more than 70 years
  // ago (before 1955), or the line was translated from the original for this app, in which case no translator
  // is named. Keep it that way when adding one, and keep the order: a drawn card is kept by its place in the list.
  const Q = (s, text, who, book) => ({ s, text, who, book });
  const QUOTES = [
    Q('dis', 'In the morning when thou risest unwillingly, let this thought be present—I am rising to the work of a human being.', 'Marcus Aurelius', 'Meditations, V.1 (tr. George Long)'),
    Q('dis', 'No longer talk at all about the kind of man that a good man ought to be, but be such.', 'Marcus Aurelius', 'Meditations, X.16 (tr. George Long)'),
    Q('dis', 'Never suffer an exception to occur till the new habit is securely rooted in your life.', 'William James', 'The Principles of Psychology'),
    Q('dis', 'Seize the very first possible opportunity to act on every resolution you make.', 'William James', 'The Principles of Psychology'),
    Q('dis', 'Keep the faculty of effort alive in you by a little gratuitous exercise every day.', 'William James', 'The Principles of Psychology'),
    Q('dis', 'Well done is better than well said.', 'Benjamin Franklin', 'Poor Richard’s Almanack'),
    Q('dis', 'Lost time is never found again.', 'Benjamin Franklin', 'Poor Richard’s Almanack'),
    Q('dis', 'Little strokes fell great oaks.', 'Benjamin Franklin', 'Poor Richard’s Almanack'),
    Q('dis', 'While we put it off, life runs past.', 'Seneca', 'Moral Letters to Lucilius, I'),
    Q('dis', 'Great works are performed, not by strength, but perseverance.', 'Samuel Johnson', 'Rasselas, XIII'),
    Q('dis', 'Do the Duty which lies nearest thee, which thou knowest to be a Duty! Thy second Duty will already have become clearer.', 'Thomas Carlyle', 'Sartor Resartus'),
    Q('foc', 'Such as are thy habitual thoughts, such also will be the character of thy mind; for the soul is dyed by the thoughts.', 'Marcus Aurelius', 'Meditations, V.16 (tr. George Long)'),
    Q('foc', 'If you do not know which harbour you are sailing for, no wind is in your favour.', 'Seneca', 'Moral Letters to Lucilius, LXXI'),
    Q('foc', 'Our life is frittered away by detail.', 'Henry David Thoreau', 'Walden'),
    Q('foc', 'To be awake is to be alive.', 'Henry David Thoreau', 'Walden'),
    Q('foc', 'The cost of a thing is the amount of what I will call life which is required to be exchanged for it.', 'Henry David Thoreau', 'Walden'),
    Q('foc', 'Dost thou love life? Then do not squander time, for that’s the stuff life is made of.', 'Benjamin Franklin', 'Poor Richard’s Almanack'),
    Q('foc', 'If you can fill the unforgiving minute / With sixty seconds’ worth of distance run…', 'Rudyard Kipling', 'Rewards and Fairies'),
    Q('foc', 'First say to yourself what you would be; and then do what you have to do.', 'Epictetus', 'Discourses, III.23 (tr. George Long)'),
    Q('foc', 'All that we are is the result of what we have thought.', 'The Dhammapada', 'tr. F. Max Müller'),
    Q('str', 'No great thing is created suddenly, any more than a bunch of grapes or a fig.', 'Epictetus', 'Discourses, I.15 (tr. T. W. Higginson)'),
    Q('str', 'He who overcomes others is strong; he who overcomes himself is mighty.', 'Lao Tzu', 'Tao Te Ching, 33 (tr. James Legge)'),
    Q('str', 'The journey of a thousand li commenced with a single step.', 'Lao Tzu', 'Tao Te Ching, 64 (tr. James Legge)'),
    Q('str', 'To strive, to seek, to find, and not to yield.', 'Alfred, Lord Tennyson', 'Ulysses'),
    Q('str', 'The heights by great men reached and kept / Were not attained by sudden flight.', 'Henry Wadsworth Longfellow', 'The Ladder of St. Augustine'),
    Q('str', 'Let us, then, be up and doing, / With a heart for any fate.', 'Henry Wadsworth Longfellow', 'A Psalm of Life'),
    Q('str', 'The body is the servant of the mind.', 'James Allen', 'As a Man Thinketh'),
    Q('str', 'He who would accomplish little must sacrifice little; he who would achieve much must sacrifice much.', 'James Allen', 'As a Man Thinketh'),
    Q('str', 'If there is no struggle, there is no progress.', 'Frederick Douglass', 'West India Emancipation (1857)'),
    Q('str', 'If one man conquer in battle a thousand times thousand men, and if another conquer himself, he is the greatest of conquerors.', 'The Dhammapada', 'tr. F. Max Müller'),
    Q('con', 'Trust thyself: every heart vibrates to that iron string.', 'Ralph Waldo Emerson', 'Self-Reliance'),
    Q('con', 'Do your work, and I shall know you. Do your work, and you shall reinforce yourself.', 'Ralph Waldo Emerson', 'Self-Reliance'),
    Q('con', 'Always do what you are afraid to do.', 'Ralph Waldo Emerson', 'Heroism'),
    Q('con', 'Nothing great was ever achieved without enthusiasm.', 'Ralph Waldo Emerson', 'Circles'),
    Q('con', 'I am the master of my fate: / I am the captain of my soul.', 'William Ernest Henley', 'Invictus'),
    Q('con', 'If one advances confidently in the direction of his dreams, and endeavors to live the life which he has imagined, he will meet with a success unexpected in common hours.', 'Henry David Thoreau', 'Walden'),
    Q('con', 'Our doubts are traitors, / And make us lose the good we oft might win / By fearing to attempt.', 'William Shakespeare', 'Measure for Measure'),
    Q('con', 'Far better it is to dare mighty things, to win glorious triumphs, even though checkered by failure, than to take rank with those poor spirits who neither enjoy much nor suffer much.', 'Theodore Roosevelt', 'The Strenuous Life'),
    Q('con', 'They can, because they believe they can.', 'Virgil', 'Aeneid, V'),
    Q('con', 'To see what is right and not to do it is want of courage.', 'Confucius', 'Analects, II.24 (tr. James Legge)'),
    Q('wis', 'More things frighten us than hurt us, and we suffer more in our fears than in fact.', 'Seneca', 'Moral Letters to Lucilius, XIII'),
    Q('wis', 'The poor man is not the one who has little, but the one who wants more.', 'Seneca', 'Moral Letters to Lucilius, II'),
    Q('wis', 'Men are disturbed not by the things which happen, but by the opinions about the things.', 'Epictetus', 'Enchiridion, 5 (tr. George Long)'),
    Q('wis', 'The best way of avenging thyself is not to become like the wrong doer.', 'Marcus Aurelius', 'Meditations, VI.6 (tr. George Long)'),
    Q('wis', 'Take away thy opinion, and then there is taken away the complaint, “I have been harmed.”', 'Marcus Aurelius', 'Meditations, IV.7 (tr. George Long)'),
    Q('wis', 'Nothing can bring you peace but yourself.', 'Ralph Waldo Emerson', 'Self-Reliance'),
    Q('wis', 'A man is literally what he thinks, his character being the complete sum of all his thoughts.', 'James Allen', 'As a Man Thinketh'),
    Q('wis', 'Self-control is strength; Right Thought is mastery; Calmness is power.', 'James Allen', 'As a Man Thinketh'),
    Q('wis', 'Victory goes to the one who knows when to fight and when to hold back.', 'Sun Tzu', 'The Art of War, III'),
    Q('wis', 'Success is to be measured not so much by the position that one has reached in life as by the obstacles which he has overcome while trying to succeed.', 'Booker T. Washington', 'Up from Slavery'),
  ].map((q, i) => Object.assign(q, { id: i }));
  const RARITY = [{ id: 'c', name: 'Common', odds: .58 }, { id: 'r', name: 'Rare', odds: .27 }, { id: 'e', name: 'Epic', odds: .11 }, { id: 'm', name: 'Mythic', odds: .04 }];

  // Character Mode. Shadows are the habits you are leaving behind; a boss guards the end of each chapter.
  const SHADOWS = [
    { id: 'snooze', name: 'Snooze Wraith', shape: 0, line: 'Feeds on five more minutes.' },
    { id: 'scroll', name: 'Scroll Leech', shape: 1, line: 'It only wants a quick look.' },
    { id: 'drift', name: 'Drift Moth', shape: 2, line: 'Pulls your eyes to whatever glows.' },
    { id: 'couch', name: 'Couch Golem', shape: 3, line: 'Heavy, warm, and in no hurry.' },
    { id: 'crave', name: 'Craving Imp', shape: 4, line: 'Just this once, it says. Every day.' },
    { id: 'doubt', name: 'Doubt Shade', shape: 0, line: 'Whispers that Day 1 was a fluke.' },
    { id: 'later', name: 'Later Hound', shape: 1, line: 'Chases every task to tomorrow.' },
    { id: 'static', name: 'Static Swarm', shape: 2, line: 'A thousand small noises.' },
    { id: 'excuse', name: 'Excuse Weaver', shape: 3, line: 'Has a very good reason ready.' },
    { id: 'numb', name: 'Numb Fog', shape: 4, line: 'Makes everything feel like too much.' },
  ];
  // The ten bosses. Each has a painting of its own (`art`, a picture in assets/; how they were made is in art/boss-prompts.md).
  // hue: the colour of each painting's own light (measured from its brightest pixels), for its embers and mist on the Road.
  const BOSSES = [
    { day: 7, art: 'boss-king', hue: '#e6b63f', name: 'The Comfort King', line: 'He has ruled your mornings for years.' },
    { day: 14, art: 'boss-crowd', hue: '#48e3db', name: 'The Hollow Crowd', line: 'Everyone you compare yourself with, in one body.' },
    { day: 21, art: 'boss-engine', hue: '#e87a24', name: 'The Tomorrow Engine', line: 'It runs on every plan you put off.' },
    { day: 28, art: 'boss-quitter', hue: '#e27893', name: 'The Quiet Quitter', line: 'It does not attack. It waits for you to stop.' },
    { day: 35, art: 'boss-wall', hue: '#e04050', name: 'The Halfway Wall', line: 'Most journeys end at this gate.' },
    { day: 42, art: 'boss-appetite', hue: '#ace452', name: 'The Old Appetite', line: 'It remembers what you used to reach for.' },
    { day: 49, art: 'boss-god', hue: '#6370e4', name: 'The Bored God', line: 'Nothing is new any more. That is the test.' },
    { day: 56, art: 'boss-mirror', hue: '#6da3e2', name: 'The Mirror', line: 'It knows every excuse, because they are yours.' },
    { day: 63, art: 'boss-doubt', hue: '#ece8f4', name: 'The Last Doubt', line: 'One chapter left, and it asks: why bother?' },
    { day: 70, art: 'boss-self', hue: '#e5249a', name: 'The One You Were', line: 'The final boss was always the person who started.' },
  ];
  // The places of the road, with Character Mode on: before every step but the boss's the player picks one of two. What
  // each asks of the day's own board, and what it gives (the numbers are the engine's).
  const PLACES = {
    shadow: { name: 'Shadow', icon: 'shade', asks: 'Three quarters of the day', gives: '15 XP, and sometimes gear' },
    long: { name: 'Long Shadow', icon: 'longshade', asks: 'The whole board', gives: '40 XP and a sure piece of gear' },
    cache: { name: 'Cache', icon: 'cards', asks: 'Half the board', gives: 'A card you do not have yet' },
    camp: { name: 'Camp', icon: 'bed', asks: 'A kept day', gives: 'A rest day for your pack' },
    cross: { name: 'Crossroads', icon: 'fork', asks: 'One habit, a rung higher', gives: '25 XP and 5 points off the boss' },
    page: { name: 'Page', icon: 'feather', asks: 'Three lines in your journal', gives: '20 XP and a card with better odds' },
    mist: { name: 'Mist', icon: 'mist', asks: 'Shown by your first task there', gives: 'One of Shadow, Cache, Camp or Page' },
  };
  const G = (id, name, slot, tier, stat, n) => ({ id, name, slot, tier, stat, n });
  const GEAR = [
    G('g1', 'Worn Laces', 'kit', 1, 'str', 1), G('g2', 'Chipped Mug', 'charm', 1, 'foc', 1), G('g3', 'Dog-eared Notebook', 'charm', 1, 'wis', 1),
    G('g4', 'Grey Hood', 'kit', 1, 'dis', 1), G('g5', 'Practice Blade', 'blade', 1, 'con', 1), G('g6', 'Alarm Bell', 'charm', 1, 'dis', 1),
    G('g7', 'Ember Wraps', 'kit', 2, 'str', 2), G('g8', 'Dawn Edge', 'blade', 2, 'dis', 2), G('g9', 'Stillwater Beads', 'charm', 2, 'foc', 2),
    G('g10', 'Reader’s Lamp', 'charm', 2, 'wis', 2), G('g11', 'Runner’s Jacket', 'kit', 2, 'con', 2), G('g12', 'Coal Knife', 'blade', 2, 'str', 2),
    G('g13', 'Sunforged Blade', 'blade', 3, 'con', 4), G('g14', 'Furnace Coat', 'kit', 3, 'str', 4), G('g15', 'Quiet Mind Sigil', 'charm', 3, 'foc', 4),
    G('g16', 'Ledger of Days', 'charm', 3, 'dis', 4), G('g17', 'Ash Crown', 'kit', 3, 'wis', 4),
    G('g18', 'Dawn of Week Ten', 'blade', 4, 'con', 7), G('g19', 'Mantle of the New Baseline', 'kit', 4, 'dis', 7), G('g20', 'Heart of the Ember', 'charm', 4, 'str', 7),
  ];
  const SLOTS = [{ id: 'blade', name: 'Blade' }, { id: 'kit', name: 'Kit' }, { id: 'charm', name: 'Charm' }];

  // The league. With no accounts there is nobody real to rank against, so the rivals are simulated on this
  // device and the app says so. `pace` is the XP a rival makes on an average day.
  // The six leagues are titles, lowest first (the owner's pick, 4 Dec 2026). Until then they were metals; OLD_LEAGUE maps those
  // names, still found in saves and in friend codes from older copies, to the title in the same place.
  const LEAGUE = [
    { name: 'Rookie', min: 0 }, { name: 'Adept', min: 500 }, { name: 'Veteran', min: 1400 }, { name: 'Elite', min: 2800 }, { name: 'Master', min: 4400 }, { name: 'Legend', min: 5600 },
  ];
  const OLD_LEAGUE = { Bronze: 'Rookie', Silver: 'Adept', Gold: 'Veteran', Platinum: 'Elite', Diamond: 'Master', Ascendant: 'Legend' };
  const R = (name, flag, oath, pace) => ({ name, flag, oath, pace });
  const RIVALS = [
    R('Mira', '🇩🇪', 'Run a 10K without stopping', 196), R('Jonas', '🇸🇪', 'Up at six, every weekday', 188), R('Aiko', '🇯🇵', 'Read four books', 181),
    R('Mateo', '🇦🇷', 'No sugar until the 31st', 176), R('Zeynep', '🇹🇷', 'Finish my portfolio', 171), R('Arjun', '🇮🇳', 'Meditate every single day', 167),
    R('Lena', '🇦🇹', 'Phone under two hours', 162), R('Tomás', '🇵🇹', 'Twenty pull-ups', 158), R('Noor', '🇳🇱', 'Sleep before midnight', 153),
    R('Kenji', '🇯🇵', 'Ship the side project', 149), R('Sofia', '🇮🇹', 'Cook every dinner', 145), R('Luca', '🇨🇭', 'Bench my bodyweight', 141),
    R('Amara', '🇳🇬', 'Write 500 words a day', 137), R('Deniz', '🇹🇷', 'Save a full month of rent', 133), R('Yuki', '🇯🇵', 'Stretch every morning', 129),
    R('Priya', '🇮🇳', 'Pass the exam', 125), R('Emre', '🇹🇷', 'Cold showers all month', 121), R('Hana', '🇰🇷', 'Journal every night', 117),
    R('Oskar', '🇵🇱', 'Run a sub-50 10K', 113), R('Inês', '🇧🇷', 'No takeaway food', 109), R('Rafael', '🇪🇸', 'Learn 300 words of German', 105),
    R('Selin', '🇹🇷', 'Ten thousand steps a day', 101), R('Dae-ho', '🇰🇷', 'Quit energy drinks', 97), R('Freya', '🇩🇰', 'Swim twice a week', 93),
    R('Malik', '🇲🇦', 'Two litres of water a day', 89), R('Nina', '🇺🇦', 'Finish the course', 85), R('Viktor', '🇨🇿', 'Deadlift 140 kg', 81),
    R('Ayla', '🇦🇿', 'Wake before the sun', 77), R('Theo', '🇬🇷', 'No screens in bed', 73), R('Sana', '🇵🇰', 'Read every night', 69),
    R('Bruno', '🇧🇷', 'Fifty push-ups in a row', 65), R('Kiona', '🇺🇸', 'Call home every week', 61), R('Idris', '🇬🇧', 'Clear my inbox daily', 57),
    R('Maya', '🇮🇱', 'Walk to work', 53), R('Felix', '🇫🇷', 'Practise guitar daily', 49), R('Leila', '🇮🇷', 'Drink less coffee', 45),
    R('Andre', '🇿🇦', 'Plank for three minutes', 41), R('Jun', '🇨🇳', 'Bed made, every day', 36), R('Elsa', '🇫🇮', 'One long walk a week', 30),
  ];

  // Suggestions the Insight tab can offer. `need` and `lack` are habits that must or must not be in the plan.
  const SUGGEST = [
    { id: 'protein', habit: 'protein', need: ['run', 'pushups', 'workout'], lack: ['protein'], title: 'Protein to match the training', why: 'Training is in your plan. Recovery is the part you are not tracking yet.' },
    { id: 'phonebed', habit: 'phonebed', need: ['sleep'], lack: ['phonebed'], title: 'Phone down before bed', why: 'Lights out is in your plan. The last screen of the night decides whether it works.' },
    { id: 'stretch', habit: 'stretch', need: ['run', 'workout', 'pushups'], lack: ['stretch'], title: 'Ten minutes of stretching', why: 'More load needs more recovery. This keeps the next session from hurting.' },
    { id: 'journal', habit: 'journal', need: [], lack: ['journal'], title: 'Three lines at night', why: 'Three lines a night, and in a few weeks you can read back what helped and what did not.' },
    { id: 'walk', habit: 'walk', need: [], lack: ['walk', 'run'], title: 'A daily walk', why: 'There is no cardio in your plan. This is the easiest way in.' },
    { id: 'deepwork', habit: 'deepwork', need: ['meditate', 'screen'], lack: ['deepwork', 'study'], title: 'One block of deep work', why: 'You already train your focus. Point it at something that matters.' },
    { id: 'bed', habit: 'bed', need: ['wake'], lack: ['bed'], title: 'Make your bed', why: 'Waking early is in your plan. Add one small finished thing straight after.' },
    { id: 'read', habit: 'read', need: [], lack: ['read', 'study'], title: 'A few pages a day', why: 'Nothing in your plan feeds Wisdom yet.' },
  ];
  const TIPS = [
    { stat: 'dis', title: 'Shrink the first step', text: 'When a task feels heavy, do the first two minutes only. Shoes on. Book open. Most days you will keep going.' },
    { stat: 'dis', title: 'Tie it to something fixed', text: 'After coffee, water. After brushing teeth, push-ups. A habit with an anchor does not need a reminder.' },
    { stat: 'foc', title: 'Make the phone inconvenient', text: 'Another room beats willpower. The distance does the work so you do not have to.' },
    { stat: 'foc', title: 'One tab, one task', text: 'Decide what done looks like before you start the timer, and close everything that is not it.' },
    { stat: 'str', title: 'Count the week, not the day', text: 'A bad session still counts. Three average workouts beat one perfect one.' },
    { stat: 'str', title: 'Eat for tomorrow', text: 'Protein and water tonight are tomorrow morning’s energy.' },
    { stat: 'con', title: 'Keep the smallest promise', text: 'Confidence is a record of kept promises. Two tasks keep the streak. Start there on bad days.' },
    { stat: 'con', title: 'Look back on purpose', text: 'Open Day 1 in your journal once a week. The distance is the proof.' },
    { stat: 'wis', title: 'Read with a pen', text: 'One underlined sentence a day is worth more than twenty pages you forget.' },
    { stat: 'wis', title: 'Ask what the day taught', text: 'One line in the journal: what worked, what did not. That is the whole method.' },
  ];

  // ----- the tools -----
  const FOCUS = [{ min: 15, name: 'Sprint' }, { min: 25, name: 'Classic' }, { min: 45, name: 'Deep' }, { min: 60, name: 'Marathon' }];
  // Guided sessions. `breath` is seconds of in, hold, out, hold. `say` is spoken (and shown) at the given minute mark, `end` in
  // the last seconds. From minute `free` on, the count is let go. Every line has a clip for each voice (voice/, checked by the build).
  const CALM = [
    { id: 'box', name: 'Box breathing', min: 4, breath: [4, 4, 4, 4], line: 'Four in, four hold, four out, four hold. Steadies a racing head.',
      say: [[0, 'Sit tall. Let your shoulders drop. Follow the square.'], [1, 'If your mind wanders, that is the exercise. Come back to the count.'], [2, 'Slow the breath a little more. Nothing to solve right now.'], [3, 'One minute left. Stay with the edges of each breath.']], end: 'That is four minutes. Let your breathing go back to normal.' },
    { id: 'down', name: 'Wind down', min: 5, breath: [4, 7, 8, 0], line: 'In for four, hold for seven, out for eight. For the end of the day.',
      say: [[0, 'Lie back or sit. Breathe in through the nose, out slowly through the mouth.'], [1, 'Let the out-breath be longer than feels natural.'], [2, 'Unclench the jaw. Let the tongue rest.'], [3, 'The day is finished. Whatever is undone can wait until morning.'], [4, 'Now let your breathing find its own pace.']], free: 4, end: 'That is the session. Stay as you are, as long as you like.' },
    { id: 'scan', name: 'Body scan', min: 6, breath: [5, 0, 5, 0], line: 'A slow walk of attention from head to feet.',
      say: [[0, 'Close your eyes. Breathe in for five, out for five.'], [1, 'Bring your attention to your forehead, your eyes, your jaw. Let them soften.'], [2, 'Move down to the neck and shoulders. Let them drop away from the ears.'], [3, 'Notice the chest and the belly, rising and falling without help.'], [4, 'Feel the hips, the legs, the weight of the feet.'], [5, 'Hold the whole body in mind at once.']], end: 'Open your eyes when you are ready. That is the session.' },
    { id: 'still', name: 'Plain sitting', min: 10, breath: [5, 0, 5, 0], line: 'No voice. A bell at the start and the end.', say: [] },
  ];
  // Summaries are written for this app, in its own words, of books that are in the public domain.
  const B = (id, title, who, year, art, ideas, act) => ({ id, title, who, year, art, ideas, act });
  const BOOKS = [
    B('meditations', 'Meditations', 'Marcus Aurelius', 'c. 170', 'meditate', [
      ['You control one thing', 'Events are outside you. Your judgement of them is not. Most of what hurts is the story added on top of what happened.'],
      ['Get up for the work', 'An emperor wrote notes to himself about not wanting to leave his bed. His answer: a person is made for doing, not for being warm.'],
      ['Stop describing a good person', 'He wastes no pages on what virtue is in theory. The instruction is to be it, today, in the next small act.'],
      ['Thoughts dye the mind', 'Whatever you think about most colours everything else. Choose the dye with care.'],
      ['Life is short, so be kind now', 'He reminds himself often that time is brief. Not to despair, but to stop postponing the good he could do.'],
    ], 'Tonight, write one thing that upset you today, then the judgement you added to it.'),
    B('enchiridion', 'The Enchiridion', 'Epictetus', 'c. 125', 'desk', [
      ['Two lists', 'Some things are up to you: opinions, aims, effort. Others are not: body, reputation, outcomes. Peace starts with not mixing the lists.'],
      ['It is the opinion that stings', 'People are troubled by what they believe about events, not by the events. Change the belief and the sting goes.'],
      ['Decide who you are, then act like it', 'Say what you would be first. Then do what that person would do, especially when it is inconvenient.'],
      ['Nothing great is sudden', 'Even a fig needs time to flower, fruit and ripen. Expect the same patience from your own progress.'],
      ['Every hardship is a sparring partner', 'A difficulty shows what you are made of, and it is also what makes you. Treat it as training.'],
    ], 'Pick one worry. Put it on the right list. Act only if it is on yours.'),
    B('letters', 'Letters to Lucilius', 'Seneca', 'c. 65', 'read', [
      ['Guard your time like money', 'People protect their property and give their hours away to anyone who asks. Only time cannot be earned back.'],
      ['Fear is bigger than the facts', 'More things frighten us than hurt us. Much of what you dread will be smaller when it arrives, or will not arrive.'],
      ['Know your harbour', 'Without a destination no wind helps. A plan fails less from lack of effort than from lack of aim.'],
      ['Rich is wanting less', 'Poverty is craving more, not owning little. Enough is a decision.'],
      ['Start with today', 'Take hold of today’s task and you will lean less on tomorrow. Postponing is how a life goes missing.'],
    ], 'Write down where one hour went today that you would not have sold for money.'),
    B('tao', 'Tao Te Ching', 'Lao Tzu', 'c. 400 BC', 'water', [
      ['Soft beats hard', 'Water is the softest thing and wears away stone. Persistence without force gets further than force without persistence.'],
      ['Mastery starts inside', 'Beating others takes strength. Mastering yourself takes something greater.'],
      ['Begin while it is small', 'Deal with the difficult while it is still easy. A tree as wide as your arms began as a sprout.'],
      ['One step', 'A journey of a thousand li begins beneath your feet. The size of the goal does not change the size of the next step.'],
      ['Less, done well', 'The sage does not hoard or hurry. Remove what is not needed and what is left works.'],
    ], 'Find the smallest version of the task you are avoiding. Do that.'),
    B('selfreliance', 'Self-Reliance', 'Ralph Waldo Emerson', '1841', 'run', [
      ['Trust yourself', 'The thought you dismissed because it was yours will come back to you in someone else’s mouth. Take it seriously the first time.'],
      ['Do your work', 'You become visible through what you do. Each finished task reinforces the person who did it.'],
      ['Consistency is not the goal', 'Do not stay loyal to an old opinion for its own sake. Speak what you think today, even if it contradicts yesterday.'],
      ['Envy is ignorance', 'Imitating someone else is giving up the one plot of ground that was given to you to work.'],
      ['Peace is home-made', 'Nothing outside can settle you. Only living by your own principles does.'],
    ], 'Do one thing today the way you think it should be done, not the way it is usually done.'),
    B('walden', 'Walden', 'Henry David Thoreau', '1854', 'wake', [
      ['Live deliberately', 'He went to the woods to face only the essentials, and to avoid finding at the end that he had not lived.'],
      ['Price things in life', 'What something costs is the amount of life you trade for it. Many bargains look different in those units.'],
      ['Simplify', 'Life gets frittered away by detail. Keep your accounts on a thumbnail.'],
      ['Mornings are a chance', 'To be awake is to be alive. Every dawn is an invitation to make the day as simple and clear as nature is.'],
      ['Walk toward the life you imagined', 'Advance confidently in that direction and you meet a success you did not expect in ordinary hours.'],
    ], 'Cross one thing off this week that you are doing only out of habit.'),
    B('habit', 'Habit', 'William James', '1890', 'strength', [
      ['Habit is a flywheel', 'What you repeat becomes effortless, for good or bad. The aim is to make useful actions automatic as early as possible.'],
      ['Launch hard', 'Start a new habit with as much momentum as you can gather: tell people, set the room up, burn the boats.'],
      ['No exceptions at first', 'One slip undoes more than many good days wind up, like dropping a ball of string you were carefully winding.'],
      ['Act on the first chance', 'A resolution counts only when it meets a moment. Use the very first one that comes.'],
      ['Do a little hard thing daily', 'Keep the faculty of effort alive with small voluntary discipline, so it is there when a real test comes.'],
    ], 'Choose the habit that matters most and decide the exact moment it happens tomorrow.'),
    B('asaman', 'As a Man Thinketh', 'James Allen', '1903', 'meditate', [
      ['Thought builds character', 'A person is the sum of their thoughts. Acts are the blossom, joy and suffering the fruit.'],
      ['Circumstances reveal you', 'Conditions do not make a person so much as show them to themselves.'],
      ['The body listens', 'The body follows the mind. Anxious thoughts wear it down; clear ones keep it well.'],
      ['Aim, then stay', 'A thought linked to a purpose becomes a force. Those with no central aim fall to worry and doubt.'],
      ['Calm is strength', 'Self-control is strength, right thought is mastery, calmness is power.'],
    ], 'Catch one thought today that is working against you, and replace it once.'),
  ];
  // Workout templates. Each move is [name, sets, reps or seconds].
  const LIFTS = [
    { id: 'push', name: 'Push Day', art: 'strength', moves: [['Bench press', 4, 8], ['Overhead press', 4, 6], ['Push-up', 3, 12], ['Dip', 3, 8]] },
    { id: 'pull', name: 'Pull Day', art: 'strength', moves: [['Deadlift', 3, 5], ['Pull-up', 4, 6], ['Barbell row', 4, 8], ['Biceps curl', 3, 12]] },
    { id: 'legs', name: 'Leg Day', art: 'run', moves: [['Squat', 4, 8], ['Romanian deadlift', 3, 10], ['Walking lunge', 3, 12], ['Calf raise', 3, 15]] },
    { id: 'hero', name: 'Hero Routine', art: 'strength', moves: [['Push-up', 5, 20], ['Sit-up', 5, 20], ['Squat', 5, 20]], line: '100 push-ups, 100 sit-ups, 100 squats. Then run.' },
    { id: 'home', name: 'No Kit', art: 'strength', moves: [['Push-up', 3, 12], ['Squat', 3, 15], ['Plank (sec)', 3, 40], ['Glute bridge', 3, 15]] },
  ];
  // A short food list for the fuel log: [name, kcal, protein in g].
  const FOODS = [
    ['Chicken breast, 150 g', 250, 46], ['Eggs, 2', 150, 13], ['Greek yoghurt, 200 g', 190, 18], ['Protein shake', 130, 24], ['Rice, 1 bowl', 260, 5],
    ['Oats, 60 g', 230, 8], ['Tuna, 1 can', 130, 28], ['Lentils, 1 bowl', 230, 18], ['Beef, 150 g', 330, 38], ['Salmon, 150 g', 310, 31],
    ['Bread, 2 slices', 160, 6], ['Banana', 105, 1], ['Apple', 95, 0], ['Nuts, a handful', 180, 6], ['Cheese, 40 g', 160, 10],
    ['Pasta, 1 plate', 380, 13], ['Salad bowl', 150, 4], ['Milk, 1 glass', 120, 8], ['Tofu, 150 g', 180, 20], ['Chocolate bar', 240, 3],
  ];
  const MOODS = [{ id: 1, name: 'Rough' }, { id: 2, name: 'Low' }, { id: 3, name: 'Okay' }, { id: 4, name: 'Good' }, { id: 5, name: 'Great' }];

  // ----- the small print -----
  // The privacy policy and the credits, kept as data so that the screens in Settings and the pages on the site
  // (privacy.html and support.html, written by legal.js) say the same thing. Each section is a heading and its
  // paragraphs. Change the date when the meaning of the policy changes.
  const SITE = 'https://kcglr.github.io/ascend-gym-project/66/';
  const LEGAL = {
    site: SITE, privacyUrl: SITE + 'privacy.html', supportUrl: SITE + 'support.html',
    contactUrl: 'https://github.com/kcglr/ascend-gym-project/issues', contactName: 'the issue list on GitHub',
    updated: '3 December 2026',
    privacy: [
      ['The short version', ['The Logged In app has no accounts, no sign-in and no server. What you enter stays on your device. The developer of Logged In does not collect, see, sell or share your data, and the app carries no advertising, no analytics and no tracking code.']],
      ['What the app keeps on your device', ['The name you type, your answers to the opening questions, your program and its tasks, what you log (amounts, times, workouts, food entries), your streak, XP, level, achievements, cards and gear, your journal entries, moods and the photos you add to them, your league oath, the friend codes you have added, and your settings.', 'All of it is kept in the app’s own storage on your device. None of it is sent to the developer or to anyone else.']],
      ['What leaves your device, and only when you choose', ['A backup. When you save a backup file or copy the backup as text, the app hands it to you, and it goes wherever you put it. A backup holds everything listed above except the journal photos.', 'A friend code. When you copy your code, it holds your name as typed, your day, streak, level, season XP and league, your oath, how many tasks you finished today and the names of your last five finished tasks. It goes to whoever you give it to. There is no server in between.', 'A shared card. When you share a card of the day, your phone’s share sheet sends the text to the app you pick.']],
      ['Camera and photos', ['The app opens the camera or your photo library only when you add a photo to a journal entry. The photo is stored on your device and is not part of a backup.']],
      ['Voice, sound and vibration', ['Spoken guidance plays voices that are part of the app, or the voice built into your device. Other sounds are made by the app as it runs. The app never records you and never uses the microphone.']],
      ['The league and friends', ['The rivals on the league table are simulated on your device and say so. They are not real people, and nothing about you is sent anywhere to rank you. A friend exists in your app only as the code they gave you.']],
      ['Apple, the App Store and your phone’s backups', ['If you install Logged In from the App Store or TestFlight, Apple handles the download under its own privacy policy. If you have agreed on your phone to share analytics with app developers, Apple may show the developer crash reports and usage figures that do not identify you.', 'If you back up your phone, for example to iCloud, the app’s data is part of that backup under your own account.']],
      ['The web version', ['The web version is hosted on GitHub Pages. Like any web host, GitHub receives technical data such as your IP address when the page loads, under GitHub’s own privacy statement. The app sets no cookies. It keeps its data in your browser’s storage and keeps a copy of itself there so that it opens without a connection.']],
      ['Children', ['Logged In is not directed at children under 13, and it collects no personal data from anyone.']],
      ['Deleting your data', ['Settings, Erase everything removes it all from the app. Deleting the app, or clearing the site’s data in your browser, does the same. Since the developer holds none of your data, there is nothing to ask the developer to delete.']],
      ['Your rights', ['Laws such as the GDPR in Europe, the KVKK in Türkiye and the CCPA in California give you rights over personal data that a company holds about you. The developer of Logged In holds none. If you have a question about that, write through the contact below.']],
      ['Changes', ['If this policy changes, the new text is published on this page with a new date. A change that would let any data leave your device would also be announced inside the app before it takes effect.']],
    ],
    credits: [
      ['Made for this app', ['The mark, the icons, the screens, the text (apart from the quotes on the cards) and the sounds were made for Logged In. The sounds are produced by the app as it runs. The two session voices, Maren and Edmund, are synthetic voices made for Logged In; no person’s voice was copied.', 'Logged In is an independent app. It is not affiliated with, sponsored by or endorsed by any other app, company, show or publisher.']],
      ['Paintings', ['Every painting in the Logged In app (the scenes, the task pictures, the picture on each card, the bosses and the keepsake), the achievement icons, the places on the road and the league badges were generated for this app with image models, from prompts written for it that describe a scene and a palette and name no artist, show, game, app or person. They do not show real people.', 'The picture on the app icon was generated the same way and then recoloured for this app.', 'In the iPhone app the bosses move: each loop was made with a video model from that boss’s own painting, from a prompt that describes only motion, and it carries no sound.']],
      ['Cards and book summaries', ['Each card of the day is one line from a book that is in the public domain, with its author and source. The lines from Seneca, Sun Tzu and Virgil were translated for this app. The eight book summaries were written for this app, in its own words, about books that are in the public domain.']],
      ['Fonts', ['Saira, © 2020 The Saira Project Authors. Figtree, © 2022 The Figtree Project Authors. JetBrains Mono, © 2020 The JetBrains Mono Project Authors. All three are used under the SIL Open Font License, Version 1.1, and the licence text is carried inside the app with the fonts.', 'Literata, © 2017 The Literata Project Authors, is used under the same licence, and its licence text is carried inside the app with it.']],
      ['Open-source software', ['The iPhone and Android apps are built with Capacitor, © 2017-present Drifty Co., used under the MIT License: “Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the “Software”), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED “AS IS”, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.”']],
      ['Your health', ['Logged In is a habit tracker, not medical advice. Talk to a doctor before you start a new exercise plan, cold exposure or a change of diet, and stop if something hurts.']],
    ],
  };


  // Every painting a task can wear. Each habit has its own (art: 't-<habit>'); the eight extras are for a player's own
  // tasks and sit with the stat named here. The eleven older scenes stay in the picker as Classic. Prompts and jobs:
  // art/task-prompts.md.
  const EXTRA_ART = { 't-x-cook': 'dis', 't-x-plants': 'dis', 't-x-sketch': 'foc', 't-x-learn': 'wis', 't-x-cycle': 'str', 't-x-swim': 'str', 't-x-rope': 'con', 't-x-music': 'con' };
  const CLASSIC_ART = ['run', 'strength', 'meditate', 'read', 'water', 'wake', 'shower', 'sleep', 'phone', 'desk', 'meal'];
  return { STATS, HABITS, EXTRA_ART, CLASSIC_ART, HERO, HERO_TO, QUIZ, BASE, GOAL_STAT, GOAL_HABITS, FIX, PACE, CLASSES, ACH, TIERS, QUOTES, RARITY, SHADOWS, BOSSES, PLACES, GEAR, SLOTS, LEAGUE, OLD_LEAGUE, RIVALS, SUGGEST, TIPS, FOCUS, CALM, BOOKS, LIFTS, FOODS, MOODS, LEGAL };
})();
if (typeof module !== 'undefined') module.exports = D66;
