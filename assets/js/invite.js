// Кнопка «Отправить другу»: системное окно «поделиться», а если его нет — копирование.
(function(){
  var b=document.getElementById('invite');
  if(!b||!(navigator.share||navigator.clipboard)) return;
  var text=document.getElementById('invite-text').textContent;
  b.hidden=false;
  if(!navigator.share) b.textContent='Скопировать';
  b.addEventListener('click',function(){
    if(navigator.share){navigator.share({text:text}).catch(function(){/* человек передумал */});return;}
    navigator.clipboard.writeText(text).then(function(){b.textContent='Скопировано';},function(){prompt('Скопируй:',text);});
  });
})();
