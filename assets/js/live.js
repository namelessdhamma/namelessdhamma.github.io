// Живые опыты в статьях: <div class="live" data-live="breath|water|salt|bell|turtle|seam" hidden></div>. Без скриптов их просто не видно.
(function(){
  var still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,WARM='#ffc58a';
  function el(tag,cls,text){var e=document.createElement(tag);if(cls) e.className=cls;if(text) e.textContent=text;return e;}
  // Холст с полем 320×180, резкий на любом экране. draw(c, t) зовём, только пока его видно; t — секунды.
  // Кто просил меньше движения, видит неподвижный кадр. always — движение делает сам человек, его оставляем.
  // draw вернул false — кадр замер, рисовать дальше незачем, пока не позовут wake.
  function stage(box,draw,always){
    var cv=el('canvas');cv.setAttribute('aria-hidden','true');box.appendChild(cv);
    var c=cv.getContext('2d'),on=false,id=0;
    function size(){var k=Math.min(2,window.devicePixelRatio||1)*(cv.clientWidth||320)/320;cv.width=Math.round(320*k);cv.height=Math.round(180*k);}
    function paint(ms){var more;c.setTransform(cv.width/320,0,0,cv.height/180,0,0);c.clearRect(0,0,320,180);c.lineWidth=2;c.lineCap=c.lineJoin='round';c.globalAlpha=1;more=draw(c,still&&!always?0:ms/1000);return more!==false;}
    function loop(ms){id=0;if(!on) return;if(paint(ms)&&(!still||always)) id=requestAnimationFrame(loop);}
    function wake(){if(on&&!id) id=requestAnimationFrame(loop);}
    if(window.ResizeObserver) new ResizeObserver(function(){size();wake();}).observe(cv);else size();
    if(window.IntersectionObserver) new IntersectionObserver(function(es){on=es[es.length-1].isIntersecting;wake();}).observe(cv);else{on=true;wake();}
    return wake;
  }
  function words(box,text){var p=el('p','live-say',text);p.setAttribute('aria-live','polite');box.appendChild(p);return p;}
  function choice(box,label,names,pick){
    var row=el('div','live-row');row.setAttribute('role','group');row.setAttribute('aria-label',label);
    var bs=names.map(function(n,i){var b=el('button','quiet',n);b.type='button';b.addEventListener('click',function(){set(i);});row.appendChild(b);return b;});
    function set(i){bs.forEach(function(b,j){b.setAttribute('aria-pressed',String(i===j));});pick(i);}
    box.appendChild(row);set(0);
  }
  var kinds={
    // Пять чаш: лицо в воде. Пятно на носу видно только в чистой.
    water:function(box){
      var now=0,wake=stage(box,draw),say=words(box);
      var bub=[],weed=[],i;
      for(i=0;i<26;i++) bub.push([Math.random()*6.28,Math.sqrt(Math.random())*66,Math.random(),2+Math.random()*5]);
      for(i=0;i<46;i++) weed.push([i*2.4,Math.sqrt((i+.5)/46)*68,7+Math.random()*4,Math.random()*6.28]);
      var face=document.createElement('canvas');face.width=face.height=320;
      (function(){var f=face.getContext('2d');f.scale(2,2);f.translate(80,80);f.lineWidth=2.4;f.lineCap='round';f.strokeStyle='#fff';
        f.beginPath();f.ellipse(0,0,38,48,0,0,6.3);f.stroke();
        f.beginPath();f.arc(-14,-10,2.6,0,6.3);f.arc(14,-10,2.6,0,6.3);f.fillStyle='#fff';f.fill();
        f.beginPath();f.moveTo(-20,-19);f.quadraticCurveTo(-14,-23,-8,-19);f.moveTo(8,-19);f.quadraticCurveTo(14,-23,20,-19);f.moveTo(0,-6);f.quadraticCurveTo(-8,10,2,10);f.moveTo(-11,25);f.quadraticCurveTo(0,31,11,24);f.stroke();
        f.beginPath();f.arc(-1,7,3.4,0,6.3);f.fillStyle=WARM;f.fill();})();
      function draw(c,t){
        c.save();c.translate(160,90);
        c.beginPath();c.arc(0,0,76,0,6.3);c.clip();
        var amp=now===2?9:now===4?6:.7,y;
        c.globalAlpha=[.95,.5,.6,.35,.8,.07][now];
        for(y=0;y<160;y+=2) c.drawImage(face,0,y*2,320,4,-80+Math.sin(y*(now===4?.35:.16)+t*(now===2?7:2.4))*amp,y-80+(now===2?Math.sin(y*.3-t*9)*3:0),160,2.4);
        c.globalAlpha=1;
        if(now===1){c.fillStyle='rgba(255,150,60,.5)';c.fillRect(-80,-80,160,160);c.fillStyle='rgba(255,197,138,.18)';for(i=0;i<5;i++){c.beginPath();c.arc(Math.sin(t*.3+i*1.9)*44,Math.cos(t*.23+i*2.6)*44,26+i*4,0,6.3);c.fill();}}
        if(now===2) bub.forEach(function(b){var p=(b[2]+t*.7)%1;c.globalAlpha=1-p;c.strokeStyle='#fff';c.beginPath();c.arc(Math.cos(b[0])*b[1],Math.sin(b[0])*b[1]-p*10,b[3]*(.4+p),0,6.3);c.stroke();});
        if(now===3) weed.forEach(function(w){c.save();c.rotate(w[0]);c.translate(w[1]+Math.sin(t*.5+w[3])*1.5,0);c.rotate(w[3]);c.fillStyle='rgba(120,134,112,.92)';c.strokeStyle='#000';c.lineWidth=1;c.beginPath();c.moveTo(0,0);c.arc(0,0,w[2],.4,5.9);c.closePath();c.fill();c.stroke();c.restore();});
        if(now===4){c.strokeStyle='rgba(255,255,255,.35)';for(y=-70;y<76;y+=14){c.beginPath();for(i=-76;i<=76;i+=6) c.lineTo(i,y+Math.sin(i*.12+t*3+y)*3);c.stroke();}}
        if(now===5){c.fillStyle='rgba(74,60,46,.5)';for(i=0;i<7;i++){c.beginPath();c.arc(Math.sin(t*.2+i*2.2)*40,Math.cos(t*.17+i*1.4)*40,30,0,6.3);c.fill();}}
        c.restore();
        c.strokeStyle='rgba(255,255,255,.88)';c.beginPath();c.arc(160,90,78,0,6.3);c.stroke();
        c.strokeStyle='rgba(255,255,255,.3)';c.beginPath();c.arc(160,90,84,0,6.3);c.stroke();
      }
      var tell=['Чистая. Вот нос. И пятно на нём, кстати.','Краска. Так смотрит «хочу»: всё красивое, а пятна не видно.','Кипяток. Так смотрит злость: лица не разобрать.','Ряска. Так смотрит вялость: тихо, но ничего не видно.','Ветер. Так смотрит беспокойство: всё на месте, только не складывается.','Муть. Так смотрит сомнение: а был ли нос?'];
      choice(box,'Какая вода',['Чистая','Краска','Кипяток','Ряска','Ветер','Муть'],function(i){now=i;say.textContent=tell[i];wake();});
    },
    // Соль: щепотка одна и та же, воды всё больше.
    salt:function(box){
      var big=0,cur=0,was=0,wake=stage(box,draw),say=words(box),pts=[],i;
      for(i=0;i<70;i++) pts.push([Math.random(),Math.random(),Math.random()*6.28]);
      var W=[46,92,190,640],H=[40,64,110,360],shut=[1,1,1,0];
      function mix(a){var k=Math.min(2,Math.floor(cur));return a[k]+(a[k+1]-a[k])*(cur-k);}
      function draw(c,t){
        cur=still?big:cur+(big-cur)*(1-Math.exp(-5*Math.min(.1,Math.max(0,t-was))));was=t;if(Math.abs(big-cur)<.004) cur=big;
        var w=mix(W),h=mix(H),x=160-w/2,y=Math.max(158-h,28-Math.max(0,cur-2)*4),wall=mix(shut);
        c.fillStyle='rgba(255,255,255,.07)';c.beginPath();c.moveTo(x,y);for(i=0;i<=40;i++) c.lineTo(x+w*i/40,y+Math.sin(i*.8+t*2)*1.4);c.lineTo(x+w,y+h);c.lineTo(x,y+h);c.closePath();c.fill();
        c.strokeStyle='rgba(255,255,255,.6)';c.beginPath();for(i=0;i<=40;i++) c.lineTo(x+w*i/40,y+Math.sin(i*.8+t*2)*1.4);c.stroke();
        c.globalAlpha=wall;c.strokeStyle='rgba(255,255,255,.88)';c.beginPath();c.moveTo(x-2,y-8);c.lineTo(x-2,y+h);c.lineTo(x+w+2,y+h);c.lineTo(x+w+2,y-8);c.stroke();c.globalAlpha=1;
        c.fillStyle=WARM;pts.forEach(function(p){c.beginPath();c.arc(x+3+(w-6)*p[0]+Math.sin(t+p[2])*1.2,y+5+(h-9)*p[1]+Math.cos(t*.8+p[2])*1.2,1.7,0,6.3);c.fill();});
      }
      var tell=['Чашка. Пить невозможно.','Кастрюля. Солоно, но уже терпимо.','Ванна. Что-то такое чувствуется.','Река. Соль вся здесь, та же самая. Поди найди.'];
      choice(box,'Сколько воды',['Чашка','Кастрюля','Ванна','Река'],function(i){big=i;say.textContent=tell[i];wake();});
    },
    // Дыхание рисует линию: держишь — вдох, отпустил — выдох.
    breath:function(box){
      var pts=[],y=140,down=false,from=0,last=0,n=0,wake=stage(box,draw,true),say=words(box,'Вдыхаешь — держи кнопку. Выдыхаешь — отпусти. Дыши как дышится, линия подождёт.');
      var b=el('button','btn hold','Вдох');b.type='button';
      function draw(c,t){
        var dt=Math.min(.25,t-last||0);last=t;
        if(down) y+=(34-y)*dt*.55;else y+=(140-y)*dt*.55;
        if(n||down) pts.push([t,y]);
        while(pts.length&&t-pts[0][0]>8) pts.shift();
        c.strokeStyle='rgba(255,255,255,.2)';c.beginPath();c.moveTo(20,150);c.lineTo(300,150);c.stroke();
        c.strokeStyle='rgba(255,255,255,.88)';c.beginPath();pts.forEach(function(p){c.lineTo(230-(t-p[0])*26,p[1]);});c.stroke();
        c.fillStyle=WARM;c.shadowColor=WARM;c.shadowBlur=14;c.beginPath();c.arc(230,y,down?7:5,0,6.3);c.fill();c.shadowBlur=0;
        return !!(n||down);
      }
      function press(){if(down) return;down=true;from=Date.now();b.classList.add('on');wake();}
      function release(){
        if(!down) return;down=false;b.classList.remove('on');
        var s=(Date.now()-from)/1000;if(s<.4){say.textContent='Не нажимай, а держи: весь вдох, от начала до конца.';return;}
        n++;say.textContent=n===5?'Пять вдохов, и ни одного одинакового. Ни одного неправильного тоже.':n>5&&n%5===0?'Можно закрыть глаза и дальше без кнопки.':s<2.2?'Короткий. Знаешь, что короткий.':'Длинный. Знаешь, что длинный.';
      }
      b.addEventListener('pointerdown',function(e){if(e.button) return;if(b.setPointerCapture) b.setPointerCapture(e.pointerId);press();});
      ['pointerup','pointercancel','blur'].forEach(function(k){b.addEventListener(k,release);});
      b.addEventListener('keydown',function(e){if(e.key===' '||e.key==='Enter'){e.preventDefault();press();}});
      b.addEventListener('keyup',function(e){if(e.key===' '||e.key==='Enter'){e.preventDefault();release();}});
      // Экранный диктор не умеет держать: у него одно нажатие — вдох, следующее — выдох.
      b.addEventListener('click',function(e){if(e.detail===0){if(down) release();else press();}});
      b.addEventListener('contextmenu',function(e){e.preventDefault();});
      var row=el('div','live-row');row.appendChild(b);box.appendChild(row);
    },
    // Черепаха всплывает раз в сто лет: нажатие — сто лет. Кольцо каждый раз не там.
    turtle:function(box){
      var years=0,at=-9,ring=226,x=96,wake=stage(box,draw),say=words(box,'Одно нажатие — сто лет.');
      function draw(c,t){
        var s=still?1.4:t-at,up=still?(years?1:0):s<1.3?s/1.3:s<2.6?1:Math.max(0,1-(s-2.6)/1.6),i;
        up=up*up*(3-2*up);
        c.strokeStyle='rgba(255,255,255,.4)';c.beginPath();for(i=10;i<=310;i+=5) c.lineTo(i,62+Math.sin(i*.05+t*1.3)*3);c.stroke();
        c.save();c.translate(ring+Math.sin(t*.4)*5,62+Math.sin(ring*.05+t*1.3)*3);c.rotate(Math.sin(t*1.1)*.08);c.strokeStyle=WARM;c.beginPath();c.ellipse(0,0,19,6.5,0,0,6.3);c.stroke();c.beginPath();c.ellipse(0,0,11,3,0,0,6.3);c.stroke();c.restore();
        c.save();c.translate(x,150-up*66);c.rotate(-.2-up*.75);c.strokeStyle='rgba(255,255,255,.9)';
        c.beginPath();c.moveTo(-26,6);c.bezierCurveTo(-22,-18,20,-18,26,6);c.bezierCurveTo(12,13,-12,13,-26,6);
        c.moveTo(25,3);c.bezierCurveTo(30,-8,37,-12,44,-12);c.bezierCurveTo(52,-12,54,-5,49,-1);c.bezierCurveTo(44,3,36,5,26,7);
        i=Math.sin(t*3)*3;c.moveTo(-15,11);c.lineTo(-22-i,20);c.moveTo(12,11);c.lineTo(16+i,21);c.moveTo(-26,6);c.lineTo(-34,3);c.stroke();
        c.fillStyle='#fff';c.beginPath();c.arc(44,-6,1.5,0,6.3);c.fill();c.restore();
      }
      var tell=['Мимо. Но воздух хороший.','Кольцо только что было тут. Лет сорок назад.','Опять мимо. Чайки делают вид, что не смотрят.','Почти! Если считать «почти» в километрах.','Ветер переменился. Он всегда меняется.'];
      var b=el('button','btn','Всплыть');b.type='button';
      b.addEventListener('click',function(){
        // Время берём здесь, а не из draw: когда видна одна кнопка, холст не рисуется.
        var now=performance.now()/1000;if(now-at<1.3) return;
        years+=100;at=now;x=60+Math.random()*180;ring=30+Math.random()*260;
        // Голова всплывает правее панциря: кольцо держим от неё подальше.
        if(Math.abs(ring-x-28)<62) ring=x+28<160?x+28+62+Math.random()*30:x+28-62-Math.random()*30;
        say.textContent='Прошло '+years+' лет. '+(years===700?'Можно и дальше. А можно заметить, что у тебя уже совпало: ты человек, и ты это читаешь.':tell[(years/100-1)%tell.length]);wake();
      });
      var row=el('div','live-row');row.appendChild(b);box.appendChild(row);
    },
    // «Ок.» и всё, что к нему приписали. Нажимаешь — узнаёшь, было ли это в сообщении.
    seam:function(box){
      var left=0,row=el('div','live-row');
      box.appendChild(el('p','live-msg','Ок.'));
      var say=words(box,'Нажми на то, чего в сообщении не было.');
      [['Обиделась',0],['Две буквы',1],['Это из-за вторника',0],['Меня не ценят',0],['Точка',1],['Она всегда так',0],['Надо ответить похолоднее',0]].forEach(function(w){
        var b=el('button','quiet',w[0]),done=false;b.type='button';if(!w[1]) left++;
        b.addEventListener('click',function(){
          if(!left) return;
          if(w[1]){say.textContent='«'+w[0]+'» — это там правда есть. Оставляем.';return;}
          if(done) return;done=true;left--;b.classList.add('gone');b.setAttribute('aria-disabled','true');
          say.textContent=left?'«'+w[0]+'» — нет, этого там не было. Осталось сочинённого: '+left+'.':'Готово. В сообщении две буквы и точка. Остальное можно спросить у человека. Или поставить чайник.';
        });
        row.appendChild(b);
      });
      box.appendChild(row);
    },
    // Один удар колокола. Слушаешь, пока он не кончится.
    bell:function(box){
      var A=window.AudioContext||window.webkitAudioContext;if(!A) return false;
      var ctx=null,at=0,playing=false,tones=[],wake=stage(box,draw),first='Включи звук. Ударь один раз и слушай. Когда его совсем не станет, нажми ещё раз.',say=words(box,first);
      function draw(c,t){
        var s=playing?(Date.now()-at)/1000:99,i;
        c.strokeStyle='rgba(255,255,255,.88)';c.beginPath();c.moveTo(118,100);c.bezierCurveTo(120,150,200,150,202,100);c.closePath();c.stroke();
        c.beginPath();c.ellipse(160,100,42,6,0,0,6.3);c.stroke();
        c.strokeStyle='rgba(255,255,255,.3)';c.beginPath();c.moveTo(128,148);c.quadraticCurveTo(160,158,192,148);c.stroke();
        if(s<14) for(i=0;i<4;i++){var p=still?(i+1)/4:((s*.35+i/4)%1);c.globalAlpha=Math.max(0,(1-p)*Math.exp(-s/4));c.strokeStyle=WARM;c.beginPath();c.ellipse(160,96-p*26,42+p*90,6+p*34,0,0,6.3);c.stroke();}
        return s<14;
      }
      function hush(){tones.forEach(function(o){try{o.stop();}catch(e){}});tones=[];}
      box.insertBefore(el('p','live-say','Нет стакана под рукой? Есть чаша.'),box.firstChild);
      var b=el('button','btn','Ударить');b.type='button';
      b.addEventListener('click',function(){
        if(playing){
          var s=Math.round((Date.now()-at)/1000);
          if(s<4){say.textContent='Он ещё звучит. Послушай, как он уходит.';return;}
          playing=false;b.textContent='Ещё раз';say.textContent='Ты слушал '+s+' с. Его никто не выгонял, и удержать никто не мог. Поймал место, где его уже нет?';
          hush();wake();return;
        }
        if(navigator.audioSession) navigator.audioSession.type='playback';
        ctx=ctx||new A();ctx.resume();hush();var now=ctx.currentTime+.05;
        [[262,.4,14],[524,.2,10],[723,.12,7],[1415,.05,3]].forEach(function(p){
          var o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=p[0];
          g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(p[1],now+.012);g.gain.exponentialRampToValueAtTime(.0001,now+p[2]);
          o.connect(g);g.connect(ctx.destination);o.start(now);o.stop(now+p[2]);tones.push(o);
        });
        at=Date.now();playing=true;b.textContent='Звук кончился';say.textContent=first;wake();
      });
      window.addEventListener('pagehide',function(){hush();if(playing){playing=false;b.textContent='Ударить';}});
      var row=el('div','live-row');row.appendChild(b);box.appendChild(row);
    }
  };
  document.querySelectorAll('.live[data-live]').forEach(function(box){
    box.hidden=false;
    if(!kinds[box.dataset.live]||kinds[box.dataset.live](box)===false) box.hidden=true;
  });
})();
