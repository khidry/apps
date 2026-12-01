/* ZeroShp service worker 1.2.0
   index.html: الشبكة أولًا ثم النسخة المخزنة عند انقطاع الاتصال. باقي الملفات: من الكاش مع تحديث في الخلفية. */
const V='1.2.0',C='zeroshp-v'+V;
const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k.startsWith('zeroshp-')).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);if(u.origin!==location.origin)return;
  const nav=q.mode==='navigate'||u.pathname.endsWith('/index.html')||u.pathname.endsWith('/');
  e.respondWith((async()=>{const c=await caches.open(C);
    if(nav){try{const r=await fetch(q.url,{cache:'no-store'});if(r&&r.ok)c.put(q,r.clone());return r}catch(_){return (await c.match(q))||(await c.match('index.html'))||Response.error()}}
    const hit=await c.match(q);const net=fetch(q).then(r=>{if(r&&r.ok)c.put(q,r.clone());return r}).catch(()=>hit);
    return hit||net})())});
