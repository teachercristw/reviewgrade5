/* Questions, points and groups. No screen and no network here, so tests can run it. */
(function (root) {
const { WORDS, SENTENCES } = typeof module !== 'undefined' && module.exports ? require('./words.js') : root.TripWords;

const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const LEVELS = {
  easy: { limit: 12, points: 100 },
  medium: { limit: 25, points: 150 },
  hard: { limit: 45, points: 200 }
};
const LEVEL_OF = { pick: 'easy', name: 'easy', clue: 'medium', gap: 'medium', jumble: 'medium', spell: 'hard', order: 'hard' };
/* What a round looks like. `scale` keeps the best possible score of every mix at 1150 or less,
   because the online rules refuse anything higher. */
const MIXES = {
  easy: { name: 'Easier', levels: ['easy', 'easy', 'easy', 'easy', 'easy', 'medium', 'medium', 'medium'], scale: 1 },
  mixed: { name: 'Mixed', levels: ['easy', 'easy', 'easy', 'medium', 'medium', 'medium', 'hard', 'hard'], scale: 1 },
  hard: { name: 'Harder', levels: ['easy', 'easy', 'medium', 'medium', 'hard', 'hard', 'hard', 'hard'], scale: 0.85 }
};
const ROUND = MIXES.mixed.levels;

const oneWord = w => /^[a-z]+$/.test(w.text);
// Which kinds of question suit a word.
const CAN = {
  pick: w => !!w.pic, name: w => !!w.pic, clue: () => true,
  gap: w => oneWord(w) && w.text.length >= 4,
  jumble: w => oneWord(w) && w.text.length >= 4 && w.text.length <= 8,
  spell: w => oneWord(w) && w.text.length >= 4 && w.text.length <= 9
};
const wrongLetters = (text, n) => mix([...'aeioubcdfghklmnprstwy'].filter(c => !text.includes(c))).slice(0, n);
const shuffled = parts => { let m, tries = 0; do m = mix(parts); while (m.join() === parts.join() && ++tries < 20); return m; };

/* A question is small and complete, because all iPads in a group must show exactly the same one.
   { k: kind, w: word id | s: sentence id, o: choices or tiles, g: gap positions } */
function question(kind, item) {
  if (kind === 'order') return { k: kind, s: item.id, o: shuffled(item.text.split(' ')) };
  const text = item.text;
  if (kind === 'pick' || kind === 'name' || kind === 'clue') {
    const fits = WORDS.filter(w => w !== item && w.semester === item.semester && !item.alike.has(w.text) && (kind !== 'pick' || w.pic));
    // Choices from the same lesson are harder to guess.
    const near = mix(fits.filter(w => w.lesson === item.lesson)), far = mix(fits.filter(w => w.lesson !== item.lesson));
    return { k: kind, w: item.id, o: mix([item, ...[...near, ...far].slice(0, 3)]).map(w => w.id) };
  }
  if (kind === 'gap') {
    const g = mix([...text].map((_, i) => i).slice(1)).slice(0, text.length > 6 ? 3 : 2).sort((a, b) => a - b);
    return { k: kind, w: item.id, g, o: mix([...g.map(i => text[i]), ...wrongLetters(text, 3)]) };
  }
  if (kind === 'jumble') return { k: kind, w: item.id, o: shuffled([...text]) };
  return { k: 'spell', w: item.id, o: mix([...text, ...wrongLetters(text, 3)]) };
}
/* What the student must put in the empty places, in order. */
function answerOf(q) {
  if (q.k === 'order') return SENTENCES[q.s].text.split(' ');
  const text = WORDS[q.w].text;
  return q.k === 'gap' ? q.g.map(i => text[i]) : [...text];
}

/* Builds questions for the given levels. No word comes twice. Words in `avoid` are used last. */
function questionSet(words, sentences, levels = ROUND, avoid = []) {
  const late = new Set(avoid), order = mix(words).sort((a, b) => late.has(a.id) - late.has(b.id));
  const used = new Set(), out = [], lines = mix(sentences);
  let last = '';
  // Hard words are the fewest, so choose them first and put everything back in order after.
  const slots = levels.map((level, i) => ({ level, i })).sort((a, b) => (b.level === 'hard') - (a.level === 'hard') || a.i - b.i);
  let hard = 0;
  for (const { level, i } of slots) {
    let made;
    if (level === 'hard' && hard++ % 2 && lines.length) made = question('order', lines.pop());
    else {
      const kinds = mix(Object.keys(CAN).filter(k => LEVEL_OF[k] === level)).sort((a, b) => (a === last) - (b === last));
      for (const kind of kinds) {
        const fits = w => !used.has(w.id) && CAN[kind](w);
        // Keep the pictures for the easy questions, except when the order of the words matters.
        const w = level === 'hard' && !avoid.length && order.find(w => fits(w) && !w.pic) || order.find(fits);
        if (w) { used.add(w.id); made = question(kind, w); break; }
      }
      if (!made) { const w = order.find(w => !used.has(w.id)); if (w) { used.add(w.id); made = question('clue', w); } }
    }
    if (made) { out[i] = made; last = made.k; }
  }
  return out.filter(Boolean);
}

/* What one round needs. Every second hard question is a sentence, the others are words to spell. Easy ones need a picture. */
const needs = levels => { const n = l => levels.filter(x => x === l).length, lines = Math.floor(n('hard') / 2); return { lines, spell: n('hard') - lines, pics: n('easy'), words: levels.length - lines }; };
/* How many rounds these lessons can fill without using any word or sentence twice. At least one: then easier kinds may be missing. */
function roundsPossible(words, sentences, levels = ROUND) {
  const need = needs(levels), fill = (have, n) => n ? Math.floor(have / n) : Infinity, count = f => words.filter(f).length;
  return Math.max(1, Math.min(fill(words.length, need.words), fill(count(CAN.spell), need.spell), fill(count(w => w.pic), need.pics),
    fill(count(w => w.pic || CAN.spell(w)), need.spell + need.pics), fill(sentences.length, need.lines)));
}

/* Splits the words between the rounds, so nobody can meet a word again after changing groups.
   Every round first gets the words it needs to spell and the pictures, then a share of the rest. */
function dealRounds(rounds, from = WORDS, lines = SENTENCES, levels = ROUND) {
  const need = needs(levels), words = Array.from({ length: rounds }, () => []), sentences = words.map(() => []);
  const deal = (list, parts) => list.forEach((x, n) => parts[n % rounds].push(x.id));
  let left = mix(from);
  const take = (list, n) => { const out = new Set(list.slice(0, n * rounds)); deal([...out], words); left = left.filter(w => !out.has(w)); };
  take(left.filter(CAN.spell).sort((a, b) => !!a.pic - !!b.pic), need.spell);
  take(left.filter(w => w.pic), need.pics);
  deal(left, words); deal(mix(lines), sentences);
  return words.map((w, r) => ({ words: w, sentences: sentences[r] }));
}

/* Splits the class into `groups` teams of nearly equal size, with as few old groupmates as possible.
   Fewer teams when there are not two students for each.
   `before` is a list of earlier groupings: [[ids], [ids], ...]. */
function makeGroups(ids, before = [], groups = 6) {
  const count = Math.max(1, Math.min(groups, Math.floor(ids.length / 2))), met = new Map(), key = (a, b) => a < b ? a + ' ' + b : b + ' ' + a;
  const pairs = (g, f) => g.forEach((a, i) => g.slice(i + 1).forEach(b => f(key(a, b))));
  before.forEach(groups => groups.forEach(g => pairs(g, k => met.set(k, (met.get(k) || 0) + 1))));
  let best, bestCost = Infinity;
  for (let t = 0; t < 400 && bestCost > 0; t++) {
    const groups = Array.from({ length: count }, () => []);
    mix(ids).forEach((id, i) => groups[i % count].push(id));
    let cost = 0;
    groups.forEach(g => pairs(g, k => { cost += (met.get(k) || 0) ** 2; }));
    if (cost < bestCost) { best = groups; bestCost = cost; }
  }
  return best;
}

/* The same teams for the next round: students who left are out, new students go to the smallest teams. */
function keepGroups(groups, ids) {
  const here = new Set(ids), next = groups.map(g => g.filter(id => here.has(id))).filter(g => g.length), known = new Set(next.flat());
  if (!next.length) next.push([]);
  ids.filter(id => !known.has(id)).forEach(id => next.reduce((a, b) => b.length < a.length ? b : a).push(id));
  return next;
}
/* Teams stay together for `per` rounds. n: which of those rounds this is. first: the round this team started in. */
const stint = (round, per) => { const n = (round - 1) % per + 1; return { n, first: round - n + 1, last: n === per }; };

/* What one wrong tap takes away. */
const costOf = (kind, scale = 1) => Math.round(LEVELS[LEVEL_OF[kind]].points * scale * 0.2);
/* Half the points for being right, half for speed. Every wrong tap takes points away, so guessing can end below zero.
   Too late: only the wrong taps count. `time` stretches the clock (1.5 = half as long again), `scale` comes from the mix. */
function pointsFor(kind, seconds, wrong, time = 1, scale = 1) {
  const level = LEVELS[LEVEL_OF[kind]], limit = level.limit * time;
  const won = seconds >= limit ? 0 : Math.round(level.points * scale * (0.5 + 0.5 * (1 - Math.max(0, seconds) / limit)));
  return won - costOf(kind, scale) * wrong;
}
/* Where each runner is on the track, 0 = start, 1 = goal. The leader is as far as the race is (`done`), the others follow by points. */
const places = (rows, done) => { const top = Math.max(0, ...rows.map(r => r.p)); return rows.map(r => top ? done * r.p / top : 0); };
const MOST = 1150; // the online rules refuse a higher score for one round
/* rows: [{ p: points, t: time }]. Most points first, then the faster one. Equal rows share a rank. */
function rank(rows) {
  const s = [...rows].sort((a, b) => b.p - a.p || a.t - b.t);
  s.forEach((r, i) => { r.rank = i && s[i - 1].p === r.p && s[i - 1].t === r.t ? s[i - 1].rank : i + 1; });
  return s;
}

const api = { mix, LEVELS, LEVEL_OF, MOST, MIXES, ROUND, roundsPossible, CAN, question, answerOf, questionSet, dealRounds, makeGroups, keepGroups, stint, costOf, pointsFor, places, rank };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TripLogic = api;
})(typeof window !== 'undefined' ? window : globalThis);
