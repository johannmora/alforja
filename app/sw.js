// Guarda la app en el teléfono para que abra sin internet. Cambia V en cada publicación.
const V='alforja-1',F=['./','app.css','app.js','lib.js','plan.js','casa.js','boleta.js','sync.js','scan.js','manifest.webmanifest','fonts/public-sans.woff2','icons/logo.svg','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('alforja-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||r.url.includes('/api/')||new URL(r.url).origin!==location.origin)return;
e.respondWith(caches.open(V).then(async c=>await c.match(r,{ignoreSearch:true})||(r.mode==='navigate'&&await c.match('./'))||fetch(r)))});
