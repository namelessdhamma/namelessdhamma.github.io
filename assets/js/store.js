// Записи дневника. Живут только в этом браузере: сервера нет, никто, кроме человека, их не видит.
window.ND=(function(){
  document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('a[href$=".ics"]')) write('nd.called',true);});
  var KEY='nd.notes';
  function read(key,empty){
    try{var v=JSON.parse(localStorage.getItem(key));return v===null?empty:v;}catch(e){return empty;}
  }
  // Возвращает false, если браузер не дал сохранить (приватный режим, нет места).
  function write(key,value){
    try{localStorage.setItem(key,JSON.stringify(value));return true;}catch(e){return false;}
  }
  function valid(n){return n&&typeof n==='object'&&typeof n.id==='string'&&!isNaN(Date.parse(n.at));}
  function clean(n){
    return {id:n.id,at:n.at,min:Number(n.min)||0,tags:(Array.isArray(n.tags)?n.tags:[]).map(String),text:String(n.text||''),next:String(n.next||'')};
  }
  // Хранилище испорчено: не читается целиком или в нём есть битые записи.
  function damaged(){
    var raw;try{raw=localStorage.getItem(KEY);}catch(e){return false;}
    if(raw===null) return false;
    var all=read(KEY,null);
    return !Array.isArray(all)||!all.every(valid);
  }
  // Перед записью поверх испорченного откладываем его в сторону, чтобы ничего не пропало молча.
  function writeNotes(all){
    if(damaged()){
      try{localStorage.setItem(KEY+'.damaged.'+Date.now(),localStorage.getItem(KEY));}catch(e){return false;}
    }
    return write(KEY,all);
  }
  function notes(){
    var all=read(KEY,[]);
    return (Array.isArray(all)?all:[]).filter(valid).map(clean).sort(function(a,b){return Date.parse(b.at)-Date.parse(a.at);});
  }
  return {
    read:read,write:write,notes:notes,damaged:damaged,
    today:function(at){var d=at?new Date(at):new Date();return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');},
    save:function(note){
      var all=notes().filter(function(n){return n.id!==note.id;});
      return writeNotes(all.concat(note));
    },
    remove:function(id){return writeNotes(notes().filter(function(n){return n.id!==id;}));},
    // Добавляет записи из копии. Уже имеющиеся не трогает. Возвращает число добавленных; -1 — не копия дневника, -2 — не сохранилось.
    merge:function(list){
      if(!Array.isArray(list)||(list.length&&!list.some(valid))) return -1;
      var mine=notes(),ids={};mine.forEach(function(n){ids[n.id]=1;});
      var fresh=list.filter(valid).map(clean).filter(function(n){return ids[n.id]?false:(ids[n.id]=1);});
      return writeNotes(mine.concat(fresh))?fresh.length:-2;
    },
    intention:function(){var n=notes().filter(function(x){return x.next;})[0];return n?n.next:'';}
  };
})();
