// Macht die App offline nutzbar. Mit Netz wird beim Öffnen immer die neueste index.html geholt.
const V="trainingslog-v1",FILES=["./","manifest.webmanifest","icon-192.png","icon-512.png","icon-rand.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("trainingslog-")&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
 const q=e.request;if(q.method!=="GET"||new URL(q.url).origin!==location.origin)return;
 if(q.mode==="navigate"){
  const net=fetch("./",{cache:"no-cache"}).then(async r=>{if(!r.ok)throw 0;const c=await caches.open(V);await c.put("./",r.clone());return r});
  e.waitUntil(net.catch(()=>{}));
  // Bei schlechtem Empfang nach 2,5 Sekunden die gespeicherte Version zeigen
  e.respondWith((async()=>{const old=await caches.match("./");if(!old)return net;return Promise.race([net.catch(()=>old),new Promise(o=>setTimeout(()=>o(old),2500))])})());
  return}
 e.respondWith(caches.match(q,{ignoreSearch:true}).then(r=>r||fetch(q)));
});
// Tipp auf die Pausen-Meldung öffnet die App wieder
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(c=>c.length?c[0].focus():self.clients.openWindow("./")))});
