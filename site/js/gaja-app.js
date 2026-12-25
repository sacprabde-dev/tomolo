/* Tomolo — mobile app (installable web app)
   Tabs: Home · Learn · Words · Play · Me. Progress is stored on this device (localStorage key gaja-app-v1).
   Original code for Wayfold. */
(function(){
'use strict';
var KEY='gaja-app-v1',GAMEKEY='gaja-play-v2';
var CUR=window.CURRICULUM||[],CO=window.PLAY_COURSE||[],ST=window.PLAY_STORY||{S:[],REG:{}};
var T=function(s){return window.gajaT?window.gajaT(s):s};
var TN=function(s,o){s=T(s);for(var k in o)s=s.split('{'+k+'}').join(o[k]);return s};
var L=function(){return window.gajaLang?window.gajaLang():'en'};
var E=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var pad=function(n){return (n<10?'0':'')+n};
var dkey=function(d){d=d||new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
var dayDiff=function(a,b){return Math.round((new Date(b+'T12:00')-new Date(a+'T12:00'))/864e5)};
var shuf=function(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a};
var root=document.getElementById('app');
var IMG=function(n){return 'img/play/'+n+'.webp'};
function im(n,cls,alt,st){return '<img src="'+IMG(n)+'" alt="'+E(alt||'')+'" class="'+(cls||'')+'"'+(st?' style="'+st+'"':'')+' onerror="this.onerror=null;this.src=\'img/dalbi-wave.webp\'">'}
var DAILY=5,CAP=10,FCMAX=2,COST=2,FREE_PER_COURSE=2,TICKET=300,TWEEK=2;
function wkKey(){var d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+3-(d.getDay()+6)%7);var y=new Date(d.getFullYear(),0,4);return d.getFullYear()+'-'+(1+Math.round(((d-y)/864e5-3+(y.getDay()+6)%7)/7))}
function tix(){var t;try{t=JSON.parse(localStorage.getItem('gaja-tickets'))||{}}catch(e){t={}}var w=wkKey();if(t.wk!==w){t.wk=w;t.got=0}t.n=t.n||0;return t}
function tixSave(t){try{localStorage.setItem('gaja-tickets',JSON.stringify(t))}catch(e){}}
function sagaS(){try{return JSON.parse(localStorage.getItem('gaja-saga-v1'))}catch(e){return null}}
function gameCoins(){var g=sagaS();return g&&g.coins||0}
function swapCoins(){var g=sagaS(),t=tix();if(!g||(g.coins||0)<TICKET||t.got>=TWEEK)return false;g.coins-=TICKET;t.n++;t.got++;try{localStorage.setItem('gaja-saga-v1',JSON.stringify(g))}catch(e){return false}tixSave(t);return true}
var LEVELS=[['Nothing yet','hangul'],['I can read Hangul','beginner-1'],['Basic phrases','beginner-2'],['Simple conversations','intermediate-1'],['Intermediate or higher','intermediate-2']];
var GOALS=[5,10,15,20];

/* ---------------- state ---------------- */
function fresh(){return {v:1,profile:null,credits:5,cday:dkey(),streak:0,best:0,last:null,days:{},done:{},unlocked:{},plus:false,known:{},seenW:0,deck:2,mins:{},course:null,email:''}}
var S;
function load(){try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){S=null}if(!S||S.v!==1)S=fresh();var f=fresh();for(var k in f)if(!(k in S))S[k]=f[k];
  var t=dkey();if(S.cday!==t){S.credits=Math.min(CAP,S.credits+DAILY);S.cday=t;S.gift=1}if(window.TomoloCredits){S.credits=TomoloCredits.left();S.plus=TomoloCredits.plus()}
  if(S.last&&dayDiff(S.last,t)>1)S.streak=0}
function save(){if(window.TomoloCredits)TomoloCredits.set(S.credits);try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function game(){try{return JSON.parse(localStorage.getItem(GAMEKEY))||null}catch(e){return null}}
function stones(){var g=game();if(!g||!g.done)return 0;var n=0;for(var i=0;i<30;i++)if(g.done[i+'-4-1'])n++;return n}
function practised(min){var t=dkey();S.mins[t]=(S.mins[t]||0)+min;if(S.last!==t){S.streak=(S.last&&dayDiff(S.last,t)===1)?S.streak+1:1;S.best=Math.max(S.best,S.streak);S.last=t}S.days[t]=1;save()}
function today(){return S.mins[dkey()]||0}
function goal(){return (S.profile&&S.profile.goal)||10}

/* ---------------- course helpers ---------------- */
function course(id){for(var i=0;i<CUR.length;i++)if(CUR[i].id===id)return CUR[i];return CUR[0]}
function flat(c){var a=[];c.units.forEach(function(u,ui){u.lessons.forEach(function(l,li){a.push({u:ui,l:li,t:l[0],k:l[1],id:ui+'-'+li,unit:u.name})})});return a}
function doneN(c){var d=S.done[c.id]||{},n=0;for(var k in d)n++;return n}
function isDone(c,id){return !!(S.done[c.id]&&S.done[c.id][id])}
function isOpen(c,idx,id){return S.plus||idx<FREE_PER_COURSE||isDone(c,id)||!!(S.unlocked[c.id+'/'+id])}
function myCourse(){var id=S.course;if(!id&&S.profile){var lv=LEVELS[S.profile.level||0];id=lv?lv[1]:'hangul'}return course(id||'hangul')}
function nextLesson(c){var a=flat(c);for(var i=0;i<a.length;i++)if(!isDone(c,a[i].id))return {x:a[i],i:i};return {x:a[a.length-1],i:a.length-1}}
function cTitle(c){return T(c.title)}

/* ---------------- shell ---------------- */
var TABS=[['home','🏠','Today'],['learn','📚','Learn'],['words','🃏','Words'],['play','🌕','Adventure'],['me','🐰','Me']];
function langSel(id){return '<select data-noi18n class="a-lang" id="'+(id||'alang')+'" aria-label="Language">'+(window.LANGS||[]).map(function(l){return '<option value="'+l[0]+'"'+(L()===l[0]?' selected':'')+'>'+E(l[1])+'</option>'}).join('')+'</select>'}
function bindLang(){$$('.a-lang').forEach(function(s){s.onchange=function(){if(window.setLang)setLang(s.value,true);setTimeout(route,30)}})}
function shell(tab,body,opts){opts=opts||{};
  root.innerHTML='<div class="a-screen'+(opts.full?' full':'')+'">'+(opts.full?'':'<header class="a-top"><a href="#home" class="a-logo" aria-label="Tomolo"><img src="img/logo.svg" alt="Tomolo"></a><div class="a-pills"><button class="a-pill" data-m="streak" aria-label="'+E(T('Day streak'))+'">🔥 '+S.streak+'</button><button class="a-pill" data-m="credits" aria-label="'+E(T('Credits'))+'">🌙 '+(S.plus?'∞':S.credits)+'</button></div></header>')+
  '<main class="a-main" id="amain">'+body+'</main>'+(opts.full?'':'<nav class="a-tabs" aria-label="'+E(T('App'))+'">'+TABS.map(function(t){return '<a href="#'+t[0]+'" class="a-tab"'+(tab===t[0]?' aria-current="page"':'')+'><span class="ic">'+t[1]+'</span><span>'+E(T(t[2]))+'</span></a>'}).join('')+'</nav>')+'</div>';
  $$('[data-m]').forEach(function(b){b.onclick=function(){info(b.getAttribute('data-m'))}});
  bindLang();var m=$('#amain');if(m&&!opts.keep)m.scrollTop=0}
function modal(html,cls){var w=document.createElement('div');w.className='a-mdl';w.innerHTML='<div class="a-sheet '+(cls||'')+'" role="dialog" aria-modal="true">'+html+'</div>';document.body.appendChild(w);
  requestAnimationFrame(function(){w.classList.add('on')});w.addEventListener('click',function(e){if(e.target===w||e.target.closest('[data-close]'))close()});
  function close(){w.classList.remove('on');setTimeout(function(){w.remove()},200)}return {el:w,close:close}}
function toast(m){if(window.gajaToast)gajaToast(E(m))}
function info(k){
  if(k==='streak')modal('<div class="a-mhead">'+im('d-festival','a-mimg')+'<h3>'+E(TN('{n} day streak',{n:S.streak}))+'</h3><p>'+E(T('Practise a little every day to keep your streak glowing. Even one lesson or ten flashcards counts.'))+'</p><p class="a-muted">'+E(TN('Best streak: {n} days',{n:S.best}))+'</p></div><button class="k-btn rose wide" data-close>'+E(T('Got it'))+'</button>');
  if(k==='credits')modal('<div class="a-mhead">'+im('d-cheer','a-mimg')+'<h3>'+E(T('Moon credits'))+' 🌙 '+(S.plus?'∞':S.credits)+'</h3><p>'+E(TN('You get {n} free credits every day. Unlock a lesson for {c} credits.',{n:DAILY,c:COST}))+'</p><ul class="a-list"><li>✅ '+E(T('Finish a lesson: +1 credit'))+'</li><li>🃏 '+E(T('Review 10 flashcards: +1 credit (up to 2 a day)'))+'</li><li>🌕 '+E(T('Play the adventure to earn more'))+'</li></ul>'+(S.plus?'':'<p class="a-tix">🎟️ '+E(TN('Free class tickets: {n}',{n:tix().n}))+'<br><small>'+E(TN('Earn free class tickets in Dalbi’s adventure: {c} coins = 1 lesson, up to {n} a week.',{c:TICKET,n:TWEEK}))+'</small></p>')+'</div><a class="k-btn gold wide" href="pricing.html">👑 '+E(T('Tomolo Plus · no credit limit'))+'</a>'+(S.plus?'':'<a class="k-btn wide" href="saga.html" style="margin-top:8px">🪙 '+E(T('Play to earn coins'))+'</a>')+'<button class="k-btn wide" data-close style="margin-top:8px">'+E(T('Close'))+'</button>');
}

/* ---------------- splash + welcome ---------------- */
var WSLIDE=0;
function welcome(){var sl=[['d-wave','Learn Korean with Dalbi','A little moon rabbit who fell to earth is your guide — from your first 한글 letter to real conversations.'],['d-scholar','Lessons, words and stories','Short lessons, flashcards with real pronunciation, and an adventure through 30 Korean villages.'],['d-moon','Free credits every day','Practise every day, earn moon credits and unlock more lessons. Go unlimited with Tomolo Plus.']];
  var s=sl[WSLIDE];
  shell('', '<div class="a-wel" style="background-image:url('+IMG('bg-village')+')"><div class="a-wel-top"><img src="img/logo.svg" alt="Tomolo" class="a-wlogo">'+langSel('wlang')+'</div><div class="a-wel-art">'+im(s[0],'dalbi-anim idle')+'</div><div class="a-wel-card k-card"><h1>'+E(T(s[1]))+'</h1><p>'+E(T(s[2]))+'</p><div class="a-dots">'+sl.map(function(_,i){return '<i'+(i===WSLIDE?' class="on"':'')+'></i>'}).join('')+'</div>'+
  (WSLIDE<2?'<button class="k-btn rose wide" id="wn">'+E(T('Next'))+'</button>':'<button class="k-btn rose wide" id="wn">'+E(T('Get started'))+'</button>')+'<a class="a-link" href="login.html">'+E(T('I already have an account'))+'</a></div></div>',{full:true});
  $('#wn').onclick=function(){if(WSLIDE<2){WSLIDE++;welcome()}else setup()};
  var x0=null,a=$('.a-wel');a.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});a.addEventListener('touchend',function(e){if(x0==null)return;var dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>50){WSLIDE=Math.max(0,Math.min(2,WSLIDE+(dx<0?1:-1)));welcome()}x0=null})}
