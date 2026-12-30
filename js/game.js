/* All screens: solo lessons, speed round, class race (student and teacher). */
(function () {
const { LESSONS, WORDS, SENTENCES } = TripWords;
const { mix, LEVELS, LEVEL_OF, MOST, MIXES, ROUND, roundsPossible, question, answerOf, questionSet, dealRounds, makeGroups, keepGroups, stint, costOf, pointsFor, places, rank } = TripLogic;
const net = new TripNet(window.WORD_TRIP_FIREBASE);
const bird = f => '<img class="bird" src="assets/' + f + '.webp" alt="">', BIRD = bird('bird'), READER = bird('bird-book'), WINNER = bird('bird-win');
const LOGO = '<img class="logo" src="assets/logo.webp" alt="Teacher Cris">';
const GEAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/></svg>';
const TINT = ['#fbdcc0', '#cfe6f7', '#d3ecd0', '#fbe9b0', '#c9e8f0', '#e6dbf2'];
const GROUPS = ['🦁 Lions', '🐯 Tigers', '🐵 Monkeys', '🦒 Giraffes', '🐼 Pandas', '🐰 Rabbits', '🐸 Frogs', '🦊 Foxes'];
const groupName = i => GROUPS[i] || 'Group ' + (i + 1);
const app = document.getElementById('app'), $ = s => app.querySelector(s), $$ = s => [...app.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

const keep = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
const old = keep.get('wordtrip5');
const save = { coins: 0, stars: [], best: 0, recent: [], sound: false, ...(old && Array.isArray(old.stars) ? old : {}) };
save.stars = LESSONS.map((_, i) => save.stars[i] || 0);
const store = () => keep.set('wordtrip5', save);
/* The semester in use. The teacher sets it online for all devices. A device can choose the other one for practice,
   until the teacher changes it again. */
const semester = () => (keep.get('wt5_sem') || {}).use === 2 ? 2 : 1;
const useSemester = use => keep.set('wt5_sem', { ...keep.get('wt5_sem'), use });
const hearSemester = online => { if ((online === 1 || online === 2) && (keep.get('wt5_sem') || {}).online !== online) keep.set('wt5_sem', { use: online, online }); };
const lessonsOf = s => LESSONS.map((_, i) => i).filter(i => LESSONS[i].semester === s);

// A screen change bumps run, so a late timer from the old screen does nothing.
let run = 0, ticks = [];
const later = (f, ms) => { const r = run; setTimeout(() => r === run && f(), ms); };
const every = (f, ms) => ticks.push(setInterval(f, ms));
const clearTicks = () => { ticks.forEach(clearInterval); ticks = []; };
const screen = (h, full) => { run++; clearTicks(); document.querySelectorAll('dialog').forEach(d => d.remove()); app.className = full ? 'full' : ''; app.innerHTML = h; scrollTo(0, 0); };
const calm = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- Windows, sounds, confetti ---------- */
function open(html) {
  const d = document.createElement('dialog');
  d.innerHTML = html; document.body.append(d);
  d.onclose = () => d.remove();
  d.onclick = e => { if (e.target === d) d.close(); };
  d.showModal();
  return d;
}
function sure(text, yes, f) {
  const d = open('<h2>' + text + '</h2><div class="row"><button class="plain" data-no>Go back</button><button class="big" data-yes>' + yes + '</button></div>');
  d.querySelector('[data-no]').onclick = () => d.close();
  d.querySelector('[data-yes]').onclick = () => { d.close(); f(); };
}
let audio;
function sound(kind) {
  if (!save.sound) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume();
    ({ right: [660, 880], wrong: [220], late: [300, 220], tick: [520], win: [523, 659, 784, 1047] })[kind].forEach((f, i) => {
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * .1;
      o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.16, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + .22);
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .24);
    });
  } catch {}
}
function confetti() {
  sound('win');
  if (calm.matches || !document.body.animate) return;
  for (let i = 0; i < 50; i++) {
    const b = document.createElement('i'); b.className = 'bit';
    b.style.left = Math.random() * 100 + 'vw'; b.style.background = ['#1d3a78', '#f5bd3b', '#c4540f', '#fff'][i % 4];
    document.body.append(b);
    b.animate([{ transform: 'none' }, { transform: 'translate(' + (Math.random() * 160 - 80) + 'px,110vh) rotate(' + (Math.random() * 1400 - 700) + 'deg)' }], { duration: 2000 + Math.random() * 1800, delay: Math.random() * 500, easing: 'cubic-bezier(.3,.2,.7,1)' }).onfinish = () => b.remove();
  }
}
function deviceSettings() {
  const d = open('<h2>Settings</h2><div class="line"><span>Semester</span><div class="opts"><button data-sem="1">1</button><button data-sem="2">2</button></div></div><div class="line"><span>Sound effects</span><div class="opts"><button data-s="0">Off</button><button data-s="1">On</button></div></div><div class="line"><span>Stars and coins on this device</span><button class="plain" data-reset>Start over</button></div><div class="row"><button class="big" data-ok>Done</button></div><div class="credit">' + LOGO + 'Word Trip Grade 5 by Teacher Cris</div>');
  const before = semester();
  const show = () => {
    d.querySelectorAll('[data-s]').forEach(b => b.setAttribute('aria-pressed', !!+b.dataset.s === save.sound));
    d.querySelectorAll('[data-sem]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.sem === semester()));
  };
  d.querySelectorAll('[data-sem]').forEach(b => b.onclick = () => { useSemester(+b.dataset.sem); show(); });
  d.addEventListener('close', () => { if (semester() !== before) home(); });
  show();
  d.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { save.sound = !!+b.dataset.s; store(); show(); sound('right'); });
  d.querySelector('[data-ok]').onclick = () => d.close();
  d.querySelector('[data-reset]').onclick = () => { d.close(); sure('Delete all stars and coins on this device?', 'Delete', () => { Object.assign(save, { coins: 0, stars: LESSONS.map(() => 0), best: 0, recent: [] }); store(); home(); }); };
}
const starsOf = n => '<span class="stars" aria-label="' + n + ' stars"><b>' + '★'.repeat(n) + '</b>' + '★'.repeat(3 - n) + '</span>';

