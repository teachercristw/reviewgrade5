const test = require('node:test'), assert = require('node:assert');
const { LESSONS, WORDS, SENTENCES, ALIKE } = require('../js/words.js');
const L = require('../js/logic.js');

test('word list is clean', () => {
  const texts = WORDS.map(w => w.text);
  for (const s of [1, 2]) for (const key of ['text', 'pic', 'clue']) {
    const all = WORDS.filter(w => w.semester === s).map(w => w[key]).filter(Boolean);
    assert.deepEqual(all.filter((x, i) => all.indexOf(x) !== i), [], key + ' used twice in semester ' + s);
    assert.equal(LESSONS.filter(l => l.semester === s).length, 8);
  }
  for (const w of WORDS) {
    assert.ok(w.clue, w.text + ' needs a clue');
    assert.ok(!new RegExp('\\b' + w.text + '\\b', 'i').test(w.clue), w.text + ': clue gives the answer');
  }
  for (const t of ALIKE.flat()) assert.ok(texts.includes(t), 'ALIKE has an unknown word: ' + t);
});

test('every question can be answered and has one right choice', () => {
  for (let n = 0; n < 20; n++) for (const w of WORDS) for (const k of Object.keys(L.CAN)) {
    if (!L.CAN[k](w)) continue;
    const q = L.question(k, w);
    if (['pick', 'name', 'clue'].includes(k)) {
      assert.equal(new Set(q.o).size, 4, k + ' ' + w.text);
      assert.ok(q.o.includes(w.id));
      for (const id of q.o) assert.ok(id === w.id || !w.alike.has(WORDS[id].text));
      for (const id of q.o) assert.equal(WORDS[id].semester, w.semester, 'choices come from the same semester');
    } else {
      const tiles = [...q.o];
      for (const c of L.answerOf(q)) { const i = tiles.indexOf(c); assert.ok(i >= 0, k + ' ' + w.text); tiles.splice(i, 1); }
    }
  }
  for (const s of SENTENCES) assert.deepEqual([...L.question('order', s).o].sort(), s.text.split(' ').sort());
});

test('a game never repeats a word or sentence for any student, whatever group they are in', () => {
  for (const rounds of [2, 3, 4, 5]) for (let n = 0; n < 40; n++) {
    const seen = L.dealRounds(rounds).map(d => {
      const ids = new Set();
      for (let g = 0; g < 5; g++) {
        const set = L.questionSet(d.words.map(i => WORDS[i]), d.sentences.map(i => SENTENCES[i]));
        assert.deepEqual(set.map(q => L.LEVEL_OF[q.k]), L.ROUND);
        const mine = set.map(q => q.k === 'order' ? 's' + q.s : 'w' + q.w);
        assert.equal(new Set(mine).size, 8);
        mine.forEach(x => ids.add(x));
      }
      return ids;
    });
    seen.forEach((a, i) => seen.slice(i + 1).forEach(b => a.forEach(x => assert.ok(!b.has(x)))));
  }
});

test('each lesson alone can fill a solo run', () => {
  const levels = ['easy', 'easy', 'easy', 'medium', 'medium', 'medium', 'medium', 'hard', 'hard'];
  for (const l of LESSONS) for (let n = 0; n < 50; n++) {
    const set = L.questionSet(l.words, l.sentences, levels);
    assert.equal(set.length, 9, l.name);
    const w = set.filter(q => q.k !== 'order').map(q => q.w);
    assert.equal(new Set(w).size, w.length);
  }
});

test('the teacher chooses the number of groups; sizes differ by one at most', () => {
  for (let n = 2; n <= 32; n++) for (let count = 2; count <= 8; count++) {
    const ids = Array.from({ length: n }, (_, i) => 'p' + i), g = L.makeGroups(ids, [], count), sizes = g.map(x => x.length);
    assert.deepEqual(g.flat().sort(), [...ids].sort());
    assert.equal(g.length, Math.min(count, Math.floor(n / 2)), n + ' students, ' + count + ' groups');
    assert.ok(Math.max(...sizes) - Math.min(...sizes) <= 1 && Math.min(...sizes) >= 2);
  }
  assert.equal(L.makeGroups(Array.from({ length: 24 }, (_, i) => i)).length, 6);
  assert.equal(L.makeGroups(['a']).length, 1);
});

