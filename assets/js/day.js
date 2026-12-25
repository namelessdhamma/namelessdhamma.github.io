// Месяц по дням: показывает один день и помнит, где человек остановился. Календарь его не подгоняет.
(function(){
  var days=[].slice.call(document.querySelectorAll('.day'));
  if(!days.length) return;
  var nav=document.getElementById('day-nav'),now=ND.read('nd.day',1);
  if(!(now>=1&&now<=days.length)) now=1;
  function show(n,focus){
    now=n;ND.write('nd.day',n);
    days.forEach(function(d,i){d.hidden=i!==n-1;});
    document.getElementById('day-prev').disabled=n===1;
    document.getElementById('day-next').disabled=n===days.length;
    if(focus) days[n-1].querySelector('h2').focus();
  }
  document.getElementById('day-prev').addEventListener('click',function(){show(now-1,true);});
  document.getElementById('day-next').addEventListener('click',function(){show(now+1,true);});
  nav.hidden=false;show(Math.round(now));
})();
