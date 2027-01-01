// Keeps the couple's data in a private GitHub repository, as one JSON file,
// and gives the page a small database: collection().onSnapshot, doc().set/delete/onSnapshot.
// Every change is saved on the phone first and sent when there is a connection.
(() => {
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v) } catch { return d } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} },
  };
  // A key can arrive in the link (#k=...). Read it once and take it out of the address.
  const m = location.hash.match(/^#k=([\w.-]+)~([\w-]+)~([\w.-]+)$/);
  if (m) { ls.set('nd-key', { owner: m[2], repo: m[3], token: m[1] }); history.replaceState(null, '', location.pathname) }
  addEventListener('hashchange', () => { if (location.hash.startsWith('#k=')) location.reload() });
  let key = ls.get('nd-key', null), base = ls.get('nd-base', {}), queue = ls.get('nd-queue', []);
  let on = false, sha = null, etag = null, busy = false, timer = 0, state = 'ok';
  const subs = new Set();
  const url = () => `https://api.github.com/repos/${key.owner}/${key.repo}/contents/datos.json`;
  const head = x => ({ Authorization: 'Bearer ' + key.token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...x });
  const enc = s => { let b = ''; for (const c of new TextEncoder().encode(s)) b += String.fromCharCode(c); return btoa(b) };
  const dec = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0)));
  const apply = (b, q) => { const o = { ...b }; for (const x of q) x.v === null ? delete o[x.p] : o[x.p] = x.v; return o };
  let view = apply(base, queue);
  let placed = '';
  const emit = () => { view = apply(base, queue); const c = view['settings/place'], k = c ? c.lat + ',' + c.lon : ''; if (k !== placed) { placed = k; if (on) weather() } for (const f of subs) f() };
  const tell = s => { if (s !== state) { state = s; dispatchEvent(new CustomEvent('nd-state', { detail: s })) } };
  async function pull(force) {
    const r = await fetch(url(), { headers: head(etag && !force ? { 'If-None-Match': etag } : {}), cache: 'no-store' });
    if (r.status === 304) return;
    if (r.status === 404) { sha = null; etag = null; base = {} }
    else if (r.ok) { const j = await r.json(); sha = j.sha; etag = r.headers.get('etag'); base = JSON.parse(dec(j.content) || '{}') }
    else throw Object.assign(new Error('pull'), { status: r.status });
    ls.set('nd-base', base); emit();
  }
  async function sync() {
    if (!key || busy) return; busy = true; clearTimeout(timer);
    try {
      await pull();
      for (let i = 0; queue.length && i < 5; i++) {
        const sent = queue.slice(), next = apply(base, sent);
        const r = await fetch(url(), { method: 'PUT', headers: head({ 'Content-Type': 'application/json' }), body: JSON.stringify({ message: 'Cambios de la app', content: enc(JSON.stringify(next, null, 1)), ...(sha ? { sha } : {}) }) });
        if (r.ok) { const j = await r.json(); sha = j.content.sha; etag = null; base = next; queue = queue.filter(x => !sent.includes(x)); ls.set('nd-base', base); ls.set('nd-queue', queue); emit() }
        else if (r.status === 409 || r.status === 422) { await new Promise(f => setTimeout(f, 300 + Math.random() * 900)); await pull(true) }
        else throw Object.assign(new Error('push'), { status: r.status });
      }
      tell('ok');
    } catch (e) { tell(e.status === 401 || e.status === 403 && !queue.length ? 'key' : 'off') }
    busy = false;
    timer = setTimeout(sync, document.hidden ? 120000 : queue.length ? 4000 : 8000);
  }
  let soon = 0;
  function write(p, v) {
    queue = queue.filter(x => x.p !== p); queue.push({ p, v }); ls.set('nd-queue', queue); emit();
    // wait a moment so that a burst of taps is one save
    clearTimeout(soon); soon = setTimeout(sync, 1500);
  }
  const sub = f => { const g = () => f(); subs.add(g); queueMicrotask(g); return () => subs.delete(g) };

  // Live weather from Open-Meteo, kept only on this phone.
  let wx = ls.get('nd-wx', null);
  const WC = c => c >= 95 ? 'thunderstorm' : c >= 85 ? 'snow' : c >= 80 ? 'rain' : c >= 71 ? 'snow' : c >= 51 ? 'rain' : c >= 45 ? 'fog' : c === 3 ? 'cloudy' : c === 2 ? 'partly_cloudy' : 'clear';
  async function weather() {
    const c = view['settings/place']; if (!c) return;
    try {
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${+c.lat}&longitude=${+c.lon}&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&temperature_unit=fahrenheit&timezone=auto&forecast_days=8`);
      if (!r.ok) return; const j = await r.json(), D = j.daily, days = {};
      D.time.forEach((d, i) => days[d] = { hi: D.temperature_2m_max[i], lo: D.temperature_2m_min[i], p: D.precipitation_probability_max[i], c: WC(D.weather_code[i]) });
      wx = { city: c.city, key: c.lat + ',' + c.lon, at: j.current.time.slice(0, 10), time: j.current.time.slice(11, 16), now: j.current.temperature_2m, days }; ls.set('nd-wx', wx); emit();
    } catch {}
  }

  const db = {
    collection: c => ({ onSnapshot: f => sub(() => f({ docs: Object.keys(view).filter(k => k.startsWith(c + '/')).map(k => ({ id: k.slice(c.length + 1), data: () => view[k] })) })) }),
    doc: p => ({
      set: async v => write(p, v), delete: async () => write(p, null),
      onSnapshot: f => sub(() => { const v = p === 'settings/weather' ? wx : view[p]; f({ exists: !!v, data: () => v }) }),
    }),
  };
  async function connect(k) { // check the key before keeping it
    const r = await fetch(`https://api.github.com/repos/${k.owner}/${k.repo}`, { headers: { Authorization: 'Bearer ' + k.token, Accept: 'application/vnd.github+json' }, cache: 'no-store' });
    if (!r.ok) return 'bad'; const j = await r.json();
    if (!j.private) return 'public'; if (!j.permissions?.push) return 'read';
    key = k; ls.set('nd-key', k); etag = sha = null; start(); return 'ok';
  }
  function start() { if (on) return sync(); on = true; sync(); weather(); setInterval(weather, 15 * 60000) }
  for (const e of ['focus', 'online']) addEventListener(e, () => { if (on) { sync(); weather() } });
  document.addEventListener('visibilitychange', () => { if (on && !document.hidden) sync() });
  window.nd = { connect, hasPlace: () => !!view['settings/place'], hasKey: () => !!key, key: () => key, state: () => state, forget() { for (const k of ['nd-key', 'nd-base', 'nd-queue']) localStorage.removeItem(k); location.reload() } };
  window.claude = { use: async () => db };
  if (key) start();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
})();
