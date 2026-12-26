// Живые опыты в статьях: <div class="live" data-live="breath|water|salt|bell|turtle|seam|elephant|string|brow|night|sand|bowl|feed|lift|thanks|closet|waves" hidden></div>. Без скриптов их просто не видно.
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
  function choice(box,label,names,pick,none){
    var row=el('div','live-row');row.setAttribute('role','group');row.setAttribute('aria-label',label);
    var bs=names.map(function(n,i){var b=el('button','quiet',n);b.type='button';b.addEventListener('click',function(){set(i);});row.appendChild(b);return b;});
    function set(i){bs.forEach(function(b,j){b.setAttribute('aria-pressed',String(i===j));});pick(i);}
    box.appendChild(row);if(!none) set(0);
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
      var T=document.documentElement.lang==='en'?['Breathing in, hold the button. Breathing out, let go. Breathe as you breathe; the line will wait.','In','Don’t tap, hold: the whole breath in, from start to finish.','Five breaths, and no two the same. Not one wrong, either.','You can close your eyes now and go on without the button.','A short one. You know it’s short.','A long one. You know it’s long.']:
        ['Вдыхаешь — держи кнопку. Выдыхаешь — отпусти. Дыши как дышится, линия подождёт.','Вдох','Не нажимай, а держи: весь вдох, от начала до конца.','Пять вдохов, и ни одного одинакового. Ни одного неправильного тоже.','Можно закрыть глаза и дальше без кнопки.','Короткий. Знаешь, что короткий.','Длинный. Знаешь, что длинный.'];
      var pts=[],y=140,down=false,from=0,last=0,n=0,wake=stage(box,draw,true),say=words(box,T[0]);
      var b=el('button','btn hold',T[1]);b.type='button';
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
        var s=(Date.now()-from)/1000;if(s<.4){say.textContent=T[2];return;}
        n++;say.textContent=n===5?T[3]:n>5&&n%5===0?T[4]:s<2.2?T[5]:T[6];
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
    // Кнопка лифта: едет девять секунд, сколько ни нажимай.
    lift:function(box){
      var LONG=9000,from=0,came=false,n=0,hit=-9,timer=0,wake=stage(box,draw,true),say=words(box,'Лифт на девятом, ты на первом.');
      function part(){return from?Math.min(1,(Date.now()-from)/LONG):0;}
      function draw(c,t){
        var p=part(),fl=9-Math.floor(p*8+.001),y,i,o=came?(still?1:Math.min(1,(Date.now()-from-LONG)/900)):0;
        if(still) p=(9-fl)/8;
        // этажи и кабина в шахте
        c.strokeStyle='rgba(255,255,255,.3)';c.strokeRect(262,14,24,150);
        for(i=1;i<9;i++){c.beginPath();c.moveTo(262,14+i*150/9);c.lineTo(268,14+i*150/9);c.stroke();}
        y=14+p*(150-150/9);c.fillStyle=WARM;c.shadowColor=WARM;c.shadowBlur=12;c.fillRect(266,y+2,16,150/9-4);c.shadowBlur=0;
        // двери первого этажа, внутри кошка
        c.strokeStyle='rgba(255,255,255,.88)';c.strokeRect(150,40,76,124);
        if(o>0){
          c.fillStyle='rgba(255,197,138,'+.16*o+')';c.fillRect(188-36*o,42,72*o,122);
          c.save();c.beginPath();c.rect(188-36*o,42,72*o,122);c.clip();c.strokeStyle=WARM;c.beginPath();
          c.moveTo(176,163);c.quadraticCurveTo(172,142,184,136);c.moveTo(200,163);c.quadraticCurveTo(204,142,192,136);c.moveTo(200,160);c.quadraticCurveTo(214,160,210,146);
          c.moveTo(179,130);c.lineTo(179,118);c.lineTo(184,123);c.lineTo(192,123);c.lineTo(197,118);c.lineTo(197,130);c.quadraticCurveTo(188,140,179,130);c.stroke();
          c.fillStyle=WARM;c.beginPath();c.arc(185,129,1.3,0,6.3);c.arc(191,129,1.3,0,6.3);c.fill();c.restore();
        }
        c.beginPath();c.moveTo(188-36*o,42);c.lineTo(188-36*o,164);c.moveTo(188+36*o,42);c.lineTo(188+36*o,164);c.stroke();
        c.fillStyle='#fff';c.font='16px Georgia,serif';c.textAlign='center';c.fillText(String(fl),188,32);
        // кнопка и тот, кто ждёт
        var k=Math.max(0,1-(t-hit)*3);if(hit===-1){hit=t;k=1;}
        c.strokeStyle=from&&!came?WARM:'rgba(255,255,255,.6)';c.beginPath();c.arc(130,104,6+k*3,0,6.3);c.stroke();
        var tap=from&&!came&&!still?Math.abs(Math.sin(t*7))*4:0,arm=came?0:k;
        c.strokeStyle='rgba(255,255,255,.88)';c.beginPath();c.arc(84,76,10,0,6.3);c.moveTo(84,86);c.lineTo(84,126);c.lineTo(74,164);c.moveTo(84,126);c.lineTo(94,164);c.lineTo(102,164-tap);
        c.moveTo(84,96);c.lineTo(100+arm*4,came?118:108);c.lineTo(came?98:112+arm*10,came?134:105);c.moveTo(84,96);c.lineTo(72,116);c.lineTo(78,130);c.stroke();
        c.strokeStyle='rgba(255,255,255,.3)';c.beginPath();c.moveTo(24,164);c.lineTo(300,164);c.stroke();
        return !!from&&!(came&&o===1);
      }
      function done(){
        came=true;b.textContent='Ещё раз';
        say.textContent='Приехал. Девять секунд. '+(n===1?'Ты нажал один раз, и этого хватило.':'Нажатий: '+n+'. Одно вызвало лифт, остальные просто погуляли.')+' А внутри кошка. Она никуда не спешила.';wake();
      }
      var b=el('button','btn','Вызвать лифт');b.type='button';
      b.addEventListener('click',function(){
        if(came&&Date.now()-from<LONG+1500) return; // палец ещё торопится, а лифт уже здесь
        if(came||!from){from=Date.now();came=false;n=0;clearInterval(timer);timer=setInterval(function(){if(part()===1){clearInterval(timer);done();}else if(still) wake();},250);}
        n++;hit=-1;b.textContent='Нажать ещё';
        say.textContent=n===1?'Вызов принят. Едет.':n<4?'Едет. С той же скоростью.':n<8?'Лифт не знает, что ты торопишься.':n<14?'Кнопка просила передать, что ей всё понятно с первого раза.':'Палец молодец. Лифт едет.';wake();
      });
      var row=el('div','live-row');row.appendChild(b);box.appendChild(row);
    },
    // Кофе: каждый «а кто до него?» ставит в очередь ещё одного, до самого горизонта.
    thanks:function(box){
      var WHO=['Ты. Нажимаешь на кнопку. А кто был до тебя?','Продавец. Пробил пачку и сказал «хорошего дня».','Водитель. Вёз её ночью и пел, чтобы не уснуть.','Обжарщик. Нюхал дым и знал, что ещё минуту.','Матрос. Мешки, море, опять мешки.','Сборщица. Ягоды по одной, гора крутая.','Тот, кто посадил дерево. Знал, что ягоды будут года через три.','А ещё его повар, врач, сапожник и мама каждого из них. Дальше не разглядеть.'];
      var n=1,shown=1,was=0,wake=stage(box,draw),say=words(box,WHO[0]);
      function man(c,x,k,a,warm){
        c.save();c.translate(x,164);c.scale(k,k);c.globalAlpha=a;c.lineWidth=2/Math.max(k,.35);c.strokeStyle=warm?WARM:'#fff';
        c.beginPath();c.arc(0,-68,9,0,6.3);c.moveTo(0,-59);c.lineTo(0,-28);c.lineTo(-9,0);c.moveTo(0,-28);c.lineTo(9,0);c.moveTo(0,-50);c.lineTo(24,-42);c.moveTo(0,-50);c.lineTo(-11,-34);c.stroke();c.restore();
      }
      function draw(c,t){
        shown=still?n:Math.min(n,shown+Math.min(.1,Math.max(0,t-was))*2);was=t;
        c.strokeStyle='rgba(255,255,255,.3)';c.beginPath();c.moveTo(14,164);c.lineTo(306,164);c.stroke();
        c.strokeStyle=WARM;c.beginPath();c.moveTo(262,132);c.lineTo(290,132);c.lineTo(290,150);c.quadraticCurveTo(290,163,276,163);c.quadraticCurveTo(262,163,262,150);c.closePath();c.moveTo(290,137);c.quadraticCurveTo(302,138,290,152);c.stroke();
        c.globalAlpha=.7;[270,282].forEach(function(x){c.beginPath();for(var j=0;j<=10;j++) c.lineTo(x+Math.sin(j*.7+t*2)*2.4,124-j*2.4);c.stroke();});c.globalAlpha=1;
        var x=236,k=1,i,m;
        for(i=0;i<WHO.length-1;i++){m=Math.max(0,Math.min(1,shown-i));if(m) man(c,x,k,m*(1-i*.09),i===Math.min(n,7)-1);x-=46*k;k*=.8;}
        m=Math.max(0,Math.min(1,shown-7));
        for(i=0;m&&i<26;i++){man(c,x,k,m*.5*(1-i/26),false);x-=Math.max(1.6,40*k);k*=.86;}
      }
      var b=el('button','btn','А до него?');b.type='button';
      b.addEventListener('click',function(){
        n=n===WHO.length?1:n+1;if(n===1) shown=1;
        say.textContent=WHO[n-1];b.textContent=n===WHO.length?'Сварить ещё':'А до него?';wake();
      });
      var row=el('div','live-row');row.appendChild(b);box.appendChild(row);
    },
    // Шкаф: каждое нажатие уносит деталь на пол. Доски те же, а шкафа нет.
    closet:function(box){
      var SAY=['Шкаф. Вешай рубашку.','Без дверцы. Но шкаф же?','Без обеих. Шкаф. Проветривается.','Полки вынули. Ну… почти шкаф.','Крышу сняли. Рамка какая-то.','Куча досок. Ничего не пропало, всё здесь. А когда он перестал быть шкафом?'];
      // Деталь: где стоит в шкафу и где лежит на полу — x, y, ширина, высота, на каком шаге её сняли.
      var P=[[122,46,38,112,1,18,60,38,104],[160,46,38,112,2,264,60,38,104],[124,84,72,4,3,66,158,72,4],[124,120,72,4,3,182,158,72,4],[118,40,84,5,4,118,151,84,5],[118,45,4,117,5,102,142,117,4],[198,45,4,117,5,100,133,117,4]];
      var n=0,at=P.map(function(){return 0;}),was=0,wake=stage(box,draw),say=words(box,SAY[0]);
      function draw(c,t){
        var dt=Math.min(.05,Math.max(0,t-was));was=t;
        c.strokeStyle='rgba(255,255,255,.3)';c.beginPath();c.moveTo(10,164);c.lineTo(310,164);c.stroke();
        for(var i=P.length-1;i>=0;i--){
          var p=P[i],to=n>=p[4]?1:0,k=at[i]=still?to:at[i]+(to-at[i])*Math.min(1,dt*7),m=function(a,b){return a+(b-a)*k;};
          var x=m(p[0],p[5]),y=m(p[1],p[6])-Math.sin(k*3.14)*14,w=m(p[2],p[7]),h=m(p[3],p[8]);
          c.strokeStyle='#fff';c.fillStyle='#050505';c.beginPath();c.rect(x,y,w,h);c.fill();c.stroke();
          if(i<2){c.strokeStyle=WARM;c.beginPath();c.moveTo(x+(i?7:w-7),y+h*.45);c.lineTo(x+(i?7:w-7),y+h*.45+12);c.stroke();}
        }
      }
      var b=el('button','btn','Отвинтить');b.type='button';
      b.addEventListener('click',function(){
        n=(n+1)%SAY.length;say.textContent=n?SAY[n]:'Снова шкаф. Рубашку можно вешать.';
        b.textContent=n===SAY.length-1?'Собрать обратно':'Отвинтить';wake();
      });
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
    // Слон в темноте: фонарь светит на одно место, целиком его видно только при свете.
    elephant:function(box){
      var now=0,lit=0,was=0,at=[262,128],wake=stage(box,draw),say=words(box),dark=document.createElement('canvas');dark.width=640;dark.height=360;
      var spot=[[262,128],[92,62],[132,66],[190,84],[214,142],[66,122]];
      function body(c){
        c.lineWidth=2.2;c.lineCap=c.lineJoin='round';c.strokeStyle='rgba(255,255,255,.92)';c.beginPath();
        c.moveTo(112,50);c.bezierCurveTo(140,30,226,28,246,66);c.bezierCurveTo(254,82,250,100,246,112);c.lineTo(244,158);c.lineTo(222,158);c.lineTo(218,120);
        c.moveTo(218,118);c.bezierCurveTo(196,126,172,126,152,120);c.lineTo(150,158);c.lineTo(128,158);c.lineTo(124,110);
        c.moveTo(214,121);c.lineTo(212,152);c.lineTo(198,152);c.lineTo(196,124);c.moveTo(168,123);c.lineTo(168,152);c.lineTo(156,152);
        c.moveTo(112,50);c.bezierCurveTo(92,42,74,54,72,76);c.bezierCurveTo(70,98,68,116,58,132);c.bezierCurveTo(54,140,46,140,44,132);c.moveTo(56,146);c.bezierCurveTo(74,146,82,122,88,104);c.bezierCurveTo(96,108,104,106,110,100);
        c.moveTo(56,146);c.bezierCurveTo(46,148,38,142,44,132);
        c.moveTo(82,104);c.bezierCurveTo(76,114,66,116,60,112);
        c.moveTo(116,54);c.bezierCurveTo(146,48,158,66,150,86);c.bezierCurveTo(146,100,132,106,122,96);c.bezierCurveTo(112,86,108,66,116,54);
        c.moveTo(248,76);c.bezierCurveTo(264,86,262,104,262,122);c.moveTo(262,120);c.lineTo(256,136);c.moveTo(262,120);c.lineTo(262,138);c.moveTo(262,120);c.lineTo(268,136);c.stroke();
        c.lineWidth=1.3;c.beginPath();[[176,72],[188,84],[202,76],[180,98],[200,96]].forEach(function(q){c.moveTo(q[0],q[1]-7);c.quadraticCurveTo(q[0]+4,q[1],q[0]+1,q[1]+7);});c.stroke();
        c.fillStyle='#fff';c.beginPath();c.arc(90,72,2.2,0,6.3);c.fill();
      }
      function draw(c,t){
        var k=still?1:1-Math.exp(-6*Math.min(.1,Math.max(0,t-was))),to=now===6?1:0,p=spot[now]||at;was=t;
        lit+=(to-lit)*k;at[0]+=(p[0]-at[0])*k;at[1]+=(p[1]-at[1])*k;
        var go=Math.abs(to-lit)+Math.abs(p[0]-at[0])+Math.abs(p[1]-at[1])>.02;if(!go) lit=to;
        c.strokeStyle='rgba(255,255,255,'+.3*lit+')';c.beginPath();c.moveTo(20,159);c.lineTo(300,159);c.stroke();
        c.globalAlpha=lit;body(c);c.globalAlpha=1;
        if(lit>.98) return go;
        var d=dark.getContext('2d'),g;d.setTransform(2,0,0,2,0,0);d.globalCompositeOperation='source-over';d.clearRect(0,0,320,180);body(d);
        d.globalCompositeOperation='destination-in';g=d.createRadialGradient(at[0],at[1],8,at[0],at[1],27);g.addColorStop(0,'#000');g.addColorStop(1,'transparent');d.fillStyle=g;d.fillRect(0,0,320,180);
        c.globalAlpha=1-lit;g=c.createRadialGradient(at[0],at[1],4,at[0],at[1],34);g.addColorStop(0,'rgba(255,197,138,.3)');g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(0,0,320,180);
        c.drawImage(dark,0,0,320,180);c.globalAlpha=1;return go;
      }
      var tell=['Кончик хвоста. Метла, без сомнений.','Голова. Большой горшок, только вверх дном.','Ухо. Корзина, в которой веют зерно.','Бок. Амбар. Стена идёт и идёт.','Нога. Столб, и довольно крепкий.','Хобот. Оглобля. Гнутая какая-то.','А, слон. И ведь никто не врал: каждый держал своё.'];
      choice(box,'Куда посветить',['Хвост','Голова','Ухо','Бок','Нога','Хобот','Включить свет'],function(i){now=i;say.textContent=tell[i];wake();});
    },
    // Струна: слабая гудит, тугая рвётся, настроенная поёт.
    string:function(box){
      var A=window.AudioContext||window.webkitAudioContext,ctx=null,src=null,now=2,at=-9,wake=stage(box,draw),say=words(box,'Включи звук и попробуй все три.');
      function draw(c,t){
        var s=t-at,torn=now===1&&(still||s>.55),a=still?0:Math.exp(-s*[2.2,4,.8][now])*[17,3,9][now],w=[13,70,34][now],sag=[20,0,0][now],i,x;
        c.strokeStyle='rgba(255,255,255,.3)';c.beginPath();c.moveTo(30,120);c.lineTo(290,120);c.stroke();
        c.strokeStyle='rgba(255,255,255,.88)';c.beginPath();c.moveTo(40,120);c.lineTo(40,76);c.moveTo(280,120);c.lineTo(280,76);c.moveTo(32,70);c.lineTo(48,70);c.moveTo(272,70);c.lineTo(288,70);c.stroke();
        c.strokeStyle=WARM;c.beginPath();
        if(torn){var f=still?1:Math.min(1,(s-.55)*5);c.moveTo(40,82);c.bezierCurveTo(80,82-20*f,96,82+20*f,110-22*f,82+34*f);c.moveTo(280,82);c.bezierCurveTo(240,82-24*f,226,82+16*f,206+20*f,82+36*f);}
        else for(i=0;i<=60;i++){x=i/60;c.lineTo(40+240*x,82+Math.sin(x*Math.PI)*(sag+Math.sin(t*w)*a)+Math.sin(x*Math.PI*2)*Math.sin(t*w*2)*a*.25);}
        c.stroke();
        return s<6;
      }
      // Щипок: короткий шум бежит по кругу и сглаживается, как настоящая струна.
      function pluck(){
        if(!A) return;
        if(navigator.audioSession) navigator.audioSession.type='playback';
        ctx=ctx||new A();ctx.resume();if(src) try{src.stop();}catch(e){}
        var r=ctx.sampleRate,hz=[74,392,196][now],n=Math.round(r/hz),tail=[1.4,still?.12:.55,5][now],len=Math.round(r*tail),b=ctx.createBuffer(1,len,r),d=b.getChannelData(0),keep=[.982,.99,.9985][now],i,g=ctx.createGain(),end=now===1?.01:tail*.5;
        for(i=0;i<len;i++) d[i]=i<n?(Math.random()*2-1)*.6:(d[i-n]+(i>n?d[i-n-1]:0))*.5*keep;
        if(now===1) for(i=Math.max(0,len-900);i<len;i++) d[i]=(Math.random()*2-1)*.5*(len-i)/900;
        for(i=Math.round(len-end*r);i<len;i++) d[i]*=(len-1-i)/(end*r);
        src=ctx.createBufferSource();src.buffer=b;g.gain.value=.5;src.connect(g);g.connect(ctx.destination);src.start();
      }
      window.addEventListener('pagehide',function(){if(src) try{src.stop();}catch(e){}});
      var tell=['Слабо. Бум. Струна спит, и ты рядом с ней.','Туго. Дзынь, и нет струны. Старание было, песни не было.','В самый раз. Слушай, пока не затихнет.'];
      choice(box,'Как натянуть',['Слабо','Туго','В самый раз'],function(i){now=i;at=still?-9:performance.now()/1000;say.textContent=tell[i];pluck();wake();},true);
    },
    // Раньше засова: лицо хмурится медленно, поймай, на каком месте заметил.
    brow:function(box){
      var on=false,p=0,t0=0,hold=0,span=1,end=-1e9,wake=stage(box,draw,true),say=words(box,'Лицо спокойное. Пока.'),b=el('button','btn','Начать'),row=el('div','live-row');
      b.type='button';row.appendChild(b);box.appendChild(row);
      function level(){return Math.min(1,Math.max(0,(performance.now()-t0-hold)/span));}
      function draw(c){
        if(on){p=level();if(p===1) stop();}
        var hot=Math.min(1,p*1.6),b1=Math.min(1,p*2.2),up=Math.max(0,(p-.62)/.38);
        c.strokeStyle='rgba(255,255,255,.9)';c.beginPath();c.arc(160,84,58,0,6.3);c.stroke();
        c.strokeStyle='rgba(255,197,138,'+(.25+.75*hot)+')';c.lineWidth=2.6;c.beginPath();
        c.moveTo(122,58-3*(1-b1)+b1);c.lineTo(148,56-3*(1-b1)+12*b1);c.moveTo(198,58-3*(1-b1)+b1);c.lineTo(172,56-3*(1-b1)+12*b1);c.stroke();
        c.lineWidth=2;c.fillStyle='#fff';c.beginPath();c.arc(138,78,3,0,6.3);c.arc(182,78,3,0,6.3);c.fill();
        c.strokeStyle='rgba(255,255,255,.9)';c.beginPath();c.moveTo(138,112);c.quadraticCurveTo(160,122-26*Math.min(1,p*1.5),182,112);c.stroke();
        if(p>.35){c.strokeStyle='rgba(255,197,138,'+Math.min(1,(p-.35)*3)+')';c.beginPath();c.moveTo(86,60);c.lineTo(74,52);c.moveTo(84,78);c.lineTo(70,76);c.moveTo(234,60);c.lineTo(246,52);c.moveTo(236,78);c.lineTo(250,76);c.stroke();}
        if(up){c.save();c.translate(268,190-70*up);c.rotate(-.35*up);c.strokeStyle='rgba(255,197,138,.95)';c.strokeRect(-7,-52,14,96);c.beginPath();c.moveTo(-7,-34);c.lineTo(7,-34);c.moveTo(-7,26);c.lineTo(7,26);c.stroke();c.restore();}
        return on;
      }
      function stop(){
        on=false;end=performance.now();b.textContent='Ещё раз';
        say.textContent=p===0?'Рано. Лицо ещё спокойное. Бывает и так: ждёшь злость и злишься от ожидания.':
          p<.3?'Брови! Вот это место. Тут хватает одного выдоха.':
          p<.62?'Уже горячо, но ещё только лицо. Скажи «злюсь» и выйди подышать.':
          p<1?'Засов уже в руке. Положить его ещё можно. Положи и выйди.':'Проморгали. Так обычно и бывает: замечаем, когда уже стукнуло. Попробуй ещё.';
      }
      b.addEventListener('click',function(){
        if(on){p=level();stop();}
        else if(performance.now()-end>500){ // нажал на долю секунды позже конца — не начинаем заново
          on=true;p=0;t0=performance.now();hold=1500+Math.random()*3500;span=7000+Math.random()*4000;b.textContent='Заметил!';say.textContent='Смотри на лицо. Начал хмуриться — жми.';}
        wake();
      });
    },
    // Лента: жмёшь «Дальше», и она не кончается. Кончается она, если три вдоха не жать.
    feed:function(box){
      var posts=['Капибара приняла ванну. Четыре миллиона просмотров.','Семь ошибок при хранении укропа. Пятая вас удивит.','Твой одноклассник купил лодку. Маленькую.','Спор о том, кладут ли в борщ фасоль. 312 комментариев, все сердитые.','Тест: какой ты подоконник?','Чужой отпуск, фото 1 из 48.','Кот смотрит в стену. Почему он туда смотрит?','Кто-то ответил на твой комментарий позапрошлой весны.','Десять признаков, что вам показывают десять признаков.','Капибара приняла ванну. Да, та же самая.'];
      var n=0,at=0,off=0,goal=0,end=0,was=0,BREATH=5,wake=stage(box,draw,true),say=words(box,'Ты зашёл узнать погоду. Она где-то тут, чуть ниже. Жми «Дальше».');
      function sec(){return performance.now()/1000;}
      function draw(c,t){
        var T=sec(),wait=n&&!end?T-at:0,h=Math.min(.1,Math.max(0,t-was)),dark=end?Math.min(1,(T-end)/1.2):0,p=(wait%BREATH)/BREATH,b=p<.4?Math.sin(p/.4*1.5708):Math.cos((p-.4)/.6*1.5708),i,y,k;
        was=t;off=still?goal:off+(goal-off)*(1-Math.exp(-9*h));
        // Свет вокруг телефона дышит, пока не жмёшь.
        if(wait>.6||end){c.globalAlpha=end?.9:.75;c.strokeStyle=WARM;c.lineWidth=1.6;c.beginPath();c.arc(160,90,end?88:76+(still?12:b*12),0,6.3);c.stroke();c.lineWidth=2;c.globalAlpha=1;}
        for(i=0;i<3;i++){k=end||wait>=(i+1)*BREATH;c.beginPath();c.arc(268,72+i*18,4,0,6.3);if(k){c.fillStyle=WARM;c.fill();}else if(n){c.strokeStyle='rgba(255,255,255,.35)';c.stroke();}}
        c.fillStyle='#050505';c.strokeStyle='rgba(255,255,255,.88)';c.beginPath();c.roundRect?c.roundRect(118,14,84,152,12):c.rect(118,14,84,152);c.fill();c.stroke();
        c.save();c.beginPath();c.rect(122,24,76,132);c.clip();c.globalAlpha=1-dark;
        for(i=Math.floor(off/46)-1;i<off/46+4;i++){
          y=28+i*46-off;if(i<0) continue;
          c.strokeStyle='rgba(255,255,255,.4)';c.lineWidth=1.3;c.strokeRect(126,y,68,40);
          c.beginPath();if(i%3===0){c.arc(140,y+15,7,0,6.3);}else if(i%3===1){c.moveTo(132,y+23);c.lineTo(140,y+9);c.lineTo(148,y+23);c.closePath();}else{c.moveTo(133,y+9);c.lineTo(147,y+9);c.lineTo(147,y+22);c.lineTo(133,y+22);c.closePath();}
          c.moveTo(154,y+11);c.lineTo(188,y+11);c.moveTo(154,y+19);c.lineTo(178+(i%2)*8,y+19);c.moveTo(132,y+32);c.lineTo(172+(i%4)*5,y+32);c.stroke();
        }
        c.restore();c.globalAlpha=1;
        if(n&&!end&&wait>=3*BREATH){
          end=T;b1.textContent='Ещё раз';
          say.textContent='Три вдоха, и лента кончилась. '+(n>1?'Карточек было '+n+', а погоды ни одной. ':'')+'Она, кстати, за окном.';
        }
        return n>0&&(!end||dark<1);
      }
      var b1=el('button','btn','Дальше'),row=el('div','live-row');b1.type='button';
      b1.addEventListener('click',function(){
        if(end){end=n=off=goal=0;b1.textContent='Дальше';say.textContent='Ты зашёл узнать погоду. Снова. Жми «Дальше».';wake();return;}
        n++;at=sec();goal+=46;say.textContent=posts[(n-1)%posts.length]+(n===4||n===9?' А если три вдоха не жать?':'');wake();
      });
      row.appendChild(b1);box.appendChild(row);
    },
    // Чаша с маслом: веди пальцем через толпу. Дёрнул — плеснуло.
    bowl:function(box){
      var from=38,to=282,x,v,goal,s,vs,spilt,drops,end,finger=null,was=0,seen=0,clock=0,wake=stage(box,draw,true),cv=box.querySelector('canvas'),say=words(box);
      var shout=[[78,'О, смотри!'],[128,'Скидки!'],[178,'Да обернись же!'],[228,'Ты видел?!']];
      function plural(n){return n+(n%10===1&&n%100!==11?' капля':n%10>1&&n%10<5&&(n%100<12||n%100>14)?' капли':' капель');}
      function reset(){x=goal=from;v=s=vs=spilt=0;drops=[];end=false;seen=0;cv.setAttribute('aria-valuenow',0);say.textContent='Возьми чашу и веди вправо, до стола. Танцы можно слышать, чашу лучше держать.';wake();}
      function step(h){
        clock+=h;
        var a=(goal-x)*46-v*13;v+=a*h;x+=v*h;
        vs+=(-95*s-3*vs-a*.09-v*.45*Math.sin(clock*6))*h;s+=vs*h;
        if(Math.abs(s)>1&&!end){s=Math.sign(s);vs*=-.3;spilt+=2;[0,1].forEach(function(){drops.push([x+s*17,104,s*(10+Math.random()*34),-20-Math.random()*30]);});}
        drops.forEach(function(d){if(d[1]<157){d[3]+=240*h;d[0]+=d[2]*h;d[1]=Math.min(157,d[1]+d[3]*h);}});
      }
      function man(c,px,py,r){c.beginPath();c.arc(px,py,r,0,6.3);c.moveTo(px-r*1.5,py+r*4);c.quadraticCurveTo(px-r*1.4,py+r*1.6,px,py+r*1.6);c.quadraticCurveTo(px+r*1.4,py+r*1.6,px+r*1.5,py+r*4);c.stroke();}
      function draw(c,t){
        var h=Math.min(.05,Math.max(0,t-was)),k=still?0:t,i,full,b=Math.sin(k*3);was=t;
        for(i=0;i<5;i++) step(h/5);
        // Толпа и танцы. Чем дальше прошёл, тем настойчивее зовут.
        c.strokeStyle='rgba(255,255,255,.2)';c.lineWidth=1.5;
        for(i=0;i<9;i++) man(c,24+i*34,74+(i%3)*5+Math.sin(k*2+i*2)*1.6,6);
        c.strokeStyle='rgba(255,255,255,.55)';c.save();c.translate(160+Math.sin(k*1.1)*30,46);c.rotate(b*.12);
        c.beginPath();c.arc(0,-20,5,0,6.3);c.moveTo(0,-15);c.lineTo(0,2);c.moveTo(0,-11);c.quadraticCurveTo(-13,-14,-12,-25-b*4);c.moveTo(0,-11);c.quadraticCurveTo(13,-14,12,-25+b*4);c.moveTo(0,2);c.quadraticCurveTo(-13,8,-15,20+b*2);c.lineTo(15,20-b*2);c.quadraticCurveTo(13,8,0,2);c.stroke();c.restore();
        c.font='italic 12px Georgia,serif';c.textAlign='center';
        while(seen<shout.length&&x>shout[seen][0]) {shout[seen][2]=t;vs+=(seen++%2?1:-1)*v*.16;} // окликнули и толкнули: на спокойном ходу чаша это прощает
        for(i=0;i<seen;i++){c.globalAlpha=Math.max(0,1-(t-shout[i][2])/2.6);c.fillStyle='#fff';c.fillText(shout[i][1],i%2?250:66,34+(i>1?16:0));}
        c.globalAlpha=1;c.lineWidth=2;
        c.strokeStyle='rgba(255,255,255,.3)';c.beginPath();c.moveTo(12,158);c.lineTo(308,158);c.stroke();
        c.strokeStyle='rgba(255,255,255,.6)';c.beginPath();c.moveTo(to-24,132);c.lineTo(to+24,132);c.moveTo(to-19,132);c.lineTo(to-19,158);c.moveTo(to+19,132);c.lineTo(to+19,158);c.stroke();
        // Чаша, руки и масло: поверхность кренится, чем резче рывок.
        full=Math.max(3,13-spilt*.4);
        c.strokeStyle='rgba(255,255,255,.88)';c.beginPath();c.moveTo(x-18,104);c.bezierCurveTo(x-16,130,x+16,130,x+18,104);c.moveTo(x-7,124);c.lineTo(x-9,130);c.lineTo(x+9,130);c.lineTo(x+7,124);c.stroke();
        c.save();c.beginPath();c.moveTo(x-17,96);c.lineTo(x-17,104);c.bezierCurveTo(x-15,128.5,x+15,128.5,x+17,104);c.lineTo(x+17,96);c.clip();
        c.fillStyle='rgba(255,197,138,.35)';c.strokeStyle=WARM;c.beginPath();c.moveTo(x-20,119-full-s*7);c.quadraticCurveTo(x,119-full+Math.abs(s)*2,x+20,119-full+s*7);c.stroke();c.lineTo(x+20,132);c.lineTo(x-20,132);c.fill();c.restore();
        c.fillStyle=WARM;drops.forEach(function(d){c.beginPath();c.ellipse(d[0],d[1],d[1]<157?1.8:3.4,d[1]<157?2.6:1,0,0,6.3);c.fill();});
        if(!end&&x>to-6){
          end=true;finger=null;
          say.textContent=!spilt?'Донёс, и ни капли мимо. А ведь тебя звали четыре раза. Музыка играла, ты просто нёс.':spilt<9?'Донёс. На полу '+plural(spilt)+'. В какой момент чаша пропала?':'Донёс, хотя '+plural(spilt)+' теперь на полу. Попробуй ещё раз и помедленнее: спешили не ноги, спешила голова.';
        }
        return !still||Math.abs(goal-x)>.2||Math.abs(v)>.2||Math.abs(vs)>.02||(seen>0&&t-shout[seen-1][2]<2.7);
      }
      function lead(p){if(end) return;goal=Math.max(from,Math.min(to,p));cv.setAttribute('aria-valuenow',Math.round((goal-from)/(to-from)*100));wake();}
      function at(e){var r=cv.getBoundingClientRect();return (e.clientX-r.left)*320/r.width;}
      var grip=0;
      cv.classList.add('hold');cv.style.touchAction='pan-y'; // вверх и вниз страница листается
      cv.removeAttribute('aria-hidden');cv.tabIndex=0;
      [['role','slider'],['aria-label','Чаша: веди вправо, до стола'],['aria-valuemin',0],['aria-valuemax',100]].forEach(function(a){cv.setAttribute(a[0],a[1]);});
      cv.addEventListener('pointerdown',function(e){var p=at(e);if(e.button||finger!==null||end||Math.abs(p-x)>46) return;finger=e.pointerId;grip=p-goal;if(cv.setPointerCapture) cv.setPointerCapture(finger);});
      cv.addEventListener('pointermove',function(e){if(e.pointerId===finger) lead(at(e)-grip);});
      ['pointerup','pointercancel'].forEach(function(k){cv.addEventListener(k,function(e){if(e.pointerId===finger) finger=null;});});
      cv.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?6:e.key==='ArrowLeft'?-6:0;if(!d) return;e.preventDefault();lead(goal+d);});
      var b=el('button','btn','Ещё раз'),row=el('div','live-row');b.type='button';b.addEventListener('click',reset);row.appendChild(b);box.appendChild(row);
      reset();
    },
    // Надпись пальцем: на камне остаётся, на песке сдувает, на воде тает сразу.
    sand:function(box){
      var life=[1e9,8,1.2],now=0,marks=[],last=null,finger=null,auto=null,wake=stage(box,draw,true),cv=box.querySelector('canvas'),say=words(box),i;
      var grain=[];for(i=0;i<150;i++) grain.push([Math.random()*320,Math.random()*180,Math.random()]);
      // Слово «ОБИДА» ломаными линиями: для тех, кто не пишет пальцем.
      var ring=[];for(i=0;i<=20;i++) ring.push([17+17*Math.sin(i*.3142),30-30*Math.cos(i*.3142)]);
      var word=[[0,ring],[46,[[32,0],[0,0],[0,60],[26,60],[34,51],[34,37],[26,28],[0,28]]],[92,[[0,0],[0,60],[34,0],[34,60]]],[138,[[0,67],[0,58],[36,58],[36,67]]],[138,[[6,58],[14,0],[28,0],[28,58]]],[184,[[0,60],[17,0],[34,60]]],[184,[[7,40],[27,40]]]],path=[];
      word.forEach(function(w){w[1].forEach(function(p,j){if(!j) return;var a=w[1][j-1],n=Math.ceil(Math.hypot(p[0]-a[0],p[1]-a[1])/6),k;
        for(k=0;k<n;k++) path.push([51+w[0]+a[0]+(p[0]-a[0])*k/n,58+a[1]+(p[1]-a[1])*k/n,51+w[0]+a[0]+(p[0]-a[0])*(k+1)/n,58+a[1]+(p[1]-a[1])*(k+1)/n]);});});
      function sec(){return performance.now()/1000;}
      function mark(s,at){marks.push({s:s,at:at,r:Math.random()});if(marks.length>12000) marks.shift();}
      function draw(c,t){
        var T=sec(),y;
        if(auto) while(auto.i<path.length&&T-auto.at>auto.i*.022){mark(path[auto.i],T);auto.i++;}
        if(auto&&auto.i===path.length) auto=null;
        c.strokeStyle='rgba(255,255,255,.2)';c.fillStyle='rgba(255,255,255,.3)';c.lineWidth=1.4;
        if(now===0){c.beginPath();c.moveTo(0,40);c.lineTo(38,52);c.lineTo(60,28);c.lineTo(74,0);c.moveTo(38,52);c.lineTo(30,92);c.moveTo(320,136);c.lineTo(286,128);c.lineTo(262,150);c.lineTo(258,180);c.moveTo(286,128);c.lineTo(292,96);c.stroke();}
        if(now===1) grain.forEach(function(g){c.globalAlpha=.3+g[2]*.7;c.fillRect(g[0],g[1],1.6,1.6);});
        if(now===2) for(y=14;y<180;y+=22){c.beginPath();for(i=0;i<=320;i+=10) c.lineTo(i,y+Math.sin(i*.05+(still?0:t*1.3)+y)*2.6);c.stroke();}
        marks=marks.filter(function(m){return T-m.at<life[now];});
        c.strokeStyle=WARM;
        marks.forEach(function(m){
          var a=(T-m.at)/life[now],d=now===1&&!still?a*a*(14+m.r*26):0,s=m.s;
          c.globalAlpha=1-a;c.lineWidth=now===2?3+a*6:3.4;c.beginPath();c.moveTo(s[0]+d,s[1]-d*.2*m.r);c.lineTo(s[2]+d,s[3]-d*.2*m.r);c.stroke();
        });
        return !!auto||(now===2&&!still)||(now>0&&marks.length>0);
      }
      function at(e){var r=cv.getBoundingClientRect();return [(e.clientX-r.left)*320/r.width,(e.clientY-r.top)*180/r.height];}
      cv.classList.add('hold');
      cv.addEventListener('pointerdown',function(e){if(e.button||last) return;auto=null;finger=e.pointerId;last=at(e);mark([last[0],last[1],last[0]+.1,last[1]],sec());if(cv.setPointerCapture) cv.setPointerCapture(e.pointerId);wake();});
      cv.addEventListener('pointermove',function(e){if(!last||e.pointerId!==finger) return;var p=at(e);mark([last[0],last[1],p[0],p[1]],sec());last=p;wake();});
      ['pointerup','pointercancel'].forEach(function(k){cv.addEventListener(k,function(e){if(e.pointerId===finger) last=null;});});
      var tell=['Камень. Напиши пальцем что-нибудь обидное. Завтра будет на месте.','Песок. Сердито, но ненадолго: ветер уже идёт.','Вода. Пиши что хочешь.'];
      choice(box,'На чём писать',['Камень','Песок','Вода'],function(n){now=n;marks=[];auto=null;say.textContent=tell[n];wake();});
      var b=el('button','btn','Написать за меня'),row=el('div','live-row');b.type='button';
      b.addEventListener('click',function(){if(now===0) marks=[];auto={at:sec(),i:0};wake();});
      row.appendChild(b);box.appendChild(row);
    },
    // Ночной экран: почти чёрный, ведёт по телу, тускнеет и гаснет. Касание или Esc возвращают на страницу.
    night:function(box){
      if(!window.HTMLDialogElement) return false;
      var steps=['Коснись экрана, когда захочешь выйти.','Положи телефон рядом.','Пятки. Матрас их держит.','Икры.','Колени можно не держать.','Бёдра. Тяжёлые.','Поясница.','Лопатки.','Руки. Обе лежат.','Затылок. Подушка справится.','Лоб.','Челюсть.','Вдох сам.','И выдох сам.','Пусть будет спокойно.'];
      var from=0,d=el('dialog','night'),p=el('p'),b=el('button','btn','Погасить свет'),row=el('div','live-row'),i=0,timer=0,lock=null,root=document.documentElement;
      p.setAttribute('aria-live','polite');d.setAttribute('aria-label','Ночной экран');d.appendChild(p);document.body.appendChild(d);
      function free(){if(lock) lock.release();lock=null;}
      function next(){
        if(i===steps.length){d.classList.add('dark');free();return;} // дальше телефон погаснет сам
        d.classList.add('dark');
        timer=setTimeout(function(){
          p.textContent=steps[i];p.style.opacity=1-.55*i/steps.length;d.classList.remove('dark');i++;
          timer=setTimeout(next,i<3?7000:15000);
        },still?0:2500);
      }
      b.type='button';
      // Экран сам не гаснет, пока идут слова. Вернулись на вкладку — просим снова.
      function awake(){
        if(!navigator.wakeLock||lock) return;
        navigator.wakeLock.request('screen').then(function(l){
          if(lock||!d.open||i===steps.length){l.release();return;}
          lock=l;l.addEventListener('release',function(){if(lock===l) lock=null;});
        },function(){/* экран может погаснуть раньше */});
      }
      document.addEventListener('visibilitychange',function(){if(!document.hidden&&d.open&&i<steps.length) awake();});
      b.addEventListener('click',function(){
        i=0;p.textContent='';from=performance.now();d.showModal();next();awake();
        if(root.requestFullscreen) root.requestFullscreen().then(function(){if(!d.open) document.exitFullscreen();},function(){/* без полного экрана тоже темно */});
      });
      d.addEventListener('click',function(){if(performance.now()-from>600) d.close();}); // второй щелчок двойного не закрывает
      d.addEventListener('close',function(){clearTimeout(timer);free();if(document.fullscreenElement) document.exitFullscreen();});
      document.addEventListener('fullscreenchange',function(){if(!document.fullscreenElement&&d.open) d.close();});
      box.appendChild(el('p','live-say','Не спишь прямо сейчас? Ночной экран почти чёрный. Проведёт по телу минуты за четыре и погаснет.'));
      row.appendChild(b);box.appendChild(row);
    },
    // Девять клеток и волны: правила и соперник — из игры «Синее море» (/sinee-more/ai/). После хода спрашиваем не про счёт, а про то, где дёрнулось.
    waves:function(box){
      var rules,engine,pos,pick=0,busy=false,level='easy',hits=0,takes=0,say=words(box,'Твои волны тёплые. Море ходит вторым.');
      var field=el('div','sea'),hand=el('div','sea-hand'),row=el('div','live-row'),go=el('button','btn','Сыграть'),cells=[],mine=[];
      field.setAttribute('role','group');field.setAttribute('aria-label','Поле');hand.setAttribute('role','group');hand.setAttribute('aria-label','Твои волны');go.type='button';
      function wave(n,who){return '<svg viewBox="0 0 40 30" class="'+who+'" style="width:'+(38+n*6.5)+'%" aria-hidden="true"><path d="M2 28C4 12 15 3 25 3c6 0 10 4 11 8-6-3-12-1-12 5 0 7 6 11 14 12z"/></svg><b aria-hidden="true">'+n+'</b>';}
      function any(a){return a[Math.floor(Math.random()*a.length)];}
      var i,b;for(i=0;i<9;i++){b=el('button','sea-cell');b.type='button';b.addEventListener('click',put.bind(null,i));field.appendChild(b);cells.push(b);}
      for(i=1;i<10;i++){b=el('button','sea-wave');b.type='button';b.innerHTML=wave(i,'me');b.setAttribute('aria-label','Волна '+i);b.addEventListener('click',take.bind(null,i));hand.appendChild(b);mine.push(b);}
      field.hidden=hand.hidden=true;box.insertBefore(field,say);box.insertBefore(hand,say);row.appendChild(go);box.appendChild(row);
      function fits(c){return !!pick&&rules.isLegalMove(pos,{player:'light',rank:pick,cell:c},'C');}
      function show(last){
        var end=pos.status!=='playing';
        cells.forEach(function(q,c){
          var st=pos.board[c],t=st[st.length-1],ok=!end&&!busy&&fits(c);
          q.innerHTML=t?wave(t.rank,t.player==='light'?'me':'sea-it'):'';
          q.className='sea-cell'+(ok?' ok':'')+(st.length>1?' deep':'')+(last===c?' last':'')+(pos.winLine&&pos.winLine.indexOf(c)>=0?' win':'');
          q.setAttribute('aria-label','Клетка '+(c+1)+': '+(t?(t.player==='light'?'твоя ':'морская ')+t.rank+(st.length>1?', поверх '+st[0].rank:''):'пусто'));
          q.setAttribute('aria-disabled',String(!ok));
        });
        mine.forEach(function(q,n){var left=pos.remaining.light.indexOf(n+1)>=0;q.disabled=!left;q.setAttribute('aria-pressed',String(pick===n+1));});
        go.hidden=!end;
      }
      function take(n){
        if(busy||pos.status!=='playing') return;
        pick=pick===n?0:n;show();if(pick) say.textContent=cells.some(function(q,c){return fits(c);})?'Теперь клетку.':'Этой волне сейчас некуда. Возьми другую.';
      }
      function put(c){
        if(busy||pos.status!=='playing') return;
        if(!pick){say.textContent='Сначала выбери волну внизу, потом клетку.';return;}
        if(!fits(c)){var st=pos.board[c],t=st[st.length-1];say.textContent=t.player==='light'?'Тут уже твоя.':st.length>1?'Здесь уже две волны, третья не ляжет.':'Чужая не меньше твоей. Возьми побольше.';return;}
        var over=pos.board[c].length;pos=rules.applyMove(pos,{player:'light',rank:pick,cell:c},'C');pick=0;
        if(over) say.textContent=['Твоя сверху. Приятно? Вот это «приятно» и есть привкус.','Опять твоя сверху. Плечи расправились?','Твоя сверху. А кто сейчас улыбнулся?'][takes++%3];
        else say.textContent=pos.turn==='light'?'Морю ходить некуда. Снова твой ход.':'Море думает.';
        after(c,over?1500:700);
      }
      function after(c,ms){
        busy=pos.status==='playing'&&pos.turn==='dark';show(c);
        if(pos.status!=='playing') return done();
        if(busy) setTimeout(sea,ms);
      }
      function sea(){
        // Пока море не подросло, каждый третий ход оно делает наугад: новичку тоже надо узнать, каково победить.
        var m=level==='easy'&&Math.random()<.35?any(rules.getLegalMoves(pos,'dark','C')):engine.chooseMove(pos,{rule:'C',difficulty:level,persona:any(['architect','hunter','sentinel','trickster']),seed:Math.floor(Math.random()*1e9)}).move,was=pos.board[m.cell][0];
        pos=rules.applyMove(pos,m,'C');
        say.textContent=pos.turn==='dark'?'Тебе ходить некуда, море ходит ещё раз.':was?['Твою волну накрыли. Дёрнулось? Один выдох, потом ход.','Снова накрыли. Где на этот раз: челюсть, грудь, палец?','Накрыли. Заметь слово, которое ты сейчас не сказал вслух.'][hits++%3]:'Твой ход.';
        // Глазами ход видно, а диктору его надо назвать.
        say.insertBefore(el('span','sr-only','Море: волна '+m.rank+', клетка '+(m.cell+1)+'. '),say.firstChild);
        after(m.cell,1500);
      }
      function done(){
        var me=pos.status==='win'&&pos.winner==='light';
        say.textContent=pos.status==='draw'?'Ничья. Победителя нет, а ум всё равно проверяет, кто был лучше.':me?'Три в ряд, море отступило. Сладко? Посмотри, как быстро захотелось ещё.'+(level==='easy'?' Кстати, море подросло.':''):'Море взяло своё. Где сейчас сжалось? И чей это палец уже летит к кнопке?';
        if(me) level='medium';go.textContent='Ещё партию';show();
      }
      go.addEventListener('click',function(){
        if(busy) return;busy=true;
        (rules?Promise.resolve():Promise.all([import('/sinee-more/ai/rules.js'),import('/sinee-more/ai/engine.js')]).then(function(m){rules=m[0];engine=m[1];})).then(function(){
          busy=false;pos=rules.createInitialPosition('light');pick=0;field.hidden=hand.hidden=false;say.textContent='Выбери волну внизу, потом клетку.';show();mine[0].focus({preventScroll:true});
        },function(){busy=false;say.textContent='Море не загрузилось. Тогда просто выдохни и попробуй ещё раз.';});
      });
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
      box.insertBefore(el('p','live-say',location.pathname==='/opyty/'?'Донеси чашу и не расплескай.':'Нет стакана под рукой? Есть чаша.'),box.firstChild);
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
