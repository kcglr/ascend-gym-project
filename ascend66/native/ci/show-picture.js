// Writes a small copy of a picture of the screen into the log of the build, as text: a JPEG in base64
// between two marker lines. The picture itself is kept with the files of the run; this copy is for a reader
// who can open the log of a run but not its files.
//   node ascend66/native/ci/show-picture.js <picture.png> <name>
// To get the picture back from a saved log: take the lines between the markers, remove what the log puts in
// front of each line, and decode them as base64.
const fs = require('fs');
const { PNG } = require('pngjs'), jpeg = require('jpeg-js');

const [file, name] = process.argv.slice(2);
if (!file || !name) { console.error('Use: show-picture.js <picture.png> <name>'); process.exit(2); }
const big = PNG.sync.read(fs.readFileSync(file));

// Each pixel of the copy is the average of a square of the picture, with the side chosen so that the copy
// is about 1300 pixels high or less.
const step = Math.max(1, Math.ceil(big.height / 1300));
const w = Math.floor(big.width / step), h = Math.floor(big.height / step), small = Buffer.alloc(w * h * 4);
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
  let r = 0, g = 0, b = 0;
  for (let dy = 0; dy < step; dy++) for (let dx = 0; dx < step; dx++) {
    const i = ((y * step + dy) * big.width + x * step + dx) * 4;
    r += big.data[i]; g += big.data[i + 1]; b += big.data[i + 2];
  }
  const o = (y * w + x) * 4, n = step * step;
  small[o] = Math.round(r / n); small[o + 1] = Math.round(g / n); small[o + 2] = Math.round(b / n); small[o + 3] = 255;
}
const text = jpeg.encode({ data: small, width: w, height: h }, 62).data.toString('base64');

console.log('::group::A small copy of the picture (' + w + ' x ' + h + '), as text');
console.log('-----BEGIN PICTURE ' + name + '-----');
// Long lines, and so few of them: a runner under load takes in what a step writes line by line, about a hundred
// lines a second, and stops a few seconds after the step has ended. A picture of 500 short lines at the end of
// a step was cut off that way, together with everything written after it.
for (let i = 0; i < text.length; i += 2000) console.log(text.slice(i, i + 2000));
console.log('-----END PICTURE ' + name + '-----');
console.log('::endgroup::');