/* ---------- One question, used by every mode ---------- */
const TITLE = { pick: 'Find the picture', name: 'Find the word', clue: 'Read the clue. Find the word.', gap: 'Put in the missing letters', jumble: 'Put the letters in order', spell: 'Spell the word. Some letters are extra!', order: 'Make the sentence' };
const LOCK = 3; // seconds a student must wait after a wrong answer
/* Draws q in box. done({ wrong, seconds, late }) is called once.
   limit: seconds, 0 = no clock. cost: text for what a wrong answer takes away. missed(wrong): called after each one.
   before: wrong answers already given (the iPad was reloaded). */
function ask(box, q, { limit = 0, cost, missed = () => {}, before = 0, pause = 800 }, done) {
  const start = performance.now(), say = $('#say'), bar = $('#clock'), told = t => { if (say) say.textContent = t; };
  let wrong = before, over = false, locked = false, tick, wait, reveal;
  told('');
  const seconds = () => (performance.now() - start) / 1000;
  const free = () => { clearInterval(wait); locked = false; box.classList.remove('locked'); };
  // Wrong: points go down and nothing can be tapped for a while.
  const miss = after => {
    let left = LOCK;
    wrong++; locked = true; box.classList.add('locked'); sound('wrong');
    const show = () => told('Wrong! ' + cost + '. Wait ' + left);
    show(); missed(wrong);
    wait = setInterval(() => { if (--left) show(); else { free(); told(after); } }, 1000); ticks.push(wait);
  };
  const end = late => {
    if (over) return;
    over = true; clearInterval(tick); free();
    const result = { wrong, late, seconds: late ? limit : seconds() };
    if (late) { reveal(); told('Time is up! Look at the answer.'); sound('late'); }
    else sound('right'), told(mix(['Great!', 'Well done!', 'Yes!', 'Super!'])[0]);
    done(result, late ? 2200 : pause);
  };
  const w = WORDS[q.w];
  if (q.k === 'pick' || q.k === 'name' || q.k === 'clue') {
    const cls = q.k === 'pick' ? 'pic' : 'word';
    box.innerHTML = '<p>' + TITLE[q.k] + '</p>' + (q.k === 'pick' ? '<h2 style="font-size:clamp(34px,5.6vw,50px)">' + w.text + '</h2>' : q.k === 'name' ? '<div class="show">' + w.pic + '</div>' : '<p class="clue">' + w.clue + '</p>') +
      '<div class="' + (cls === 'pic' ? 'pics' : 'words') + '">' + q.o.map(id => '<button class="' + cls + '" data-id="' + id + '"' + (cls === 'pic' ? ' aria-label="picture"' : '') + '>' + (cls === 'pic' ? WORDS[id].pic : WORDS[id].text) + '</button>').join('') + '</div>';
    const all = [...box.querySelectorAll('button')], right = all.find(b => +b.dataset.id === q.w);
    reveal = () => right.classList.add('good');
    all.forEach(b => b.onclick = () => {
      if (over || locked || b.classList.contains('bad')) return;
      if (b === right) { reveal(); end(false); } else { b.classList.add('bad'); miss('Try again!'); }
    });
  } else {
    const need = answerOf(q), text = q.k === 'order' ? '' : w.text, sentence = q.k === 'order';
    const places = q.k === 'gap' ? [...text].map((c, i) => q.g.includes(i) ? null : c) : need.map(() => null);
    box.innerHTML = '<p>' + TITLE[q.k] + '</p>' + (sentence ? '' : (w.pic ? '<div class="show">' + w.pic + '</div>' : '') + '<p class="clue">' + w.clue + '</p>') +
      '<div class="slots' + (sentence ? ' line' : '') + '">' + places.map(c => c === null ? '<span class="slot fill"></span>' : '<span class="slot given">' + c + '</span>').join('') + '</div>' +
      '<div class="tiles">' + q.o.map(t => '<button class="tile">' + esc(t) + '</button>').join('') + '</div>';
    const slots = [...box.querySelectorAll('.fill')];
    let at = 0, here = 0;
    reveal = () => slots.forEach((s, i) => { if (i >= at) { s.textContent = need[i]; s.classList.add('told'); } });
    box.querySelectorAll('.tile').forEach(b => b.onclick = () => {
      if (over || locked) return;
      if (b.textContent === need[at]) { slots[at++].textContent = b.textContent; b.disabled = true; here = 0; told(''); if (at === need.length) end(false); }
      else { here++; b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 350); miss(here > 2 ? 'Next: ' + need[at] : 'Try again!'); }
    });
  }
  if (limit) {
    const draw = () => {
      const left = Math.max(0, 1 - seconds() / limit);
      if (bar) { bar.firstElementChild.style.width = left * 100 + '%'; bar.classList.toggle('low', left < .3); }
      if (!left) end(true);
    };
    draw(); tick = setInterval(draw, 100); ticks.push(tick);
  }
}

