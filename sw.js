const CACHE='kodai-v4';
const CORE=['./','index.html','styles.css','data.js','app.js','manifest.webmanifest','assets/icon.svg','assets/vendor/pdf-lib.min.js','documents/kodai-trip-guide.pdf'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;const isApp=/\.(html|js|css)$/.test(new URL(e.request.url).pathname);e.respondWith((isApp?fetch(e.request,{cache:'no-store'}):caches.match(e.request)).then(r=>r||fetch(e.request)).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('./'))))});
