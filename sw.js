// Сайт без интернета: сначала сеть, а когда её нет — последняя сохранённая копия страницы.
// Поэтому обновления видны сразу. У /mind-tides/ свой такой файл, его не трогаем.
const CACHE='nd-site-v1';
const FIRST=['/','/timer/','/notes/','/now/','/path/','/path/day/','/assets/css/site.css','/assets/js/site.js','/assets/js/store.js','/assets/js/timer.js','/assets/js/notes.js','/assets/js/day.js','/favicon-32x32.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FIRST)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(self.clients.claim());});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/mind-tides/')||r.headers.has('range')) return;
  e.respondWith(fetch(r).then(res=>{
    if(res.ok&&res.type==='basic'){const copy=res.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(u.pathname,copy)));}
    return res;
  }).catch(()=>caches.open(CACHE).then(c=>c.match(u.pathname)).then(hit=>hit||Response.error())));
});
