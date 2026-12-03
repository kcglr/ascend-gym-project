// ---------- Better by Day in other languages: the lookup. No page in here. ----------
// The app is written in English, and its English text stays where it is, in the screens and in the rules. Another
// language is a table from each English text to its translation (lang/<code>.json), and the page looks a text up in it
// just before it is drawn (ui/i18n.js). This file is that lookup:
//
//   "Question 3 of 11"                 the numbers are taken out first: the table holds "Question {0} of {1}"
//   "Wed 18 Mar", "18 Mar 2026"        a date counts as one number and is written the way the language writes it
//   "Morning, Mika. …"                 a table entry may hold open places for a task's title ({a} to {m}: what stands
//                                      there is looked up by itself) or for a name the player typed ({n} to {z}: kept as it is)
//   "3×/week · Hard · +30 XP"          facts joined by a middle dot are looked up one by one
//   two sentences in one paragraph     are looked up one by one when the paragraph as a whole is not in the table
//   "<1>4</1> quests"                  <1>…</1> stands for a part of the text with a look of its own (bold, a link, a
//                                      part a narrow screen hides); a translation moves it to where its words go
//
// A translation may pick a word by the number beside it: "{0|день|дня|дней}" takes the form the language uses for
// that number (one, few, many; or one, other). A text that is not in the table stays in English and is noted, so a
// test can list what is still missing. The rules and the save stay in English whatever the language.
const L66 = (() => {
  // Every language the app speaks: its code (also the name of its table), the tag the browser and the phone know it by,
  // its name in its own words, the tag of a voice that can read it aloud, and which of its number words `|` picks from.
  const LANGS = [
    { id: 'en', tag: 'en', name: 'English', say: 'en-US' },
    { id: 'tr', tag: 'tr', name: 'Türkçe', say: 'tr-TR' },
    { id: 'es', tag: 'es', name: 'Español', say: 'es-ES' },
    { id: 'pt', tag: 'pt-BR', name: 'Português (Brasil)', say: 'pt-BR' },
    { id: 'fr', tag: 'fr', name: 'Français', say: 'fr-FR' },
    { id: 'de', tag: 'de', name: 'Deutsch', say: 'de-DE' },
    { id: 'it', tag: 'it', name: 'Italiano', say: 'it-IT' },
    { id: 'ru', tag: 'ru', name: 'Русский', say: 'ru-RU' },
    { id: 'ja', tag: 'ja', name: '日本語', say: 'ja-JP', comma: '、' },
    { id: 'ko', tag: 'ko', name: '한국어', say: 'ko-KR' },
    { id: 'zh', tag: 'zh-Hans', name: '简体中文', say: 'zh-CN', comma: '，' },
  ];
  const BY = {}; for (const l of LANGS) BY[l.id] = l;
  // The language for a phone that lists `wanted` (navigator.languages), first match wins. Chinese is offered in
  // simplified characters only, so a phone set to traditional characters gets English and not the wrong script.
  // `has` says which of the languages this page carries a table for; without it every one counts.
  function pick(wanted, has) {
    const ok = id => !has || id === 'en' || has(id);
    for (const w of wanted || []) {
      const s = String(w || '').toLowerCase(), base = s.split('-')[0];
      if (base === 'zh') { if (/hant|-tw|-hk|-mo/.test(s) || !ok('zh')) continue; return 'zh'; }
      if (BY[base] && ok(base)) return base;
    }
    return 'en';
  }

  const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  // What counts as one number in a text: a date as the app writes it ("Wed 18 Mar", "18 Mar 2026", "March 2026"), a
  // number with its thousands and decimals as the app writes them ("1,250", "2.5"), a time ("23:00").
  const VALUE = `(?:${WD.join('|')}) \\d{1,2} (?:${MON.join('|')})\\b|\\d{1,2} (?:${MONTHS.join('|')}) \\d{4}|\\d{1,2} (?:${MON.join('|')}) \\d{4}|(?:${MONTHS.join('|')}) \\d{4}|\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?|\\d+(?:[.:]\\d+)*`;
  const PART = new RegExp(`<\\/?\\d+\\/?>|\\{[^{}]*\\}|${VALUE}`, 'g');
  const lettered = s => /[A-Za-z]{2}/.test(String(s).replace(/<\/?\d+\/?>/g, ''));
  // "Question 3 of 11" -> "Question {0} of {1}" and ['3', '11']. Marks of a part (<1>) and braces are left alone.
  function plain(text) {
    const vals = [];
    const key = text.replace(PART, m => (m[0] === '<' || m[0] === '{' ? m : '{' + (vals.push(m) - 1) + '}'));
    return { key, vals };
  }

  let lang = 'en', table = new Map(), open = [], memo = new Map(), missing = new Set(), loose = new Set(), fmtNum = null, rules = null;
  const tagOf = () => BY[lang].tag;
  // A number or a date the way the language writes it. A whole number without thousands and a time stay as they are.
  function value(v) {
    let m;
    try {
      if ((m = /^(\w{3}) (\d{1,2}) (\w{3})$/.exec(v))) {                              // "Wed 18 Mar": the year is the nearest one in which that day fell on that weekday
        const wd = WD.indexOf(m[1]), mo = MON.indexOf(m[3]), y0 = new Date().getFullYear();
        for (const y of [y0, y0 + 1, y0 - 1, y0 + 2, y0 - 2, y0 + 3, y0 - 3]) { const d = new Date(y, mo, Number(m[2]), 12); if (d.getDay() === wd) return new Intl.DateTimeFormat(tagOf(), { weekday: 'short', day: 'numeric', month: 'short' }).format(d); }
        return v;
      }
      if ((m = /^(\d{1,2}) ([A-Z][a-z]{2}) (\d{4})$/.exec(v))) return new Intl.DateTimeFormat(tagOf(), { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(Number(m[3]), MON.indexOf(m[2]), Number(m[1]), 12));
      if ((m = /^(\d{1,2}) ([A-Z][a-z]{3,}) (\d{4})$/.exec(v))) return new Intl.DateTimeFormat(tagOf(), { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(Number(m[3]), MONTHS.indexOf(m[2]), Number(m[1]), 12));
      if ((m = /^([A-Z][a-z]+) (\d{4})$/.exec(v))) return new Intl.DateTimeFormat(tagOf(), { month: 'long', year: 'numeric' }).format(new Date(Number(m[2]), MONTHS.indexOf(m[1]), 1, 12));
      if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(v) || /^\d+\.\d+$/.test(v)) return fmtNum.format(Number(v.replace(/,/g, '')));
    } catch (e) {}
    return v;
  }
  const numberOf = v => { const n = Number(String(v).replace(/,/g, '')); return isNaN(n) ? 0 : n; };
  // Puts the numbers and the open places back into a translation.
  function fill(t, vals, words) {
    return t.replace(/\{(\d+|[a-z])(?:\|([^{}]*))?\}/g, (all, k, forms) => {
      if (k >= 'a') return words && words[k] != null ? words[k] : all;
      const v = vals[Number(k)]; if (v == null) return all;
      if (forms == null) return value(v);
      const f = forms.split('|'), cat = rules.select(numberOf(v)), i = cat === 'one' ? 0 : cat === 'few' && f.length > 2 ? 1 : f.length - 1;
      return f[Math.min(i, f.length - 1)];
    });
  }
  const rx = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // An entry with open places, as a pattern: its numbers match a number, each open place whatever stands there.
  function pattern(key, t) {
    const order = [];
    let weight = 0;
    const src = key.split(/(\{(?:\d+|[a-z])\})/).map(p => {
      const m = /^\{(\d+|[a-z])\}$/.exec(p);
      if (!m) { weight += p.length; return rx(p); }
      order.push(m[1]);
      return m[1] >= 'a' ? '(.+?)' : `(${VALUE})`;
    }).join('');
    return { re: new RegExp('^' + src + '$'), order, t, weight };
  }
  // Takes a language into use: `keys` are the English texts and `vals` their translations, in the same order.
  function use(id, keys, vals) {
    lang = BY[id] ? id : 'en';
    table = new Map(); open = []; memo = new Map(); missing = new Set(); loose = new Set();
    try { fmtNum = new Intl.NumberFormat(tagOf(), { maximumFractionDigits: 2 }); rules = new Intl.PluralRules(tagOf()); } catch (e) { fmtNum = { format: String }; rules = { select: n => (n === 1 ? 'one' : 'other') }; }
    if (lang === 'en' || !keys || !vals) return;
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i], v = vals[i];
      if (typeof v !== 'string' || !v) continue;
      table.set(k, v);
      if (/\{[a-z]\}/.test(k)) open.push(pattern(k, v));
    }
    open.sort((a, b) => b.weight - a.weight);                                           // the entry with the most fixed text is tried first
  }
  const even = s => { const st = []; for (const m of s.matchAll(/<(\/?)(\d+)(\/?)>/g)) { if (m[3]) continue; if (!m[1]) st.push(m[2]); else if (st.pop() !== m[2]) return false; } return !st.length; };
  function find(text, depth) {
    if (memo.has(text)) return memo.get(text);
    let out = null;
    const p = plain(text);
    if (table.has(text)) out = fill(table.get(text), [], null);
    else if (p.vals.length && table.has(p.key)) out = fill(table.get(p.key), p.vals, null);
    else if (!lettered(p.key)) { const same = fill(p.key, p.vals, null); out = same === text ? null : same; }   // only numbers: they are written the language's way
    if (out == null && depth < 4 && lettered(text)) {
      for (const o of open) {
        const m = o.re.exec(text); if (!m) continue;
        const vals = [], words = {};
        if (m.slice(1).some(g => /[.!?…]\s| · /.test(g))) continue;                     // an open place never holds two sentences
        o.order.forEach((k, i) => { const got = m[i + 1]; if (k >= 'n') words[k] = got; else if (k >= 'a') { const w = find(got, depth + 1); if (w == null && lettered(got)) loose.add(got); words[k] = w == null ? got : w; } else vals[Number(k)] = got; });
        out = fill(o.t, vals, words); break;
      }
      // Facts joined by a middle dot, then sentences: each is looked up by itself. A list of facts may come out
      // half translated (a unit the player typed stays as typed); a paragraph is all or nothing.
      if (out == null && text.includes(' · ')) {
        const parts = text.split(' · ');
        if (parts.every(even)) { let any = false; const got = parts.map(x => { const w = find(x, depth + 1); if (w != null) any = true; else if (lettered(x)) missing.add(x); return w == null ? x : w; }); if (any) out = got.join(' · '); else if (parts.some(lettered)) out = undefined; }
      }
      if (out == null && out !== undefined) {
        const parts = text.split(/(?<=[.!?…])\s+(?=[A-Z0-9<“"‘'])/);
        if (parts.length > 1 && parts.every(even)) { const got = parts.map(x => find(x, depth + 1)); if (got.every((w, i) => w != null || !lettered(parts[i]))) out = got.map((w, i) => (w == null ? parts[i] : w)).join(' '); else { parts.forEach((x, i) => { if (got[i] == null && lettered(x)) missing.add(x); }); out = undefined; } }
      }
      // Last, two things joined by a comma ("William James, Rare"): only when both are in the table.
      if (out == null && out !== undefined && text.includes(', ')) {
        const parts = text.split(', ');
        if (parts.length < 4 && parts.every(even)) { const got = parts.map(x => find(x, depth + 1)); if (got.every(w => w != null)) out = got.join(BY[lang].comma || ', '); }
      }
    }
    if (out === undefined) { memo.set(text, null); return null; }                       // its parts are already noted as missing
    if (memo.size > 6000) memo.clear();
    memo.set(text, out);
    return out;
  }
  // The translation of a finished English text, or null when the table has none. `quiet` leaves a miss unnoted.
  function t(text, quiet) {
    if (lang === 'en') return null;
    const had = memo.has(text), out = find(text, 0);
    if (out == null && !quiet && !had && lettered(plain(text).key) && !missing.has(text) && !/ · /.test(text)) { const parts = text.split(/(?<=[.!?…])\s+(?=[A-Z0-9<“"‘'])/); if (!(parts.length > 1 && parts.some(x => missing.has(x)))) missing.add(text); }
    return out;
  }
  return { LANGS, BY, pick, plain, use, t, value: v => (lang === 'en' ? v : value(v)), lettered, get lang() { return lang; }, get tag() { return tagOf(); }, get say() { return BY[lang].say; }, get missing() { return missing; }, get loose() { return loose; } };
})();
if (typeof module !== 'undefined') module.exports = L66;
