/* Tomolo — Coursiv-style onboarding quiz */
(function(){
  var root=document.getElementById('ob'); if(!root) return;
  var P = Object.assign({}, window.DEFAULT_PROFILE, {why:[],style:[],interest:[]});
  var flag=function(cc){return cc.toUpperCase().replace(/./g,function(c){return String.fromCodePoint(127397+c.charCodeAt(0))})};
  var EMO = {a_age:['🧒','🎓','💼','🧑‍💼','🌟'],a_now:['🏫','🎓','💼','🔎','👩‍🏫','✨'],a_why:['🎓','🏭','📝','🎬','✈️','👨‍👩‍👧','📈'],
    a_level:['🌱','🔤','💬','🗣️','🚀'],a_goal:['✈️','☕','🏛️','💼','🇰🇷'],a_time:['🐢','🙂','⏱️','🔥','🚀'],a_days:['📅','📆','🗓️'],
    a_style:['🎥','🎮','📖','🎤','✍️'],a_interest:['🎬','🎵','🍜','🧳','📊','💻','🏯'],a_when:['🌙','🚀','⭐','🏆']};
  var STEPS=[
    {k:'welcome'},
    {k:'lang',q:'q_lang'},
    {k:'country',q:'q_country'},
    {k:'age',q:'q_age',a:'a_age'},
    {k:'now',q:'q_now',a:'a_now'},
    {k:'why',q:'q_why',a:'a_why',multi:1},
    {k:'level',q:'q_level',a:'a_level'},
    {k:'goal',q:'q_goal',a:'a_goal'},
    {k:'tip',t:'tip_goal'},
    {k:'time',q:'q_time',a:'a_time'},
    {k:'days',q:'q_days',a:'a_days'},
    {k:'style',q:'q_style',a:'a_style',multi:1},
    {k:'interest',q:'q_interest',a:'a_interest',multi:1},
    {k:'when',q:'q_when',a:'a_when'},
    {k:'loading'},{k:'plan'}];
  var i=0, total=STEPS.length-3;
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function bar(){var n=Math.min(i,total);return '<div class="obtop"><button class="obback" '+(i<=1?'style="visibility:hidden"':'')+' aria-label="Back">←</button><div class="obbar"><i style="width:'+(n/total*100)+'%"></i></div><span class="obcount">'+n+' / '+total+'</span></div>'}
  function go(d){i=Math.max(0,Math.min(STEPS.length-1,i+d));render();window.scrollTo(0,0)}
  function render(){
    var s=STEPS[i],h='';
    if(s.k==='welcome'){
      h='<div class="obwelcome"><img src="img/dalbi-wave.webp" alt="" class="obmascot"><h1>'+esc(T('ob_title'))+'</h1><p>'+esc(T('ob_text'))+'</p>'+
        '<div class="consent" style="text-align:left;margin:18px 0 6px"><label class="check"><input type="checkbox" id="obTerms"> <span>I agree to the <a href="terms.html" target="_blank">Terms of Service</a> and have read the <a href="privacy.html" target="_blank">Privacy Policy</a>.</span></label><label class="check"><input type="checkbox" id="obAge"> <span>I am 16 or older, or my parent or guardian agrees to me using Tomolo.</span></label></div>'+
        '<button class="obmail" id="obM">'+esc(T('start_free'))+'</button><p class="note">⏱ '+esc(T('ob_time'))+'</p></div>';
    } else if(s.k==='lang'){
      h=bar()+'<h2 class="obq">'+esc(T(s.q))+'</h2><div class="obgrid">'+LANGS.map(function(l){return '<button class="obopt'+(P.lang===l[0]?' on':'')+'" data-l="'+l[0]+'"><span class="ob-e">'+({en:'🇬🇧',ko:'🇰🇷',es:'🇪🇸',zh:'🇨🇳',ja:'🇯🇵',vi:'🇻🇳',id:'🇮🇩',hi:'🇮🇳',fr:'🇫🇷',ar:'🇸🇦'})[l[0]]+'</span>'+l[1]+'</button>'}).join('')+'</div>';
    } else if(s.k==='country'){
      h=bar()+'<h2 class="obq">'+esc(T(s.q))+'</h2><input class="inp obsearch" id="obC" placeholder="'+esc(T('q_country_ph'))+'" autocomplete="off"><div class="oblist" id="obCL"></div>';
    } else if(s.k==='tip'){
      h=bar()+'<div class="obtip"><img src="img/dalbi-grad.webp" alt=""><p>'+esc(T(s.t))+'</p><div class="obmini"><div><b>Week 1</b><span>한글</span></div><div><b>Week 4</b><span>1급</span></div><div><b>Week 12</b><span>2급</span></div><div><b>🎯</b><span>Goal</span></div></div><button class="btn btn-primary btn-lg" id="obNext">'+esc(T('ob_next'))+' →</button></div>';
    } else if(s.k==='loading'){
      h='<div class="obload"><div class="obring"><img src="img/dalbi-teacher.webp" alt=""></div><h2>'+esc(T('load_title'))+'</h2><ul>'+T('load_steps').map(function(x,k){return '<li style="animation-delay:'+(k*0.7)+'s">✓ '+esc(x)+'</li>'}).join('')+'</ul><div class="obbar" style="max-width:360px;margin:0 auto"><i class="fill"></i></div></div>';
      setTimeout(function(){saveProfile(P);go(1)},3200);
    } else if(s.k==='plan'){
      var pl=buildPlan(P);
      h='<div class="obplan"><span class="chip">PERSONAL PLAN</span><h1>'+esc(T('plan_title'))+'</h1>'+
        '<div class="obstats"><div><span>Now</span><b>'+pl.from+'</b></div><div class="arrow">→</div><div><span>Goal</span><b>'+pl.to+'</b></div><div><span>Lessons</span><b>'+pl.lessons.length+'</b></div><div><span>Pace</span><b>'+pl.minutes+' min × '+pl.days+'</b></div><div><span>About</span><b>'+pl.weeks+' wks</b></div></div>'+
        '<div class="card" style="padding:16px 18px;margin:16px 0">'+planChart(pl)+'</div>'+
        (pl.target&&pl.weeks>pl.target?'<p class="obwarn">⏰ To finish in '+pl.target+' weeks, study about <b>'+pl.neededMins+' min a day</b>. You can change your pace any time.</p>':'')+
        '<h3 style="font-size:24px;margin:8px 0 10px">Your course is built from</h3><div class="obmods">'+pl.modules.map(function(m){return '<span style="background:'+m.tint+';color:'+m.ink+'">'+esc(m.title)+' · '+m.n+'</span>'}).join('')+'</div>'+
        (pl.extras.length?'<p class="note" style="margin-top:10px">Plus practice for your interests: '+esc(pl.extras.join(' · '))+'</p>':'')+
        '<a class="btn btn-primary btn-lg" style="width:100%;margin-top:18px" href="my-course.html">'+esc(T('plan_start'))+' →</a></div>';
    } else {
      var opts=T(s.a), emo=EMO[s.a]||[];
      h=bar()+'<h2 class="obq">'+esc(T(s.q))+'</h2>'+(s.multi?'<p class="obsub">'+esc(T('ob_multi'))+'</p>':'')+
        '<div class="obgrid'+(opts.length<=3?' big':'')+'">'+opts.map(function(o,k){var on=s.multi?(P[s.k].indexOf(k)>=0):P[s.k]===k&&P['_'+s.k];return '<button class="obopt'+(on?' on':'')+'" data-k="'+k+'"><span class="ob-e">'+(emo[k]||'•')+'</span>'+esc(o)+'</button>'}).join('')+'</div>'+
        (s.multi?'<button class="btn btn-primary btn-lg obcont" id="obNext">'+esc(T('ob_next'))+' →</button>':'');
    }
    root.innerHTML=h;
    // wire
    var b=root.querySelector('.obback'); if(b) b.onclick=function(){go(-1)};
    var n=root.querySelector('#obNext'); if(n) n.onclick=function(){go(1)};
    var okc=function(){var t=root.querySelector('#obTerms'),a=root.querySelector('#obAge');if(!t.checked||!a.checked){[t,a].forEach(function(x){var l=x.closest('label')||x.parentElement;x.setAttribute('aria-invalid',x.checked?'false':'true');if(l)l.classList.toggle('needs',!x.checked);x.addEventListener('change',function(){x.setAttribute('aria-invalid','false');if(l)l.classList.remove('needs')},{once:true})});
      var er=root.querySelector('#obConsentErr');if(!er){er=document.createElement('p');er.id='obConsentErr';er.className='ferr';er.setAttribute('role','alert');a.closest('label').insertAdjacentElement('afterend',er)}
      er.textContent='Please tick both boxes above to continue.';t.setAttribute('aria-describedby','obConsentErr');a.setAttribute('aria-describedby','obConsentErr');(t.checked?a:t).focus();return false}
    var oe=root.querySelector('#obConsentErr');if(oe)oe.remove();
      try{localStorage.setItem('gaja-consent',JSON.stringify({terms:true,privacy:true,age:true,marketing:false,version:'2026-11',at:new Date().toISOString()}))}catch(e){}return true};
    var m=root.querySelector('#obM'); if(m) m.onclick=function(){if(okc())go(1)};
    root.querySelectorAll('[data-l]').forEach(function(x){x.onclick=function(){P.lang=x.dataset.l;setLang(P.lang,true);setTimeout(function(){go(1)},250)}});
    root.querySelectorAll('[data-k]').forEach(function(x){x.onclick=function(){
      var k=+x.dataset.k;
      if(s.multi){var a=P[s.k],j=a.indexOf(k);if(j<0)a.push(k);else a.splice(j,1);x.classList.toggle('on')}
      else{P[s.k]=k;P['_'+s.k]=1;root.querySelectorAll('[data-k]').forEach(function(y){y.classList.toggle('on',y===x)});setTimeout(function(){go(1)},260)}
    }});
    var c=root.querySelector('#obC');
    if(c){var list=root.querySelector('#obCL');
      var draw=function(){var q=c.value.trim().toLowerCase();var r=COUNTRIES.filter(function(x){return !q||x[1].toLowerCase().indexOf(q)>=0}).slice(0,q?40:12);
        list.innerHTML=r.map(function(x){return '<button class="obopt'+(P.country===x[0]?' on':'')+'" data-c="'+x[0]+'"><span class="ob-e">'+flag(x[0])+'</span>'+esc(x[1])+'</button>'}).join('')+(q?'':'<p class="note" style="grid-column:1/-1;text-align:center">Type to search all '+COUNTRIES.length+' countries</p>');
        list.querySelectorAll('[data-c]').forEach(function(y){y.onclick=function(){P.country=y.dataset.c;setTimeout(function(){go(1)},200)}})};
      c.oninput=draw;draw();setTimeout(function(){c.focus()},50);}
  }
  document.addEventListener('gaja:lang',function(){ if(STEPS[i].k!=='loading') render(); });
  P.lang=gajaLang();render();
})();
