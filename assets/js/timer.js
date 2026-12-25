// Таймер сидения. Время считаем по часам, а не по тикам: если телефон притормозил страницу, счёт не собьётся.
(function(){
  var root=document.getElementById('timer');
  if(!root) return;
  var $=function(id){return document.getElementById(id);};
  var minutes=ND.read('nd.minutes',10), endAt=0, startedAt=0, tick=null, lock=null, ctx=null, bells=[], firstAt=0, bellAt=0, came=0, query=new URLSearchParams(location.search);
  if(!(minutes>=1&&minutes<=180)) minutes=10;
  var own=$('t-own'),mid=$('t-half'); // на /kolokol/ выбора нет: десять минут для всех

  function show(name){
    ['setup','run','done'].forEach(function(s){$('t-'+s).hidden=s!==name;});
    document.body.classList.toggle('sitting',name==='run');
  }
  function choose(m){
    minutes=m;
    root.querySelectorAll('[data-min]').forEach(function(b){b.setAttribute('aria-pressed',String(Number(b.dataset.min)===m));});
    if(own) own.value=m;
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
      bells.push({o:o,at:at});
    });
  }
  // Снимает колокола; later — только те, что ещё не ударили: звучащий пусть догаснет.
  function hush(later){bells=bells.filter(function(b){if(later&&b.at<=ctx.currentTime) return true;try{b.o.stop();}catch(e){}});}
  // Ставит колокола на оставшееся время. Вызывается и после пробуждения телефона: часы звука во сне стоят.
  function sound(first){
    var A=window.AudioContext||window.webkitAudioContext;
    if(!A) return;
    if(navigator.audioSession) navigator.audioSession.type='playback';
    ctx=ctx||new A();
    ctx.resume();
    hush(true);
    $('t-mute').hidden=true;
    var now=Date.now(),half=(startedAt+endAt)/2;
    // Первый колокол: сейчас, в свой час или, если телефон его проспал, сразу после пробуждения.
    if(startedAt>now||first||ctx.currentTime<firstAt-1){firstAt=ctx.currentTime+Math.max(.05,(startedAt-now)/1000);ring(firstAt);}
    if(mid&&mid.checked&&half>now) ring(ctx.currentTime+(half-now)/1000);
    bellAt=ctx.currentTime+(endAt-now)/1000;
    ring(bellAt);
  }

  function awake(){
    if(!navigator.wakeLock||lock) return;
    navigator.wakeLock.request('screen').then(function(l){
      if(!tick){l.release();return;}
      lock=l;l.addEventListener('release',function(){lock=null;});
    },function(){/* не дали держать экран: предупреждение об этом есть на странице */});
  }
  function stop(){ND.write('nd.sit',null);clearInterval(tick);tick=null;if(lock) lock.release();}

  function draw(){
    var left=endAt-Date.now(),wait=startedAt-Date.now();
    if(left<=0){finish();return;}
    var s=Math.ceil((wait>0?wait:left)/1000);
    $('t-left').textContent=(wait>0?$('t-left').dataset.w:'')+(s>60?Math.ceil(s/60)+$('t-left').dataset.m:s+$('t-left').dataset.s);
  }
  function start(){
    choose(Math.min(180,Math.max(1,Math.round(Number(own.value))||10)));
    ND.write('nd.minutes',minutes);
    ND.sit(Date.now(),minutes);
  }
  // Общий колокол начинает сидение в свой час: from может быть и впереди, и уже позади.
  ND.sit=function(from,min){
    minutes=min;startedAt=from;endAt=from+min*60000;came=Math.max(from,Date.now());
    ND.write('nd.sit',{from:startedAt,to:endAt,came:came,half:!!(mid&&mid.checked),day:sitDay()});
    sound(true);run();
  };
  function run(){clearInterval(tick);tick=setInterval(draw,500);awake();show('run');draw();}
  // Страницу перезагрузили посреди сидения — продолжаем. Звук браузер разрешит только после касания.
  function resume(){
    var s=ND.read('nd.sit',null);
    if(!s||!(s.to>s.from)||Date.now()-s.to>36e5) return;
    // Срок вышел, пока страницы не было: досидел ли человек, мы не знаем, и день не отмечаем.
    if(Date.now()>s.to) ND.write('nd.sit',Object.assign(s,{late:true}));
    startedAt=s.from;endAt=s.to;came=s.came||s.from;choose(Math.round((s.to-s.from)/60000));if(mid) mid.checked=!!s.half;
    run();$('t-mute').hidden=!tick;
    ['pointerdown','keydown'].forEach(function(e){document.addEventListener(e,function(){if(tick&&!ctx) sound(false);},{once:true});});
  }
  function finish(){
    var s=ND.read('nd.sit',null);
    stop();
    // Звук спал вместе с телефоном и не дошёл до конца — звоним сейчас.
    if(ctx&&ctx.currentTime<bellAt-1){hush();ctx.resume();ring(ctx.currentTime+.05);}
    if(s&&!s.late) day(s.day);
    end(Math.round((endAt-came)/60000));
  }
  // Месяц, дневник и напоминание есть только у русской страницы; у /en/timer/ — один таймер.
  var month=$('t-day'),titles=month?month.dataset.titles.split('|'):[];
  function mine(){var n=Math.round(ND.read('nd.day',0));return n>=1&&n<=titles.length?n:0;} // 0 — месяц ещё не начат
  // Какой день месяца отметит это сидение: у новичка первый, у пришедшего из «День за днём» — тот самый, у остальных никакой.
  function sitDay(){
    var n=mine(),d=Number(query.get('day'));
    return !month?0:!n?1:d===n?d:0;
  }
  function day(n){
    var was=ND.read('nd.done',null),on=ND.today(startedAt),end=n===titles.length;
    if(!month||!n||(mine()||1)!==n||(was&&was.on===on)) return;
    ND.write('nd.done',{n:n,on:on});ND.write('nd.day',end?1:n+1);
    month.textContent=end?'Два месяца сделаны. Вот это да.':(n===1?'Это был первый день из тридцати.':n===30?'Месяц сделан. Вот это да.':'День '+n+' сделан.')+' Завтра: «'+titles[n]+'».';
    month.hidden=false;
  }
  function end(sat){
    if(month){
      $('t-note').href=$('t-note').dataset.href+(sat?'?min='+sat:'');
      $('t-remind').hidden=ND.read('nd.called',false); // напоминание уже стоит — не предлагаем
    }
    show('done');$('t-done-title').focus();
  }

  root.querySelectorAll('[data-min]').forEach(function(b){b.addEventListener('click',function(){choose(Number(b.dataset.min));});});
  if(own) $('t-start').addEventListener('click',start);
  $('t-again').addEventListener('click',function(){hush();if(month) month.hidden=true;show('setup');});
  $('t-stop').addEventListener('click',function(){stop();hush();if(Date.now()<startedAt) show('setup');else{
    end(Math.max(0,Math.floor((Date.now()-came)/60000)));
    var was=ND.read('nd.done',null);
    if(month&&sitDay()&&!(was&&was.on===ND.today())){month.textContent='Закончил раньше, бывает. День не отмечен, он подождёт.';month.hidden=false;}
  }});
  document.addEventListener('visibilitychange',function(){if(!document.hidden&&tick){draw();if(tick){awake();if(ctx) sound(false);}}});

  var next=ND.intention();
  if(next&&$('t-intent')){$('t-intent').hidden=false;$('t-intent-text').textContent=next;}
  if(own) own.addEventListener('input',function(){root.querySelectorAll('[data-min]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.min===own.value));});});
  // «День за днём» присылает сюда минуты этого дня: /timer/?min=5
  var ask=Number(query.get('min'));
  choose(ask>=1&&ask<=180?Math.round(ask):minutes);
  resume();
})();
