// Месяц по дням: показывает один день и помнит, где человек остановился. Календарь его не подгоняет.
(function(){
  var days=[].slice.call(document.querySelectorAll('.day'));
  if(!days.length) return;
  var $=function(id){return document.getElementById(id);},last=days.length,now=1,did=0,shown='';
  // Открыли день — значит, на сегодня не прощаемся: отметка «сделан» снимается.
  function show(n,focus){
    now=n;did=0;ND.write('nd.day',n);ND.write('nd.done',null);
    days.forEach(function(d,i){d.hidden=i!==n-1;});
    $('day-done').hidden=true;$('day-do').hidden=false;
    $('day-sit').href='/timer/?day='+n+'&min='+days[n-1].dataset.min;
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
    $('day-done-title').textContent=end?'Два месяца сделаны':n===30?'Месяц сделан':'День '+n+' сделан';
    $('day-done-next').textContent=end?'Вот это да. Дальше расписание не нужно: пятнадцать минут у тебя уже есть. А захочется снова за руку, начни с первого дня.':(n===30?'Вот это да. Дальше второй месяц: про сердце, про людей и про ум поближе. ':'')+'Завтра: «'+days[next-1].querySelector('.tile b').textContent+'». А сегодня можно просто жить.';
    $('day-more').textContent=end?'С первого дня':'Открыть день '+next;
    $('day-prev').disabled=false;$('day-next').disabled=end;
    if(focus) $('day-done-title').focus();
  }
  $('day-ok').hidden=false;
  $('day-ok').addEventListener('click',function(){var n=now;ND.write('nd.done',{n:n,on:ND.today()});done(n,true);});
  $('day-more').addEventListener('click',function(){show(now,true);});
  $('day-prev').addEventListener('click',function(){show(did||now-1,true);});
  $('day-next').addEventListener('click',function(){show(did?now:now+1,true);});
  $('day-nav').hidden=false;
  function open(){
    var d=ND.read('nd.done',null),n=Math.round(ND.read('nd.day',1));
    shown=ND.today();
    if(!(n>=1&&n<=last)) n=1;
    if(d&&d.on===shown&&d.n>=1&&d.n<=last&&n===(d.n===last?1:d.n+1)) done(d.n);else show(n);
  }
  // Ссылка вида /path/day/#day-31 открывает этот день. Решётку убираем, чтобы обновление страницы не возвращало назад.
  function asked(){
    var ask=/^#day-(\d+)$/.exec(location.hash);
    if(!ask||ask[1]<1||ask[1]>last) return false;
    show(Number(ask[1]));shown=ND.today();history.replaceState(null,'',location.pathname);window.scrollTo(0,0);return true;
  }
  window.addEventListener('hashchange',asked);
  if(!asked()) open();
  // Вкладку не закрыли, а наступило завтра.
  function wake(){if(!document.hidden&&did&&shown!==ND.today()) open();}
  document.addEventListener('visibilitychange',wake);window.addEventListener('pageshow',wake);
})();
