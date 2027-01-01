// The app opens without a connection: try the network first, then the saved copy.
const C = 'nd-8';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'store.js', 'look.js', 'qrcode.js', 'manifest.webmanifest', 'icon-192.png', 'figtree.woff2']))) });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => { let m = {}; try { m = e.data.json() } catch {} e.waitUntil(self.registration.showNotification(m.title || 'Nosotros dos', { body: m.body || '', icon: 'icon-192.png', badge: 'icon-192.png', data: m.url || '' })) });
self.addEventListener('notificationclick', e => { e.notification.close(); const u = new URL('./' + (e.notification.data || ''), self.registration.scope).href; e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(w => { const c = w.find(x => x.url.startsWith(self.registration.scope)); return c ? c.focus().then(() => c.navigate(u)).catch(() => {}) : self.clients.openWindow(u) })) });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)) } return r }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
