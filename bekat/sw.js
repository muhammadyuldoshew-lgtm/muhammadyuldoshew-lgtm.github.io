// Ilova qobig'i: avval tarmoq, bo'lmasa kesh. Audio va shrift: avval kesh. Faqat /bekat/ doirasida ishlaydi.
const C = 'bekat-2', AU = 'bekat-audio-2';
const SHELL = ['./', 'css/app.css', ...['app', 'ui', 'engine', 'check', 'speech', 'ai', 'steps', 'player', 'map', 'drill'].map(f => `js/${f}.js`), ...['content', 'morph', 'drill', 'words'].map(f => `data/${f}.json`)];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(SHELL)).then(() => skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('bekat-') && x !== C && x !== AU).map(x => caches.delete(x)))).then(() => clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL('./', location).pathname)) return;
  if (/\.(mp3|woff2|png)$/.test(u.pathname)) { if (e.request.headers.has('range')) return; e.respondWith(caches.open(AU).then(async c => (await c.match(e.request)) || fetch(e.request).then(r => { if (r.ok && r.status === 200) c.put(e.request, r.clone()); return r; }))); return; }
  e.respondWith(fetch(e.request).then(r => { if (r.ok) caches.open(C).then(c => c.put(e.request, r.clone())); return r.clone(); }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
