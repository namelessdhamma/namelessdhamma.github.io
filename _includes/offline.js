// Чтобы сайт открывался с устройства, когда связь плохая или её нет: sw.js. Экономишь трафик — лишнего не качаем.
if('serviceWorker' in navigator){
  navigator.serviceWorker.register('/sw.js').catch(function(e){console.warn('Без офлайна:',e);});
  if(!(navigator.connection&&navigator.connection.saveData)) window.addEventListener('load',function(){setTimeout(function(){
    var links=[location].concat([].slice.call(document.links)).filter(function(a){return a.origin===location.origin;}).map(function(a){return a.pathname;});
    navigator.serviceWorker.ready.then(function(r){r.active.postMessage({fill:links});});
  },1000);});
}
