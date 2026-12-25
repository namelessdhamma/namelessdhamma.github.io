// Небо: путь по спирали к середине, статьи — звёзды рядом со своей страницей пути. Данные — из списка на странице.
(function(){
  var list=document.getElementById('map-list'),NS='http://www.w3.org/2000/svg';
  var road=[],stars=[],by={};
  list.querySelectorAll('a[data-near]').forEach(function(a){
    var sec=a.closest('section'),n={a:a,url:a.getAttribute('href'),title:a.querySelector('b').textContent,note:a.querySelector('span').textContent,
      group:sec.dataset.name,step:sec.dataset.step,near:a.dataset.near.split(' ')};
    by[n.url]=n;(n.step?road:stars).push(n);
  });
  var seen=window.ndSeen?window.ndSeen():{};
  function el(tag,at,parent){var e=document.createElementNS(NS,tag);for(var k in at)e.setAttribute(k,at[k]);if(parent)parent.appendChild(e);return e;}
  // Равные шаги по дуге: иначе у середины звёзды слипнутся.
  var C=200,R=190,r0=66,turns=2.15,K=600,arc=[0],pts=[];
  function at(t){var r=R-(R-r0)*t,f=-Math.PI*.75+t*turns*2*Math.PI;return [C+r*Math.cos(f),C+r*Math.sin(f)];}
  for(var i=0;i<=K;i++){pts.push(at(i/K));if(i)arc.push(arc[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));}
  road.forEach(function(n,i){var want=arc[K]*i/(road.length-1),k=0;while(arc[k]<want-1e-6)k++;n.x=pts[k][0];n.y=pts[k][1];});
  var taken={};
  stars.forEach(function(n){
    var host=n.near.map(function(u){return by[u];}).filter(function(h){return h&&h.step;})[0]||road[0];
    var c=taken[host.url]=(taken[host.url]||0)+1,f=Math.atan2(host.y-C,host.x-C),d=Math.hypot(host.x-C,host.y-C)-25;
    f+=[0,.16,-.16,.3][(c-1)%4]*110/d;n.host=host;n.x=C+d*Math.cos(f);n.y=C+d*Math.sin(f);
  });
  // Соседние звёзды раздвигаем, чтобы палец попадал.
  var all=road.concat(stars);
  for(var step=0;step<60;step++) stars.forEach(function(n){all.forEach(function(m){
    if(m===n) return;var dx=n.x-m.x,dy=n.y-m.y,d=Math.hypot(dx,dy)||.01;
    if(d<21){n.x+=dx/d*(21-d)*.4;n.y+=dy/d*(21-d)*.4;}});});

  var svg=el('svg',{viewBox:'6 6 376 380','aria-hidden':'true'});
  el('path',{'class':'road',pathLength:1,d:'M'+pts.filter(function(p,i){return i%4===0;}).map(function(p){return p[0].toFixed(1)+' '+p[1].toFixed(1);}).join('L')},svg);
  var links=el('g',{'class':'links'},svg);
  stars.forEach(function(n){el('path',{'class':'thread',d:'M'+n.x+' '+n.y+'L'+n.host.x+' '+n.host.y},svg);});
  el('image',{href:'/wheel.webp',x:C-34,y:C-34,width:68,height:68,'class':'hub'},svg);
  all.forEach(function(n,i){
    var g=n.g=el('a',{href:n.url,'class':'star'+(n.step?'':' warm')+(seen[n.url]?' seen':''),tabindex:-1},svg);
    g.style.setProperty('--i',i);
    el('circle',{cx:n.x,cy:n.y,r:12,'class':'hit'},g);
    var first=n.step&&(!i||road[i-1].step!==n.step);
    el('circle',{cx:n.x,cy:n.y,r:first?8.5:n.step?4.5:3.4,'class':'dot'},g);
    if(first) el('text',{x:n.x,y:n.y+3.6},g).textContent=n.step;
  });

  var card=document.getElementById('sky-card'),now=null;
  function show(n){
    if(now===n) return;if(now) now.g.classList.remove('on');now=n;n.g.classList.add('on');
    links.textContent='';n.near.forEach(function(u){var m=by[u];if(m) el('path',{d:'M'+n.x+' '+n.y+'Q'+(n.x+m.x+C)/3+' '+(n.y+m.y+C)/3+' '+m.x+' '+m.y},links);});
    card.textContent='';
    var a=document.createElement('a'),s=document.createElement('small'),b=document.createElement('b'),p=document.createElement('span'),go=document.createElement('i');
    a.className='tile';a.href=n.url;s.textContent=(n.step?'Шаг '+n.step+' · ':'')+n.group+(seen[n.url]?' · прочитано':'');
    b.textContent=n.title;p.textContent=n.note;go.textContent='Открыть →';
    a.appendChild(n.a.querySelector('template').content.cloneNode(true));[s,b,p,go].forEach(function(x){a.appendChild(x);});card.appendChild(a);
  }
  all.forEach(function(n){
    var touch=false;
    n.g.addEventListener('pointercancel',function(){touch=false;});
    n.g.addEventListener('pointerdown',function(e){touch=e.pointerType!=='mouse'&&now!==n;});
    n.g.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse') show(n);});
    // Пальцем: первое касание показывает, второе открывает.
    n.g.addEventListener('click',function(e){if(touch){e.preventDefault();touch=false;show(n);}});
  });
  document.getElementById('sky').appendChild(svg);
  document.getElementById('sky-wrap').hidden=false;
  show(road.filter(function(n){return !seen[n.url];})[0]||road[0]);
  document.getElementById('sky-random').addEventListener('click',function(){
    var pool=all.filter(function(n){return n!==now&&!seen[n.url];});if(!pool.length) pool=all.filter(function(n){return n!==now;});
    show(pool[Math.floor(Math.random()*pool.length)]);
  });

  // Вернулись кнопкой «Назад»: отметки прочитанного могли измениться.
  window.addEventListener('pageshow',function(e){if(e.persisted) location.reload();});

  var box=document.getElementById('map-filter'),empty=document.getElementById('map-empty');
  document.getElementById('map-search').hidden=false;
  box.addEventListener('input',function(){
    var q=box.value.trim().toLowerCase().replace(/ё/g,'е'),any=false;
    list.querySelectorAll('section').forEach(function(s){
      var some=false;
      s.querySelectorAll('a').forEach(function(a){
        var hit=(a.textContent+' '+(a.dataset.find||'')).toLowerCase().replace(/ё/g,'е').indexOf(q)>=0;a.hidden=!hit;some=some||hit;
      });
      s.hidden=!some;any=any||some;
    });
    empty.hidden=any;
  });
})();
