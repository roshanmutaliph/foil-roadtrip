/* Hält nur die App-Hülle bereit, damit sie ohne Netz startet. Kartenkacheln werden bewusst nicht vorgeladen (OSM-Richtlinie). */
const C='foil-stadt-v2';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.add('./')).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x.startsWith('foil-stadt')).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const p=new URL(e.request.url).pathname,s=new URL(self.registration.scope).pathname;if(e.request.mode!=='navigate'||(p!==s&&p!==s+'index.html'))return; // nur die Seite selbst, nicht die Weiterleitung unter app/
 e.respondWith(fetch(e.request).then(r=>{const k=r.clone();if(r.ok)caches.open(C).then(c=>c.put('./',k));return r}).catch(()=>caches.match('./')))});
