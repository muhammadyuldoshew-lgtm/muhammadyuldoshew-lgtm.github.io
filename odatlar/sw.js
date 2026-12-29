const C='odatlar-v75';const F=["./", "index.html", "tajvid/worker.js", "manifest-burgundy.webmanifest", "manifest-glacier.webmanifest", "manifest-pink.webmanifest", "icons/icon-burgundy-180.png", "icons/icon-burgundy-192.png", "icons/icon-burgundy-512.png", "icons/icon-glacier-180.png", "icons/icon-glacier-192.png", "icons/icon-glacier-512.png", "icons/icon-pink-180.png", "icons/icon-pink-192.png", "icons/icon-pink-512.png"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x.startsWith('odatlar-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const AUD='quran-audio-v1';
async function audioResp(req,src){let hit=null;try{hit=await (await caches.open(AUD)).match(src)}catch(e){}if(!hit)return fetch(src);
  const blob=await hit.blob(),type=hit.headers.get('content-type')||'audio/mpeg',size=blob.size,rng=req.headers.get('range');
  if(!rng)return new Response(blob,{status:200,headers:{'Content-Type':type,'Content-Length':String(size),'Accept-Ranges':'bytes'}});
  const m=/bytes=(\d*)-(\d*)/.exec(rng)||[];let st=m[1]?+m[1]:0,en=m[2]?+m[2]:size-1;if(!m[1]&&m[2]){st=Math.max(0,size-(+m[2]));en=size-1}en=Math.min(en,size-1);
  if(st>en||st>=size)return new Response(null,{status:416,headers:{'Content-Range':`bytes */${size}`}});
  return new Response(blob.slice(st,en+1,type),{status:206,headers:{'Content-Type':type,'Content-Range':`bytes ${st}-${en}/${size}`,'Content-Length':String(en-st+1),'Accept-Ranges':'bytes'}})}
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;const u=new URL(req.url);if(u.origin!==location.origin)return;if(/\/tajvid\/.*\.(wasm|json|txt)$|\/ovoz\//.test(u.pathname))return;if(u.pathname.endsWith('/__aud')){const src=u.searchParams.get('u');if(src){e.respondWith(audioResp(req,src));return}}
  const net=fetch(req,{cache:'no-cache'}).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(req,cp)).catch(()=>{})}return r});
  e.waitUntil(net.then(()=>{},()=>{}));
  e.respondWith(new Promise(res=>{let done=false;const fin=r=>{if(!done&&r){done=true;res(r)}};
    const t=setTimeout(()=>caches.match(req,{ignoreSearch:true}).then(fin),2500);
    net.then(r=>{clearTimeout(t);fin(r)}).catch(()=>{clearTimeout(t);caches.match(req,{ignoreSearch:true}).then(r=>r||caches.match('index.html')).then(r=>{if(r)fin(r);else if(!done){done=true;res(Response.error())}})})}))});

const SBU='https://alyjffdpcmeulkavhinf.supabase.co/rest/v1/rpc/',SBK='sb_publishable_8bhjf_3FHxBFWRCCF2O7qQ_JtvQYtPE';
const IOS=/iPhone|iPad|iPod|Macintosh/.test(self.navigator.userAgent)&&!/Android/.test(self.navigator.userAgent);
function ack(dev,tag,snz){return fetch(SBU+'odatlar_push_ack',{method:'POST',headers:{apikey:SBK,'Content-Type':'application/json'},body:JSON.stringify({p_device:dev,p_tag:tag,p_snooze:snz||0})}).catch(()=>{})}
async function closeGroup(g){try{const ns=await self.registration.getNotifications();for(const n of ns)if(n.data&&n.data.g===g)n.close()}catch(_){}}
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(_){d={t:'Odatlar',b:e.data?e.data.text():''}}
  if(d.a){/* alarm: loud, sticky, repeating until stopped */
    const o={body:d.b||'',tag:IOS?(d.g+'#'+Date.now()):d.g,renotify:true,requireInteraction:true,silent:false,vibrate:[900,400,900,400,900,400,900],
      icon:'icons/icon-burgundy-192.png',badge:'icons/icon-burgundy-192.png',timestamp:Date.now(),
      actions:[{action:'stop',title:"⏹ To'xtatish"},{action:'snz',title:'😴 9 daqiqa'}],
      data:{url:self.registration.scope+'?alarm=1',g:d.g,dev:d.d,alarm:1}};
    e.waitUntil(self.registration.showNotification(d.t||'Budilnik',o));return}
  e.waitUntil(self.registration.showNotification(d.t||'Odatlar',{body:d.b||'',tag:d.g||undefined,renotify:!!d.g,icon:'icons/icon-burgundy-192.png',badge:'icons/icon-burgundy-192.png',data:{url:self.registration.scope+(/^[FCIYtn]/.test(d.g||'')?'?n='+encodeURIComponent(d.g):''),n:/^[FCIYtn]/.test(d.g||'')?d.g:''}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const D=e.notification.data||{};const url=D.url||self.registration.scope;
  if(D.alarm){const snz=e.action==='snz'?9:0;
    const w=Promise.all([ack(D.dev,D.g,snz),closeGroup(D.g)]);
    if(e.action==='stop'||e.action==='snz'){e.waitUntil(w);return}
    e.waitUntil(w.then(()=>openApp(url)));return}
  e.waitUntil(openApp(url,D.n))});
function openApp(url,n){return self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if(c.url.startsWith(self.registration.scope)&&'focus' in c){if(n)c.postMessage({odn:n});return c.focus()}}return self.clients.openWindow(url)})}
