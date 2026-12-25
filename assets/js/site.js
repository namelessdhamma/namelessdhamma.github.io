// Общие мелочи: полоса чтения и копирование ссылки.
(function(){
  var bar=document.getElementById('progress-bar');
  if(bar){
    var art=document.querySelector('.article'), tick=false;
    var upd=function(){
      var r=art.getBoundingClientRect(), h=r.height-window.innerHeight;
      var p=h>0?Math.min(1,Math.max(0,-r.top/h)):1;
      bar.style.transform='scaleX('+p+')'; tick=false;
    };
    window.addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(upd);}},{passive:true});
    upd();
  }
  document.querySelectorAll('.copy-link').forEach(function(b){
    b.addEventListener('click',function(){
      var done=function(){var t=b.textContent;b.textContent='Ссылка скопирована';setTimeout(function(){b.textContent=t;},1800);};
      if(navigator.clipboard){navigator.clipboard.writeText(b.dataset.url).then(done,function(){prompt('Ссылка:',b.dataset.url);});}
      else{prompt('Ссылка:',b.dataset.url);}
    });
  });
})();
// Что прочитано. Живёт только в этом браузере.
window.ndSeen=function(){try{return JSON.parse(localStorage.getItem('nd.seen'))||{};}catch(e){return {};}};
(function(){
  var art=document.querySelector('.article'),here=location.pathname;
  if(art&&window.IntersectionObserver){
    var end=document.querySelector('.step-nav');
    if(end) new IntersectionObserver(function(es,o){
      if(!es.some(function(e){return e.isIntersecting;})) return;
      o.disconnect();var s=window.ndSeen();s[here]=1;try{localStorage.setItem('nd.seen',JSON.stringify(s));}catch(e){}
    }).observe(end);
  }
  // Длинные полки «Статей»: сначала несколько, остальное по кнопке.
  document.querySelectorAll('.shelf[data-short]').forEach(function(s){
    var n=s.querySelectorAll('.tile').length,b=document.createElement('button');if(n<9) return;
    b.type='button';b.className='btn';b.textContent='Показать все · '+n;s.classList.add('short');
    b.addEventListener('click',function(){
      var next=[].slice.call(s.querySelectorAll('.tile')).filter(function(a){return !a.offsetParent;})[0];
      s.classList.remove('short');b.remove();if(next) next.focus({preventScroll:true});
    });
    s.appendChild(b);
  });
  // «Наугад»: случайная статья, сначала из непрочитанных.
  var any=document.getElementById('any');
  if(any){
    any.hidden=false;
    any.addEventListener('click',function(){
      var seen=window.ndSeen(),all=[].slice.call(document.querySelectorAll('.shelf a.tile')),fresh=all.filter(function(a){return !seen[a.pathname];}),from=fresh.length?fresh:all;
      location.href=from[Math.floor(Math.random()*from.length)].href;
    });
  }
  function mark(){
    var seen=window.ndSeen(),bar=document.getElementById('path-progress');
    document.querySelectorAll('a.tile').forEach(function(a){if(seen[a.pathname]) a.classList.add('seen');});
    if(!bar) return;
    var all=[].slice.call(document.querySelectorAll('.route a.tile')),next=all.filter(function(a){return !seen[a.pathname];})[0],n=all.filter(function(a){return seen[a.pathname];}).length;
    if(n){
      bar.hidden=false;bar.textContent='Пройдено '+n+' из '+all.length+'. ';
      if(next){var l=document.createElement('a');l.href=next.href;l.textContent='Дальше: '+next.querySelector('b').textContent;bar.appendChild(l);}
    }
  }
  mark();
  // Рисунок с плитки перелетает в открытую статью (где браузер умеет).
  function calm(){document.querySelectorAll('.art').forEach(function(s){s.style.viewTransitionName='';});}
  document.addEventListener('click',function(e){
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey) return;
    var a=e.target.closest&&e.target.closest('a.tile'),svg=a&&a.querySelector('.art'),hero=document.querySelector('.article>.art');
    if(svg){calm();if(hero) hero.style.viewTransitionName='none';svg.style.viewTransitionName='hero-art';}
  });
  window.addEventListener('pageshow',function(e){if(e.persisted){calm();mark();}});
})();
// Чтобы таймер, дневник и прочитанные статьи открывались без интернета.
if('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(function(e){console.warn('Без офлайна:',e);});
