// Огонь читты: свита меняет цвет, сам огонь остаётся тем же.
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
    });
  });
})();
