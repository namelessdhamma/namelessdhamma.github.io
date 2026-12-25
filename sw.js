// Сайт без интернета: сначала сеть, а когда её нет — последняя сохранённая копия страницы (незнакомая страница — «Инструменты»).
// Поэтому обновления видны сразу. У /mind-tides/ свой такой файл, его не трогаем.
const CACHE='nd-site-v3';
const FIRST=['/','/timer/','/kolokol/','/notes/','/now/','/path/','/path/day/','/tools/','/map/','/assets/css/site.css','/assets/css/art.css','/assets/js/map.js','/wheel.webp','/assets/js/site.js','/assets/js/store.js','/assets/js/timer.js','/assets/js/bell.js','/assets/js/notes.js','/assets/js/day.js','/favicon-32x32.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FIRST.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('nd-site-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/mind-tides/')||r.headers.has('range')) return;
  e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{
    if(res.ok&&res.type==='basic'){const copy=res.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(u.pathname,copy)));}
    return res;
  }).catch(()=>caches.open(CACHE).then(c=>c.match(u.pathname).then(hit=>hit||(r.mode==='navigate'?c.match('/tools/'):undefined))).then(hit=>hit||Response.error())));
});
