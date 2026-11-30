// Asks the page inside the Android app, in the emulator, what its first screen looks like from the inside:
// its size, whether the opening screen is laid out and visible, its words, its fonts, and whether frames are
// being drawn. The web view of a test build can be asked through its debugging port, which
// open-android.sh forwards to this machine.
//   node ascend66/native/ci/look-android.js <port>
// Prints one JSON object. Needs Node 22 for its built-in WebSocket.
const port = process.argv[2] || '9222';

const ask = `(async () => {
  const frames = await new Promise(done => {
    let n = 0; const t0 = performance.now();
    const tick = () => { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(tick); else done(n); };
    requestAnimationFrame(tick); setTimeout(() => done(n), 4000);
  });
  const q = s => document.querySelector(s);
  const box = el => { if (!el) return null; const r = el.getBoundingClientRect(), s = getComputedStyle(el); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), opacity: s.opacity }; };
  const root = getComputedStyle(document.documentElement);
  return {
    agent: navigator.userAgent, width: innerWidth, height: innerHeight, scale: devicePixelRatio,
    visible: document.visibilityState, still: matchMedia('(prefers-reduced-motion: reduce)').matches,
    framesInTwoSeconds: frames, clock: Math.round(document.timeline.currentTime),
    state: document.documentElement.className,
    welcome: box(q('.ob-welcome')), art: box(q('.ob-art')), copy: box(q('.ob-copy')), title: box(q('.ob-copy h1')), button: box(q('.ob-copy .key')),
    words: ((q('.ob-copy') || {}).innerText || '').replace(/\\s+/g, ' ').slice(0, 200),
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
  console.log(JSON.stringify(answer.result.result.value, null, 2));
})().catch(e => { console.error(String(e && e.message || e)); process.exit(1); });