var SU={level:0,goal:10};
function setup(){
  shell('', '<div class="a-setup"><div class="a-wel-top"><button class="a-x" id="sback" aria-label="'+E(T('Back'))+'">←</button>'+langSel('slang')+'</div><div class="a-guide">'+im('d-think','dalbi-anim idle')+'<div class="a-bub">'+E(T('Let’s set up your journey! It takes one minute.'))+'</div></div>'+
  '<div class="k-card a-form"><label for="sn">'+E(T('Name or nickname'))+'</label><input id="sn" maxlength="30" autocomplete="nickname" value="'+E(SU.name||'')+'">'+
  '<label for="sa">'+E(T('Your age'))+'</label><div class="a-age"><input id="sa" type="number" inputmode="numeric" min="5" max="120" value="'+E(SU.age||'')+'"><span>'+E(T('years old'))+'</span></div>'+
  '<div id="kid" class="a-kid" hidden><p>'+E(T('Learners under 16 need a parent or guardian’s permission, or must join through their school with a class code.'))+' <a href="children.html">'+E(T('Children’s Privacy Notice'))+'</a></p><label class="a-chk"><input type="checkbox" id="sg"> <span>'+E(T('My parent or guardian has agreed that I can use Tomolo (or I joined through my school).'))+'</span></label></div>'+
  '<span class="a-lab">'+E(T('How much Korean do you know?'))+'</span><div class="a-chips" id="slv">'+LEVELS.map(function(l,i){return '<button class="a-chip'+(SU.level===i?' on':'')+'" data-i="'+i+'">'+E(T(l[0]))+'</button>'}).join('')+'</div>'+
  '<span class="a-lab">'+E(T('Daily goal'))+'</span><div class="a-chips" id="sgl">'+GOALS.map(function(g){return '<button class="a-chip'+(SU.goal===g?' on':'')+'" data-g="'+g+'">'+E(TN('{n} min',{n:g}))+'</button>'}).join('')+'</div>'+
  '<label class="a-chk"><input type="checkbox" id="st"> <span>'+T('I agree to the <a href="terms.html">Terms of Service</a> and have read the <a href="privacy.html">Privacy Policy</a>.')+'</span></label>'+
  '<p class="a-muted a-small">'+E(T('No email needed to start. Your progress is saved on this device — you can add an email any time.'))+'</p><p class="a-err" id="serr" role="alert"></p>'+
  '<button class="k-btn rose wide" id="sgo">'+E(T('Start learning'))+'</button></div></div>',{full:true});
  $('#sback').onclick=function(){WSLIDE=2;welcome()};
  var age=$('#sa');function kid(){SU.age=age.value;var a=parseInt(age.value,10);$('#kid').hidden=!(a&&a<16)}age.oninput=kid;kid();
  $('#sn').oninput=function(){SU.name=this.value};
  $$('#slv .a-chip').forEach(function(b){b.onclick=function(){SU.level=+b.dataset.i;$$('#slv .a-chip').forEach(function(x){x.classList.toggle('on',x===b)})}});
  $$('#sgl .a-chip').forEach(function(b){b.onclick=function(){SU.goal=+b.dataset.g;$$('#sgl .a-chip').forEach(function(x){x.classList.toggle('on',x===b)})}});
  $('#sgo').onclick=function(){var n=$('#sn').value.trim(),a=parseInt(age.value,10),err=$('#serr');
    if(!n){err.textContent=T('Please enter your name.');return}
    if(!a||a<5||a>120){err.textContent=T('Please enter your age (5–120).');return}
    if(a<16&&!$('#sg').checked){err.textContent=T('Please confirm that a parent or guardian has agreed.');return}
    if(!$('#st').checked){err.textContent=T('Please agree to the Terms to continue.');return}
    S.profile={name:n,age:a,level:SU.level,goal:SU.goal,guardian:a<16,at:Date.now()};S.course=LEVELS[SU.level][1];
    try{localStorage.setItem('gaja-consent',JSON.stringify({terms:true,guardian:a<16,age:a,at:new Date().toISOString(),src:'app'}))}catch(e){}
    save();location.hash='#home';route();setTimeout(function(){toast(TN('Welcome, {name}! 🌙 {n} credits to start.',{name:n,n:S.credits}))},300)}}

