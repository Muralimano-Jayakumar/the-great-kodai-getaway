const CACHE='kodai-v3';
const CORE=['./','index.html','styles.css','data.js','app.js','manifest.webmanifest','assets/icon.svg','assets/vendor/pdf-lib.min.js','assets/crew/ratheesh.webp','assets/crew/soujani-rajan.webp','assets/crew/muma.webp','assets/crew/mythi.webp','assets/crew/yogesh.webp','assets/crew/summer.webp','documents/kodai-trip-guide.pdf'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(x=>{const y=x.clone();caches.open(CACHE).then(c=>c.put(e.request,y));return x}).catch(()=>caches.match('./'))))});
