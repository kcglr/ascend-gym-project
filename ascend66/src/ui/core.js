// ---------- Ascend 66, the page: the parts every screen stands on. ----------
// The screens build their HTML from the state and hand it to draw(), which changes only what differs, so
// elements that stay on the page keep their scroll, their focus and their running transitions.
const E = E66, D = D66, Shell = window.AppShell || null;
const root = document.documentElement;
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmt = n => Math.round(n).toLocaleString('en-US');
const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
const calm = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
// The open iPhone Duo, or any screen at least 700 points wide and 460 tall: two halves. On the left the side rail and the main pane
// of the tab, on the right the rest of the tab, with pages and sheets opening over it. Windows and toasts stand in the middle of
// the whole screen. Same query as 70-wide.css.
const wide = window.matchMedia ? matchMedia('(min-width: 700px) and (min-height: 460px)') : { matches: false };
const el = { app: $('#app'), view: $('#view'), nav: $('#nav'), pages: $('#pages'), layer: $('#layer'), toasts: $('#toasts'), fx: $('#fx') };
const art = name => 'assets/' + name + '.webp';
const tok = name => getComputedStyle(root).getPropertyValue(name).trim();   // a colour of the look, as the styles set it
const wait = ms => new Promise(res => setTimeout(res, calm.matches ? Math.min(ms, 20) : ms));

// ---------- motion of the big moments (A-72) ----------
// Moves an element: keyframes, { ms, easing }, a delay. It holds the first frame while it waits and the last when done, so a
// part can wait unseen for its beat. Callers skip it under Reduce Motion.
function move(n, kf, sp, delay, o) {
  if (!n || !n.animate) return null;
  return n.animate(kf, Object.assign({ duration: sp.ms, easing: sp.easing, delay: delay || 0, fill: 'both' }, o || {}));
}
// A soft wash of light over the whole screen, gone in `ms`: the glow of a moment's one hit. Never a flicker.
function flash(peak, ms) {
  if (calm.matches || !document.body.animate) return;
  const f = document.createElement('i'); f.className = 'flash'; f.setAttribute('aria-hidden', 'true'); document.body.appendChild(f);
  f.animate([{ opacity: 0 }, { opacity: peak, offset: .12 }, { opacity: 0 }], { duration: ms, easing: 'ease-out', fill: 'both' }).onfinish = () => f.remove();
}

