/* Tomolo — public site interactions */
(function(){
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const toast=document.createElement('div');toast.className='toast';toast.setAttribute('role','status');document.body.appendChild(toast);
  let tt;window.gajaToast=(m)=>{toast.innerHTML=m;toast.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>toast.classList.remove('show'),2800)};
  window.say=(t)=>{try{const u=new SpeechSynthesisUtterance(t);u.lang='ko-KR';u.rate=.85;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}};
  document.addEventListener('click',e=>{const b=e.target.closest('[data-say]');if(b){e.preventDefault();say(b.dataset.say)}});
  // mobile menu: opens onto its first link, Esc or tabbing away closes it and returns focus to the button
  const mb=$('.menu-btn'),nav=$('nav.main');
  if(mb&&nav){nav.id=nav.id||'mainnav';mb.setAttribute('aria-controls',nav.id);
    const setOpen=(on,back)=>{nav.classList.toggle('open',on);mb.setAttribute('aria-expanded',on);mb.setAttribute('aria-label',on?'Close menu':'Open menu');if(on){const f=nav.querySelector('a');if(f)f.focus()}else if(back)mb.focus()};
    mb.addEventListener('click',()=>setOpen(!nav.classList.contains('open')));
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open'))setOpen(false,true)});
    nav.addEventListener('focusout',e=>{if(nav.classList.contains('open')&&e.relatedTarget&&!nav.contains(e.relatedTarget)&&e.relatedTarget!==mb)setOpen(false)})}
  // skip link lands focus on the main content
  const mainEl=$('main#main');if(mainEl&&!mainEl.hasAttribute('tabindex'))mainEl.setAttribute('tabindex','-1');

  // segmented tabs: [data-tabs] > button[data-tab]; panels [data-panel] inside closest [data-tabscope]
  // full ARIA tabs pattern: roles, links between tab and panel, roving focus and arrow keys
  $$('[data-tabs]').forEach((box,bi)=>{const btns=$$('[data-tab]',box);const scope=box.closest('[data-tabscope]')||document;
    box.setAttribute('role','tablist');
    const pick=(b,focus)=>{btns.forEach(x=>{const on=x===b;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1});
      $$('[data-panel]',scope).forEach(p=>p.hidden=p.dataset.panel!==b.dataset.tab);if(focus)b.focus();b.dispatchEvent(new CustomEvent('gaja:tab',{bubbles:true}))};
    btns.forEach((b,i)=>{const id='tab-'+bi+'-'+b.dataset.tab;b.id=b.id||id;b.setAttribute('role','tab');
      const pn=$$('[data-panel]',scope).find(p=>p.dataset.panel===b.dataset.tab);
      if(pn){pn.id=pn.id||'panel-'+bi+'-'+b.dataset.tab;pn.setAttribute('role','tabpanel');pn.setAttribute('aria-labelledby',b.id);b.setAttribute('aria-controls',pn.id);pn.tabIndex=0}
      b.tabIndex=b.getAttribute('aria-selected')==='true'?0:-1;
      b.addEventListener('click',()=>pick(b));
      b.addEventListener('keydown',e=>{let j=null;if(e.key==='ArrowRight')j=(i+1)%btns.length;else if(e.key==='ArrowLeft')j=(i-1+btns.length)%btns.length;else if(e.key==='Home')j=0;else if(e.key==='End')j=btns.length-1;
        if(j!=null){e.preventDefault();pick(btns[j],true)}})});
    if(!btns.some(b=>b.getAttribute('aria-selected')==='true')&&btns[0])btns[0].tabIndex=0});

  // inline, accessible form errors instead of browser bubbles (any form with required fields)
  $$('main form').forEach(f=>{if(!f.querySelector('[required],[type=email]')||f.closest('#app'))return;f.noValidate=true;
    const msg=x=>x.validity.valueMissing?(x.type==='checkbox'?'Please tick this box to continue.':'Please fill in this field.'):x.validity.typeMismatch&&x.type==='email'?'Please enter an email address like name@example.com.':x.validationMessage;
    const clear=x=>{x.removeAttribute('aria-invalid');const e=document.getElementById(x.id+'-err');if(e)e.remove()};
    f.addEventListener('submit',e=>{const bad=[...f.elements].filter(x=>x.willValidate&&!x.checkValidity());$$('.ferr',f).forEach(x=>x.remove());
      if(!bad.length)return;e.preventDefault();e.stopImmediatePropagation();
      bad.forEach((x,i)=>{if(!x.id)x.id='fld-'+i+'-'+Math.random().toString(36).slice(2,6);x.setAttribute('aria-invalid','true');const p=document.createElement('p');p.className='ferr';p.id=x.id+'-err';p.textContent=msg(x);
        x.setAttribute('aria-describedby',p.id);(x.type==='checkbox'?(x.closest('label')||x):x).insertAdjacentElement('afterend',p);x.addEventListener('input',()=>clear(x),{once:true});x.addEventListener('change',()=>clear(x),{once:true})});
      bad[0].focus()},true)});

  // wide tables can be scrolled with the keyboard too
  $$('.tablewrap').forEach(w=>{if(w.scrollWidth>w.clientWidth+2||true){w.tabIndex=0;w.setAttribute('role','region');const h=w.previousElementSibling&&/^H[1-4]$/.test(w.previousElementSibling.tagName)?w.previousElementSibling.textContent.trim():'Table';w.setAttribute('aria-label',h)}});

  // list filters: [data-filter=group] buttons with data-val; items [data-f-group]
  $$('[data-filterbox]').forEach(box=>{
    const items=$$(box.dataset.filterbox), q=$('[data-q]',box), cnt=$('[data-count]',box);
    const apply=()=>{const sel={};$$('[data-filter]',box).forEach(g=>{const on=$('[aria-pressed=true]',g);sel[g.dataset.filter]=on?on.dataset.val:'all'});
      const term=(q&&q.value||'').toLowerCase();let n=0;
      items.forEach(it=>{let ok=Object.entries(sel).every(([k,v])=>v==='all'||(it.dataset['f'+k[0].toUpperCase()+k.slice(1)]||'').split(' ').includes(v));
        if(term&&!it.textContent.toLowerCase().includes(term))ok=false;it.hidden=!ok;if(ok)n++});
      if(cnt)cnt.textContent=n+' result'+(n===1?'':'s');};
    $$('[data-filter] button',box).forEach(b=>b.addEventListener('click',()=>{$$('button',b.parentNode).forEach(x=>x.setAttribute('aria-pressed',x===b));apply()}));
    if(q)q.addEventListener('input',apply);apply();
  });

  $$('[data-expand]').forEach(b=>b.addEventListener('click',()=>{const all=$$('details.acc');const open=!all.every(d=>d.open);all.forEach(d=>d.open=open);b.textContent=open?'Collapse all sections':'Expand all sections'}));

  // protected video: no download, no right-click
  $$('.protect').forEach(p=>{p.addEventListener('contextmenu',e=>e.preventDefault());const b=$('.playbtn',p);
    if(b)b.addEventListener('click',()=>{const a=$('audio',p);if(a){a.play();b.textContent='❚❚';a.onended=()=>b.textContent='▶';}else gajaToast('🎬 Lesson video will stream here once uploaded — streaming only, no downloads.')})});
  $$('video').forEach(v=>{v.setAttribute('controlsList','nodownload noplaybackrate');v.disablePictureInPicture=true;v.addEventListener('contextmenu',e=>e.preventDefault())});

  // lesson quiz
  const qz=$('#quiz');
  if(qz){const data=JSON.parse($('#quizData').textContent);let i=0,score=0;
    const render=()=>{
      if(i>=data.length){qz.innerHTML='<div class="info"><div class="kpi">'+score+' <small>/ '+data.length+'</small></div><p style="font-weight:600;margin-top:10px">'+(score===data.length?'완벽해요! Perfect. Your result is saved on this device.':'Good try. Review the grammar section, then try again (you need 3 of 4 to pass).')+'</p><button class="btn btn-primary" id="qAgain">Try the quiz again <span class="arr">→</span></button></div>';$('#qAgain').onclick=()=>{i=0;score=0;render()};if(score===data.length)gajaToast('🌙 Lesson quiz passed!');return;}
      const d=data[i];
      qz.innerHTML='<div class="note" style="font-weight:700">Question '+(i+1)+' of '+data.length+'</div><div class="bar" style="margin:8px 0 18px"><i style="width:'+(i/data.length*100)+'%"></i></div><h3 class="ko" style="font-size:26px;margin-bottom:16px">'+d.q+'</h3><div class="obgrid" style="grid-template-columns:repeat(2,1fr)">'+d.options.map((o,k)=>'<button class="obopt ko" data-k="'+k+'" style="justify-content:center;font-size:20px">'+o+'</button>').join('')+'</div><p id="qWhy" style="min-height:26px;font-weight:600;margin:16px 0 0"></p>';
      $$('[data-k]',qz).forEach(b=>b.onclick=()=>{const k=+b.dataset.k,ok=k===d.answer;if(ok)score++;
        $$('[data-k]',qz).forEach(x=>{x.disabled=true;if(+x.dataset.k===d.answer){x.style.borderColor='var(--jade)';x.style.background='var(--jade-soft)'}});
        if(!ok){b.style.borderColor='var(--red)';b.style.background='var(--red-soft)'}
        $('#qWhy').innerHTML=(ok?'✅ 맞아요! ':'❌ Not quite. ')+d.why;setTimeout(()=>{i++;render()},1500);});};
    render();}

  // pricing toggle
  const pt=$('#billing');
  if(pt)$$('button',pt).forEach(b=>b.addEventListener('click',()=>{$$('button',pt).forEach(x=>x.setAttribute('aria-pressed',x===b));const y=b.dataset.bill==='year';$$('[data-m]').forEach(e=>e.textContent=y?e.dataset.y:e.dataset.m);$$('[data-per]').forEach(e=>e.textContent=y?'/year':'/month')}));

  // TOPIK level calculator
  const tc=$('#lvl');
  if(tc){const upd=()=>{const t=$('[name=tt]:checked',tc).value,s=+$('#lvlScore').value;let lv='Not yet a level';
      if(t==='1'){$('#lvlScore').max=200;if(s>=140)lv='TOPIK Level 2';else if(s>=80)lv='TOPIK Level 1';}
      else{$('#lvlScore').max=300;if(s>=230)lv='TOPIK Level 6';else if(s>=190)lv='TOPIK Level 5';else if(s>=150)lv='TOPIK Level 4';else if(s>=120)lv='TOPIK Level 3';}
      $('#lvlOut').textContent=lv;$('#lvlVal').textContent=Math.min(s,+$('#lvlScore').max);};
    $$('input',tc).forEach(i=>i.addEventListener('input',upd));upd();}

  // hangul lab
  const CHO=['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'],JUNG=['ㅏ','ㅐ','ㅑ','ㅒ','ㅓ','ㅔ','ㅕ','ㅖ','ㅗ','ㅘ','ㅙ','ㅚ','ㅛ','ㅜ','ㅝ','ㅞ','ㅟ','ㅠ','ㅡ','ㅢ','ㅣ'];
  const RC=['g','kk','n','d','tt','r','m','b','pp','s','ss','','j','jj','ch','k','t','p','h'],RJ=['a','ae','ya','yae','eo','e','yeo','ye','o','wa','wae','oe','yo','u','wo','we','wi','yu','eu','ui','i'];
  const lab=$('#lab');
  if(lab){let c=null;const big=$('#labBig'),f=$('#labFormula'),r=$('#labRoman');
    $$('.key',lab).forEach(k=>k.addEventListener('click',()=>{const ch=k.textContent.trim();
      if(CHO.includes(ch)){c=ch;big.textContent=ch;f.textContent=ch+' + ?';r.textContent='Now pick a vowel';}
      else{const cho=c?CHO.indexOf(c):11,jung=JUNG.indexOf(ch),syl=String.fromCharCode(0xAC00+(cho*21+jung)*28);
        big.textContent=syl;f.textContent=(c||'ㅇ')+' + '+ch+' = '+syl;r.textContent='"'+(RC[cho]+RJ[jung])+'"';say(syl);c=null;
        const n=+(lab.dataset.count||0)+1;lab.dataset.count=n;if(n===5)gajaToast('🌙 Great — you built 5 syllables!');}}));}

  // word rush
  const wr=$('#rush');
  if(wr){const W=[["사과","apple"],["학교","school"],["친구","friend"],["물","water"],["집","house"],["책","book"],["의자","chair"],["바다","sea"],["하늘","sky"],["가방","bag"],["시계","clock"],["커피","coffee"],["병원","hospital"],["시장","market"],["고양이","cat"],["선생님","teacher"]];
    let score=0,time=30,timer=null,cur;
    const pick=()=>{cur=W[Math.floor(Math.random()*W.length)];const o=[cur[1]];while(o.length<4){const x=W[Math.floor(Math.random()*W.length)][1];if(!o.includes(x))o.push(x)}o.sort(()=>Math.random()-.5);
      $('#rWord').textContent=cur[0];$('#rOpts').innerHTML=o.map(x=>'<button class="obopt" style="justify-content:center">'+x+'</button>').join('');
      $$('#rOpts button').forEach(b=>b.onclick=()=>{if(!timer)return;if(b.textContent===cur[1]){score++;$('#rScore').textContent=score;say(cur[0]);b.style.background='var(--jade-soft)'}else b.style.background='var(--red-soft)';setTimeout(pick,250)});};
    $('#rStart').onclick=()=>{score=0;time=30;$('#rScore').textContent=0;$('#rStart').hidden=true;pick();clearInterval(timer);
      timer=setInterval(()=>{time--;$('#rTime').textContent=time;$('#rBar').style.width=(time/30*100)+'%';if(time<=0){clearInterval(timer);timer=null;$('#rWord').textContent='끝! Done';$('#rOpts').innerHTML='';$('#rStart').hidden=false;$('#rStart').innerHTML='Play again <span class="arr">→</span>';if(score>=8&&window.tomoloGameDone)tomoloGameDone('word-rush',true);else gajaToast('🌙 '+score+' ✓')}},1000)};}

  // level test (Sejong-style placement)
  const lt=$('#ltest');
  if(lt){const Q=JSON.parse($('#ltData').textContent);let i=0,pts=0,lvl=[0,0,0,0,0,0];
    const LV=JSON.parse($('#ltLevels').textContent);
    const show=()=>{if(i>=Q.length){let place=0;for(let k=0;k<6;k++){if(lvl[k]>=1)place=k;else break}
        if(pts===0)place=0;const L=LV[place];
        lt.innerHTML='<div class="info"><span class="tag gold">Your result</span><h2 style="margin:10px 0">Start at <span style="color:var(--action)">'+L[2]+'</span> <span class="ko">('+L[1]+')</span></h2><p class="lead">You answered '+pts+' of '+Q.length+' correctly. This matches CEFR '+L[0]+'. We recommend starting the course below — you can always move up or down.</p><div class="btnrow"><a class="btn btn-primary btn-lg" href="course-'+L[3]+'.html">Open '+L[2]+' <span class="arr">→</span></a><a class="btn btn-secondary btn-lg" href="start.html">Build my personal plan</a></div></div>';
        try{localStorage.setItem('gaja-level',JSON.stringify({level:place,score:pts,at:Date.now()}))}catch(e){}return;}
      const q=Q[i];lt.innerHTML='<div class="obtop"><div class="obbar"><i style="width:'+(i/Q.length*100)+'%"></i></div><div class="obcount">'+(i+1)+'/'+Q.length+'</div></div><span class="tag">'+q.part+' · Level '+LV[q.lv][1]+'</span><h3 class="ko" style="font-size:24px;margin:12px 0 18px">'+q.q+'</h3><div class="obgrid">'+q.o.map((o,k)=>'<button class="obopt ko" data-k="'+k+'">'+o+'</button>').join('')+'</div><p style="margin-top:20px"><button class="btn btn-secondary btn-sm" id="ltSkip">I don’t know — skip</button></p>';
      $$('[data-k]',lt).forEach(b=>b.onclick=()=>{if(+b.dataset.k===q.a){pts++;lvl[q.lv]++}i++;show()});$('#ltSkip').onclick=()=>{i++;show()};};
    $('#ltStart').onclick=show;}

  // certificate verification
  const cv=$('#certForm');
  if(cv)cv.addEventListener('submit',e=>{e.preventDefault();const v=$('#certId').value.trim().toUpperCase();const out=$('#certOut');
    out.innerHTML=/^TOMO-\d{4}-[A-Z0-9]{6}$/.test(v)?(v==='TOMO-2026-MX0001'?'<div class="callout jade"><b>This is our example certificate.</b> It shows how a real one will look when you check its number here.</div>':'<div class="callout pink"><b>Not found.</b> Check the number on the certificate and try again.</div>'):'<div class="callout pink">Certificate numbers look like <span class="kbd">TOMO-2026-MX0001</span>.</div>';});

  // demo forms
  /* [data-unlock] links now open the Plans page, where credits and Tomolo Plus are explained */
})();

