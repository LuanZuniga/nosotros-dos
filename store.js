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
  const file = p => `https://api.github.com/repos/${key.owner}/${key.repo}/contents/${p}`, url = () => file('datos.json');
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
    else if (r.ok) { const j = await r.json(); sha = j.sha; etag = r.headers.get('etag'); let c = j.content; if (!c && j.git_url) c = (await (await fetch(j.git_url, { headers: head() })).json()).content; base = JSON.parse(dec(c || '') || '{}') }
    else throw Object.assign(new Error('pull'), { status: r.status });
    ls.set('nd-base', base); emit();
  }
  async function sync() {
    if (!key || busy) return; busy = true; clearTimeout(timer);
    try {
      await pull();
      for (let i = 0; queue.length && i < 5; i++) {
        const sent = queue.slice(), next = apply(base, sent);
        // only news for the partner wakes the notifications; the rest is saved quietly
        const love = sent.some(x => x.p.startsWith('love/')) && Date.now() - ls.get('nd-love', 0) > 6e5, news = love || sent.some(x => x.v && /^(notes|events|qa|photos)\//.test(x.p) && !(x.p in base));
        if (love) ls.set('nd-love', Date.now());
        const r = await fetch(url(), { method: 'PUT', headers: head({ 'Content-Type': 'application/json' }), body: JSON.stringify({ message: news ? 'Cambios de la app' : 'Cambios de la app [skip ci]', content: enc(JSON.stringify(next, null, 1)), ...(sha ? { sha } : {}) }) });
        if (r.ok) { const j = await r.json(); sha = j.content.sha; etag = null; base = next; queue = queue.filter(x => !sent.includes(x)); ls.set('nd-base', base); ls.set('nd-queue', queue); emit() }
        else if (r.status === 409 || r.status === 422) { await new Promise(f => setTimeout(f, 300 + Math.random() * 900)); await pull(true) }
        else throw Object.assign(new Error('push'), { status: r.status });
      }
      tell('ok');
    } catch (e) { tell(e.status === 401 || e.status === 403 && !queue.length ? 'key' : 'off') }
    busy = false;
    timer = setTimeout(sync, document.hidden ? 120000 : queue.length ? 2500 : 3000);
  }
  let soon = 0;
  function write(p, v) {
    queue = queue.filter(x => x.p !== p); queue.push({ p, v }); ls.set('nd-queue', queue); emit();
    // wait a moment so that a burst of taps is one save
    clearTimeout(soon); soon = setTimeout(sync, /^(mood|settings)\//.test(p) ? 350 : 1200);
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
      wx = { city: c.city, key: c.lat + ',' + c.lon, at: j.current.time.slice(0, 10), time: j.current.time.slice(11, 16), now: j.current.temperature_2m, cond: WC(j.current.weather_code), days }; ls.set('nd-wx', wx); emit();
    } catch {}
  }

  const db = {
    collection: c => ({ onSnapshot: f => sub(() => f({ docs: Object.keys(view).filter(k => k.startsWith(c + '/')).map(k => ({ id: k.slice(c.length + 1), data: () => view[k] })) })) }),
    doc: p => ({
      set: async v => write(p, v), delete: async () => write(p, null),
      onSnapshot: f => sub(() => { const v = p === 'settings/weather' ? wx : view[p]; f({ exists: !!v, data: () => v }) }),
    }),
  };
  // Photos are separate files in fotos/. They are kept on the phone after the first download.
  const b64 = async b => { const u = new Uint8Array(await b.arrayBuffer()); let o = ''; for (let i = 0; i < u.length; i += 8192) o += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(o) };
  const shelf = () => caches.open('nd-fotos'), slot = id => new URL('fotos/' + id, location.href).href, shown = new Map();
  const photo = {
    async add(id, blob) {
      for (let i = 0; i < 4; i++) {
        const r = await fetch(file(`fotos/${id}.jpg`), { method: 'PUT', headers: head({ 'Content-Type': 'application/json' }), body: JSON.stringify({ message: 'Foto [skip ci]', content: await b64(blob) }) });
        if (r.ok) { try { await (await shelf()).put(slot(id), new Response(blob)) } catch {} return true }
        if (r.status !== 409) return false; await new Promise(f => setTimeout(f, 700));
      } return false;
    },
    get(id) {
      if (!shown.has(id)) shown.set(id, (async () => {
        let hit; try { hit = await (await shelf()).match(slot(id)) } catch {}
        if (!hit) { const r = await fetch(file(`fotos/${id}.jpg`), { headers: head({ Accept: 'application/vnd.github.raw+json' }) }); if (!r.ok) throw new Error('foto'); const b = new Blob([await r.blob()], { type: 'image/jpeg' }); hit = new Response(b); try { await (await shelf()).put(slot(id), hit.clone()) } catch {} }
        return URL.createObjectURL(await hit.blob());
      })().catch(e => { shown.delete(id); throw e }));
      return shown.get(id);
    },
    async drop(id) { try { const r = await fetch(file(`fotos/${id}.jpg`), { headers: head(), cache: 'no-store' }); if (r.ok) await fetch(file(`fotos/${id}.jpg`), { method: 'DELETE', headers: head({ 'Content-Type': 'application/json' }), body: JSON.stringify({ message: 'Foto borrada [skip ci]', sha: (await r.json()).sha }) }); await (await shelf()).delete(slot(id)) } catch {} },
  };
  // Notifications: 'ok', 'install' (iPhone outside its icon), 'no' (not supported), 'denied', 'later' (sender not ready), 'off'
  async function alerts(who, lang, ask) {
    const ios = /iPhone|iPad/.test(navigator.userAgent), app = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    if (!('PushManager' in window) || !('Notification' in window) || !('serviceWorker' in navigator)) return ios && !app ? 'install' : 'no';
    if (Notification.permission === 'denied') return 'denied';
    const sw = await navigator.serviceWorker.getRegistration(); let sub = sw && await sw.pushManager.getSubscription();
    if (!ask) return sub && Notification.permission === 'granted' ? 'ok' : 'off';
    if (await Notification.requestPermission() !== 'granted') return 'denied';
    const r = await fetch(file('push.json'), { headers: head(), cache: 'no-store' }); if (!r.ok) return 'later';
    const k = JSON.parse(dec((await r.json()).content)).key, raw = Uint8Array.from(atob(k.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
    const ready = await navigator.serviceWorker.ready; if (!sub) sub = await ready.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: raw });
    const id = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(sub.endpoint))).slice(0, 8), x => x.toString(16).padStart(2, '0')).join('');
    write('push/' + id, { who, lang, sub: sub.toJSON() }); return 'ok';
  }
  async function connect(k) { // check the key before keeping it
    const r = await fetch(`https://api.github.com/repos/${k.owner}/${k.repo}`, { headers: { Authorization: 'Bearer ' + k.token, Accept: 'application/vnd.github+json' }, cache: 'no-store' });
    if (!r.ok) return 'bad'; const j = await r.json();
    if (!j.private) return 'public'; if (!j.permissions?.push) return 'read';
    key = k; ls.set('nd-key', k); etag = sha = null; start(); return 'ok';
  }
  function start() { if (on) return sync(); on = true; sync(); weather(); setInterval(weather, 15 * 60000) }
  for (const e of ['focus', 'online']) addEventListener(e, () => { if (on) { sync(); weather() } });
  document.addEventListener('visibilitychange', () => { if (on && !document.hidden) sync() });
  window.nd = { connect, photo, alerts, hasPlace: () => !!view['settings/place'], hasKey: () => !!key, key: () => key, state: () => state, forget() { for (const k of ['nd-key', 'nd-base', 'nd-queue']) localStorage.removeItem(k); location.reload() } };
  window.claude = { use: async () => db };
  if (key) start();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
})();
