/* Tomolo motion layer v1 (Dec 2026).
   Gives every screen of the story games life without touching game logic:
   - things that appear pop in, one after another (stagger)
   - characters, the current map stop and hub art breathe while idle
   - numbers on the result screen count up
   - moving between hub, map and episodes uses a soft moon-wipe
   - every button squashes when pressed
   Animations already running on an element are never replaced. Off with prefers-reduced-motion. */
(function(){
'use strict';
if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('mv-off');return}
var root=document.getElementById('saga');if(!root)return;
var ENTER='.sg-gcard,.sg-dq,.sg-node,.sg-opt,.sg-ctl button,.sg-q,.sg-cnt,.sg-res .sg-rrow>div,.sg-res h2,.sg-res .sg-tag,.sg-res .k-btn,.sg-fact,.sg-chs button,.sg-mhead>*,.sg-stabs button,.sg-paper,.k-card,.mcard,.ky-card,.sg-opts>*,.sg-grid>*,.mask,.lan,.sg-hub h1,.sg-hub .sg-lead';
var IDLE='.mcard,.ky-card,.sg-node.cur>button,.sg-gcard .sg-gimg,.sg-mis .spr,.sg-res .sg-rimg,.sg-coin,.sg-new';
/* press squash: add a scale transition without dropping any transition the game already uses */
function press(b){if(b.__mvp)return;b.__mvp=1;var cs=getComputedStyle(b),t=cs.transition||'';var none=/^all 0s/.test(t)||cs.transitionDuration.split(',').every(function(d){return parseFloat(d)===0});
  b.style.transition=(none?'':t+', ')+'scale .14s cubic-bezier(.3,1.6,.5,1), filter .2s'}
/* living stages: the backdrop drifts slowly and a layer of dust motes floats across it */
function stage(st){if(st.__mvs)return;st.__mvs=1;if(getComputedStyle(st).animationName==='none')st.classList.add('mv-drift');var d=document.createElement('i');d.className='mv-dust';d.setAttribute('aria-hidden','true');st.appendChild(d)}
function enter(scope){var list=[];if(scope.matches&&scope.matches(ENTER))list.push(scope);
  scope.querySelectorAll&&list.push.apply(list,scope.querySelectorAll(ENTER));
  var groups=new Map();
  list.forEach(function(el){if(el.__mv)return;el.__mv=1;if(getComputedStyle(el).animationName!=='none')return;
    var p=el.parentElement,i=groups.get(p)||0;groups.set(p,i+1);el.style.setProperty('--mvi',Math.min(i,14));el.classList.add('mv-in');
    el.addEventListener('animationend',function f(e){if(e.target!==el||e.animationName!=='mvIn')return;el.classList.remove('mv-in');el.removeEventListener('animationend',f);idle(el)})});
  scope.querySelectorAll&&scope.querySelectorAll(IDLE).forEach(function(el){if(!el.closest('.mv-in'))idle(el)});
  scope.querySelectorAll&&scope.querySelectorAll('button').forEach(press);if(scope.tagName==='BUTTON')press(scope);
  scope.querySelectorAll&&scope.querySelectorAll('.sg-stage,.sg-map,.sg-hub').forEach(stage);if(scope.matches&&scope.matches('.sg-map,.sg-hub'))stage(scope);
  count(scope)}
function idle(el){if(!el.matches||!el.matches(IDLE)||el.__mvIdle)return;if(getComputedStyle(el).animationName!=='none')return;el.__mvIdle=1;el.style.setProperty('--mvd',(-Math.random()*3).toFixed(2)+'s');el.classList.add('mv-idle')}
function count(scope){(scope.querySelectorAll?scope.querySelectorAll('.sg-res .sg-rrow b'):[]).forEach(function(b){if(b.__mvc)return;b.__mvc=1;var m=(b.textContent||'').match(/^(\D*)(\d+)(.*)$/);if(!m)return;var end=+m[2];if(end<2)return;var t0=performance.now(),dur=Math.min(1400,400+end*12);
  (function step(t){var k=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-k,3);b.textContent=m[1]+Math.round(end*e)+m[3];if(k<1)requestAnimationFrame(step)})(t0)})}
new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(n){if(n.nodeType===1)enter(n)})})}).observe(root,{childList:true,subtree:true});
enter(root);

/* answer juice: a burst of stars from a right answer, a quick red ring on a wrong one */
var lastBurst=0;
function burst(el,good){var now=performance.now();if(good&&now-lastBurst<120)return;lastBurst=now;var r=el.getBoundingClientRect();if(!r.width)return;var cx=r.left+r.width/2,cy=r.top+r.height/2;
  if(!good){var ring=document.createElement('i');ring.className='mv-ring';ring.style.left=cx+'px';ring.style.top=cy+'px';document.body.appendChild(ring);setTimeout(function(){ring.remove()},600);return}
  for(var i=0;i<12;i++){var d=document.createElement('i');d.className='mv-star';d.textContent=i%3?'':'✦';d.style.left=cx+'px';d.style.top=cy+'px';document.body.appendChild(d);
    var a=Math.random()*Math.PI*2,dist=40+Math.random()*60;
    d.animate([{transform:'translate(-50%,-50%) scale(.4)',opacity:1},{transform:'translate(calc(-50% + '+(Math.cos(a)*dist)+'px),calc(-50% + '+(Math.sin(a)*dist)+'px)) scale(1) rotate('+(Math.random()*180)+'deg)',opacity:0}],{duration:650+Math.random()*250,easing:'cubic-bezier(.2,.8,.3,1)'}).onfinish=(function(n){return function(){n.remove()}})(d)}}
var GOOD=/(^|\s)(right|ok|fly|stamped|snap|bonk|got|lit|hit|happy)(\s|$)/;
new MutationObserver(function(ms){ms.forEach(function(m){var el=m.target;if(!el.classList)return;
  var good=GOOD.test(el.className)&&!GOOD.test(m.oldValue||''),bad=/\b(wrong|crack|bad)\b/.test(el.className)&&!/\b(wrong|crack|bad)\b/.test(m.oldValue||'');
  if(good){var p=el.parentElement,anyWrong=p&&p.querySelector('.wrong,.crack');if(!anyWrong)burst(el,true)}else if(bad)burst(el,false)})}).observe(root,{subtree:true,attributes:true,attributeFilter:['class'],attributeOldValue:true});
/* moon-wipe between screens */
var wipe=document.createElement('div');wipe.className='mv-wipe';wipe.setAttribute('aria-hidden','true');document.body.appendChild(wipe);
addEventListener('hashchange',function(){wipe.classList.remove('go');void wipe.offsetWidth;wipe.classList.add('go')});
/* split the hub title into words that rise in turn */
function split(){var h=root.querySelector('.sg-hub h1');if(!h||h.__mvs)return;h.__mvs=1;h.innerHTML=h.textContent.split(' ').map(function(w,i){return '<span class="mv-w" style="--mvi:'+i+'">'+w.replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})+'</span>'}).join(' ')}
new MutationObserver(split).observe(root,{childList:true});split();
})();
