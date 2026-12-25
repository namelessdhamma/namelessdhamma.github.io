// Поиск по глоссарию: по русскому слову, пали (с диакритикой и без) и описанию.
(function(){
  var input=document.getElementById('term-filter');
  if(!input) return;
  var empty=document.getElementById('filter-empty');
  var norm=function(t){return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ё/g,'е');};
  var terms=[].slice.call(document.querySelectorAll('.term'));
  terms.forEach(function(el){el.dataset.q=norm(el.textContent);});
  var groups=[].slice.call(document.querySelectorAll('.term-group'));
  input.addEventListener('input',function(){
    var q=norm(input.value.trim()), shown=0;
    terms.forEach(function(el){var ok=!q||el.dataset.q.indexOf(q)>-1;el.hidden=!ok;if(ok)shown++;});
    groups.forEach(function(g){g.hidden=!!q&&!g.querySelector('.term:not([hidden])');});
    empty.hidden=shown>0;
  });
})();
