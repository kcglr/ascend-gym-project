// Draws the home-screen icons and the iPhone launch pictures of Ascend 66.
// Run from the repository root:   node ascend66/art/icons.js [icons|splash|native]
// With `native` it draws only the icons and launch pictures of the native app, into ascend66/native/ios and
// ascend66/native/android. With no word it draws the web app's icons and launch pictures.
//
// It needs Playwright with Chromium (npm install --no-save playwright && npx playwright install chromium).
// Nothing here comes from an image model: the mark is the two chevrons of the logo, drawn as SVG, and the
// launch pictures are the app's own background with the mark and its name. Re-running gives the same files.
// It writes ascend66/icons/*.png, ascend66/splash/*.jpg and ascend66/splash/splash.json (the list build.js
// turns into <link> tags).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const at = (...p) => path.join(__dirname, '..', ...p);
const only = process.argv[2] || '';

// Every iPhone screen from the first SE on: CSS width, CSS height, pixel ratio.
const PHONES = [
  [320, 568, 2], // SE (1st generation)
  [375, 667, 2], // 6, 7, 8, SE (2nd and 3rd generation)
  [414, 736, 3], // 6, 7, 8 Plus
  [375, 812, 3], // X, XS, 11 Pro, 12 mini, 13 mini
  [414, 896, 2], // XR, 11
  [414, 896, 3], // XS Max, 11 Pro Max
  [390, 844, 3], // 12, 13, 14, 16e
  [428, 926, 3], // 12 and 13 Pro Max, 14 Plus
  [393, 852, 3], // 14 Pro, 15, 15 Pro, 16
  [430, 932, 3], // 14 Pro Max, 15 Plus, 15 Pro Max, 16 Plus
  [402, 874, 3], // 16 Pro, 17, 17 Pro
  [440, 956, 3], // 16 Pro Max, 17 Pro Max
  [420, 912, 3], // Air
];