/* ---------------- home ---------------- */
function wordOfDay(){var pool=[];CO.forEach(function(sec,si){if(!sec.L)sec.w.forEach(function(w){pool.push(w)})});if(!pool.length)return null;var d=new Date(),n=d.getFullYear()*400+d.getMonth()*31+d.getDate();return pool[n%pool.length]}
function mean(w){return (L()==='es'&&w.es)?w.es:T(w.en)}
function home(){var p=S.profile,c=myCourse(),nx=nextLesson(c),tm=today(),g=goal(),pct=Math.min(100,Math.round(tm/g*100)),w=wordOfDay(),st=stones(),sec=Math.min(29,st),sx=ST.S[sec]||['','village'],reg=ST.REG[sx[1]]||['','','bg-village'];
  var h='<section class="a-hello"><div><p class="a-kicker">'+'안녕하세요!'+'</p><h1>'+E(TN('Hi, {name}!',{name:p.name}))+'</h1><p class="a-muted">'+E(tm>=g?T('Daily goal done — Dalbi is proud of you!'):T('Ready for today’s Korean?'))+'</p></div>'+im(tm>=g?'d-cheer':'d-wave','dalbi-anim idle a-hello-img')+'</section>';
  h+='<section class="k-card a-goal"><div class="a-row"><b>'+E(T('Today’s goal'))+'</b><span>'+E(TN('{n} / {g} min',{n:tm,g:g}))+'</span></div><div class="a-bar"><i style="width:'+pct+'%"></i></div><div class="a-week">'+week()+'</div></section>';
  if(S.gift){h+='<div class="a-gift">🌙 '+E(TN('+{n} free credits for today!',{n:DAILY}))+'</div>';S.gift=0;save()}
  h+='<section class="a-cont" style="--c:'+c.color+';--t:'+c.tint+';--k:'+c.ink+'"><span class="a-tag">'+E(T('Continue learning'))+'</span><h2>'+E(cTitle(c))+'</h2><p class="a-les">'+E(TN('Lesson {n}',{n:nx.i+1}))+' · '+E(T(nx.x.t))+'</p><p class="a-ko" lang="ko">'+E(nx.x.k)+'</p><div class="a-prog"><i style="width:'+Math.round(doneN(c)/flat(c).length*100)+'%"></i></div><a class="k-btn rose wide" href="#lesson/'+c.id+'/'+nx.x.id+'">▶ '+E(T('Continue'))+'</a></section>';
  h+='<a class="a-adv" href="#play" style="background-image:url('+IMG(reg[2])+')"><div class="a-adv-in"><span class="a-tag">'+E(T('Today’s adventure'))+'</span><h2>'+E(T(sx[0]||'Dalbi and the Road to the Moon'))+'</h2><p>🌕 '+E(TN('{n} / 30 Light Stones',{n:st}))+'</p></div>'+im('d-travel','a-adv-img')+'</a>';
  if(w)h+='<section class="k-card a-wod"><span class="a-tag">'+E(T('Word of the day'))+'</span><div class="a-row"><div><p class="a-big" lang="ko">'+E(w.k)+' <span class="a-emo">'+(w.e||'')+'</span></p><p class="a-muted">'+E(w.r)+' · '+E(mean(w))+'</p></div><button class="a-say" data-say="'+E(w.say||w.k)+'" aria-label="'+E(T('Listen'))+'">🔊</button></div></section>';
  h+=installCard();
  shell('home',h);bindInstall()}
