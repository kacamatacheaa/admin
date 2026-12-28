// Membuat aplikasi tetap bisa dibuka saat internet lambat. Versi terbaru selalu didahulukan.
const SIMPANAN = 'admin-cheaa-v3';
const ISI = ['./', 'manifest.webmanifest', 'icon-512.png', 'favicon-32.png'];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(SIMPANAN).then(c => c.addAll(ISI)));
});
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const n of await caches.keys()) if (n.startsWith('admin-cheaa-') && n !== SIMPANAN) await caches.delete(n);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(SIMPANAN);
    const kunci = e.request.mode === 'navigate' ? './' : e.request;
    try {
      const r = await fetch(e.request);
      if (r.ok) c.put(kunci, r.clone());
      return r;
    } catch (err) {
      const lama = await c.match(kunci);
      if (lama) return lama;
      throw err;
    }
  })());
});
