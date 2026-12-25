// Неделя: помнит, какие дни сделаны, и открывает следующий. Следующий можно и сегодня: это не экзамен.
(function(){
  var box=document.getElementById('week');if(!box) return;
  var KEY='nd.week.'+box.dataset.week,days=[].slice.call(box.querySelectorAll('details')),done=document.getElementById('week-done');
  var n=Math.round(ND.read(KEY,0));if(!(n>=0&&n<=days.length)) n=0;
  function draw(){
    days.forEach(function(d,i){
      d.classList.toggle('did',i<n);d.open=i===n;
      var b=d.querySelector('button');b.hidden=false;b.textContent=i<n?'Вернуться к этому дню':'Сделано';
    });
    done.hidden=!n;
    done.textContent=n===days.length?'Неделя прожита. Беда, может, и не ушла, зато теперь вы знакомы.':n?'День '+n+' сделан. Следующий лучше завтра.':'';
  }
  days.forEach(function(d,i){d.querySelector('button').addEventListener('click',function(){
    n=i<n?i:i+1;ND.write(KEY,n);draw();
    var next=days[Math.min(n,days.length-1)].querySelector('summary');next.focus({preventScroll:true});
  });});
  draw();
})();
