/* ZeroAtt service worker: caches the app shell so it opens offline. Server calls are never cached. */
const C='zeroatt-1.0.0';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./'])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put(e.request.mode==='navigate'?'./':e.request,c));return r}).catch(()=>caches.match(e.request.mode==='navigate'?'./':e.request)))});
