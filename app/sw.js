const C='precodefesta-v5';
const PRE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','lib/jspdf.umd.min.js','lib/qrcode.min.js','fonts/inter-latin-400-normal.woff2','fonts/inter-latin-500-normal.woff2','fonts/inter-latin-600-normal.woff2','fonts/inter-latin-700-normal.woff2','fonts/sora-latin-600-normal.woff2','fonts/sora-latin-700-normal.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(PRE.map(u=>c.add(u).catch(()=>{})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.pathname.startsWith('/api/'))return;e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp)).catch(()=>{});return r}).catch(()=>caches.match(e.request,{ignoreSearch:u.searchParams.has('o')}).then(r=>r||caches.match('index.html'))))});
// avisos no celular (cliente abriu / aprovou)
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(_){d={t:'Preço de Festa',b:e.data?e.data.text():''}}
 e.waitUntil(self.registration.showNotification(d.t||'Preço de Festa',{body:d.b||'',icon:'icon-192.png',badge:'icon-192.png',data:{u:d.u||'/app/'},vibrate:[80,40,80]}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=(e.notification.data&&e.notification.data.u)||'/app/';
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if(c.url.includes('/app/')){c.focus();try{c.navigate(u)}catch(_){}return}}return clients.openWindow(u)}))});