test('a group stays together for its rounds, new students join the smallest group', () => {
  assert.deepEqual([1, 2, 3, 4, 7].map(r => L.stint(r, 3)), [{ n: 1, first: 1, last: false }, { n: 2, first: 1, last: false }, { n: 3, first: 1, last: true }, { n: 1, first: 4, last: false }, { n: 1, first: 7, last: false }]);
  assert.deepEqual(L.stint(2, 1), { n: 1, first: 2, last: true });
  assert.deepEqual(L.keepGroups([['a', 'b', 'c'], ['d', 'e']], ['a', 'b', 'c', 'd', 'e', 'new']), [['a', 'b', 'c'], ['d', 'e', 'new']]);
  assert.deepEqual(L.keepGroups([['a', 'b'], ['c']], ['a', 'b', 'x']), [['a', 'b', 'x']]);
  assert.deepEqual(L.keepGroups([['a']], ['z', 'y']), [['z', 'y']]);
});

test('the leader runs in front and reaches the goal when the last round is over', () => {
  assert.deepEqual(L.places([{ p: 200 }, { p: 100 }, { p: 0 }], 0.5), [0.5, 0.25, 0]);
  assert.deepEqual(L.places([{ p: 300 }, { p: 150 }], 1), [1, 0.5]);
  assert.deepEqual(L.places([{ p: 0 }, { p: 0 }], 0.3), [0, 0]);
});

test('new groups mix the class', () => {
  const ids = Array.from({ length: 25 }, (_, i) => 'p' + i), one = L.makeGroups(ids), two = L.makeGroups(ids, [one]);
  const same = two.flatMap(g => g.flatMap((a, i) => g.slice(i + 1).filter(b => one.some(o => o.includes(a) && o.includes(b)))));
  assert.ok(same.length <= 2, 'old pairs left: ' + same.length); // no mixing at all would leave 40
});

test('fast beats slow, clean beats guessing, late gets nothing', () => {
  assert.equal(L.pointsFor('pick', 0, 0), 100);
  assert.ok(L.pointsFor('pick', 2, 0) > L.pointsFor('pick', 6, 0));
  assert.ok(L.pointsFor('pick', 1, 2) < L.pointsFor('pick', 9, 0));
  assert.equal(L.pointsFor('pick', 12, 0), 0);
  assert.equal(L.pointsFor('pick', 0, 1), 80);
  assert.equal(L.pointsFor('pick', 12, 2), -40, 'wrong answers cost points even when time runs out');
  assert.ok(L.pointsFor('pick', 9.5, 3) <= 0, 'tapping every choice, with three waits, wins nothing');
  assert.deepEqual(L.rank([{ p: 5, t: 9 }, { p: 9, t: 9 }, { p: 5, t: 3 }, { p: 5, t: 9 }]).map(r => [r.p, r.t, r.rank]), [[9, 9, 1], [5, 3, 2], [5, 9, 3], [5, 9, 3]]);
});

test('every mix has 8 questions and stays under the highest score the online rules allow', () => {
  for (const m of Object.values(L.MIXES)) {
    assert.equal(m.levels.length, 8);
    const kind = { easy: 'pick', medium: 'gap', hard: 'spell' };
    assert.ok(m.levels.reduce((n, l) => n + L.pointsFor(kind[l], 0, 0, 1, m.scale), 0) <= 1150, m.name);
  }
  assert.ok(L.pointsFor('pick', 13, 0, 1.5) > 0);
});

test('any choice of lessons fills every offered round with 8 questions and no repeats', () => {
  for (const s of [1, 2]) for (let bits = 1; bits < 64; bits++) for (const m of Object.values(L.MIXES)) {
    const pick = LESSONS.filter(l => l.semester === s).filter((_, i) => bits >> i & 1), words = pick.flatMap(l => l.words), lines = pick.flatMap(l => l.sentences);
    const most = L.roundsPossible(words, lines, m.levels);
    const seen = L.dealRounds(most, words, lines, m.levels).map(d => {
      const set = L.questionSet(d.words.map(i => WORDS[i]), d.sentences.map(i => SENTENCES[i]), m.levels);
      assert.equal(set.length, 8, bits + ' ' + m.name);
      // The right levels also keep the score under the online limit.
      if (most > 1) assert.deepEqual(set.map(q => L.LEVEL_OF[q.k]), m.levels, bits + ' ' + m.name);
      return set.map(q => q.k === 'order' ? 's' + q.s : 'w' + q.w);
    }).flat();
    assert.equal(new Set(seen).size, seen.length);
  }
});