function week(){var out='',d=new Date();d.setDate(d.getDate()-6);var fmt;try{fmt=new Intl.DateTimeFormat(L(),{weekday:'narrow'})}catch(e){fmt={format:function(x){return 'SMTWTFS'[x.getDay()]}}}for(var i=0;i<7;i++){var k=dkey(d);out+='<span class="'+(S.days[k]?'on':'')+(i===6?' now':'')+'"><i>'+(S.days[k]?'🔥':'')+'</i>'+E(fmt.format(d))+'</span>';d.setDate(d.getDate()+1)}return out}

function earn1(){if(window.TomoloCredits){var ok=TomoloCredits.earn();S.credits=TomoloCredits.left();return ok}S.credits=Math.min(CAP,S.credits+1);return true}
/* ---------------- learn ---------------- */
function learn(){var mine=myCourse();
  var h='<h1 class="a-h1">'+E(T('Courses'))+'</h1><p class="a-muted">'+E(TN('First {n} lessons of every course are free. Unlock more with moon credits.',{n:FREE_PER_COURSE}))+'</p>';
  var list=[mine].concat(CUR.filter(function(c){return c!==mine}));
  h+=list.map(function(c,i){var n=flat(c).length,d=doneN(c);return '<a class="a-course" href="#course/'+c.id+'" style="--c:'+c.color+';--t:'+c.tint+';--k:'+c.ink+'"><div class="a-cico" lang="ko">'+E(c.ko.slice(0,2))+'</div><div class="a-cbody">'+(i===0?'<span class="a-tag">'+E(T('Your course'))+'</span>':'')+'<h3>'+E(cTitle(c))+'</h3><p>'+E(c.level)+' · '+E(TN('{n} lessons',{n:n}))+'</p><div class="a-prog"><i style="width:'+Math.round(d/n*100)+'%"></i></div></div><span class="a-chev">›</span></a>'}).join('');
  h+='<a class="k-btn wide" href="courses.html" style="margin-top:14px">🌐 '+E(T('See full course pages on the website'))+'</a>';
  shell('learn',h)}
