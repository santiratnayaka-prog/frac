/* sw.js – සංඛ්‍යානය පොත offline භාවිතයට (service worker)
   ගොනු වෙනස් කළ පසු CACHE නාමයේ අංකය (v1 → v2) වෙනස් කරන්න. */
var CACHE = 'sankhyanaya-v2';
var FILES = [
  './', 'index.html', 'manifest.json', 'css/style.css', 'js/sound.js',
  'images/apple-touch-icon.png', 'images/back.jpg', 'images/favicon-32.png',
  'images/first.png', 'images/icon-192.png', 'images/icon-512.png',
  'images/icon-maskable-512.png', 'images/last.png',
  'pages/common.css',
  'pages/page2.html', 'pages/page3.html', 'pages/page4.html',
  'pages/page5.html', 'pages/page6.html', 'pages/page7.html',
  'pages/page8.html', 'pages/page9.html', 'pages/page10.html',
  'pages/page11.html', 'pages/page12.html', 'pages/page13.html',
  'pages/page14.html', 'pages/page15.html', 'pages/page16.html',
  'pages/page17.html', 'pages/page18.html', 'pages/page19.html',
  'pages/page20.html', 'pages/page21.html', 'pages/page22.html',
  'pages/page23.html', 'pages/page24.html', 'pages/page25.html',
  'pages/page26.html', 'pages/page27.html', 'pages/page28.html',
  'pages/page29.html', 'pages/page30.html', 'pages/page31.html',
  'pages/page32.html', 'pages/page33.html', 'pages/page34.html',
  'pages/page35.html', 'pages/page36.html'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(FILES);
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) {
      return k.indexOf('sankhyanaya-') === 0 && k !== CACHE;
    }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith((async function () {
    var cached = await caches.match(e.request, { ignoreSearch: true });
    if (cached) return cached;
    try {
      return await fetch(e.request);
    } catch (error) {
      if (e.request.mode === 'navigate') {
        return caches.match(new URL('index.html', self.registration.scope).href);
      }
      throw error;
    }
  })());
});
