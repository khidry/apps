/* ZeroHfz service worker 1.4.3
   index.html: الشبكة أولًا (يتخطى كاش المتصفح وكاش GitHub Pages) ثم النسخة المخزنة عند انقطاع الاتصال أو بطئه (٥ ثوانٍ).
   باقي الملفات: من الكاش مع تحديثها في الخلفية. اسم الكاش يحمل رقم الإصدار، والتفعيل فوري (skipWaiting + clients.claim). */
const V='1.4.3',C='zerohfz-v'+V;
const KEY=()=>new URL('index.html',self.registration.scope).href;
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>fetch(new Request(KEY(),{cache:'reload'})).then(r=>{if(r&&r.ok)return c.put(KEY(),r);}).catch(()=>{})));});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!=='zh-audio-v1'&&k!=='zh-fonts-v1').map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting();});
async function netFirst(req){const c=await caches.open(C);const net=fetch(req.url,{cache:'no-store',credentials:'same-origin'}).then(r=>{if(r&&r.ok)c.put(KEY(),r.clone());return r;});net.catch(()=>{});
  try{return await Promise.race([net,new Promise((_,j)=>setTimeout(j,5000))]);}catch(_){const h=await c.match(KEY());if(h)return h;return net;}}
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);
  if(u.origin===location.origin&&(q.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('/index.html'))){e.respondWith(netFirst(q));return;}
  if(u.hostname==='verses.quran.foundation'){e.respondWith(caches.open('zh-fonts-v1').then(c=>c.match(q).then(hit=>hit||fetch(q).then(r=>{if(r&&r.ok)c.put(q,r.clone());return r;}))));return;}
  if(u.origin!==location.origin&&u.hostname!=='cdn.jsdelivr.net')return; /* مكتبة التسميع من jsDelivr تُخزَّن للعمل دون اتصال؛ ملفات النموذج يخزنها المتصفح نفسه؛ تلاوات التنزيل اليدوي في كاش zh-audio-v1 لا تُمسح مع التحديثات */
  e.respondWith(caches.open(C).then(c=>c.match(q).then(hit=>{const net=fetch(q).then(r=>{if(r&&r.ok)c.put(q,r.clone());return r;}).catch(()=>hit);return hit||net;})));});
