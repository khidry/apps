/* ZU service worker v1 (معيار التحديث) - zerozkr
   الصفحة والملفات المتغيرة: الشبكة أولًا مع تخطي كاش المتصفح وكاش GitHub Pages (max-age=600)، ثم النسخة المخزنة عند انقطاع الاتصال أو بطء أكثر من ٥ ثوانٍ.
   الخطوط والصور: من الكاش مع تحديث في الخلفية. skipWaiting + clients.claim. نحذف فقط الكاش الذي يبدأ باسم هذا التطبيق. */
const PFX='azkar-cache-',C=PFX+'zu1',PRE=['./index.html', './manifest.json', './azkar_obj.json', './icon-192x192.png', './icon-512x512.png', './icon-512x512-maskable.png', './fonts/Amiri-Regular.woff2', './fonts/Amiri-Bold.woff2', './fonts/Plex-R.woff2', './fonts/Plex-M.woff2', './fonts/Plex-B.woff2'];
const KEY=()=>new URL('index.html',self.registration.scope).href;
const isDoc=u=>u.pathname.endsWith('/')||u.pathname.endsWith('/index.html');
const STATIC=/\.(woff2?|ttf|otf|png|jpe?g|gif|webp|svg|ico|mp3|m4a)$/i;
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all(PRE.map(p=>{const u=new URL(p,self.registration.scope).href;return fetch(new Request(u,{cache:'reload'})).then(r=>{if(r&&r.ok)return c.put(/index\.html$/.test(u)?KEY():u,r)}).catch(()=>{})}))));});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.indexOf(PFX)===0&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting();});
async function netFirst(req,u){const c=await caches.open(C);const key=isDoc(u)||req.mode==='navigate'?KEY():req.url;
 const net=fetch(req.url,{cache:'no-store',credentials:'same-origin'}).then(r=>{if(r&&r.ok)c.put(key,r.clone());return r;});net.catch(()=>{});
 try{return await Promise.race([net,new Promise((_,j)=>setTimeout(j,5000))]);}catch(_){const h=await c.match(key);if(h)return h;return net;}}
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||q.headers.has('range'))return;const u=new URL(q.url);if(u.origin!==location.origin)return;
 if(STATIC.test(u.pathname)){e.respondWith(caches.open(C).then(c=>c.match(q).then(hit=>{const net=fetch(q).then(r=>{if(r&&r.ok)c.put(q,r.clone());return r;}).catch(()=>hit);return hit||net;})));return;}
 e.respondWith(netFirst(q,u));});
