/* Tomolo site motion and small interactions. Everything degrades to a still, readable page. */
(function(){
  /* short links: …/#app opens the phone preview */
  try{var h=(location.hash||'').toLowerCase();if(h==='#app'||h==='#app-preview'){location.replace('app-preview.html');return}}catch(e){}
  var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  var still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine=window.matchMedia&&matchMedia('(pointer:fine)').matches;
  var store={get:function(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

  /* glass nav */
  var nav=$('.nav');
  if(nav){var onS=function(){nav.classList.toggle('scrolled',scrollY>30)};addEventListener('scroll',onS,{passive:true});onS();
    var mb=$('.menu',nav);if(mb)mb.addEventListener('click',function(){var o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o)})}

  /* split text: wrap each word of [data-split] */
  $$('[data-split]').forEach(function(h){var d=+(h.dataset.delay||0.1);var words=h.textContent.trim().split(/\s+/);h.setAttribute('aria-label',h.textContent.trim());
    h.innerHTML=words.map(function(w,i){return '<span class="sw" aria-hidden="true" style="animation-delay:'+(d+i*0.07).toFixed(2)+'s">'+w.replace(/</g,'&lt;')+'</span>'}).join(' ')});

  /* scroll reveal */
  var rvs=$$('.rv,.reveal-img');
  if('IntersectionObserver' in window&&!still){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -10% 0px'});
    rvs.forEach(function(e,i){if(e.parentElement)e.style.setProperty('--i',[].indexOf.call(e.parentElement.children,e)%6);io.observe(e)})}
  else rvs.forEach(function(e){e.classList.add('in')});

  /* scroll text fill */
  var fills=$$('.fill');if(fills.length&&!still){var fl=function(){fills.forEach(function(f){var r=f.getBoundingClientRect(),k=Math.max(0,Math.min(1,(innerHeight*.85-r.top)/(innerHeight*.6)));f.style.backgroundPosition=(100-k*100)+'% 0'})};addEventListener('scroll',fl,{passive:true});fl()}
  else fills.forEach(function(f){f.classList.remove('fill')});

  /* counters */
  var nums=$$('[data-count]');if('IntersectionObserver' in window){var cio=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;cio.unobserve(e.target);var el=e.target,end=+el.dataset.count;if(still){el.textContent=end;return}var t0=performance.now(),dur=1400;
    (function step(t){var k=Math.min(1,(t-t0)/dur);el.textContent=Math.round(end*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(step)})(t0)})},{threshold:.6});nums.forEach(function(n){cio.observe(n)})}

  /* tilt cards + magnetic buttons + button glow */
  if(fine&&!still){
    $$('[data-tilt]').forEach(function(c){c.addEventListener('mousemove',function(e){var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform='perspective(900px) rotateX('+(-y*6)+'deg) rotateY('+(x*8)+'deg) translateY(-4px)'});c.addEventListener('mouseleave',function(){c.style.transform=''})});
    $$('.btn').forEach(function(b){b.addEventListener('mousemove',function(e){var r=b.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;b.style.setProperty('--x',x+'px');b.style.setProperty('--y',y+'px');if(b.hasAttribute('data-mag'))b.style.transform='translate('+((x-r.width/2)*.18)+'px,'+((y-r.height/2)*.25)+'px)'});b.addEventListener('mouseleave',function(){b.style.transform=''})});
  }

  /* hero scene: a little depth on pointer move, and Tomo's eye follows the cursor */
  var sc=$('.scene');
  if(sc&&fine&&!still){var fr=$('.frame',sc),tm=$('.tomo',sc),pu=$('.pupil',sc);
    document.addEventListener('mousemove',function(e){var px=e.clientX/innerWidth,py=e.clientY/innerHeight,mx=(px-.5)*2,my=(py-.5)*2;
      if(tm)tm.style.transform='translate('+(mx*6)+'px,'+(my*4)+'px)';
      if(pu){var r=pu.getBoundingClientRect(),ex=e.clientX-(r.left+r.width/2),ey=e.clientY-(r.top+r.height/2),n=Math.max(1,Math.hypot(ex,ey));pu.style.transform='translate('+(ex/n*30)+'%,'+(ey/n*30)+'%)'}},{passive:true})}

  /* home: the framed world shows the language you point at, and slowly tours them all */
  var cyc=$('[data-cycle]');
  if(cyc){var ws=$$('.w',cyc),info=JSON.parse(cyc.dataset.cycle),sign=$('.sign',cyc),pills=$$('[data-pick]'),cur=0,timer=null,lo=$('.lobox img',cyc),note=$('#heroNote');
    var load=function(x){if(x&&(innerWidth<=760?x.dataset.src.replace('.webp','-m.webp'):x.dataset.src)){x.src=(innerWidth<=760?x.dataset.src.replace('.webp','-m.webp'):x.dataset.src);delete x.dataset.src}};
    var show=function(i){if(i===cur&&ws[i].classList.contains('on'))return;cur=i;load(ws[i]);load(ws[(i+1)%ws.length]);ws.forEach(function(x,k){x.classList.toggle('on',k===i)});
      if(sign){sign.style.opacity=0;setTimeout(function(){sign.textContent=info[i].sign;sign.style.fontFamily=info[i].font;sign.style.opacity=1},250)}
      pills.forEach(function(c,k){c.setAttribute('aria-current',k===i?'true':'false')});
      if(note)note.innerHTML='<span class="ic" style="font-family:'+info[i].font+'">'+info[i].g+'</span><span><b>'+info[i].hello+'</b><span>“Hello” in '+info[i].en+'. Pick a world and step in.</span></span>';
      if(lo&&!still){lo.classList.remove('pop');void lo.offsetWidth;lo.classList.add('pop')}};
    var go=function(){if(still)return;clearInterval(timer);timer=setInterval(function(){show((cur+1)%ws.length)},5200)};
    pills.forEach(function(c,k){c.addEventListener('mouseenter',function(){show(k);clearInterval(timer)});c.addEventListener('focus',function(){show(k);clearInterval(timer)});c.addEventListener('mouseleave',go)});
    ws[0].classList.add('on');pills[0]&&pills[0].setAttribute('aria-current','true');setTimeout(function(){load(ws[1])},1500);go()}


  /* tabs: click or arrow keys */
  $$('[role=tablist]').forEach(function(tl){var ts=$$('[role=tab]',tl);
    var sel=function(t,focus){ts.forEach(function(x){var on=x===t;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;var p=document.getElementById(x.getAttribute('aria-controls'));if(p)p.hidden=!on});if(focus)t.focus();try{t.scrollIntoView({block:'nearest',inline:'nearest'})}catch(e){}};
    ts.forEach(function(t,i){t.addEventListener('click',function(){sel(t)});t.addEventListener('keydown',function(e){var k=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(k){e.preventDefault();sel(ts[(i+k+ts.length)%ts.length],true)}})})});

  /* games filter */
  $$('[data-gfilter]').forEach(function(box){var btns=$$('button',box),items=$$(box.dataset.gfilter);
    btns.forEach(function(b){b.addEventListener('click',function(){btns.forEach(function(x){x.setAttribute('aria-pressed',x===b)});var v=b.dataset.v;
      items.forEach(function(it){it.hidden=!(v==='all'||(' '+it.dataset.tags+' ').indexOf(' '+v+' ')>=0)})})})});

  /* returning visitor + word pocket */
  var vis=store.get('tomolo.visit',{n:0,words:[]});vis.n++;store.set('tomolo.visit',vis);
  var greet=$('[data-back]');if(greet&&vis.n>1){greet.textContent=greet.dataset.back;greet.hidden=false}
  var pocket=$('#pocket');
  var drawPocket=function(){if(!pocket)return;var ws=(store.get('tomolo.visit',{words:[]}).words||[]).slice(-6);pocket.innerHTML='<span>Your word pocket:</span>'+(ws.length?ws.map(function(w){return '<span class="w">'+w.replace(/</g,'&lt;')+'</span>'}).join(''):'<span style="color:var(--muted)">empty. Pick the right meaning to add your first word.</span>')};drawPocket();

  window.tomoloReward=function(el,w){reward(el,w)};
  /* small rewards: a burst of colour and a +1 word chip; a light tap on phones */
  var reward=function(el,word){try{navigator.vibrate&&navigator.vibrate([12,40,18])}catch(e){}if(still)return;var r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,cols=['#FF5A7A','#2F49D1','#F2B84B','#1F8A75','#9B7BFF'];
    for(var i=0;i<16;i++){var s=document.createElement('span');s.className='spark';var a=Math.PI*2*i/16,d=50+Math.random()*50;s.style.cssText='left:'+cx+'px;top:'+cy+'px;background:'+cols[i%5]+';--sx:'+(Math.cos(a)*d)+'px;--sy:'+(Math.sin(a)*d)+'px';document.body.appendChild(s);setTimeout(function(x){return function(){x.remove()}}(s),800)}
    if(!word)return;var p=document.createElement('span');p.className='plus';p.textContent='+1 '+word;p.style.left=(r.right-110)+'px';p.style.top=(r.top-10)+'px';document.body.appendChild(p);setTimeout(function(){p.remove()},1200)};
  document.addEventListener('pointerdown',function(e){if(e.pointerType==='touch'&&e.target.closest&&e.target.closest('a,button')){try{navigator.vibrate&&navigator.vibrate(6)}catch(x){}}},{passive:true});

  /* language page: listen + mini lesson */
  var say=function(t,lang){if(window.TomoloVoice&&TomoloVoice.play(String(lang).slice(0,2).toLowerCase(),t))return;try{var u=new SpeechSynthesisUtterance(t);u.lang=lang;u.rate=.85;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}};
  /* word of the day: a real one from the lessons, changing at the visitor's own midnight */
  (function(){var d=$('#dayWords'),w=$('.wod');if(!d||!w)return;try{var L=JSON.parse(d.textContent),n=new Date(),k=Math.floor(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/864e5),s=37;while(L.length%s===0)s+=2;var x=L[k*s%L.length];w.querySelector('.big').textContent=x[0];w.querySelector('.sub').textContent=(x[1]?x[1]+' · ':'')+x[2];w.querySelector('[data-say]').dataset.say=x[0]}catch(e){}})();
  $$('[data-say]').forEach(function(b){b.addEventListener('click',function(){say(b.dataset.say,b.dataset.lang||document.documentElement.lang)})});
  var ls=$('#lesson');
  if(ls){var opts=$$('.opt',ls),fb=$('#fb'),tomo=$('.tomo>div'),reply=$('#reply');
    opts.forEach(function(o){o.addEventListener('click',function(){if(ls.dataset.done)return;
      if(o.dataset.ok){o.classList.add('good');reward(o,ls.dataset.key);document.dispatchEvent(new Event('tomolo:correct'));ls.dataset.done=1;opts.forEach(function(x){x.disabled=true});fb.textContent=fb.dataset.ok;
        if(tomo&&!still){tomo.classList.remove('hop');void tomo.offsetWidth;tomo.classList.add('hop')}
        if(reply){reply.hidden=false}var lo=$('#loReact')||$('.lobox img');if(lo&&lo.src.indexOf('lo_cup')>=0){lo.src=lo.src.replace('lo_cup','lo_cheer');if(!still){lo.classList.remove('pop');void lo.offsetWidth;lo.classList.add('pop')}}say(ls.dataset.phrase,ls.dataset.lang);
        var v=store.get('tomolo.visit',{n:1,words:[]});v.words=(v.words||[]).filter(function(w){return w!==ls.dataset.key});v.words.push(ls.dataset.key);store.set('tomolo.visit',v);drawPocket()}
      else{o.classList.remove('bad');void o.offsetWidth;o.classList.add('bad');fb.textContent=fb.dataset.hint}})})}

  /* word of the day countdown to local midnight */
  var clk=$('[data-midnight]');if(clk){var tick=function(){var n=new Date(),m=new Date(n);m.setHours(24,0,0,0);var s=Math.max(0,(m-n)/1000|0);clk.textContent=String(s/3600|0).padStart(2,'0')+':'+String(s%3600/60|0).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};tick();setInterval(tick,1000)}

  /* "tell me when it opens" buttons keep a local note only: no data leaves the browser */
  $$('[data-notify]').forEach(function(b){var k='tomolo.notify.'+b.dataset.notify,on=store.get(k,false);var set=function(){b.textContent=on?'Saved on this device ✓':b.dataset.label;b.setAttribute('aria-pressed',on)};b.dataset.label=b.textContent;set();
    b.addEventListener('click',function(e){e.preventDefault();on=!on;store.set(k,on);set()})});
})();

