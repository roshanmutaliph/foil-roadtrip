/* Hält die Seite, den 3D-Baustein und gesehene Fotos bereit, damit alles auch ohne Netz startet. Kartenkacheln werden bewusst nicht gespeichert (OSM-Richtlinie). */
const C='foil-stadt-v14',F='foil-fotos-v1',B='foil-bilder-v1',W='https://thumb.wikimedia.org/';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['./','manifest.webmanifest','icons/camper-192.png'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x.startsWith('foil-stadt')).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
async function bild(q){const c=await caches.open(F),h=await c.match(q.url);if(h)return h;
 try{const r=await fetch(q);if(r.ok&&r.type==='cors'){c.put(q.url,r.clone());c.keys().then(k=>{for(let i=0;i<k.length-420;i++)c.delete(k[i])})}return r}
 catch(e){for(const w of [960,500,1920,250]){const x=await c.match(q.url.replace(/\/\d+px-/,`/${w}px-`));if(x)return x}throw e}}
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;if(q.url.startsWith(W)&&q.mode==='cors')return e.respondWith(bild(q));
 const u=new URL(q.url),s=new URL(self.registration.scope).pathname,p=u.pathname;if(u.origin!==location.origin)return;
 if(p.startsWith(s+'bilder/')&&p.endsWith('.webp'))return e.respondWith(caches.open(B).then(c=>c.match(q.url).then(h=>h||fetch(q).then(r=>{if(r.ok)c.put(q.url,r.clone());return r}))));
 if(p.startsWith(s+'vendor/')||p.startsWith(s+'icons/')||p===s+'manifest.webmanifest')return e.respondWith(caches.match(q).then(h=>h||fetch(q).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(q,k))}return r})));
 if(q.mode!=='navigate'||(p!==s&&p!==s+'index.html'))return; // nur die Seite selbst, nicht die Weiterleitung unter app/
 e.respondWith(fetch(q).then(r=>{const k=r.clone();if(r.ok)caches.open(C).then(c=>c.put('./',k));return r}).catch(()=>caches.match('./')))});
