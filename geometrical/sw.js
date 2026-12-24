var CACHE_NAME = 'geomatrical-cons-book-v2';
var CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/geocon-192.png',
  './icons/geocon-512.png',
  './pages/page-1.html',
  './pages/page0.html',
  './pages/page1.html',
  './pages/page2.html',
  './pages/page3.html',
  './pages/page4.html',
  './pages/page5.html',
  './pages/page6.html',
  './pages/page7.html',
  './pages/page8.html',
  './pages/page9.html',
  './pages/page10.html',
  './pages/page11.html',
  './pages/page12.html',
  './pages/page13.html',
  './pages/page14.html',
  './pages/page15.html',
  './pages/page16.html',
  './pages/page17.html',
  './pages/page18.html',
  './pages/page19.html',
  './pages/page20.html'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) { return cache.addAll(CORE_ASSETS); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (key) {
        return key.indexOf('geomatrical-cons-book-') === 0 && key !== CACHE_NAME;
      }).map(function (key) { return caches.delete(key); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then(function (cached) {
      if (cached) return cached;
      return fetch(event.request).then(function (response) {
        if (response && response.ok) {
          var copy = response.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put(event.request, copy); });
        }
        return response;
      }).catch(function () {
        if (event.request.mode === 'navigate') return caches.match('./index.html');
        return new Response('Offline: this resource is not cached.', {
          status: 503,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      });
    })
  );
});