// ---------- icons: drawn here, in one weight, so nothing is fetched and they take the colour of their text ----------
const ICONS = {
  logo: '<path d="M5 12.5l7-7 7 7"/><path d="M5 19l7-7 7 7"/>',
  flame: '<path class="f" d="M12.2 2.2c.7 3.3 4.8 5.2 4.8 10a5 5 0 0 1-10 0c0-1.9.8-3.3 2-4.4.2 1.5 1 2.2 1.9 2.2.1-2.9 1.3-5.200 1.300-7.800z"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M10 17h4"/>',
  spark: '<path class="f" d="M12 2.5l2.2 6.300 6.300 2.200-6.300 2.200L12 19.500l-2.200-6.300L3.500 11l6.300-2.200z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.800v2.700M12 18.500v2.700M2.800 12h2.700M18.500 12h2.700M5.500 5.500l1.900 1.900M16.600 16.600l1.900 1.900M5.500 18.500l1.900-1.900M16.600 7.400l1.900-1.900"/><circle cx="12" cy="12" r="6.500"/>',
  check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  left: '<path d="M14.500 5.500L8 12l6.500 6.500"/>',
  right: '<path d="M9.500 5.500L16 12l-6.500 6.500"/>',
  out: '<path d="M8.500 15.500l7-7M10 8.500h5.500V14"/>',
  down: '<path d="M5.500 9.500L12 16l6.500-6.500"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  repeat: '<path d="M4 11V9a3 3 0 0 1 3-3h11M15 3l3 3-3 3M20 13v2a3 3 0 0 1-3 3H6M9 21l-3-3 3-3"/>',
  chart: '<path d="M5 20V10M12 20V4M19 20v-7"/>',
  feather: '<path d="M4 20l3-9 9-7 4 4-7 9zM7 11l6 6M4 20l5-5"/>',
  home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
  grid: '<rect x="4" y="4" width="6.500" height="6.500" rx="1"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="1"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="1"/><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="1"/>',
  users: '<circle cx="9" cy="8" r="3.200"/><path d="M3 20c0-3.300 2.700-6 6-6s6 2.700 6 6M16 5.200a3.200 3.200 0 0 1 0 5.600M17.500 14.300c2 .8 3.500 2.900 3.500 5.700"/>',
  shield: '<path d="M12 3l7.500 3v5.500c0 4.500-3 8-7.500 9.500-4.500-1.500-7.500-5-7.500-9.500V6z"/>',
  lock: '<rect x="5" y="10.500" width="14" height="10" rx="1.500"/><path d="M8 10.500v-3a4 4 0 0 1 8 0v3"/>',
  target: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4.500"/><circle class="f" cx="12" cy="12" r="1.200"/>',
  book: '<path d="M4 5.500C6.500 4.500 9.500 4.500 12 6c2.500-1.500 5.500-1.500 8-.5V19c-2.500-1-5.500-1-8 .5-2.500-1.500-5.500-1.500-8-.5zM12 6v13.500"/>',
  dumbbell: '<path d="M3 9.500v5M6 7v10M18 7v10M21 9.500v5M6 12h12"/>',
  drop: '<path d="M12 3.500c3 3.700 6 6.600 6 10.200a6 6 0 0 1-12 0c0-3.600 3-6.500 6-10.200z"/>',
  moon: '<path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.500V5M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300l1.800 1.800M16.900 16.900l1.800 1.800M5.300 18.700l1.800-1.800M16.900 7.100l1.800-1.800"/>',
  phone: '<rect x="7" y="2.500" width="10" height="19" rx="2"/><path d="M11 18h2"/>',
  snow: '<path d="M12 2.500v19M3.800 7.200l16.400 9.600M20.200 7.200L3.800 16.800M9.500 4.500L12 7l2.500-2.500M9.500 19.500L12 17l2.500 2.500"/>',
  timer: '<circle cx="12" cy="13.500" r="7.500"/><path d="M12 9.500v4l2.500 2M9.500 2.500h5M12 2.500V6"/>',
  play: '<path class="f" d="M7.500 4.500l12 7.500-12 7.500z"/>',
  pause: '<path d="M8.500 5v14M15.500 5v14"/>',
  heart: '<path d="M12 20s-7.500-4.600-7.500-10A4.300 4.300 0 0 1 12 7.400 4.300 4.300 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10z"/>',
  bolt: '<path d="M13 2.500L5 13.500h6l-1 8 8-11h-6z"/>',
  sword: '<path d="M19.500 3.500h-4.500L6.500 12l3 3L18 6.500zM5 13.500l5.500 5.500M4 20l3.200-3.200"/>',
  skull: '<path d="M5 11a7 7 0 0 1 14 0c0 2.300-1 4-2.500 5v3.500h-9V16C6 15 5 13.300 5 11z"/><circle class="f" cx="9.300" cy="11.500" r="1.300"/><circle class="f" cx="14.700" cy="11.500" r="1.300"/><path d="M11 19.500v-2M13 19.500v-2"/>',
  gift: '<rect x="4" y="9" width="16" height="11" rx="1"/><path d="M3 9h18M12 9v11M12 9c-2-4-6-3.500-5-1 .6 1.400 3 1 5 1zm0 0c2-4 6-3.500 5-1-.6 1.400-3 1-5 1z"/>',
  share: '<path d="M12 3v12M7.500 7.500L12 3l4.500 4.500M5 13v6.500h14V13"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="1.500"/><path d="M16 8V5.500A1.500 1.500 0 0 0 14.500 4h-9A1.500 1.500 0 0 0 4 5.500v9A1.500 1.500 0 0 0 5.500 16H8"/>',
  camera: '<path d="M4 8h3.500l1.500-2.500h6L16.500 8H20v11H4z"/><circle cx="12" cy="13" r="3.200"/>',
  image: '<rect x="3" y="5" width="18" height="14" rx="2.500"/><path d="M3 16.500l5-5 4.500 4.500 3-3 5.500 5.500"/><circle cx="15.500" cy="9.500" r="1.500"/>',
  edit: '<path d="M4 20l1-4.500L16.500 4l3.500 3.500L8.500 19zM14 6.500l3.500 3.500"/>',
  trash: '<path d="M4.500 7h15M9.500 7V4.500h5V7M6.500 7l1 13h9l1-13M10 11v5.500M14 11v5.500"/>',
  info: '<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5.500M12 7.500v.5"/>',
  medal: '<circle cx="12" cy="14.500" r="5.500"/><path d="M8.500 9.500L6 3h4l2 4 2-4h4l-2.500 6.500"/>',
  crown: '<path d="M4 18.500h16M4.500 15.500L3 7l5 3.500L12 5l4 5.500L21 7l-1.500 8.500z"/>',
  shade: '<path d="M12 3.200c-3.900 0-6.400 2.900-6.400 6.900V20l2.100-1.700L9.900 20l2.100-1.700 2.100 1.700 2.200-1.700 2.100 1.700v-9.900c0-4-2.500-6.900-6.400-6.900z"/><path d="M9.600 10.600h.01M14.400 10.600h.01"/>',
  star: '<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900L12 16.900l-5.200 2.800 1-5.900-4.300-4.100 5.900-.8z"/>',
  flag: '<path d="M5.500 21V4M5.500 4.500h12l-2.500 4 2.500 4h-12"/>',
  send: '<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>',
  cards: '<rect x="4" y="6" width="10" height="14" rx="1.500" transform="rotate(-8 9 13)"/><rect x="10" y="4.500" width="10" height="14" rx="1.500" transform="rotate(8 15 11.500)"/>',
  bed: '<path d="M3 18.500V6M3 14.500h18v4M21 14.500V12a3 3 0 0 0-3-3h-7v5.500"/><circle cx="7" cy="11.500" r="1.600"/>',
  // A shade with a taller one behind it (the Long Shadow), and a way that parts in two (the Crossroads).
  longshade: '<path d="M14.500 2.500c-3 0-5 2.200-5 5.400"/><path d="M19.500 7.900c0-3.200-2-5.400-5-5.400M19.500 7.900V20l-1.600-1.300"/><path d="M10 6.200c-3.300 0-5.400 2.400-5.400 5.800V21l1.800-1.400 1.800 1.400 1.800-1.400 1.800 1.400 1.800-1.400 1.800 1.400v-9c0-3.400-2.100-5.800-5.400-5.800z"/><path d="M8 12.200h.01M12 12.200h.01"/>',
  fork: '<path d="M12 21v-6.500M12 14.500 6.500 9V4M12 14.500 17.500 9V4M4 6.500 6.500 4 9 6.500M15 6.500 17.500 4 20 6.500"/>',
  shoe: '<path d="M3 17.500V11l3-1 2 2.500 5 1.500 5.500 1c1.500.3 2.500 1 2.500 2.500zM8 12.500L9.500 11M11 13.700l1.200-1.600M3 20.500h18"/>',
  lotus: '<path d="M12 5c2.200 2.500 2.200 7.500 0 10-2.200-2.500-2.200-7.500 0-10zM12 15c-3 0-6-2-7-5.500 2.500 0 4.500.7 5.700 2.200M12 15c3 0 6-2 7-5.500-2.500 0-4.500.7-5.700 2.200M4 19h16"/>',
  bowl: '<path d="M3.500 11h17a8.500 8.500 0 0 1-17 0zM9 20h6M8.500 7.500c0-1.500 1.500-1.500 1.500-3M12.500 7.500c0-1.500 1.500-1.500 1.500-3"/>',
  steps: '<path d="M4 19.500h4v-4h4v-4h4v-4h4"/>',
  clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>',
  undo: '<path d="M8 5L4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11H9"/>',
  ban: '<circle cx="12" cy="12" r="8.500"/><path d="M6 6l12 12"/>',
  trend: '<path d="M3.500 17l6-6 4 4 7-8M15 7h5.500v5.500"/>',
  download: '<path d="M12 4v11M7.500 10.500L12 15l4.500-4.500M5 19.500h14"/>',
  upload: '<path d="M12 15V4M7.500 8.500L12 4l4.500 4.500M5 19.500h14"/>',
  calendar: '<rect x="4" y="5.500" width="16" height="15" rx="1.500"/><path d="M4 10h16M8.500 3v4M15.500 3v4"/>',
  sound: '<path d="M4 9.500v5h3.500L12 18V6L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11"/>',
  tri: '<path class="f" d="M12 6.500l6.500 11h-13z"/>',
  eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>',
  dots: '<circle class="f" cx="5.500" cy="12" r="1.600"/><circle class="f" cx="12" cy="12" r="1.600"/><circle class="f" cx="18.500" cy="12" r="1.600"/>',
  hand: '<path d="M8 12V5.500a1.500 1.500 0 0 1 3 0V11M11 10.500v-6a1.500 1.500 0 0 1 3 0v6M14 11V6a1.500 1.500 0 0 1 3 0v8c0 4-2.500 7-6 7-3 0-4.500-1.500-6.500-5L3.500 13a1.500 1.500 0 0 1 2.500-1.500L8 14"/>',
  globe: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c2.500 2.300 3.800 5.200 3.800 8.500s-1.300 6.200-3.800 8.500c-2.500-2.300-3.800-5.200-3.800-8.500s1.300-6.200 3.800-8.500z"/>',
  wifi: '<path d="M3 9a13 13 0 0 1 18 0M6 12.500a8.500 8.500 0 0 1 12 0M9 16a4.500 4.500 0 0 1 6 0"/><circle class="f" cx="12" cy="19" r="1.200"/>',
  hourglass: '<path d="M6.500 3h11M6.500 21h11M7.500 3c0 5 9 6 9 9s-9 4-9 9M16.500 3c0 5-9 6-9 9s9 4 9 9"/>',
  face: '<circle cx="12" cy="12" r="8.500"/><path d="M8.500 14.500c1 1.300 2.200 2 3.500 2s2.500-.7 3.500-2M9 9.500v.5M15 9.500v.5"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>',
  expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  tag: '<path d="M3.500 12.500V4.500h8l9 9-8 8z"/><circle cx="8" cy="9" r="1.300"/>',
  mist: '<path d="M4 9.500c2-1.600 4-1.600 6 0s4 1.600 6 0 3-1.300 4-.6"/><path d="M3.500 14c2-1.600 4-1.600 6 0s4 1.600 6 0 3.500-1.400 5-.4"/><path d="M6 18.500c1.600-1.100 3.200-1.100 4.800 0s3.400 1.100 5 0"/><path d="M8.500 5c1.200-.8 2.400-.8 3.600 0"/>',
  route: '<circle cx="6" cy="18.500" r="2.300"/><circle cx="18" cy="5.500" r="2.300"/><path d="M8.300 18.500H15a3.300 3.300 0 0 0 0-6.600H9a3.300 3.300 0 0 1 0-6.600h6.700"/>',
  gate: '<path d="M5 21V9.500a7 7 0 0 1 14 0V21"/><path d="M9 21v-7.500a3 3 0 0 1 6 0V21M3 21h18"/>',
  list: '<path d="M8.500 6.500h12M8.500 12h12M8.500 17.500h12M4 6.500h.5M4 12h.5M4 17.500h.5"/>',
  refresh: '<path d="M20 5v5h-5M4 19v-5h5M19.500 10A8 8 0 0 0 5.500 7.500M4.500 14a8 8 0 0 0 14 2.500"/>',
  };
const ic = (name, cls) => `<svg class="ic${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ICONS.spark}</svg>`;