/* ---------- Solo ---------- */
// Settings for all devices. They are next to the rooms, so the same online rules protect them.
const CONFIG = 'config', SPEED = CONFIG + '/speed', SEMESTER = CONFIG + '/semester';
function home(note = '') {
  leave();
  screen('<div class="top">' + LOGO + '<div class="name"><b>Word Trip · Grade 5</b><span>by Teacher Cris · Semester ' + semester() + '</span></div><span class="coins">' + save.coins + ' coins</span><button class="icon" id="gear" aria-label="Settings">' + GEAR + '</button></div>' +
    (typeof note === 'string' && note ? '<p class="sum" style="margin-bottom:12px">' + esc(note) + '</p>' : '') + '<div class="panel hero">' + BIRD + '<div><div class="txt"><h1>Ready for a word trip?</h1><p>Race with your class, or practice alone.</p></div><div class="row"><button class="big" id="join">Join the class race</button><button class="big navy" id="speed"' + (keep.get('wt5_speed') ? '' : ' hidden') + '>60-second speed round</button></div></div></div><div class="map">' +
    lessonsOf(semester()).map((i, n) => '<button class="stop" data-i="' + i + '" style="--tint:' + TINT[n % TINT.length] + '"><i>' + LESSONS[i].pic + '</i>' + LESSONS[i].name + starsOf(save.stars[i]) + '</button>').join('') +
    '</div>');
  $('#gear').onclick = deviceSettings;
  $$('.stop').forEach(b => b.onclick = () => learn(+b.dataset.i));
  $('#speed').onclick = speed; $('#join').onclick = () => joinForm();
  // The teacher's way in: three quick taps on the logo.
  let taps = [];
  $('.logo').onclick = () => { taps = [...taps, Date.now()].slice(-3); if (taps.length === 3 && taps[2] - taps[0] < 1500) teacher(); };
  // The teacher switches the speed round and the semester for every device.
  const r = run, shown = semester();
  net.read(CONFIG).then(c => {
    const on = !!c && c.speed === true;
    keep.set('wt5_speed', on || null); hearSemester(c && c.semester);
    if (r !== run) return;
    if (semester() !== shown) home(note); else $('#speed').hidden = !on;
  }).catch(() => {});
}
function learn(i) {
  const l = LESSONS[i];
  screen('<div class="top"><button class="plain" id="back">Back</button>' + LOGO + '<h2>' + l.name + '</h2><button class="big" id="go">Play</button></div><div class="cards">' +
    l.words.map(w => '<div class="card">' + (w.pic ? '<i>' + w.pic + '</i>' : '') + '<b>' + w.text + '</b>' + w.clue + '</div>').join('') + '</div>');
  $('#back').onclick = home; $('#go').onclick = () => solo(i);
}
const SOLO = ['easy', 'easy', 'easy', 'medium', 'medium', 'medium', 'medium', 'hard', 'hard'];
function solo(i) {
  const l = LESSONS[i], qs = questionSet(l.words, l.sentences, SOLO, save.recent);
  save.recent = [...qs.filter(q => q.k !== 'order').map(q => q.w), ...save.recent].slice(0, 60); store();
  let n = 0, unclean = 0, coins = 0;
  const show = () => {
    if (n === qs.length) return finish(i, unclean, coins);
    screen('<div class="top"><button class="plain" id="back">Stop</button><div class="bar"><div style="width:' + n / qs.length * 100 + '%"></div></div><span class="coins">' + coins + '</span></div><div class="play"><div class="play" id="box"></div><p id="say" aria-live="polite"></p></div>');
    $('#back').onclick = home;
    const now = (wrong, won) => Math.max(0, coins + won - 3 * wrong);
    ask($('#box'), qs[n], { cost: '−3 coins', missed: wrong => { $('.coins').textContent = now(wrong, 0); } }, (r, wait) => {
      const clean = r.wrong <= (LEVEL_OF[qs[n].k] === 'easy' ? 0 : 1);
      coins = now(r.wrong, 10); if (!clean) unclean++; n++; later(show, wait);
    });
  };
  show();
}
function finish(i, unclean, coins) {
  const s = unclean <= 1 ? 3 : unclean <= 4 ? 2 : 1;
  save.coins += coins; save.stars[i] = Math.max(save.stars[i], s); store();
  screen('<div class="play">' + WINNER + '<div class="panel wide play" style="flex:none"><h1>Well done!</h1><div style="zoom:2.4">' + starsOf(s) + '</div><h2>+' + coins + ' coins</h2><button class="big" id="map">Next lesson</button><button class="plain" id="again">Play again with new questions</button></div></div>');
  confetti();
  $('#map').onclick = home; $('#again').onclick = () => solo(i);
}
function speed() {
  const term = semester();
  let score = 0, deck = [];
  const end = Date.now() + 60000;
  screen('<div class="top"><button class="plain" id="back">Stop</button><h2 id="time" style="text-align:center">60</h2><span class="coins" id="score">0</span></div><div class="play"><div class="play" id="box"></div><p id="say" aria-live="polite"></p></div>');
  $('#back').onclick = home;
  const next = () => {
    if (!deck.length) deck = mix(WORDS.filter(w => w.semester === term)); // every word once before any comes back
    const w = deck.pop(), kinds = w.pic ? ['pick', 'name', 'clue'] : ['clue'];
    ask($('#box'), question(mix(kinds)[0], w), { cost: '−1 point', missed: () => { score = Math.max(0, score - 1); $('#score').textContent = score; } }, r => { if (!r.wrong) score++; $('#score').textContent = score; later(next, 250); });
  };
  next();
  every(() => {
    const t = Math.max(0, Math.ceil((end - Date.now()) / 1000));
    $('#time').textContent = t;
    if (t) return;
    const best = score > save.best; save.best = Math.max(save.best, score); store();
    screen('<div class="play">' + BIRD + '<div class="panel wide play" style="flex:none"><h2>Your score</h2><div class="num">' + score + '</div><p>' + (best ? 'New best score!' : 'Best score: ' + save.best) + '</p><button class="big" id="again">Play again</button><button class="plain" id="map">All lessons</button></div></div>');
    if (best) confetti();
    $('#again').onclick = speed; $('#map').onclick = home;
  }, 200);
}

