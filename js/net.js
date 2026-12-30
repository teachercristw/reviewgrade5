/* Firebase Realtime Database and teacher sign-in, through plain web requests. */
(function (root) {
const KEY = 'wb_session'; // same key as Word Buzz: signed in there means signed in here
class Net {
  constructor(config) {
    this.config = config || {};
    this.base = String(this.config.databaseURL || '').replace(/\/+$/, '') + '/wordtrip/rooms/g5-'; // Grade 6 uses the same rooms without "g5-", so the two games never mix and the rules stay the same
    this.auth = this.config.authURL || 'https://identitytoolkit.googleapis.com';
    this.secure = this.config.tokenURL || 'https://securetoken.googleapis.com';
    try { this.session = JSON.parse(localStorage.getItem(KEY)); } catch { this.session = null; }
  }
  get signedIn() { return !!(this.session && this.session.refreshToken); }
  remember(s) { this.session = s; try { s ? localStorage.setItem(KEY, JSON.stringify(s)) : localStorage.removeItem(KEY); } catch {} }
  async request(url, options) {
    const r = await fetch(url, options), body = await r.json().catch(() => null);
    if (r.ok) return body;
    const e = new Error(String((body && body.error && (body.error.message || body.error)) || 'HTTP ' + r.status));
    e.status = r.status;
    throw e;
  }
  async signIn(email, password) {
    const r = await this.request(`${this.auth}/v1/accounts:signInWithPassword?key=${encodeURIComponent(this.config.apiKey)}`,
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password, returnSecureToken: true }) });
    this.remember({ email: r.email, refreshToken: r.refreshToken, idToken: r.idToken, expires: Date.now() + r.expiresIn * 1000 });
  }
  signOut() { this.remember(null); }
  async token() {
    if (!this.session) throw Object.assign(new Error('Signed out'), { status: 401 });
    if (this.session.idToken && Date.now() < this.session.expires - 60000) return this.session.idToken;
    try {
      const r = await this.request(`${this.secure}/v1/token?key=${encodeURIComponent(this.config.apiKey)}`,
        { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: this.session.refreshToken }).toString() });
      this.remember({ ...this.session, refreshToken: r.refresh_token, idToken: r.id_token, expires: Date.now() + r.expires_in * 1000 });
    } catch (e) { if (e.status === 400) this.signOut(); throw e; }
    return this.session.idToken;
  }
  read(path) { return this.request(this.base + path + '.json', { cache: 'no-store' }); }
  send(method, path, data, auth = '') { return this.request(`${this.base}${path}.json?print=silent${auth}`, { method, body: data === undefined ? undefined : JSON.stringify(data) }); }
  put(path, data) { return this.send('PUT', path, data); }
  async teach(method, path, data) { return this.send(method, path, data, '&auth=' + encodeURIComponent(await this.token())); }

  /* Calls back with the whole room after every change. Returns a function that stops it. */
  watch(code, changed, online = () => {}) {
    let source, tree = null, heard = 0, stopped = false;
    const apply = (e, merge) => {
      heard = Date.now(); online(true);
      const { path, data } = JSON.parse(e.data), keys = path.split('/').filter(Boolean);
      const set = (keys, value) => {
        if (!keys.length) { tree = value; return; }
        tree = tree || {};
        let at = tree;
        keys.slice(0, -1).forEach(k => { at = at[k] = at[k] && typeof at[k] === 'object' ? at[k] : {}; });
        if (value === null) delete at[keys[keys.length - 1]]; else at[keys[keys.length - 1]] = value;
      };
      if (merge) Object.entries(data).forEach(([k, v]) => set([...keys, ...k.split('/')], v)); else set(keys, data);
      changed(tree);
    };
    const open = () => {
      if (stopped) return;
      if (source) source.close();
      heard = Date.now();
      source = new EventSource(this.base + code + '.json');
      source.addEventListener('put', e => apply(e, false));
      source.addEventListener('patch', e => apply(e, true));
      source.addEventListener('keep-alive', () => { heard = Date.now(); });
      source.onerror = () => online(false);
    };
    // iPads cut the line when they sleep. Firebase says "keep-alive" every 30 seconds, so silence means a dead line.
    const check = setInterval(() => { if (source.readyState === 2 || Date.now() - heard > 45000) open(); }, 3000);
    const wake = () => { if (!document.hidden) open(); };
    document.addEventListener('visibilitychange', wake);
    open();
    return () => { stopped = true; clearInterval(check); document.removeEventListener('visibilitychange', wake); source.close(); };
  }
}
root.TripNet = Net;
})(window);
