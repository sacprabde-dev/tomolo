/* Tomolo — My custom course (self-paced builder) */
(function(){
  var root=document.getElementById('mc'); if(!root) return;
  var saved=loadProfile(), P=saved||DEFAULT_PROFILE, fromQuiz=!!saved;
  var S={removed:[],added:[],minutes:null,days:null,selfPaced:P.when===0};
  try{var o=JSON.parse(localStorage.getItem('gaja-course')||'null');if(o)S=Object.assign(S,o)}catch(e){}
  function save(){try{localStorage.setItem('gaja-course',JSON.stringify(S))}catch(e){}}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  var WHY=['Study in Korea','Work in Korea','Pass TOPIK','K-drama & K-pop','Travel','Family & friends','Career'];
  var GOAL=['A trip','Everyday talk','University (TOPIK 3–4)','Professional','Native-like'];
  function render(){
    var pl=buildPlan(P,{removed:S.removed,added:S.added,minutes:S.minutes,days:S.days});
    var inPlan=pl.modules.map(function(m){return m.id});
    var others=CURRICULUM.filter(function(c){return inPlan.indexOf(c.id)<0});
    var weeks='';var idx=0;
    var start=new Date();
    for(var w=0;w<Math.min(pl.weeks,8);w++){
      var items=pl.lessons.slice(idx,idx+pl.perWeek);idx+=pl.perWeek;
      var d=new Date(start.getTime()+w*7*864e5);
      weeks+='<div class="wk"><div class="wkh"><b>Week '+(w+1)+'</b>'+(S.selfPaced?'':'<span class="note">from '+d.toLocaleDateString(undefined,{month:'short',day:'numeric'})+'</span>')+'</div>'+
        items.map(function(l,k){return '<a class="wkl" href="'+(w===0&&k===0?'lesson.html':'#')+'"><i style="background:'+l.color+'"></i><span><b>'+esc(l.title)+'</b><br><span class="ko note">'+esc(l.ko)+'</span></span></a>'}).join('')+'</div>';
    }
    root.innerHTML=
    '<div class="mcgrid"><div>'+
      '<div class="card" style="padding:22px;display:flex;gap:18px;flex-wrap:wrap;align-items:center;background:linear-gradient(120deg,var(--pink-s),#fff 70%)">'+
        '<div style="flex:1 1 300px"><span class="chip">'+(fromQuiz?'BUILT FROM YOUR ANSWERS':'SAMPLE PLAN — TAKE THE QUIZ TO PERSONALISE')+'</span><h2 style="font-size:34px;margin:10px 0 6px;color:var(--night)">'+pl.from+' → '+pl.to+'</h2>'+
        '<p class="note" style="font-size:15px;margin:0">Goal: <b>'+GOAL[P.goal]+'</b> · Reasons: '+(P.why.length?P.why.map(function(k){return WHY[k]}).join(', '):'—')+'</p>'+
        '<div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap"><a class="btn btn-primary" href="lesson.html">▶ Start lesson 1</a><a class="btn btn-ghost" href="start.html">Retake the quiz</a></div></div>'+
        '<div class="mcstats"><div><b>'+pl.lessons.length+'</b><span>lessons</span></div><div><b>'+pl.modules.length+'</b><span>modules</span></div><div><b>'+(S.selfPaced?'∞':pl.weeks)+'</b><span>'+(S.selfPaced?'your pace':'weeks')+'</span></div></div></div>'+
      '<h3 class="mch">Your modules <span class="note">— remove any you don\'t need</span></h3><div class="mcmods">'+
        pl.modules.map(function(m,k){return '<div class="mcmod" style="border-color:'+m.color+'"><span class="mcn" style="background:'+m.color+'">'+(k+1)+'</span><div style="flex:1"><b>'+esc(m.title)+'</b> <span class="ko note">'+esc(m.ko)+'</span><br><span class="note">'+m.n+' lessons · '+esc(m.level)+'</span></div><button class="btn btn-ghost btn-sm" data-rm="'+m.id+'" aria-label="Remove '+esc(m.title)+'">Remove</button></div>'}).join('')+'</div>'+
      (others.length?'<h3 class="mch">Add more <span class="note">— mix in anything from our library</span></h3><div class="mcadd">'+others.map(function(c){return '<button data-add="'+c.id+'" style="background:'+c.tint+';color:'+c.ink+'">+ '+esc(c.title)+'</button>'}).join('')+'</div>':'')+
      '<h3 class="mch">Week by week</h3><div class="weeks">'+weeks+'</div>'+(pl.weeks>8?'<p class="note">…and '+(pl.weeks-8)+' more weeks. The plan adjusts automatically when you change your pace.</p>':'')+
    '</div>'+
    '<aside class="card mcside"><img src="img/dalbi-teacher.webp" alt="" style="width:130px;margin:-70px auto 0"><h3 style="text-align:center;font-size:24px;margin:4px 0 14px">Your pace</h3>'+
      '<label class="f">Minutes a day: <b>'+pl.minutes+'</b><input type="range" min="5" max="90" step="5" value="'+pl.minutes+'" id="mcMin" style="accent-color:var(--pink)"></label>'+
      '<label class="f" style="margin-top:12px">Days a week: <b>'+pl.days+'</b><input type="range" min="1" max="7" value="'+pl.days+'" id="mcDays" style="accent-color:var(--pink)"></label>'+
      '<label class="pill" style="margin-top:16px;cursor:pointer;width:100%;justify-content:space-between"><span>🌙 Self-paced — no deadlines</span><input type="checkbox" id="mcSelf" '+(S.selfPaced?'checked':'')+'></label>'+
      '<div class="waves" style="border-radius:18px;padding:16px;color:#fff;margin-top:16px;text-align:center"><span class="note" style="color:#C9D3F2;font-weight:800">'+(S.selfPaced?'AT THIS PACE YOU’D FINISH IN ABOUT':'ESTIMATED FINISH')+'</span><div style="font-family:var(--display);font-size:38px;color:var(--gold)">'+pl.weeks+' weeks</div><span class="note" style="color:#C9D3F2">'+pl.perWeek+' lessons a week</span></div>'+
      '<p class="note" style="margin-top:12px">Lessons you skip stay in your library. Attendance and certificates still count for every course you finish.</p>'+
      '<button class="btn btn-ghost" style="width:100%" id="mcReset">Reset to recommended</button></aside></div>';
    root.querySelectorAll('[data-rm]').forEach(function(b){b.onclick=function(){var id=b.dataset.rm;S.added=S.added.filter(function(x){return x!==id});if(S.removed.indexOf(id)<0)S.removed.push(id);save();render();gajaToast('Module removed — you can add it back any time')}});
    root.querySelectorAll('[data-add]').forEach(function(b){b.onclick=function(){var id=b.dataset.add;S.removed=S.removed.filter(function(x){return x!==id});S.added.push(id);save();render();gajaToast('➕ Added to your course')}});
    var mi=root.querySelector('#mcMin'),dy=root.querySelector('#mcDays');
    mi.onchange=function(){S.minutes=+mi.value;save();render()};
    dy.onchange=function(){S.days=+dy.value;save();render()};
    root.querySelector('#mcSelf').onchange=function(e){S.selfPaced=e.target.checked;save();render()};
    root.querySelector('#mcReset').onclick=function(){S={removed:[],added:[],minutes:null,days:null,selfPaced:P.when===0};save();render()};
  }
  render();
})();
