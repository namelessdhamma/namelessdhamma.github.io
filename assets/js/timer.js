// Таймер сидения. Время считаем по часам, а не по тикам: если телефон притормозил страницу, счёт не собьётся.
(function(){
  var root=document.getElementById('timer');
  if(!root) return;
  var $=function(id){return document.getElementById(id);};
  var minutes=ND.read('nd.minutes',10), endAt=0, startedAt=0, tick=null, lock=null, ctx=null, bells=[], bellAt=0;
  if(!(minutes>=1&&minutes<=180)) minutes=10;

  function show(name){
    ['setup','run','done'].forEach(function(s){$('t-'+s).hidden=s!==name;});
    document.body.classList.toggle('sitting',name==='run');
  }
  function choose(m){
    minutes=m;
    root.querySelectorAll('[data-min]').forEach(function(b){b.setAttribute('aria-pressed',String(Number(b.dataset.min)===m));});
    $('t-own').value=m;
  }

  // Колокол: несколько тонов, которые медленно гаснут.
  function ring(at){
    [[196,.5,7],[392,.22,5],[541,.16,4],[1058,.06,2]].forEach(function(p){
      var o=ctx.createOscillator(),g=ctx.createGain();
      o.frequency.value=p[0];
      g.gain.setValueAtTime(0,at);
      g.gain.linearRampToValueAtTime(p[1],at+.012);
      g.gain.exponentialRampToValueAtTime(.0001,at+p[2]);
      o.connect(g);g.connect(ctx.destination);
      o.start(at);o.stop(at+p[2]);
      bells.push(o);
    });
  }
  function hush(){bells.forEach(function(o){try{o.stop();}catch(e){}});bells=[];}
  function sound(){
    var A=window.AudioContext||window.webkitAudioContext;
    if(!A) return;
    ctx=ctx||new A();
    ctx.resume();
    hush();
    ring(ctx.currentTime+.05);
    if($('t-half').checked) ring(ctx.currentTime+minutes*30);
    bellAt=ctx.currentTime+minutes*60;
    ring(bellAt);
  }

  function awake(){
    if(!navigator.wakeLock||lock) return;
    navigator.wakeLock.request('screen').then(function(l){
      if(!tick){l.release();return;}
      lock=l;l.addEventListener('release',function(){lock=null;});
    },function(){/* не дали держать экран: предупреждение об этом есть на странице */});
  }
  function stop(){clearInterval(tick);tick=null;if(lock) lock.release();}

  function draw(){
    var left=endAt-Date.now();
    if(left<=0){finish();return;}
    var s=Math.ceil(left/1000);
    $('t-left').textContent=s>60?Math.ceil(s/60)+' мин':s+' с';
  }
  function start(){
    choose(Math.min(180,Math.max(1,Math.round(Number($('t-own').value))||10)));
    ND.write('nd.minutes',minutes);
    startedAt=Date.now();endAt=startedAt+minutes*60000;
    sound();
    clearInterval(tick);tick=setInterval(draw,500);
    awake();show('run');draw();
  }
  function finish(){
    stop();
    // Звук спал вместе с телефоном и не дошёл до конца — звоним сейчас.
    if(ctx&&ctx.currentTime<bellAt-1){hush();ctx.resume();ring(ctx.currentTime+.05);}
    end(minutes);
  }
  function end(sat){
    $('t-note').href=$('t-note').dataset.href+(sat?'?min='+sat:'');
    show('done');$('t-done-title').focus();
  }

  root.querySelectorAll('[data-min]').forEach(function(b){b.addEventListener('click',function(){choose(Number(b.dataset.min));});});
  $('t-start').addEventListener('click',start);
  $('t-again').addEventListener('click',function(){hush();show('setup');});
  $('t-stop').addEventListener('click',function(){stop();hush();end(Math.floor((Date.now()-startedAt)/60000));});
  document.addEventListener('visibilitychange',function(){if(!document.hidden&&tick){draw();if(tick) awake();}});

  var next=ND.intention();
  if(next){$('t-intent').hidden=false;$('t-intent-text').textContent=next;}
  choose(minutes);
})();
