// node _tools/offline.js <собранный сайт>: что видит читатель, когда связь зависает, рвётся или сайт обновился.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const ROOT=process.argv[2],T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.xml':'text/xml'};
let mode='ok',extra='',drop=0,bad='',stuck='',slow=0,srvTag='';
const srv=http.createServer((q,s)=>{
  let p=decodeURIComponent(q.url.split('?')[0]);
  if(mode==='onlysw'&&p!=='/sw.js') return q.socket.destroy(); // дошёл только новый sw.js
  if(mode==='hang'||(stuck&&p.includes(stuck))) return;                       // соединение есть, ответа нет
  if(mode==='cut'||(bad&&p.includes(bad))||(drop>0&&p.startsWith('/articles/')&&drop--)) return q.socket.destroy();
  let f=path.join(ROOT,p);if(p.endsWith('/')) f+='index.html';
  if(p==='/sw.js'&&srvTag){s.writeHead(200,{'content-type':T['.js']});return s.end(fs.readFileSync(f)+srvTag);}
  if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end('нет');}
  let b=fs.readFileSync(f);if(extra&&f.endsWith('.html')) b=Buffer.from(b.toString().replace('</h1>',extra+'</h1>'));
  s.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});
  if(mode==='half'&&f.endsWith('.html')) return s.write(b.subarray(0,b.length/2)); // начало пришло, дальше тишина
  if(mode==='torn'&&f.endsWith('.html')){s.write(b.subarray(0,b.length*.6));return setTimeout(()=>q.socket.destroy(),150);} // обрыв на середине
  if(slow&&f.endsWith('.html')){s.write(b.subarray(0,500));return setTimeout(()=>s.end(b.subarray(500)),slow);} // медленно, но идёт
  s.end(b);
});
let fails=0;const ok=(c,t,x='')=>{console.log(c?'ok  ':'НЕТ ',t,x);if(!c) fails++;};
(async()=>{
  await new Promise(r=>srv.listen(0,r));const U='http://localhost:'+srv.address().port,b=await chromium.launch();
  const start=async()=>{const c=await b.newContext({viewport:{width:390,height:844}}),p=await c.newPage();return {c,p};};
  const h1=p=>p.locator('h1').first().textContent({timeout:9000}).catch(()=>'пусто');
  const go=async(p,u)=>{const t=Date.now();await p.goto(U+u,{waitUntil:'commit',timeout:12000}).catch(()=>{});const h=await h1(p);return {h,ms:Date.now()-t};};
  const count=p=>p.evaluate(async()=>(await (await caches.open((await caches.keys()).find(k=>k.startsWith('nd-site-')))).keys()).length);
  const kept=async(p,u)=>{for(let i=0;i<30;i++){if(await p.evaluate(async u=>!!await caches.match(u),u)) return;await p.waitForTimeout(300);}console.log('     не дождались в копии:',u);};
  const {c,p}=await start();
  bad='wheel.webp';await p.goto(U+'/articles/luzha/');bad='';
  ok(await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true)),'копия включилась, хотя один файл не скачался');
  let n=0,prev=-1;for(let i=0;i<40&&(n<130||n!==prev);i++){prev=n;await p.waitForTimeout(700);n=await count(p);}
  ok(n>120,'остальные статьи сохранились сами',n);
  let r=await go(p,'/articles/voda/');ok(/чаш/.test(r.h)&&r.ms<1500,'обычная связь: сразу с сети',r.ms+' мс');
  extra=' НОВОЕ';r=await go(p,'/articles/voda/');ok(/НОВОЕ/.test(r.h),'статью обновили: новая версия видна сразу');
  mode='hang';r=await go(p,'/articles/voda/');ok(/НОВОЕ/.test(r.h)&&r.ms<4000,'связь зависла: открылась копия',r.ms+' мс');
  r=await go(p,'/articles/korm/');ok(/кормит/.test(r.h)&&r.ms<4000,'связь зависла: открылась статья, где ещё не были',r.ms+' мс');
  mode='half';r=await go(p,'/articles/korm/');await p.waitForTimeout(3000);ok(await p.locator('footer').count()>0,'страница оборвалась на середине: видна целиком',r.ms+' мс');
  mode='torn';r=await go(p,'/articles/ok/');ok(/Ок/.test(r.h)&&await p.locator('footer').count()>0,'соединение оборвали на середине: страница целая',r.ms+' мс');
  mode='cut';r=await go(p,'/path/weather/');ok(/погода/.test(r.h)&&r.ms<3000,'связь рвётся: открылась копия',r.ms+' мс');
  r=await go(p,'/en/');ok(r.h!=='пусто','незнакомая страница без связи: не пустой экран',r.h);
  mode='ok';extra=' ЕЩЁ НОВЕЕ';await p.waitForTimeout(8000);r=await go(p,'/articles/korm/');ok(/ЕЩЁ НОВЕЕ/.test(r.h),'связь вернулась: свежая версия');
  extra='';
  const q=await start();await q.p.goto(U+'/');await q.p.evaluate(()=>navigator.serviceWorker.ready);ok(true,'на главной копия тоже включается');
  await q.p.evaluate(async()=>{for(const k of await caches.keys()) await (await caches.open(k)).delete('/articles/slon/');});
  await q.p.reload();drop=1;r=await go(q.p,'/articles/slon/');ok(/Слон/.test(r.h)&&drop===0,'первая попытка сорвалась: вторая удалась',r.ms+' мс');
  // обновление, когда из всего сайта дошёл только новый sw.js
  {const {p}=await start();await p.goto(U+'/articles/slon/');await p.evaluate(()=>navigator.serviceWorker.ready);await kept(p,'/articles/slon/');
   const was=await count(p);mode='onlysw';srvTag=' // новее';
   await p.evaluate(async()=>{const g=await navigator.serviceWorker.ready;await g.update();await new Promise(r=>setTimeout(r,2500));});
   ok(await count(p)>=was,'новый sw.js при мёртвой связи не стёр сохранённое',was+' → '+await count(p));
   r=await go(p,'/articles/slon/');ok(/Слон/.test(r.h),'и прочитанная статья открывается');mode='ok';}
  {const {p}=await start();stuck='wheel.webp';const t0=Date.now();await p.goto(U+'/articles/voda/');await p.evaluate(()=>navigator.serviceWorker.ready);
   ok(Date.now()-t0<25000,'один файл завис: копия всё равно включилась',Math.round((Date.now()-t0)/1000)+' с');stuck='';
   await kept(p,'/articles/voda/');
   await p.goto(U+'/articles/voda/');slow=12000;extra=' СВЕЖЕЕ';await p.goto(U+'/articles/voda/');await p.waitForTimeout(11000);slow=0;extra='';mode='cut';
   r=await go(p,'/articles/voda/');ok(/СВЕЖЕЕ/.test(r.h),'страница шла 12 секунд: новая версия всё же сохранилась');mode='ok';}
  // Самый первый визит: страница пришла, а всё остальное нет
  const z=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'}),zp=await z.newPage();bad='assets/';await zp.goto(U+'/articles/luzha/');bad='';
  ok(await zp.evaluate(()=>getComputedStyle(document.body).backgroundColor==='rgb(0, 0, 0)'&&document.querySelector('.article .art')!==null),'первый визит: одного файла хватает на текст, рисунок и оформление');
  await b.close();srv.closeAllConnections();srv.close();console.log(fails?'ПРОВАЛОВ '+fails:'ВСЁ ПРОШЛО');process.exit(fails?1:0);
})();
