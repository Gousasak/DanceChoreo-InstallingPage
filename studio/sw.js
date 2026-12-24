const cacheName = 'dancechoreo-studio-v1';
const studio = new URL('./', self.registration.scope).href;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(['./', './manifest.webmanifest', './icon-192.png', './icon-512.png'])
  ));
});

self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || !url.href.startsWith(studio)) return;
  if (request.mode === 'navigate' && (url.pathname === new URL(studio).pathname || url.href === studio + 'index.html')) {
    event.respondWith((async () => {
      const cache = await caches.open(cacheName);
      try {
        const response = await fetch(studio, { cache: 'no-cache' });
        if (response.ok) {
          await cache.put(studio, response.clone());
          return response;
        }
        return await cache.match(studio) || response;
      } catch {
        return await cache.match(studio) || Response.error();
      }
    })());
  } else if (['icon-192.png', 'icon-512.png', 'manifest.webmanifest'].includes(url.href.slice(studio.length))) {
    event.respondWith(caches.open(cacheName).then(async cache => await cache.match(request) || fetch(request)));
  }
});