function courseView(id){var c=course(id),a=flat(c),d=doneN(c);
  var h='<div class="a-chead" style="--c:'+c.color+';--t:'+c.tint+';--k:'+c.ink+'"><a href="#learn" class="a-x" aria-label="'+E(T('Back'))+'">←</a><span class="a-tag">'+E(c.level)+'</span><h1>'+E(cTitle(c))+'</h1><p lang="ko">'+E(c.ko)+'</p><div class="a-prog"><i style="width:'+Math.round(d/a.length*100)+'%"></i></div><p class="a-small">'+E(TN('{d} of {n} lessons done',{d:d,n:a.length}))+'</p>'+(S.course!==c.id?'<button class="k-btn sm" id="mkc">⭐ '+E(T('Make this my course'))+'</button>':'<span class="a-mine">⭐ '+E(T('Your course'))+'</span>')+'</div>';
  var idx=0;c.units.forEach(function(u,ui){h+='<h2 class="a-unit">'+E(TN('Unit {n}',{n:ui+1}))+' · '+E(T(u.name))+'</h2><div class="a-lessons">';
    u.lessons.forEach(function(l,li){var lid=ui+'-'+li,dn=isDone(c,lid),op=isOpen(c,idx,lid);
      h+='<a class="a-lrow'+(dn?' done':'')+(op?'':' locked')+'" href="#lesson/'+c.id+'/'+lid+'"><span class="a-num">'+(dn?'✓':(op?(idx+1):'🔒'))+'</span><span class="a-lt"><b>'+E(T(l[0]))+'</b><small lang="ko">'+E(l[1])+'</small></span>'+(op?'':'<span class="a-cost">🌙 '+COST+'</span>')+'</a>';idx++});h+='</div>'});
  shell('learn',h);var mk=$('#mkc');if(mk)mk.onclick=function(){S.course=c.id;save();toast(T('Saved as your course'));courseView(id)}}
function lessonView(cid,lid){var c=course(cid),a=flat(c),idx=0,x=null;for(var i=0;i<a.length;i++)if(a[i].id===lid){x=a[i];idx=i}if(!x){location.hash='#course/'+cid;return}
  if(!isOpen(c,idx,lid)){unlock(c,idx,x);location.hash='#course/'+cid;return}
  var reps=0;
  var h='<div class="a-lesson"><div class="a-ltop"><a href="#course/'+c.id+'" class="a-x" aria-label="'+E(T('Close'))+'">✕</a><div class="a-bar"><i id="lbar" style="width:10%"></i></div></div>'+
  '<p class="a-tag" style="margin-top:12px">'+E(cTitle(c))+' · '+E(TN('Lesson {n}',{n:idx+1}))+'</p><h1 class="a-h1">'+E(T(x.t))+'</h1>'+
  '<div class="a-video" id="vid"><img src="img/dalbi-teacher.webp" alt=""><button class="a-playbtn" aria-label="'+E(T('Play video'))+'">▶</button><span class="a-vnote">'+E(T('Video lesson'))+'</span></div>'+
  '<div class="k-card a-phrase"><span class="a-tag">'+E(T('Key phrase'))+'</span><p class="a-big" lang="ko">'+E(x.k)+'</p><button class="k-btn jade" data-say="'+E(x.k.replace(/\[.*?\]/g,''))+'" id="lis">🔊 '+E(T('Listen'))+'</button></div>'+
  '<div class="k-card a-rep"><span class="a-tag">'+E(T('Listen and repeat'))+'</span><p>'+E(T('Listen, then say it out loud. Do it three times.'))+'</p><div class="a-reps" id="reps"><i></i><i></i><i></i></div><button class="k-btn wide" id="said">🗣️ '+E(T('I said it!'))+'</button></div>'+
  '<button class="k-btn rose wide" id="fin" disabled>'+E(T('Finish lesson'))+'</button></div>';
  shell('learn',h,{full:true});
  $('#vid').onclick=function(){toast(T('Teacher videos are planned. For now, listen and repeat below.'))};
  $('#lis').addEventListener('click',function(){$('#lbar').style.width=Math.max(parseFloat($('#lbar').style.width),30)+'%'});
  $('#said').onclick=function(){if(reps>=3)return;reps++;$$('#reps i')[reps-1].className='on';$('#lbar').style.width=(30+reps*20)+'%';if(window.say&&reps<3)say(x.k.replace(/\[.*?\]/g,''));if(reps>=3){$('#fin').disabled=false;$('#said').disabled=true;$('#said').textContent='✓ '+T('Great job!')}};
  $('#fin').onclick=function(){$('#lbar').style.width='100%';var first=!isDone(c,lid);S.done[c.id]=S.done[c.id]||{};S.done[c.id][lid]=1;var got=first&&earn1();practised(5);
    var nx=a[idx+1];modal('<div class="a-mhead">'+im('d-cheer','a-mimg dalbi-anim celebrate')+'<h3>'+E(T('Lesson complete!'))+'</h3><p>'+E(got?T('+1 moon credit · +5 minutes today'):T('+5 minutes today'))+'</p><p class="a-muted">🔥 '+E(TN('{n} day streak',{n:S.streak}))+'</p></div>'+(nx?'<a class="k-btn rose wide" href="#lesson/'+c.id+'/'+nx.id+'" data-close>'+E(T('Next lesson'))+' →</a>':'')+'<a class="k-btn wide" href="#course/'+c.id+'" data-close style="margin-top:8px">'+E(T('Back to course'))+'</a>')}}
