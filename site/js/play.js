/* Tomolo Play — “Dalbi and the Road to the Moon”
   A scroll-painting adventure across 30 Korean villages (5 units each) with helpers, healers and enemies.
   Original code for Wayfold. Progress is stored on this device (localStorage key gaja-play-v2). */
(function(){
'use strict';
var ST=window.PLAY_STORY,CO=window.PLAY_COURSE,D=window.PLAY_DATA||{},KEY='gaja-play-v2';
var NS=ST.S.length;
var T=function(s){return window.gajaT?window.gajaT(s):s};
var L=function(){return window.gajaLang?window.gajaLang():'en'};
var KX=function(k){return L()==='ko'?'':k};
var M=function(o){return (L()==='es'&&o.es)?o.es:o.en};
var E=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var pad=function(n){return (n<10?'0':'')+n};
var dkey=function(d){d=d||new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
var dayDiff=function(a,b){return Math.round((new Date(b+'T12:00')-new Date(a+'T12:00'))/864e5)};
var shuf=function(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a};
var pick=function(a){return a[Math.floor(Math.random()*a.length)]};
var GOALXP={5:10,10:20,15:30,20:50};
var root=document.getElementById('play');
var IMG=function(n){return 'img/play/'+n+'.webp'};
var FALLBACK={d:'img/dalbi-wave.webp',ch:'img/dalbi-travel.webp',bg:'img/hero-bg.webp'};
function im(n,cls,alt){var fb=FALLBACK[n.split('-')[0]]||FALLBACK.d;return '<img src="'+IMG(n)+'" alt="'+E(alt||'')+'" class="'+(cls||'')+'" onerror="this.onerror=null;this.src=\''+fb+'\'">'}
function bgUrl(n){return 'url('+IMG(n)+'),url('+FALLBACK.bg+')'}

/* ---------------- state ---------------- */
function fresh(){return {v:2,profile:null,ob:{},xp:0,coins:300,lives:5,lifeAt:Date.now(),streak:0,best:0,last:null,lanterns:0,days:{},done:{},seen:{},mistakes:[],letters:{},perfect:0,lessons:0,bosses:0,
  q:{d:null,xp:0,les:0,combo:0,claimed:[]},qm:{m:null,n:0},week:{w:null,xp:0},league:0,dxp:0,owned:['d-wave'],outfit:'d-wave',sec:0,askedSave:0,
  set:{sound:true,motiv:true,anim:true,listen:true,speak:true,goal:10,remind:'19:00',remindOn:false},joined:dkey()}}
var S;
function load(){try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){S=null}if(!S||S.v!==2)S=fresh();var f=fresh();for(var k in f)if(S[k]===undefined)S[k]=f[k];for(k in f.set)if(S.set[k]===undefined)S.set[k]=f.set[k]}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
load();
function tick(){var t=dkey();
  if(S.lives<5){var n=Math.floor((Date.now()-S.lifeAt)/(4*3600e3));if(n>0){S.lives=Math.min(5,S.lives+n);S.lifeAt=Date.now()}}else S.lifeAt=Date.now();
  if(S.last&&S.streak>0){var gap=dayDiff(S.last,t);if(gap>1){var miss=gap-1;if(S.lanterns>=miss){S.lanterns-=miss;S.frozeUsed=miss;var y=new Date();y.setDate(y.getDate()-1);S.last=dkey(y)}else{S.lostStreak=S.streak;S.streak=0}}}
  if(S.q.d!==t)S.q={d:t,xp:0,les:0,combo:0,claimed:[]};
  var m=t.slice(0,7);if(S.qm.m!==m)S.qm={m:m,n:0};
  var w=weekId();if(S.week.w!==w){if(S.week.w){var r=rankFor(S.week.w,S.week.xp);var old=S.league;if(r<=5&&S.week.xp>0&&S.league<LEAGUES.length-1)S.league++;else if(r>=16&&S.league>0)S.league--;if(S.league!==old)S.leagueMsg={from:old,to:S.league}}S.week={w:w,xp:0}}
  save()}
function weekId(d){d=d?new Date(d):new Date();var day=(d.getDay()+6)%7;d.setDate(d.getDate()-day);return dkey(d)}
function weekFrac(){var now=new Date(),m=new Date(weekId()+'T00:00');return Math.min(1,Math.max(.02,(now-m)/(7*864e5)))}
function rng(seed){var x=0;for(var i=0;i<seed.length;i++)x=(x*31+seed.charCodeAt(i))|0;return function(){x=(x*1103515245+12345)&0x7fffffff;return x/0x7fffffff}}
var NAMES=D.names||['Ana','Kasun','Sofía','Ji-woo','Nimal','Diego','Haruka','Priya','Mateo','Sakura','Dilini','Luis','Min-jun','Amaya','Carlos','Tharushi','Emma','Ravi','Valeria','Seo-yeon','Chamod','Lucía','Arjun','Yuna'];
var LEAGUES=[['Pine','🌲'],['Bamboo','🎋'],['Plum Blossom','🌸'],['Orchid','🪻'],['Chrysanthemum','🌼'],['Crane','🕊️'],['Full Moon','🌕']];
function bots(w,frac){var r=rng(w+':'+S.league),list=[],names=NAMES.slice();for(var i=0;i<19;i++){var nm=names.splice(Math.floor(r()*names.length),1)[0];var rate=r()<.2?r()*2:2+Math.pow(r(),2.2)*(38+S.league*14);list.push({n:nm,xp:Math.round(rate*7*frac*(.85+r()*.3)),c:['#C2416B','#1E8C74','#4A7BD9','#B4762A','#7A4FB8','#E8762C'][i%6]})}return list}
function board(){var list=bots(S.week.w,weekFrac());list.push({n:(S.profile&&S.profile.name)||'You',xp:S.week.xp,me:true,c:'#1B2A5A'});list.sort(function(a,b){return b.xp-a.xp||(a.me?-1:1)});return list}
function rankFor(w,xp){var r=1;bots(w,1).forEach(function(b){if(b.xp>xp)r++});return r}
tick();

/* ---------------- sound, speech, animation ---------------- */
var AC;
function tone(seq,vol){if(!S.set.sound)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();var t=AC.currentTime;seq.forEach(function(s){var o=AC.createOscillator(),g=AC.createGain();o.type=s[3]||'sine';o.frequency.value=s[0];var v=vol||(s[3]==='square'?.05:.15);g.gain.setValueAtTime(.0001,t+s[2]);g.gain.exponentialRampToValueAtTime(v,t+s[2]+.02);g.gain.exponentialRampToValueAtTime(.0001,t+s[2]+s[1]);o.connect(g);g.connect(AC.destination);o.start(t+s[2]);o.stop(t+s[2]+s[1]+.05)})}catch(e){}}
/* pentatonic (Korean gungsang scale) sounds */
var MP3C={};function mp3s(n,v){if(!S.set.sound)return;try{var a=MP3C[n]||(MP3C[n]=new Audio('audio/saga/sfx-'+n+'.mp3'));var c=a.cloneNode();c.volume=v||.35;c.play().catch(function(){})}catch(e){}}
var sfx={ok:function(){mp3s('chime')},bad:function(){tone([[262,.18,0,'sine'],[220,.3,.12,'sine']],.08)},tap:function(){mp3s('place',.25)},
  done:function(){tone([[523,.3,0,'sine'],[659,.3,.14,'sine'],[784,.3,.28,'sine'],[1047,.7,.42,'sine']],.08)},coin:function(){mp3s('light',.3)},
  gong:function(){tone([[110,1.6,0],[220,1.2,0],[330,.8,0]],.12)},hit:function(){mp3s('ok',.3)}};
function speak(t,slow){try{var u=new SpeechSynthesisUtterance(t);u.lang='ko-KR';u.rate=slow?.5:.85;var v=speechSynthesis.getVoices().filter(function(x){return /^ko/i.test(x.lang)})[0];if(v)u.voice=v;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
function animate(el,cls){if(!el||!S.set.anim)return;el.classList.remove('jump','shake','wave','celebrate');void el.offsetWidth;el.classList.add(cls);if(cls!=='celebrate')setTimeout(function(){el.classList.remove(cls)},1000)}
function typeIn(el,text,cb){text=T(text);el.setAttribute('data-noi18n','');if(!S.set.anim){el.textContent=text;cb&&cb();return}el.textContent='';var i=0;var t=setInterval(function(){el.textContent=text.slice(0,++i);if(i>=text.length){clearInterval(t);cb&&cb()}},22);el._t=t}
function confetti(){if(!S.set.anim)return;var c=document.createElement('div');c.className='confetti';var cols=['#C2416B','#F2B84B','#1E8C74','#4A7BD9','#C8372E','#fff'];for(var i=0;i<70;i++){var p=document.createElement('i');p.style.left=Math.random()*100+'%';p.style.background=pick(cols);p.style.animationDelay=Math.random()*.8+'s';p.style.animationDuration=(1.8+Math.random()*1.4)+'s';c.appendChild(p)}document.body.appendChild(c);setTimeout(function(){c.remove()},3600)}
function toast(m){if(window.gajaToast)gajaToast(E(T(m)))}
function modal(html,onmount){var bg=document.createElement('div');bg.className='mdl-bg';bg.innerHTML='<div class="mdl" role="dialog" aria-modal="true">'+html+'</div>';document.body.appendChild(bg);bg.addEventListener('click',function(e){if(e.target===bg)close()});function close(){bg.remove();document.removeEventListener('keydown',esc)}function esc(e){if(e.key==='Escape')close()}document.addEventListener('keydown',esc);onmount&&onmount(bg,close);var f=$('button,a,input',bg);f&&f.focus();return close}

/* ---------------- story + course structure ---------------- */
var OUT_BY_REGION=['d-wave','d-travel','d-travel','d-think','d-festival','d-winter','d-sea','d-royal','d-brave','d-moon'];
function sec(si){var a=ST.S[si];return {i:si,t:a[0],reg:a[1],helper:a[2],healer:a[3],enemy:a[4],stone:a[5],beats:a[6],c:CO[si],R:ST.REG[a[1]]}}
function ch(id){var c=ST.CH[id];return {id:id,name:c[0],ko:c[1],role:c[2],img:c[3],desc:c[4]}}
/* nodes for one section: unit u → steps */
var PLAN=[['lesson','lesson','scene'],['lesson','lesson','scene'],['lesson','lesson','scene'],['lesson','chest','scene'],['boss','scene']];
function nodes(si){var out=[];PLAN.forEach(function(st,u){var li=0;st.forEach(function(t,k){out.push({si:si,u:u,k:k,type:t,li:t==='lesson'?li++:0,key:si+'-'+u+'-'+k})})});return out}
function allNodes(){var a=[];for(var i=0;i<NS;i++)a=a.concat(nodes(i));return a}
function current(){var a=allNodes();for(var i=0;i<a.length;i++)if(!S.done[a[i].key])return a[i];return null}
function secDone(si){return nodes(si).every(function(n){return S.done[n.key]})}
function secUnlocked(si){return si===0||secDone(si-1)||nodes(si).some(function(n){return S.done[n.key]})}
function words(si){return CO[si].w.map(function(w){var x=Object.assign({},w);x.si=si;return x})}
function learnedWords(){var out=[];for(var i=0;i<NS;i++){var ws=words(i);[0,1].forEach(function(u){if(S.done[i+'-'+u+'-0'])out=out.concat(u===0?ws.slice(0,4):ws.slice(4))})}return out}
function nodeTitle(n){var s=sec(n.si);if(n.type==='lesson')return T('Unit {n}').replace('{n}',n.u+1)+' · '+T('Lesson')+' '+(n.li+1);if(n.type==='scene')return T('Story')+' · '+T(['Arrival','A helper','Trouble','Healing','Victory'][n.u]);if(n.type==='chest')return T('Treasure chest');return T('Boss battle')+': '+T(ch(s.enemy).name)}

/* ---------------- exercise generators ---------------- */
function tokens(s){return s.replace(/[.,!?]/g,'').split(/\s+/).filter(Boolean)}
function distract(pool,correct,n){return shuf(pool.filter(function(x){return correct.indexOf(x)<0})).slice(0,n)}
function seen(w){return !!S.letters[w.k]}
function exPic(w,pool){var o=shuf([w].concat(shuf(pool.filter(function(x){return x.k!==w.k&&x.e&&M(x)!==M(w)})).slice(0,3)));return {type:'choice',pic:true,prompt:T('Which one is “{s}”?').replace('{s}',M(w)),opts:o.map(function(x){return {html:'<span class="em">'+x.e+'</span><span class="ko">'+E(x.k)+'</span>',sayk:x.k}}),ans:o.indexOf(w),sol:w.k+' — '+M(w),w:w,isNew:!seen(w)}}
function exMeaning(w,pool){var o=shuf([w].concat(shuf(pool.filter(function(x){return x.k!==w.k&&M(x)!==M(w)})).slice(0,2)));return {type:'choice',prompt:T('What does this mean?'),bubble:w.k,audio:w.say||w.k,opts:o.map(function(x){return {html:E(M(x))}}),ans:o.indexOf(w),sol:M(w),w:w}}
function exListenWord(w,pool){var o=shuf([w].concat(shuf(pool.filter(function(x){return x.k!==w.k})).slice(0,2)));return {type:'choice',listen:true,prompt:T('Tap what you hear'),audio:w.say||w.k,opts:o.map(function(x){return {html:'<span class="ko">'+E(x.k)+'</span>'}}),ans:o.indexOf(w),sol:w.k,w:w}}
function exLetterSound(w,pool){var o=shuf([w].concat(shuf(pool.filter(function(x){return x.k!==w.k&&x.r!==w.r})).slice(0,3)));return {type:'choice',prompt:T('What sound does this letter make?'),bigk:w.k,audio:w.say,opts:o.map(function(x){return {html:E(x.r)}}),ans:o.indexOf(w),sol:w.k+' = '+w.r,w:w,isNew:!seen(w),grid:'c2'}}
function exLetterHear(w,pool){var o=shuf([w].concat(shuf(pool.filter(function(x){return x.k!==w.k})).slice(0,3)));return {type:'choice',listen:true,prompt:T('Which letter do you hear?'),audio:w.say,opts:o.map(function(x){return {html:E(x.k),big:true}}),ans:o.indexOf(w),sol:w.k+' ('+w.r+')',w:w,grid:'c4'}}
function exMatch(pool){var p=shuf(pool).slice(0,Math.min(5,pool.length));return {type:'match',prompt:T('Tap the matching pairs'),pairs:p.map(function(x){return [x.k,x.letter?x.r:M(x),x.say||x.k]})}}
function sentPool(si){var p=[];for(var i=Math.max(0,si-2);i<=si;i++)p=p.concat(CO[i].s);return p}
function exToMeaning(s,si){var ans=tokens(M(s)),pool=[];sentPool(si).forEach(function(x){if(x!==s)pool=pool.concat(tokens(M(x)))});var bank=shuf(ans.concat(distract(shuf(pool),ans,Math.max(3,7-ans.length))));return {type:'build',prompt:T('Translate this sentence'),bubble:s.k,audio:s.k,bank:bank,ans:ans,sol:M(s)}}
function exToKorean(s,si,listen){var ans=tokens(s.k),pool=[];sentPool(si).forEach(function(x){if(x!==s)pool=pool.concat(tokens(x.k))});words(si).forEach(function(w){if(!w.letter)pool.push(w.k)});var bank=shuf(ans.concat(distract(shuf(pool),ans,Math.max(3,6-ans.length))));return listen?{type:'build',listen:true,ko:true,prompt:T('Tap what you hear'),audio:s.k,bank:bank,ans:ans,sol:s.k+' — '+M(s)}:{type:'build',ko:true,prompt:T('Write this in Korean'),bubbleEn:M(s),bank:bank,ans:ans,sol:s.k}}
function exFill(s,si){var tk=tokens(s.k);if(tk.length<2)return null;var bi=tk.length>2?1+Math.floor(Math.random()*(tk.length-1)):tk.length-1;var a=tk[bi];var pool=[];sentPool(si).forEach(function(x){pool=pool.concat(tokens(x.k))});words(si).forEach(function(w){pool.push(w.k)});var o=shuf([a].concat(distract(shuf(pool),[a],2)));var line=tk.map(function(t,i){return i===bi?'___':t}).join(' ');return {type:'fill',prompt:T('Fill in the blank'),line:line,sub:M(s),opts:o,ans:o.indexOf(a),sol:s.k}}
function exDialogue(d){var o=shuf(d.o.map(function(x,i){return {x:x,i:i}}));return {type:'choice',prompt:T('Choose the best reply'),bubble:d.s,bubbleSub:d.en,audio:d.s,opts:o.map(function(x){return {html:'<span class="ko">'+E(x.x)+'</span>',sayk:x.x}}),ans:o.map(function(x){return x.i}).indexOf(d.a),sol:d.o[d.a]}}
function exSpeak(text,en){return {type:'speak',prompt:T('Speak this sentence'),bubble:text,bubbleSub:en,audio:text,sol:text}}
function prevWords(si){var p=[];for(var i=Math.max(0,si-2);i<si;i++)p=p.concat(words(i).filter(function(x){return !x.letter}));return p}

function genUnit(si,u,li){var c=CO[si],W=words(si),out=[];
  if(c.L){var half=Math.ceil(W.length/2),set=u===0?W.slice(0,half):u===1?W.slice(half):W;
    if(u<=1){set.forEach(function(w){out.push(exLetterSound(w,W))});if(S.set.listen)shuf(set).slice(0,li?4:2).forEach(function(w){out.push(exLetterHear(w,W))});out.push(exMatch(set))}
    else if(u===2){shuf(W).slice(0,8).forEach(function(w){out.push(S.set.listen?exLetterHear(w,W):exLetterSound(w,W))});out.push(exMatch(W))}
    else{shuf(W).slice(0,6).forEach(function(w){out.push(exLetterSound(w,W))});out.push(exMatch(shuf(W).slice(0,5)));if(si>0)shuf(words(si-1)).slice(0,3).forEach(function(w){out.push(exLetterSound(w,words(si-1)))})}
    return out}
  var pool=W.concat(prevWords(si));
  if(u<=1){var set2=u===0?W.slice(0,4):W.slice(4);
    if(li===0){set2.forEach(function(w){out.push(w.e?exPic(w,pool):exMeaning(w,pool))});set2.forEach(function(w){out.push(exMeaning(w,pool))});out.push(exMatch(set2))}
    else{shuf(set2).forEach(function(w,i){out.push(S.set.listen&&i%2?exListenWord(w,pool):exMeaning(w,pool))});out.push(exMatch(W));if(S.set.speak)out.push(exSpeak(pick(set2).k,M(pick(set2))));if(c.s[0])out.push(exToMeaning(c.s[u%c.s.length],si))}
    return out}
  if(u===2){var ss=shuf(c.s);if(li===0){ss.forEach(function(s,i){out.push(i%2?exToKorean(s,si):exToMeaning(s,si))});shuf(W).slice(0,3).forEach(function(w){out.push(exMeaning(w,pool))})}
    else{ss.slice(0,2).forEach(function(s){out.push(S.set.listen?exToKorean(s,si,true):exToMeaning(s,si))});ss.forEach(function(s){var f=exFill(s,si);if(f)out.push(f)});if(S.set.speak&&ss[0])out.push(exSpeak(ss[0].k,M(ss[0])))}
    return out}
  // unit 3: conversation
  c.d.forEach(function(d){out.push(exDialogue(d))});shuf(c.s).slice(0,2).forEach(function(s){var f=exFill(s,si);if(f)out.push(f)});out.push(exMatch(W));if(c.s[0])out.push(exToKorean(pick(c.s),si));shuf(W).slice(0,2).forEach(function(w){out.push(S.set.listen?exListenWord(w,pool):exMeaning(w,pool))});
  return shuf(out)}
function genBoss(si){var a=[];[0,1,2,3].forEach(function(u){a=a.concat(shuf(genUnit(si,u,u%2)).slice(0,u<2?3:2))});return shuf(a.filter(function(x){return x.type!=='speak'})).slice(0,10)}
function genPractice(kind){var w=learnedWords(),out=[];
  if(!w.length){var n=current(),si=n?n.si:0;w=words(si)}
  var ws=w.filter(function(x){return !x.letter}),ls=w.filter(function(x){return x.letter});
  if(kind==='mistakes'){S.mistakes.slice(-12).forEach(function(k){var x=w.filter(function(y){return y.k===k})[0];if(x)out.push(x.letter?exLetterSound(x,ls):exMeaning(x,ws.length>2?ws:w))});if(out.length)return shuf(out)}
  if(kind==='listen'){shuf(w).slice(0,8).forEach(function(x){out.push(x.letter?exLetterHear(x,ls):exListenWord(x,ws))});return out}
  if(kind==='speak'){shuf(ws.length?ws:w).slice(0,6).forEach(function(x){out.push(exSpeak(x.say||x.k,M(x)))});return out}
  shuf(w).slice(0,8).forEach(function(x,i){out.push(x.letter?exLetterSound(x,ls.length>3?ls:w):(i%2&&x.e?exPic(x,ws):exMeaning(x,ws.length>2?ws:w)))});if(w.length>=4)out.push(exMatch(w));return out}

/* ---------------- lesson runner ---------------- */
var R=null;
function guideChar(){var n=R&&R.o.node;var si=n?n.si:(current()?current().si:0);var s=sec(si);var who=R&&R.o.boss?'dalbi':(n&&n.u>=3?s.healer:s.helper);return who==='dalbi'?{img:S.outfit,name:'Dalbi'}:{img:ch(who).img,name:ch(who).name}}
function startSession(opts){
  if(!opts.items||!opts.items.length){opts.items=genPractice('all')}
  if(!opts.noLives&&S.lives<=0){outOfLives(null,opts.node);return}
  R={o:opts,q:opts.items.slice(),total:opts.total||opts.items.length,right:0,first:0,wrong:0,combo:0,best:0,t0:Date.now(),seenW:{},hp:opts.items.length};
  var si=opts.node?opts.node.si:(current()?current().si:0);R.si=si;R.g=guideChar();
  next()}
function livesHTML(){if(R.o.noLives)return '<span class="lives" title="'+E(T('Unlimited in practice'))+'">🍡 ∞</span>';var h='';for(var i=0;i<5;i++)h+='<span class="sp'+(i<S.lives?'':' gone')+'">🍡</span>';return '<span class="lives" aria-label="'+E(T('Rice cakes (lives)'))+': '+S.lives+'">'+h+'</span>'}
function shellHTML(){var s=sec(R.si);
  return '<div class="ls" role="dialog" aria-label="'+E(T('Lesson'))+'"><div class="ls-bg" style="background-image:'+bgUrl(s.R[2])+'"></div><div class="ls-top"><button class="ls-x" id="lsx" aria-label="'+E(T('Quit lesson'))+'">✕</button><div class="rope" id="rope" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i style="width:0"></i>'+im('d-cheer','','')+'<span class="moon">🌕</span></div><span id="lv">'+livesHTML()+'</span></div><div class="ls-body"><div class="ls-inner" id="lsin"></div></div><div class="ls-foot" id="foot"><div class="in"></div></div></div>'}
function setRope(p){var r=$('#rope');if(!r)return;$('i',r).style.width=p+'%';$('img',r).style.left=Math.max(3,p)+'%';r.setAttribute('aria-valuenow',p)}
function next(){
  if(!$('.ls')){document.body.insertAdjacentHTML('beforeend',shellHTML());$('#lsx').onclick=quitAsk}
  setRope(Math.round(100*R.right/R.total));
  if(!R.q.length)return finish();
  R.ex=R.q.shift();R.sel=null;R.state='answer';renderEx()}
function bossBar(){var s=sec(R.si),e=ch(s.enemy),pct=Math.max(0,100-Math.round(100*R.right/R.total));return '<div class="boss-bar"><span id="bimg">'+im(e.img,'','')+'</span><div style="flex:1"><b>'+E(T(e.name))+' <span data-noi18n>'+E(KX(e.ko))+'</span></b><small>'+E(T('Each right answer lights your lantern and pushes back the darkness!'))+'</small><div class="hp"><i style="width:'+pct+'%"></i></div></div></div>'}
function guideHTML(inner){var g=R.g;return '<div class="guide">'+im(g.img,'dalbi-anim idle','')+'<div class="bub" data-noi18n><span class="who">'+E(T(g.name))+'</span>'+inner+'</div></div>'}
function spk(audio,cls){return '<button class="spk2 '+(cls||'')+'" data-ps="'+E(audio)+'"'+(cls==='slow'?' data-slow="1"':'')+' aria-label="'+E(T(cls==='slow'?'Play slowly':'Play audio'))+'">'+(cls==='slow'?'🐢':'🔊')+'</button>'}
function renderEx(){var x=R.ex,h='';
  if(R.o.boss)h+=bossBar();
  h+='<div class="ls-meta"><span class="ls-combo">'+(R.combo>=3?'🔥 '+E(T('{n} in a row!').replace('{n}',R.combo)):(R.right===Math.floor(R.total/2)&&R.right>2&&S.set.motiv?E(T('Halfway there — keep going!')):''))+'</span>'+(x.isNew&&!R.seenW[x.w.k]?'<span class="ls-new">✨ '+E(T(x.w.letter?'New letter':'New word'))+'</span>':'')+'</div>';
  h+='<h2>'+E(x.prompt)+'</h2>';
  if(x.type==='choice'){
    if(x.listen)h+='<div style="display:flex;gap:16px;justify-content:center;margin:8px 0 28px">'+spk(x.audio,'big')+spk(x.audio,'slow')+'</div>';
    else if(x.bigk)h+='<div style="display:flex;align-items:center;gap:18px;margin-bottom:24px">'+im(R.g.img,'dalbi-anim idle','').replace('<img','<img style="width:110px"')+'<button class="op big" data-ps="'+E(x.audio)+'" style="width:150px;font-size:78px" data-noi18n>'+E(x.bigk)+'</button></div>';
    else if(x.bubble)h+=guideHTML((x.audio?spk(x.audio):'')+'<span class="kor">'+E(x.bubble)+'</span>'+(x.bubbleSub?'<div class="heard" style="margin:4px 0 0">'+E(x.bubbleSub)+'</div>':''));
    var g=x.pic?'c'+Math.min(4,x.opts.length):(x.grid||'');
    h+='<div class="opts '+g+'" role="radiogroup" data-noi18n>'+x.opts.map(function(o,i){return '<button class="op'+(x.pic?' card':'')+(o.big?' big':'')+'" role="radio" aria-checked="false" data-i="'+i+'"><span class="n">'+(i+1)+'</span>'+o.html+'</button>'}).join('')+'</div>';
  }else if(x.type==='build'){
    if(x.listen)h+='<div style="display:flex;gap:16px;justify-content:center;margin:0 0 18px">'+spk(x.audio,'big')+spk(x.audio,'slow')+'</div>';
    else if(x.bubble)h+=guideHTML(spk(x.audio)+'<span class="kor">'+E(x.bubble)+'</span>');
    else h+=guideHTML('<span>'+E(x.bubbleEn)+'</span>');
    h+='<div class="aline" id="aline" data-noi18n></div><div class="bank" id="bank" data-noi18n>'+x.bank.map(function(t,i){return '<button class="tl'+(x.ko?' ko':'')+'" data-i="'+i+'">'+E(t)+'</button>'}).join('')+'</div>';R.sel=[];
  }else if(x.type==='match'){
    var a=shuf(x.pairs.map(function(p,i){return {t:p[0],i:i,s:p[2]}})),b=shuf(x.pairs.map(function(p,i){return {t:p[1],i:i}}));
    h+='<div class="pairs" data-noi18n><div class="col">'+a.map(function(o){return '<button class="op" data-side="a" data-i="'+o.i+'" data-sayk="'+E(o.s)+'" style="justify-content:center"><span class="ko">'+E(o.t)+'</span></button>'}).join('')+'</div><div class="col">'+b.map(function(o){return '<button class="op" data-side="b" data-i="'+o.i+'" style="justify-content:center">'+E(o.t)+'</button>'}).join('')+'</div></div>';
    R.mleft=x.pairs.length;R.mA=null;R.mB=null;R.mErr=false;
  }else if(x.type==='fill'){
    h+=guideHTML('<span>'+E(x.sub)+'</span>');
    h+='<div class="fill" data-noi18n>'+E(x.line).replace('___','<span class="blank" id="blank">&nbsp;</span>')+'</div><div class="opts c3" data-noi18n>'+x.opts.map(function(o,i){return '<button class="op" data-i="'+i+'" style="justify-content:center"><span class="ko">'+E(o)+'</span></button>'}).join('')+'</div>';
  }else if(x.type==='speak'){
    h+=guideHTML(spk(x.audio)+'<span class="kor">'+E(x.bubble)+'</span>'+(x.bubbleSub?'<div class="heard" style="margin:4px 0 0">'+E(x.bubbleSub)+'</div>':''));
    var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    h+=SR?'<button class="mic2" id="mic">🎙️ '+E(T('Tap to speak'))+'</button><div class="heard" id="heard" data-noi18n></div>':'<div class="k-card" style="text-align:center">'+E(T('Speech recognition is not available in this browser. Listen, repeat out loud, then press Continue.'))+'</div>';
  }
  $('#lsin').innerHTML=h;
  var foot=$('#foot');foot.className='ls-foot';var hasSR=!!(window.SpeechRecognition||window.webkitSpeechRecognition);
  var skipLbl=x.type==='speak'?'Can’t speak now':(x.listen?'Can’t listen now':'Skip');
  $('.in',foot).innerHTML='<button class="k-btn plain" id="skip">'+E(T(skipLbl))+'</button><button class="k-btn jade" id="chk" '+(x.type==='speak'&&!hasSR?'':'disabled')+'>'+E(T(x.type==='speak'&&!hasSR?'Continue':'Check'))+'</button>';
  if(x.type==='match')$('#chk').style.visibility='hidden';
  bindEx();
  if(x.audio&&(x.listen||x.bubble||x.bigk))setTimeout(function(){speak(x.audio)},250)}
function bindEx(){var x=R.ex,box=$('#lsin');
  $$('[data-ps]',box).forEach(function(b){b.onclick=function(e){e.stopPropagation();speak(b.dataset.ps,b.dataset.slow);animate($('.guide img',box),'wave')}});
  $('#skip').onclick=function(){if(x.type==='speak'||x.listen){R.right++;R.combo=0;next()}else grade(false,true)};
  $('#chk').onclick=function(){if(R.state==='answer')check();else next()};
  if(x.type==='choice'||x.type==='fill'){$$('.opts .op',box).forEach(function(b){b.onclick=function(){if(R.state!=='answer')return;sfx.tap();$$('.opts .op',box).forEach(function(c){c.classList.remove('sel');c.setAttribute('aria-checked','false')});b.classList.add('sel');b.setAttribute('aria-checked','true');R.sel=+b.dataset.i;$('#chk').disabled=false;var o=x.opts&&x.opts[R.sel];if(o&&o.sayk)speak(o.sayk);if(x.type==='fill'){$('#blank').textContent=x.opts[R.sel]}}})}
  if(x.type==='build'){var bank=$('#bank'),line=$('#aline');
    $$('.tl',bank).forEach(function(b){b.onclick=function(){if(R.state!=='answer'||b.classList.contains('ghost'))return;sfx.tap();if(x.ko)speak(x.bank[+b.dataset.i]);b.classList.add('ghost');var c=document.createElement('button');c.className='tl'+(x.ko?' ko':'');c.textContent=b.textContent;c.dataset.i=b.dataset.i;line.appendChild(c);R.sel.push(+b.dataset.i);$('#chk').disabled=false;
      c.onclick=function(){if(R.state!=='answer')return;sfx.tap();R.sel.splice(R.sel.indexOf(+c.dataset.i),1);c.remove();b.classList.remove('ghost');$('#chk').disabled=!R.sel.length}}})}
  if(x.type==='match'){$$('.pairs .op',box).forEach(function(b){b.onclick=function(){if(b.classList.contains('gone'))return;sfx.tap();if(b.dataset.sayk)speak(b.dataset.sayk);var side=b.dataset.side;$$('.pairs .op[data-side='+side+']',box).forEach(function(c){c.classList.remove('sel')});b.classList.add('sel');if(side==='a')R.mA=b;else R.mB=b;
    if(R.mA&&R.mB){var A=R.mA,B=R.mB;R.mA=R.mB=null;if(A.dataset.i===B.dataset.i){A.classList.add('right');B.classList.add('right');sfx.ok();setTimeout(function(){A.classList.add('gone');B.classList.add('gone');A.classList.remove('sel','right');B.classList.remove('sel','right')},350);R.mleft--;if(!R.mleft){R.sel=1;setTimeout(function(){grade(!R.mErr,false,true)},450)}}
    else{A.classList.add('wrong');B.classList.add('wrong');R.mErr=true;sfx.bad();setTimeout(function(){A.classList.remove('wrong','sel');B.classList.remove('wrong','sel')},500)}}}})}
  if(x.type==='speak'){var mic=$('#mic');if(mic)mic.onclick=function(){listen(x,mic)}}}
function listen(x,mic){var SR=window.SpeechRecognition||window.webkitSpeechRecognition;try{var r=new SR();r.lang='ko-KR';r.interimResults=false;r.maxAlternatives=3;mic.classList.add('rec');mic.textContent='🎙️ '+T('Listening…');
  r.onresult=function(e){var best=0,heard='';for(var i=0;i<e.results[0].length;i++){var t=e.results[0][i].transcript,s=sim(t,x.sol);if(s>best){best=s;heard=t}}$('#heard').textContent='“'+heard+'”';R.spokeOk=best>=.6;$('#chk').disabled=false};
  r.onerror=function(){$('#heard').textContent=T('I didn’t catch that. Try again, or tap “Can’t speak now”.')};
  r.onend=function(){mic.classList.remove('rec');mic.textContent='🎙️ '+T('Tap to speak')};r.start()}catch(e){toast('Microphone not available.')}}
function sim(a,b){a=a.replace(/[\s.,!?]/g,'');b=b.replace(/[\s.,!?]/g,'');if(!a||!b)return 0;var m=0,used={};for(var i=0;i<a.length;i++){var j=b.indexOf(a[i]);while(j>=0&&used[j])j=b.indexOf(a[i],j+1);if(j>=0){used[j]=1;m++}}return m/Math.max(a.length,b.length)}
function check(){var x=R.ex,ok;
  if(x.type==='choice'||x.type==='fill')ok=R.sel===x.ans;
  else if(x.type==='build')ok=R.sel.map(function(i){return x.bank[i].toLowerCase()}).join(' ')===x.ans.join(' ').toLowerCase();
  else if(x.type==='speak')ok=!!R.spokeOk||!(window.SpeechRecognition||window.webkitSpeechRecognition);
  grade(ok)}
var PRAISE=['Nice!','Great job!','Amazing!','Awesome!','You got it!','Excellent!','Correct!','잘했어요!'];
function grade(ok,skipped,isMatch){var x=R.ex;R.state='feedback';
  if(R.o.onAnswer)R.o.onAnswer(x,ok);
  if(x.w){R.seenW[x.w.k]=1;if(ok)S.letters[x.w.k]=(S.letters[x.w.k]||0)+1}
  var foot=$('#foot'),gimg=$('.guide img')||$('.ls-inner img');
  if(ok){R.right++;R.first+=x.retry?0:1;R.combo++;R.best=Math.max(R.best,R.combo);sfx.ok();animate(gimg,'jump');if(x.w)S.mistakes=S.mistakes.filter(function(k){return k!==x.w.k});
    if(R.o.boss){sfx.hit();var bi=$('#bimg');if(bi){bi.classList.remove('boss-hit');void bi.offsetWidth;bi.classList.add('boss-hit')}var hp=$('.boss-bar .hp i');if(hp)hp.style.width=Math.max(0,100-Math.round(100*R.right/R.total))+'%'}}
  else{R.wrong++;R.combo=0;sfx.bad();animate(gimg,'shake');if(x.w&&S.mistakes.indexOf(x.w.k)<0)S.mistakes.push(x.w.k);
    if(R.o.boss){var bj=$('#bimg');if(bj){bj.classList.remove('boss-atk');void bj.offsetWidth;bj.classList.add('boss-atk')}}
    if(!R.o.noRequeue)R.q.push(Object.assign({},x,{retry:true}));else R.right++;
    if(!R.o.noLives){S.lives=Math.max(0,S.lives-1);if(S.lives===4)S.lifeAt=Date.now();$('#lv').innerHTML=livesHTML()}}
  save();
  if(x.type==='choice'||x.type==='fill')$$('.opts .op').forEach(function(b){if(+b.dataset.i===x.ans)b.classList.add('right');else if(b.classList.contains('sel'))b.classList.add('wrong');b.disabled=true});
  if(isMatch&&ok){next();return}
  var msg=ok?(S.set.motiv?pick(PRAISE):'Correct!'):(skipped?'Skipped':'Correct answer:');
  foot.className='ls-foot '+(ok?'ok':'bad');
  $('.in',foot).innerHTML='<div class="fb2"><div class="stamp" data-noi18n>'+(ok?'정답':'다시')+'</div><div><h3>'+E(T(msg))+'</h3>'+(ok?(R.combo>=3&&S.set.motiv?'<p>🔥 '+E(T('{n} in a row!').replace('{n}',R.combo))+'</p>':''):'<p data-noi18n>'+E(x.sol||'')+'</p>')+'</div></div><button class="k-btn '+(ok?'jade':'red')+'" id="chk">'+E(T(ok?'Continue':'Got it'))+'</button>';
  $('#chk').onclick=function(){if(!R.o.noLives&&S.lives<=0){outOfLives(R,R.o.node);return}next()};
  $('#chk').focus();setRope(Math.round(100*R.right/R.total))}
document.addEventListener('keydown',function(e){if(!R||!$('.ls')||$('.mdl-bg'))return;var x=R.ex;
  if(e.key==='Enter'){var b=$('#chk');if(b&&!b.disabled&&b.style.visibility!=='hidden'){e.preventDefault();b.click()}}
  else if(/^[1-9]$/.test(e.key)&&R.state==='answer'&&x&&(x.type==='choice'||x.type==='fill')){var c=$$('.opts .op')[+e.key-1];c&&c.click()}});
function closeLesson(){var l=$('.ls');l&&l.remove();R=null;try{speechSynthesis.cancel()}catch(e){}}
function quitAsk(){if(R&&R.o.placement){closeLesson();renderOB();return}
  modal(im('d-sad','dalbi-anim idle','').replace('<img','<img style="width:130px;margin:0 auto"')+'<h3>'+E(T('Wait, don’t go!'))+'</h3><p>'+E(T('Dalbi needs you! You’ll lose this lesson’s progress if you leave now.'))+'</p><button class="k-btn rose" data-k>'+E(T('Keep learning'))+'</button><button class="k-btn plain" data-q>'+E(T('Leave the lesson'))+'</button>',function(bg,close){$('[data-k]',bg).onclick=close;$('[data-q]',bg).onclick=function(){close();closeLesson();render()}})}
var COURSE_PAGES=[[3,'course-hangul.html','Hangul course'],[9,'course-beginner-1.html','Beginner 1 course'],[15,'course-beginner-2.html','Beginner 2 course'],[21,'course-daily-life.html','Daily Life course'],[27,'course-intermediate-1.html','Intermediate 1 course'],[30,'course-intermediate-2.html','Intermediate 2 course']];
function coursePage(si){for(var i=0;i<COURSE_PAGES.length;i++)if(si<COURSE_PAGES[i][0])return COURSE_PAGES[i];return COURSE_PAGES[0]}
function outOfLives(run,node){var si=node?node.si:(current()?current().si:0),cp=coursePage(si);
  modal(im('d-sad','dalbi-anim idle','').replace('<img','<img style="width:120px;margin:0 auto"')+'<h3>'+E(T('Out of rice cakes!'))+'</h3><p>'+E(T('Dalbi is hungry for words. Rice cakes come back over time (1 every 4 hours) — or learn a little more and earn one now.'))+'</p>'+
  '<button class="k-btn jade" data-p>🏋️ '+E(T('Practise and earn a rice cake'))+'</button>'+
  '<button class="k-btn gold" data-r '+(S.coins<300?'disabled':'')+'>🍡 '+E(T('Refill rice cakes'))+' · 🪙 300</button>'+
  '<div class="links"><a href="'+cp[1]+'">📺 '+E(T('Watch the video lesson'))+' — '+E(T(cp[2]))+'<span>→</span></a><a href="courses.html">📚 '+E(T('See all courses'))+'<span>→</span></a><a href="pricing.html">👑 '+E(T('Unlimited rice cakes with Tomolo Plus'))+'<span>→</span></a></div>'+
  '<button class="k-btn plain" data-n>'+E(T('Back to the journey'))+'</button>',function(bg,close){
    $('[data-r]',bg).onclick=function(){S.coins-=300;S.lives=5;save();sfx.coin();close();if(run&&$('.ls')){$('#lv').innerHTML=livesHTML();next()}else render()};
    $('[data-p]',bg).onclick=function(){close();closeLesson();startSession({items:genPractice('all'),noLives:true,kind:'practice',xp:5})};
    $('[data-n]',bg).onclick=function(){close();closeLesson();render()}})}

/* ---------------- finishing ---------------- */
function finish(){var o=R.o,secs=Math.round((Date.now()-R.t0)/1000),acc=Math.round(100*R.first/Math.max(1,R.first+R.wrong));
  if(o.placement)return o.onFinish(R);
  var base=o.xp||10,bonus=R.wrong===0&&!o.noLives?5:0,combo=Math.floor(R.best/5)*2,xp=base+bonus+combo;if(S.dxp>Date.now())xp*=2;
  var firstToday=S.last!==dkey();award(xp);S.lessons++;if(R.wrong===0)S.perfect++;S.q.les++;S.q.combo=Math.max(S.q.combo,R.best);
  if(o.kind==='practice'&&S.lives<5)S.lives++;
  if(o.boss)S.bosses++;
  var coins=o.boss?40:10;S.coins+=coins;
  if(o.node)S.done[o.node.key]=true;
  var streakUp=firstToday;if(firstToday){var y=new Date();y.setDate(y.getDate()-1);S.streak=(S.last===dkey(y)?S.streak:0)+1;S.best=Math.max(S.best,S.streak);S.last=dkey()}
  save();
  var s=sec(R.si),lsin=$('#lsin');$('#foot').className='ls-foot';setRope(100);
  lsin.innerHTML='<div class="center2">'+im(o.boss?'d-brave':'d-cheer','dalbi-anim celebrate','').replace('<img','<img style="width:190px"')+'<h1>'+E(T(o.boss?'The darkness is gone!':R.wrong===0?'Perfect lesson!':'Lesson complete!'))+'</h1><p class="sub">'+E(T(o.boss?'Your words were brighter than any shadow.':pick(['You’re on fire!','Dalbi is so proud of you!','Korean, one step at a time.','가자! Keep going!'])))+'</p><div class="res2"><div><small>'+E(T('Light'))+'</small><b>✨ '+xp+'</b></div><div style="animation-delay:.12s"><small>'+E(T('Accuracy'))+'</small><b>🎯 '+acc+'%</b></div><div style="animation-delay:.24s"><small>'+E(T('Time'))+'</small><b>⏱ '+Math.floor(secs/60)+':'+pad(secs%60)+'</b></div><div style="animation-delay:.36s"><small>'+E(T('Coins'))+'</small><b>🪙 +'+coins+'</b></div></div>'+(bonus?'<p class="heard">'+E(T('+5 light perfect-lesson bonus'))+'</p>':'')+'</div>';
  sfx.done();confetti();
  $('.in',$('#foot')).innerHTML='<span></span><button class="k-btn rose" id="chk">'+E(T('Continue'))+'</button>';
  var steps=[];if(streakUp)steps.push(streakScreen);var goal=GOALXP[S.set.goal]||20;if((S.days[dkey()]||0)>=goal&&(S.days[dkey()]-xp)<goal)steps.push(goalScreen);steps.push(questScreen);
  var go2=function(){var f=steps.shift();if(f){f();$('#chk').onclick=go2;$('#chk').focus()}else{var nd=o.node;closeLesson();render();var nx=current();if(nx&&nx.type==='scene'&&nd&&nx.si===nd.si&&nx.u===nd.u)setTimeout(function(){openNode(nx)},500);else maybeAskSave()}};
  $('#chk').onclick=go2;$('#chk').focus()}
function award(xp){S.xp+=xp;S.days[dkey()]=(S.days[dkey()]||0)+xp;S.q.xp+=xp;S.week.xp+=xp}
function weekDots(){var d=new Date(),day=(d.getDay()+6)%7,out='',names=['M','T','W','T','F','S','S'];for(var i=0;i<7;i++){var x=new Date();x.setDate(d.getDate()-day+i);var on=!!S.days[dkey(x)];out+='<span style="display:flex;flex-direction:column;align-items:center;gap:4px;font:700 13px var(--head);color:var(--muted)">'+names[i]+'<i style="width:32px;height:32px;border-radius:50%;border:2px solid var(--ink);display:grid;place-items:center;font-style:normal;background:'+(on?'var(--red);color:#fff':'#fff')+'">'+(on?'🏮':'')+'</i></span>'}return '<div style="display:flex;gap:8px;justify-content:center;margin:16px 0 22px">'+out+'</div>'}
function streakScreen(){sfx.gong();$('#lsin').innerHTML='<div class="center2"><div class="dalbi-anim jump" style="font:800 100px/1 var(--head);color:var(--red)">🏮 '+S.streak+'</div><h1>'+E(T(S.streak===1?'You lit your first lantern!':'{n} lanterns in a row!').replace('{n}',S.streak))+'</h1>'+weekDots()+'<p class="sub">'+E(T('Learn every day and the lantern path keeps growing.'))+'</p></div>'}
function goalScreen(){sfx.coin();S.coins+=20;save();$('#lsin').innerHTML='<div class="center2">'+im('d-festival','dalbi-anim celebrate','').replace('<img','<img style="width:180px"')+'<h1>'+E(T('Daily goal reached!'))+'</h1><p class="sub">'+E(T('+20 coins for meeting your goal today.'))+'</p></div>'}
function questScreen(){$('#lsin').innerHTML='<div class="center2" style="width:100%"><h1>'+E(T('Village errands'))+'</h1><div class="k-card" style="width:100%;max-width:460px;text-align:left">'+questsHTML(false)+'</div></div>'}

/* ---------------- save-your-journey prompt (email later, not at start) ---------------- */
function maybeAskSave(force){var p=S.profile||{};if(p.email)return;if(!force&&(S.lessons<3||S.askedSave>=S.lessons-2||S.askedSave>=12))return;S.askedSave=S.lessons;save();
  modal(im('d-travel','dalbi-anim idle','').replace('<img','<img style="width:130px;margin:0 auto"')+'<h3>'+E(T('Save your journey?'))+'</h3><p>'+E(T('You’ve come a long way! Add your email so your journey is safe on every device.'))+'</p>'+
   '<div class="fg"><label for="sve">'+E(T('Email'))+'</label><input id="sve" type="email" autocomplete="email" placeholder="you@example.com"></div>'+
   '<label class="cons"><input type="checkbox" id="svm"> <span>'+E(T('Send me learning tips and news by email (optional).'))+'</span></label>'+
   '<button class="k-btn rose" data-s>'+E(T('Save my journey'))+'</button><button class="k-btn" data-g>G '+E(T('Continue with Google'))+'</button><button class="k-btn plain" data-l>'+E(T('Maybe later'))+'</button>',function(bg,close){
   $('[data-s]',bg).onclick=function(){var e=$('#sve',bg).value.trim();if(!/.+@.+\..+/.test(e)){toast('Please enter a valid email.');return}saveEmail(e,$('#svm',bg).checked);close()};
   $('[data-g]',bg).onclick=function(){saveEmail('google-demo@gmail.com',false,true);close()};
   $('[data-l]',bg).onclick=close})}
function saveEmail(e,mkt,google){S.profile=S.profile||{};S.profile.email=e;S.profile.google=!!google;save();try{var c=JSON.parse(localStorage.getItem('gaja-consent')||'{}');c.marketing=!!mkt;localStorage.setItem('gaja-consent',JSON.stringify(c))}catch(x){}sfx.done();toast(google?'✅ Signed in with Google (demo)':'✅ Your journey is saved');render()}

/* ---------------- quests, achievements ---------------- */
function quests(){var g=GOALXP[S.set.goal]||20;return [{id:'xp',ic:'✨',t:T('Collect {n} light').replace('{n}',g*2),v:S.q.xp,max:g*2,r:30,who:'Grandma Samsin'},{id:'les',ic:'📜',t:T('Finish {n} lessons').replace('{n}',2),v:S.q.les,max:2,r:20,who:'Kkachi'},{id:'combo',ic:'🔥',t:T('Get {n} answers right in a row').replace('{n}',8),v:S.q.combo,max:8,r:30,who:'Jebi'}]}
function questsHTML(claim){return quests().map(function(q){var p=Math.min(1,q.v/q.max),done=p>=1,cl=S.q.claimed.indexOf(q.id)>=0;
  return '<div class="quest"><div class="qi">'+q.ic+'</div><div style="flex:1"><b>'+E(q.t)+'</b><small style="color:var(--muted)">'+E(T('Errand from {s}').replace('{s}',T(q.who)))+'</small><div class="bar"><i style="width:'+p*100+'%"></i><span>'+Math.min(q.v,q.max)+' / '+q.max+'</span></div></div>'+(claim&&done&&!cl?'<button class="k-btn gold sm" data-claim="'+q.id+'">🪙 '+q.r+'</button>':'<div style="font-size:26px'+(cl?';opacity:.4':'')+'">'+(cl?'✅':'🎁')+'</div>')+'</div>'}).join('')}
function bindClaims(scope){$$('[data-claim]',scope).forEach(function(b){b.onclick=function(){var q=quests().filter(function(x){return x.id===b.dataset.claim})[0];S.q.claimed.push(q.id);S.coins+=q.r;S.qm.n++;save();sfx.coin();confetti();toast('🪙 +'+q.r+' '+T('coins'));render()}})}
function stonesN(){var n=0;for(var i=0;i<NS;i++)if(S.done[i+'-4-1'])n++;return n}
var ACH=[['Lantern keeper','🏮','#C8372E',function(){return S.best},[3,7,30],'Light lanterns {n} days in a row'],['Light gatherer','✨','#F2B84B',function(){return S.xp},[100,500,2000],'Collect {n} light'],['Word collector','📚','#1E8C74',function(){return learnedWords().length},[10,40,120],'Learn {n} words and letters'],['Flawless','💯','#C2416B',function(){return S.perfect},[1,5,20],'Finish {n} perfect lessons'],['Peacemaker','🕊️','#4A7BD9',function(){return S.bosses},[1,5,15],'Win {n} boss battles with words'],['Stone finder','🌕','#7A4FB8',function(){return stonesN()},[1,10,30],'Find {n} Light Stones'],['Hangul hero','한','#1B2A5A',function(){return secDone(1)?1:0},[1],'Finish the Hangul chapters']];
function achHTML(){return ACH.map(function(a){var v=a[3](),lv=0;a[4].forEach(function(t){if(v>=t)lv++});var nx=a[4][Math.min(lv,a[4].length-1)],full=lv>=a[4].length;
  return '<div class="ach2"><div class="bd'+(lv?'':' off')+'" style="background:'+a[2]+';color:#fff"><span>'+a[1]+'</span></div><div style="flex:1"><b>'+E(T(a[0]))+(a[4].length>1?' · '+E(T('Level {n}').replace('{n}',lv)):'')+'</b><small style="color:var(--muted)">'+E(T(a[5]).replace('{n}',nx))+'</small><div class="bar"><i style="width:'+(full?100:Math.min(100,100*v/nx))+'%"></i><span>'+(full?'✓':Math.min(v,nx)+' / '+nx)+'</span></div></div></div>'}).join('')}

/* ---------------- app shell ---------------- */
var VIEW='journey',OBSTEP=0;
function go(v){VIEW=v;if(v!=='ob')try{history.replaceState(null,'','#'+v)}catch(e){}render();window.scrollTo(0,0)}
var NAV=[['journey','🗺️','Journey'],['hangul','한','Hangul'],['training','🏋️','Training'],['board','🏆','Village board'],['errands','📜','Errands'],['market','🏮','Market'],['cast','🎭','Characters'],['me','🐰','My story'],['settings','⚙️','Settings']];
function hud(){var off=S.last!==dkey();return '<div class="hud"><button data-m="stones" title="'+E(T('Light Stones'))+'">🌕 '+stonesN()+'/30</button><button class="'+(off?'off':'')+'" data-m="streak" aria-label="'+E(T('Lantern streak'))+'">🏮 '+S.streak+'</button><button data-go="market" aria-label="'+E(T('Coins'))+'">🪙 '+S.coins+'</button><button data-m="lives" aria-label="'+E(T('Rice cakes (lives)'))+'">🍡 '+S.lives+'</button></div>'}
function sideCards(){var b=board(),me=b.findIndex(function(x){return x.me})+1,lg=LEAGUES[S.league];
  var h=hud()+'<div class="k-card"><span class="k-tag">'+E(T('Village board'))+'</span><h3 style="margin:4px 0 6px;font:800 19px var(--head)">'+lg[1]+' '+E(T(lg[0]+' League'))+'</h3><p style="margin:0 0 12px;color:var(--muted)">'+E(S.week.xp?T('You’re ranked #{n} this week').replace('{n}',me):T('Finish a lesson to join this week’s board'))+'</p><button class="k-btn wide sm" data-go="board">'+E(T('View board'))+'</button></div>';
  h+='<div class="k-card"><span class="k-tag">'+E(T('Village errands'))+'</span>'+questsHTML(true)+'<button class="k-btn wide sm" data-go="errands" style="margin-top:10px">'+E(T('View all'))+'</button></div>';
  if(!(S.profile&&S.profile.email))h+='<p class="savehint">'+E(T('Playing as a guest.'))+' <button data-act="save">'+E(T('Save progress with email'))+'</button></p>';
  h+='<p style="font-size:12px;color:var(--muted);text-align:center"><a href="ko.html">'+E(T('Tomolo website'))+'</a> · <a href="privacy.html">'+E(T('Privacy'))+'</a> · <a href="terms.html">'+E(T('Terms'))+'</a> · <a href="contact.html">'+E(T('Help'))+'</a></p>';return h}
function render(){
  if(!S.profile&&VIEW!=='login'){renderOB();return}
  if(VIEW==='login'){renderLogin();return}
  var navh=NAV.map(function(n){return '<button class="j-nav" data-go="'+n[0]+'"'+(VIEW===n[0]?' aria-current="page"':'')+'><span class="ic">'+n[1]+'</span><span class="tx">'+E(T(n[2]))+'</span></button>'}).join('');
  root.innerHTML='<div class="j-shell"><aside class="j-side"><div class="logo"><a href="index.html" aria-label="Tomolo"><img class="full" src="img/logo-dark.svg" alt="Tomolo" style="height:40px"></a></div>'+navh+'<a class="k-btn sm wide sitebtn" href="ko.html">🏯 '+E(T('Tomolo website'))+'</a></aside><main class="j-main"><div class="j-top"><div class="j-topbar"><a href="ko.html" class="j-home" aria-label="'+E(T('Tomolo website'))+'"><img src="img/logo.svg" alt="Tomolo" style="height:30px"></a><a class="k-btn sm" href="ko.html">🏯 '+E(T('Tomolo website'))+'</a></div>'+hud()+(!(S.profile&&S.profile.email)?'<p class="savehint" style="margin:4px 0 0"><button data-act="save">'+E(T('Save progress with email'))+'</button></p>':'')+'</div><div id="view"></div></main><aside class="j-right">'+sideCards()+'</aside></div><nav class="j-tabbar" aria-label="'+E(T('App'))+'">'+NAV.filter(function(n){return ['journey','training','board','market','me'].indexOf(n[0])>=0}).map(function(n){return '<button class="j-nav" data-go="'+n[0]+'"'+(VIEW===n[0]?' aria-current="page"':'')+'><span class="ic">'+n[1]+'</span>'+E(T(n[2]))+'</button>'}).join('')+'</nav>';
  ({journey:vJourney,hangul:vHangul,training:vTraining,board:vBoard,errands:vErrands,market:vMarket,cast:vCast,me:vMe,settings:vSettings}[VIEW]||vJourney)($('#view'));
  $$('[data-go]').forEach(function(b){b.onclick=function(){go(b.dataset.go)}});
  $$('[data-m=streak]').forEach(function(b){b.onclick=streakModal});
  $$('[data-m=lives]').forEach(function(b){b.onclick=livesModal});
  $$('[data-m=stones]').forEach(function(b){b.onclick=function(){go('journey');setTimeout(function(){var m=$('#chapmap');m&&m.scrollIntoView({behavior:'smooth'})},100)}});
  $$('[data-act=save]').forEach(function(b){b.onclick=function(){maybeAskSave(true)}});
  bindClaims(root);
  if(S.leagueMsg){var m=S.leagueMsg;delete S.leagueMsg;save();var up=m.to>m.from;modal('<div style="font-size:70px">'+LEAGUES[m.to][1]+'</div><h3>'+E(T(up?'You moved up!':'You moved down a league'))+'</h3><p>'+E(T(up?'Welcome to the {s} League. Keep it up!':'You’re in the {s} League this week. You can climb back!').replace('{s}',T(LEAGUES[m.to][0])))+'</p><button class="k-btn rose" data-x>'+E(T('Continue'))+'</button>',function(bg,c){$('[data-x]',bg).onclick=c});if(up)confetti()}
  else if(S.lostStreak){var ls=S.lostStreak;delete S.lostStreak;save();modal(im('d-sad','','').replace('<img','<img style="width:120px;margin:0 auto"')+'<h3>'+E(T('Your lanterns went out'))+'</h3><p>'+E(T('You had a {n}-day lantern path. Light a new one today — Dalbi believes in you!').replace('{n}',ls))+'</p><button class="k-btn rose" data-x>'+E(T('Start a lesson'))+'</button>',function(bg,c){$('[data-x]',bg).onclick=function(){c();var n=current();if(n)openNode(n)}})}
  else if(S.frozeUsed){delete S.frozeUsed;save();modal('<div style="font-size:64px">🏮</div><h3>'+E(T('A spare lantern was used'))+'</h3><p>'+E(T('A spare lantern kept your path lit while you were away.'))+'</p><button class="k-btn rose" data-x>'+E(T('Continue'))+'</button>',function(bg,c){$('[data-x]',bg).onclick=c})}}
function streakModal(){var g=GOALXP[S.set.goal]||20,t=S.days[dkey()]||0;modal('<div style="font:800 70px/1 var(--head);color:var(--red)">🏮 '+S.streak+'</div><h3>'+E(T('{n}-day lantern path').replace('{n}',S.streak))+'</h3>'+weekDots()+'<p>'+E(S.last===dkey()?T('Today’s lantern is lit. See you tomorrow!'):T('Do one lesson today to light today’s lantern!'))+'</p><div class="bar" style="margin-bottom:14px;height:18px"><i style="width:'+Math.min(100,100*t/g)+'%"></i><span>'+E(T('Daily goal'))+' '+Math.min(t,g)+' / '+g+'</span></div><p style="font-size:14px">'+E(T('Spare lanterns: {n}').replace('{n}',S.lanterns))+'</p><button class="k-btn rose" data-x>'+E(T('Continue'))+'</button>',function(bg,c){$('[data-x]',bg).onclick=c})}
function livesModal(){var si=current()?current().si:0,cp=coursePage(si);modal('<div style="font-size:60px">🍡</div><h3>'+E(T('{n} of 5 rice cakes').replace('{n}',S.lives))+'</h3><p>'+E(T('Each mistake in a lesson costs one rice cake. They come back over time (1 every 4 hours).'))+'</p><button class="k-btn jade" data-p>🏋️ '+E(T('Practise and earn a rice cake'))+'</button><button class="k-btn gold" data-r '+(S.lives>=5||S.coins<300?'disabled':'')+'>'+E(T('Refill rice cakes'))+' · 🪙 300</button><div class="links"><a href="'+cp[1]+'">📺 '+E(T('Watch the video lesson'))+' — '+E(T(cp[2]))+'<span>→</span></a></div><button class="k-btn plain" data-x>'+E(T('Close'))+'</button>',function(bg,c){$('[data-x]',bg).onclick=c;$('[data-r]',bg).onclick=function(){S.coins-=300;S.lives=5;save();sfx.coin();c();render()};$('[data-p]',bg).onclick=function(){c();startSession({items:genPractice('all'),noLives:true,kind:'practice',xp:5})}})}

/* ---- Journey: scroll painting of the current chapter ---- */
var STOPX=[.1,.29,.48,.67,.87];
function vJourney(v){var cur=current();var si=S.viewSec!=null?S.viewSec:(cur?cur.si:NS-1);if(!secUnlocked(si))si=cur?cur.si:0;
  var s=sec(si),ns=nodes(si),H=helperOf;
  var stones='';for(var i=0;i<NS;i++)stones+='<i class="'+(S.done[i+'-4-1']?'on':'')+(i===si?' cur':'')+'" title="'+E(T('Section {n}').replace('{n}',i+1))+'"></i>';
  var h='<div class="chap"><div><small>'+E(T('Section {n}').replace('{n}',si+1))+' · '+E(T(s.R[0]))+' <span data-noi18n>'+E(KX(s.R[1]))+'</span></small><h2>'+E(T(s.t))+'</h2></div><div class="chap-nav"><button class="k-btn sm" data-sec="'+(si-1)+'" '+(si<=0?'disabled':'')+' aria-label="'+E(T('Previous section'))+'">←</button><button class="k-btn sm" data-sec="'+(si+1)+'" '+(si>=NS-1||!secUnlocked(si+1)?'disabled':'')+' aria-label="'+E(T('Next section'))+'">→</button></div></div><div class="stones" aria-label="'+E(T('Light Stones'))+'">'+stones+'</div>';
  var W=2000,Hh=0;
  h+='<div class="scroll-wrap"><div class="scroll" id="scroll"><div class="track" id="track" style="width:'+W+'px"><div class="bgA" style="background-image:'+bgUrl(s.R[2])+'"></div><div class="bgA bgB" style="background-image:'+bgUrl(s.R[2])+'"></div><div class="mist"></div>';
  // road path
  var pts=[];ns.forEach(function(n,idx){var x=W*(STOPX[n.u]+(n.k-(PLAN[n.u].length-1)/2)*.055);var y=[66,74,64,76,62][n.u]+(n.k%2?7:-3);pts.push([x,y])});
  var d='M 20 70 '+pts.map(function(p){return 'L '+p[0].toFixed(0)+' '+p[1]}).join(' ')+' L '+(W-20)+' 66';
  h+='<svg class="road" viewBox="0 0 '+W+' 100" preserveAspectRatio="none"><path d="'+d+'" fill="none" stroke="rgba(15,26,61,.35)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><path d="'+d+'" fill="none" stroke="#FBF6EE" stroke-width="1.2" stroke-dasharray="6 7" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>';
  // background characters
  var cast=[[s.helper,.2,'helper','breathe',150],[s.enemy,.53,'enemy','lurk',190],[s.healer,.74,'healer','sway',150]];
  if(S.done[si+'-4-0'])cast[1][2]='helper';
  cast.forEach(function(c){var x=ch(c[0]);h+='<div class="actor '+c[2]+' '+c[3]+'" data-actor="'+c[0]+'" style="left:'+(c[1]*100)+'%;bottom:'+(c[2]==='enemy'?'38':'44')+'%;width:'+c[4]+'px">'+im(x.img,'',x.name)+'<span class="tag">'+E(T(x.name))+'</span></div>'});
  // nodes
  var curKey=cur&&cur.si===si?cur.key:null;
  ns.forEach(function(n,idx){var st=S.done[n.key]?'done':(n.key===curKey?'cur':'locked');var ic={lesson:'🏮',scene:'📜',chest:'🎁',boss:'⚔️'}[n.type];if(st==='done'&&n.type==='lesson')ic='✓';if(n.type==='boss'&&st!=='locked'){ic=im(ch(s.enemy).img,'','').replace('<img','<img style="width:68px;height:68px;object-fit:contain"')}
    h+='<div class="stop" style="left:'+pts[idx][0]+'px;top:'+pts[idx][1]+'%">'+(n.k===0?'<span class="stop-lbl">'+E(T('Unit {n}').replace('{n}',n.u+1))+'</span>':'')+'<button class="nd '+n.type+' '+st+'" data-node="'+n.key+'" aria-label="'+E(nodeTitle(n))+' — '+E(T(st==='done'?'completed':st==='cur'?'start':'locked'))+'">'+ic+'</button>'+(st==='cur'?'<span class="go-flag">'+E(T('Go!'))+'</span>':'')+'</div>'});
  // walking Dalbi
  var at=ns.filter(function(n){return n.key===curKey})[0]||(secDone(si)?ns[ns.length-1]:ns[0]);var ai=ns.indexOf(at);
  h+='<div class="walker" id="walker" style="left:'+(pts[ai][0]-78)+'px;top:'+(pts[ai][1]+9)+'%">'+im(OUT_BY_REGION[s.reg]==='d-wave'?S.outfit:OUT_BY_REGION[s.reg],'','Dalbi')+'</div>';
  // ambience
  h+='<span class="fly" style="top:12%">🐦</span><span class="fly" style="top:20%;animation-delay:-9s;font-size:16px">🕊️</span>';
  for(var p=0;p<8;p++)h+='<i class="petal" style="left:'+(p*230+40)+'px;animation-delay:-'+(p*1.1)+'s"></i>';
  h+='</div></div><span class="scroll-hint">⇆ '+E(T('Drag to explore'))+'</span></div>';
  h+='<div class="legend"><span>🏮 '+E(T('Lesson'))+'</span><span>📜 '+E(T('Story'))+'</span><span>🎁 '+E(T('Treasure chest'))+'</span><span>⚔️ '+E(T('Boss battle'))+'</span><span>'+E(T('Tap a character to hear them speak.'))+'</span></div>';
  // chapter map
  h+='<h3 id="chapmap" style="font:800 22px var(--head);margin:30px 0 4px">'+E(T('Journey map'))+'</h3><p style="color:var(--muted);margin:0 0 14px">'+E(T('30 sections across 10 regions. Gather all 30 Light Stones to bring Dalbi home.'))+'</p><div class="map">'+ST.REG.map(function(r,ri){var secs='';for(var k=0;k<3;k++){var x=ri*3+k;secs+='<button data-sec="'+x+'" class="'+(secDone(x)?'done':'')+(x===si?' cur':'')+'" '+(secUnlocked(x)?'':'disabled')+'>'+(x+1)+'</button>'}return '<div class="reg"><div class="pic" style="background-image:'+bgUrl(r[2])+'"></div><b>'+E(T(r[0]))+'</b><div class="secs">'+secs+'</div></div>'}).join('')+'</div>';
  v.innerHTML=h;
  var sc=$('#scroll');var cn=$('.nd.cur',v)||$('.nd.done:last-of-type',v);if(sc){var tx=pts[ai][0]-sc.clientWidth/2;sc.scrollLeft=Math.max(0,tx);
    // drag to scroll
    var down=false,sx=0,sl=0;sc.addEventListener('pointerdown',function(e){if(e.target.closest('button,.actor'))return;down=true;sx=e.clientX;sl=sc.scrollLeft;sc.style.scrollBehavior='auto'});window.addEventListener('pointerup',function(){down=false;sc.style.scrollBehavior=''});sc.addEventListener('pointermove',function(e){if(down)sc.scrollLeft=sl-(e.clientX-sx)})}
  $$('[data-node]',v).forEach(function(b){b.onclick=function(e){e.stopPropagation();showPop(b)}});
  $$('[data-sec]',v).forEach(function(b){b.onclick=function(){var x=+b.dataset.sec;if(x<0||x>=NS||!secUnlocked(x))return;S.viewSec=x;save();render()}});
  $$('[data-actor]',v).forEach(function(a){a.onclick=function(){actorTalk(a.dataset.actor,si,a)}});
  document.addEventListener('click',closePops)}
function helperOf(){}
var LINES={helper:['같이 가요!|Let’s go together!','힘내요!|Cheer up!','할 수 있어요!|You can do it!'],healer:['괜찮아요.|It’s okay.','천천히 해요.|Take it slowly.','잘하고 있어요.|You’re doing well.'],enemy:['흥!|Hmph!','무서워요?|Are you scared?','어디 한번 해 봐!|Go on, try it!']};
function actorTalk(id,si,el){var c=ch(id),role=c.role;if(id==='turtle'&&si<20&&si>=18)role='enemy';if(S.done[si+'-4-0']&&role==='enemy')role='helper';var l=pick(LINES[role]||LINES.helper).split('|');speak(l[0]);animate(el,'jump');toast(T(c.name)+': '+l[0]+' — '+T(l[1]))}
function closePops(){$$('.pop2').forEach(function(p){p.remove()})}
function nodeByKey(k){return allNodes().filter(function(n){return n.key===k})[0]}
function showPop(b){var open=b.parentNode.querySelector('.pop2');closePops();if(open)return;sfx.tap();var n=nodeByKey(b.dataset.node),st=b.classList.contains('done')?'done':b.classList.contains('cur')?'cur':'locked';
  if(n.type==='chest'&&st==='cur'){openChest(n);return}
  var h;if(st==='locked')h='<div class="pop2"><h4>🔒 '+E(nodeTitle(n))+'</h4><p>'+E(T('Finish the steps before this one to unlock it.'))+'</p></div>';
  else{var xp=n.type==='boss'?25:n.type==='scene'?5:10;if(st==='done')xp=5;var sub=n.type==='lesson'?T('Learn new words with your guide'):n.type==='scene'?T('Watch what happens next in the story'):n.type==='boss'?T('Use everything from this section to push back the darkness'):T('Opened');
    h='<div class="pop2"><h4>'+E(nodeTitle(n))+'</h4><p>'+E(sub)+'</p>'+(n.type==='chest'?'':'<button class="k-btn rose wide sm" data-start>'+E(T(st==='done'?(n.type==='scene'?'Watch again':'Practise again'):'Start'))+' · ✨'+xp+'</button>')+'</div>'}
  b.parentNode.insertAdjacentHTML('beforeend',h);var p=b.parentNode.querySelector('.pop2');p.onclick=function(e){e.stopPropagation()};var s=$('[data-start]',p);if(s){s.onclick=function(){closePops();openNode(n,st==='done')};s.focus()}}
function openNode(n,again){
  if(n.type==='lesson')startSession({items:genUnit(n.si,n.u,n.li),node:again?null:n,xp:again?5:10,kind:'lesson'});
  else if(n.type==='boss')bossIntro(n,again);
  else if(n.type==='scene')scene(n,again);
  else if(n.type==='chest')openChest(n)}
function openChest(n){var g=20+Math.floor(Math.random()*21);S.coins+=g;S.done[n.key]=true;save();sfx.coin();confetti();modal('<div style="font-size:90px" class="dalbi-anim jump">🎁</div><h3>'+E(T('You found a treasure chest!'))+'</h3><p>🪙 +'+g+' '+E(T('coins'))+'</p><button class="k-btn rose" data-x>'+E(T('Continue'))+'</button>',function(bg,c){$('[data-x]',bg).onclick=function(){c();render();var nx=current();if(nx&&nx.type==='scene'&&nx.si===n.si)setTimeout(function(){openNode(nx)},400)}})}
function bossIntro(n,again){var s=sec(n.si),e=ch(s.enemy);modal('<div style="display:flex;justify-content:center;gap:6px;align-items:flex-end">'+im('d-brave','','').replace('<img','<img style="width:110px"')+'<span style="font:800 26px var(--head);color:var(--red)">VS</span>'+im(e.img,'dalbi-anim idle','').replace('<img','<img style="width:150px"')+'</div><span class="k-tag">'+E(T('Boss battle'))+'</span><h3>'+E(T(e.name))+' <span data-noi18n style="color:var(--muted)">'+E(KX(e.ko))+'</span></h3><p>'+E(T('Answer correctly to fill your lantern with light. Every mistake lets the darkness strike back and costs a rice cake.'))+'</p><button class="k-btn red" data-go2>⚔️ '+E(T('Begin the battle'))+'</button><button class="k-btn plain" data-x>'+E(T('Not yet'))+'</button>',function(bg,c){$('[data-x]',bg).onclick=c;$('[data-go2]',bg).onclick=function(){c();sfx.gong();startSession({items:genBoss(n.si),node:again?null:n,xp:again?5:25,kind:'boss',boss:true})}})}

/* ---- Story scene (visual-novel style) ---- */
var POSE_BY_BEAT=[null,'d-think','d-oops','d-sad','d-cheer'];
function scene(n,again){var s=sec(n.si),u=n.u,beat=s.beats[u];var who=[s.helper,s.helper,s.enemy,s.healer,s.enemy][u];if(u===0&&n.si===0)who='siblings';var c=ch(who);
  var dpose=u===0?OUT_BY_REGION[s.reg]:POSE_BY_BEAT[u];if(n.si===NS-1&&u===4)dpose='d-moon';if(u===0&&n.si===0)dpose='d-sad';
  var el=document.createElement('div');el.className='scene';el.setAttribute('role','dialog');
  el.innerHTML='<div class="stage" style="background-image:'+bgUrl(s.R[2])+'"><button class="k-btn sm skipbtn" data-x>'+E(T('Skip'))+'</button><div class="cast l">'+im(dpose,'dalbi-anim idle','Dalbi')+'</div><div class="cast r'+(u===2?'':'')+'">'+im(c.img,'dalbi-anim idle',c.name)+'</div>'+(u===4?'<div class="lightstone" id="lst" style="display:none"><div class="orb"></div><b data-noi18n>'+E(s.stone)+'</b></div>':'')+'</div><div class="box"><div class="in"><span class="who2">'+E(T('Section {n}').replace('{n}',n.si+1))+' · '+E(T(s.t))+'</span><div class="txt" id="stx"></div><div class="row"><span class="chip">'+E(T(c.name))+(KX(c.ko)?' · <span data-noi18n>'+E(c.ko)+'</span>':'')+' · '+E(T(c.role==='enemy'?'Rival':c.role==='healer'?'Healer':'Helper'))+'</span><button class="k-btn rose" id="snext">'+E(T('Continue'))+' →</button></div></div></div>';
  document.body.appendChild(el);
  var txt=$('#stx',el);typeIn(txt,beat);
  if(u===2)sfx.gong();
  var ko=beat.match(/[가-힣][가-힣\s,!?.]*[가-힣!?.]/);if(ko)setTimeout(function(){speak(ko[0])},600);
  var fin=function(){if(u===4){var ls=$('#lst',el);if(ls&&ls.style.display==='none'){ls.style.display='block';sfx.done();confetti();speak(s.stone.split(' ')[0]);$('#snext',el).textContent=T('Take the Light Stone')+' 🌕';return}}
    el.remove();if(!again&&!S.done[n.key]){S.done[n.key]=true;award(5);save()}render();
    if(u===4&&!again){sectionDone(n.si)}else maybeAskSave()};
  $('#snext',el).onclick=function(){if(txt._t&&txt.textContent.length<T(beat).length){clearInterval(txt._t);txt.textContent=T(beat);return}fin()};
  $('[data-x]',el).onclick=function(){clearInterval(txt._t);u===4?($('#lst',el).style.display='block',fin()):fin()}}
function sectionDone(si){var s=sec(si);S.coins+=50;save();
  var last=si===NS-1;
  modal(im(last?'d-moon':'d-cheer','dalbi-anim celebrate','').replace('<img','<img style="width:150px;margin:0 auto"')+'<span class="k-tag">'+E(T('Section {n} complete').replace('{n}',si+1))+'</span><h3>'+E(T(last?'Dalbi is home!':'You found a Light Stone!'))+'</h3><p><b data-noi18n style="font:800 22px var(--head);color:var(--ink)">🌕 '+E(s.stone)+'</b><br>'+E(T('{n} of 30 Light Stones').replace('{n}',stonesN()))+' · 🪙 +50</p><button class="k-btn rose" data-x>'+E(T(last?'Celebrate!':'On to the next village'))+' →</button>',function(bg,c){$('[data-x]',bg).onclick=function(){c();S.viewSec=null;save();render();maybeAskSave(true)}});confetti()}

/* ---- Hangul chart ---- */
function vHangul(v){var H=D.hangul||{cons:[],vow:[]};var cell=function(x){var n=S.letters[x[0]]||0;return '<button class="letter" data-ps="'+E(x[2])+'"><b data-noi18n>'+x[0]+'</b><small data-noi18n>'+x[1]+'</small><div class="bar"><i style="width:'+Math.min(100,n*20)+'%"></i></div></button>'};
  v.innerHTML='<div class="pt"><h2>'+E(T('The Hangul scroll'))+'</h2><p class="lead2">'+E(T('King Sejong made these letters so everyone could read. Tap a letter to hear it.'))+'</p><button class="k-btn rose wide" id="learnL">'+E(T('Practise the letters'))+'</button><h3 style="font:800 20px var(--head);margin:24px 0 10px">'+E(T('Vowels'))+'</h3><div class="letters">'+H.vow.map(cell).join('')+'</div><h3 style="font:800 20px var(--head);margin:24px 0 10px">'+E(T('Consonants'))+'</h3><div class="letters">'+H.cons.map(cell).join('')+'</div></div>';
  $$('[data-ps]',v).forEach(function(b){b.onclick=function(){speak(b.dataset.ps)}});
  $('#learnL').onclick=function(){var pool=words(0).concat(words(1));startSession({items:shuf(pool).slice(0,8).map(function(w){return exLetterSound(w,pool)}).concat([exMatch(pool)]),noLives:true,kind:'practice',xp:5})}}
/* ---- Training ---- */
function vTraining(v){var w=learnedWords(),mis=S.mistakes.length,cp=coursePage(current()?current().si:0);
  var card=function(id,ic,t,d){return '<div class="k-card" style="display:flex;gap:14px;align-items:center;margin-bottom:14px"><div style="font-size:40px">'+ic+'</div><div style="flex:1"><b style="font-size:18px">'+E(T(t))+'</b><p style="margin:2px 0 0;color:var(--muted)">'+E(d)+'</p></div><button class="k-btn rose sm" data-pr="'+id+'">'+E(T('Start'))+'</button></div>'};
  v.innerHTML='<div class="pt"><h2>'+E(T('Training ground'))+'</h2><p class="lead2">'+E(T('Training never costs rice cakes — and each session earns one back.'))+'</p>'+
  (mis?card('mistakes','🩹','Review mistakes',T('{n} items to review').replace('{n}',mis)):'')+card('all','🔁','Quick practice',T('A mix of what you’ve learned'))+card('listen','🎧','Listening',T('Train your ear with real Korean audio'))+card('speak','🗣️','Speaking',T('Say words out loud and get feedback'))+
  '<div class="k-card paper" style="margin:6px 0 20px"><b>📺 '+E(T('Want more?'))+'</b> '+E(T('Go deeper with the video lesson for where you are now:'))+' <a href="'+cp[1]+'">'+E(T(cp[2]))+'</a> · <a href="courses.html">'+E(T('See all courses'))+'</a></div>'+
  '<h3 style="font:800 20px var(--head);margin:10px 0 8px">'+E(T('Your words'))+' · '+w.length+'</h3>'+(w.length?'<div class="k-card" data-noi18n>'+w.map(function(x){return '<div class="set-row"><span style="display:flex;gap:10px;align-items:center"><button class="spk2" data-ps="'+E(x.say||x.k)+'" aria-label="Play">🔊</button><span><b style="font:800 19px var(--head)">'+E(x.k)+'</b> <small>'+E(x.r)+'</small></span></span><span>'+(x.e||'')+' '+E(x.letter?x.r:M(x))+'</span></div>'}).join('')+'</div>':'<p class="heard">'+E(T('Finish your first lesson to start your word list.'))+'</p>')+'</div>';
  $$('[data-pr]',v).forEach(function(b){b.onclick=function(){startSession({items:genPractice(b.dataset.pr),noLives:true,noRequeue:b.dataset.pr==='speak',kind:'practice',xp:5})}});
  $$('[data-ps]',v).forEach(function(b){b.onclick=function(){speak(b.dataset.ps)}})}
/* ---- Village board (leagues) ---- */
function vBoard(v){var b=board(),lg=LEAGUES[S.league],days=Math.max(1,Math.ceil(7*(1-weekFrac())));
  var h='<div class="pt" style="text-align:center"><div style="display:flex;justify-content:center;gap:10px;margin:24px 0 6px">'+LEAGUES.map(function(l,i){return '<span title="'+E(T(l[0]))+'" style="font-size:'+(i===S.league?52:28)+'px;opacity:'+(i<=S.league?1:.3)+'">'+l[1]+'</span>'}).join('')+'</div><h2>'+E(T(lg[0]+' League'))+'</h2><p class="lead2">'+E(T('Top 5 move up to the next league'))+' · <b>'+E(T('{n} days left').replace('{n}',days))+'</b></p></div><div class="k-card" style="padding:8px">';
  b.forEach(function(p,i){var r=i+1;if(r===6&&S.league<LEAGUES.length-1)h+='<div class="zone up">⬆ '+E(T('Promotion zone'))+' ⬆</div>';if(r===16&&S.league>0)h+='<div class="zone down">⬇ '+E(T('Demotion zone'))+' ⬇</div>';
    h+='<div class="lg-row'+(p.me?' me':'')+'"><span class="rk">'+(r<=3?['🥇','🥈','🥉'][r-1]:r)+'</span><span class="av" style="background:'+p.c+'">'+E(p.n.charAt(0))+'</span><span'+(p.me?'':' data-noi18n')+'>'+E(p.me?T('You')+' · '+p.n:p.n)+'</span><span class="xp">✨ '+p.xp+'</span></div>'});
  v.innerHTML=h+'</div><p class="heard" style="text-align:center">'+E(T('Boards show first names only. Other travellers in this demo are simulated.'))+'</p>'}
function vErrands(v){var mm=new Date(),monthName=mm.toLocaleString(L()==='en'?'en':L(),{month:'long'}),n=S.qm.n,goal=20;
  v.innerHTML='<div class="pt"><div class="k-card" style="margin-top:24px;background:var(--ink);color:#fff;display:flex;gap:16px;align-items:center">'+im('d-festival','dalbi-anim idle','').replace('<img','<img style="width:110px"')+'<div style="flex:1"><small data-noi18n style="font:800 12px var(--head);letter-spacing:.1em;color:var(--gold);text-transform:uppercase">'+E(monthName)+'</small><h3 style="color:#fff;font:800 20px var(--head);margin:2px 0 8px">'+E(T('Harvest Moon badge'))+'</h3><p style="margin:0 0 8px;opacity:.85">'+E(T('Finish {n} errands this month').replace('{n}',goal))+'</p><div class="bar"><i style="width:'+Math.min(100,100*n/goal)+'%"></i><span>'+Math.min(n,goal)+' / '+goal+'</span></div></div></div><h2>'+E(T('Village errands'))+'</h2><p class="lead2">'+E(T('The villagers ask for help every day. Finish errands to earn coins.'))+'</p><div class="k-card">'+questsHTML(true)+'</div></div>'}
/* ---- Market ---- */
var OUTFITS={'d-wave':['Classic hanbok',0],'d-travel':['Traveller',300],'d-scholar':['Scholar',300],'d-winter':['Winter coat',400],'d-sea':['Sea explorer',400],'d-festival':['Festival dancer',500],'d-brave':['Lantern guardian',600],'d-royal':['Royal robe',800],'d-moon':['Moon princess',1200]};
function vMarket(v){var dx=S.dxp>Date.now();
  var item=function(id,ic,t,d,price,dis,lbl){return '<div class="shop-it"><div class="si">'+ic+'</div><div><b>'+E(T(t))+'</b><p>'+E(T(d))+'</p></div><button class="k-btn '+(dis?'':'gold')+' sm" data-buy="'+id+'" '+(dis?'disabled':'')+'>'+(lbl?E(T(lbl)):'🪙 '+price)+'</button></div>'};
  var h='<div class="pt"><h2>'+E(T('Lantern market'))+'</h2><p class="lead2">'+E(T('You have {n} coins. Earn more from lessons, chests, errands and boss battles.').replace('{n}',S.coins))+'</p>';
  h+='<div class="k-card" style="background:#FFE6EE;display:flex;gap:14px;align-items:center"><div style="font-size:42px">👑</div><div style="flex:1"><b style="font-size:18px">'+E(T('Tomolo Plus'))+'</b><p style="margin:2px 0 0;color:var(--muted)">'+E(T('Unlimited rice cakes, full video courses and certificates.'))+'</p></div><a class="k-btn rose sm" href="pricing.html">'+E(T('Try Plus'))+'</a></div>';
  h+='<h3 style="font:800 20px var(--head);margin:24px 0 4px">'+E(T('Travel supplies'))+'</h3>'+item('lives','🍡','Rice cake basket','Refill all 5 rice cakes now.',300,S.lives>=5||S.coins<300,S.lives>=5?'Full':'')+item('lantern','🏮','Spare lantern','Keeps your lantern path lit for one missed day. Hold up to 2.',200,S.lanterns>=2||S.coins<200,S.lanterns>=2?'2/2':'')+item('dxp','✨','Double light (15 min)','Earn twice the light for 15 minutes.',100,dx||S.coins<100,dx?'Active':'');
  h+='<h3 style="font:800 20px var(--head);margin:24px 0 4px">'+E(T('Dalbi’s wardrobe'))+'</h3>';
  Object.keys(OUTFITS).forEach(function(k){var o=OUTFITS[k],own=S.owned.indexOf(k)>=0,on=S.outfit===k;h+='<div class="shop-it"><div class="si">'+im(k,'','')+'</div><div><b>'+E(T(o[0]))+'</b><p>'+E(T(on?'Wearing now':own?'In your wardrobe':'Dalbi wears this on your journey'))+'</p></div><button class="k-btn '+(on?'':own?'jade':'gold')+' sm" data-out="'+k+'" '+(on||(!own&&S.coins<o[1])?'disabled':'')+'>'+(on?E(T('Wearing')):own?E(T('Wear')):'🪙 '+o[1])+'</button></div>'});
  v.innerHTML=h+'</div>';
  $$('[data-buy]',v).forEach(function(b){b.onclick=function(){var id=b.dataset.buy;if(id==='lives'){S.coins-=300;S.lives=5}else if(id==='lantern'){S.coins-=200;S.lanterns++}else{S.coins-=100;S.dxp=Date.now()+15*60e3}save();sfx.coin();toast('✅ '+T('Purchased!'));render()}});
  $$('[data-out]',v).forEach(function(b){b.onclick=function(){var k=b.dataset.out;if(S.owned.indexOf(k)<0){S.coins-=OUTFITS[k][1];S.owned.push(k)}S.outfit=k;save();sfx.coin();confetti();render()}})}
/* ---- Characters ---- */
function met(id){for(var i=0;i<NS;i++){var a=ST.S[i];if((a[2]===id||a[3]===id||a[4]===id)&&(S.done[i+'-0-0']||S.done[i+'-0-2']))return true}return id==='dalbi'}
function vCast(v){var ids=Object.keys(ST.CH);v.innerHTML='<div class="pt"><h2>'+E(T('Characters'))+'</h2><p class="lead2">'+E(T('Everyone you meet on the road to the moon. Some rivals become friends.'))+'</p><div class="cast-grid">'+ids.map(function(id){var c=ch(id),m=met(id);return '<div class="cast-card'+(m?'':' lock')+'">'+im(id==='dalbi'?S.outfit:c.img,'','')+'<b>'+E(m?T(c.name):'???')+'</b><small data-noi18n>'+E(m?KX(c.ko):'')+'</small><br><span class="k-tag" style="color:'+(c.role==='enemy'?'var(--red)':c.role==='healer'?'var(--jade)':'var(--goldd)')+'">'+E(T(c.role==='enemy'?'Rival':c.role==='healer'?'Healer':c.role==='hero'?'Hero':'Helper'))+'</span>'+(m?'<small style="display:block;margin-top:4px">'+E(T(c.desc))+'</small>':'')+'</div>'}).join('')+'</div></div>'}
/* ---- My story (profile) ---- */
function vMe(v){var p=S.profile||{},lg=LEAGUES[S.league],d=new Date(),first=new Date(d.getFullYear(),d.getMonth(),1),off=(first.getDay()+6)%7,days=new Date(d.getFullYear(),d.getMonth()+1,0).getDate(),cal='';
  ['M','T','W','T','F','S','S'].forEach(function(x){cal+='<span class="h">'+x+'</span>'});for(var i=0;i<off;i++)cal+='<span></span>';for(i=1;i<=days;i++){var k=d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(i);cal+='<span class="'+(S.days[k]?'on ':'')+(k===dkey()?'today':'')+'">'+i+'</span>'}
  v.innerHTML='<div class="pt"><div style="display:flex;gap:18px;align-items:center;margin-top:24px;padding-bottom:18px;border-bottom:2px dashed var(--line)"><div style="width:104px;height:104px;border-radius:50%;background:#FFE6EE;border:3px solid var(--ink);display:grid;place-items:center;overflow:hidden">'+im(S.outfit,'','').replace('<img','<img style="width:116px;margin-top:22px"')+'</div><div><h2 style="margin:0" data-noi18n>'+E(p.name||T('Traveller'))+'</h2><p style="margin:2px 0;color:var(--muted)">'+E(T('Joined {s}').replace('{s}',S.joined))+(p.age?' · '+E(T('Age {n}').replace('{n}',p.age)):'')+'</p><p style="margin:0;color:var(--muted)">'+(p.email?'✅ '+E(T('Journey saved')):'<button class="k-btn plain" style="padding:0;min-height:0" data-act="save">'+E(T('Save progress with email'))+'</button>')+'</p></div><button class="k-btn sm" data-go="settings" style="margin-left:auto">✏️ '+E(T('Edit'))+'</button></div>'+
  '<h3 style="font:800 20px var(--head);margin:22px 0 10px">'+E(T('My journey so far'))+'</h3><div class="sgrid"><div class="k-card"><span style="font-size:26px">🌕</span><div><b>'+stonesN()+' / 30</b><small>'+E(T('Light Stones'))+'</small></div></div><div class="k-card"><span style="font-size:26px">🏮</span><div><b>'+S.streak+'</b><small>'+E(T('Lantern streak'))+'</small></div></div><div class="k-card"><span style="font-size:26px">✨</span><div><b>'+S.xp+'</b><small>'+E(T('Total light'))+'</small></div></div><div class="k-card"><span style="font-size:26px">'+lg[1]+'</span><div><b>'+E(T(lg[0]))+'</b><small>'+E(T('Current league'))+'</small></div></div><div class="k-card"><span style="font-size:26px">📚</span><div><b>'+learnedWords().length+'</b><small>'+E(T('Words learned'))+'</small></div></div><div class="k-card"><span style="font-size:26px">🕊️</span><div><b>'+S.bosses+'</b><small>'+E(T('Rivals befriended'))+'</small></div></div></div>'+
  '<h3 style="font:800 20px var(--head);margin:24px 0 10px">'+E(T('Lantern calendar'))+'</h3><div class="k-card"><div class="cal">'+cal+'</div></div><h3 style="font:800 20px var(--head);margin:24px 0 4px">'+E(T('Achievements'))+'</h3><div class="k-card">'+achHTML()+'</div></div>';
  $$('[data-go]',v).forEach(function(b){b.onclick=function(){go(b.dataset.go)}});$$('[data-act=save]',v).forEach(function(b){b.onclick=function(){maybeAskSave(true)}})}
/* ---- Settings ---- */
function sw(id,on,t,d){return '<div class="set-row"><div><b>'+E(T(t))+'</b>'+(d?'<small>'+E(T(d))+'</small>':'')+'</div><label class="switch"><input type="checkbox" data-set="'+id+'" '+(on?'checked':'')+' aria-label="'+E(T(t))+'"><i></i></label></div>'}
function vSettings(v){var c={};try{c=JSON.parse(localStorage.getItem('gaja-consent'))||{}}catch(e){}var p=S.profile||{};
  v.innerHTML='<div class="pt"><h2>'+E(T('Settings'))+'</h2><h3 style="font:800 18px var(--head);margin:18px 0 4px">'+E(T('Profile'))+'</h3><div class="k-card"><div class="fg"><label for="pn">'+E(T('Name'))+'</label><input id="pn" value="'+E(p.name||'')+'" maxlength="30"></div><div class="fg"><label for="pa">'+E(T('Age'))+'</label><input id="pa" type="number" min="5" max="120" inputmode="numeric" value="'+E(p.age||'')+'" style="max-width:140px"></div><div class="fg"><label for="pe">'+E(T('Email (optional)'))+'</label><input id="pe" type="email" value="'+E(p.email||'')+'" placeholder="you@example.com"></div><button class="k-btn rose sm" id="psave">'+E(T('Save changes'))+'</button></div>'+
  '<h3 style="font:800 18px var(--head);margin:22px 0 4px">'+E(T('Preferences'))+'</h3><div class="k-card">'+sw('sound',S.set.sound,'Sound effects')+sw('anim',S.set.anim,'Animations','Turn off for reduced motion')+sw('motiv',S.set.motiv,'Motivational messages')+sw('listen',S.set.listen,'Listening exercises')+sw('speak',S.set.speak,'Speaking exercises')+
  '<div class="set-row"><div><b>'+E(T('Daily goal'))+'</b></div><select data-set="goal" style="border:2px solid var(--ink);border-radius:6px;padding:8px;font:inherit">'+[[5,'Casual · 5 min'],[10,'Regular · 10 min'],[15,'Serious · 15 min'],[20,'Intense · 20 min']].map(function(g){return '<option value="'+g[0]+'"'+(S.set.goal==g[0]?' selected':'')+'>'+E(T(g[1]))+'</option>'}).join('')+'</select></div>'+
  '<div class="set-row"><div><b>'+E(T('Site language'))+'</b><small>'+E(T('Menus and instructions'))+'</small></div><select id="plang" style="border:2px solid var(--ink);border-radius:6px;padding:8px;font:inherit" data-noi18n>'+(window.LANGS||[]).map(function(l){return '<option value="'+l[0]+'"'+(L()===l[0]?' selected':'')+'>'+E(l[1])+'</option>'}).join('')+'</select></div></div>'+
  '<h3 style="font:800 18px var(--head);margin:22px 0 4px">'+E(T('Notifications'))+'</h3><div class="k-card">'+sw('remindOn',S.set.remindOn,'Practice reminder','A daily nudge from Dalbi')+'<div class="set-row"><div><b>'+E(T('Reminder time'))+'</b></div><input type="time" data-set="remind" value="'+E(S.set.remind)+'" style="border:2px solid var(--ink);border-radius:6px;padding:8px;font:inherit"></div></div>'+
  '<h3 style="font:800 18px var(--head);margin:22px 0 4px">'+E(T('Privacy & data'))+'</h3><div class="k-card">'+sw('mkt',!!c.marketing,'Marketing emails','News and offers from Tomolo. You can stop any time.')+
  '<div class="set-row"><div><b>'+E(T('Agreements'))+'</b><small>'+E(c.at?T('Terms and Privacy Policy accepted on {s}').replace('{s}',c.at.slice(0,10))+' · v'+(c.version||''):T('Not yet accepted'))+'</small></div><a class="k-btn sm" href="terms.html">'+E(T('Read'))+'</a></div>'+
  '<div class="set-row"><div><b>'+E(T('Download my data'))+'</b><small>'+E(T('Everything Tomolo stores about you on this device, as a file'))+'</small></div><button class="k-btn sm" id="dl">⬇ '+E(T('Download'))+'</button></div>'+
  '<div class="set-row"><div><b>'+E(T('Delete my data'))+'</b><small>'+E(T('Erase your profile and progress permanently'))+'</small></div><button class="k-btn red sm" id="del">'+E(T('Delete'))+'</button></div>'+
  '<p style="margin:14px 0 0;font-size:14px"><a href="privacy.html">'+E(T('Privacy Policy'))+'</a> · <a href="terms.html">'+E(T('Terms of Service'))+'</a> · <a href="cookies.html">'+E(T('Cookie Policy'))+'</a> · <a href="children.html">'+E(T('Children’s Privacy'))+'</a> · <a href="guidelines.html">'+E(T('Community Guidelines'))+'</a></p></div>'+
  '<div style="display:flex;gap:12px;margin:22px 0;flex-wrap:wrap"><a class="k-btn" href="ko.html">🏯 '+E(T('Tomolo website'))+'</a><button class="k-btn" id="out">'+E(T('Sign out'))+'</button></div></div>';
  $$('[data-set]',v).forEach(function(i){i.onchange=function(){var k=i.dataset.set,val=i.type==='checkbox'?i.checked:i.value;if(k==='goal')val=+val;
    if(k==='mkt'){try{c.marketing=val;localStorage.setItem('gaja-consent',JSON.stringify(c))}catch(e){}toast(val?'✅ Subscribed to emails':'You won’t get marketing emails.');return}
    S.set[k]=val;save();if(k==='anim')document.body.classList.toggle('noanim',!val);if(k==='remindOn'&&val&&window.Notification&&Notification.permission==='default')Notification.requestPermission();toast('✅ Saved')}});
  $('#plang').onchange=function(){if(window.setLang)setLang(this.value,true)};
  $('#psave').onclick=function(){var n=$('#pn').value.trim(),a=parseInt($('#pa').value,10);if(!n){toast('Please enter a name.');return}if($('#pa').value&&(isNaN(a)||a<5||a>120)){toast('Please enter a real age.');return}S.profile.name=n;S.profile.age=a||S.profile.age;var e=$('#pe').value.trim();if(e&&!/.+@.+\..+/.test(e)){toast('Please enter a valid email.');return}S.profile.email=e;save();toast('✅ Saved');render()};
  $('#dl').onclick=function(){var data={exported:new Date().toISOString(),controller:'Wayfold',game:S,consent:c};var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download='gaja-my-data.json';document.body.appendChild(a);a.click();a.remove()};
  $('#del').onclick=function(){modal('<div style="font-size:60px">🗑️</div><h3>'+E(T('Delete all your data?'))+'</h3><p>'+E(T('This erases your profile, lanterns, light and progress on this device. This can’t be undone.'))+'</p><button class="k-btn red" data-y>'+E(T('Yes, delete everything'))+'</button><button class="k-btn plain" data-n>'+E(T('Cancel'))+'</button>',function(bg,cl){$('[data-n]',bg).onclick=cl;$('[data-y]',bg).onclick=function(){try{localStorage.removeItem(KEY);localStorage.removeItem('gaja-consent')}catch(e){}cl();S=fresh();OBSTEP=0;toast('Your data has been deleted.');render()}})};
  $('#out').onclick=function(){location.href='index.html'}}

/* ---------------- onboarding: a conversation with Dalbi (no email asked here) ---------------- */
var REASONS=[['study','🎓','Study at a Korean university'],['work','💼','Work in Korea (EPS-TOPIK)'],['culture','🎬','K-dramas, K-pop & culture'],['travel','✈️','Travel to Korea'],['people','💬','Talk with friends or family'],['school','🏫','My school class'],['other','✨','Something else']];
var LEVELS=[['🌱','I’m new to Korean',''],['🔤','I know some letters or words','▮▯▯▯'],['💬','I can have simple conversations','▮▮▯▯'],['📰','I can talk about various topics','▮▮▮▯'],['🎯','I can discuss most topics in detail','▮▮▮▮']];
var GOALS=[[5,'Casual','5 min / day'],[10,'Regular','10 min / day'],[15,'Serious','15 min / day'],[20,'Intense','20 min / day']];
function obShell(talk,body,foot,pct,pose,bg){root.innerHTML='<div class="ob2" style="background-image:'+bgUrl(bg||'bg-village')+'"><div class="ob2-top">'+(OBSTEP>0?'<button class="ls-x" id="obback" aria-label="'+E(T('Back'))+'">←</button>':'<a class="ls-x" href="index.html" aria-label="'+E(T('Back'))+'" style="display:grid;place-items:center;text-decoration:none">←</a>')+'<div class="rope"><i style="width:'+pct+'%"></i>'+im('d-cheer','','').replace('<img','<img style="left:'+Math.max(3,pct)+'%"')+'<span class="moon">🌕</span></div><select data-noi18n aria-label="Language" id="oblang" style="border:2px solid var(--ink);border-radius:6px;padding:6px 8px;font:600 14px var(--body)">'+(window.LANGS||[]).map(function(l){return '<option value="'+l[0]+'"'+(L()===l[0]?' selected':'')+'>'+E(l[1])+'</option>'}).join('')+'</select></div><div class="ob2-body"><div class="guide">'+im(pose||'d-wave','dalbi-anim idle','Dalbi')+'<div class="bub"><span class="who">Dalbi · 달비</span><span id="obtxt"></span></div></div><div id="obbody">'+(body||'')+'</div></div><div class="ob2-foot"><div class="in">'+(foot||'')+'</div></div></div>';
  typeIn($('#obtxt'),talk);animate($('.guide img'),'wave');
  var b=$('#obback');if(b)b.onclick=function(){OBSTEP=Math.max(0,OBSTEP===7&&!S.ob.placed?6:OBSTEP-1);renderOB()};
  $('#oblang').onchange=function(){if(window.setLang)setLang(this.value,true);setTimeout(renderOB,250)}}
function cont(lbl,dis){return '<button class="k-btn rose" id="obnext" '+(dis?'disabled':'')+' style="min-width:200px">'+E(T(lbl||'Continue'))+'</button>'}
function optList(list,key,fmt){return '<div class="olist" role="radiogroup">'+list.map(function(o,i){return '<button class="op'+(S.ob[key]===i?' sel':'')+'" role="radio" aria-checked="'+(S.ob[key]===i)+'" data-o="'+i+'">'+fmt(o)+'</button>'}).join('')+'</div>'}
function bindOpts(key){$$('#obbody [data-o]').forEach(function(b){b.onclick=function(){sfx.tap();S.ob[key]=+b.dataset.o;save();$$('#obbody [data-o]').forEach(function(c){c.classList.toggle('sel',c===b);c.setAttribute('aria-checked',c===b)});$('#obnext').disabled=false;animate($('.guide img'),'jump')}})}
function renderOB(){var s=OBSTEP,pct=Math.round(100*s/8),nx=function(){OBSTEP++;renderOB()};
  if(s===0){obShell('안녕! I’m Dalbi, a rabbit from the moon. Last Chuseok I fell all the way down to Korea…','<div class="k-card paper" style="text-align:center"><p style="margin:0;font-size:17px">'+E(T('Help Dalbi find 30 Light Stones and climb back to the moon — by learning Korean, one word at a time.'))+'</p></div>','<a class="k-btn plain" href="play.html#login" id="obhave">'+E(T('I already have an account'))+'</a>'+cont('I’ll help you!'),pct,'d-sad');$('#obnext').onclick=function(){speak('고마워요');nx()};$('#obhave').onclick=function(e){e.preventDefault();VIEW='login';render()};return}
  if(s===1){obShell('Really? Thank you! First, what should I call you — and how old are you?','<div class="k-card"><div class="fg"><label for="obn">'+E(T('Name or nickname'))+'</label><input id="obn" autocomplete="nickname" maxlength="30" value="'+E(S.ob.name||'')+'"></div><div class="fg"><label for="obage">'+E(T('Your age'))+'</label><div class="age"><input id="obage" type="number" inputmode="numeric" min="5" max="120" placeholder="—" value="'+E(S.ob.age||'')+'"><span style="color:var(--muted)">'+E(T('years old'))+'</span></div></div><div id="kidnote" style="display:none;margin:6px 0 10px;font-size:14px;padding:12px;background:var(--gold-soft);border-left:4px solid var(--gold)">'+E(T('Learners under 16 need a parent or guardian’s permission, or must join through their school with a class code. We collect as little data as possible.'))+' <a href="children.html">'+E(T('Children’s Privacy Notice'))+'</a></div>'+
     '<label class="cons"><input type="checkbox" id="obt" '+(S.ob.terms?'checked':'')+'> <span>'+T('I agree to the <a href="terms.html" target="_blank">Terms of Service</a> and have read the <a href="privacy.html" target="_blank">Privacy Policy</a>.')+'</span></label><label class="cons" id="parentRow" style="display:none"><input type="checkbox" id="obpar"> <span>'+E(T('My parent or guardian has agreed that I can use Tomolo (or I joined through my school).'))+'</span></label><p class="heard" style="font-size:13px;margin:4px 0 0">'+E(T('No email needed to start. Your journey is saved on this device — you can add an email any time.'))+'</p></div>',cont('Nice to meet you!'),pct,'d-wave');
    var ag=$('#obage'),kid=function(){var a=parseInt(ag.value,10);var y=!isNaN(a)&&a<16;$('#kidnote').style.display=y?'block':'none';$('#parentRow').style.display=y?'flex':'none'};ag.oninput=kid;kid();
    $('#obnext').onclick=function(){var n=$('#obn').value.trim(),a=parseInt(ag.value,10);if(!n){toast('Please enter a name or nickname.');$('#obn').focus();return}if(isNaN(a)||a<5||a>120){toast('Please enter your age.');ag.focus();return}if(!$('#obt').checked){toast('Please accept the Terms and Privacy Policy to continue.');return}if(a<16&&!$('#obpar').checked){toast('Please confirm your parent or guardian’s permission.');return}
      S.ob.name=n;S.ob.age=a;S.ob.terms=true;try{localStorage.setItem('gaja-consent',JSON.stringify({terms:true,privacy:true,age:a,parental:a<16?true:undefined,marketing:false,version:'2026-11',at:new Date().toISOString(),source:'play'}))}catch(e){}save();speak('반가워요');nx()};return}
  if(s===2){obShell(T('Nice to meet you, {s}! Why do you want to learn Korean?').replace('{s}',S.ob.name),optList(REASONS,'reason',function(o){return '<span class="em">'+o[1]+'</span>'+E(T(o[2]))}),cont('Continue',S.ob.reason==null),pct,'d-think');bindOpts('reason');$('#obnext').onclick=nx;return}
  if(s===3){obShell('How much Korean do you know already?',optList(LEVELS,'level',function(o){return '<span class="em">'+o[0]+'</span>'+E(T(o[1]))+(o[2]?'<span data-noi18n style="margin-left:auto;color:var(--sky);letter-spacing:2px">'+o[2]+'</span>':'')}),cont('Continue',S.ob.level==null),pct,'d-scholar');bindOpts('level');$('#obnext').onclick=nx;return}
  if(s===4){obShell('How long can we travel together each day?',optList(GOALS,'goal',function(o){return '<span style="flex:1"><b>'+E(T(o[1]))+'</b></span><small>'+E(T(o[2]))+'</small>'}),cont('I promise!',S.ob.goal==null),pct,'d-travel');bindOpts('goal');$('#obnext').onclick=function(){S.set.goal=GOALS[S.ob.goal][0];save();nx()};return}
  if(s===5){obShell('Here’s how our journey works:','<div class="k-card">'+[['🏮','Lessons light lanterns on the road'],['📜','Stories show what happens to Dalbi and friends'],['⚔️','Boss battles: beat rivals with your Korean'],['🍡','Rice cakes are your lives — mistakes cost one'],['🌕','Each village hides a Light Stone. Find all 30!']].map(function(a){return '<div class="quest"><div class="qi">'+a[0]+'</div><b>'+E(T(a[1]))+'</b></div>'}).join('')+'</div>',cont(),pct,'d-brave');$('#obnext').onclick=nx;return}
  if(s===6){obShell('Where should we start our journey?','<div class="olist"><button class="op" data-p="0" style="padding:20px"><span class="em">🌱</span><span><b>'+E(T('Start from the very beginning'))+'</b><small>'+E(T('Section 1: learn the Korean alphabet with Dalbi'))+'</small></span></button><button class="op" data-p="1" style="padding:20px"><span class="em">🧭</span><span><b>'+E(T('Find my level'))+'</b><small>'+E(T('A short test that jumps you ahead to the right village'))+'</small></span></button></div>','',pct,'d-think');
    $$('[data-p]').forEach(function(b){b.onclick=function(){sfx.tap();if(b.dataset.p==='1')placement();else{S.ob.placed=false;finishOB()}}});if(S.ob.level>=1)$('[data-p="1"]').classList.add('sel');return}
  if(s===7){obShell(T('Your journey starts now, {s}. 가자 — let’s go!').replace('{s}',S.ob.name),'<div class="k-card paper"><div class="quest"><div class="qi">🎯</div><b>'+E(T('Daily goal'))+': '+E(T(GOALS[S.ob.goal||1][2]))+'</b></div><div class="quest"><div class="qi">🗺️</div><b>'+E(T('Starting at Section {n}').replace('{n}',(current()?current().si:0)+1))+'</b></div></div>',cont('Start the journey'),100,'d-cheer');animate($('.guide img'),'celebrate');confetti();sfx.done();
    $('#obnext').onclick=function(){VIEW='journey';try{history.replaceState(null,'','#journey')}catch(e){}render();var n=current();if(n)setTimeout(function(){n.type==='lesson'?openNode(n):openNode(n)},400)};return}}
function finishOB(){S.profile={name:S.ob.name||'Traveller',age:S.ob.age,email:'',reason:REASONS[S.ob.reason||0][0],level:S.ob.level||0,created:new Date().toISOString()};save();OBSTEP=7;renderOB()}
function placement(){var lvl=[0,3,6,12,18][S.ob.level||0],asked=0,okAt={},MAX=8;
  function q(si){var c=CO[si],W=words(si);if(c.L){return exLetterSound(pick(W),W)}var r=Math.random();if(r<.4&&c.s.length)return exToMeaning(pick(c.s),si);if(r<.6&&c.d.length)return exDialogue(pick(c.d));return exMeaning(pick(W),W.concat(prevWords(si)))}
  var first=q(lvl);first.si=lvl;
  startSession({items:[first],total:MAX,noLives:true,noRequeue:true,placement:true,
    onAnswer:function(x,ok){asked++;if(ok)okAt[x.si]=1;var step=ok?3:-3;var nl=Math.max(0,Math.min(NS-3,x.si+step));if(asked<MAX){var n=q(nl);n.si=nl;R.q.push(n)}},
    onFinish:function(){var placed=0;Object.keys(okAt).forEach(function(k){placed=Math.max(placed,+k)});placed=Math.min(placed,NS-1);
      for(var i=0;i<placed;i++)nodes(i).forEach(function(n){S.done[n.key]=true});S.ob.placed=true;save();
      setRope(100);$('#foot').className='ls-foot ok';
      $('#lsin').innerHTML='<div class="center2">'+im('d-scholar','dalbi-anim celebrate','').replace('<img','<img style="width:180px"')+'<h1>'+E(T('Placement complete!'))+'</h1><p class="sub">'+E(placed?T('You’re starting at Section {n}: {s}').replace('{n}',placed+1).replace('{s}',T(ST.S[placed][0])):T('We recommend starting from the beginning with Hangul.'))+'</p></div>';
      sfx.done();confetti();$('.in',$('#foot')).innerHTML='<span></span><button class="k-btn jade" id="chk">'+E(T('Continue'))+'</button>';$('#chk').onclick=function(){closeLesson();finishOB()}}});
  var h=$('.ls-top');if(h)h.insertAdjacentHTML('afterend','<p style="text-align:center;margin:0;font:800 13px var(--head);letter-spacing:.08em;color:var(--red);text-transform:uppercase">🧭 '+E(T('Placement test'))+'</p>')}
function renderLogin(){root.innerHTML='<div class="ob2" style="background-image:'+bgUrl('bg-village')+'"><div class="ob2-top"><a class="ls-x" href="index.html" aria-label="'+E(T('Back'))+'" style="display:grid;place-items:center;text-decoration:none">✕</a></div><div class="ob2-body" style="max-width:440px;text-align:center"><div class="k-card">'+im('d-wave','dalbi-anim idle','').replace('<img','<img style="width:140px;margin:0 auto"')+'<h2 style="font:800 28px var(--head)">'+E(T('Welcome back!'))+'</h2><div class="fg"><label for="le">'+E(T('Email'))+'</label><input id="le" type="email" autocomplete="email"></div><div class="fg"><label for="lp">'+E(T('Password'))+'</label><input id="lp" type="password" autocomplete="current-password"></div><button class="k-btn rose wide" id="lgo">'+E(T('Log in'))+'</button><div style="margin:12px 0;color:var(--muted)">'+E(T('or'))+'</div><button class="k-btn wide" id="lg">G '+E(T('Continue with Google'))+'</button><p class="heard" style="font-size:14px">'+E(T('In this demo your progress is kept on this device.'))+' <a href="#" id="lnew">'+E(T('New here? Start the journey'))+'</a></p><p style="font-size:13px;color:var(--muted)">'+T('By logging in you agree to our <a href="terms.html">Terms</a> and <a href="privacy.html">Privacy Policy</a>.')+'</p></div></div></div>';
  var done=function(name,email){if(!S.profile){S.profile={name:name,email:email,created:new Date().toISOString()};S.ob.goal=1;try{if(!localStorage.getItem('gaja-consent'))localStorage.setItem('gaja-consent',JSON.stringify({terms:true,privacy:true,version:'2026-11',at:new Date().toISOString(),source:'login'}))}catch(e){}}else S.profile.email=S.profile.email||email;save();go('journey')};
  $('#lgo').onclick=function(){var e=$('#le').value.trim();if(!/.+@.+\..+/.test(e)||!$('#lp').value){toast('Please enter your email and password.');return}done(e.split('@')[0],e)};
  $('#lg').onclick=function(){toast('✅ Signed in with Google (demo)');done('Learner','google-demo@gmail.com')};
  $('#lnew').onclick=function(e){e.preventDefault();OBSTEP=0;VIEW='journey';try{history.replaceState(null,'','#')}catch(x){}if(S.profile)render();else renderOB()}}

/* ---------------- boot ---------------- */
var hh=(location.hash||'').slice(1);if(hh==='login')VIEW='login';else if(NAV.some(function(n){return n[0]===hh}))VIEW=hh;
if(!S.set.anim)document.body.classList.add('noanim');
render();
document.addEventListener('gaja:lang',function(){if(!$('.ls')&&!$('.mdl-bg')&&!$('.scene')){if(S.profile)render()}});
window.addEventListener('hashchange',function(){var x=location.hash.slice(1);if(x==='login'){VIEW='login';render()}else if(NAV.some(function(n){return n[0]===x})&&x!==VIEW&&S.profile){VIEW=x;render()}});
if(S.set.remindOn&&window.Notification&&Notification.permission==='granted'){var p=S.set.remind.split(':'),t=new Date();t.setHours(+p[0],+p[1],0,0);var ms=t-Date.now();if(ms>0&&ms<864e5)setTimeout(function(){if(S.last!==dkey())new Notification('Tomolo 🏮',{body:T('Dalbi misses you! Light today’s lantern with a 5-minute lesson.'),icon:'img/icon.svg'})},ms)}
window.GajaPlay={ex:function(){return R&&R.ex},state:function(){return S},reset:function(){S=fresh();save();OBSTEP=0;render()},open:function(k){var n=nodeByKey(k);n&&openNode(n)}};
})();
