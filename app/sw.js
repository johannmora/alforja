// Guarda la app en el teléfono para que abra sin internet. web/armar_web.py cambia V por una huella de los archivos, así cada versión reemplaza a la anterior
const V='alforja-dev',F=['./','app.css','app.js','lib.js','plan.js','casa.js','cadenas.js','delivery.js','dibujos.js','soda.js','dibsoda.js','boleta.js','sync.js','scan.js','idioma.js','en.js','manifest.webmanifest','icons/logo.svg','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'}))))));
// La versión nueva espera a que la persona la acepte o cierre la app
self.addEventListener('message',e=>{if(e.data==='activa')self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('alforja-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||r.url.includes('/api/')||new URL(r.url).origin!==location.origin)return;
e.respondWith(caches.open(V).then(async c=>await c.match(r,{ignoreSearch:true})||(r.mode==='navigate'&&await c.match('./'))||fetch(r)))});