// The mark on its orange tile. `round` is the corner radius as a share of the side (0 fills the square, for
// icons the phone cuts to its own shape), `scale` is how large the chevrons are drawn.
function tile(round, scale) {
  const chevrons = 'M8 16.5l8-8 8 8M8 24l8-8 8 8';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="100%" height="100%">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9146"/><stop offset=".55" stop-color="#ff6a1a"/><stop offset="1" stop-color="#ee4c05"/></linearGradient>
    <radialGradient id="h" cx=".28" cy=".1" r=".85"><stop offset="0" stop-color="#ffe1b8" stop-opacity=".6"/><stop offset=".55" stop-color="#ffb070" stop-opacity="0"/></radialGradient>
    <radialGradient id="v" cx=".5" cy=".5" r=".72"><stop offset=".7" stop-color="#7a2603" stop-opacity="0"/><stop offset="1" stop-color="#7a2603" stop-opacity=".42"/></radialGradient>
  </defs>
  <rect width="512" height="512" rx="${512 * round}" fill="url(#g)"/>
  <rect width="512" height="512" rx="${512 * round}" fill="url(#h)"/>
  <rect width="512" height="512" rx="${512 * round}" fill="url(#v)"/>
  <g transform="translate(256 262) scale(${scale}) translate(-16 -16.25)" fill="none" stroke-width="3.5" stroke-linecap="square" stroke-linejoin="miter">
    <path d="${chevrons}" stroke="#b6440a" transform="translate(0 1.05)"/>
    <path d="${chevrons}" stroke="#170b03"/>
  </g>
</svg>`;
}

const font = f => 'data:font/woff2;base64,' + fs.readFileSync(at('fonts', f)).toString('base64');
const splashPage = () => `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: "Archivo"; font-weight: 100 900; font-stretch: 62% 125%; src: url(${font('archivo-latin.woff2')}) format("woff2"); }
@font-face { font-family: "JetBrains Mono"; font-weight: 400 700; src: url(${font('jetbrains-mono-latin.woff2')}) format("woff2"); }
* { box-sizing: border-box; margin: 0; }
html, body { height: 100%; }
body { display: grid; place-items: center; background: radial-gradient(120% 46% at 50% -8%, rgba(255, 106, 26, .22), transparent 62%), radial-gradient(90% 40% at 100% 108%, rgba(255, 106, 26, .09), transparent 60%), #0b0a09; color: #f2e9d8; }
main { display: grid; justify-items: center; gap: 22px; margin-top: -6vh; }
.mark { width: 104px; height: 104px; border-radius: 25px; overflow: hidden; box-shadow: 0 7px 0 #a33c06, 0 0 70px rgba(255, 106, 26, .5); }
h1 { font: 900 50px/.9 "Archivo", sans-serif; font-stretch: 62%; letter-spacing: .01em; text-transform: uppercase; }
h1 b { color: #ff6a1a; text-shadow: 0 0 34px rgba(255, 106, 26, .55); }
p { font: 600 10.5px/1 "JetBrains Mono", monospace; letter-spacing: .2em; text-transform: uppercase; color: #a89f90; }
</style><main><div class="mark">${tile(0, 15.5)}</div><h1>Ascend <b>66</b></h1><p>Sixty-six days. One new baseline.</p></main>`;

// The launch picture of the native app. Every size is a share of the picture's height, so one page serves a
// phone in portrait, a phone on its side and the square an iPhone cuts its launch screen from (it shows the
// middle of the square at the height of the screen, which makes the mark the size it has in the web app's own).
const launchPage = () => `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: "Archivo"; font-weight: 100 900; font-stretch: 62% 125%; src: url(${font('archivo-latin.woff2')}) format("woff2"); }
@font-face { font-family: "JetBrains Mono"; font-weight: 400 700; src: url(${font('jetbrains-mono-latin.woff2')}) format("woff2"); }
* { box-sizing: border-box; margin: 0; }
html, body { height: 100%; }
body { display: grid; place-items: center; background: #0b0a09; color: #f2e9d8; overflow: hidden; } /* flat on purpose: a wide glow makes these pictures many times larger */
main { display: grid; justify-items: center; gap: 2.6vh; margin-top: -6vh; }
.mark { width: 12.2vh; height: 12.2vh; border-radius: 2.93vh; overflow: hidden; box-shadow: 0 .82vh 0 #a33c06, 0 0 8.2vh rgba(255, 106, 26, .5); }
h1 { font: 900 5.87vh/.9 "Archivo", sans-serif; font-stretch: 62%; letter-spacing: .01em; text-transform: uppercase; white-space: nowrap; }
h1 b { color: #ff6a1a; text-shadow: 0 0 4vh rgba(255, 106, 26, .55); }
p { font: 600 1.23vh/1 "JetBrains Mono", monospace; letter-spacing: .2em; text-transform: uppercase; color: #a89f90; white-space: nowrap; }
</style><main><div class="mark">${tile(0, 15.5)}</div><h1>Ascend <b>66</b></h1><p>Sixty-six days. One new baseline.</p></main>`;

// Android: folder suffix, the side of a launcher icon, and the side of the layer an adaptive icon is cut from.
const DENSITIES = [['mdpi', 48, 108], ['hdpi', 72, 162], ['xhdpi', 96, 216], ['xxhdpi', 144, 324], ['xxxhdpi', 192, 432]];
// Android launch pictures of the app template: folder and size.
const LAUNCH = [['drawable', 480, 320], ['drawable-land-mdpi', 480, 320], ['drawable-land-hdpi', 800, 480], ['drawable-land-xhdpi', 1280, 720], ['drawable-land-xxhdpi', 1600, 960], ['drawable-land-xxxhdpi', 1920, 1280],
  ['drawable-port-mdpi', 320, 480], ['drawable-port-hdpi', 480, 800], ['drawable-port-xhdpi', 720, 1280], ['drawable-port-xxhdpi', 960, 1600], ['drawable-port-xxxhdpi', 1280, 1920]];

(async () => {
  const browser = await chromium.launch();
  async function shot(html, w, h, ratio, file, opt) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: ratio });
    const page = await ctx.newPage();
    await page.setContent(html, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot(Object.assign({ path: file }, opt));
    await ctx.close();
  }
  const icon = (round, scale) => `<!doctype html><style>html, body { margin: 0; height: 100%; background: transparent; } svg { display: block; }</style>${tile(round, scale)}`;

  if (only === 'native') {
    const ios = (...p) => at('native', 'ios', 'App', 'App', 'Assets.xcassets', ...p), res = (...p) => at('native', 'android', 'app', 'src', 'main', 'res', ...p);
    const png = { type: 'png', omitBackground: true }, launch = launchPage();
    // The iPhone cuts the icon to its own shape and the store refuses one with transparency: a full square, no alpha.
    await shot(icon(0, 14.5), 1024, 1024, 1, ios('AppIcon.appiconset', 'AppIcon-512@2x.png'), { type: 'png' });
    // One square launch picture, which the launch screen scales to cover the phone. The template keeps it under three names.
    await shot(launch, 1366, 1366, 2, ios('Splash.imageset', 'splash-2732x2732.png'), { type: 'png' });
    for (const copy of ['splash-2732x2732-1.png', 'splash-2732x2732-2.png']) fs.copyFileSync(ios('Splash.imageset', 'splash-2732x2732.png'), ios('Splash.imageset', copy));
    for (const [d, side, layer] of DENSITIES) {
      await shot(icon(.23, 15.5), side, side, 1, res('mipmap-' + d, 'ic_launcher.png'), png);
      await shot(icon(.5, 12.5), side, side, 1, res('mipmap-' + d, 'ic_launcher_round.png'), png);
      // An adaptive icon shows the middle two thirds of this layer, cut to the shape the phone likes: the tile fills it.
      await shot(icon(0, 10.5), layer, layer, 1, res('mipmap-' + d, 'ic_launcher_foreground.png'), { type: 'png' });
    }
    for (const [dir, w, h] of LAUNCH) await shot(launch, w, h, 1, res(dir, 'splash.png'), { type: 'png' });
    console.log('native: the iPhone icon and launch picture, ' + DENSITIES.length * 3 + ' Android icons and ' + LAUNCH.length + ' Android launch pictures in ascend66/native/');
    await browser.close();
    return;
  }
  if (only !== 'splash') {
    fs.mkdirSync(at('icons'), { recursive: true });
    const png = { type: 'png', omitBackground: true };
    await shot(icon(.23, 15.5), 32, 32, 1, at('icons', 'favicon-32.png'), png);
    await shot(icon(.23, 15.5), 192, 192, 1, at('icons', 'icon-192.png'), png);
    await shot(icon(.23, 15.5), 512, 512, 1, at('icons', 'icon-512.png'), png);
    // A maskable icon is cut to a circle or a squircle by the phone: the tile fills the square and the mark stays in the middle.
    await shot(icon(0, 12.5), 192, 192, 1, at('icons', 'icon-maskable-192.png'), { type: 'png' });
    await shot(icon(0, 12.5), 512, 512, 1, at('icons', 'icon-maskable-512.png'), { type: 'png' });
    // iOS rounds the corners itself and wants no transparency.
    await shot(icon(0, 14.5), 180, 180, 1, at('icons', 'apple-touch-icon.png'), { type: 'png' });
    console.log('icons: 6 files in ascend66/icons/');
  }
  if (only !== 'icons') {
    fs.mkdirSync(at('splash'), { recursive: true });
    for (const f of fs.readdirSync(at('splash'))) if (f.endsWith('.jpg')) fs.unlinkSync(at('splash', f));
    const html = splashPage(), list = [];
    for (const [w, h, ratio] of PHONES) {
      const file = `splash-${w * ratio}x${h * ratio}.jpg`;
      await shot(html, w, h, ratio, at('splash', file), { type: 'jpeg', quality: 84 });
      list.push({ width: w, height: h, ratio, file });
    }
    fs.writeFileSync(at('splash', 'splash.json'), JSON.stringify(list, null, 2) + '\n');
    console.log('splash: ' + list.length + ' launch pictures in ascend66/splash/');
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