/* cookie consent banner (shown on every page until a choice is made) */
(function(){
  var K='gaja-cookies';
  function get(){try{return JSON.parse(localStorage.getItem(K))}catch(e){return null}}
  function set(a){try{localStorage.setItem(K,JSON.stringify({necessary:true,analytics:!!a,at:new Date().toISOString(),version:'2026-11'}))}catch(e){}}
  function show(open){
    var old=document.querySelector('.ckbar');if(old)old.remove();
    var c=get()||{};var b=document.createElement('div');b.className='ckbar'+(open?' open':'');b.setAttribute('role','region');b.setAttribute('aria-label','Cookie choices');
    b.innerHTML='<p>🍪 Tomolo uses necessary storage to keep you signed in and save your progress. With your permission we also use analytics to improve lessons. No advertising cookies. <a href="cookies.html">Cookie Policy</a></p>'+
      '<div class="btnrow"><button class="btn btn-primary btn-sm" data-ck="all">Accept all</button><button class="btn btn-secondary btn-sm" data-ck="nec">Necessary only</button><button class="btn btn-secondary btn-sm" data-ck="set">Settings</button></div>'+
      '<div class="ckopts"><label><input type="checkbox" checked disabled> <span><b>Necessary</b> — sign-in, language, game progress, your choices. Always on.</span></label><label><input type="checkbox" id="ckA"'+(c.analytics?' checked':'')+'> <span><b>Analytics</b> — anonymous page views and errors.</span></label><button class="btn btn-primary btn-sm" data-ck="save" style="margin-top:8px">Save my choices</button></div>';
    document.body.appendChild(b);
    b.addEventListener('click',function(e){var t=e.target.closest('[data-ck]');if(!t)return;var k=t.dataset.ck;
      if(k==='set'){b.classList.toggle('open');return}
      set(k==='all'?true:k==='save'?document.getElementById('ckA').checked:false);b.remove();
      if(window.gajaToast)gajaToast('✅ Cookie choices saved');});
  }
  function init(){
    document.querySelectorAll('[data-cookieset]').forEach(function(x){x.addEventListener('click',function(){show(true)})});
    if(!get())setTimeout(function(){show(false)},600);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
  window.gajaCookieSettings=function(){show(true)};
})();

/* Fit text: if a single word is wider than its box, shrink the font instead of splitting the word. */
(function(){
  var SEL='.sg-rrow b,.sg-rrow span,.sg-rom,.sg-big,.sg-opt,.sl-gate,.k-btn,.btn,.sp-line,.sp-o,.bd-o,.td-o,.lk-a,.lk-b,.vm-card,.mj-card,.sg-tag,.sg-res h2,.sg-q b,.a-pill,.obopt,.tag,.sg-stabs button,.sg-item b,.fr-pane span,.rp-bub b,.pa-sent';
  var cv=document.createElement('canvas'),cx=cv.getContext('2d');
  function words(t){return (t||'').split(/\s+/).filter(Boolean)}
  function fit(el){if(!el||!el.isConnected||el.offsetWidth===0)return;
    if(el.dataset.fs0)el.style.fontSize=el.dataset.fs0==='-'?'':el.dataset.fs0;
    var cs=getComputedStyle(el),pad=parseFloat(cs.paddingLeft)+parseFloat(cs.paddingRight),bw=parseFloat(cs.borderLeftWidth)+parseFloat(cs.borderRightWidth);
    var avail=el.clientWidth-pad;
    /* subtract icons/emoji siblings sharing the line */
    var fs=parseFloat(cs.fontSize);cx.font=cs.fontStyle+' '+cs.fontWeight+' '+fs+'px '+cs.fontFamily;
    var toks=cs.whiteSpace==='nowrap'?[el.innerText]:words(el.innerText),max=0;toks.forEach(function(w){var m=cx.measureText(w).width;if(m>max)max=m});
    if(max>avail&&avail>20){if(!el.dataset.fs0)el.dataset.fs0=el.style.fontSize||'-';var n=Math.max(11,Math.floor(fs*avail/max*.95));el.style.fontSize=n+'px'}}
  var q=null;function run(){q=null;document.querySelectorAll(SEL).forEach(fit)}
  function sched(){if(!q)q=requestAnimationFrame(function(){setTimeout(run,30)})}
  if(window.MutationObserver)new MutationObserver(sched).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
  window.addEventListener('resize',sched);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(sched);sched();
  window.gajaFit=run;
})();

/* ---------- v2 site motion (Dec 2026): sections rise into view, numbers count up, buttons squash.
   Off with prefers-reduced-motion; story-game and app pages use their own motion. */
(function(){
  if(!('IntersectionObserver' in window))return;
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var b=document.body;if(!b||b.classList.contains('saga-body')||b.classList.contains('play-body')||b.classList.contains('intro-body'))return;
  var SEL='main .sechead,main .cols>*,main .grid2>*,main .grid3>*,main .k-card,main article,main .info,main .acc,main .lrow,main .thumb,main .pagehead .wrap>*,main .hero .wrap>*,main .hero-facts>div,main table,main .note-card';
  var els=[].slice.call(document.querySelectorAll(SEL)).filter(function(e){return !e.closest('.ckbar')&&getComputedStyle(e).animationName==='none'});
  var vh=innerHeight;els.forEach(function(e){var r=e.getBoundingClientRect();if(!r.height||!e.offsetParent||e.closest('[hidden],.acc-body,[role=tabpanel],details:not([open])'))return;if(r.top<vh*.92&&r.bottom>0)return;e.classList.add('rv')});
  /* stagger siblings */
  var seen=new Map();els.forEach(function(e){if(!e.classList.contains('rv'))return;var p=e.parentElement,i=seen.get(p)||0;seen.set(p,i+1);e.style.setProperty('--rvi',Math.min(i,6))});
  var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{rootMargin:'0px 0px -8% 0px'});
  els.forEach(function(e){if(e.classList.contains('rv'))io.observe(e)});
  /* safety net: after tabs, accordions or filters change the page, nothing may stay invisible */
  function sweep(){[].forEach.call(document.querySelectorAll('.rv:not(.in)'),function(e){var r=e.getBoundingClientRect();if(r.height&&r.top<innerHeight&&r.bottom>0)e.classList.add('in')})}
  document.addEventListener('click',function(){setTimeout(sweep,80);setTimeout(sweep,400)},true);
  document.addEventListener('input',function(){setTimeout(sweep,80)},true);
  addEventListener('resize',sweep);setTimeout(sweep,1500);
  /* count-up numbers */
  var nums=[].slice.call(document.querySelectorAll('.hero-facts b,.kpi'));
  var cio=new IntersectionObserver(function(es){es.forEach(function(x){if(!x.isIntersecting)return;cio.unobserve(x.target);var el=x.target,node=el.firstChild;if(!node||node.nodeType!==3)return;var m=node.nodeValue.match(/^(\D*)(\d[\d,]*)(.*)$/);if(!m)return;var end=+m[2].replace(/,/g,'');if(end<5)return;var t0=performance.now(),dur=Math.min(1600,500+end*3);
    (function step(t){var k=Math.min(1,(t-t0)/dur),v=Math.round(end*(1-Math.pow(1-k,3)));node.nodeValue=m[1]+(m[2].indexOf(',')>=0?v.toLocaleString('en-US'):v)+m[3];if(k<1)requestAnimationFrame(step)})(t0)})},{threshold:.6});
  nums.forEach(function(n){cio.observe(n)});
})();

/* audit R9: print every collapsed section, then put them back */
(function(){var opened=[];addEventListener('beforeprint',function(){opened=[].slice.call(document.querySelectorAll('details:not([open])'));opened.forEach(function(d){d.open=true})});addEventListener('afterprint',function(){opened.forEach(function(d){d.open=false});opened=[]})})();