/* ===== Plan: onboarding, resume card, today's goal ===== */
(function(){
  var KEY='tomolo.plan', NAMES={ko:'Korean',ja:'Japanese',es:'Spanish',fr:'French',si:'Sinhala',ta:'Tamil'},
      GOALS={travel:'travel',study:'study and exams',work:'work',fun:'shows, music and fun',family:'family and friends'};
  function get(){try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){return null}}
  function set(p){try{localStorage.setItem(KEY,JSON.stringify(p))}catch(e){}}
  function today(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
  var dlg=document.getElementById('onb');
  if(dlg&&dlg.showModal){
    var plan={}, step=1, back=dlg.querySelector('.back'), dots=dlg.querySelectorAll('.dots i');
    function show(n){step=n;dlg.querySelectorAll('.st').forEach(function(s){s.classList.toggle('on',+s.dataset.st===n)});
      dots.forEach(function(d,i){d.classList.toggle('on',i<Math.min(n,3))});back.hidden=(n===1||n===4);
      var f=dlg.querySelector('.st.on button, .st.on a');f&&f.focus();}
    document.querySelectorAll('[data-onboard]').forEach(function(a){a.addEventListener('click',function(e){
      e.preventDefault();plan={};dlg.querySelectorAll('.opts button').forEach(function(b){b.removeAttribute('aria-pressed')});
      var pre=document.querySelector('.pill.sel');show(1);dlg.showModal();});});
    dlg.querySelectorAll('.opts').forEach(function(box){box.addEventListener('click',function(e){
      var b=e.target.closest('button');if(!b)return;box.querySelectorAll('button').forEach(function(x){x.removeAttribute('aria-pressed')});
      b.setAttribute('aria-pressed','true');navigator.vibrate&&navigator.vibrate(8);
      var k=box.classList.contains('lang')?'lang':box.classList.contains('goal')?'goal':'mins';plan[k]=b.dataset.v;
      setTimeout(function(){
        if(step<3)show(step+1);else{
          plan.start=today();plan.days=[];set(plan);
          document.getElementById('onbSum').textContent=NAMES[plan.lang]+' for '+GOALS[plan.goal]+', '+plan.mins+' minutes a day. Tomo and Lo will keep you company.';
          document.getElementById('onbGo').href=plan.lang+'.html#try';show(4);
          window.tomoloReward&&window.tomoloReward(document.getElementById('onbGo'));}
      },220);});});
    back.addEventListener('click',function(){show(Math.max(1,step-1))});
    dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});
  }
  var p=get(), r=document.getElementById('resume');
  if(r&&p&&p.lang){
    var done=(p.days||[]).indexOf(today())>-1;
    document.getElementById('resumeT').textContent=done?'Today’s '+NAMES[p.lang]+' is done. See you tomorrow!':'Your '+p.mins+' minutes of '+NAMES[p.lang]+' are waiting.';
    var nd=(p.days||[]).length;document.getElementById('resumeS').textContent=nd?nd+' day'+(nd===1?'':'s')+' learned so far':'Day 1 starts today';
    document.getElementById('resumeGo').href=p.lang+'.html#try';r.hidden=false;
  }
  var code=document.body.dataset.lang, ht=document.querySelector('.hero .htext');
  if(code&&ht&&p&&p.lang===code){
    var g=document.createElement('div');g.className='goalchip';
    var done2=(p.days||[]).indexOf(today())>-1;
    g.innerHTML='<span class="ring'+(done2?' full':'')+'" aria-hidden="true"></span><span><b>'+(done2?'Goal done today':p.mins?'Today: '+p.mins+' minutes':'Today’s lesson')+'</b><span>'+((p.days||[]).length?((p.days||[]).length)+' days learned':'Day 1')+(GOALS[p.goal]?' · for '+GOALS[p.goal]:'')+'</span></span>';
    ht.insertBefore(g,ht.firstChild);
    document.addEventListener('tomolo:dayDone',function(){g.querySelector('.ring').classList.add('full');g.querySelector('b').textContent='Goal done today';});
  }
  function markDay(e){var q=get();if(!q){var l=(e&&e.detail&&e.detail.lang)||code||'';try{l=l||JSON.parse(localStorage.getItem('tomolo.practice'))||''}catch(x){}q={lang:NAMES[l]?l:'',start:today(),days:[]}}q.days=q.days||[];if(q.days.indexOf(today())<0){q.days.push(today());set(q);document.dispatchEvent(new Event('tomolo:dayDone'));}}
  document.addEventListener('tomolo:correct',markDay);document.addEventListener('tomolo:lesson',markDay);
  /* path: mark finished units and the next one */
  var path=document.querySelector('#path .path');
  if(code&&path){var lp={};try{lp=(JSON.parse(localStorage.getItem('tomolo.lessons')||'{}')[code])||{}}catch(e){}
    var done=lp.done||[],nextSet=false;
    path.querySelectorAll('[data-u]').forEach(function(a){var n=+a.dataset.u;
      if(done.indexOf(n)>-1){a.classList.add('done');a.querySelector('.lv').textContent=a.closest('.cps')?'✓':'✓ Done';}
      else if(!nextSet){nextSet=true;a.classList.add('next');a.insertAdjacentHTML('beforeend','<span class="nextchip">Start</span>');}});var ho=location.hash.length>1&&document.getElementById(location.hash.slice(1)),nx=path.querySelector('.next'),op=ho&&ho.closest('.cps')?ho:nx&&nx.closest('details');if(op&&op.tagName==='DETAILS'){path.querySelectorAll('details').forEach(function(d){d.open=d===op});if(op===ho)op.scrollIntoView({block:'start'})}}
})();