function unlock(c,idx,x){var tk=tix();
  if(tk.n>0){var mt=modal('<div class="a-mhead">'+im('d-think','a-mimg')+'<h3>'+E(T('Unlock this lesson?'))+'</h3><p><b>'+E(T(x.t))+'</b></p></div><button class="k-btn rose wide" id="ut">🎟️ '+E(TN('Use a free class ticket ({n} left)',{n:tk.n}))+'</button>'+(S.credits>=COST?'<button class="k-btn wide" id="ul" style="margin-top:8px">🌙 '+E(TN('Unlock for {c}',{c:COST}))+'</button>':'')+(window.TomoloCredits&&!TomoloCredits.trial()&&!TomoloCredits.paid()?'<button class="k-btn rose wide" data-trial="reload" style="margin-top:8px">'+E(T('Start a free week, no card'))+'</button>':'')+'<a class="k-btn gold wide" href="pricing.html" style="margin-top:8px">👑 '+E(T('Tomolo Plus · no credit limit'))+'</a><button class="k-btn wide" data-close style="margin-top:8px">'+E(T('Not now'))+'</button>');
    $('#ut',mt.el).onclick=function(){var t=tix();if(t.n<1)return;t.n--;tixSave(t);S.unlocked[c.id+'/'+x.id]=1;save();mt.close();toast('🎟️ '+T('Lesson unlocked with your free class ticket!'));location.hash='#lesson/'+c.id+'/'+x.id};
    if($('#ul',mt.el))$('#ul',mt.el).onclick=function(){S.credits-=COST;S.unlocked[c.id+'/'+x.id]=1;save();mt.close();location.hash='#lesson/'+c.id+'/'+x.id};return}
  if(S.credits>=COST){var m=modal('<div class="a-mhead">'+im('d-think','a-mimg')+'<h3>'+E(T('Unlock this lesson?'))+'</h3><p><b>'+E(T(x.t))+'</b></p><p>'+E(TN('Use {c} moon credits. You have {n}.',{c:COST,n:S.credits}))+'</p></div><button class="k-btn rose wide" id="ul">🌙 '+E(TN('Unlock for {c}',{c:COST}))+'</button><a class="k-btn gold wide" href="pricing.html" style="margin-top:8px">👑 '+E(T('Tomolo Plus · no credit limit'))+'</a><button class="k-btn wide" data-close style="margin-top:8px">'+E(T('Not now'))+'</button>');
    $('#ul',m.el).onclick=function(){S.credits-=COST;S.unlocked[c.id+'/'+x.id]=1;save();m.close();location.hash='#lesson/'+c.id+'/'+x.id}}
  else modal('<div class="a-mhead">'+im('d-sad','a-mimg')+'<h3>'+E(T('Not enough moon credits'))+'</h3><p>'+E(TN('You need {c} credits. New free credits arrive tomorrow — or earn some now.',{c:COST}))+'</p></div><a class="k-btn jade wide" href="#words" data-close>🃏 '+E(T('Review flashcards to earn credits'))+'</a><a class="k-btn wide" href="#play" data-close style="margin-top:8px">🌕 '+E(T('Play the adventure'))+'</a>'+(gameCoins()>=TICKET&&tix().got<TWEEK?'<button class="k-btn rose wide" id="usw" style="margin-top:8px">🪙 '+E(TN('Swap {c} game coins for a free class',{c:TICKET}))+'</button>':'<a class="k-btn wide" href="saga.html" style="margin-top:8px">🎟️ '+E(TN('Next free class: {a} / {b} coins',{a:Math.min(gameCoins(),TICKET),b:TICKET}))+'</a>')+(window.TomoloCredits&&!TomoloCredits.trial()&&!TomoloCredits.paid()?'<button class="k-btn rose wide" data-trial="reload" style="margin-top:8px">'+E(T('Start a free week, no card'))+'</button>':'')+'<a class="k-btn gold wide" href="pricing.html" style="margin-top:8px">👑 '+E(T('Tomolo Plus · no credit limit'))+'</a>');
  var sw=document.getElementById('usw');if(sw)sw.onclick=function(){if(!swapCoins())return;var mm=sw.closest('.a-mdl');if(mm)mm.remove();unlock(c,idx,x)}}

/* ---------------- words (flashcards) ---------------- */
var FC=null;
function deckName(i){var s=ST.S[i];return s?T(s[0]):TN('Deck {n}',{n:i+1})}
function words(){var di=S.deck||0;if(di>=CO.length)di=0;var sec=CO[di];
  var h='<h1 class="a-h1">'+E(T('Flashcards'))+'</h1><p class="a-muted">'+E(T('Tap the card to flip it. Every 10 cards earns 1 moon credit (up to 2 a day).'))+'</p><div class="a-decks" id="decks">'+CO.map(function(s,i){var reg=(ST.S[i]&&ST.REG[ST.S[i][1]])||['','','bg-village'];var k=0;s.w.forEach(function(w){if(S.known[w.k])k++});return '<button class="a-deck'+(i===di?' on':'')+'" data-d="'+i+'" style="background-image:url('+IMG(reg[2])+')"><b>'+(i+1)+'</b><span>'+E(deckName(i))+'</span><small>'+k+'/'+s.w.length+'</small></button>'}).join('')+'</div><div id="fc"></div>';
  shell('words',h);
  $$('#decks .a-deck').forEach(function(b){b.onclick=function(){S.deck=+b.dataset.d;save();FC=null;words()}});
  var on=$('#decks .on');if(on)on.scrollIntoView({inline:'center',block:'nearest'});
  if(!FC||FC.d!==di)FC={d:di,q:shuf(sec.w),i:0,ok:0};card()}
