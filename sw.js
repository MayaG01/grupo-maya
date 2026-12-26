const CACHE = 'grupo-maya-v2';
const APP = '/grupo-maya/index.html';

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.add(new Request(APP, {
      cache: 'reload'
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key =>
      key.startsWith('grupo-maya-') &&
      key !== CACHE
    ).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  if (event.request.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      return await cache.match(APP) ||
        await fetch(event.request);
    })());
    return;
  }

  event.respondWith((async () => {
    const cached = await caches.match(event.request);
    return cached || await fetch(event.request);
  })());
});
