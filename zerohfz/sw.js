/* ZeroHfz - خدمة اختيارية للعمل دون اتصال عند الاستضافة على رابط ويب.
   تخزّن index.html وتحدّثه في الخلفية (الإصدار الجديد يظهر عند فتح التطبيق مرة ثانية). */
const C='zerohfz-v1.3';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./index.html'])).catch(()=>{}));});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url);if(u.origin!==location.origin&&u.hostname!=='cdn.jsdelivr.net')return; /* مكتبة التسميع من jsDelivr تُخزَّن للعمل دون اتصال؛ ملفات النموذج يخزنها المتصفح نفسه */
  e.respondWith(caches.open(C).then(c=>c.match(e.request).then(hit=>{const net=fetch(e.request).then(r=>{if(r&&r.ok)c.put(e.request,r.clone());return r;}).catch(()=>hit);return hit||net;})));});
