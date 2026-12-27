// For apps used where there's no signal: the last page seen still opens. Only switched on by `nosignal` in app.mjs.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim().then(async () => {      // kept from the very first time it's opened, not the second
  const kept = await caches.open('page'); await Promise.all(['/', '/kit.css', '/kit.js', '/api/me'].map(at => fetch(at).then(r => r.ok && kept.put(at, r)).catch(() => {})));
})));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url); if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const at = e.request.mode === 'navigate' ? '/' : url.pathname;
  e.respondWith((async () => {
    const kept = await caches.open('page');
    try { const r = await fetch(e.request); if (r.ok) kept.put(at, r.clone()); return r; }
    catch { return await kept.match(at) || Response.error(); }
  })());
});
