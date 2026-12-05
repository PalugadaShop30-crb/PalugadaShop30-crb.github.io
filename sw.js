const CACHE_NAME = 'palugada-shell-v20261205-1648';

self.addEventListener('install', event => { self.skipWaiting(); });
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('palugada-shell-') && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('push', event => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (_) {}
  const title = data.title || 'Pesanan Baru Masuk!';
  const options = {
    body: data.body || 'Ada pesanan baru di PalugadaShop30.',
    icon: '/favicon.ico',
    badge: '/favicon.ico',
    tag: 'palugada-new-order',
    renotify: true,
    data: { url: data.url || '/' },
    vibrate: [250, 120, 250]
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || '/', self.location.origin).href;
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of windows) {
      if (client.url.startsWith(self.location.origin) && 'focus' in client) {
        await client.focus();
        if ('navigate' in client) await client.navigate(target);
        return;
      }
    }
    if (self.clients.openWindow) await self.clients.openWindow(target);
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (request.mode === 'navigate' && url.origin === self.location.origin) {
    event.respondWith((async () => {
      try { return await fetch(new Request(request, { cache: 'reload' })); }
      catch (error) {
        const cached = await caches.match(request);
        if (cached) return cached;
        return new Response('Koneksi gagal. Silakan muat ulang halaman.', {status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
      }
    })());
  }
});
