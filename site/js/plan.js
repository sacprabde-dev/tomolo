/* Tomolo — personal plan engine: turns quiz answers into a custom course */
(function(){
  var C = {}; (window.CURRICULUM||[]).forEach(function(c){C[c.id]=c});
  var CORE = ['hangul','beginner-1','beginner-2','intermediate-1','intermediate-2','advanced'];
  var LEVEL_TAG = ['Pre-A1','TOPIK 1','TOPIK 2','TOPIK 3','TOPIK 4','TOPIK 5–6'];
  var MIN = [5,10,15,30,60], DAYS=[3,5,7], WHEN_WEEKS=[0,13,26,52];

  window.DEFAULT_PROFILE = {lang:'en',country:'KR',age:1,now:1,why:[0,2],level:0,goal:2,time:2,days:1,style:[0,1],interest:[0,1],when:0};

  window.loadProfile = function(){
    try{var p=JSON.parse(localStorage.getItem('gaja-profile')||'null');if(p)return p}catch(e){}
    return null;
  };
  window.saveProfile = function(p){try{localStorage.setItem('gaja-profile',JSON.stringify(p))}catch(e){}};

  window.buildPlan = function(p, opts){
    opts = opts || {};
    var startIdx = [0,1,1,2,3][p.level||0];
    var endIdx = [1,2,3,4,5][p.goal==null?2:p.goal];
    if(endIdx < startIdx) endIdx = startIdx;
    var ids = CORE.slice(startIdx, endIdx+1);
    var why = p.why||[];
    function insertAfter(after, id){ if(ids.indexOf(id)>=0) return; var k=ids.indexOf(after); if(k<0){ids.push(id)} else ids.splice(k+1,0,id); }
    if(why.indexOf(4)>=0 || why.indexOf(3)>=0 || why.indexOf(5)>=0) insertAfter('beginner-1','daily-life');
    if(why.indexOf(1)>=0 && endIdx<=3) insertAfter('beginner-1','eps-topik');
    if(why.indexOf(2)>=0 || why.indexOf(0)>=0){
      if(endIdx>=2) insertAfter('beginner-2','topik-1');
      if(endIdx>=3) insertAfter('intermediate-1','topik-2');
    }
    if(why.indexOf(0)>=0) insertAfter(endIdx>=3?'intermediate-1':ids[ids.length-1],'university');
    // user overrides
    if(opts.removed) ids = ids.filter(function(i){return opts.removed.indexOf(i)<0});
    if(opts.added) opts.added.forEach(function(i){ if(ids.indexOf(i)<0) ids.push(i) });
    var mins = opts.minutes || MIN[p.time==null?2:p.time];
    var days = opts.days || DAYS[p.days==null?1:p.days];
    var perWeek = Math.max(1, Math.round(mins*days/20));
    var modules = ids.filter(function(i){return C[i]}).map(function(i){return C[i]});
    var lessons = [];
    modules.forEach(function(m){ m.units.forEach(function(u,ui){ u.lessons.forEach(function(l){ lessons.push({course:m.id,title:l[0],ko:l[1],unit:u.name,color:m.color}) }) }) });
    var weeks = Math.ceil(lessons.length/perWeek);
    var target = p.when ? WHEN_WEEKS[p.when] : 0;
    var neededMins = target ? Math.ceil(lessons.length/target*20/days/5)*5 : 0;
    return {modules:modules, lessons:lessons, perWeek:perWeek, weeks:weeks, minutes:mins, days:days,
            from:LEVEL_TAG[startIdx], to:LEVEL_TAG[endIdx], startIdx:startIdx, endIdx:endIdx,
            target:target, neededMins:neededMins,
            extras:(p.interest||[]).map(function(i){return ['Drama phrase packs','K-pop vocabulary games','Food & café missions','Travel survival packs','Business email drills','Tech & app vocabulary','History stories'][i]})};
  };

  // growth chart (SVG) from level a to b over n weeks
  window.planChart = function(plan){
    var W=520,H=200,P=34,a=plan.startIdx,b=plan.endIdx,n=Math.max(plan.weeks,1);
    var pts=[];for(var i=0;i<=20;i++){var t=i/20,x=P+(W-2*P)*t,e=1-Math.pow(1-t,1.6),y=H-P-(H-2*P)*((a+(b-a+0.6)*e)/(5.6));pts.push([x,y])}
    var d='M'+pts.map(function(p){return p[0].toFixed(1)+' '+p[1].toFixed(1)}).join(' L');
    var area=d+' L'+(W-P)+' '+(H-P)+' L'+P+' '+(H-P)+' Z';
    var last=pts[pts.length-1];
    var lv=['한글','1급','2급','3급','4급','5–6급'],grid='';
    for(var k=0;k<6;k++){var y=H-P-(H-2*P)*(k/5.6);grid+='<line x1="'+P+'" x2="'+(W-P)+'" y1="'+y+'" y2="'+y+'" stroke="#EADFCC" stroke-dasharray="4 6"/><text x="'+(P-6)+'" y="'+(y+4)+'" text-anchor="end" font-size="11" fill="#535B78" font-family="Pretendard">'+lv[k]+'</text>'}
    return '<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Projected level growth"><defs><linearGradient id="gg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#EE6F96" stop-opacity=".35"/><stop offset="1" stop-color="#EE6F96" stop-opacity="0"/></linearGradient></defs>'+grid+
      '<path d="'+area+'" fill="url(#gg)"/><path d="'+d+'" fill="none" stroke="#EE6F96" stroke-width="4" stroke-linecap="round"/>'+
      '<circle cx="'+pts[0][0]+'" cy="'+pts[0][1]+'" r="7" fill="#1B2A5A"/><circle cx="'+last[0]+'" cy="'+last[1]+'" r="9" fill="#F2B84B" stroke="#fff" stroke-width="3"/>'+
      '<text x="'+P+'" y="'+(H-8)+'" font-size="12" fill="#535B78" font-family="Pretendard">Week 1</text><text x="'+(W-P)+'" y="'+(H-8)+'" text-anchor="end" font-size="12" fill="#535B78" font-family="Pretendard">Week '+n+'</text></svg>';
  };
})();
