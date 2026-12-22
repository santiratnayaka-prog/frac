var C='trig-f817c52e',F=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(F)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(n){return n.indexOf('trig-')===0&&n!==C}).map(function(n){return caches.delete(n)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;
 e.respondWith((async function(){
  var r=await caches.match(e.request,{ignoreSearch:true});
  if(r)return r;
  try{return await fetch(e.request)}
  catch(error){
   if(e.request.mode==='navigate')return caches.match(new URL('index.html',self.registration.scope).href);
   throw error
  }
 })())
});
