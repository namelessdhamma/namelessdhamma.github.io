// Месяц по дням: показывает один день и помнит, где человек остановился. Календарь его не подгоняет.
(function(){
  var days=[].slice.call(document.querySelectorAll('.day'));
  if(!days.length) return;
  var $=function(id){return document.getElementById(id);},last=days.length,now=1,did=0,shown='';
  function today(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();}
  // Открыли день — значит, на сегодня не прощаемся: отметка «сделан» снимается.
  function show(n,focus){
    now=n;did=0;ND.write('nd.day',n);ND.write('nd.done',null);
    days.forEach(function(d,i){d.hidden=i!==n-1;});
    $('day-done').hidden=true;$('day-do').hidden=false;
    $('day-sit').href='/timer/?min='+days[n-1].dataset.min;
    $('day-prev').disabled=n===1;
    $('day-next').disabled=n===last;
    if(focus) days[n-1].querySelector('h2').focus();
  }
  // День сделан: сегодня больше ничего не просим, следующий откроется завтра (или по кнопке).
  function done(n,focus){
    var end=n===last,next=end?1:n+1;
    now=next;did=n;ND.write('nd.day',next);
    days.forEach(function(d){d.hidden=true;});
    $('day-do').hidden=true;$('day-done').hidden=false;
    $('day-done-title').textContent=end?'Месяц сделан':'День '+n+' сделан';
    $('day-done-next').textContent=end?'Вот это да. Теперь можно с первого дня: дыхание то же, а заметишь другое.':'Завтра: «'+days[next-1].querySelector('.tile b').textContent+'». А сегодня можно просто жить.';
    $('day-more').textContent=end?'С первого дня':'Открыть день '+next;
    $('day-prev').disabled=false;$('day-next').disabled=end;
    if(focus) $('day-done-title').focus();
  }
  $('day-ok').hidden=false;
  $('day-ok').addEventListener('click',function(){var n=now;ND.write('nd.done',{n:n,on:today()});done(n,true);});
  $('day-more').addEventListener('click',function(){show(now,true);});
  $('day-prev').addEventListener('click',function(){show(did||now-1,true);});
  $('day-next').addEventListener('click',function(){show(did?now:now+1,true);});
  $('day-nav').hidden=false;
  function open(){
    var d=ND.read('nd.done',null),n=Math.round(ND.read('nd.day',1));
    shown=today();
    if(!(n>=1&&n<=last)) n=1;
    if(d&&d.on===shown&&d.n>=1&&d.n<=last&&n===(d.n===last?1:d.n+1)) done(d.n);else show(n);
  }
  open();
  // Вкладку не закрыли, а наступило завтра.
  function wake(){if(!document.hidden&&did&&shown!==today()) open();}
  document.addEventListener('visibilitychange',wake);window.addEventListener('pageshow',wake);
})();
