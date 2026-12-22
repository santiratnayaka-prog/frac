/* ඕෆ්ලයින් කැෂ් - සියලු ගොනු පළමු වරම ෆෝන් එකට ගබඩා වේ */
const CACHE = 'frac-book-k3m9';
const FILES = ["css/kids.css", "css/mystyle.css", "css/shell.css", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "images/back.jpg", "images/back2.jpg", "images/call.jpg", "images/des.gif", "images/des2.gif", "images/frac1.gif", "images/frac2.gif", "images/frac3.gif", "images/frac4.gif", "images/frac5.gif", "images/frac6.gif", "images/frac7.gif", "images/frac_ani1.gif", "images/frac_ani2.gif", "index.html", "js/algebra-0.2.6.min.js", "js/book.js", "js/d3.v4.min.js", "js/pagefx.js", "js/sfx.js", "katex/fonts/KaTeX_AMS-Regular.woff2", "katex/fonts/KaTeX_Caligraphic-Bold.woff2", "katex/fonts/KaTeX_Caligraphic-Regular.woff2", "katex/fonts/KaTeX_Fraktur-Bold.woff2", "katex/fonts/KaTeX_Fraktur-Regular.woff2", "katex/fonts/KaTeX_Main-Bold.woff2", "katex/fonts/KaTeX_Main-BoldItalic.woff2", "katex/fonts/KaTeX_Main-Italic.woff2", "katex/fonts/KaTeX_Main-Regular.woff2", "katex/fonts/KaTeX_Math-BoldItalic.woff2", "katex/fonts/KaTeX_Math-Italic.woff2", "katex/fonts/KaTeX_SansSerif-Bold.woff2", "katex/fonts/KaTeX_SansSerif-Italic.woff2", "katex/fonts/KaTeX_SansSerif-Regular.woff2", "katex/fonts/KaTeX_Script-Regular.woff2", "katex/fonts/KaTeX_Size1-Regular.woff2", "katex/fonts/KaTeX_Size2-Regular.woff2", "katex/fonts/KaTeX_Size3-Regular.woff2", "katex/fonts/KaTeX_Size4-Regular.woff2", "katex/fonts/KaTeX_Typewriter-Regular.woff2", "katex/katex.min.css", "katex/katex.min.js", "manifest.json", "pages/page10.html", "pages/page100.html", "pages/page101.html", "pages/page102.html", "pages/page11.html", "pages/page12.html", "pages/page13.html", "pages/page14.html", "pages/page15.html", "pages/page16.html", "pages/page17.html", "pages/page18.html", "pages/page19.html", "pages/page20.html", "pages/page21.html", "pages/page22.html", "pages/page23.html", "pages/page24.html", "pages/page25.html", "pages/page26.html", "pages/page27.html", "pages/page28.html", "pages/page29.html", "pages/page3.html", "pages/page30.html", "pages/page31.html", "pages/page32.html", "pages/page33.html", "pages/page34.html", "pages/page35.html", "pages/page36.html", "pages/page37.html", "pages/page38.html", "pages/page39.html", "pages/page4.html", "pages/page40.html", "pages/page41.html", "pages/page42.html", "pages/page43.html", "pages/page44.html", "pages/page45.html", "pages/page46.html", "pages/page47.html", "pages/page48.html", "pages/page49.html", "pages/page5.html", "pages/page50.html", "pages/page51.html", "pages/page52.html", "pages/page53.html", "pages/page54.html", "pages/page55.html", "pages/page56.html", "pages/page57.html", "pages/page58.html", "pages/page59.html", "pages/page6.html", "pages/page60.html", "pages/page61.html", "pages/page62.html", "pages/page63.html", "pages/page64.html", "pages/page65.html", "pages/page66.html", "pages/page67.html", "pages/page68.html", "pages/page69.html", "pages/page7.html", "pages/page70.html", "pages/page71.html", "pages/page72.html", "pages/page73.html", "pages/page74.html", "pages/page75.html", "pages/page76.html", "pages/page77.html", "pages/page78.html", "pages/page79.html", "pages/page8.html", "pages/page80.html", "pages/page81.html", "pages/page82.html", "pages/page83.html", "pages/page84.html", "pages/page85.html", "pages/page86.html", "pages/page87.html", "pages/page88.html", "pages/page89.html", "pages/page9.html", "pages/page90.html", "pages/page91.html", "pages/page92.html", "pages/page93.html", "pages/page94.html", "pages/page95.html", "pages/page96.html", "pages/page97.html", "pages/page98.html", "pages/page99.html", "sounds/flip.mp3", "sounds/flip2.mp3", "./"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('frac-book-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith((async () => {
    const cached = await caches.match(e.request, { ignoreSearch: true });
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
