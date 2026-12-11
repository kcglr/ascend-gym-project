// Asks the page inside the Android app, in the emulator, what its first screen looks like from the inside:
// its size, whether the opening screen is laid out and visible, its words, its fonts, and whether frames are
// being drawn. The web view of a test build can be asked through its debugging port, which
// open-android.sh forwards to this machine.
//   node ascend66/native/ci/look-android.js <port> [journey]
// Prints what the page said as one JSON object, and fails when the opening screen is not all there: the
// emulator draws without a graphics chip and can be many seconds behind, so a picture alone cannot tell a
// slow emulator from a screen that is really empty. With "journey" it expects, in place of the opening screen
// of a new install, the board of the journey that make-copy.js writes: the app has taken its save back.
// Needs Node 22 for its built-in WebSocket.
const port = process.argv[2] || '9222', journey = process.argv[3] === 'journey';

const ask = `(async () => {
  const frames = await new Promise(done => {
    let n = 0; const t0 = performance.now();
    const tick = () => { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(tick); else done(n); };
    requestAnimationFrame(tick); setTimeout(() => done(n), 4000);
  });
  const q = s => document.querySelector(s);
  // An element drawn as 'display: contents' (the episode's day headline) has no box of its own: measure what it holds.
  const box = el => { if (!el) return null; const s = getComputedStyle(el), rg = document.createRange(); rg.selectNodeContents(el); const r = s.display === 'contents' ? rg.getBoundingClientRect() : el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), opacity: s.opacity }; };
  const root = getComputedStyle(document.documentElement);
  return {
    agent: navigator.userAgent, width: innerWidth, height: innerHeight, scale: devicePixelRatio,
    visible: document.visibilityState, still: matchMedia('(prefers-reduced-motion: reduce)').matches,
    framesInTwoSeconds: frames, clock: Math.round(document.timeline.currentTime),
    state: document.documentElement.className,
    welcome: box(q('.ob-welcome')), art: box(q('.ob-art')), copy: box(q('.ob-copy')), title: box(q('.ob-copy h1')), button: box(q('.ob-copy .key')),
    words: ((q('.ob-copy') || {}).innerText || '').replace(/\\s+/g, ' ').slice(0, 200),
    day: box(q('h1.day')), dayWords: ((q('h1.day') || {}).innerText || '').replace(/\\s+/g, ' '), tasks: document.querySelectorAll('.list .task').length,
    saveOf: (() => { try { return JSON.parse(localStorage.getItem('ascend66.v1')).name; } catch (e) { return null; } })(),
    fonts: [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family + ' ' + f.weight),
    safeAreas: { top: root.getPropertyValue('--sat'), bottom: root.getPropertyValue('--sab'), fromTheApp: root.getPropertyValue('--safe-area-inset-top') },
    animations: document.getAnimations().slice(0, 12).map(a => (a.animationName || 'transition') + ' ' + a.playState + ' ' + Math.round(a.currentTime || 0)),
  };
})()`;

// The forwarded port may listen on one of the machine's own addresses only, so each is tried.
async function list() {
  const said = [];
  for (const host of ['127.0.0.1', 'localhost', '[::1]']) {
    try { return await (await fetch('http://' + host + ':' + port + '/json', { signal: AbortSignal.timeout(20000) })).json(); }
    catch (e) { said.push(host + ': ' + (e.cause && (e.cause.code || e.cause.message) || e.message)); }
  }
  throw new Error('The web view did not answer on its debugging port (' + said.join('; ') + ').');
}

(async () => {
  const pages = await list();
  const page = pages.find(p => /^https:\/\/localhost/.test(p.url)) || pages[0];
  if (!page) throw new Error('The web view lists no page.');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  const answer = await new Promise((done, fail) => {
    const late = setTimeout(() => fail(new Error('The page did not answer in 45 seconds.')), 45000);
    ws.addEventListener('open', () => ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression: ask, awaitPromise: true, returnByValue: true } })));
    ws.addEventListener('message', m => { const d = JSON.parse(m.data); if (d.id === 1) { clearTimeout(late); done(d); } });
    ws.addEventListener('error', e => { clearTimeout(late); fail(new Error('The connection to the web view failed: ' + (e.message || e.type))); });
  });
  ws.close();
  if (answer.error || answer.result.exceptionDetails) throw new Error('The page could not answer: ' + JSON.stringify(answer.error || answer.result.exceptionDetails));
  const said = answer.result.result.value;
  console.log(JSON.stringify(said, null, 2));

  // A new install opens on the poster: it fills the screen, its headline and its button are on it and
  // fully visible, the words are the app's, and the two fonts of the page have arrived.
  const wrong = [];
  const shown = (name, box) => {
    if (!box) return wrong.push('the ' + name + ' is not on the page');
    if (box.opacity !== '1') wrong.push('the ' + name + ' is not fully visible (opacity ' + box.opacity + ')');
    if (box.w < 40 || box.h < 20 || box.x < 0 || box.y < 0 || box.x + box.w > said.width + 1 || box.y + box.h > said.height + 1) wrong.push('the ' + name + ' is not inside the screen: ' + JSON.stringify(box));
  };
  if (!/\bready\b/.test(said.state)) wrong.push('the page is not marked ready');
  if (said.visible !== 'visible') wrong.push('the page is not the visible one');
  if (journey) {
    // The app took its save back: it opens on the board of that journey, with its tasks, and not on the poster.
    if (said.welcome) wrong.push('the opening screen of a new install is shown');
    if (said.saveOf !== 'Mika') wrong.push('the save in web storage is not the one from the app\'s folder: ' + JSON.stringify(said.saveOf));
    shown('headline of the day', said.day);
    if (!/(DAY|STEP)\s*\d/i.test(said.dayWords)) wrong.push('the board does not name its day or its step: ' + JSON.stringify(said.dayWords));
    if (said.tasks < 1) wrong.push('the board lists no tasks');
  } else {
    if (!said.welcome || said.welcome.opacity !== '1' || said.welcome.w < said.width - 1 || said.welcome.h < said.height * 0.9) wrong.push('the opening screen does not fill the screen: ' + JSON.stringify(said.welcome));
    shown('headline', said.title); shown('Begin button', said.button);
    if (!/A ROAD|TEN WEEKS/i.test(said.words) || !/BEGIN/i.test(said.words)) wrong.push('the words of the opening screen are missing: ' + JSON.stringify(said.words));
  }
  for (const font of ['Dela Gothic One', 'Figtree']) if (!said.fonts.some(f => f.startsWith(font))) wrong.push('the font ' + font + ' has not loaded');
  if (said.framesInTwoSeconds < 1) wrong.push('the page draws no frames');
  if (wrong.length) throw new Error((journey ? 'The board of the journey' : 'The opening screen') + ' is not as it should be:\n  ' + wrong.join('\n  '));
})().catch(e => { console.error(String(e && e.message || e)); process.exit(1); });