// ---------- the save ----------
const KEY = 'ascend66.v1';
let S = null, saveOk = true;
function readSave() { try { const raw = localStorage.getItem(KEY); return raw ? E.load(raw) : null; } catch (e) { saveOk = false; return null; } }
function save() {
  const text = JSON.stringify(S);
  try { localStorage.setItem(KEY, text); saveOk = true; } catch (e) { saveOk = false; }
  // The native app keeps a second copy in its own files (native.js). It is the save as it really is: while the
  // Lab's clock is ahead, that is the one kept aside.
  try { if (Shell && Shell.keep) { const real = realSave(); Shell.keep(real === S ? text : JSON.stringify(real)); } } catch (e) {}
}
// The Lab in Settings can move the app's clock ahead. That is a sandbox: the save as it was before the first skip is
// kept aside here, and going back to real time puts it back.
const LAB = KEY + '.lab';
const labSave = {
  keep() { try { if (!localStorage.getItem(LAB)) localStorage.setItem(LAB, JSON.stringify(S)); } catch (e) {} },
  peek() { try { const raw = localStorage.getItem(LAB); return raw ? E.load(raw) : null; } catch (e) { return null; } },
  take() { const s = labSave.peek(); labSave.drop(); return s; },
  drop() { try { localStorage.removeItem(LAB); } catch (e) {} },
  set(k, v) { try { const raw = localStorage.getItem(LAB); if (!raw) return; const o = JSON.parse(raw); if (o && o.settings) { o.settings[k] = v; localStorage.setItem(LAB, JSON.stringify(o)); } } catch (e) {} },
};
// The save as it really is. While the Lab's clock is ahead that is the one kept aside, and it is the one a backup holds.
const realSave = () => (S && S.settings.shift && labSave.peek()) || S;
const backupText = () => { const r = realSave(); return JSON.stringify(E.backup(r, Date.now() + (r.settings.shift || 0))); };
const now = () => Date.now() + ((S && S.settings && S.settings.shift) || 0);
const today = () => (S && S.program ? clamp(E.today(S, now()), 1, S.program.len + 1) : 0);
// Where a day stands, in the program's own words. On a road: "Step 13" (`hereOf`) of "Chapter 2 of 10" (`stageOf`); a
// day still to come stands where the road would be if every day until then were kept. In a Hold, which has no road:
// "Day 84" of "Week 2 of 10". `lastChapter` names the chapter every goal ends up in. `lastWeek` is the rating's own name
// for where a program can take it, and stays as it is.
const placeOf = day => { const P = S.program, t = Math.min(today(), P.len); return E.place(S, clamp(day, 1, P.len), t); };
const stageOf = day => { const w = placeOf(day); return w.road ? `Chapter ${w.chapter} of ${w.chapters}` : `Week ${w.week} of ${w.weeks}`; };
const hereOf = day => { const w = placeOf(day); return w.road ? `Step ${w.step}` : `Day ${dayNo(S.program, day)}`; };
const lastWeek = () => 'Week ' + E.WEEKS;
const lastChapter = () => 'Chapter ' + E.CHAPTERS;
// Journal photos are too big for the save itself. They live in the browser's own small database, one per day.
const photos = (() => {
  const mem = new Map();
  const ready = new Promise(res => {
    try { const r = indexedDB.open('ascend66', 1); r.onupgradeneeded = () => r.result.createObjectStore('photos'); r.onsuccess = () => res(r.result); r.onerror = () => res(null); r.onblocked = () => res(null); } catch (e) { res(null); }
  });
  const run = async (mode, fn) => { const db = await ready; if (!db) return null; return new Promise(res => { try { const q = fn(db.transaction('photos', mode).objectStore('photos')); q.onsuccess = () => res(q.result == null ? null : q.result); q.onerror = () => res(null); } catch (e) { res(null); } }); };
  return {
    has: k => mem.has(k), peek: k => mem.get(k) || '',
    async put(k, url) { mem.set(k, url); await run('readwrite', st => st.put(url, k)); },
    async get(k) { if (mem.has(k)) return mem.get(k); const v = await run('readonly', st => st.get(k)); if (v) mem.set(k, v); return v; },
    async del(k) { mem.delete(k); await run('readwrite', st => st.delete(k)); },
    async wipe() { mem.clear(); await run('readwrite', st => st.clear()); },
  };
})();

// ---------- drawing: make the page look like the new HTML, touching only what changed ----------
const keyOf = n => (n.nodeType === 1 ? n.getAttribute('data-key') || n.id || null : null);
function patch(a, b) {
  if (a.nodeType !== 1) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
  // A journal photo is filled in after the draw, from the phone's own storage. The next draw leaves it in place.
  const photo = a.tagName === 'IMG' && a.hasAttribute('data-photo') && a.getAttribute('data-photo') === b.getAttribute('data-photo');
  // A part whose inside is run by code (a counter, the breathing orb) keeps that inside, but only while it stays the same part.
  const kept = a.hasAttribute('data-keep') && b.hasAttribute('data-keep') && a.getAttribute('class') === b.getAttribute('class');
  for (const n of b.getAttributeNames()) { const v = b.getAttribute(n); if (a.getAttribute(n) !== v) a.setAttribute(n, v); }
  for (const n of a.getAttributeNames()) if (!b.hasAttribute(n) && !(photo && n === 'src')) a.removeAttribute(n);
  const tag = a.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') {
    if (document.activeElement === a) return;                               // never fight the person typing
    if (a.type === 'checkbox' || a.type === 'radio') a.checked = b.hasAttribute('checked');
    else { const v = tag === 'TEXTAREA' ? b.value : b.getAttribute('value') || ''; if (a.value !== v) a.value = v; }
    return;
  }
  if (kept) return;
  kids(a, b);
}
function kids(a, b) {
  const keyed = new Map(), want = new Set();
  for (let c = a.firstChild; c; c = c.nextSibling) { const k = keyOf(c); if (k) keyed.set(k, c); }
  for (let c = b.firstChild; c; c = c.nextSibling) { const k = keyOf(c); if (k) want.add(k); }
  let at = a.firstChild, n = b.firstChild;
  while (n) {
    // A part that is leaving goes now. Left where it stood, every part after it was taken out and put back in front of it,
    // and a part put back starts its entrance again: the whole list blinked after every tick.
    while (at && keyOf(at) && !want.has(keyOf(at))) { const nx = at.nextSibling; keyed.delete(keyOf(at)); a.removeChild(at); at = nx; }
    const next = n.nextSibling, k = keyOf(n);
    let m = null;
    if (k) m = keyed.get(k) || null;
    else { let p = at; while (p && keyOf(p)) p = p.nextSibling; m = p || null; }
    if (m && m.nodeType === n.nodeType && m.nodeName === n.nodeName) {
      if (k) keyed.delete(k);
      if (m !== at) a.insertBefore(m, at); else at = at.nextSibling;
      patch(m, n);
    } else a.insertBefore(n, at);
    n = next;
  }
  while (at) { const nx = at.nextSibling; a.removeChild(at); at = nx; }
}
function into(host, html) { const t = document.createElement('template'); t.innerHTML = html; L10N.before(t.content); kids(host, t.content); L10N.after(); }   // in another language the new HTML is translated first (i18n.js)

