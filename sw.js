/* Service worker «Старосты»: офлайн-режим и системные уведомления.
   Оболочка сайта — «показать из памяти, обновить в фоне»; data.json — сначала сеть (4 с), иначе последняя сохранённая копия. */
const V = 'stp-v6', SHELL = ['./', 'index.html', 'icons.js', 'mascot.js', 'teacher.js', 'hub.js', 'extras.js', 'helprx.js', 'help.js', 'road.js', 'logo.svg', 'logo-plain.svg', 'icon-192.png', 'manifest.webmanifest'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).catch(() => {})) });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
const keyOf = req => { const u = new URL(req.url); u.search = ''; return u.toString() };
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin === location.origin) {
    if (/\/(teacher\.json|p\.html|setup-teacher\.html)$/.test(u.pathname) || /\.ics$/.test(u.pathname)) return;      // всегда свежее, без кэша
    if (u.pathname.endsWith('/data.json')) {
      e.respondWith((async () => { const c = await caches.open(V);
        try { const net = await Promise.race([fetch(r), new Promise((_, rej) => setTimeout(() => rej(0), 4000))]); if (net.ok) c.put(keyOf(r), net.clone()); return net }
        catch (x) { return (await c.match(keyOf(r))) || new Response('{}', { headers: { 'Content-Type': 'application/json' } }) } })());
      return;
    }
    e.respondWith((async () => { const c = await caches.open(V), k = r.mode === 'navigate' ? new URL('./', location).toString() : keyOf(r), hit = await c.match(k);
      const net = fetch(r).then(res => { if (res.ok && res.type === 'basic') c.put(k, res.clone()); return res }).catch(() => null);
      return hit || (await net) || new Response('Нет сети', { status: 503 }) })());
    return;
  }
  if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) e.respondWith(caches.open(V).then(async c => (await c.match(r)) || fetch(r).then(res => { c.put(r, res.clone()); return res })));
});
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => { for (const c of cs) if ('focus' in c) return c.focus(); return self.clients.openWindow('./') })) });