/* ===== The door: a ring of the o opens, and you step into that language ===== */
(function(){
  var D={ko:['#B4355B','#FFDDE6','안녕!'],ja:['#347147','#DCEBD2','こんにちは'],es:['#AA4526','#FBE0C4','¡Hola!'],fr:['#3F59CC','#DCE2FA','Bonjour !'],si:['#1A7361','#D2EEE2','ආයුබෝවන්'],ta:['#A6386A','#F5D7E7','வணக்கம்']};
  var still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function make(c,x,y,cls){var d=document.createElement('div');d.className='door '+cls;d.setAttribute('aria-hidden','true');d.style.cssText='--dx:'+x+'px;--dy:'+y+'px;--da:'+D[c][0]+';--ds:'+D[c][1];d.innerHTML='<i></i><b lang="'+c+'">'+D[c][2]+'</b>';document.body.appendChild(d);return d}
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[data-door]');if(!a||still||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;
    var c=a.dataset.door;if(!D[c])return;e.preventDefault();
    /* the picture itself grows until you are standing in it; the next page picks it up at the same size */
    var pic=a.querySelector('.im')||document.querySelector('.hero .scene.world .frame'),pr=pic&&pic.getBoundingClientRect();
    if(pr&&pr.bottom>0&&pr.top<innerHeight&&pic.animate){var o=document.createElement('div'),im=new Image(),W=document.documentElement.clientWidth;o.setAttribute('aria-hidden','true');o.className='wgrow';
      o.style.cssText='left:'+pr.left+'px;top:'+pr.top+'px;width:'+pr.width+'px;height:'+pr.height+'px;background-image:url(img/worlds/'+c+'-s.webp)';im.alt='';im.src='img/worlds/'+c+'.webp';o.appendChild(im);
      var hi=document.createElement('b');hi.lang=c;hi.textContent=D[c][2];o.appendChild(hi);document.body.appendChild(o);
      o.animate([{left:pr.left+'px',top:pr.top+'px',width:pr.width+'px',height:pr.height+'px',borderRadius:'24px'},{left:0,top:0,width:W+'px',height:innerHeight+'px',borderRadius:'0px'}],{duration:640,easing:'cubic-bezier(.6,0,.15,1)',fill:'forwards'});
      var went=false,go=function(){if(went)return;went=true;try{sessionStorage.setItem('tomolo.world',JSON.stringify({k:c,at:Date.now()}))}catch(x){}location.href=a.href};setTimeout(go,760);o.addEventListener('click',go);return}
    var r=a.getBoundingClientRect();make(c,e.clientX||r.left+r.width/2,e.clientY||r.top+r.height/2,'open');
    try{sessionStorage.setItem('tomolo.door',c)}catch(x){}setTimeout(function(){location.href=a.href},620)});
  window.addEventListener('pageshow',function(e){if(e.persisted)document.querySelectorAll('.door,.wgrow').forEach(function(d){d.remove()})});
  var c;try{c=sessionStorage.getItem('tomolo.door');sessionStorage.removeItem('tomolo.door')}catch(x){}
  if(c&&D[c]&&!still&&document.body.dataset.lang===c){var d=make(c,innerWidth/2,innerHeight*.46,'reveal');setTimeout(function(){d.remove()},900)}
})();
(function(){
  /* phone tab bar */
  var t=document.querySelector('.tabbar');if(t){var f=location.pathname.split('/').pop()||'index.html',L='';try{L=(JSON.parse(localStorage.getItem('tomolo.plan')||'{}')||{}).lang||''}catch(e){}
    if(L)t.querySelector('[data-tab=learn]').href=L+'.html#path';
    var k=/^(index\.html|)$/.test(f)?'home':/^(ko|ja|es|fr|si|ta)\.html$/.test(f)?'learn':/^arcade/.test(f)?'games':/^(classes|teacher|teachers|teach|checkout)\.html$/.test(f)?'classes':/^my/.test(f)?'me':'';
    var a=k&&t.querySelector('[data-tab='+k+']');if(a)a.setAttribute('aria-current','page')}
  /* long paths show the next few lessons first */
  var p=document.querySelector('#path .path');if(p&&!p.classList.contains('cps')&&p.children.length>8){var it=[].slice.call(p.children),n=Math.max(0,it.findIndex(function(x){return x.classList.contains('next')})),from=Math.max(0,Math.min(n,it.length-8)),b=document.createElement('button');b.type='button';b.className='btn b-soft pathmore';b.textContent='Show all '+it.length+' lessons';
    it.forEach(function(x,i){x.hidden=i<from||i>=from+8});p.after(b);b.onclick=function(){it.forEach(function(x){x.hidden=false});b.remove();it[0].focus()}}
  document.addEventListener('keydown',function(e){var n=document.querySelector('.nav.open');if(e.key==='Escape'&&n){n.classList.remove('open');var m=n.querySelector('.menu');m.setAttribute('aria-expanded','false');m.focus()}});
})();
/* the daily call: rings once, only while Tomolo is open, only if the learner asked for it */
(function(){'use strict';
  var g=function(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},busy=/talk|lesson-|checkout|mock|tonight|saga|play|admin|app|teach|lms/.test((location.pathname.split('/').pop()||'').replace('tomolo-app',''));
  function day(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
  function look(){var a=g('tomolo.ringat');if(!a||!/^\d\d:\d\d$/.test(a.t||'')||g('tomolo.rang')===day()||document.hidden||document.querySelector('dialog[open],.inc'))return;var n=new Date(),m=n.getHours()*60+n.getMinutes(),t=+a.t.slice(0,2)*60+ +a.t.slice(3);if(m<t||m>t+120)return;
    var calls=g('tomolo.calls')||[],l=calls[calls.length-1];try{localStorage.setItem('tomolo.rang',JSON.stringify(day()))}catch(e){return}if(l&&new Date(l.at).toDateString()===n.toDateString())return;ring(a)}
  function ring(a){var nm=a.w==='lo'?'Lo':'Tomo',d=document.createElement('div');d.className='inc';d.setAttribute('role','alertdialog');d.setAttribute('aria-label',nm+' is calling');d.innerHTML='<img src="img/tomolo/'+(a.w==='lo'?'lo_phone':'tomo_wave')+'.webp" alt=""><div><b>'+nm+' is calling</b><p>A few minutes in '+({ko:'Korean',ja:'Japanese',es:'Spanish',fr:'French',si:'Sinhala',ta:'Tamil'}[a.l]||'Korean')+'?</p></div><div class="incb"><button type="button" data-n>Not today</button><button type="button" class="y" data-y>Answer</button></div>';document.body.appendChild(d);
    var off=setTimeout(function(){d.remove()},45000);d.onclick=function(e){var b=e.target.closest('button');if(!b)return;clearTimeout(off);d.remove();if('y' in b.dataset)answer(a)};d.onkeydown=function(e){if(e.key==='Escape'){clearTimeout(off);d.remove()}}}
  function answer(a){window.TOMOLO_ANSWER={w:a.w,l:a.l};var o=document.createElement('div');o.className='incfull';o.innerHTML='<div id="talk" class="tk"></div>';document.body.appendChild(o);document.documentElement.style.overflow='hidden';[].forEach.call(document.body.children,function(c){if(c!==o&&c.tagName!=='SCRIPT')c.inert=true});
    var need=[];if(!window.TomoloFSRS)need.push('fsrs.min');if(!window.TomoloReview)need.push('review');need.push('talk');need.forEach(function(n){var x=document.createElement('script');x.src='js/'+n+'.js';x.async=false;document.body.appendChild(x)})}
  if(!busy){setTimeout(look,3500);setInterval(look,30000)}
  /* My learning: how much you have spoken */
  window.tomoloCalls=function(){[].forEach.call(document.querySelectorAll('[data-calls]'),function(b){var c=(g('tomolo.calls')||[]).filter(function(x){return x&&x.at}),w=c.filter(function(x){return Date.now()-x.at<6048e5}),mi=Math.round(w.reduce(function(n,x){return n+(x.sec||0)},0)/60),rs=c.filter(function(x){return x.r}).slice(-6),av=function(x){return x.r.reduce(function(p,q){return p+q},0)/4};
    b.innerHTML='<div class="cbx"><img src="img/tomolo/tomo_wave.webp" alt=""><div><h2>Speaking</h2><p>'+(c.length?(w.length?'This week: '+w.length+' call'+(w.length===1?'':'s')+(mi?', '+mi+' minute'+(mi===1?'':'s')+' out loud':'')+'.':'No calls this week yet.'):'Say your first sentence out loud. Tomo has time now.')+'</p>'+(rs.length>1?'<p class="cbs" role="img" aria-label="Your last '+rs.length+' practice scores, out of 5: '+rs.map(function(x){return av(x).toFixed(1)}).join(', ')+'">'+rs.map(function(x){return '<i style="--v:'+av(x)/5+'"></i>'}).join('')+'<span>Last '+rs.length+' practice scores</span></p>':'')+'</div><a class="btn b-main" href="talk.html">Call Tomo</a></div>'})};window.tomoloCalls();
})();
