// Огонь читты: свита меняет цвет, сам огонь остаётся тем же.

// Живой огонь ложится поверх картинки, когда уже пошёл. Не пошёл (плохая связь, экономия трафика, просьба убрать движение) — остаётся картинка.
// .fire — круг в статье, .live-fire — карточка этой статьи на главной и в «Статьях».
// citta-fire.mp4 сам переливается цветами. citta-fire-white.mp4 — то же пламя без цвета, его красят кнопки. Кадры совпадают: 4 секунды белого — это каждые 4 секунды цветного.
(function(){
  var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)'),net=navigator.connection;
  if(!window.IntersectionObserver||(calm&&calm.matches)||(net&&net.saveData)) return;
  document.querySelectorAll('.fire,.live-fire').forEach(function(fire){
    var seen=false,flow=null,white=null;
    function add(name,cls){
      var v=document.createElement('video');
      v.muted=true;v.loop=true;v.playsInline=true;v.setAttribute('muted','');v.setAttribute('playsinline','');
      v.setAttribute('aria-hidden','true');v.tabIndex=-1;v.disablePictureInPicture=true;v.className=cls;v.src='/assets/video/'+name;
      v.addEventListener('playing',function(){
        var o=v===flow?white:flow;
        if(o&&!o.paused) v.currentTime=o.currentTime%(v.duration||4);
        v.classList.add('on');
      },{once:true});
      fire.appendChild(v);
      return v;
    }
    function run(){
      var go=seen&&!document.hidden&&!(calm&&calm.matches);
      if(go&&!flow) flow=add('citta-fire.mp4','flow');
      if(go&&!white&&fire.id==='fire-play'&&!fire.classList.contains('cycle')) white=add('citta-fire-white.mp4','white');
      [flow,white].forEach(function(v){
        if(!v) return;
        if(!go) v.pause();
        else if(v.paused){var p=v.play();if(p) p.catch(function(){});}
      });
    }
    new IntersectionObserver(function(es){seen=es[es.length-1].isIntersecting;run();},{rootMargin:'120px'}).observe(fire);
    document.addEventListener('visibilitychange',run);
    fire.addEventListener('retinue',run);
    if(calm&&calm.addEventListener) calm.addEventListener('change',function(){fire.classList.toggle('still',calm.matches);run();});
  });
})();

(function(){
  var fire=document.getElementById('fire-play');
  var caption=document.getElementById('fire-caption');
  var buttons=document.querySelectorAll('.retinue button');
  if(!fire||!buttons.length) return;
  fire.classList.add('cycle');
  buttons.forEach(function(btn){
    btn.setAttribute('aria-pressed','false');
    btn.addEventListener('click',function(){
      var on=btn.getAttribute('aria-pressed')!=='true';
      buttons.forEach(function(b){b.setAttribute('aria-pressed','false')});
      if(!on){
        fire.classList.add('cycle');
        caption.textContent='Огонь один. Выбери свиту и посмотри, каким он станет.';
        return;
      }
      btn.setAttribute('aria-pressed','true');
      fire.classList.remove('cycle');
      var d=btn.dataset;
      fire.style.setProperty('--hue',(d.hue||0)+'deg');
      fire.style.setProperty('--sep',d.sep);
      fire.style.setProperty('--sat',d.sat);
      fire.style.setProperty('--bri',d.bri);
      fire.style.setProperty('--glow',d.glow);
      caption.textContent=d.note;
      fire.dispatchEvent(new Event('retinue'));
    });
  });
})();
