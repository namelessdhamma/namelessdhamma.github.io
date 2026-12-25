// Дневник: запись, список, поиск, копия в файл и обратно.
(function(){
  var form=document.getElementById('note-form');
  if(!form) return;
  var $=function(id){return document.getElementById(id);};
  var list=$('note-list'), editing=null;
  var min=Math.min(180,Math.max(0,parseInt(new URLSearchParams(location.search).get('min'),10)||0));

  function say(t){$('note-status').textContent=t;}
  function day(iso){return new Date(iso).toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'});}
  function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;}
  function meta(n){return [day(n.at),n.min?n.min+' мин':'',n.tags.join(', ')].filter(Boolean).join(' · ');}
  function plain(n){return [meta(n),n.text,n.next?'Дальше посмотрю: '+n.next:''].filter(Boolean).join('\n');}

  // Черновик: недописанное переживает перезагрузку страницы.
  function picked(){return [].slice.call(form.querySelectorAll('[name=tag]:checked')).map(function(c){return c.value;});}
  function fill(d){
    $('note-text').value=d.text;$('note-next').value=d.next;
    form.querySelectorAll('[name=tag]').forEach(function(c){c.checked=d.tags.indexOf(c.value)>-1;});
  }
  function keep(){ND.write('nd.draft',{id:editing?editing.id:'',text:$('note-text').value,next:$('note-next').value,tags:picked()});}
  function unsaved(){
    var now=[$('note-text').value,$('note-next').value,picked().join()].join('|');
    return now!==(editing?[editing.text,editing.next,editing.tags.join()].join('|'):'||');
  }
  function drop(){return !unsaved()||confirm('Ты не сохранил то, что написал. Выбросить?');}

  function reset(){editing=null;form.reset();$('note-save').textContent='Сохранить';$('note-cancel').hidden=true;$('note-min').hidden=!min;$('note-min').textContent=min?'Сидел '+min+' мин':'';keep();}
  function edit(n){
    editing=n;fill(n);keep();
    $('note-min').hidden=true;$('note-save').textContent='Сохранить правку';$('note-cancel').hidden=false;
    $('note-text').focus();
  }
  function button(text,fn){var b=el('button','quiet',text);b.type='button';b.addEventListener('click',fn);return b;}

  function draw(){
    var all=ND.notes(), q=$('note-search').value.trim().toLowerCase();
    var found=all.filter(function(n){return plain(n).toLowerCase().indexOf(q)>-1;});
    $('note-tools').hidden=!all.length;
    list.textContent='';
    found.forEach(function(n){
      var li=el('li','note');
      li.appendChild(el('p','note-meta',meta(n)));
      if(n.text) li.appendChild(el('p','note-text',n.text));
      if(n.next) li.appendChild(el('p','note-next','Дальше посмотрю: '+n.next));
      var row=el('p','note-row');
      row.appendChild(button('Изменить',function(){if(drop()) edit(n);}));
      row.appendChild(button('Поделиться',function(){share(plain(n));}));
      row.appendChild(button('Удалить',function(){
        if(!confirm('Удалить эту запись? Вернуть её будет нельзя.')) return;
        if(!ND.remove(n.id)){say('Браузер не дал удалить.');return;}
        if(editing&&editing.id===n.id) reset();
        draw();
      }));
      li.appendChild(row);list.appendChild(li);
    });
    $('note-empty').hidden=!!found.length;
    $('note-empty').textContent=all.length?'Ничего не нашлось.':'Пока пусто. Как и должно быть до первой записи.';
    summary(all);
  }
  // Только то, что человек записал сам. Никаких оценок и «прогресса».
  function summary(all){
    var since=Date.now()-30*864e5,count={};
    all.forEach(function(n){if(Date.parse(n.at)>=since) n.tags.forEach(function(t){count[t]=(count[t]||0)+1;});});
    var top=Object.keys(count).sort(function(a,b){return count[b]-count[a];}).slice(0,3);
    $('note-summary').textContent=top.length?'За последние 30 дней заходили: '+top.map(function(t){return t+' ('+count[t]+')';}).join(', ')+'.':'';
  }
  function share(text){
    if(navigator.share){navigator.share({text:text}).catch(function(e){if(e.name!=='AbortError') say('Не получилось поделиться.');});return;}
    if(navigator.clipboard) navigator.clipboard.writeText(text).then(function(){say('Запись скопирована.');},function(){prompt('Скопируй:',text);});
    else prompt('Скопируй:',text);
  }
  function download(name,type,text){
    var a=el('a');a.href=URL.createObjectURL(new Blob([text],{type:type}));a.download=name;
    document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href);},1000);
  }

  form.addEventListener('submit',function(e){
    e.preventDefault();
    var tags=picked();
    var text=$('note-text').value.trim(),next=$('note-next').value.trim();
    if(!text&&!next&&!tags.length){say('Напиши хоть слово. «Злился на лифт» подойдёт.');return;}
    var note={id:editing?editing.id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),at:editing?editing.at:new Date().toISOString(),min:editing?editing.min:min,tags:tags,text:text,next:next};
    if(!ND.save(note)){say('Браузер не дал сохранить. Скопируй текст, чтобы не потерять. Часто дело в приватном режиме.');return;}
    if(navigator.storage&&navigator.storage.persist) navigator.storage.persist();
    if(min&&!editing){min=0;history.replaceState(null,'',location.pathname);}
    reset();$('note-search').value='';draw();say('Записано.');
  });
  $('note-cancel').addEventListener('click',function(){if(drop()){reset();say('');}});
  form.addEventListener('input',keep);
  $('note-search').addEventListener('input',draw);
  $('note-export').addEventListener('click',function(){download('nd-dnevnik.txt','text/plain;charset=utf-8',ND.notes().map(plain).join('\n\n---\n\n'));});
  $('note-backup').addEventListener('click',function(){download('nd-dnevnik.json','application/json',JSON.stringify(ND.notes(),null,1));});
  $('note-import').addEventListener('change',function(e){
    var f=e.target.files[0];if(!f) return;
    f.text().then(JSON.parse).then(function(d){
      var n=ND.merge(d);
      say(n===-1?'Это не копия дневника.':n===-2?'Браузер не дал сохранить: нет места.':'Добавлено записей: '+n+'. Те, что уже были здесь, не изменились.');draw();
    }).catch(function(){say('Этот файл не похож на копию дневника. Нужен тот, что с концом .json.');});
    e.target.value='';
  });
  window.addEventListener('storage',draw);
  var draft=ND.read('nd.draft',null);
  reset();
  if(draft&&Array.isArray(draft.tags)){
    var old=draft.id&&ND.notes().filter(function(n){return n.id===draft.id;})[0];
    if(old) edit(old);
    fill(draft);keep();
  }
  draw();
  if(ND.damaged()) say('Часть записей не читается. Мы их не сотрём, но верни дневник из копии, если она есть.');
})();
