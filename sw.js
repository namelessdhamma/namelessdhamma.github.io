// Копия сайта на устройстве читателя. Сначала сеть, поэтому обновления видны сразу. Сеть молчит дольше WAIT или оборвалась —
// открывается сохранённая копия, а свежая докачивается к следующему разу. Незнакомая страница без сети — «Инструменты».
// Имя CACHE не меняй: со сменой имени у читателей пропадут все сохранённые страницы. У /mind-tides/ свой такой файл, его не трогаем.
const CACHE='nd-site-v3',WAIT=2500;
const FIRST=['/','/tools/','/path/','/path/day/','/articles/','/timer/','/kolokol/','/notes/','/now/','/map/','/assets/js/map.js','/assets/js/store.js','/assets/js/timer.js','/assets/js/bell.js','/assets/js/notes.js','/assets/js/day.js','/assets/js/live.js','/assets/js/fire.js','/assets/js/week.js','/assets/js/glossary.js','/assets/js/invite.js','/assets/img/citta-fire.webp','/wheel.webp','/favicon-32x32.png'];
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const good=res=>res.ok&&res.type==='basic';

// Скачать и сохранить один файл. Завис — бросаем.
async function take(c,p,cache){
  const stop=new AbortController(),t=setTimeout(()=>stop.abort(),20000);
  try{const res=await fetch(p,{cache,signal:stop.signal});if(good(res)) await c.put(p,res);}finally{clearTimeout(t);}
}
// Не скачалось что-то одно — не беда, доберёт fill.
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(FIRST.map(p=>take(c,p,'reload').catch(()=>{})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('nd-site-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});

async function answer(e,r,path){
  const c=await caches.open(CACHE),hit=await c.match(path);
  // Зависший запрос держит за собой следующие к той же странице. Поэтому, если копия есть, обрываем: 10 секунд на первый ответ, минута на всё.
  const stop=new AbortController(),load=()=>fetch(r,{cache:'no-cache',signal:stop.signal});
  let t=hit&&setTimeout(()=>stop.abort(),10000);
  const net=(hit?load():load().catch(()=>pause(600).then(load))).then(res=>{
    if(hit){clearTimeout(t);t=setTimeout(()=>stop.abort(),60000);}
    if(good(res)) e.waitUntil(c.put(path,res.clone()).catch(()=>{}));
    return res;
  });
  if(!hit) return net.catch(async()=>(r.mode==='navigate'&&await c.match('/tools/'))||Response.error());
  // Ждём страницу целиком: она может оборваться и на середине.
  const whole=net.then(async res=>{if(res.status>=500) return hit;if(good(res)) await res.clone().arrayBuffer();return res;}).catch(()=>hit).finally(()=>clearTimeout(t));
  e.waitUntil(whole);
  return Promise.race([whole,pause(WAIT).then(()=>hit)]);
}
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/mind-tides/')||r.headers.has('range')) return;
  e.respondWith(answer(e,r,u.pathname).catch(()=>fetch(r))); // хранилище сломалось — просто сеть
});

// Каждая страница просит дособрать остальное: сначала её саму и то, на что она ссылается, потом весь путь и статьи.
// По одной. Три неудачи подряд — связь плохая, продолжим в другой раз.
let filling=false;
async function fill(links){
  const c=await caches.open(CACHE);await take(c,'/sitemap.xml','no-cache');
  const all=[...(await (await c.match('/sitemap.xml')).text()).matchAll(/<loc>([^<]+)</g)].map(m=>new URL(m[1]).pathname),known=new Set(all);
  const want=new Set([...links.filter(p=>known.has(p)),...FIRST,...all.filter(p=>/^\/(start|path|articles)\//.test(p))]);
  let bad=0;
  for(const p of want) if(!await c.match(p)) try{await take(c,p,'no-cache');bad=0;}catch(err){if(++bad>2) return;}
}
self.addEventListener('message',e=>{
  if(!e.data||!e.data.fill||filling) return;
  filling=true;e.waitUntil(fill(e.data.fill).catch(()=>{}).then(()=>{filling=false;}));
});
