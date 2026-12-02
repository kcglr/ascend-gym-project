// Prints the id of an iPhone simulator of the newest iOS this Mac has, for the build on GitHub to open the
// app in. The name of the phone goes to the error stream, so the id is all that a script reads.
//   node ascend66/native/ci/pick-simulator.js
const { execFileSync } = require('child_process');

const all = JSON.parse(execFileSync('xcrun', ['simctl', 'list', 'devices', 'available', '-j'], { encoding: 'utf8' })).devices;
const version = key => (key.match(/iOS-([\d-]+)$/) || ['', '0'])[1].split('-').map(Number);
const older = (a, b) => { for (let i = 0; i < 3; i++) { const d = (a[i] || 0) - (b[i] || 0); if (d) return d; } return 0; };
const phones = key => all[key].filter(d => /^iPhone/.test(d.name));
const systems = Object.keys(all).filter(key => /SimRuntime\.iOS-/.test(key) && phones(key).length).sort((a, b) => older(version(a), version(b)));
if (!systems.length) { console.error('This Mac has no iPhone simulator.'); process.exit(1); }

const newest = systems[systems.length - 1], list = phones(newest);
const phone = list.find(d => /^iPhone \d+$/.test(d.name)) || list[0];        // the plain model of the year, if it is there
console.error('Simulator: ' + phone.name + ' with iOS ' + version(newest).join('.'));
console.log(phone.udid);
