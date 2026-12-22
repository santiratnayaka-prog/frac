const CACHE='graph-book-v2';
const FILES=["./", "index.html", "manifest.json", "css/kid.css", "js/kid.js", "js/drag.js", "js/drag1.js", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-180.png", "pages/page3.html", "pages/page4.html", "pages/page5.html", "pages/page6.html", "pages/page7.html", "pages/page8.html", "pages/page9.html", "pages/page10.html", "pages/page11.html", "pages/page12.html", "pages/page13.html", "pages/page14.html", "pages/page15.html", "pages/page16.html", "pages/page17.html", "pages/page18.html", "pages/page19.html", "pages/page20.html", "pages/page21.html", "pages/page22.html", "pages/page23.html", "pages/page24.html", "pages/page25.html", "pages/page26.html", "pages/page27.html", "pages/page28.html", "pages/page29.html", "pages/page30.html", "pages/page31.html", "pages/page32.html", "pages/page33.html", "pages/page34.html", "pages/page35.html", "pages/page36.html", "pages/page37.html", "pages/page38.html", "pages/page39.html", "pages/page40.html", "pages/page41.html", "pages/page42.html", "pages/page43.html", "pages/page44.html", "pages/page45.html", "pages/page46.html", "pages/page47.html", "pages/page48.html", "pages/page49.html", "pages/page50.html", "pages/page51.html", "pages/page52.html", "pages/page53.html", "pages/page54.html", "pages/page55.html", "pages/page56.html", "pages/page57.html", "pages/page58.html"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('graph-book-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;
  e.respondWith((async function(){
    var cached=await caches.match(e.request,{ignoreSearch:true});
    if(cached)return cached;
    try{return await fetch(e.request);}
    catch(error){
      if(e.request.mode==='navigate') return caches.match(new URL('index.html',self.registration.scope).href);
      throw error;
    }
  })());
});
