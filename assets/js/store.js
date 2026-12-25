// Записи дневника. Живут только в этом браузере: сервера нет, никто, кроме человека, их не видит.
window.ND=(function(){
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
  function notes(){
    var all=read(KEY,[]);
    return (Array.isArray(all)?all:[]).filter(valid).map(clean).sort(function(a,b){return Date.parse(b.at)-Date.parse(a.at);});
  }
  return {
    read:read,write:write,notes:notes,
    save:function(note){
      var all=notes().filter(function(n){return n.id!==note.id;});
      return write(KEY,all.concat(note));
    },
    remove:function(id){return write(KEY,notes().filter(function(n){return n.id!==id;}));},
    // Добавляет записи из копии. Уже имеющиеся не трогает. Возвращает число добавленных или -1.
    merge:function(list){
      if(!Array.isArray(list)) return -1;
      var mine=notes(),ids={};mine.forEach(function(n){ids[n.id]=1;});
      var fresh=list.filter(valid).map(clean).filter(function(n){return ids[n.id]?false:(ids[n.id]=1);});
      return write(KEY,mine.concat(fresh))?fresh.length:-1;
    },
    intention:function(){var n=notes().filter(function(x){return x.next;})[0];return n?n.next:'';}
  };
})();
