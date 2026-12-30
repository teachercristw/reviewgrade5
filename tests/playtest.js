/* Plays a whole class race: one teacher and 23 students in real browsers, against the Firebase emulator with the real rules.
   Needs Playwright, Java, firebase-tools, jsqr and pngjs. 
   Three parts run at the same time: a race with 23 students, a small race with trouble (reload, late, no Wi-Fi, another iPad), and settings with solo play. Run: npx firebase-tools emulators:exec --project demo-trip --only database,auth "node tests/playtest.js" */
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const { chromium, devices } = require('playwright');
const ROOT = path.join(__dirname, '..'), OUT = process.env.OUT || path.join(ROOT, 'test-output');
const PART = process.argv[2], DB = '127.0.0.1:9000', AUTH = '127.0.0.1:9099', NS = 'demo-trip-' + PART, PORT = 8123 + ['race', 'trouble', 'other'].indexOf(PART), TROUBLE = PART === 'trouble', SITE = `http://127.0.0.1:${PORT}/`;
const { LESSONS, WORDS, SENTENCES } = require('../js/words.js'), L = require('../js/logic.js');
const jsQR = require('jsqr'), { PNG } = require('pngjs');
const TYPES = { '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2', '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
let failed = async () => {};
const sleep = ms => new Promise(f => setTimeout(f, ms));

// Serves the game and passes /db and /auth on to the emulators.
const server = http.createServer((q, s) => {
  const u = new URL(q.url, SITE);
  const pass = (host, p) => { const [hostname, port] = host.split(':'); const r = http.request({ hostname, port, path: p, method: q.method, headers: { ...q.headers, host } }, a => { s.writeHead(a.statusCode, a.headers); a.pipe(s); }); r.on('error', () => s.destroy()); s.on('close', () => r.destroy()); q.pipe(r); };
  if (u.pathname.startsWith('/db/')) { u.searchParams.set('ns', NS); return pass(DB, u.pathname.slice(3) + u.search); }
  if (u.pathname.startsWith('/auth/')) return pass(AUTH, u.pathname.slice(5) + u.search);
  if (u.pathname === '/firebase-config.js') { s.setHeader('Content-Type', 'text/javascript'); return s.end(`window.WORD_TRIP_FIREBASE={apiKey:'k',databaseURL:'${SITE}db',authURL:'${SITE}auth/identitytoolkit.googleapis.com',tokenURL:'${SITE}auth/securetoken.googleapis.com'}`); }
  const f = path.join(ROOT, u.pathname === '/' ? 'index.html' : u.pathname);
  if (!fs.existsSync(f)) { s.writeHead(404); return s.end(); }
  s.setHeader('Content-Type', TYPES[path.extname(f)] || 'text/plain'); s.end(fs.readFileSync(f));
});

// Answers the question on screen from what a student can see and know. Returns an id for the word or sentence.
async function answer(page, wrongFirst) {
  const info = await page.evaluate(() => ({ ids: [...document.querySelectorAll('#box [data-id]')].map(b => +b.dataset.id), title: document.querySelector('#box p').textContent, h2: document.querySelector('#box h2')?.textContent, show: document.querySelector('#box .show')?.textContent, clue: document.querySelector('#box .clue')?.textContent, slots: [...document.querySelectorAll('.slot')].map(x => x.classList.contains('fill') ? null : x.textContent), tiles: [...document.querySelectorAll('.tile')].map(x => x.textContent) }));
  const choice = info.title.startsWith('Find') || info.title.startsWith('Read');
  if (choice) {
    const w = WORDS.find(w => info.ids.includes(w.id) && (info.h2 ? w.text === info.h2 : info.show ? w.pic === info.show : w.clue === info.clue));
    if (wrongFirst) {
      await page.click(`#box button:not([data-id="${w.id}"])`);
      const from = Date.now();
      await page.waitForSelector('text=/Wrong! −\\d+ points. Wait 3/');
      await page.locator(`#box button[data-id="${w.id}"]`).dispatchEvent('click'); // must do nothing during the wait
      assert.equal(await page.locator('#box .good').count(), 0, 'locked after a wrong answer');
      if (typeof wrongFirst === 'string') await page.screenshot({ path: wrongFirst });
      await page.waitForSelector('#box:not(.locked)');
      assert.ok(Date.now() - from > 2500, 'three seconds of waiting');
    }
    await page.click(`#box button[data-id="${w.id}"]`);
    return w.text;
  }
  const s = info.title === 'Make the sentence' && SENTENCES.find(s => s.text.split(' ').sort().join() === [...info.tiles].sort().join());
  const w = !s && WORDS.find(w => w.clue === info.clue);
  const need = s ? s.text.split(' ') : [...w.text].filter((c, i) => info.slots[i] === null);
  for (const t of need) await page.evaluate(t => [...document.querySelectorAll('.tile:not([disabled])')].find(b => b.textContent === t).click(), t);
  return s ? s.text : w.text;
}
// The teacher's way in.
const tap3 = async page => { assert.equal(await page.locator('text=/^Teacher$/').count(), 0, 'no teacher button'); for (let i = 0; i < 3; i++) { assert.ok(await page.locator('.map').count(), 'less than three taps do nothing'); await page.click('.logo'); } await page.waitForSelector('.map', { state: 'detached' }); };
const same = page => page.locator('#box').evaluate(b => b.innerHTML);

if (!PART) {
  const { spawn } = require('child_process');
  Promise.all(['race', 'trouble', 'other'].map(p => new Promise(f => spawn(process.execPath, [__filename, p], { stdio: 'inherit' }).on('close', f)))).then(c => { const bad = c.some(x => x !== 0); console.log(bad ? 'Playtest FAILED' : 'Playtest passed'); process.exit(bad ? 1 : 0); });
} else (async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const J = { 'Content-Type': 'application/json' };
  const user = await (await fetch(`http://${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=k`, { method: 'POST', headers: J, body: JSON.stringify({ email: PART + '-t@example.com', password: 'secret1', returnSecureToken: true }) })).json();
  const other = await (await fetch(`http://${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=k`, { method: 'POST', headers: J, body: JSON.stringify({ email: PART + '-x@example.com', password: 'secret1', returnSecureToken: true }) })).json();
  const rules = fs.readFileSync(path.join(ROOT, 'firebase-rules.json'), 'utf8').replaceAll('PASTE_TEACHER_USER_UID_HERE', user.localId);
  const set = await fetch(`http://${DB}/.settings/rules.json?ns=${NS}`, { method: 'PUT', headers: { Authorization: 'Bearer owner' }, body: rules });
  assert.ok(set.ok, 'rules: ' + await set.text());
  await new Promise(f => server.listen(PORT, f));
  const browser = await chromium.launch(), errors = [], pages = [];
  const open = async (o = {}) => { const c = await browser.newContext(o); const p = await c.newPage(); pages.push(p); p.on('pageerror', e => errors.push(e.message)); p.on('request', q => { if (!q.url().startsWith(SITE)) errors.push('outside request: ' + q.url()); }); await p.goto(o.url || SITE); return p; };
  const teacher = await open({ viewport: { width: 1280, height: 720 } });
  const fits = (p, sel) => p.locator(sel).evaluate(b => b.getBoundingClientRect().bottom <= innerHeight && b.getBoundingClientRect().right <= innerWidth);
  const shot = (p, n) => p.screenshot({ path: path.join(OUT, n + '.png') });
  const db = (p, o = {}) => fetch(`${SITE}db/wordtrip/rooms/${p && 'g5-' + p}.json${o.auth ? '?auth=' + o.auth : ''}`, { method: o.m || 'GET', body: o.b && JSON.stringify(o.b) });

  // Keeps what every screen showed when a check fails.
  failed = async () => { await Promise.all(pages.map((p, i) => shot(p, `fail-${PART}-${i}`).catch(() => {}))); fs.writeFileSync(path.join(OUT, `fail-${PART}.json`), await (await fetch(`http://${DB}/.json?ns=${NS}`, { headers: { Authorization: 'Bearer owner' } })).text()); };
  const pass = async () => { assert.deepEqual(errors, []); console.log('Part passed: ' + PART); await browser.close(); process.exit(0); };

  await tap3(teacher); await teacher.fill('#mail', PART + '-t@example.com'); await teacher.fill('#pass', 'wrong11'); await teacher.click('#go');
  await teacher.waitForSelector('text=Wrong email or password');
  await teacher.fill('#pass', 'secret1'); await teacher.click('#go'); await teacher.waitForSelector('text=Make a race');
  if (PART !== 'other') {
  if (TROUBLE) await teacher.click('[data-key=per] [data-v="1"]'); else await shot(teacher, 'teacher-settings');
  await teacher.click('text=Make a race');
  const code = await teacher.locator('.code').textContent();
  assert.ok(await fits(teacher, '.scan'), 'QR code must fit the teacher screen');
  // Read the QR code from the picture on the screen, as an iPad camera does.
  const png = PNG.sync.read(await teacher.locator('.qr').screenshot()), link = jsQR(new Uint8ClampedArray(png.data), png.width, png.height)?.data;
  assert.equal(link, SITE + '?race=' + code);
  assert.ok(!(await teacher.locator('#app').innerText()).includes('127.0.0.1'), 'no address on the screen');

  // Rules: what an outsider must not be able to do.
  for (const [p, o] of [[code + '/state', { m: 'PUT', b: 'end' }], [code, { m: 'DELETE' }], ['9999x/players/a', { m: 'PUT', b: { name: 'A' } }], [code + '/players/a', { m: 'PUT', b: { name: 'A name that is far too long' } }],
    [code + '/scores/r1/a', { m: 'PUT', b: { p: 1, t: 1, n: 1 } }], [code + '/state', { m: 'PUT', b: 'end', auth: other.idToken }], ['', {}]]) assert.equal((await db(p, o)).status, 401, 'must be refused: ' + p);

  const names = 'Amy Ben Cindy David Emma Frank Grace Henry Ivy Jack Kelly Leo Mia Nick Olivia Peter Queenie Ryan Sandy Tom Una Vic Wendy'.split(' ').slice(0, TROUBLE ? 6 : 23), ROUNDS = TROUBLE ? 2 : 4; let first;
  const join = async (p, name) => { await p.click('#join'); await p.fill('#code', code); await p.fill('#name', name); await p.click('#go'); };
  const kids = [];
  const enter = async (name, i) => {
    const p = await open(i === 1 ? { ...devices['iPad (gen 7)'], defaultBrowserType: undefined } : i === 2 ? { viewport: { width: 390, height: 780 } } : { viewport: { width: 1080, height: 810 } });
    if (i < 6) { await p.goto(link); assert.equal(await p.inputValue('#code'), code); if (!TROUBLE && !i) await shot(p, 'student-join'); await p.fill('#name', name); await p.click('#go'); } else await join(p, name);
    await p.waitForSelector('text=You are in!'); kids[i] = { p, name, seen: [] };
  };
  for (let i = 0; i < names.length; i += 4) await Promise.all(names.slice(i, i + 4).map((n, k) => enter(n, i + k)));
  await teacher.waitForSelector(`text=${names.length} students`); if (!TROUBLE) { await shot(teacher, 'teacher-lobby'); await shot(kids[0].p, 'student-wait'); }
  const twin = await open(); await join(twin, 'amy'); await twin.waitForSelector('text=Is that you?'); await twin.click('#no'); await twin.fill('#name', 'Zed<b>'); await twin.click('#go');
  await teacher.waitForSelector(`text=${names.length + 1} students`); await teacher.click('text=Zed<b>'); await teacher.click('[data-yes]'); await teacher.waitForSelector(`text=${names.length} students`); await twin.waitForSelector('text=You are not in this race');
  await twin.fill('#code', '1'); await twin.fill('#name', 'Z'); await twin.click('#go'); await twin.waitForSelector('text=4 numbers');

  for (let r = 1; r <= ROUNDS; r++) {
    await teacher.click('#go');
    await kids[0].p.waitForSelector('text=Your group:');
    if (!TROUBLE && r === 1) await shot(kids[0].p, 'student-group');
    const room = await (await db(code)).json(), groups = room.games['r' + r].g;
    assert.deepEqual(groups.map(g => g.m.length).sort(), TROUBLE ? [2, 2, 2] : [3, 4, 4, 4, 4, 4]);
    const teams = JSON.stringify(groups.map(g => g.m)); if (r === 1) first = teams;
    assert.equal(teams === first, TROUBLE ? r === 1 : r < 4, 'same group for three rounds, then a new one');
    await Promise.all(kids.map(async (k, i) => {
      await k.p.waitForSelector('#clock', { timeout: 30000 });
      for (let n = 0; n < 8; n++) {
        await k.p.waitForFunction(n => document.querySelector('.coins')?.textContent === n + ' of 8', n + 1, { timeout: 30000 });
        await sleep(i * 30);
        if (i < 2) assert.ok(await fits(k.p, '#box'), 'question must fit the iPad screen');
        if (!TROUBLE && r === 1 && i < 3) await shot(k.p, `student${i}-q${n + 1}`);
        if (TROUBLE && r === 1 && i === 0 && n === 3) { // the iPad reloads in the middle
          const before = await k.p.locator('#pts').textContent(); await k.p.reload(); await k.p.waitForSelector('#clock');
          assert.equal(await k.p.locator('#pts').textContent(), before); assert.equal(await k.p.locator('.coins').first().textContent(), '4 of 8');
        }
        if (TROUBLE && r === 1 && i === 4 && n === 0) { await k.p.waitForSelector('text=Time is up', { timeout: 20000 }); await shot(k.p, 'student-late'); continue; }
        if (TROUBLE && r === 1 && i === 5 && n === 2) { // Wi-Fi drops during a question
          await k.p.context().setOffline(true); k.seen.push(await answer(k.p)); await sleep(2500); await k.p.context().setOffline(false); continue;
        }
        k.seen.push(await answer(k.p, r === 1 && i === 3 && (!TROUBLE && n === 1 ? path.join(OUT, 'student-wrong.png') : true)));
      }
    }).concat(!TROUBLE && r === 1 ? [sleep(12000).then(() => shot(teacher, 'teacher-round'))] : []));
    await kids[0].p.waitForSelector('text=is over!', { timeout: 60000 });
    await teacher.waitForSelector('text=results');
    assert.ok(await teacher.evaluate(() => [...document.querySelectorAll('#groups .panel')].every(p => p.getBoundingClientRect().bottom <= innerHeight)), 'all groups must fit on the teacher screen');
    if (!TROUBLE && (r === 1 || r === 3)) { await sleep(1000); await shot(teacher, 'teacher-results' + r); await shot(kids[0].p, 'student-results' + r); }
    const after = await (await db(code)).json(), s = after.scores['r' + r];
    assert.equal(Object.keys(s).length, names.length); for (const x of Object.values(s)) assert.equal(x.n, 8);
    assert.equal((await db(`${code}/scores/r${r}/${Object.keys(s)[0]}`, { m: 'PUT', b: { p: 1150, t: 0, n: 8 } })).status, 401, 'closed round takes no scores');
    if (TROUBLE && r === 1) { // back in on another iPad
      const p = await open(); await join(p, 'Ben'); await p.click('#yes'); await p.waitForSelector('text=is over!'); await kids[1].p.context().close(); kids[1].p = p;
      await teacher.reload(); await tap3(teacher); await teacher.waitForSelector('text=results');
    }
  }
  for (const k of kids) assert.equal(new Set(k.seen).size, k.seen.length, k.name + ' saw a word twice: ' + k.seen);
  await teacher.click('#close'); await teacher.click('[data-yes]'); await teacher.waitForSelector('text=Final leaderboard'); assert.equal(await teacher.locator('.final .ranks li').count(), names.length); await kids[2].p.waitForSelector('text=Class winners'); await sleep(1500); if (!TROUBLE) await shot(teacher, 'teacher-end'), await shot(kids[2].p, 'student-end');
  await teacher.click('#fin'); await kids[0].p.waitForSelector('text=The race is over.');
  assert.equal(await (await db(code)).json(), null, 'names must be deleted');
  return pass();
  }

  // Other settings: one short lesson, harder questions, more time.
  for (const l of [1, 2, 3, 4, 5, 6, 7]) await teacher.click(`[data-key=lessons] [data-v="${l}"]`);
  await teacher.click('[data-v=hard]'); await teacher.click('[data-v="1.5"]');
  await teacher.waitForSelector('text=You have words for 1 round.'); await shot(teacher, 'teacher-settings-small');
  await teacher.click('text=Make a race'); const code2 = await teacher.locator('.code').textContent(), two = [await open({ viewport: { width: 1080, height: 810 } }), await open({ viewport: { width: 390, height: 780 } })];
  for (const [i, p] of two.entries()) { await p.click('#join'); await p.fill('#code', code2); await p.fill('#name', 'Kid ' + i); await p.click('#go'); await p.waitForSelector('text=You are in!'); }
  await teacher.route(/print=silent/, async r => { const a = await r.fetch(); await sleep(700); await r.fulfill({ response: a }); });
  await teacher.waitForSelector('text=2 students'); await teacher.click('#go');
  await Promise.all(two.map(async p => { for (let n = 1; n <= 8; n++) { await p.waitForFunction(n => document.querySelector('.coins')?.textContent === n + ' of 8', n, { timeout: 30000 }); await answer(p); } }));
  // The answer to the teacher's own request comes late: a tap on the new screen must still count.
  await teacher.waitForSelector('text=results', { timeout: 20000 });
  await teacher.click('text=End game'); await teacher.click('[data-yes]'); await teacher.waitForSelector('text=Final leaderboard');
  for (const x of Object.values((await (await db(code2)).json()).scores.r1)) assert.ok(x.n === 8 && x.p > 900 && x.p <= 1150, JSON.stringify(x));
  await teacher.click('#fin');

  // Solo
  const solo = await open({ ...devices['iPad (gen 7)'], defaultBrowserType: undefined }); await solo.waitForSelector('.stop');
  await sleep(500); assert.ok(await solo.locator('#speed').isHidden(), 'no speed round until the teacher switches it on');
  await shot(solo, 'home');
  await solo.click('#gear'); await solo.click('[data-s="1"]'); await shot(solo, 'settings'); await solo.click('[data-ok]');
  await solo.click('.stop >> nth=3'); await shot(solo, 'learn'); await solo.click('#go');
  for (let n = 0; n < 9; n++) { const h = await same(solo); await answer(solo); await solo.waitForFunction(h => document.querySelector('#box')?.innerHTML !== h && (!document.querySelector('#box') || !document.querySelector('#say').textContent), h); }
  await solo.waitForSelector('text=Well done!'); assert.equal((await shot(solo, 'solo-end'), await solo.locator('.stars b').textContent()), '★★★');
  await tap3(teacher); await teacher.click('[data-speed="1"]'); await teacher.waitForSelector('[data-speed="1"][aria-pressed=true]');
  assert.equal((await db('config/speed', { m: 'PUT', b: false })).status, 401, 'only the teacher can switch it');
  // Semester: the teacher switches it for all iPads; one iPad can choose the other one for practice.
  await teacher.click('[data-sem="2"]'); await teacher.waitForSelector('[data-sem="2"][aria-pressed=true]'); await teacher.waitForSelector('text=Bank 1');
  assert.equal(await teacher.locator('text=Souvenir Shop').count(), 0, 'only lessons of semester 2');
  assert.equal(await teacher.locator('[data-key=lessons] [aria-pressed=true]').count(), 8); await shot(teacher, 'teacher-settings-2');
  assert.equal((await db('config/semester', { m: 'PUT', b: 1 })).status, 401, 'only the teacher can switch it');
  await solo.click('#map'); await solo.waitForSelector('text=Night Market 1'); assert.equal(await solo.locator('.stop').count(), 8); await shot(solo, 'home-2');
  await solo.click('#gear'); await solo.click('[data-sem="1"]'); await shot(solo, 'settings-2'); await solo.click('[data-ok]'); await solo.waitForSelector('text=Souvenir Shop');
  await solo.reload(); await solo.waitForSelector('text=Souvenir Shop'); await sleep(500); assert.equal(await solo.locator('text=Bank 1').count(), 0, 'the choice of this iPad stays');
  await solo.click('#gear'); await solo.click('[data-sem="2"]'); await solo.click('[data-ok]'); await solo.click('text=Bank 2'); await shot(solo, 'learn-2'); await solo.click('#go');
  for (let n = 0; n < 9; n++) { const h = await same(solo); await shot(solo, 'solo2-q' + (n + 1)); await answer(solo); await solo.waitForFunction(h => document.querySelector('#box')?.innerHTML !== h && (!document.querySelector('#box') || !document.querySelector('#say').textContent), h); }
  await solo.waitForSelector('text=Well done!');
  // A race with words of semester 2 only.
  await teacher.click('text=Make a race'); const code3 = await teacher.locator('.code').textContent(), three = [await open(), await open()];
  for (const [i, p] of three.entries()) { await p.click('#join'); await p.fill('#code', code3); await p.fill('#name', 'Kid ' + i); await p.click('#go'); await p.waitForSelector('text=You are in!'); }
  await teacher.waitForSelector('text=2 students'); await teacher.click('#go');
  await Promise.all(three.map(async p => { for (let n = 1; n <= 8; n++) { await p.waitForFunction(n => document.querySelector('.coins')?.textContent === n + ' of 8', n, { timeout: 30000 }); await answer(p); } }));
  await teacher.waitForSelector('text=results', { timeout: 20000 });
  for (const g of (await (await db(code3)).json()).games.r1.g) for (const q of g.q) assert.equal(q.k === 'order' ? LESSONS[SENTENCES[q.s].lesson].semester : WORDS[q.w].semester, 2);
  await solo.click('#map'); await solo.click('#speed'); await answer(solo); await solo.waitForFunction(() => document.querySelector('#score').textContent === '1');
  await pass();
})().catch(async e => { console.error(PART, e); await failed().catch(() => {}); process.exit(1); });
