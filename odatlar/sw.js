const C='odatlar-v31';const F=["./", "index.html", "manifest-burgundy.webmanifest", "manifest-glacier.webmanifest", "manifest-pink.webmanifest", "icons/icon-burgundy-180.png", "icons/icon-burgundy-192.png", "icons/icon-burgundy-512.png", "icons/icon-glacier-180.png", "icons/icon-glacier-192.png", "icons/icon-glacier-512.png", "icons/icon-pink-180.png", "icons/icon-pink-192.png", "icons/icon-pink-512.png"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&!x.startsWith('quran')).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;const u=new URL(req.url);if(u.origin!==location.origin)return;
  const net=fetch(req,{cache:'no-cache'}).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(req,cp)).catch(()=>{})}return r});
  e.waitUntil(net.then(()=>{},()=>{}));
  e.respondWith(new Promise(res=>{let done=false;const fin=r=>{if(!done&&r){done=true;res(r)}};
    const t=setTimeout(()=>caches.match(req,{ignoreSearch:true}).then(fin),2500);
    net.then(r=>{clearTimeout(t);fin(r)}).catch(()=>{clearTimeout(t);caches.match(req,{ignoreSearch:true}).then(r=>r||caches.match('index.html')).then(r=>{if(r)fin(r);else if(!done){done=true;res(Response.error())}})})}))});

self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(_){d={t:'Odatlar',b:e.data?e.data.text():''}}
  e.waitUntil(self.registration.showNotification(d.t||'Odatlar',{body:d.b||'',tag:d.g||undefined,renotify:!!d.g,icon:'icons/icon-burgundy-192.png',badge:'icons/icon-burgundy-192.png',data:{url:self.registration.scope}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=(e.notification.data&&e.notification.data.url)||self.registration.scope;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if(c.url.startsWith(self.registration.scope)&&'focus' in c)return c.focus()}return self.clients.openWindow(url)}))});
