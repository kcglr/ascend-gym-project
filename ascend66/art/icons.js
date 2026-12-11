// Makes the home-screen icons and the iPhone launch pictures of Ascend 66.
// Run from the repository root:   node ascend66/art/icons.js [icons|splash|native]
// With `native` it makes only the icons and launch pictures of the native app, into ascend66/native/ios and
// ascend66/native/android. With no word it makes the web app's icons and launch pictures.
//
// It needs Playwright with Chromium (npm install --no-save playwright && npx playwright install chromium).
// The icon is one picture, art/src/icon.png: the hunter's face with one gold eye in a band of light, 1024 pixels
// square and filling the square (icon.md says how it was made, and icon-variants.py makes its dark and tinted versions). This script only scales it and cuts its corners, and sets
// it on the app's own background with the name for the launch pictures. Re-running gives the same files.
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

// The icon picture. `round` is the corner radius as a share of the side (0 leaves the square whole, for icons
// the phone cuts to its own shape). The eye and the band of light sit inside the middle of the square, so a
// phone that cuts it to a circle keeps them.
const ICON = 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, 'src', 'icon.png')).toString('base64');
const tile = round => `<img src="${ICON}" alt="" style="display:block;width:100%;height:100%;border-radius:${round * 100}%">`;

const font = f => 'data:font/woff2;base64,' + fs.readFileSync(at('fonts', f)).toString('base64');
const FACES = () => `@font-face { font-family: "Dela Gothic One"; font-weight: 400; src: url(${font('dela-gothic-one-latin.woff2')}) format("woff2"); }
@font-face { font-family: "Figtree"; font-weight: 300 900; src: url(${font('figtree-latin.woff2')}) format("woff2"); }`;
// The Ink look (A-126): paper, the mark in an ink edge with a hard shadow, the name in the display face with its first
// word reversed out of an ink block, as the app's own posters are.
const splashPage = () => `<!doctype html><meta charset="utf-8"><style>
${FACES()}
* { box-sizing: border-box; margin: 0; }
html, body { height: 100%; }
body { display: grid; place-items: center; background: #f3ebda; color: #16120e; }
main { display: grid; justify-items: center; gap: 24px; margin-top: -6vh; }
.mark { width: 104px; height: 104px; border-radius: 6px; overflow: hidden; border: 3px solid #16120e; box-shadow: 6px 6px 0 #16120e; }
h1 { font: 400 34px/1.1 "Dela Gothic One", sans-serif; white-space: nowrap; }
h1 b { font-weight: 400; padding: 0 .16em .04em; margin-right: .1em; background: #16120e; color: #f3ebda; }
p { font: 800 10.5px/1 "Figtree", sans-serif; letter-spacing: .2em; text-transform: uppercase; color: #51493e; }
</style><main><div class="mark">${tile(0)}</div><h1><b>Logged</b>In</h1><p>Ten bosses. One new baseline.</p></main>`;

