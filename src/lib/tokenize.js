const STOP = new Set(
  (
    'a about above after again all also am an and any are as at be because been before being below between both but by can could did do does doing down during each few for from further had has have having he her here hers him his how i if in into is it its just me more most my no nor not of off on once only or other our out over own same she should so some such than that the their them then there these they this those through to too under until up very was we were what when where which while who whom why will with would you your yours now ever well'
  ).split(/\s+/)
);

/** Punctuation that ends a run of words, so phrases never span it. */
const BREAK = /[.!?;:,()[\]{}"“”…\n\r\t]+|\s[-–—]+\s/;
const WORD = /[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu;

/**
 * Light English stemmer used only as a grouping key, never shown:
 * exercise/exercises → "exercis", learn/learned/learning → "learn", story/stories → "story".
 */
export function stem(w) {
  let s = w.replace(/['’]s$/, '');
  if (s.length > 4 && s.endsWith('ies')) s = s.slice(0, -3) + 'y';
  else if (s.length > 4 && /(ss|sh|ch|x|z)es$/.test(s)) s = s.slice(0, -2);
  else if (s.length > 3 && s.endsWith('s') && !/(ss|us|is)$/.test(s)) s = s.slice(0, -1);

  const m = !/eed$/.test(s) && s.match(/^(.{3,}?)(ing|ed)$/);
  if (m) {
    s = m[1];
    if (/([^aeioulsz])\1$/.test(s)) s = s.slice(0, -1); // running → run, but spelling → spell
    else if (s.endsWith('i')) s = s.slice(0, -1) + 'y'; // studied → study
  }
  if (s.length > 3 && s.endsWith('e')) s = s.slice(0, -1); // use/used/using → us
  return s;
}

/** Most frequent surface form; ties go to the shorter, then alphabetical. */
function label(forms) {
  let best = null;
  for (const [f, n] of forms) {
    if (!best || n > best[1] || (n === best[1] && (f.length < best[0].length || (f.length === best[0].length && f < best[0])))) best = [f, n];
  }
  return best[0];
}

function bump(map, key, form) {
  let g = map.get(key);
  if (!g) map.set(key, (g = { count: 0, forms: new Map(), parts: null }));
  g.count++;
  g.forms.set(form, (g.forms.get(form) || 0) + 1);
  return g;
}

/**
 * Count words (and optionally repeated two-word phrases) in text.
 * Returns { words: [{ text, count, forms?, phrase? }] sorted desc, total, unique }.
 * - merge: group forms of a word (example/examples) under one entry.
 * - phrases: show two-word phrases that appear at least twice; their uses are
 *   taken out of the single-word counts so the cloud doesn't repeat itself.
 */
export function tokenize(text, { minLen = 3, skipStop = true, exclude = '', merge = true, phrases = true } = {}) {
  const keyOf = merge ? stem : (t) => t;
  const exWords = exclude
    .toLowerCase()
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
  const ex = new Set(exWords);
  const exKeys = new Set(exWords.map(keyOf));

  const groups = new Map();
  const pairs = new Map();
  let total = 0;

  for (const chunk of text.toLowerCase().split(BREAK)) {
    let prev = null; // previous kept word in this run, for phrases
    for (let t of chunk.match(WORD) || []) {
      t = t.replace(/[-'’]+$/, '');
      if (!t) continue;
      total++;
      const key = keyOf(t);
      const skip = t.length < minLen || ex.has(t) || exKeys.has(key) || (skipStop && STOP.has(t)) || /^\d+$/.test(t);
      if (skip) {
        prev = null;
        continue;
      }
      bump(groups, key, t);
      const cur = STOP.has(t) ? null : { t, key };
      if (phrases && prev && cur) bump(pairs, `${prev.key} ${key}`, `${prev.t} ${t}`).parts = [prev.key, key];
      prev = cur;
    }
  }

  // Accept repeated phrases, most frequent first, while both words still have the uses to give.
  const out = [];
  const accepted = [...pairs.values()].filter((p) => p.count >= 2).sort((a, b) => b.count - a.count);
  for (const p of accepted) {
    const [a, b] = p.parts.map((k) => groups.get(k));
    if (a.count < p.count || b.count < p.count || a === b) continue;
    a.count -= p.count;
    b.count -= p.count;
    out.push({ text: label(p.forms), count: p.count, phrase: true });
  }

  for (const g of groups.values()) {
    if (g.count <= 0) continue;
    const text = label(g.forms);
    const others = [...g.forms.keys()].filter((f) => f !== text).sort();
    out.push(others.length ? { text, count: g.count, forms: others } : { text, count: g.count });
  }

  out.sort((a, b) => b.count - a.count || (a.text < b.text ? -1 : 1));
  return { words: out, total, unique: out.length };
}