/* ---------- Class race: shared ---------- */
/* Room: { state: lobby|play|board|end, round, set: {per, groups, time, scale, mix, lessons}, players: {id: {name}},
           games: {r1: {g: [{ m: [ids], q: [questions] }]}}, scores: {r1: {id: {p, t, n}}} } */
let stop = null;
const leave = () => { if (stop) { stop(); stop = null; } document.getElementById('net').hidden = true; };
const follow = (code, f) => { leave(); stop = net.watch(code, f, ok => { document.getElementById('net').hidden = ok; }); };
const groupsOf = (room, r = room.round) => { const g = room.games && room.games['r' + r]; return g ? Object.values(g.g) : []; };
const scoreOf = (room, id, r = room.round) => (room.scores && room.scores['r' + r] && room.scores['r' + r][id]) || { p: 0, t: 0, n: 0 };
const setOf = room => ({ time: 1, scale: 1, per: 3, groups: 6, mix: 'mixed', lessons: LESSONS.map((_, i) => i), ...room.set });
const stintOf = room => stint(room.round, setOf(room).per);
/* Points a student won with this group in the earlier rounds. */
const earlier = (room, id) => { let p = 0, t = 0; for (let r = stintOf(room).first; r < room.round; r++) { const s = scoreOf(room, id, r); p += s.p; t += s.t; } return { p, t }; };
// Points of all rounds with this group; n is only this round. Students the teacher took out are not ranked any more.
const groupRows = (room, g, own) => rank(Object.values(g.m).filter(id => room.players && room.players[id]).map(id => {
  const was = earlier(room, id), now = own && own.id === id ? own : scoreOf(room, id);
  return { id, name: room.players[id].name, p: was.p + now.p, t: was.t + now.t, n: now.n };
}));
const totalRows = room => rank(Object.entries(room.players || {}).map(([id, x]) => {
  let p = 0, t = 0;
  for (let r = 1; r <= room.round; r++) { const s = scoreOf(room, id, r); p += s.p; t += s.t; }
  return { id, name: x.name, p, t };
}));
/* A child running to the right. The shirt has the colour of the lane. */
const KID = '<svg class="kid" viewBox="0 0 40 44" aria-hidden="true"><g class="limb leg b"><path d="M19 28 14 34 8 34" stroke="#132a5b"/></g><g class="limb a"><path d="M19 17 13 21 16 26" stroke="#e8b48c"/></g><path d="M20 16 18 28" stroke="currentColor" stroke-width="9"/><g class="limb leg a"><path d="M19 28 25 33 23 40" stroke="#1d3a78"/></g><g class="limb b"><path d="M21 17 26 22 31 19" stroke="#f3c6a1"/></g><circle cx="23" cy="8" r="6.5" fill="#f3c6a1" stroke="none"/><path d="M29 6A7 7 0 1 0 18 13Q19 7 29 6Z" fill="#3a2a20" stroke="none"/></svg>';
const SHIRT = ['#d9480f', '#1c7ed6', '#2b8a3e', '#c2255c', '#7048e8', '#b8860b', '#0c8599', '#5f3dc4'];
/* The live leaderboard: one lane for each student, the goal on the right. Lanes stay in place, so the runners can glide. */
function track(el, room, g, me, own) {
  const { n, last } = stintOf(room), { per } = setOf(room), live = room.state === 'play', rows = groupRows(room, g, own);
  const done = (n - 1 + (live ? Math.max(0, ...rows.map(r => r.n)) / ROUND.length : 1)) / per, xs = places(rows, done);
  const order = Object.values(g.m).filter(id => rows.some(r => r.id === id)), ids = order.join();
  if (el.dataset.ids !== ids) {
    el.dataset.ids = ids;
    el.innerHTML = '<ol class="lanes">' + order.map((id, i) => '<li' + (id === me ? ' class="me"' : '') + '><span class="pos"></span><span class="who">' + esc(room.players[id].name) + '</span><span class="lane"><span class="runner" style="color:' + SHIRT[i % SHIRT.length] + '">' + KID + '</span></span><span class="pts"></span></li>').join('') + '</ol>';
  }
  const items = el.firstChild.children;
  rows.forEach((r, i) => {
    const li = items[order.indexOf(r.id)], finished = r.n >= ROUND.length;
    li.querySelector('.pos').textContent = r.p && r.rank === 1 && last && !live ? '🏆' : r.p ? r.rank : '–';
    li.querySelector('.pts').textContent = r.p;
    li.classList.toggle('first', !!r.p && r.rank === 1);
    li.classList.toggle('run', live && !finished);
    li.style.setProperty('--x', xs[i].toFixed(3));
    li.title = live ? (finished ? 'Finished' : r.n + ' of ' + ROUND.length) : '';
  });
}
const MEDAL = ['', '🥇', '🥈', '🥉'];
const ranksHtml = rows => '<ol class="ranks" style="--rows:' + Math.ceil(rows.length / 2) + '">' + rows.map(r => '<li><span>' + (r.p && MEDAL[r.rank] || r.rank) + '</span><span>' + esc(r.name) + '</span><span>' + r.p + '</span></li>').join('') + '</ol>';
const podium = rows => {
  const top = rows.filter(r => r.p).slice(0, 3), spot = (r, i) => r ? '<div class="n' + (i + 1) + '"><i>' + MEDAL[r.rank] + '</i>' + esc(r.name) + '<br>' + r.p + '</div>' : '';
  return top.length ? '<div class="podium">' + spot(top[1], 1) + spot(top[0], 0) + spot(top[2], 2) + '</div>' : '<p>No points this time.</p>';
};
const offline = e => e.status === 401 || e.status === 403 ? 'The class race is not set up yet. Teacher: see README, "Class race".' : 'No internet. Please try again.';

