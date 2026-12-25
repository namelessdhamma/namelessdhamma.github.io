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
// Чтобы таймер, дневник и прочитанные статьи открывались без интернета.
if('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(function(e){console.warn('Без офлайна:',e);});
