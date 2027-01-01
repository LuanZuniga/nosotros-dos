// Runs in GitHub Actions inside the private data repository. Reads datos.json and sends phone notifications.
// Files it keeps there: claves.json (its own signing keys), push.json (the public half, for the app), avisos.json (what was already sent).
const fs = require('fs'), crypto = require('crypto');
const read = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')) } catch { return d } };
const save = (f, v) => fs.writeFileSync(f, JSON.stringify(v, null, 1));
const TZ = process.env.ZONA || 'America/New_York';
function local(now) { const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(now).map(x => [x.type, x.value])); return { day: `${p.year}-${p.month}-${p.day}`, hour: +p.hour } }
const D = s => { const [y, m, d] = String(s).split('-').map(Number); return Date.UTC(y, m - 1, d) }, iso = n => new Date(n).toISOString().slice(0, 10), DAY = 864e5;
function hits(x, day) { // does a repeating item (rep: '', w, m, y) fall on this day?
  const a = D(x.date), b = D(day); if (!(a <= b)) return false; if (a === b) return true;
  if (x.rep === 'w') return (b - a) / DAY % 7 === 0;
  const A = new Date(a), B = new Date(b), last = new Date(Date.UTC(B.getUTCFullYear(), B.getUTCMonth() + 1, 0)).getUTCDate(), same = Math.min(A.getUTCDate(), last) === B.getUTCDate();
  return x.rep === 'm' ? same : x.rep === 'y' ? same && A.getUTCMonth() === B.getUTCMonth() : false;
}
// Returns [{to: 'a'|'b'|'ab', es: [title, body], en: [title, body], url}] and updates st.
function plan(db, st, now, scheduled) {
  const out = [], { day, hour } = local(now), P = db['settings/pair'] || {}, nm = { a: (P.a || 'Él').split(' ')[0], b: (P.b || 'Ella').split(' ')[0] }, other = w => w === 'a' ? 'b' : 'a';
  const list = c => Object.entries(db).filter(([k]) => k.startsWith(c + '/')).map(([k, v]) => ({ ...v, id: k.slice(c.length + 1) }));
  const total = w => list('love').filter(x => x.who === w).reduce((n, x) => n + Object.values(x.days || {}).reduce((a, b) => a + (+b || 0), 0), 0);
  const said = (w, d) => +db[`love/${w}-${d.slice(0, 7)}`]?.days?.[d.slice(8)] > 0;
  const first = !st.seen; st.seen ||= {}; st.love ||= {};
  for (const w of ['a', 'b']) { const n = total(w), up = n - (st.love[w] ?? n); st.love[w] = n; if (!first && up > 0) out.push({ to: other(w), es: [`${nm[w]} te dijo te amo`, up > 1 ? `${up} veces. Contéstale.` : 'Contéstale.'], en: [`${nm[w]} said I love you`, up > 1 ? `${up} times. Say it back.` : 'Say it back.'], url: '#inicio' }) }
  const T = { notes: ['te dejó un recado', 'left you a note', '#inicio'], events: ['apuntó algo en la agenda', 'added something to the calendar', '#calendario'], photos: ['subió una foto', 'added a photo', '#nosotros'], qa: ['ya contestó la pregunta del día', 'answered the question of the day', '#inicio'] };
  for (const c in T) { const ids = list(c), old = new Set(st.seen[c] || []); st.seen[c] = ids.map(x => x.id).slice(-3000); if (first) continue; for (const w of ['a', 'b']) if (ids.some(x => !old.has(x.id) && (x.by || x.who) === w)) out.push({ to: other(w), es: ['Nosotros dos', `${nm[w]} ${T[c][0]}.`], en: ['Nosotros dos', `${nm[w]} ${T[c][1]}.`], url: T[c][2] }) }
  if (scheduled && hour >= 7 && hour < 12 && st.morning !== day) {
    st.morning = day; const tom = iso(D(day) + DAY), ev = list('events').filter(x => hits(x, day));
    const due = list('bills').filter(x => [day, tom].some(d => hits(x, d) && !x.paid?.[d.slice(0, 7)]));
    for (const w of ['a', 'b']) if (list('notes').some(x => x.open === day && x.by === w)) out.push({ to: other(w), es: ['Hoy se abre una cartita', `${nm[w]} te la dejó guardada.`], en: ['A letter opens today', `${nm[w]} saved it for you.`], url: '#inicio' });
    if (ev.length) out.push({ to: 'ab', es: ['Hoy tienen', ev.map(x => x.title).join(', ')], en: ['Today', ev.map(x => x.title).join(', ')], url: '#calendario' });
    if (due.length) out.push({ to: 'ab', es: ['Pagos que vencen', due.map(x => x.name).join(', ') + ' (hoy o mañana)'], en: ['Bills due', due.map(x => x.name).join(', ') + ' (today or tomorrow)'], url: '#pagos' });
  }
  if (scheduled && hour >= 18 && hour < 23 && st.evening !== day) {
    st.evening = day; for (const w of ['a', 'b']) if (!said(w, day)) out.push({ to: w, es: ['No pierdan la racha', `Falta que le digas te amo a ${nm[other(w)]} hoy.`], en: ['Keep the streak going', `You haven't told ${nm[other(w)]} I love you today.`], url: '#inicio' });
  }
  return out;
}
async function main() {
  const push = require('web-push'); let keys = read('claves.json', null);
  if (!keys) { keys = push.generateVAPIDKeys(); save('claves.json', keys) } save('push.json', { key: keys.publicKey });
  const db = read('datos.json', {}), st = read('avisos.json', {}), msgs = plan(db, st, new Date(), process.env.GITHUB_EVENT_NAME !== 'push');
  push.setVapidDetails(process.env.SITIO || 'https://github.com', keys.publicKey, keys.privateKey);
  st.dead ||= []; const h = s => crypto.createHash('sha256').update(s).digest('hex').slice(0, 16);
  const subs = Object.entries(db).filter(([k]) => k.startsWith('push/')).map(([, v]) => v).filter(v => v.sub?.endpoint?.startsWith('https://') && !st.dead.includes(h(v.sub.endpoint)));
  let ok = 0; for (const m of msgs) for (const s of subs) if (m.to.includes(s.who)) { const [title, body] = m[s.lang === 'en' ? 'en' : 'es']; try { await push.sendNotification(s.sub, JSON.stringify({ title, body, url: m.url }), { TTL: 43200 }); ok++ } catch (e) { if (e.statusCode === 404 || e.statusCode === 410) st.dead.push(h(s.sub.endpoint)); else console.log('fallo', e.statusCode || e.message) } }
  save('avisos.json', st); console.log(`avisos: ${msgs.length}, teléfonos: ${subs.length}, enviados: ${ok}`);
}
module.exports = { plan, local, hits }; if (require.main === module) main().catch(e => { console.error(e); process.exit(1) });