function card(){var box=$('#fc');if(!box)return;var f=FC;
  if(f.i>=f.q.length){box.innerHTML='<div class="k-card a-fdone">'+im('d-cheer','dalbi-anim celebrate',null,'width:130px')+'<h3>'+E(T('Deck finished!'))+'</h3><p>'+E(TN('You knew {k} of {n} words.',{k:f.ok,n:f.q.length}))+'</p><button class="k-btn rose wide" id="again">↻ '+E(T('Study again'))+'</button>'+(S.deck<CO.length-1?'<button class="k-btn wide" id="nextd" style="margin-top:8px">'+E(T('Next deck'))+' →</button>':'')+'</div>';
    $('#again').onclick=function(){FC=null;words()};var nd=$('#nextd');if(nd)nd.onclick=function(){S.deck++;save();FC=null;words()};return}
  var w=f.q[f.i];
  box.innerHTML='<div class="a-fprog">'+(f.i+1)+' / '+f.q.length+'</div><button class="a-card" id="card" aria-label="'+E(T('Flip card'))+'"><div class="a-face front"><span class="a-emo">'+(w.e||'')+'</span><p class="a-huge" lang="ko">'+E(w.k)+'</p><small>'+E(T('Tap to flip'))+'</small></div><div class="a-face back"><p class="a-big" lang="ko">'+E(w.k)+'</p><p class="a-rom">'+E(w.r)+'</p><p class="a-mean">'+E(mean(w))+'</p></div></button><div class="a-fbtns"><button class="k-btn" id="fa">↺ '+E(T('Again'))+'</button><button class="a-say" data-say="'+E(w.say||w.k)+'" aria-label="'+E(T('Listen'))+'">🔊</button><button class="k-btn jade" id="fk">✓ '+E(T('I know it'))+'</button></div>';
  var cd=$('#card');cd.onclick=function(){if(!cd.classList.contains('flip')&&window.say)say(w.say||w.k);cd.classList.toggle('flip')};
  function next(k){if(k){S.known[w.k]=1;f.ok++}else f.q.push(w);f.i++;S.seenW++;if(S.seenW%10===0){practised(2);if(S.fcd!==S.cday){S.fcd=S.cday;S.fcn=0}if((S.fcn||0)<FCMAX){S.fcn=(S.fcn||0)+1;if(earn1())toast(T('+1 moon credit for 10 cards!'))}var p=$('[data-m=credits]');if(p)p.textContent='🌙 '+S.credits}save();if(f.i>=f.q.length+0&&!k&&f.q.length>40)f.i=f.q.length;card()}
  $('#fa').onclick=function(){next(false)};$('#fk').onclick=function(){next(true)}}

/* ---------------- play ---------------- */
function play(){var st=stones(),sec=Math.min(29,st),sx=ST.S[sec]||['','village'],reg=ST.REG[sx[1]]||['','','bg-village'],g=game();
  var h='<h1 class="a-h1">'+E(T('Dalbi and the Road to the Moon'))+'</h1><a class="a-hero" href="saga.html" style="background-image:url('+IMG(reg[2])+')">'+im('d-travel','a-hero-d dalbi-anim idle')+im('ch-siblings','a-hero-c')+'<span class="k-btn rose">▶ '+E(st||(g&&g.profile)?T('Continue the adventure'):T('Start the adventure'))+'</span></a>'+
  '<div class="k-card"><span class="a-tag">'+E(TN('Section {n}',{n:sec+1}))+' · '+E(T(reg[0]))+'</span><h3 style="margin:4px 0">'+E(T(sx[0]||''))+'</h3><div class="a-stones">'+Array.apply(null,Array(30)).map(function(_,i){return '<i class="'+(i<st?'on':'')+'"></i>'}).join('')+'</div><p class="a-muted">🌕 '+E(TN('{n} / 30 Light Stones',{n:st}))+' · '+E(T('Meet helpers, healers and enemies from Korean folktales in 30 villages.'))+'</p></div>'+
  '<a class="a-mini" href="games.html"><span class="ic">🎯</span><span><b>'+E(T('Mini games'))+'</b><small>'+E(T('Five-minute games to earn credits'))+'</small></span><span class="a-chev">›</span></a>'+
  '<a class="a-mini" href="level-test.html"><span class="ic">📝</span><span><b>'+E(T('Level test'))+'</b><small>'+E(T('Find your Korean level'))+'</small></span><span class="a-chev">›</span></a>';
  shell('play',h)}

