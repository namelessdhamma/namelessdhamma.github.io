// Общий колокол: 8:00 и 21:00 по Москве, это 5:00 и 18:00 по Гринвичу. Сервера нет — у всех просто одни и те же часы.
(function(){
  var $=function(id){return document.getElementById(id);},HOURS=[5,18],MIN=60000,LONG=10,EARLY=10,LATE=9,at=0;
  // Ближайший колокол; только что начавшийся тоже годится, к нему можно подсесть.
  function next(now){
    var d=new Date(now),day=Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()),t=[];
    [0,1].forEach(function(k){HOURS.forEach(function(h){t.push(day+k*864e5+h*36e5);});});
    return t.filter(function(x){return x+LATE*MIN>now;})[0];
  }
  function span(ms){var m=Math.max(1,Math.ceil(ms/MIN)),h=Math.floor(m/60);return (h?h+'\u00a0ч ':'')+(m%60||!h?m%60+'\u00a0мин':'').trim();}
  function draw(){
    var now=Date.now(),wait,when,same;
    at=next(now);wait=at-now;when=new Date(at);same=when.toDateString()===new Date(now).toDateString();
    var clock=when.toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'}),near=wait<=EARLY*MIN;
    var text=wait<=0?'Колокол уже был. Осталось '+span(at+LONG*MIN-now)+', можно подсесть.':near?'Начнём через '+span(wait)+'.':'Ближайший у тебя '+(same?'сегодня':'завтра')+' в '+clock+', через '+span(wait)+'.';
    if($('bell-when').textContent!==text) $('bell-when').textContent=text;
    $('bell-go').hidden=!near;$('bell-far').hidden=near;$('bell-go').textContent=wait<=0?'Подсесть':'Сесть со всеми';
  }
  $('bell-go').addEventListener('click',function(){ND.sit(at,LONG);});
  draw();setInterval(draw,1000);
  document.addEventListener('visibilitychange',draw);
})();
