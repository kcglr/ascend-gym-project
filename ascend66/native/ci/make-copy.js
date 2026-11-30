// Writes a copy of a save, as the native app keeps one in its own folder (see src/native.js): a journey that
// began today, by the name of Mika. The builds put it into a freshly installed app, whose web storage is empty,
// to see the app take it back at its next start.
//   node ascend66/native/ci/make-copy.js > ascend66-save-a.json
const E = require('../../src/engine.js');
const S = E.fresh(31);
S.name = 'Mika';
E.begin(S, { goal: 3, wake: 1, water: 0, move: 1, sleep: 1, phone: 1, read: 0, focus: 1, grit: 1, self: 1, pace: 1 }, ['water', 'read', 'wake', 'pushups'], {}, Date.now());
// The save is written with line breaks, which the app's own writing never has. So the app, having taken this
// copy back, writes its own into the second file, and a build can see that writing works as well as reading.
process.stdout.write(JSON.stringify({ n: 1, save: JSON.stringify(S, null, 1) }));