/* ---------------- me ---------------- */
function me(){var p=S.profile,tot=0;CUR.forEach(function(c){tot+=doneN(c)});var kn=Object.keys(S.known).length;
  var h='<section class="a-me">'+im(S.streak>2?'d-royal':'d-wave','a-me-img dalbi-anim idle')+'<div><h1>'+E(p.name)+'</h1><p class="a-muted">'+E(TN('{n} years old',{n:p.age}))+' · '+E(TN('Learning since {d}',{d:new Date(p.at).toLocaleDateString(L())}))+'</p></div></section>'+
  '<div class="a-stats"><div><b>🔥 '+S.streak+'</b><span>'+E(T('Day streak'))+'</span></div><div><b>✅ '+tot+'</b><span>'+E(T('Lessons'))+'</span></div><div><b>🃏 '+kn+'</b><span>'+E(T('Words known'))+'</span></div><div><b>🌕 '+stones()+'</b><span>'+E(T('Light Stones'))+'</span></div></div>'+
  (S.plus?'':'<a class="a-plus" href="pricing.html"><span>👑</span><div><b>'+E(T('Tomolo Plus'))+'</b><small>'+E(T('No credit limit on any lesson'))+'</small></div><span class="a-chev">›</span></a>')+
  (S.email?'':'<div class="k-card"><span class="a-tag">'+E(T('Save your progress'))+'</span><p class="a-small">'+E(T('Add an email so your journey is safe on every device.'))+'</p><div class="a-inrow"><input id="em" type="email" placeholder="you@example.com" autocomplete="email"><button class="k-btn rose sm" id="ems">'+E(T('Save'))+'</button></div></div>')+
  '<div class="a-group"><h2>'+E(T('Settings'))+'</h2><label class="a-set"><span>🌐 '+E(T('App language'))+'</span>'+langSel('mlang')+'</label><label class="a-set"><span>🎯 '+E(T('Daily goal'))+'</span><select id="mg">'+GOALS.map(function(g){return '<option value="'+g+'"'+(goal()===g?' selected':'')+'>'+E(TN('{n} min',{n:g}))+'</option>'}).join('')+'</select></label><label class="a-set"><span>🎂 '+E(T('Your age'))+'</span><input id="mage" type="number" min="5" max="120" value="'+E(p.age)+'" inputmode="numeric"></label></div>'+
  '<div class="a-group"><h2>'+E(T('More'))+'</h2>'+
  link('app.html','🏫','Join a class with a code')+link('ko.html','🏯','Tomolo website')+link('topik.html','📝','TOPIK Center')+link('contact.html','💬','Help & contact')+link('privacy.html','🔒','Privacy Policy')+link('terms.html','📄','Terms of Service')+link('children.html','🧒','Children’s privacy')+
  '<button class="a-mini" id="inst2"><span class="ic">📲</span><span><b>'+E(T('Install the app'))+'</b></span><span class="a-chev">›</span></button><button class="a-mini danger" id="rst"><span class="ic">🗑️</span><span><b>'+E(T('Delete my data on this device'))+'</b></span><span class="a-chev">›</span></button></div><p class="a-muted a-small" style="text-align:center">Tomolo · '+E(T('A Wayfold company'))+'</p>';
  shell('me',h);
  $('#mg').onchange=function(){S.profile.goal=+this.value;save();toast(T('Saved'))};
  $('#mage').onchange=function(){var a=parseInt(this.value,10);if(a>=5&&a<=120){S.profile.age=a;save();toast(T('Saved'))}};
  var es=$('#ems');if(es)es.onclick=function(){var v=$('#em').value.trim();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)){toast(T('Please enter a valid email.'));return}S.email=v;save();toast(T('Progress saved to your email'));me()};
  $('#inst2').onclick=installHelp;
  $('#rst').onclick=function(){var m=modal('<div class="a-mhead">'+im('d-oops','a-mimg')+'<h3>'+E(T('Delete my data on this device'))+'</h3><p>'+E(T('This removes your profile, progress and credits from this device. It can’t be undone.'))+'</p></div><button class="k-btn red wide" id="rsy">'+E(T('Delete'))+'</button><button class="k-btn wide" data-close style="margin-top:8px">'+E(T('Cancel'))+'</button>');$('#rsy',m.el).onclick=function(){localStorage.removeItem(KEY);localStorage.removeItem('gaja-consent');location.hash='';location.reload()}}}
function link(href,ic,t){return '<a class="a-mini" href="'+href+'"><span class="ic">'+ic+'</span><span><b>'+E(T(t))+'</b></span><span class="a-chev">›</span></a>'}

/* ---------------- install (PWA) ---------------- */
var DEFER=null;window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();DEFER=e;var c=$('#instcard');if(c)c.hidden=false});
function standalone(){return (window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone}
function installCard(){if(standalone()||S.hideInst)return '';return '<section class="k-card a-inst" id="instcard"><div class="a-row"><div>📲 <b>'+E(T('Put Tomolo on your home screen'))+'</b><p class="a-small a-muted">'+E(T('Open Tomolo like an app — full screen, one tap away.'))+'</p></div><button class="a-x sm" id="insx" aria-label="'+E(T('Close'))+'">✕</button></div><button class="k-btn jade wide" id="insb">'+E(T('Install the app'))+'</button></section>'}
function bindInstall(){var b=$('#insb');if(b)b.onclick=installHelp;var x=$('#insx');if(x)x.onclick=function(){S.hideInst=1;save();$('#instcard').remove()}}
function installHelp(){if(DEFER){DEFER.prompt();DEFER.userChoice.then(function(){DEFER=null});return}
  var ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
  modal('<div class="a-mhead">'+im('d-scholar','a-mimg')+'<h3>'+E(T('Install the app'))+'</h3></div><ol class="a-steps">'+(ios?'<li>'+E(T('Open this page in Safari.'))+'</li><li>'+E(T('Tap the Share button (square with an arrow).'))+'</li><li>'+E(T('Choose “Add to Home Screen”.'))+'</li>':'<li>'+E(T('Open this page in Chrome.'))+'</li><li>'+E(T('Tap the ⋮ menu at the top right.'))+'</li><li>'+E(T('Choose “Install app” or “Add to Home screen”.'))+'</li>')+'</ol><button class="k-btn rose wide" data-close>'+E(T('Got it'))+'</button>')}
try{if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(function(){})}catch(e){}

/* ---------------- router ---------------- */
function route(){load();
  if(!S.profile){welcome();return}
  var h=(location.hash||'#home').slice(1).split('/');
  switch(h[0]){case 'learn':learn();break;case 'course':courseView(h[1]);break;case 'lesson':lessonView(h[1],h[2]);break;case 'words':words();break;case 'play':play();break;case 'me':me();break;default:home()}}
window.addEventListener('hashchange',route);
document.addEventListener('gaja:lang',function(){setTimeout(route,20)});
var sp=document.getElementById('splash');
setTimeout(function(){route();if(sp){sp.classList.add('out');setTimeout(function(){sp.remove()},500)}},window.__noSplash?0:900);
window.GajaApp={state:function(){return S},route:route};
})();