/* ---------- Class race: student ---------- */
function joinForm(note = '', known = '') {
  leave();
  screen('<div class="top"><button class="plain" id="back">Back</button>' + LOGO + '<h2>Join the class race</h2></div><div class="play">' + BIRD + '<form id="f" class="panel"><label>Code on the big screen<input id="code" inputmode="numeric" autocomplete="off" maxlength="4" required value="' + esc(known) + '"></label><label>Your first name<input id="name" autocomplete="off" autocapitalize="words" spellcheck="false" maxlength="16" required></label><button class="big" id="go">Join</button></form><div id="same"></div><p class="err" id="err" role="alert">' + esc(note) + '</p></div>');
  $('#back').onclick = home; if (known) $('#name').focus();
  $('#f').onsubmit = async e => {
    e.preventDefault();
    const r = run, code = $('#code').value.trim(), name = $('#name').value.trim().replace(/\s+/g, ' '), fail = t => { if (r === run) { $('#err').textContent = t; $('#go').disabled = false; } };
    $('#same').innerHTML = '';
    if (!/^\d{4}$/.test(code)) return fail('The code has 4 numbers.');
    if (!name) return fail('Write your name.');
    $('#go').disabled = true; $('#err').textContent = '';
    try {
      const room = await net.read(code);
      if (r !== run) return;
      if (!room || !room.state) return fail('No race with this code. Look at the big screen.');
      if (room.state === 'end') return fail('This race is finished.');
      const twin = Object.entries(room.players || {}).find(([, p]) => p.name.toLowerCase() === name.toLowerCase());
      const enter = (id, n) => { keep.set('wt5_me', { code, id, name: n }); keep.set('wt5_run', null); race(code, id); };
      if (twin) {
        fail('');
        $('#same').innerHTML = '<p class="lead">' + esc(twin[1].name) + ' is already in the race. Is that you?</p><div class="row"><button class="plain" id="yes">Yes, go back in</button><button class="plain" id="no">No, change my name</button></div>';
        $('#yes').onclick = () => enter(twin[0], twin[1].name);
        $('#no').onclick = () => { $('#same').innerHTML = ''; $('#name').value = ''; $('#name').focus(); };
        return;
      }
      const id = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      await net.put(code + '/players/' + id, { name });
      if (r === run) enter(id, name);
    } catch (err) { fail(offline(err)); }
  };
}

function race(code, me) {
  let room, view = '', mine = null; // mine: this iPad's own progress in the round. w, cost: wrong answers in the open question. v: version, for sending
  const points = () => Math.max(0, mine.p - mine.w * mine.cost);
  let sending = false;
  const send = async () => {
    if (sending) return;
    sending = true;
    // Always sends the newest score. Tries again when Wi-Fi drops; stops when the round is closed.
    for (let sent; mine && sent !== mine.v;) {
      const { r, n, t, v } = mine, p = points();
      try { await net.put(code + '/scores/r' + r + '/' + me, { p, t, n }); sent = v; }
      catch (e) { if (e.status >= 400 && e.status < 500) break; await new Promise(f => setTimeout(f, 1500)); if (!stop) break; }
    }
    sending = false;
  };
  const myGroup = () => { const all = groupsOf(room), i = all.findIndex(g => Object.values(g.m).includes(me)); return i < 0 ? null : { ...all[i], i }; };
  // Show my own points at once, before the network answers.
  const own = () => mine && mine.r === room.round && mine.n >= scoreOf(room, me).n ? { id: me, p: points(), t: mine.t, n: mine.n } : null;
  const side = () => { const g = myGroup(), el = $('#ranks'); if (g && el) track(el, room, g, me, own()); };
  const total = () => earlier(room, me).p + points();
  const quit = '<button class="plain" id="quit">Leave</button>';
  const bindQuit = () => { $('#quit').onclick = () => { sure('Leave the race?', 'Leave', () => { keep.set('wt5_me', null); home(); }); }; };
  const wait = (big, small) => { screen('<div class="top">' + quit + LOGO + '<h2>' + big + '</h2></div><div class="play">' + READER + '<p class="lead sum">' + small + '</p><div class="names" id="names"></div></div>'); bindQuit(); };

  const board = (g, final) => {
    const { n, last } = stintOf(room), { per } = setOf(room);
    screen('<div class="top">' + quit + LOGO + '<h2>' + groupName(g.i) + '</h2></div><div class="play"><p class="lead sum" id="msg">' + (final ? 'Round ' + n + ' of ' + per + ' is over!' : 'You finished! Wait for your group.') + '</p><div class="panel wide" id="ranks"></div>' + (final ? '<p class="sum">' + (last ? 'Next: a new group!' : 'Next: round ' + (n + 1) + ' with the same group.') + '</p>' : '') + '</div>');
    bindQuit(); side();
    if (final && last && groupRows(room, g, own()).some(x => x.id === me && x.rank === 1 && x.p)) confetti();
  };
  const count = g => {
    const names = Object.values(g.m).map(id => room.players[id]).filter(Boolean).map(p => '<span>' + esc(p.name) + '</span>').join('');
    screen('<div class="play"><p class="lead">Round ' + stintOf(room).n + ' of ' + setOf(room).per + '. Your group:</p><h1>' + groupName(g.i) + '</h1><div class="names">' + names + '</div><div class="num" id="n">5</div><p class="sum">Fast answers get more points. A wrong answer costs points and ' + LOCK + ' seconds!</p></div>');
    let n = 5;
    every(() => { if (--n) { $('#n').outerHTML = '<div class="num" id="n">' + n + '</div>'; sound('tick'); } else play(g); }, 1000);
  };
  const play = g => {
    const qs = Object.values(g.q);
    if (mine.n >= qs.length) { view = 'done' + room.round; return board(g, false); }
    const q = qs[mine.n], { time, scale } = setOf(room), limit = LEVELS[LEVEL_OF[q.k]].limit * time;
    screen('<div class="top"><span class="coins">' + (mine.n + 1) + ' of ' + qs.length + '</span><div class="bar" id="clock"><div style="width:100%"></div></div><span class="coins" id="pts">' + total() + '</span></div><div class="race"><div><div class="play"><div class="play" id="box"></div><p id="say" aria-live="polite"></p></div></div><div class="side"><div class="panel"><h3>' + groupName(g.i) + '</h3><div id="ranks"></div></div></div></div>');
    side();
    const saved = () => { mine.v++; keep.set('wt5_run', { code, me, ...mine }); send(); $('#pts').textContent = total(); side(); };
    mine.cost = costOf(q.k, scale);
    ask($('#box'), q, { limit, before: mine.w, cost: '−' + mine.cost + ' points', missed: wrong => { mine.w = wrong; saved(); } }, (r, pause) => {
      const got = pointsFor(q.k, r.seconds, r.wrong, time, scale);
      mine.p = Math.min(MOST, Math.max(0, mine.p + got)); mine.w = 0; mine.t = Math.round((mine.t + r.seconds) * 10) / 10; mine.n++;
      saved();
      if (got > 0) $('#say').textContent += ' +' + got;
      later(() => play(g), pause);
    });
  };

  wait('Class race', 'Connecting...');
  follow(code, x => {
    room = x;
    if (!room || !room.state) { keep.set('wt5_me', null); return home('The race is over.'); }
    if (!room.players || !room.players[me]) { keep.set('wt5_me', null); return joinForm('You are not in this race now. You can join again.'); }
    if (room.state === 'lobby') {
      if (view !== 'lobby') { view = 'lobby'; wait('You are in!', 'Wait for your teacher to start.'); }
      $('#names').innerHTML = Object.values(room.players).map(p => '<span>' + esc(p.name) + '</span>').join('');
      return;
    }
    if (room.state === 'end') {
      if (view === 'end') return;
      view = 'end'; const all = totalRows(room), mark = all.find(r => r.id === me);
      screen('<div class="play"><div class="row">' + LOGO + '<h1>Class winners</h1></div>' + WINNER + podium(all) + '<p class="lead sum">You are number ' + mark.rank + ' of ' + all.length + ' with ' + mark.p + ' points.</p><button class="big" id="map">Finish</button></div>');
      $('#map').onclick = () => { keep.set('wt5_me', null); home(); };
      confetti();
      return;
    }
    const g = myGroup();
    if (!g) { if (view !== 'late') { view = 'late'; wait('You are in!', 'A round is running. You play in the next one.'); } return; }
    if (room.state === 'board') { if (view !== 'board' + room.round) { view = 'board' + room.round; board(g, true); } else side(); return; }
    // state: play
    if (!mine || mine.r !== room.round) {
      // After a reload go on from the same question, with the same points.
      const s = scoreOf(room, me), k = keep.get('wt5_run');
      mine = { r: room.round, n: s.n, p: s.p, t: s.t, w: 0, cost: 0, v: 0 };
      if (k && k.code === code && k.me === me && k.r === room.round && k.n >= s.n) { mine = { r: k.r, n: k.n, p: k.p, t: k.t, w: k.w || 0, cost: k.cost || 0, v: 0 }; send(); }
      view = 'play' + room.round;
      return mine.n || mine.w ? play(g) : count(g);
    }
    side();
  });
}