// The launch picture of the native app. Every size is a share of the picture's height, so one page serves a
// phone in portrait, a phone on its side and the square an iPhone cuts its launch screen from (it shows the
// middle of the square at the height of the screen, which makes the mark the size it has in the web app's own).
const launchPage = () => `<!doctype html><meta charset="utf-8"><style>
${FACES()}
* { box-sizing: border-box; margin: 0; }
html, body { height: 100%; }
body { display: grid; place-items: center; background: #f3ebda; color: #16120e; overflow: hidden; } /* flat on purpose: these pictures stay small */
main { display: grid; justify-items: center; gap: 2.8vh; margin-top: -6vh; }
.mark { width: 12.2vh; height: 12.2vh; border-radius: .7vh; overflow: hidden; border: .35vh solid #16120e; box-shadow: .7vh .7vh 0 #16120e; }
h1 { font: 400 4vh/1.1 "Dela Gothic One", sans-serif; white-space: nowrap; }
h1 b { font-weight: 400; padding: 0 .16em .04em; margin-right: .1em; background: #16120e; color: #f3ebda; }
p { font: 800 1.23vh/1 "Figtree", sans-serif; letter-spacing: .2em; text-transform: uppercase; color: #51493e; white-space: nowrap; }
</style><main><div class="mark">${tile(0)}</div><h1><b>Logged</b>In</h1><p>Ten bosses. One new baseline.</p></main>`;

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
    await page.evaluate(() => Promise.all([document.fonts.ready, ...Array.from(document.images, i => i.decode())]));
    await page.screenshot(Object.assign({ path: file }, opt));
    await ctx.close();
  }
  const icon = round => `<!doctype html><style>html, body { margin: 0; height: 100%; background: transparent; }</style>${tile(round)}`;

  if (only === 'native') {
    const ios = (...p) => at('native', 'ios', 'App', 'App', 'Assets.xcassets', ...p), res = (...p) => at('native', 'android', 'app', 'src', 'main', 'res', ...p);
    const png = { type: 'png', omitBackground: true }, launch = launchPage();
    // The iPhone cuts the icon to its own shape and the store refuses one with transparency: a full square, no alpha.
    await shot(icon(0), 1024, 1024, 1, ios('AppIcon.appiconset', 'AppIcon-512@2x.png'), { type: 'png' });
    // The dark version, which the iPhone shows in dark mode (AppIcon.appiconset/Contents.json names it for that look).
    const DARK = 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, 'src', 'icon-dark.png')).toString('base64');
    await shot(`<!doctype html><style>html, body { margin: 0; height: 100%; }</style><img src="${DARK}" alt="" style="display:block;width:100%;height:100%">`, 1024, 1024, 1, ios('AppIcon.appiconset', 'AppIcon-dark.png'), { type: 'png' });
    // The tinted version, grey, which the iPhone colours when the person tints their icons (Contents.json names it too).
    const TINTED = 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, 'src', 'icon-tinted.png')).toString('base64');
    await shot(`<!doctype html><style>html, body { margin: 0; height: 100%; }</style><img src="${TINTED}" alt="" style="display:block;width:100%;height:100%">`, 1024, 1024, 1, ios('AppIcon.appiconset', 'AppIcon-tinted.png'), { type: 'png' });
    // One square launch picture, which the launch screen scales to cover the phone. The template keeps it under three names.
    await shot(launch, 1366, 1366, 2, ios('Splash.imageset', 'splash-2732x2732.png'), { type: 'png' });
    for (const copy of ['splash-2732x2732-1.png', 'splash-2732x2732-2.png']) fs.copyFileSync(ios('Splash.imageset', 'splash-2732x2732.png'), ios('Splash.imageset', copy));
    // An adaptive icon shows the middle two thirds of its layer, cut to the shape the phone likes. The picture is
    // set into exactly that middle, so the chevrons keep the size they have on an iPhone. Around it the layer is
    // clear, and the colour behind it (values/ic_launcher_background.xml) is the pearl of the picture's edge.
    const layerPage = `<!doctype html><style>html, body { margin: 0; height: 100%; background: transparent; display: grid; place-items: center; } div { width: 66.667%; height: 66.667%; }</style><div>${tile(0)}</div>`;
    for (const [d, side, layer] of DENSITIES) {
      await shot(icon(.23), side, side, 1, res('mipmap-' + d, 'ic_launcher.png'), png);
      await shot(icon(.5), side, side, 1, res('mipmap-' + d, 'ic_launcher_round.png'), png);
      await shot(layerPage, layer, layer, 1, res('mipmap-' + d, 'ic_launcher_foreground.png'), png);
    }
    for (const [dir, w, h] of LAUNCH) await shot(launch, w, h, 1, res(dir, 'splash.png'), { type: 'png' });
    console.log('native: the iPhone icon and launch picture, ' + DENSITIES.length * 3 + ' Android icons and ' + LAUNCH.length + ' Android launch pictures in ascend66/native/');
    await browser.close();
    return;
  }
  if (only !== 'splash') {
    fs.mkdirSync(at('icons'), { recursive: true });
    const png = { type: 'png', omitBackground: true };
    await shot(icon(.23), 32, 32, 1, at('icons', 'favicon-32.png'), png);
    await shot(icon(.23), 192, 192, 1, at('icons', 'icon-192.png'), png);
    await shot(icon(.23), 512, 512, 1, at('icons', 'icon-512.png'), png);
    // A maskable icon is cut to a circle or a squircle by the phone: the tile fills the square and the mark stays in the middle.
    await shot(icon(0), 192, 192, 1, at('icons', 'icon-maskable-192.png'), { type: 'png' });
    await shot(icon(0), 512, 512, 1, at('icons', 'icon-maskable-512.png'), { type: 'png' });
    // iOS rounds the corners itself and wants no transparency.
    await shot(icon(0), 180, 180, 1, at('icons', 'apple-touch-icon.png'), { type: 'png' });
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