// A number rolls from the value on screen, so a second change in the middle of a roll carries on from where it is. A number
// inside [data-wait] holds while XP is still flying to it (ui.motes) and rolls when it lands; data-delay starts it later.
function rolls() {
  for (const n of $$('[data-roll]')) {
    const to = Number(n.dataset.roll), show = v => (n.dataset.scale ? E.num(Math.round(v) / Number(n.dataset.scale)) : fmt(v));
    // A number that does not roll shows its value at once (under Reduce Motion a window's tally was left at its starting 0).
    if (n._v == null) { if (n.dataset.from == null || calm.matches) { n._v = n._d = to; if (n.dataset.from != null) n.textContent = show(to); continue; } n._v = n._d = Number(n.dataset.from); }
    if (n._v === to) continue;
    if (calm.matches) { n._v = n._d = to; n.textContent = show(to); continue; }
    if (ui.motes > 0 && n.closest('[data-wait]')) continue;
    const from = n._d, dur = clamp(Math.abs(to - from) * 14, 420, 1100);
    n._v = to; n._t0 = performance.now() + (Number(n.dataset.delay) || 0);   // a big moment tapped through starts it at once (look.js)
    const step = t => { if (n._v !== to) return; const k = clamp((t - n._t0) / dur, 0, 1); n._d = from + (to - from) * (1 - Math.pow(1 - k, 3)); n.textContent = show(k < 1 ? n._d : to); if (k < 1) requestAnimationFrame(step); else n._d = to; };
    requestAnimationFrame(step);
  }
}
// A quick springy swell of one part, played by the browser beside the page's own classes, so a redraw cannot cut it short.
const swell = (node, k, ms) => { if (node && node.animate && !calm.matches) node.animate([{ transform: 'scale(1)' }, { transform: `scale(${k || 1.18})`, offset: .4 }, { transform: 'scale(1)' }], { duration: ms || 360, easing: 'cubic-bezier(.34,1.56,.64,1)' }); };
// XP flies from where it was earned to the XP chip, or to a pill at the top when the chip is out of sight, and the number
// rolls only when it lands. Gains that land close together add up in the pill.
let pillT = 0;
function mote(from, xp, done, behind) {
  const land = () => { ui.motes = Math.max(0, ui.motes - 1); if (!ui.motes) rolls(); if (done) done(); };
  const r = from && from.getBoundingClientRect(), chip = $('#xpchip'), c = chip && chip.getBoundingClientRect();
  ui.motes++;
  if (!r || !r.width || calm.matches || !document.body.animate) { setTimeout(land, 0); return; }
  const seen = c && c.width && c.bottom > 4 && c.top < window.innerHeight && (behind || !root.classList.contains('covered'));
  let to = c, pill = null;
  if (!seen) {
    pill = $('#xppill');
    if (!pill) {
      pill = document.createElement('div'); pill.id = 'xppill'; pill.className = 'xppill'; pill.setAttribute('aria-hidden', 'true');
      pill.innerHTML = `${ic('spark')}<b>+0</b><span>XP</span>`; pill._n = 0; document.body.appendChild(pill);
      pill.animate([{ opacity: 0, transform: 'translate(-50%,-12px) scale(.9)' }, { opacity: 1, transform: 'translate(-50%,0)' }], { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
    to = pill.getBoundingClientRect();
  }
  const x0 = r.left + r.width / 2, y0 = r.top + r.height / 2, x1 = to.left + to.width / 2, y1 = to.top + to.height / 2;
  const o = document.createElement('div'), i = document.createElement('div');
  o.className = 'mote'; i.className = 'mote-in'; i.innerHTML = `<b>+${xp} XP</b><i></i>`; o.appendChild(i);
  o.style.left = x0 + 'px'; o.style.top = y0 + 'px';
  document.body.appendChild(o);
  // A short rise from the check, then a curved flight: across on one easing, up on another, so the path bends.
  i.animate([{ transform: 'translate(-50%,-50%) scale(.7)', opacity: 0 }, { transform: 'translate(-50%,-50%) translateY(-22px) scale(1.12)', opacity: 1, offset: .7 }, { transform: 'translate(-50%,-50%) translateY(-22px) scale(1)', opacity: 1 }], { duration: 140, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'forwards' });
  setTimeout(() => {
    const fly = { duration: 460, fill: 'forwards' };
    o.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${x1 - x0}px)` }], Object.assign({ easing: 'cubic-bezier(.4,0,.2,1)' }, fly));
    const a = i.animate([{ transform: 'translate(-50%,-50%) translateY(-22px) scale(1)' }, { transform: `translate(-50%,-50%) translateY(${y1 - y0}px) scale(.35)` }], Object.assign({ easing: 'cubic-bezier(.6,0,.4,1)' }, fly));
    i.firstChild.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' });
    a.finished.catch(() => {}).then(() => {
      o.parentNode && o.parentNode.removeChild(o);
      if (pill) {
        pill._n += xp; const b = $('b', pill); if (b) b.textContent = '+' + pill._n; swell(pill, 1.12, 300);
        clearTimeout(pillT);
        pillT = setTimeout(() => { const p = pill; p.animate([{ opacity: 1 }, { opacity: 0, transform: 'translate(-50%,-10px)' }], { duration: 240, fill: 'forwards' }).finished.then(() => { if (p.parentNode) p.parentNode.removeChild(p); }); }, 900);
      } else if (chip) {
        swell(chip, 1.18, 360);
        chip.animate([{ boxShadow: '0 0 0 0 rgba(255,208,176,0)' }, { boxShadow: '0 0 0 6px rgba(255,208,176,.5)', offset: .35 }, { boxShadow: '0 0 0 12px rgba(255,208,176,0)' }], { duration: 300 });
      }
      buzz('land');
      land();
    });
  }, 140);
}

// ---------- sound and touch ----------
// A browser allows neither before the first touch, and a sound asked for earlier would play late, with that touch.
const touched = () => !navigator.userActivation || navigator.userActivation.hasBeenActive;
let ac = null;
function audio() {
  if ((S && !S.settings.sound) || !touched()) return null;                  // before there is a save, sound is on
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; }
}
// One note: a wave at f Hz that swells in 12 ms and dies away by `dur`. `fall` lets the pitch sink to that share of f while it
// sounds, which is what makes a touch soft instead of a tick.
function tone(f, at, dur, type, vol, fall) {
  const a = audio(); if (!a) return;
  try {
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + at;
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
    if (fall) o.frequency.exponentialRampToValueAtTime(f * fall, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol || .08, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + .05);
  } catch (e) {}
}
const run = (fs, gap, dur, type, vol) => fs.forEach((f, i) => tone(f, i * gap, dur, type, vol));
// A touch needs to arrive in a millisecond or two, which tone() cannot (it always swells for 12 ms), and a real click is
// mostly a breath of noise with a short struck note under it. hiss, pip and puff make such sounds. All of it is still made
// here, as it plays: no recording is used for any sound but the voices.
// White noise, made once from a fixed seed: a tick is the same tick every time and on every phone. A quarter of a second.
let nzb = null;
function hiss(a) {
  if (nzb && nzb.sampleRate === a.sampleRate) return nzb;
  nzb = a.createBuffer(1, Math.round(a.sampleRate * .25), a.sampleRate);
  const d = nzb.getChannelData(0); let s = 20261203;
  for (let i = 0; i < d.length; i++) { s = (s * 48271) % 2147483647; d[i] = s / 1073741823.5 - 1; }
  return nzb;
}
// One sound of several layers is made inside voice(): its layers share one moment (the clock is read once, so no layer starts
// a few milliseconds after another) and one way out, which may be a gain of their own so the whole sound can be hushed.
let snd = null;
function voice(make, out) {
  const a = audio(); if (!a) return null;
  const was = snd; snd = { a, t: a.currentTime, out: out || a.destination };
  try { make(snd); } catch (e) {}
  snd = was; return a;
}
const sounding = () => { if (snd) return snd; const a = audio(); return a ? { a, t: a.currentTime, out: a.destination } : null; };
// The level of one layer: silence, up to `vol` in `att` seconds, then down to nothing by `att + dec`.
function shape(c, t, att, vol, dec) {
  const g = c.a.createGain();
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.0001, t + att + dec);
  g.connect(c.out); return g;
}
// A struck note. `f` is a number, [from, to, seconds] for a pitch that glides, or [from, to, seconds, then, seconds] for one that turns.
function pip(at, type, f, att, vol, dec) {
  const c = sounding(); if (!c) return;
  try {
    const o = c.a.createOscillator(), t = c.t + at; o.type = type;
    if (Array.isArray(f)) { o.frequency.setValueAtTime(f[0], t); o.frequency.exponentialRampToValueAtTime(f[1], t + f[2]); if (f.length > 3) o.frequency.exponentialRampToValueAtTime(f[3], t + f[4]); }
    else o.frequency.setValueAtTime(f, t);
    o.connect(shape(c, t, att, vol, dec)); o.start(t); o.stop(t + att + dec + .02);
  } catch (e) {}
}
// A breath of noise through one filter. For 'bandpass' q is a plain number; for 'lowpass' and 'highpass' it is decibels of
// peak, so 0 means none.
function puff(at, kind, fc, q, att, vol, dec) {
  const c = sounding(); if (!c) return;
  try {
    const n = c.a.createBufferSource(), f = c.a.createBiquadFilter(), t = c.t + at; n.buffer = hiss(c.a); n.loop = true;
    f.type = kind; f.Q.setValueAtTime(q, t); f.frequency.setValueAtTime(fc, t);
    n.connect(f); f.connect(shape(c, t, att, vol, dec)); n.start(t); n.stop(t + att + dec + .02);
  } catch (e) {}
}
// ----- the click of a touch -----
// Eight voices, each a touch with a front edge (it arrives within 1 to 5 ms; the soft note before them took 12 and was heard
// as a small "boop"). [name, what it is like, the recipe]. K scales a whole recipe, m moves every pitch, at delays it. As
// written they are about equally loud on a phone's speaker and carry far less than a task tick. `low` marks the two whose
// body sits low: their family stays higher, or a phone would lose it. The player's choice is settings.tap ('off' is no sound
// at all, with a light tap to feel instead) and settings.tapVol its level.
const TAPS = {
  A: ['Pebble', 'A small stone set down. Dry, no pitch.', (K, m, at) => { puff(at, 'bandpass', 2600 * m, .9, .001, .089 * K, .018); pip(at, 'sine', [520 * m, 340 * m, .03], .002, .036 * K, .045); }],
  B: ['Glass', 'A fingernail on a glass. Bright.', (K, m, at) => { pip(at, 'sine', 2093 * m, .001, .018 * K, .055); pip(at, 'sine', 5777 * m, .001, .009 * K, .022); puff(at, 'highpass', 7000, 0, .0005, .009 * K, .004); }],
  C: ['Wood', 'A wooden block. Warm, friendly.', (K, m, at) => { pip(at, 'triangle', [880 * m, 830 * m, .025], .001, .035 * K, .04); pip(at, 'sine', 2390 * m, .001, .014 * K, .016); puff(at, 'bandpass', 1700 * m, 1.5, .0005, .035 * K, .008); }],
  D: ['Pop', 'A soap bubble that rises. Playful.', (K, m, at) => { pip(at, 'sine', [440 * m, 980 * m, .035], .004, .043 * K, .055); pip(at, 'sine', [880 * m, 1960 * m, .035], .004, .0077 * K, .035); }, 'low'],
  E: ['Drop', 'A drop of water. The most character.', (K, m, at) => { pip(at, 'sine', [1500 * m, 1050 * m, .012, 2100 * m, .05], .002, .016 * K, .095); }],
  F: ['Felt', 'A damped key. Dark, the softest.', (K, m, at) => { pip(at, 'sine', [600 * m, 330 * m, .035], .003, .029 * K, .06); puff(at, 'lowpass', 1100 * m, 0, .001, .099 * K, .022); }, 'low'],
  G: ['Chime', 'A tiny bell, two notes. Musical.', (K, m, at) => { pip(at, 'sine', 1047 * m, .0015, .014 * K, .13); pip(at, 'sine', 1568 * m, .0015, .007 * K, .085); }],
  H: ['Detent', 'One notch of a fine dial. The shortest.', (K, m, at) => { puff(at, 'bandpass', 3600 * m, 1.2, .0005, .098 * K, .02); pip(at, 'sine', [1900 * m, 1500 * m, .012], .0008, .016 * K, .02); }],
  note: ['Soft note', 'The click the app had before.', (K, m, at) => { tone(540 * m, at, .09, 'sine', .017 * K, .88); tone(1080 * m, at, .06, 'sine', .003 * K, .88); }],
};
const TAP_VOL = [[.63, 'Quiet'], [1, 'Normal'], [1.58, 'Present']];
// Plain touches are silent unless the player picks a voice (kadir, 3 Dec 2026: "Silent taps, feel only"): a tap is felt,
// and sound is kept for a task ticked, a level and a win.
const tapId = () => (S && S.settings.tap) || 'off';
// One touch in the chosen voice. Answers false when the player chose no sound.
function touch(K, m, at) {
  const id = tapId(); if (id === 'off') return false;
  const v = TAPS[id] || TAPS.A, vol = S && S.settings.tapVol ? S.settings.tapVol : 1;
  voice(() => v[2](K * vol, m, at || 0)); return true;
}
// One voice. A touch is the chosen click, and the other touches are the same object met another way: a step is lighter and
// a little lower, a count firmer (a rep climbs through its ten, a set or a food sits a fifth up), an undo is two that fall a
// fifth, the mirror of the task tick, which rises one. A reward is a triangle, a refusal a saw.
const sfx = {
  // A silent tap is felt, unless the same touch asks for a haptic of its own a moment later (a switch, a pick): one touch, one tap.
  tap: () => { if (touch(1, 1)) return; tapOwed = true; queueMicrotask(() => { if (tapOwed) buzz('select'); }); },
  done: () => { tone(660, 0, .09, 'triangle', .07); tone(990, .07, .18, 'triangle', .07); },
  undo: () => { const low = (TAPS[tapId()] || [])[3]; touch(.8, 1); touch(1, low ? .75 : .67, .075); },
  skip: () => { tone(280, 0, .1, 'sawtooth', .025); tone(210, .08, .16, 'sawtooth', .025); },
  clear: () => run([523, 659, 784, 1047, 1319], .09, .55, 'triangle', .07),
  // A new level, in three parts on the plate's own clock (levelUp in look.js): while the ring fills a chord stacks upward
  // (G4, D5, G5, D6: fixed notes, no glide, so it builds without sounding like a slide whistle) over air that opens; at `hit`
  // seconds the plate lands and the chord resolves (C5, G5, C6, with one thin metal partial); then the third arrives last as
  // a shimmer, each note with a twin a hair sharp. With no time to build (hit under 0.4 s) there is no rise. Every fifth
  // level is fuller and ends on three falling notes. It answers a function that hushes whatever of it has not sounded yet.
  level: (big, hit) => {
    let bus = null;
    const a = voice(c => {
      bus = c.a.createGain(); bus.connect(c.out); c.out = bus;
      const H = hit || 0, t = c.t;
      if (H >= .4) {
        [[392, 0, .011], [587, .22, .011], [784, .4, .01], [1175, .54, .009]].forEach(([f, at, v]) => {
          const o = c.a.createOscillator(), g = c.a.createGain(), s = t + at * H / .7;
          o.frequency.setValueAtTime(f, s);
          g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .09); g.gain.exponentialRampToValueAtTime(v * 1.5, t + H); g.gain.linearRampToValueAtTime(0, t + H + .08);
          o.connect(g); g.connect(bus); o.start(s); o.stop(t + H + .1);
        });
        const n = c.a.createBufferSource(), f = c.a.createBiquadFilter(), g = c.a.createGain(); n.buffer = hiss(c.a); n.loop = true;
        f.type = 'bandpass'; f.Q.setValueAtTime(1.2, t); f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(5000, t + H);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.003, t + .05); g.gain.exponentialRampToValueAtTime(.012, t + H); g.gain.linearRampToValueAtTime(0, t + H + .04);
        n.connect(f); f.connect(g); g.connect(bus); n.start(t); n.stop(t + H + .06);
      }
      puff(H, 'bandpass', 1800, .7, .001, .06, .09); pip(H, 'sine', [220, 110, .12], .002, .03, .28);
      pip(H, 'triangle', 523, .003, .065, .7); pip(H, 'triangle', 784, .003, .045, .6); pip(H, 'sine', 1047, .003, .035, .8); pip(H, 'sine', 2890, .001, .012, .25);
      if (big) { pip(H, 'triangle', 262, .003, .052, .9); pip(H, 'triangle', 659, .003, .045, .7); }
      (big ? [1319, 1568, 2093, 2637, 3136, 4186] : [1319, 1568, 2093, 2637, 3136]).forEach((f, i) => { const at = H + .09 + i * .06, v = .02 * [1, .9, .8, .65, .5, .35][i]; pip(at, 'sine', f, .004, v, .9); pip(at, 'sine', f * 1.003, .004, v * .6, .9); });
      puff(H + .06, 'highpass', 6000, 0, .18, .01, .6);
      if (big) [2637, 2093, 1568].forEach((f, i) => pip(H + .66 + i * .08, 'sine', f, .004, .014, .8));
    });
    return () => { if (!a || !bus) return; try { const t = a.currentTime; bus.gain.cancelScheduledValues(t); bus.gain.setValueAtTime(1, t); bus.gain.linearRampToValueAtTime(0, t + .04); } catch (e) {} };
  },
  // A step up that is not a level: an arc chosen, a pause ended.
  rise: () => run([392, 523, 659, 784, 1047], .07, .6, 'triangle', .03),
  ach: () => run([784, 988, 1175, 1568], .08, .7, 'sine', .06),
  hit: () => { tone(150, 0, .12, 'sawtooth', .05); tone(90, .03, .2, 'square', .035); },
  card: () => run([1175, 1397, 1760, 2093], .05, .5, 'sine', .04),
  bell: () => { tone(528, 0, 3.4, 'sine', .09); tone(1056, 0, 2.2, 'sine', .03); tone(1584, 0, 1.4, 'sine', .015); },
  count: k => { const low = (TAPS[tapId()] || [])[3]; touch(1.5, k ? Math.pow(low ? 1.5 : 2, ((k - 1) % 10) / 8) : 1.5); },
  bad: () => tone(160, 0, .26, 'sawtooth', .045),
  step: () => touch(.7, (TAPS[tapId()] || [])[3] ? .9 : .84),
};
// What a moment feels like, by name: [the iPhone's kind of tap, its weight, the vibration pattern a browser gets instead].
// An iPhone has no vibration for a web page and no motor to run for a number of milliseconds, only taps of a kind, so the
// app asks for those through its native bridge where it has one. A light tap within 80 ms of another is dropped, so a run
// of quick ticks stays crisp instead of buzzy; nothing is ever queued to play later.
const HAPTIC = {
  tick: ['impact', 'MEDIUM', 14], land: ['impact', 'LIGHT', 8], step: ['impact', 'LIGHT', 6], select: ['impact', 'LIGHT', 6], undo: ['impact', 'LIGHT', 8],
  skip: ['impact', 'LIGHT', 10], penalty: ['notification', 'WARNING', [30, 40, 30]], success: ['notification', 'SUCCESS', [12, 60, 18]],
  stamp: ['impact', 'HEAVY', 30], reveal: ['impact', 'MEDIUM', 14], level: ['impact', 'HEAVY', 30], kill: ['impact', 'HEAVY', [30, 30, 60]], card: ['impact', 'LIGHT', 8], ach: ['impact', 'MEDIUM', 14],
  fail: ['notification', 'ERROR', [60, 60, 120]],
};
let lastTap = 0;
function nativeTap(h) {
  const c = window.Capacitor;
  if (!c || typeof c.nativePromise !== 'function' || !Array.isArray(c.PluginHeaders) || !c.PluginHeaders.some(x => x && x.name === 'Haptics')) return false;
  if (typeof c.getPlatform === 'function' && c.getPlatform() !== 'ios') return false;
  c.nativePromise('Haptics', h[0], h[0] === 'impact' ? { style: h[1] } : { type: h[1] }).catch(() => {});
  return true;
}
let tapOwed = false;
const buzz = p => {
  tapOwed = false;
  if ((S && !S.settings.haptic) || !touched()) return;
  const h = typeof p === 'string' ? HAPTIC[p] : null; if (typeof p === 'string' && !h) return;
  const at = performance.now(); if (h && h[1] === 'LIGHT' && at - lastTap < 80) return; lastTap = at;
  try {
    if (h && nativeTap(h)) return;
    const pat = h ? h[2] : p;
    if (typeof Shell !== 'undefined' && Shell && Shell.haptic) Shell.haptic(pat); else if (navigator.vibrate) navigator.vibrate(pat);
  } catch (e) {}
};

// The notches of a dial (the Tools wheel): the iPhone's own selection feel, the tick of a picker. Made ready when a turn begins
// ('start'), one tick for each notch passed ('change', never two within 40 ms and never queued) and let go when the dial has
// settled ('end'). A browser gets nothing: a buzz for each notch would be noise.
let selAt = 0;
function selTick(what) {
  if ((S && !S.settings.haptic) || !touched()) return;
  const c = window.Capacitor;
  if (!c || typeof c.nativePromise !== 'function' || !Array.isArray(c.PluginHeaders) || !c.PluginHeaders.some(x => x && x.name === 'Haptics')) return;
  if (typeof c.getPlatform === 'function' && c.getPlatform() !== 'ios') return;
  if (what === 'change') { const t = performance.now(); if (t - selAt < 40) return; selAt = t; }
  try { c.nativePromise('Haptics', what === 'start' ? 'selectionStart' : what === 'end' ? 'selectionEnd' : 'selectionChanged', {}).catch(() => {}); } catch (e) {}
}

// ---------- sparks: one canvas over everything, used for bursts only ----------
const fx = (() => {
  const c = el.fx, g = c.getContext('2d');
  let parts = [], on = false, w = 0, h = 0, dpr = 1, last = 0;
  function size() { dpr = Math.min(2, window.devicePixelRatio || 1); w = window.innerWidth; h = window.innerHeight; c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
  function loop(t) {
    const dt = Math.min(.034, (t - last) / 1000 || .016); last = t;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); g.globalCompositeOperation = 'lighter';
    parts = parts.filter(p => (p.life += dt) < p.max);
    for (const p of parts) {
      p.vx *= 1 - p.drag * dt; p.vy = p.vy * (1 - p.drag * dt) + p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      const k = 1 - p.life / p.max; g.globalAlpha = Math.min(1, k * 1.6); g.fillStyle = p.color;
      if (p.shape === 'rect') { g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); g.restore(); }
      else { g.beginPath(); g.arc(p.x, p.y, Math.max(.3, p.size * (.4 + .6 * k)), 0, 6.283); g.fill(); }
    }
    g.globalAlpha = 1;
    if (parts.length) requestAnimationFrame(loop); else { on = false; g.clearRect(0, 0, w, h); }
  }
  function add(list) { if (calm.matches) return; if (!w) size(); parts = parts.concat(list).slice(-420); if (!on) { on = true; last = performance.now(); requestAnimationFrame(loop); } }
  const ember = () => [tok('--or'), tok('--or2'), tok('--orhi'), '#fff'];   // the sparks take the colours of the look, read when they fly
  const at = node => { const r = node.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  window.addEventListener('resize', size);
  return {
    at,
    // A puff of embers from a point: for a ticked task, a hit, a button that matters.
    burst(x, y, n, colors, power) {
      const out = [], cs = colors || ember(), pw = power || 1;
      for (let i = 0; i < (n || 18); i++) { const a = Math.random() * 6.283, v = (60 + Math.random() * 220) * pw; out.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60 * pw, grav: 260, drag: 2.2, life: 0, max: .5 + Math.random() * .6, size: 1.2 + Math.random() * 2.6, color: cs[i % cs.length], shape: 'dot', rot: 0, vr: 0 }); }
      add(out);
    },
    // Motes that drift up slowly from a point and fade: the glow of a quiet hit (a big moment's one beat).
    drift(x, y, n, colors) {
      const out = [], cs = colors || [tok('--cream'), tok('--sh1'), tok('--sh2'), '#fff'];
      for (let i = 0; i < (n || 14); i++) { const a = Math.random() * 6.283, v = 40 + Math.random() * 120; out.push({ x: x + (Math.random() - .5) * 60, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .6 - 30, grav: -40, drag: 1.4, life: 0, max: 1.3 + Math.random() * .9, size: 1 + Math.random() * 1.8, color: cs[i % cs.length], shape: 'dot', rot: 0, vr: 0 }); }
      add(out);
    },
    // Motes drawn in to a point from all around it: for something that is charging, before it lands.
    gather(x, y, n, colors) {
      const out = [], cs = colors || ember();
      for (let i = 0; i < (n || 26); i++) { const a = Math.random() * 6.283, r = 130 + Math.random() * 130, life = .34 + Math.random() * .3; out.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, vx: -Math.cos(a) * r / life, vy: -Math.sin(a) * r / life, grav: 0, drag: 0, life: 0, max: life, size: 1 + Math.random() * 2.2, color: cs[i % cs.length], shape: 'dot', rot: 0, vr: 0 }); }
      add(out);
    },
    // Embers rising across the whole screen: for a cleared day and a new level.
    rise(n, colors) {
      const out = [], cs = colors || ember();
      for (let i = 0; i < (n || 70); i++) out.push({ x: Math.random() * w, y: h + 10 + Math.random() * 60, vx: (Math.random() - .5) * 60, vy: -(260 + Math.random() * 520), grav: -30, drag: .5, life: 0, max: 1.1 + Math.random() * 1.2, size: 1.2 + Math.random() * 3, color: cs[i % cs.length], shape: 'dot', rot: 0, vr: 0 });
      add(out);
    },
    confetti(colors) {
      const out = [], cs = colors || [tok('--or'), tok('--cream'), tok('--orhi'), tok('--bl'), tok('--gr')];
      for (let i = 0; i < 90; i++) out.push({ x: w / 2 + (Math.random() - .5) * 80, y: h * .34, vx: (Math.random() - .5) * 760, vy: -(160 + Math.random() * 560), grav: 900, drag: 1.3, life: 0, max: 1.4 + Math.random() * 1.1, size: 6 + Math.random() * 7, color: cs[i % cs.length], shape: 'rect', rot: Math.random() * 6, vr: (Math.random() - .5) * 14 });
      add(out);
    },
  };
})();

// ---------- small messages at the top of the screen ----------
// A note that belongs to a moment with windows waits until the last of them is closed, so it never lies over one.
let waiting = [];
function toastAfter(html, kind, ms) { waiting.push([html, kind, ms]); }
// The notes that waited come once no window is open or queued: at once when none was opened, a moment after the last one closed.
function toastsOut(after) { if (ui.modal || ui.queue.length || !waiting.length) return; const w = waiting; waiting = []; const go = () => w.forEach(x => toast(x[0], x[1], x[2])); if (after) setTimeout(go, after); else go(); }
function toast(html, kind, ms) {
  const n = document.createElement('div');
  n.className = 'toast' + (kind ? ' ' + kind : '');
  n.innerHTML = html;
  el.toasts.appendChild(n);
  while (el.toasts.children.length > 3) el.toasts.firstChild.remove();
  // It leaves by itself, or at once when it is tapped: it lies over the top of the screen, and what is under it may be wanted.
  const leave = () => { if (n.classList.contains('out')) return; n.classList.add('out'); setTimeout(() => n.remove(), 320); };
  n.addEventListener('click', e => { if (!e.target.closest('[data-act]')) leave(); });
  setTimeout(leave, ms || 2400);
  return n;
}
// "+20 XP" floating up from where it was earned.
function floatText(node, text, cls) {
  if (!node || calm.matches) return;
  const r = node.getBoundingClientRect(), n = document.createElement('div');
  n.className = 'float ' + (cls || ''); n.textContent = text;
  n.style.left = r.left + r.width / 2 + 'px'; n.style.top = r.top + 'px';
  document.body.appendChild(n);
  setTimeout(() => n.remove(), 1100);
}

// ---------- the model of what is on screen (not saved) ----------
const ui = {
  tab: 'home', filter: 'todo', day: 0,            // day 0 = today
  pages: [],                                      // full-screen pages opened over the tabs: [{ id, ... }]
  sheet: null,                                    // one bottom sheet: { id, ... }
  spot: null, walk: null,                         // the place tapped on the Road's map, and the note of its first visit
  preview: '',                                    // the voice whose sample is playing on the Voice page
  modal: null, queue: [],                         // celebrations, shown one at a time
  ob: null,                                       // the opening flow, while it runs
  open: {},                                       // small things that are folded open
  seen: 0,                                        // the day of the program the page last drew, to notice a new one
  motes: 0,                                       // XP still flying to the chip: the chip's number waits for it
  settling: new Map(),                            // ticked tasks held in place in the To do list until they fold away together
};
const PAGES = {}, SHEETS = {}, MODALS = {}, TABS = {}, acts = {}, ins = {};
let drawing = false;
function render() {
  if (drawing) return;
  drawing = true;
  try {
    const flow = ui.ob || !S || !S.program;
    into(el.app, flow ? obView() : `<div class="tabview t-${ui.tab}" data-key="tab-${ui.tab}">${TABS[ui.tab]()}</div>`);
    el.nav.hidden = !!flow;
    if (!flow) into(el.nav, navHtml());
    el.pages.classList.toggle('has', !flow && ui.pages.some(p => !p.out));
    into(el.pages, flow ? '' : ui.pages.map((p, i) => `<section class="page p-${p.id}${p.out ? ' out' : ''}" data-key="page-${i}-${p.id}" style="z-index:${10 + i}">${PAGES[p.id](p)}</section>`).join(''));
    let layer = '';
    if (ui.sheet) layer += `<div class="scrim${ui.sheet.out ? ' out' : ''}" data-key="scrim" data-act="closeSheet"></div><section class="sheet s-${ui.sheet.id}${ui.sheet.out ? ' out' : ''}" data-key="sheet-${ui.sheet.id}" role="dialog" aria-modal="true"><i class="grab" data-act="closeSheet"></i>${SHEETS[ui.sheet.id](ui.sheet)}</section>`;
    // One dim behind all the windows of a moment: it comes once and goes once, however many windows follow each other.
    // A window that waits while the player types has no dim yet: it comes with the window.
    const follows = ui.queue.length && !isField(document.activeElement);
    if (ui.modal || follows) layer += `<div class="mdim${ui.modal && ui.modal.id === 'level' ? ' deep' : ''}${ui.modal && ui.modal.out && !follows ? ' out' : ''}" data-key="mdim"></div>`;
    // A big moment's cinematic frame (30-layers.css): letterbox bars, and behind a cleared day the painting of the task that
    // cleared it. One frame for the windows of one moment: it stays while a window that follows wants it too, so the bars
    // close once and open once; the painting goes with its own window.
    const cm = ui.modal && ui.modal.cine ? ui.modal : null, nx = follows && (!ui.modal || ui.modal.out) && ui.queue[0].cine;
    if ((cm || nx) && !calm.matches) {
      const sc = cm && cm.cine.art;
      layer += `<div class="cine${cm && cm.out && !nx ? ' out' : ''}" data-key="cine" aria-hidden="true">${sc ? `<i class="cine-scene${cm.out ? ' out' : ''}" data-key="cs-${cm.n}">${cover(sc)}</i>` : ''}<i class="cine-bar t" data-key="cbt"></i><i class="cine-bar b" data-key="cbb"></i></div>`;
    }
    // A tap anywhere on a big moment brings the rest of it in at once (acts.early in look.js).
    if (ui.modal) layer += `<section class="modal m-${ui.modal.id}${ui.modal.out ? ' out' : ''}" data-key="modal-${ui.modal.n}" role="dialog" aria-modal="true"${ui.modal.cine ? ' data-act="early"' : ''}>${MODALS[ui.modal.id](ui.modal)}</section>`;
    into(el.layer, layer);
    root.classList.toggle('flow', !!flow);
    const bd = $('#backdrop'), oa = flow && ui.ob ? obArt(ui.ob) : OB_HERO;
    if (bd.dataset.art !== oa.art) { bd.dataset.art = oa.art; bd.style.setProperty('--obart', `url(${oa.big})`); bd.style.setProperty('--obpos', oa.at || '50% 50%'); }
    root.classList.toggle('looking', !!(ui.ob && ui.ob.step === 'look'));
    root.classList.toggle('covered', !!(ui.pages.length || ui.sheet || ui.modal));
    // What lies over the tab, so the screen behind can sink back (00-base.css): a page, a sheet, a window or one that follows.
    root.classList.toggle('over-page', !flow && ui.pages.some(p => !p.out));
    root.classList.toggle('over-sheet', !!(ui.sheet && !ui.sheet.out));
    root.classList.toggle('over-win', !!((ui.modal && !ui.modal.out) || follows));
    rolls();
    for (const img of $$('img[data-photo]')) if (!img.getAttribute('src')) photos.get(img.dataset.photo).then(u => { if (u && img.isConnected) img.src = u; });
    if (typeof afterDraw === 'function') afterDraw();
  } finally { drawing = false; }
}
const commit = () => { save(); render(); };

// Pages slide in over the tabs and are closed with the back arrow.
function openPage(id, p) { ui.pages.push(Object.assign({ id }, p || {})); render(); }
async function closePage() {
  const p = ui.pages[ui.pages.length - 1]; if (!p || p.out) return;
  dropKeys();
  p.out = true; render(); await wait(300); // as long as .page.out runs, so the page is gone only once it is off screen
  const i = ui.pages.indexOf(p); if (i >= 0) ui.pages.splice(i, 1);
  render();
}
// The keyboard is put away before a page leaves. A field that goes while it still has the cursor tells nobody on iPhone, and the
// tab bar, which hides while the player types, would stay hidden.
function dropKeys() { const a = document.activeElement; if (isField(a)) a.blur(); }
function openSheet(id, p) { ui.sheet = Object.assign({ id }, p || {}); render(); }
async function closeSheet() {
  const s = ui.sheet; if (!s || s.out) return;
  s.out = true; render(); await wait(240);
  if (ui.sheet === s) ui.sheet = null;
  render();
}
let modalN = 0;
function showModal(id, p) { ui.queue.push(Object.assign({ id, n: ++modalN }, p || {})); pump(); }
// A window waits while the player is typing; the clock in main.js lets it in once the field is left.
function pump() { if (!ui.modal && ui.queue.length && !isField(document.activeElement)) { ui.modal = ui.queue.shift(); render(); if (ui.modal.enter) ui.modal.enter(); } }
// A window that is still arriving (`hold`, a moment on the page's clock) does not close on a tap: the tap brings the rest of
// it in (`early`). A key that leads somewhere else closes it all the same (`now`). `leave` lets a window drop what it still had
// planned.
async function closeModal(now) {
  const m = ui.modal; if (!m || m.out) return;
  if (now !== true && m.hold && performance.now() < m.hold) { if (m.early) m.early(); return; }
  if (m.leave) m.leave();
  m.out = true; render(); await wait(220);
  if (ui.modal === m) ui.modal = null;
  render(); pump();
  toastsOut(300);
}
acts.closeSheet = closeSheet; acts.closeModal = closeModal; acts.back = closePage;
// On a wide screen a page opened from the tab takes the place of the page in the right half, as a list and its detail do;
// opened from inside a page it goes on top, as on a phone.
acts.page = (t, id, a) => {
  if (wide.matches && !t.closest('.page')) {
    const top = ui.pages[ui.pages.length - 1];
    if (top && !top.out && top.id === id && top.a === a) return;
    ui.pages = [];
  }
  openPage(id, a ? { a } : null);
};
acts.sheet = (t, id, a) => openSheet(id, a ? { a } : null);
acts.fold = (t, k) => { ui.open[k] = !ui.open[k]; sfx.tap(); render(); };

// ---------- one listener for every button: data-act="name:arg:arg" ----------
let dragged = false;                              // a swipe just ended: the click that follows is not a tap
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act]');
  if (!t || t.disabled || t.getAttribute('aria-disabled') === 'true') return;
  if (dragged) { dragged = false; return; }
  const parts = t.dataset.act.split(':'), fn = acts[parts[0]];
  if (fn) { e.preventDefault(); fn.apply(null, [t].concat(parts.slice(1), [e])); }
});
document.addEventListener('input', e => { const t = e.target.closest('[data-in]'); if (t && ins[t.dataset.in]) ins[t.dataset.in](t, e); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (ui.modal) { if (!ui.modal.sticky) closeModal(); } else if (ui.sheet) closeSheet(); else if (ui.pages.length) closePage(); }
  if (e.key === 'Enter' && e.target.matches && e.target.matches('input[data-enter]')) { const fn = acts[e.target.dataset.enter]; if (fn) { e.preventDefault(); fn(e.target); } }
});

// ---------- a sheet follows a finger down, and a page follows a finger from the left edge ----------
// Touch events, because the web view's own panning cancels pointer events. Only a drag that has begun stops the page from
// scrolling. Both move through the `translate` property, set from a value on the layer that holds them (the page's own
// markup is redrawn, the layer's is not), so their keyframes, which own `transform`, carry on from wherever the finger let go.
// A finger that has stopped sends nothing more: held still for 50 ms, it lets go with no speed.
const velocity = pts => { const t = performance.now(), a = pts.find(p => t - p[0] <= 80) || pts[0], b = pts[pts.length - 1]; return a && b && b[0] > a[0] && t - b[0] <= 50 ? (b[1] - a[1]) / (b[0] - a[0]) : 0; };
(() => {
  let d = null;
  const set = (y, k) => { el.layer.style.setProperty('--sy', y + 'px'); el.layer.style.setProperty('--so', String(k)); };
  el.layer.addEventListener('touchstart', e => {
    const sh = e.target.closest('.sheet');
    d = null;
    if (!sh || sh.classList.contains('out') || root.classList.contains('typing') || e.touches.length > 1 || e.target.closest('input, textarea, [data-swipe]')) return;
    const grab = !!e.target.closest('.grab, .sh-art');
    if (!grab && sh.scrollTop > 0) return;
    const t = e.touches[0];
    d = { sh, x: t.clientX, y: t.clientY, grab, on: false, dy: 0, h: sh.offsetHeight, pts: [] };
  }, { passive: true });
  el.layer.addEventListener('touchmove', e => {
    if (!d) return;
    const t = e.touches[0], dx = t.clientX - d.x, dy = t.clientY - d.y;
    if (!d.on) {
      if (Math.abs(dy) < 6 && Math.abs(dx) < 6) return;
      if (Math.abs(dx) > Math.abs(dy) || (dy < 0 && !d.grab) || (!d.grab && d.sh.scrollTop > 0)) { d = null; return; }
      d.on = true; d.sh.classList.add('drag');
    }
    if (e.cancelable) e.preventDefault();
    d.dy = dy >= 0 ? dy : Math.max(-12, dy * .18);                  // down follows the finger; up gives a little and stops
    d.pts.push([performance.now(), t.clientY]); if (d.pts.length > 8) d.pts.shift();
    set(d.dy, 1 - .9 * Math.max(0, d.dy) / d.h);
  }, { passive: false });
  const end = () => {
    if (!d || !d.on) { d = null; return; }
    const s = d; d = null; s.sh.classList.remove('drag');
    if (s.dy > Math.min(120, s.h * .3) || velocity(s.pts) > .5) { closeSheet().then(() => set(0, 1)); return; }
    s.sh.classList.add('back'); set(0, 1); setTimeout(() => s.sh.classList.remove('back'), 300);
  };
  el.layer.addEventListener('touchend', end, { passive: true });
  el.layer.addEventListener('touchcancel', end, { passive: true });
})();
(() => {
  let d = null;
  const set = (x, w, ms) => { el.pages.style.setProperty('--pt', (ms || 0) + 'ms'); el.pages.style.setProperty('--px', x + 'px'); el.pages.style.setProperty('--pdim', String(.35 * (1 - x / w))); root.style.setProperty('--pk', String(1 - x / w)); };
  el.pages.addEventListener('touchstart', e => {
    d = null;
    const top = ui.pages[ui.pages.length - 1], t = e.touches[0];
    if (!top || top.out || wide.matches || e.touches.length > 1 || ui.sheet || ui.modal) return;
    const sal = parseFloat(getComputedStyle(root).getPropertyValue('--sal')) || 0;
    if (t.clientX > 20 + sal) return;
    d = { top, x: t.clientX, y: t.clientY, on: false, dx: 0, w: window.innerWidth, pts: [] };
  }, { passive: true });
  el.pages.addEventListener('touchmove', e => {
    if (!d) return;
    const t = e.touches[0], dx = t.clientX - d.x, dy = t.clientY - d.y;
    if (!d.on) { if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return; if (!(Math.abs(dx) > 10 && Math.abs(dx) > 1.5 * Math.abs(dy))) { d = null; return; } d.on = true; root.classList.add('swiping'); dropKeys(); }
    if (e.cancelable) e.preventDefault();
    d.dx = Math.max(0, dx); d.pts.push([performance.now(), t.clientX]); if (d.pts.length > 8) d.pts.shift();
    set(d.dx, d.w);
  }, { passive: false });
  const end = () => {
    if (!d || !d.on) { d = null; return; }
    const s = d; d = null; root.classList.remove('swiping');
    const v = velocity(s.pts);
    if (s.dx > s.w * .33 || v > .45) {
      const ms = clamp((s.w - s.dx) / Math.max(v, 1.1), 140, 300);
      set(s.w, s.w, ms); sfx.step();
      setTimeout(() => { const i = ui.pages.indexOf(s.top); if (i >= 0) ui.pages.splice(i, 1); render(); set(0, s.w); }, ms);
    } else set(0, s.w, clamp(s.dx / Math.max(v, 1.1), 160, 280));
  };
  el.pages.addEventListener('touchend', end, { passive: true });
  el.pages.addEventListener('touchcancel', end, { passive: true });
})();

// ---------- the keyboard and the visible area (an iPhone moves the page under a keyboard, and can leave it moved) ----------
const isField = n => !!n && (n.tagName === 'TEXTAREA' || (n.tagName === 'INPUT' && !['checkbox', 'radio', 'file', 'button', 'submit', 'range'].includes(n.type)));
const touchy = window.matchMedia ? matchMedia('(hover: none) and (pointer: coarse)') : { matches: false };
const vv = window.visualViewport;
let typeT = 0;
function pin() {
  if (!vv) return;
  const zoomed = vv.scale > 1.01, still = root.classList.contains('typing') || zoomed;
  const top = still ? 0 : Math.round(vv.offsetTop), gap = still ? 0 : Math.round(vv.offsetTop + vv.height - window.innerHeight);
  const kb = zoomed ? 0 : Math.round(window.innerHeight - vv.offsetTop - vv.height);
  root.style.setProperty('--vv-top', (Math.abs(top) > 1 ? top : 0) + 'px');
  root.style.setProperty('--vv-gap', (Math.abs(gap) > 1 ? gap : 0) + 'px');
  root.style.setProperty('--kb', (kb > 1 ? kb : 0) + 'px');
}
function heal() { if (window.scrollX || window.scrollY) window.scrollTo(0, 0); if (document.body.scrollTop) document.body.scrollTop = 0; pin(); setTimeout(pin, 400); }
document.addEventListener('focusin', e => { if (isField(e.target) && touchy.matches) { clearTimeout(typeT); root.classList.add('typing'); pin(); } });
document.addEventListener('focusout', e => {
  if (!isField(e.target) || isField(e.relatedTarget)) return;
  clearTimeout(typeT);
  typeT = setTimeout(() => { if (!isField(document.activeElement)) { root.classList.remove('typing'); heal(); } }, 120);
});
if (vv) { vv.addEventListener('resize', pin); vv.addEventListener('scroll', pin); }
// Folding and unfolding the iPhone Duo is a resize of the running app, and the layout changes between the one column and the
// two halves. The place the column was scrolled to means nothing in the halves (kept, it slid the left half out of sight and
// left the screen black), so the view starts at the top, and the screen clears into the new layout like frosted glass.
// The class goes when the view's dissolve has really ended: a slow first frame of the new layout must not cut it short.
let refoldT = 0;
function refolded(e) { if (e && (e.target !== el.view || e.animationName !== 'refold')) return; clearTimeout(refoldT); root.classList.remove('refold'); }
el.view.addEventListener('animationend', refolded);
function refold() {
  if (!root.classList.contains('flow')) el.view.scrollTop = 0;    // the opening steps are one column either way: keep the place
  if (calm.matches) return;
  root.classList.remove('refold'); void root.offsetWidth; root.classList.add('refold');
  clearTimeout(refoldT); refoldT = setTimeout(refolded, 1500);      // and in case the view never plays it
}
if (wide.addEventListener) wide.addEventListener('change', refold); else if (wide.addListener) wide.addListener(refold);
window.addEventListener('resize', pin);
window.addEventListener('scroll', () => { if (!root.classList.contains('typing')) heal(); }, { passive: true });

// ---------- handing things to the rest of the phone ----------
async function copyText(text, said) {
  let ok = false;
  try { await navigator.clipboard.writeText(text); ok = true; } catch (e) {
    try { const a = document.createElement('textarea'); a.value = text; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;left:-99px;top:0;opacity:0'; document.body.appendChild(a); a.select(); ok = document.execCommand('copy'); a.remove(); } catch (e2) {}
  }
  toast(ok ? (said || 'Copied') : 'Could not copy. Select the text and copy it by hand.', ok ? 'good' : 'bad');
  return ok;
}
async function shareText(text, title) {
  try { if (navigator.share) { await navigator.share({ title: title || 'Logged In app', text }); return true; } } catch (e) { if (e && e.name === 'AbortError') return false; }
  return copyText(text);
}
// A page inside a Claude Artifact cannot start a download. There the viewer hands the file over for the page:
// `filer` is that helper once it has answered, and stays null wherever there is none.
let filer = null;
if (!Shell && window.claude && typeof window.claude.use === 'function') {
  try { Promise.resolve(window.claude.use('downloads')).then(d => { if (d && typeof d.save === 'function') { filer = d; if (root.classList.contains('ready')) render(); } }).catch(() => {}); } catch (e) {}
}
// Gives the person a file. Says 'saved', 'declined' (they said no, so there is nothing to report), 'wait' or 'failed'.
// It has to be called straight from the tap, with nothing awaited before it.
async function saveFile(name, text) {
  if (filer) {
    try { await filer.save({ filename: name, data: text }); return 'saved'; }
    catch (e) {
      const c = e && e.code;
      if (c === 'declined') return 'declined';
      if (c === 'rate_limited') return 'wait';
      if (!['too_large', 'bad_request', 'transform_error', 'rejected_extension'].includes(c)) { filer = null; render(); }   // files cannot be saved in this view: stop offering one
      return 'failed';
    }
  }
  if (!Shell) return 'failed';
  if (Shell.saveFile) return Shell.saveFile(name, text);   // the native app hands the file to the phone's share sheet
  try {
    const a = document.createElement('a'), url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000);
    return 'saved';
  } catch (e) { return 'failed'; }
}
// A photo from the camera or the library, made small enough to keep.
function pickPhoto() {
  return new Promise(res => {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
    inp.onchange = () => {
      const f = inp.files && inp.files[0]; if (!f) return res(null);
      const img = new Image(), url = URL.createObjectURL(f);
      img.onload = () => {
        const k = Math.min(1, 1080 / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        try { res(c.toDataURL('image/jpeg', .8)); } catch (e) { res(null); }
      };
      img.onerror = () => { URL.revokeObjectURL(url); res(null); };
      img.src = url;
    };
    inp.click();
  });
}