/* ---------- Class race: teacher ---------- */
function teacher() {
  leave();
  if (!net.signedIn) {
    screen('<div class="top"><button class="plain" id="back">Back</button>' + LOGO + '<h2>Teacher</h2></div><div class="play"><form id="f" class="panel"><p>Use the same email and password as Word Buzz.</p><label>Email<input id="mail" type="email" autocomplete="username" required></label><label>Password<input id="pass" type="password" autocomplete="current-password" required></label><button class="big" id="go">Sign in</button></form><p class="err" id="err" role="alert"></p></div>');
    $('#back').onclick = home;
    $('#f').onsubmit = async e => {
      e.preventDefault(); const r = run; $('#go').disabled = true;
      try { await net.signIn($('#mail').value.trim(), $('#pass').value); if (r === run) teacher(); }
      catch (err) { if (r === run) { $('#go').disabled = false; $('#err').textContent = err.status === 400 ? 'Wrong email or password.' : 'No internet. Please try again.'; } }
    };
    return;
  }
  const h = keep.get('wt5_host');
  if (h) return host(h.code);
  const set = { per: 3, groups: 6, mix: 'mixed', time: 1, lessons: [], ...keep.get('wt5_set') };
  const words = () => set.lessons.flatMap(i => LESSONS[i].words), lines = () => set.lessons.flatMap(i => LESSONS[i].sentences);
  const opts = (key, list, off = () => false) => '<div class="opts" data-key="' + key + '">' + list.map(([v, t]) => '<button data-v="' + v + '" aria-pressed="' + (key === 'lessons' ? set.lessons.includes(v) : set[key] === v) + '"' + (off(v) ? ' disabled' : '') + '>' + t + '</button>').join('') + '</div>';
  const field = (title, small, body) => '<fieldset><legend>' + title + '<small>' + small + '</small></legend>' + body + '</fieldset>';
  const draw = () => {
    const mine = lessonsOf(semester());
    set.lessons = set.lessons.filter(i => mine.includes(i));
    if (!set.lessons.length) set.lessons = mine;
    const mixOf = MIXES[set.mix], most = roundsPossible(words(), lines(), mixOf.levels), speed = !!keep.get('wt5_speed');
    const minutes = Math.ceil(mixOf.levels.reduce((n, l) => n + LEVELS[l].limit, 0) * set.time / 60);
    screen('<div class="top"><button class="plain" id="back">Back</button>' + LOGO + '<h2>New class race</h2><button class="plain" id="out">Sign out</button><button class="big" id="go">Make a race</button></div><div class="play" style="justify-content:flex-start"><div class="panel set">' +
      field('Semester', 'For the race and all iPads', '<div class="opts">' + [1, 2].map(v => '<button data-sem="' + v + '" aria-pressed="' + (v === semester()) + '">Semester ' + v + '</button>').join('') + '</div>') +
      field('Lessons', 'Tap to add or remove', opts('lessons', mine.map(i => [i, LESSONS[i].pic + ' ' + LESSONS[i].name]))) +
      field('Number of groups', 'The game mixes the students', opts('groups', [2, 3, 4, 5, 6, 7, 8].map(n => [n, n]))) +
      field('Rounds in a group', 'Then new groups', opts('per', [1, 2, 3, 4, 5].map(n => [n, n]))) +
      field('Questions', '8 in each round', opts('mix', Object.entries(MIXES).map(([k, m]) => [k, m.name]))) +
      field('Time to answer', 'More time helps slow readers', opts('time', [[1, 'Normal'], [1.5, 'More time']])) +
      field('60-second speed round', 'On the home page of all iPads', '<div class="opts">' + [[0, 'Off'], [1, 'On']].map(([v, t]) => '<button data-speed="' + v + '" aria-pressed="' + (!!v === speed) + '">' + t + '</button>').join('') + '</div>') +
      '</div><p class="sum">' + 'You have words for ' + most + (most === 1 ? ' round' : ' rounds') + '. After that, words come back in new questions. A round takes ' + minutes + ' minutes at most.' + '</p><p class="err" id="err" role="alert"></p></div>');
    $('#back').onclick = home; $('#out').onclick = () => sure('Sign out? This also signs you out of Word Buzz on this device.', 'Sign out', () => { net.signOut(); teacher(); });
    // Settings that are stored online, for all iPads.
    const online = (attr, path, valueOf, keepIt) => $$('[' + attr + ']').forEach(b => b.onclick = async () => {
      const r = run, v = b.getAttribute(attr), value = valueOf(v);
      try { await net.teach('PUT', path, value); keepIt(value); if (r === run) { draw(); $('[' + attr + '="' + v + '"]').focus({ preventScroll: true }); } }
      catch (e) { if (r === run) $('#err').textContent = net.signedIn ? offline(e) : 'Please sign in again.'; }
    });
    online('data-speed', SPEED, v => v === '1', on => keep.set('wt5_speed', on || null));
    online('data-sem', SEMESTER, Number, s => keep.set('wt5_sem', { use: s, online: s }));
    $$('.opts[data-key] button').forEach(b => b.onclick = () => {
      const key = b.parentNode.dataset.key, v = key === 'mix' ? b.dataset.v : +b.dataset.v;
      if (key !== 'lessons') set[key] = v;
      else if (!set.lessons.includes(v)) set.lessons = [...set.lessons, v].sort((a, b) => a - b);
      else if (set.lessons.length > 1) set.lessons = set.lessons.filter(x => x !== v);
      keep.set('wt5_set', set); draw();
      $('[data-key="' + key + '"] [data-v="' + v + '"]').focus({ preventScroll: true });
    });
    $('#go').onclick = async () => {
      const r = run; $('#go').disabled = true;
      try {
        let code;
        do code = String(1000 + Math.floor(Math.random() * 9000)); while (await net.read(code + '/state'));
        await net.teach('PUT', code, { state: 'lobby', round: 0, set: { time: set.time, scale: mixOf.scale, per: set.per, groups: set.groups, mix: set.mix, lessons: set.lessons } });
        keep.set('wt5_host', { code, deal: dealRounds(most, words(), lines(), mixOf.levels) });
        if (r === run) host(code);
      } catch (e) { if (r === run) { $('#go').disabled = false; $('#err').textContent = net.signedIn ? offline(e) : 'Please sign in again.'; } }
    };
  };
  draw();
}

