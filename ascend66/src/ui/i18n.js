// ---------- another language: the page is drawn in English and each text is exchanged just before it is seen ----------
// The screens write English. Here every text of the HTML that draw() is about to put on the page is looked up in the
// table of the chosen language (l10n.js) and exchanged, so the page that is compared with the new HTML is already in
// that language and nothing is written twice. What reaches the page some other way (a toast, a number that rolls, a
// button that asks to be tapped again) is caught as it arrives. In English none of this runs.
//
// A text is everything inside the first element, from the top, that holds words of its own: "<b>4</b> quests" is one
// text, "<1>{0}</1> quests", and its translation says where the bold part goes. Icons and other wordless parts at
// its start and end stay where they are and are not part of it.
const L10N = (() => {
  const CHOICE = 'ascend66.lang', ATTRS = ['aria-label', 'placeholder', 'title', 'alt'];
  let on = false, watch = null, seen = null, tables = null;
  const block = id => { const n = document.getElementById('l10n-' + id); if (!n) return null; try { return JSON.parse(n.textContent); } catch (e) { return null; } };
  // The page carries a table only for the languages that are finished (build.js), and only those are offered.
  const has = id => id === 'en' || !!document.getElementById('l10n-' + id);
  const chosen = () => { try { const v = localStorage.getItem(CHOICE); return v && L66.BY[v] && has(v) ? v : ''; } catch (e) { return ''; } };
  // The native shell hands over the phone's whole list of preferred languages; a web view names only the first.
  const auto = () => L66.pick(Array.isArray(window.PhoneLanguages) && window.PhoneLanguages.length ? window.PhoneLanguages : navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language], has);

  // ----- one text -----
  const INLINE = /^(b|i|em|strong|span|small|a|u|s|sub|sup|mark|code|abbr|q|cite|bdi|kbd|var|time)$/i, MEDIA = /^(svg|img|br|input|textarea|select|canvas)$/i;
  const skip = el => /^(svg|script|style|textarea|canvas)$/i.test(el.nodeName) || el.hasAttribute('data-l10n-off');
  const wordy = el => { for (let c = el.firstChild; c; c = c.nextSibling) if (c.nodeType === 3 && c.nodeValue.trim()) return true; return false; };
  // A part that stands by itself inside a text (a row of buttons under a question, a field under its label): it keeps
  // its place, is not part of the text, and its own texts are looked up after it.
  const apart = n => n.nodeType === 1 && !INLINE.test(n.nodeName) && !MEDIA.test(n.nodeName);
  const wordless = n => (n.nodeType === 3 ? !n.nodeValue.trim() : n.nodeType !== 1 || MEDIA.test(n.nodeName) || n.hasAttribute('data-l10n-off') || apart(n) || !n.textContent.trim());
  function attrs(el) {
    for (const a of ATTRS) {
      const v = el.getAttribute(a); if (!v || !/[A-Za-z]{2}/.test(v)) continue;
      if (seen) seen(v);
      const t = L66.t(v); if (t != null && t !== v) el.setAttribute(a, t);
    }
  }
  // The children of `el` that make up its text (between the wordless ones at both ends), and the text itself with each
  // element in it written as <n>…</n>, numbered as they come. The parts that stand by themselves are gathered in `rest`.
  function read(el, slots, rest) {
    const kids = Array.from(el.childNodes);
    for (const n of kids) {
      if (n.nodeType !== 1 || n.hasAttribute('data-l10n-off')) continue;
      if (/^(svg|script|style|canvas)$/i.test(n.nodeName)) { if (/^svg$/i.test(n.nodeName)) attrs(n); continue; }
      if (apart(n)) rest.push(n);
      else { attrs(n); if (wordless(n)) for (const inner of n.querySelectorAll('[aria-label],[placeholder],[title],[alt]')) attrs(inner); }
    }
    let a = 0, b = kids.length;
    while (a < b && wordless(kids[a])) a++;
    while (b > a && wordless(kids[b - 1])) b--;
    let s = '';
    for (let i = a; i < b; i++) {
      const n = kids[i];
      if (n.nodeType === 3) { s += n.nodeValue; continue; }
      if (n.nodeType !== 1) continue;
      const no = slots.push({ el: n }), slot = slots[no - 1];
      if (wordless(n)) s += `<${no}/>`;
      else { const inner = read(n, slots, rest); slot.mid = inner.mid; slot.after = inner.after; s += `<${no}>${inner.text}</${no}>`; }
    }
    return { text: s, mid: kids.slice(a, b), after: kids[b] || null };
  }
  // Writes a translation back: its words as text, each <n> as the element it stood for, with its own words inside.
  function write(el, mid, after, text, slots) {
    for (const n of mid) if (n.parentNode === el) el.removeChild(n);
    const stack = [{ el, after }], used = new Set();
    let at = 0;
    const put = n => { const top = stack[stack.length - 1]; top.el.insertBefore(n, top.after && top.after.parentNode === top.el ? top.after : null); };
    for (const m of text.matchAll(/<(\/?)(\d+)(\/?)>/g)) {
      if (m.index > at) put(document.createTextNode(text.slice(at, m.index)));
      at = m.index + m[0].length;
      const slot = slots[Number(m[2]) - 1]; if (!slot) continue;
      if (m[1]) { if (stack.length > 1) stack.pop(); continue; }
      put(slot.el); used.add(slot);
      if (!m[3] && slot.mid) { for (const n of slot.mid) if (n.parentNode === slot.el) slot.el.removeChild(n); stack.push({ el: slot.el, after: slot.after }); }
    }
    if (at < text.length) put(document.createTextNode(text.slice(at)));
    // A part that stands by itself is never lost, even when a translation forgot its place: it goes back at the end.
    for (const sl of slots) if (!used.has(sl) && apart(sl.el) && !sl.el.parentNode) el.insertBefore(sl.el, after && after.parentNode === el ? after : null);
  }
  // Looks up the text of `el` and exchanges it. Says whether it did; the parts that stand by themselves go to `rest`.
  function unit(el, rest) {
    if (!wordy(el)) return false;
    const slots = [], r = read(el, slots, rest || []), m = /^(\s*)([\s\S]*?)(\s*)$/.exec(r.text), key = m[2].replace(/\s+/g, ' ');
    if (!key || !/[A-Za-z]{2}|\d[.,]\d/.test(key)) return false;
    // One English word can mean two things ("Hold" your breath, "Hold" an arc): the screen may say which, and the table
    // may then hold the text a second time as "Hold [breath]".
    const as = el.getAttribute('data-l10n-as'), full = as ? key + ' [' + as + ']' : key;
    if (seen) seen(full);
    let t = L66.t(full, !!as); if (t == null && as) t = L66.t(key);
    if (t == null || t === key) return false;
    write(el, r.mid, r.after, (m[1] ? ' ' : '') + t + (m[3] ? ' ' : ''), slots);
    return true;
  }
  // Every text in `el` and under it, top down.
  function visit(el) {
    if (el.hasAttribute('data-l10n-off')) return;
    attrs(el);
    if (/^svg$/i.test(el.nodeName)) { for (const t of el.querySelectorAll('text')) unit(t); return; }   // the words on a chart
    if (skip(el)) return;
    if (wordy(el)) { const rest = []; unit(el, rest); for (const r of rest) visit(r); } else for (const c of Array.from(el.children)) visit(c);
  }
  const walk = node => { for (const el of Array.from(node.children || [])) visit(el); };
  const one = el => { if (el.nodeType !== 1 || (el.closest && el.closest('[data-l10n-off], svg, textarea'))) return; visit(el); };

  // ----- what reaches the page beside draw() -----
  const made = new Set();   // what s() handed out lately: the app writes these into the page itself
  function arrived(recs) {
    if (!on && !seen) return;
    const els = new Set(), texts = new Set();
    for (const r of recs) {
      if (r.type === 'childList') { for (const n of r.addedNodes) { if (n.nodeType === 1) els.add(n); else if (n.nodeType === 3 && n.parentNode && n.nodeValue.trim()) texts.add(n); } }
      else if (r.type === 'characterData') { if (r.target.nodeValue.trim()) texts.add(r.target); }
      else if (r.target.nodeType === 1 && r.target.isConnected && !skip(r.target)) attrs(r.target);
    }
    for (const e of els) if (e.isConnected) one(e);
    for (const t of texts) {
      const p = t.parentNode; if (!t.isConnected || !p || p.nodeType !== 1 || skip(p) || p.closest('[data-l10n-off], svg, textarea')) continue;
      if (Array.from(els).some(e => e.contains(t))) continue;
      if (made.has(t.nodeValue.replace(/\s+/g, ' ').trim())) continue;                    // a text the app wrote in this language already
      const rest = []; if (unit(p, rest)) continue;
      const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(t.nodeValue), w = m[2] && /[A-Za-z]{2}|\d[.,]\d/.test(m[2]) ? L66.t(m[2].replace(/\s+/g, ' '), true) : null;
      if (w != null && w !== m[2]) t.nodeValue = m[1] + w + m[3];
    }
    if (seen) lacks();
    if (watch) watch.takeRecords();
  }
  // draw() hands its new HTML here before it is compared with the page, and says when the page has been changed.
  function before(content) { if (watch) arrived(watch.takeRecords()); if (on || seen) walk(content); if (seen) lacks(); }
  function after() { if (watch) watch.takeRecords(); }
  // With the texts asked for (see below), what the table of this language lacks is said too, once each.
  const told = new Set();
  function lacks() { if (!on) return; for (const k of L66.missing) if (!told.has(k)) { told.add(k); console.debug('L10N? ' + k); } for (const k of L66.loose) if (!told.has('~' + k)) { told.add('~' + k); console.debug('L10N~ ' + k); } }

  // ----- choosing -----
  function apply() {
    const id = chosen() || auto();
    tables = tables || { keys: block('keys') };
    const vals = id === 'en' ? null : block(id);
    L66.use(vals && tables.keys ? id : 'en', tables.keys, vals);
    on = L66.lang !== 'en';
    root.lang = L66.tag;
    if ((on || seen) && !watch && window.MutationObserver) { watch = new MutationObserver(arrived); watch.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS }); }
  }
  // The phone's voices for reading a line aloud. The list can arrive late, so it is asked for early and kept fresh.
  let voices = [];
  const hear = () => { try { voices = window.speechSynthesis ? speechSynthesis.getVoices() || [] : []; } catch (e) { voices = []; } };
  try { if (window.speechSynthesis) { hear(); if (speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', hear); } } catch (e) {}
  const voiceFor = () => { if (!voices.length) hear(); const want = L66.say.toLowerCase(), base = want.split('-')[0], norm = v => String(v.lang || '').replace('_', '-').toLowerCase(); return voices.find(v => norm(v) === want) || voices.find(v => norm(v).split('-')[0] === base) || null; };
  // A test can ask which English texts the screens showed, to see what a table still lacks (tests/l10n.test.js).
  try { if (localStorage.getItem(CHOICE + '.seen')) { const all = new Set(); seen = k => { if (!all.has(k)) { all.add(k); console.debug('L10N ' + k); } }; } } catch (e) {}
  apply();
  return {
    get on() { return on; }, get list() { return L66.LANGS.filter(l => has(l.id)); }, get lang() { return L66.lang; }, get tag() { return L66.tag; }, get say() { return L66.say; }, get choice() { return chosen(); }, get auto() { return auto(); },
    before, after,
    // A finished English text that does not go through the page (a share text, a line on a picture, a spoken line).
    s: (text, as) => { const full = as ? text + ' [' + as + ']' : String(text); if (seen) seen(full); if (!on) return text; let t = L66.t(full, !!as); if (t == null && as) t = L66.t(String(text)); if (t == null) return text; if (made.size > 400) made.clear(); made.add(t.replace(/\s+/g, ' ').trim()); return t; },
    up: text => String(text).toLocaleUpperCase(L66.tag),
    // The voice that reads this language, and whether the phone has voices but none for it (then nothing is spoken:
    // an English voice under a line in another language would be worse than silence).
    get voice() { return on ? voiceFor() : null; }, get mute() { return on && voices.length > 0 && !voiceFor(); },
    // A card's line as plain text: on the card each " / " is a line break, which the tables write as <1/>, <2/> …
    lines: text => { let n = 0; const k = String(text).replace(/ \/ /g, () => `<${++n}/>`), t = on ? L66.t(k) : null; return (t == null ? k : t).replace(/<\d+\/>/g, ' '); },
    // The first letter of a weekday (0 is Sunday), for the row of seven days on a task.
    wd1: d => { if (!on) return WD[d].charAt(0); try { return new Intl.DateTimeFormat(L66.tag, { weekday: 'narrow' }).format(new Date(2026, 2, 1 + d, 12)); } catch (e) { return WD[d].charAt(0); } },
    set(id) { try { if (id) localStorage.setItem(CHOICE, id); else localStorage.removeItem(CHOICE); } catch (e) {} apply(); },
  };
})();

// ----- the Language page of Settings, and the small link on the first screen -----
const langName = id => L66.BY[id].name;
const langRow = () => srow({ act: 'page:lang', icon: 'globe', name: 'Language', val: `<span data-l10n-off>${langName(L10N.lang)}</span>`, end: 'right' });
PAGES.lang = () => {
  const pick = L10N.choice, row = (id, name, sub) => `<button class="rowbtn vrow lrow${pick === id ? ' picked' : ''}" data-act="lang:${id}" data-key="lg-${id || 'auto'}" role="radio" aria-checked="${pick === id}"><span><b${id ? ' data-l10n-off' : ''}>${name}</b>${sub ? `<small>${sub}</small>` : ''}</span><span class="end">${ic('check')}</span></button>`;
  return `${phead('Language')}<div class="pbody settings">
    <section><div class="grp" role="radiogroup">${row('', 'Automatic', `Follows the language of this phone: <span data-l10n-off>${langName(L10N.auto)}</span>`)}</div></section>
    <section><div class="grp" role="radiogroup">${L10N.list.map(l => row(l.id, l.name, '')).join('')}</div>
      <p class="fine">The two recorded voices of the guided sessions speak English. In another language your phone’s own voice reads the lines.</p></section>
  </div>`;
};
acts.lang = (t, id) => { if (L10N.choice === (id || '')) return; L10N.set(id || ''); sfx.tap(); buzz('select'); if (typeof previewStop === 'function') previewStop(); render(); };
SHEETS.lang = () => `<div class="sh-body"><h2 class="sh-h">Language</h2>
  <div class="grp" role="radiogroup">${[{ id: '', name: 'Automatic' }].concat(L10N.list).map(l => `<button class="rowbtn vrow lrow${L10N.choice === l.id ? ' picked' : ''}" data-act="lang:${l.id}" data-key="lg-${l.id || 'auto'}" role="radio" aria-checked="${L10N.choice === l.id}"><span><b${l.id ? ' data-l10n-off' : ''}>${l.name}</b></span><span class="end">${ic('check')}</span></button>`).join('')}</div>
  <button class="key cr big" data-act="closeSheet" data-l10n-as="close">Done</button></div>`;
const langLink = () => `<button class="link dim lang" data-act="sheet:lang">${ic('globe')}<span data-l10n-off>${langName(L10N.lang)}</span></button>`;