/* QR code that opens the game with the race code filled in. The logo covers the middle; level H still reads. */
function qr(code) {
  const q = qrcode(0, 'H');
  q.addData(location.origin + location.pathname.replace(/index\.html$/, '') + '?race=' + code); q.make();
  return '<div class="qr" role="img" aria-label="QR code to join the race">' + q.createSvgTag({ scalable: true, margin: 4 * 2 }) + '<img src="assets/logo.webp" alt=""></div>';
}
function host(code) {
  let room, view = '', busy = false, busyView = '', next = null;
  const act = async f => {
    // A tap on a new screen waits for the old request to finish. A second tap on the same screen is a double tap.
    if (busy) { if (view !== busyView) next = { f, view }; return; }
    busy = true; busyView = view;
    try { await f(); const e = $('#err'); if (e) e.textContent = ''; } catch (e) { const el = $('#err'); if (el) el.textContent = offline(e); }
    busy = false;
    if (room) draw(room); // something may have changed while we were busy
    const n = next; next = null;
    if (n && n.view === view && stop) act(n.f);
  };
  const patch = x => net.teach('PATCH', code, x);
  const nextRound = () => act(async () => {
    const ids = Object.keys(room.players || {}), r = room.round + 1, { per, groups, mix, lessons } = setOf(room), now = stint(r, per), levels = MIXES[mix].levels;
    const teams = i => groupsOf(room, i).map(g => Object.values(g.m)), before = [];
    for (let i = 1; i < now.first; i += per) before.push(teams(i));
    let h = keep.get('wt5_host');
    if (!h || !h.deal || !h.deal.length) {
      const words = lessons.flatMap(i => LESSONS[i].words), lines = lessons.flatMap(i => LESSONS[i].sentences);
      h = { code, deal: dealRounds(roundsPossible(words, lines, levels), words, lines, levels) }; keep.set('wt5_host', h);
    }
    // When every word was used, start again from the first round's words: that is the longest time ago.
    const d = h.deal[(r - 1) % h.deal.length], members = now.n === 1 ? makeGroups(ids, before, groups) : keepGroups(teams(r - 1), ids);
    const g = members.map(m => ({ m, q: questionSet(d.words.map(i => WORDS[i]), d.sentences.map(i => SENTENCES[i]), levels) }));
    await patch({ state: 'play', round: r, ['games/r' + r]: { g } });
  });
  const close = again => act(async () => { await net.teach('DELETE', code); keep.set('wt5_host', null); leave(); again ? teacher() : home(); });
  const top = (title, button) => '<div class="top"><button class="plain" id="close">' + (room.round ? 'End game' : 'Cancel') + '</button>' + LOGO + '<h2>' + title + '</h2>' + button + '</div>';
  const bindClose = () => { $('#close').onclick = () => { room.round ? sure('End the game and show the final leaderboard?', 'End game', () => act(() => patch({ state: 'end' }))) : sure('Cancel this race for everyone?', 'Cancel race', () => close(false)); }; };
  const late = () => { const inGame = new Set(groupsOf(room).flatMap(g => Object.values(g.m))); return Object.entries(room.players || {}).filter(([id]) => !inGame.has(id)).map(([, p]) => esc(p.name)); };

  function draw(x) {
    room = x;
    if (!room || !room.state) { if (busy) return; keep.set('wt5_host', null); return home('This race is closed.'); }
    const people = Object.entries(room.players || {});
    if (room.state === 'lobby') {
      if (view !== 'lobby') {
        view = 'lobby';
        screen(top('Join the class race', '<button class="big" id="go">Start</button>') + '<div class="lobby"><div class="panel scan"><p class="lead">Scan with your iPad camera</p>' + qr(code) + '<p>Race code</p><div class="code">' + code + '</div></div><div class="play" style="justify-content:flex-start"><h2 id="many" class="sum"></h2><div class="names" id="names"></div><p id="hint" class="sum"></p><p class="err" id="err" role="alert"></p></div></div>', true);
        bindClose(); $('#go').onclick = nextRound;
      }
      $('#many').textContent = people.length + (people.length === 1 ? ' student' : ' students');
      $('#go').disabled = people.length < 2; $('#hint').textContent = people.length > 1 ? makeGroups(people.map(p => p[0]), [], setOf(room).groups).length + ' groups. Tap a name to take it out.' : people.length ? 'Tap a name to take it out.' : 'Names show here when students join.';
      $('#names').innerHTML = people.map(([id, p]) => '<button data-id="' + esc(id) + '">' + esc(p.name) + '</button>').join('');
      $$('#names button').forEach(b => b.onclick = () => { sure('Take out ' + esc(b.textContent) + '?', 'Take out', () => act(() => net.teach('DELETE', code + '/players/' + b.dataset.id))); });
      return;
    }
    if (room.state === 'end') {
      if (view === 'end') return;
      view = 'end';
      const all = totalRows(room);
      screen('<div class="top">' + LOGO + '<h2>Final leaderboard</h2><button class="plain" id="fin">Finish</button><button class="big" id="new">New game</button></div><div class="final"><div class="play">' + WINNER + podium(all) + '</div><div class="panel">' + ranksHtml(all) + '</div></div><p class="sum" style="margin-top:12px">All points from ' + room.round + (room.round === 1 ? ' round' : ' rounds') + '. Finish and New game delete the names and points.</p><p class="err" id="err" role="alert"></p>', true);
      confetti(); $('#new').onclick = () => close(true); $('#fin').onclick = () => close(false);
      return;
    }
    const live = room.state === 'play', name = room.state + room.round, groups = groupsOf(room);
    if (view !== name) {
      view = name;
      const { n, last } = stintOf(room), { per } = setOf(room);
      screen(top('Round ' + n + ' of ' + per + (live ? '' : ': results'), '<button class="plain" id="show">Show code</button><button class="big" id="go">' + (live ? 'End round' : last ? 'New groups' : 'Next round') + '</button>') + '<div class="groups" id="groups" style="--cols:' + (groups.length < 4 ? groups.length : Math.ceil(groups.length / 2)) + '"></div><div class="play" style="flex:none;margin-top:12px"><p id="late" class="sum" hidden></p></div><p class="err" id="err" role="alert"></p>', true);
      bindClose();
      $('#show').onclick = () => { const d = open('<h2>Join or come back</h2>' + qr(code) + '<div class="code">' + code + '</div><button class="big">Close</button>'); d.querySelector('button').onclick = () => d.close(); };
      $('#go').onclick = live ? () => act(() => patch({ state: 'board' })) : nextRound;
    }
    const box = $('#groups');
    if (box.children.length !== groups.length) box.innerHTML = groups.map((g, i) => '<div class="panel"><h3>' + groupName(i) + '</h3><div></div></div>').join('');
    groups.forEach((g, i) => track(box.children[i].lastChild, room, g));
    const l = late(); $('#late').hidden = !l.length; $('#late').innerHTML = l.length ? 'Waiting for the next round: ' + l.join(', ') : '';
    if (live && !busy && groups.every(g => groupRows(room, g).every(r => r.n >= ROUND.length))) {
      busy = true; busyView = view; setTimeout(() => { busy = false; if (stop && room && room.state === 'play') act(() => patch({ state: 'board' })); }, 2500);
    }
  }
  screen('<div class="play"><h2>Connecting...</h2></div>');
  follow(code, draw);
}

/* ---------- Start ---------- */
home();
const me = keep.get('wt5_me'), scanned = (new URLSearchParams(location.search).get('race') || '').replace(/\D/g, '').slice(0, 4);
if (scanned) history.replaceState(null, '', location.pathname);
if (me && (!scanned || scanned === me.code)) race(me.code, me.id);
else if (scanned) joinForm('', scanned);
})();
