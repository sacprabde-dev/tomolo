/* Tomolo Classroom — LMS for students, teachers and institute admins.
   Live mode: shared artifact database (claude.use("db")), file uploads (claude.use("assets")), identity (claude.use("user")).
   Demo mode: same app on this device only (localStorage), with example people to switch between. */
(function(){
'use strict';
const COLS=['institutes','classes','members','materials','assignments','submissions','schemes','attendance','posts','comments'];
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
const DAY=864e5, now=()=>Date.now();
const toast=m=>window.gajaToast?gajaToast(m):alert(m);

/* ---------------- demo seed (used only when the shared database is not available) ---------------- */
function demoSeed(){
  const d=n=>new Date(now()+n*DAY).toISOString(), day=n=>new Date(now()+n*DAY).toISOString().slice(0,10);
  const S={};COLS.forEach(c=>S[c]={});
  S.institutes.luna={name:'Colegio Luna de Monterrey',country:'MX',city:'Monterrey',programme:'Programa Especial México',free:true,teacherCode:'LUNA-PROFE-2027',defaultSchemeId:'sep10',about:'Free Korean for Grades 10–12 in partnership with Tomolo and Wayfold.'};
  S.schemes.sep10={instituteId:'luna',name:'Escala SEP 0–10',type:'points',max:100,outOf:10,decimals:1,passPct:60,bands:[{min:95,label:'10 · Excelente'},{min:85,label:'9 · Muy bien'},{min:75,label:'8 · Bien'},{min:65,label:'7 · Regular'},{min:60,label:'6 · Suficiente'},{min:0,label:'5 · No suficiente'}],desc:'Mexican secondary scale. 6 is the minimum to pass.'};
  S.schemes.oral={instituteId:'luna',name:'Rúbrica de expresión oral',type:'rubric',outOf:10,decimals:1,passPct:60,levels:[{v:1,label:'Inicial'},{v:2,label:'Básico'},{v:3,label:'Bueno'},{v:4,label:'Excelente'}],criteria:[{id:'c1',name:'Pronunciación',max:4,weight:30},{id:'c2',name:'Fluidez',max:4,weight:25},{id:'c3',name:'Vocabulario',max:4,weight:25},{id:'c4',name:'Gramática',max:4,weight:20}],bands:[{min:90,label:'Excelente'},{min:75,label:'Bueno'},{min:60,label:'Suficiente'},{min:0,label:'Necesita mejorar'}],desc:'Speaking tasks. Each criterion from 1 (inicial) to 4 (excelente).'};
  S.schemes.gaja100={instituteId:'luna',name:'Tomolo standard (0–100, A–F)',type:'points',max:100,outOf:100,decimals:0,passPct:60,bands:[{min:90,label:'A'},{min:80,label:'B'},{min:70,label:'C'},{min:60,label:'D'},{min:0,label:'F'}],desc:'The basic Tomolo Korean scale used in all Tomolo courses.'};
  S.schemes.project={instituteId:'luna',name:'Proyecto cultural (rúbrica)',type:'rubric',outOf:10,decimals:1,passPct:60,criteria:[{id:'r1',name:'Investigación',max:10,weight:30},{id:'r2',name:'Creatividad',max:10,weight:25},{id:'r3',name:'Presentación',max:10,weight:25},{id:'r4',name:'Trabajo en equipo',max:10,weight:20}],bands:[{min:90,label:'Sobresaliente'},{min:70,label:'Aprobado'},{min:60,label:'Suficiente'},{min:0,label:'No aprobado'}],desc:'For culture projects — works for any subject, not only Korean.'};
  S.schemes.done={instituteId:'luna',name:'Completado / No completado',type:'complete',outOf:1,passPct:100,bands:[{min:100,label:'Completado'},{min:0,label:'No completado'}],desc:'Pass / fail for practice tasks.'};
  S.classes['luna-1a']={instituteId:'luna',name:'Coreano 1A',level:'Beginner 1 · 초급 1',course:'beginner-1',schedule:'Tue & Thu 16:00–17:30 · Aula 12',code:'LUNA-1A',teacherIds:['t_lucia'],color:'#C2416B'};
  S.classes['luna-1b']={instituteId:'luna',name:'Coreano 1B',level:'Hangul → Beginner 1',course:'hangul',schedule:'Mon & Wed 15:00–16:30 · Aula 7',code:'LUNA-1B',teacherIds:['t_lucia'],color:'#1B2A5A'};
  S.classes['luna-topik']={instituteId:'luna',name:'Club TOPIK I',level:'TOPIK I prep',course:'topik-1',schedule:'Saturday 10:00 · online',code:'LUNA-TOPIK',teacherIds:['t_jiwon'],color:'#1E8C74'};
  const M=(id,name,role,classIds,extra)=>S.members[id]=Object.assign({name,role,instituteId:'luna',classIds:classIds||[],joinedAt:d(-60)},extra||{});
  M('a_rosa','Mtra. Rosa Martínez','admin',[]);
  M('t_lucia','Prof. Lucía Hernández','teacher',['luna-1a','luna-1b']);
  M('t_jiwon','Kim Ji-won (Tomolo tutor)','teacher',['luna-topik']);
  M('s_diego','Diego Ramírez','student',['luna-1a','luna-topik'],{gaja:{course:'beginner-1',done:14,total:20}});
  M('s_sofia','Sofía López','student',['luna-1a'],{gaja:{course:'beginner-1',done:17,total:20}});
  M('s_mateo','Mateo García','student',['luna-1a'],{gaja:{course:'beginner-1',done:9,total:20}});
  M('s_valentina','Valentina Torres','student',['luna-1a','luna-topik'],{gaja:{course:'beginner-1',done:19,total:20}});
  M('s_camila','Camila Flores','student',['luna-1b'],{gaja:{course:'hangul',done:8,total:12}});
  M('s_santiago','Santiago Cruz','student',['luna-1b'],{gaja:{course:'hangul',done:11,total:12}});
  M('s_regina','Regina Morales','student',['luna-1a'],{gaja:{course:'beginner-1',done:12,total:20}});
  M('s_emiliano','Emiliano Ruiz','student',['luna-1b','luna-topik'],{gaja:{course:'hangul',done:12,total:12}});
  const mat=(id,cls,week,title,kind,url,desc,fileName)=>S.materials[id]={classId:cls,week,title,kind,url,desc,fileName:fileName||'',by:'t_lucia',at:d(-30+week*3)};
  mat('m1','luna-1a',1,'Lección 1 · 안녕하세요 (Tomolo video)','lesson','lesson.html','Watch before Tuesday’s class. Spanish subtitles are on.');
  mat('m2','luna-1a',1,'Vocabulario semana 1 (PDF)','link','course-beginner-1.html','10 words with romanisation — print it or keep it on your phone.');
  mat('m3','luna-1a',2,'Hangul chart with audio','link','games.html','Practise the Hangul lab until you can build 20 syllables.');
  mat('m4','luna-1a',2,'Nota: cómo presentarte','note','','Use 저는 ___이에요/예요. After a consonant → 이에요, after a vowel → 예요. Example: 저는 디에고예요.');
  mat('m5','luna-1b',1,'Hangul Mastery · Lesson 1 (Tomolo video)','lesson','course-hangul.html','Vowels ㅏ ㅓ ㅗ ㅜ ㅡ ㅣ.');
  mat('m6','luna-topik',1,'TOPIK I · Reading strategies','link','topik.html','How to beat the 60-minute reading section.');
  const A=(id,cls,title,type,scheme,dueIn,o)=>S.assignments[id]=Object.assign({classId:cls,title,type,schemeId:scheme,instructions:'',openAt:d(-20),dueAt:d(dueIn),submitTypes:['text','file'],fileTypes:'any',maxFiles:3,allowLate:true,latePenalty:10,lateDays:3,allowResubmit:true,status:'published',materialIds:[],by:'t_lucia',at:d(-21)},o||{});
  A('as1','luna-1a','Preséntate en coreano','Homework','sep10',-9,{instructions:'Write 5 sentences introducing yourself in Korean: name, country, job/school, age, and one hobby. Use 은/는 and 이에요/예요.',submitTypes:['text'],materialIds:['m4']});
  A('as2','luna-1a','Video: mi presentación oral','Speaking task','oral',-2,{instructions:'Record a 1-minute video or audio introducing yourself (use your text from last week). Upload the file.',submitTypes:['file'],fileTypes:'media',maxFiles:1});
  A('as3','luna-1a','Hoja de vocabulario 2','Homework','sep10',4,{instructions:'Complete the vocabulary worksheet for Unit 1 Lesson 3 and upload a photo or PDF. You can also write your answers below.',fileTypes:'docs-images',materialIds:['m2']});
  A('as4','luna-1a','Proyecto: Chuseok y Día de Muertos','Project','project',12,{instructions:'In groups of 3, compare Chuseok (추석) and Día de Muertos. Make 6 slides with at least 10 Korean words. Upload your slides or share a link.',submitTypes:['file','link'],fileTypes:'docs-images',maxFiles:5,latePenalty:0});
  A('as5','luna-1b','Escribe tu nombre en Hangul','Homework','done',2,{instructions:'Write your full name in Hangul. Type it below or upload a photo of your handwriting.',maxFiles:1,fileTypes:'images'});
  A('as6','luna-topik','TOPIK I mini-mock: reading 1–20','Quiz','gaja100',6,{instructions:'Do questions 1–20 of the mini-mock (in the materials) in 25 minutes, then write your answers like “1-③, 2-①…”.',submitTypes:['text'],allowResubmit:false,by:'t_jiwon'});
  A('as7','luna-1a','Borrador: diálogo en el restaurante','Homework','sep10',9,{status:'draft',instructions:'Write a 6-line dialogue ordering food in Korean.'});
  const sub=(aid,mid,daysAgo,o)=>S.submissions[aid+'_'+mid]=Object.assign({assignmentId:aid,classId:S.assignments[aid].classId,memberId:mid,text:'',link:'',files:[],submittedAt:d(-daysAgo),late:false,status:'submitted',history:[]},o||{});
  const sc=(pct,fb,by)=>({pct,by:by||'t_lucia',at:d(-1),feedback:fb});
  sub('as1','s_diego',10,{text:'안녕하세요? 저는 디에고예요. 멕시코 사람이에요. 학생이에요. 열여섯 살이에요. 축구를 좋아해요.',status:'graded',grade:Object.assign(sc(92,'¡Muy bien, Diego! Perfect use of 이에요/예요. Check: 축구를 좋아해요 is great — next time add 그리고.'),{points:92})});
  sub('as1','s_sofia',11,{text:'안녕하세요. 저는 소피아예요. 멕시코 사람이에요. 학생이에요. 케이팝을 좋아해요.',status:'graded',grade:Object.assign(sc(98,'Excelente. Beautiful handwriting-level accuracy!'),{points:98})});
  sub('as1','s_mateo',8,{text:'안녕하세요 저는 마테오이에요. 멕시코 사람 이에요.',late:true,status:'graded',grade:Object.assign(sc(63,'Remember: after a vowel use 예요 → 마테오예요. Submitted 1 day late (−10%).'),{points:70})});
  sub('as1','s_valentina',12,{text:'안녕하세요? 저는 발렌티나예요. 멕시코에서 왔어요. 고등학생이에요. 한국 드라마를 좋아해요.',status:'graded',grade:Object.assign(sc(100,'¡Perfecto! You even used 에서 왔어요.'),{points:100})});
  sub('as2','s_diego',3,{files:[{name:'diego-presentacion.mp4',size:4200000,type:'video/mp4',url:''}],status:'submitted'});
  sub('as2','s_valentina',2.5,{files:[{name:'valentina-oral.m4a',size:900000,type:'audio/mp4',url:''}],status:'graded',grade:Object.assign(sc(87.5,'Muy buena pronunciación. Practise 반갑습니다 a little slower.'),{scores:{c1:4,c2:3,c3:3,c4:4}})});
  sub('as2','s_sofia',1.5,{files:[{name:'sofia.mp3',size:700000,type:'audio/mpeg',url:''}],late:true,status:'submitted'});
  sub('as3','s_valentina',0.5,{text:'1. 의자 2. 책상 3. 가방 4. 시계 5. 창문',status:'submitted'});
  sub('as5','s_camila',0.2,{text:'카밀라 플로레스',status:'submitted'});
  sub('as6','s_diego',1,{text:'1-③, 2-①, 3-④, 4-②, 5-③',status:'submitted'});
  const att=(cls,ago,marks)=>{const dt=day(-ago);S.attendance[cls+'_'+dt]={classId:cls,date:dt,marks,by:'t_lucia'}};
  const roster1a=['s_diego','s_sofia','s_mateo','s_valentina','s_regina'];
  [[1,'PPLPP'],[3,'PPAPP'],[8,'PPPPL'],[10,'PLPPP'],[15,'PPPPA'],[17,'PPPPP']].forEach(([ago,m])=>att('luna-1a',ago,Object.fromEntries(roster1a.map((s,i)=>[s,m[i]]))));
  att('luna-1b',2,{s_camila:'P',s_santiago:'P',s_emiliano:'L'});att('luna-1b',7,{s_camila:'P',s_santiago:'A',s_emiliano:'P'});
  att('luna-topik',4,{s_diego:'P',s_valentina:'P',s_emiliano:'E'});
  S.posts.p1={instituteId:'luna',classId:'luna-1a',by:'t_lucia',title:'¡Bienvenidos a Coreano 1A! 환영합니다!',body:'Each week: watch the Tomolo lesson at home, then we practise in class on Tuesday and Thursday. Homework is always due Sunday 23:59.',at:d(-28)};
  S.posts.p2={instituteId:'luna',classId:'luna-1a',by:'t_lucia',title:'Speaking task is open',body:'Upload a 1-minute video or audio. I will grade it with the oral rubric (pronunciation, fluency, vocabulary, grammar).',at:d(-6)};
  S.posts.p3={instituteId:'luna',classId:null,by:'a_rosa',title:'TOPIK I in April: exam fees covered for the top 10',body:'Colegio Luna and Wayfold will pay the TOPIK I fee for the 10 students with the best grades and attendance this term.',at:d(-3)};
  S.posts.p4={instituteId:'luna',classId:'luna-topik',by:'t_jiwon',title:'Saturday: reading strategies',body:'Bring the mini-mock. We will practise skimming for questions 1–20.',at:d(-2)};
    // private comments (teacher ↔ one student, like Google Classroom)
  (function(){const sub=Object.entries(S.submissions).find(([,x])=>x&&x.grade);if(!sub)return;const[k,x]=sub;const aid=x.assignmentId,st=x.memberId;
    S.comments['cm_demo1']={instituteId:'luna',classId:x.classId,assignmentId:aid,studentId:st,by:st,text:'¿Puedo usar 저는 o 제가 en la segunda frase?',at:d(-1.2)};
    S.comments['cm_demo2']={instituteId:'luna',classId:x.classId,assignmentId:aid,studentId:st,by:(S.classes[x.classId]||{teacherIds:['t_lucia']}).teacherIds[0],text:'Las dos están bien: 저는 presenta el tema, 제가 marca quién lo hace. 잘했어요!',at:d(-1.1)}})();
return S;
}

/* ---------------- data store ---------------- */
const Store={mode:'demo',D:{},db:null,assets:null,user:null,ready:false,readonly:false,loaded:new Set(),
  async init(){
    let db=null,assets=null,user=null;
    if(window.GajaLMSCloud){try{if(await GajaLMSCloud.connect()){this.cloud=true;user=GajaLMSCloud.user;assets=GajaLMSCloud.assets;if(GajaLMSCloud.signedIn())db=GajaLMSCloud.db;else{this.mode='live';this.user=user;this.assets=assets;COLS.forEach(c=>this.D[c]={});this.ready=true;return}}}catch(e){this.cloud=false}}
    if(!db)try{if(window.claude&&claude.use){[db,user,assets]=await Promise.all([claude.use('db'),claude.use('user'),claude.use('assets')])}}catch(e){db=null}
    if(db){this.mode='live';this.db=db;this.user=user;this.assets=assets;COLS.forEach(c=>this.D[c]={});
      const timer=setTimeout(()=>{if(!this.ready){this.ready=true;UI.netNote='The shared classroom data is taking a while to load — it may be out of date.';render()}},10000);
      COLS.forEach(c=>db.collection(c).onSnapshot(s=>{const o={};s.docs.forEach(x=>o[x.id]=x.data());this.D[c]=o;this.loaded.add(c);
          if(!s.metadata.fromCache&&this.loaded.size===COLS.length){clearTimeout(timer);UI.netNote=''}
          if(this.loaded.size===COLS.length){this.ready=true;snapRender()}},
        e=>{clearTimeout(timer);this.loaded.add(c);this.ready=true;UI.netNote='Some classroom data could not be loaded ('+esc(e&&e.code)+').';render()}));
    }else{this.mode='demo';let s=null;try{s=JSON.parse(localStorage.getItem('gaja-lms-demo-v2')||'null')}catch(e){}
      this.D=s||demoSeed();if(!this.D.comments){const seed=demoSeed();this.D.comments=seed.comments}COLS.forEach(c=>{if(!this.D[c])this.D[c]={}});this.ready=true;}
  },
  save(){if(this.mode==='demo')try{localStorage.setItem('gaja-lms-demo-v2',JSON.stringify(this.D))}catch(e){toast('⚠️ This device is out of storage — large files may not be kept.')}},
  async write(op,col,id,data){
    if(this.mode==='demo'){const C=this.D[col];
      if(op==='set')C[id]=JSON.parse(JSON.stringify(data));else if(op==='update')C[id]=Object.assign({},C[id],JSON.parse(JSON.stringify(data)));else delete C[id];
      this.save();render();return true;}
    if(this.readonly){toast('You can view this classroom but not change it.');return false}
    try{const ref=this.db.doc(col+'/'+id);if(op==='set')await ref.set(data);else if(op==='update')await ref.update(data);else await ref.delete();return true}
    catch(e){if(e&&e.code==='invalid_argument'&&op!=='delete'&&/permission|level|allowed|denied|write/i.test(e.message||'')){this.readonly=true;render()}
      toast('⚠️ Could not save: '+esc((e&&(e.message||e.code))||'unknown error'));return false}},
  set(c,i,d){return this.write('set',c,i,d)},update(c,i,d){return this.write('update',c,i,d)},del(c,i){return this.write('delete',c,i)},
  async upload(file){
    if(this.mode==='live'){if(!this.assets)throw new Error('File uploads are not enabled for your access level.');
      const r=await this.assets.upload(file);return Object.assign({id:r.id,url:r.url,name:file.name,size:file.size,type:file.type||r.contentType},r.path?{path:r.path}:{})}
    if(file.size>1.5e6)return{name:file.name,size:file.size,type:file.type,url:'',note:'demo: not stored (over 1.5 MB)'};
    const url=await new Promise((res,rej)=>{const fr=new FileReader();fr.onload=()=>res(fr.result);fr.onerror=rej;fr.readAsDataURL(file)});
    return{name:file.name,size:file.size,type:file.type,url}}
};
const D=()=>Store.D;
const fileUrl=f=>f.url||(f.id?'/_blob/'+f.id:'');

/* ---------------- grading maths ---------------- */
function schemeOf(a){return D().schemes[a&&a.schemeId]||Object.values(D().schemes)[0]||{name:'Points',type:'points',max:100,outOf:100,bands:[],passPct:60}}
function computePct(s,input){ // input: {points} | {scores:{cid:n}} | {complete:bool}
  if(s.type==='rubric'){let tw=0,acc=0;(s.criteria||[]).forEach(c=>{const v=+((input.scores||{})[c.id]);const w=+c.weight||1;tw+=w;if(!isNaN(v))acc+=w*Math.max(0,Math.min(v,c.max))/c.max});return tw?acc/tw*100:0}
  if(s.type==='complete')return input.complete?100:0;
  const mx=+s.max||100;return Math.max(0,Math.min(+input.points||0,mx))/mx*100}
function display(s,pct){if(pct==null||isNaN(pct))return{val:'—',label:'',pass:null};
  const out=s.outOf||100,dec=s.decimals!=null?s.decimals:(out<=10?1:0);
  const b=(s.bands||[]).slice().sort((x,y)=>y.min-x.min).find(x=>pct>=x.min);
  const val=s.type==='complete'?(pct>=100?'✓':'✗'):(Math.round(pct/100*out*Math.pow(10,dec))/Math.pow(10,dec)).toFixed(dec)+' / '+out;
  return{val,label:b?b.label:'',pass:pct>=(s.passPct!=null?s.passPct:60)}}
function finalPct(sub,a){if(!sub||!sub.grade)return null;let p=+sub.grade.pct;if(sub.late&&a&&a.latePenalty&&!sub.grade.penaltyApplied)p=p*(1-a.latePenalty/100);return Math.round(p*10)/10}

/* ---------------- helpers ---------------- */
const L=()=>(window.gajaLang&&gajaLang())||undefined;
const fmt=iso=>{if(!iso)return'—';const t=new Date(iso);return t.toLocaleDateString(L(),{day:'numeric',month:'short'})+' '+t.toLocaleTimeString(L(),{hour:'2-digit',minute:'2-digit'})};
const fmtD=iso=>iso?new Date(iso).toLocaleDateString(L(),{weekday:'short',day:'numeric',month:'short'}):'—';
function dueLabel(iso){const ms=new Date(iso)-now(),dd=Math.round(ms/DAY);if(ms<0)return dd===0?'due today (passed)':('was due '+(-dd)+' day'+(-dd===1?'':'s')+' ago');if(ms<DAY)return'due in '+Math.max(1,Math.round(ms/36e5))+' h';return'due in '+dd+' day'+(dd===1?'':'s')}
const nameOf=id=>{const m=D().members[id];return m?m.name:(id===UI.uid&&UI.myName)||'Someone'};
const inst=()=>D().institutes[(me()&&me().instituteId)||Object.keys(D().institutes)[0]]||{name:'Your institute'};
const instId=()=>(me()&&me().instituteId)||Object.keys(D().institutes)[0];
function me(){const m=D().members[UI.uid];if(m)return m;if(Store.mode==='live'&&UI.canEdit)return{name:UI.myName||'Editor',role:'admin',instituteId:Object.keys(D().institutes)[0],classIds:[],virtual:true};return null}
function role(){return UI.preview||(me()&&me().role)||'student'}
function classesFor(r){const m=me(),all=Object.entries(D().classes).filter(([,c])=>c.instituteId===instId());
  if(r==='admin')return all;
  if(r==='teacher'){const mine=all.filter(([id,c])=>(c.teacherIds||[]).includes(UI.uid));return mine.length||!m||m.role==='teacher'?mine:all}
  const mine=all.filter(([id])=>m&&(m.classIds||[]).includes(id));return mine.length||(m&&m.role==='student')?mine:all}
function studentsOf(cid){return Object.entries(D().members).filter(([,m])=>m.role==='student'&&(m.classIds||[]).includes(cid)).sort((a,b)=>a[1].name.localeCompare(b[1].name))}
function assignmentsOf(cid,forStudent){return Object.entries(D().assignments).filter(([,a])=>a.classId===cid&&(!forStudent||(a.status==='published'&&new Date(a.openAt||0)<=now()))).sort((a,b)=>new Date(a[1].dueAt)-new Date(b[1].dueAt))}
const subOf=(aid,mid)=>D().submissions[aid+'_'+mid];
function subState(a,s){if(s&&s.status==='graded')return['graded','Graded','ok'];if(s&&s.status==='revise')return['revise','Revise & resubmit','warn'];if(s)return[s.late?'late':'submitted',s.late?'Submitted late':'Submitted','info'];return new Date(a.dueAt)<now()?['missing','Missing','bad']:['todo','To do','mute']}
function attendanceStats(mid,cid){let n=0,p=0;Object.values(D().attendance).forEach(r=>{if(cid&&r.classId!==cid)return;const v=(r.marks||{})[mid];if(!v)return;n++;if(v==='P'||v==='E')p++;else if(v==='L')p+=.5});return{n,pct:n?Math.round(p/n*100):null}}
function classAvg(cid){const v=[];assignmentsOf(cid).forEach(([aid,a])=>studentsOf(cid).forEach(([mid])=>{const s=subOf(aid,mid);const p=finalPct(s,a);if(p!=null)v.push(p)}));return v.length?Math.round(v.reduce((x,y)=>x+y,0)/v.length):null}
function studentAvg(mid,cid){const v=[];Object.entries(D().assignments).forEach(([aid,a])=>{if(cid&&a.classId!==cid)return;const p=finalPct(subOf(aid,mid),a);if(p!=null)v.push(p)});return v.length?Math.round(v.reduce((x,y)=>x+y,0)/v.length):null}
const defScheme=()=>D().schemes[inst().defaultSchemeId]||Object.values(D().schemes)[0];
const ICON={Homework:'✎','Speaking task':'🎙',Project:'◆',Quiz:'?',Reading:'📖',lesson:'▶',link:'↗',file:'📎',note:'✎'};
const pl=(n,w)=>n+' '+w+(n===1?'':'s');
const status=(t,c)=>`<span class="status ${c}">${esc(t)}</span>`;
const tabsHtml=(tabs,cur,key='tab')=>`<div class="lmstabs" role="group" aria-label="Sections">${tabs.map(([k,t,n])=>`<button data-set="${key}:${k}" aria-current="${k===cur}">${esc(t)}${n?`<span class="n">${n}</span>`:''}</button>`).join('')}</div>`;
const item=(ic,icCls,title,sub,right,go)=>`<button class="item${go?'':' static'}" ${go?`data-go="${go}"`:''}><span class="ic ${icCls}">${ic}</span><span><span class="ttl">${title}</span><span class="sub">${sub}</span></span><span>${right||''}${go?' <span class="go">Open</span>':''}</span></button>`;

/* ---------------- UI state ---------------- */
const UI={uid:null,preview:null,view:'dash',classId:null,tab:'stream',aid:null,mid:null,netNote:'',canEdit:false,myName:''};
function snapRender(){if(UI.dirty||modalEl){UI.pendingRender=true;return}render()}
function go(spec){UI.dirty=false;spec.split(',').forEach(p=>{const [k,v]=p.split(':');UI[k]=v==='null'?null:v});window.scrollTo({top:0});render()}

/* ---------------- top bar (identity / demo switch) ---------------- */
function topBar(){
  const r=role();
  if(Store.mode==='demo'){
    const opts=Object.entries(D().members).sort((a,b)=>({admin:0,teacher:1,student:2}[a[1].role]-{admin:0,teacher:1,student:2}[b[1].role])).map(([id,m])=>`<option value="${id}" ${id===UI.uid?'selected':''}>${esc(m.name)} — ${m.role}</option>`).join('');
    return`<div class="lmsbar"><div class="wrap"><b>Demo classroom</b><span class="lb-long">Changes are saved on this device only. Switch person to see each dashboard:</span>
<label class="lb-who"><span class="sr">Demo classroom — view as</span><select id="persona">${opts}</select></label><button class="btn btn-secondary btn-sm" id="resetDemo"><span class="lb-full">Reset demo data</span><span class="lb-short">↺ Reset</span></button></div></div>`}
  const pv=UI.canEdit?`<label>Preview as <select id="previewAs"><option value="">My role (${esc(me()?me().role:'—')})</option><option value="admin" ${UI.preview==='admin'?'selected':''}>Institute admin</option><option value="teacher" ${UI.preview==='teacher'?'selected':''}>Teacher</option><option value="student" ${UI.preview==='student'?'selected':''}>Student</option></select></label>`:'';
  return`<div class="lmsbar"><div class="wrap"><b>${esc(inst().name||'Tomolo Classroom')}</b><span>Signed in as ${esc(me()?nameOf(UI.uid):(UI.myEmail||UI.myName||'you'))}${me()?' · '+esc(r):' · not in a class yet'}</span>${pv}${Store.cloud?'<button class="btn btn-secondary btn-sm" id="signOut">Sign out</button>':''}${UI.netNote?`<span style="color:var(--red);font-weight:700">${UI.netNote}</span>`:''}</div></div>`}

function header(title,sub,actions,tabs){return`<div class="lmshead"><div class="wrap"><div><div class="crumbs">${crumbs()}</div><h1>${title}</h1>${sub?`<p class="muted" style="margin:8px 0 0">${sub}</p>`:''}${tabs||''}</div><div class="btnrow" style="padding-bottom:${tabs?'18px':'26px'}">${actions||''}</div></div></div>`}
function crumbs(){const c=[`<a href="#" data-go="view:dash,classId:null,aid:null,mid:null">${{student:'My dashboard',teacher:'Teacher workspace',admin:'Institute admin'}[role()]}</a>`];
  if(UI.classId&&D().classes[UI.classId]&&UI.view!=='dash')c.push(`<a href="#" data-go="view:class,aid:null,mid:null">${esc(D().classes[UI.classId].name)}</a>`);
  if(UI.view==='assignment'||UI.view==='grade'){const a=D().assignments[UI.aid];if(a)c.push(UI.view==='grade'?`<a href="#" data-go="view:assignment,mid:null">${esc(a.title)}</a>`:esc(a.title))}
  return c.join(' / ')}

/* ================= STUDENT ================= */
function studentDash(){
  const m=me(),cls=classesFor('student');let due=[],graded=[];
  cls.forEach(([cid,c])=>assignmentsOf(cid,true).forEach(([aid,a])=>{const s=subOf(aid,UI.uid);const st=subState(a,s);if(st[0]==='todo'||st[0]==='missing'||st[0]==='revise')due.push([aid,a,c,st]);if(st[0]==='graded')graded.push([aid,a,c,s])}));
  due.sort((x,y)=>new Date(x[1].dueAt)-new Date(y[1].dueAt));graded.sort((x,y)=>new Date(y[3].grade.at)-new Date(x[3].grade.at));
  const avg=studentAvg(UI.uid),att=attendanceStats(UI.uid),sch=defScheme();const g=m&&m.gaja;
  const posts=Object.entries(D().posts).filter(([,p])=>p.instituteId===instId()&&(!p.classId||cls.some(([id])=>id===p.classId))).sort((a,b)=>new Date(b[1].at)-new Date(a[1].at)).slice(0,4);
  const first=(m&&m.name||'').replace(/^(Prof\.|Mtra\.)\s*/,'').split(' ')[0];
  let h=header(`¡Hola, ${esc(first||'student')}! 안녕하세요!`,`${esc(inst().programme||inst().name)}${inst().free?' · <span class="badge-free">FREE PROGRAMME</span>':''}`,`<a class="btn btn-primary" href="lesson.html">Continue Tomolo lesson <span class="arr">→</span></a>`);
  h+=`<div class="wrap lmsbody"><div class="kpis"><div><span class="tag pink">Homework to do</span><div class="kpi">${due.length}</div><div class="note">${due.length?'Next: '+esc(dueLabel(due[0][1].dueAt)):'All caught up'}</div></div><div><span class="tag gold">Average grade</span><div class="kpi">${avg==null?'—':display(sch,avg).val}</div><div class="note">${avg==null?'No grades yet':esc(display(sch,avg).label)+' · '+avg+'%'}</div></div><div><span class="tag jade">Attendance</span><div class="kpi">${att.pct==null?'—':att.pct+'%'}</div><div class="note">${pl(att.n,'class').replace('classs','classes')} recorded · 80% needed</div></div><div><span class="tag navy">Tomolo course</span><div class="kpi">${g?g.done+'<small> / '+g.total+'</small>':'—'}</div><div class="note">lessons completed</div></div></div>
<div class="split"><div>
<div class="block"><h2 class="bh">Homework &amp; tasks <small>${due.length} open</small></h2>${due.length?due.map(([aid,a,c,st])=>item(ICON[a.type]||'✎',st[0]==='missing'?'pink':'',esc(a.title),`${esc(c.name)} · ${dueLabel(a.dueAt)}`,status(st[1],st[2]),`view:assignment,classId:${a.classId},aid:${aid}`)).join(''):'<div class="empty">Nothing to do — 잘했어요! 🎉</div>'}</div>
<div class="block"><h2 class="bh">My classes</h2>${cls.length?cls.map(([cid,c])=>item('반','',esc(c.name),`${esc(c.level)} · ${esc(c.schedule)}`,'',`view:class,classId:${cid},tab:stream`)).join(''):`<div class="empty">You are not in a class yet. <button class="btn btn-primary btn-sm" data-go="view:join">Join a class</button></div>`}</div>
<div class="block"><h2 class="bh">Recent grades</h2>${graded.slice(0,5).map(([aid,a,c,s])=>{const sc=schemeOf(a),dsp=display(sc,finalPct(s,a));return item('✓','jade',esc(a.title),`${esc(c.name)} · ${esc(sc.name)}`,`<span class="pct">${dsp.val}</span> <span class="note">${esc(dsp.label)}</span>`,`view:assignment,classId:${a.classId},aid:${aid}`)}).join('')||'<div class="empty">No grades yet.</div>'}</div>
</div><div>
${weekAgenda(due)}
<div class="block"><h2 class="bh">Announcements</h2>${posts.map(([,p])=>`<div class="post"><span class="tag">${p.classId?esc((D().classes[p.classId]||{}).name):'Whole institute'} · ${fmtD(p.at)}</span><h3 style="margin-top:8px" data-h4>${esc(p.title)}</h3><p style="margin:0" class="muted" data-noi18n>${esc(p.body)}</p><p class="note" style="margin:8px 0 0">— ${esc(nameOf(p.by))}</p></div>`).join('')||'<div class="empty">No announcements.</div>'}</div>
<div class="block"><h2 class="bh">Continue learning</h2><div class="post" style="border-left-color:var(--gold)"><span class="tag gold">Self-study · Tomolo video course</span><h3 style="margin-top:8px" data-h4>${g?esc(g.course.replace('-',' ').replace(/\b\w/g,x=>x.toUpperCase())):'Korean Beginner 1'}</h3><div class="bar" style="margin:10px 0"><i style="width:${g?Math.round(g.done/g.total*100):0}%"></i></div><p class="note">Watching 80% of a lesson counts as attendance.</p><a class="btn btn-primary btn-sm" href="lesson.html">Open next lesson <span class="arr">→</span></a></div>
<div class="dalbi-say" style="margin-top:24px;grid-template-columns:80px 1fr"><img src="img/dalbi-wave.webp" alt="" style="width:80px"><div class="bubble">${due.length?`You have ${due.length} task${due.length>1?'s':''} open. 화이팅!`:'All homework done. 최고예요!'}</div></div></div></div></div>`;
  return h}

function studentClass(){
  const c=D().classes[UI.classId];if(!c)return studentDash();
  const as=assignmentsOf(UI.classId,true),open=as.filter(([aid,a])=>['todo','missing','revise'].includes(subState(a,subOf(aid,UI.uid))[0])).length;
  const tabs=[['stream','Stream'],['materials','Materials'],['homework','Homework',open],['grades','My grades'],['attendance','Attendance']];
  let h=header(esc(c.name),`${esc(c.level)} · ${esc(c.schedule)} · Teacher: ${esc((c.teacherIds||[]).map(nameOf).join(', '))}`,'',tabsHtml(tabs,UI.tab));
  h+='<div class="wrap lmsbody">';
  if(UI.tab==='stream')h+=streamHtml(false);
  if(UI.tab==='materials')h+=materialsHtml(false);
  if(UI.tab==='homework')h+=`<div class="block"><h2 class="bh">Homework &amp; tasks</h2>${as.map(([aid,a])=>{const st=subState(a,subOf(aid,UI.uid));return item(ICON[a.type]||'✎',st[0]==='missing'?'pink':st[0]==='graded'?'jade':'',esc(a.title),`${esc(a.type)} · ${dueLabel(a.dueAt)} · ${esc(schemeOf(a).name)}`,status(st[1],st[2]),`view:assignment,aid:${aid}`)}).join('')||'<div class="empty">No homework yet.</div>'}</div>`;
  if(UI.tab==='grades'){const sch=defScheme();const avg=studentAvg(UI.uid,UI.classId);
    h+=`<div class="block"><h2 class="bh">My grades in ${esc(c.name)} <small>Average: ${avg==null?'—':display(sch,avg).val+' · '+esc(display(sch,avg).label)}</small></h2><div class="tablewrap" tabindex="0" role="region" aria-label="Table — scroll sideways for more"><table class="t"><thead><tr><th>Task</th><th>Mark scheme</th><th>Status</th><th>Grade</th><th><span class="sr">Open</span></th></tr></thead><tbody>${as.map(([aid,a])=>{const s=subOf(aid,UI.uid),st=subState(a,s),sc=schemeOf(a),p=finalPct(s,a),dd=display(sc,p);return`<tr class="clickrow" data-go="view:assignment,aid:${aid}"><td><b>${esc(a.title)}</b></td><td>${esc(sc.name)}</td><td>${status(st[1],st[2])}</td><td><b>${dd.val}</b> <span class="note">${esc(dd.label)}</span></td><td><a href="#" data-go="view:assignment,aid:${aid}">Open</a></td></tr>`}).join('')}</tbody></table></div></div>`}
  if(UI.tab==='attendance'){const rows=Object.values(D().attendance).filter(r=>r.classId===UI.classId&&(r.marks||{})[UI.uid]).sort((a,b)=>b.date.localeCompare(a.date));const st=attendanceStats(UI.uid,UI.classId);const L={P:['Present','ok'],L:['Late','warn'],A:['Absent','bad'],E:['Excused','info']};
    h+=`<div class="kpis" style="grid-template-columns:repeat(2,1fr)"><div><span class="tag jade">Attendance</span><div class="kpi">${st.pct==null?'—':st.pct+'%'}</div></div><div><span class="tag">Classes recorded</span><div class="kpi">${st.n}</div></div></div><div class="block"><h2 class="bh">Register</h2>${rows.map(r=>item('📅','mute',fmtD(r.date+'T12:00'),'Taken by '+esc(nameOf(r.by)),status(...L[r.marks[UI.uid]]))).join('')||'<div class="empty">No attendance taken yet.</div>'}</div>`}
  return h+'</div>'}

function acceptFor(ft){return{any:'','docs-images':'.pdf,.doc,.docx,.ppt,.pptx,.txt,image/*',docs:'.pdf,.doc,.docx,.ppt,.pptx,.txt',images:'image/*',media:'audio/*,video/*'}[ft]||''}
const FT_LABEL={any:'Any file','docs-images':'Documents or images',docs:'Documents (PDF, Word, PowerPoint)',images:'Images',media:'Audio or video'};
function assignmentInfo(a){const sc=schemeOf(a);
  return`<div class="cols c4" style="gap:20px;margin:22px 0 30px"><div class="info"><span class="tag">Due</span><p class="infov">${fmt(a.dueAt)}</p><p class="note">${dueLabel(a.dueAt)}</p></div>
<div class="info"><span class="tag">Hand in as</span><p class="infov">${(a.submitTypes||[]).map(t=>({text:'Written answer',file:'File upload',link:'Link'})[t]).join(' · ')}</p><p class="note">${(a.submitTypes||[]).includes('file')?esc(FT_LABEL[a.fileTypes]||'Any file')+' · up to '+a.maxFiles+' file'+(a.maxFiles>1?'s':''):''}</p></div>
<div class="info"><span class="tag">Late work</span><p class="infov">${a.allowLate?'Accepted':'Not accepted'}</p><p class="note">${a.allowLate?`Up to ${a.lateDays||0} days late · ${a.latePenalty?'−'+a.latePenalty+'%':'no penalty'}`:'Submit before the due time'}${a.allowResubmit?' · resubmission allowed':''}</p></div>
<div class="info"><span class="tag gold">Graded with</span><p class="infov">${esc(sc.name)}</p><p class="note">${sc.type==='rubric'?(sc.criteria||[]).map(c=>esc(c.name)+' '+c.weight+'%').join(' · '):esc(sc.desc||'')}</p></div></div>`}

function studentAssignment(){
  const a=D().assignments[UI.aid];if(!a)return studentDash();
  const s=subOf(UI.aid,UI.uid),st=subState(a,s),sc=schemeOf(a);
  const lateLimit=new Date(a.dueAt).getTime()+(a.allowLate?(+a.lateDays||0)*DAY:0);
  const canSubmit=(!s||s.status==='revise'||(a.allowResubmit&&s.status!=='graded'))&&now()<=lateLimit;
  const mats=(a.materialIds||[]).map(id=>D().materials[id]).filter(Boolean);
  let h=header(esc(a.title),`${esc(a.type)} · ${esc((D().classes[a.classId]||{}).name)} · set by ${esc(nameOf(a.by))}`,status(st[1],st[2]));
  h+=`<div class="wrap lmsbody narrow" style="max-width:980px">${assignmentInfo(a)}
<div class="block"><h2 class="bh">Instructions</h2><div class="post" data-noi18n style="white-space:pre-wrap">${esc(a.instructions)||'—'}</div>${mats.length?`<p style="margin-top:14px"><b>Materials:</b> ${mats.map(m=>m.url?`<a href="${esc(m.url)}" target="_blank" rel="noopener">${esc(m.title)}</a>`:esc(m.title)).join(' · ')}</p>`:''}</div>`;
  if(s&&s.grade&&(s.status==='graded'||s.status==='revise')){const p=finalPct(s,a),dd=display(sc,p);
    h+=`<div class="block"><h2 class="bh">Your grade</h2><div class="post" style="border-left-color:${dd.pass?'var(--jade)':'var(--red)'}"><div style="display:flex;gap:24px;align-items:center;flex-wrap:wrap"><div class="kpi">${dd.val}</div><div><b style="font-size:18px">${esc(dd.label)}</b><br><span class="note">${dd.pass?'Passed':'Below the pass mark'} · ${p}%${s.late&&a.latePenalty?' · includes −'+a.latePenalty+'% late penalty':''}</span></div></div>
${sc.type==='rubric'?`<table class="t" style="margin-top:16px"><thead><tr><th>Criterion</th><th>Weight</th><th>Score</th></tr></thead><tbody>${(sc.criteria||[]).map(c=>{const v=(s.grade.scores||{})[c.id];const lv=(sc.levels||[]).find(l=>l.v==v);return`<tr><td>${esc(c.name)}</td><td>${c.weight}%</td><td><b>${v==null?'—':v+' / '+c.max}</b> ${lv?'<span class="note">'+esc(lv.label)+'</span>':''}</td></tr>`}).join('')}</tbody></table>`:''}
${s.grade.feedback?`<p style="margin:16px 0 0"><b>Feedback from</b> <b data-noi18n>${esc(nameOf(s.grade.by))}</b>: <span data-noi18n>${esc(s.grade.feedback)}</span></p>`:''}</div></div>`}
  if(s)h+=`<div class="block"><h2 class="bh">Your submission <small>${fmt(s.submittedAt)}${s.late?' · late':''}</small></h2><div class="post" data-noi18n>${s.text?`<p style="white-space:pre-wrap" class="ko">${esc(s.text)}</p>`:''}${s.link?`<p><a href="${esc(s.link)}" target="_blank" rel="noopener">${esc(s.link)}</a></p>`:''}${filesHtml(s.files)}</div></div>`;
  if(canSubmit){const T=a.submitTypes||[];
    h+=`<div class="block"><h2 class="bh">${s?'Submit again':'Hand in your work'}</h2><form id="subForm" class="post" style="border-left-color:var(--action)">
${T.includes('text')?`<div class="field"><label class="f" for="sText">Your answer</label><textarea class="inp ko" id="sText" name="text" placeholder="Write here… 여기에 쓰세요">${esc(s?s.text:'')}</textarea></div>`:''}
${T.includes('link')?`<div class="field"><label class="f" for="sLink">Link (Google Slides, Drive, YouTube…)</label><input class="inp" id="sLink" name="link" type="url" placeholder="https://" value="${esc(s?s.link:'')}"></div>`:''}
${T.includes('file')?`<div class="field"><label class="f" for="sFile"><span>Upload file${a.maxFiles>1?'s':''}</span> — <span>${esc(FT_LABEL[a.fileTypes]||'Any file')}</span> · <span>up to ${a.maxFiles} file${a.maxFiles>1?'s':''}</span></label><input class="inp" id="sFile" name="files" type="file" ${a.maxFiles>1?'multiple':''} accept="${acceptFor(a.fileTypes)}" style="padding:10px"><div class="hint">Max 20 MB per file.${s&&s.files&&s.files.length?' Choosing new files replaces your previous files.':''}</div></div>`:''}
${new Date(a.dueAt)<now()?`<div class="callout pink" style="margin-bottom:16px">The due time has passed. This will be marked late${a.latePenalty?' (−'+a.latePenalty+'%)':''}.</div>`:''}
<button class="btn btn-primary btn-lg" type="submit">${s?'Submit again':'Submit homework'} <span class="arr">→</span></button></form></div>`}
  else if(!s)h+=`<div class="empty">This task is closed. Use a private comment below if you need more time.</div>`;
  h+=commentsHtml(UI.aid,UI.uid,false);
  return h+'</div>'}
function filesHtml(f){return f&&f.length?`<div class="files">${f.map(x=>{if(x.path)return`<a class="file" href="#" data-sbpath="${esc(x.path)}">${esc(x.name)}</a>`;const u=fileUrl(x);return u?`<a class="file" href="${esc(u)}" target="_blank" rel="noopener" download="${esc(x.name)}">${esc(x.name)}</a>`:`<span class="file" title="${esc(x.note||'example file')}">${esc(x.name)}</span>`}).join('')}</div>`:''}

async function submitHomework(form){UI.dirty=false;
  const a=D().assignments[UI.aid];const prev=subOf(UI.aid,UI.uid);const btn=form.querySelector('[type=submit]');
  const text=(form.text&&form.text.value.trim())||'',link=(form.link&&form.link.value.trim())||'';const fl=form.files?[...form.files.files]:[];
  if(!text&&!link&&!fl.length&&!(prev&&prev.files&&prev.files.length)){toast('Add your answer, a link or a file first.');return}
  if(fl.length>(a.maxFiles||1)){toast('You can upload up to '+a.maxFiles+' file(s).');return}
  if(fl.some(f=>f.size>20*1024*1024)){toast('Each file must be under 20 MB.');return}
  btn.disabled=true;btn.textContent='Uploading…';
  try{let files=prev&&!fl.length?prev.files||[]:[];if(fl.length){files=[];for(const f of fl)files.push(await Store.upload(f))}
    const late=now()>new Date(a.dueAt).getTime();const hist=(prev&&prev.history||[]).concat(prev?[{at:prev.submittedAt,text:prev.text,files:prev.files}]:[]).slice(-5);
    const ok=await Store.set('submissions',UI.aid+'_'+UI.uid,{assignmentId:UI.aid,classId:a.classId,memberId:UI.uid,text,link,files,submittedAt:new Date().toISOString(),late,status:'submitted',history:hist});
    if(ok)toast('✅ Homework submitted'+(late?' (late)':'')+'. 수고했어요!');
  }catch(e){toast('⚠️ Upload failed: '+esc(e.message||e))}finally{btn.disabled=false}
  render()}

/* ================= SHARED: stream & materials ================= */
function streamHtml(teacher){
  const posts=Object.entries(D().posts).filter(([,p])=>p.classId===UI.classId||(!p.classId&&p.instituteId===instId())).sort((a,b)=>new Date(b[1].at)-new Date(a[1].at));
  return`<div class="split"><div class="block"><h2 class="bh">Announcements</h2>${posts.map(([pid,p])=>`<div class="post"><span class="tag">${p.classId?'This class':'Whole institute'} · ${fmt(p.at)}</span><h3 style="margin-top:8px" data-h4>${esc(p.title)}</h3><p class="muted" data-noi18n style="margin:0;white-space:pre-wrap">${esc(p.body)}</p><p class="note" style="margin:8px 0 0">— ${esc(nameOf(p.by))}${teacher&&p.by===UI.uid?` · <a href="#" data-del="posts:${pid}">Delete</a>`:''}</p></div>`).join('')||'<div class="empty">No announcements yet.</div>'}</div>
<div>${teacher?`<div class="block"><h2 class="bh">Post an announcement</h2><form id="postForm" class="post" style="border-left-color:var(--action)"><div class="field"><label class="f" for="pT">Title</label><input class="inp" id="pT" name="title" required></div><div class="field"><label class="f" for="pB">Message</label><textarea class="inp" id="pB" name="body" required></textarea></div><button class="btn btn-primary">Post to class <span class="arr">→</span></button></form></div>`:''}
<div class="block"><h2 class="bh">Upcoming</h2>${assignmentsOf(UI.classId,true).filter(([,a])=>new Date(a.dueAt)>now()).slice(0,4).map(([aid,a])=>item(ICON[a.type]||'✎','',esc(a.title),dueLabel(a.dueAt),'',`view:assignment,aid:${aid}`)).join('')||'<div class="empty">Nothing due soon.</div>'}</div></div></div>`}

function materialsHtml(teacher){
  const ms=Object.entries(D().materials).filter(([,m])=>m.classId===UI.classId).sort((a,b)=>(a[1].week-b[1].week)||new Date(a[1].at)-new Date(b[1].at));
  const weeks=[...new Set(ms.map(([,m])=>m.week||0))];
  const one=([id,m])=>{const u=m.fileId?'/_blob/'+m.fileId:m.url;const k={lesson:'Tomolo lesson',link:'Link',file:'File',note:'Note'}[m.kind];
    return`<div class="item static"><span class="ic ${m.kind==='lesson'?'pink':m.kind==='note'?'gold':''}">${ICON[m.kind]||'•'}</span><span><span class="ttl">${esc(m.title)}</span><span class="sub">${k} · added ${fmtD(m.at)}${m.desc?' — '+esc(m.desc):''}</span></span><span class="btnrow">${u?`<a class="btn btn-secondary btn-sm" href="${esc(u)}" target="_blank" rel="noopener" ${m.kind==='file'?`download="${esc(m.fileName||m.title)}"`:''}>${m.kind==='lesson'?'Watch':m.kind==='file'?'Download':'Open'} <span class="arr">→</span></a>`:''}${teacher?`<a href="#" data-del="materials:${id}">Remove</a>`:''}</span></div>`};
  let h=teacher?`<div class="btnrow" style="margin-bottom:22px"><button class="btn btn-primary" data-modal="material">+ Add material</button><span class="note">Upload files, add links, attach Tomolo lessons or write a note. Students see them grouped by week.</span></div>`:'';
  h+=weeks.map(w=>`<div class="block"><h2 class="bh">Week ${w}</h2>${ms.filter(([,m])=>(m.week||0)===w).map(one).join('')}</div>`).join('')||'<div class="empty">No materials shared yet.</div>';
  return h}

/* ================= TEACHER ================= */
function atRisk(cls){const out=[];cls.forEach(([cid,c])=>studentsOf(cid).forEach(([mid,m])=>{const r=[];const at=attendanceStats(mid,cid),av=studentAvg(mid,cid);
  const miss=assignmentsOf(cid,true).filter(([aid,a])=>subState(a,subOf(aid,mid))[0]==='missing').length;
  if(at.pct!=null&&at.pct<80)r.push('attendance '+at.pct+'%');if(av!=null&&av<60)r.push('average '+av+'%');if(miss)r.push(miss+' missing');
  if(r.length)out.push([mid,m,cid,c,r,(at.pct!=null&&at.pct<80?2:0)+(av!=null&&av<60?2:0)+miss])}));return out.sort((x,y)=>y[5]-x[5])}
function teacherDash(){
  const cls=classesFor('teacher');let toGrade=[],stud=new Set(),upcoming=[];
  cls.forEach(([cid,c])=>{studentsOf(cid).forEach(([mid])=>stud.add(mid));assignmentsOf(cid).forEach(([aid,a])=>{if(a.status==='published'&&new Date(a.dueAt)>now())upcoming.push([aid,a,c]);
    Object.entries(D().submissions).forEach(([sid,s])=>{if(s.assignmentId===aid&&s.status==='submitted')toGrade.push([aid,a,c,s])})})});
  toGrade.sort((x,y)=>new Date(x[3].submittedAt)-new Date(y[3].submittedAt));
  const m=me();let h=header(`${esc(m?m.name:'Teacher')}`,`Teacher workspace · ${esc(inst().name)}`,`<button class="btn btn-primary" data-modal="assignment">+ New assignment</button><button class="btn btn-secondary" data-go="view:schemes">Mark schemes</button>`);
  h+=`<div class="wrap lmsbody"><div class="kpis"><div><span class="tag navy">My classes</span><div class="kpi">${cls.length}</div></div><div><span class="tag">Students</span><div class="kpi">${stud.size}</div></div><div><span class="tag pink">To grade</span><div class="kpi">${toGrade.length}</div></div><div><span class="tag gold">Due this week</span><div class="kpi">${upcoming.filter(([,a])=>new Date(a.dueAt)-now()<7*DAY).length}</div></div></div>
<div class="split"><div><div class="block"><h2 class="bh">Waiting to be graded <small>oldest first</small></h2>${toGrade.slice(0,8).map(([aid,a,c,s])=>item(ICON[a.type]||'✎','pink',esc(nameOf(s.memberId))+' — '+esc(a.title),`${esc(c.name)} · submitted ${fmt(s.submittedAt)}${s.late?' · late':''}`,'',`view:grade,classId:${a.classId},aid:${aid},mid:${s.memberId}`)).join('')||'<div class="empty">All caught up! 🎉</div>'}</div>
<div class="block"><h2 class="bh">Needs your attention <small>attendance below 80%, average below 60% or missing work</small></h2>${(()=>{const r=atRisk(cls);return r.slice(0,6).map(([mid,m,cid,c,why])=>item(esc((m.name||'?').trim()[0]),'gold',esc(m.name),esc(c.name)+' · '+why.map(esc).join(' · '),'',`view:class,classId:${cid},tab:gradebook`)).join('')||'<div class="empty">Every student is on track. 👏</div>'})()}</div>
<div class="block"><h2 class="bh">My classes</h2>${cls.map(([cid,c])=>item('반','',esc(c.name),`${esc(c.level)} · ${pl(studentsOf(cid).length,'student')} · code <span class="kbd">${esc(c.code)}</span>`,'',`view:class,classId:${cid},tab:assignments`)).join('')||'<div class="empty">No classes yet — ask your institute admin to add you to a class.</div>'}</div></div>
<div><div class="block"><h2 class="bh">Coming up</h2>${upcoming.sort((x,y)=>new Date(x[1].dueAt)-new Date(y[1].dueAt)).slice(0,6).map(([aid,a,c])=>{const n=Object.values(D().submissions).filter(s=>s.assignmentId===aid).length;return item(ICON[a.type]||'✎','',esc(a.title),`${esc(c.name)} · ${dueLabel(a.dueAt)} · ${n}/${studentsOf(a.classId).length} handed in`,'',`view:assignment,classId:${a.classId},aid:${aid}`)}).join('')||'<div class="empty">Nothing due.</div>'}</div>
<div class="dalbi-say" style="grid-template-columns:80px 1fr"><img src="img/dalbi-teacher.webp" alt="" style="width:80px"><div class="bubble">${toGrade.length?toGrade.length+(toGrade.length===1?' submission is':' submissions are')+' waiting for you, 선생님!':'Everything is graded. 수고하셨습니다!'}</div></div></div></div></div>`;
  return h}

function teacherClass(){
  const c=D().classes[UI.classId];if(!c)return teacherDash();
  const as=assignmentsOf(UI.classId),pend=Object.values(D().submissions).filter(s=>s.classId===UI.classId&&s.status==='submitted').length;
  const tabs=[['stream','Stream'],['materials','Materials'],['assignments','Assignments',pend],['attendance','Attendance'],['gradebook','Gradebook'],['students','Students']];
  let h=header(esc(c.name),`${esc(c.level)} · ${esc(c.schedule)} · class code <span class="kbd">${esc(c.code)}</span>`,`<button class="btn btn-primary" data-modal="assignment">+ New assignment</button>`,tabsHtml(tabs,UI.tab));
  h+='<div class="wrap lmsbody">';
  if(UI.tab==='stream')h+=streamHtml(true);
  if(UI.tab==='materials')h+=materialsHtml(true);
  if(UI.tab==='assignments')h+=`<div class="block"><h2 class="bh">Assignments <small>${as.length}</small></h2>${as.map(([aid,a])=>{const subs=Object.values(D().submissions).filter(s=>s.assignmentId===aid);const g=subs.filter(s=>s.status==='graded').length;return item(ICON[a.type]||'✎',a.status==='draft'?'mute':'',esc(a.title)+(a.status==='draft'?' (draft)':''),`${esc(a.type)} · ${dueLabel(a.dueAt)} · ${esc(schemeOf(a).name)} · ${subs.length}/${studentsOf(UI.classId).length} handed in · ${g} graded`,subs.length-g?status((subs.length-g)+' to grade','warn'):'',`view:assignment,aid:${aid}`)}).join('')||'<div class="empty">No assignments yet.</div>'}</div>`;
  if(UI.tab==='attendance')h+=attendanceHtml();
  if(UI.tab==='gradebook')h+=gradebookHtml();
  if(UI.tab==='students'){const st=studentsOf(UI.classId);
    h+=`<div class="callout" style="margin-bottom:24px">Students join this class by opening the Tomolo classroom and typing the code <span class="kbd">${esc(c.code)}</span>.</div><div class="tablewrap" tabindex="0" role="region" aria-label="Table — scroll sideways for more"><table class="t"><thead><tr><th>Student</th><th>Attendance</th><th>Average</th><th>Tomolo lessons</th><th>Handed in</th></tr></thead><tbody>${st.map(([mid,m])=>{const at=attendanceStats(mid,UI.classId),av=studentAvg(mid,UI.classId),n=as.filter(([aid])=>subOf(aid,mid)).length;return`<tr><td><b>${esc(m.name)}</b></td><td>${at.pct==null?'—':at.pct+'%'}</td><td>${av==null?'—':display(defScheme(),av).val}</td><td>${m.gaja?m.gaja.done+' / '+m.gaja.total:'—'}</td><td>${n} / ${as.filter(([,a])=>a.status==='published').length}</td></tr>`}).join('')||'<tr><td colspan="5">No students yet.</td></tr>'}</tbody></table></div>`}
  return h+'</div>'}

function attendanceHtml(){
  const st=studentsOf(UI.classId);const date=UI.attDate||new Date().toISOString().slice(0,10);const rec=D().attendance[UI.classId+'_'+date];const marks=Object.assign({},rec?rec.marks:{});
  UI.attDraft=UI.attDraft&&UI.attDraft.key===UI.classId+'_'+date?UI.attDraft:{key:UI.classId+'_'+date,marks};
  const past=Object.values(D().attendance).filter(r=>r.classId===UI.classId).sort((a,b)=>b.date.localeCompare(a.date));
  return`<div class="split"><div class="block"><h2 class="bh">Register <small>${rec?'saved':'not taken yet'}</small></h2>
<div class="btnrow" style="margin:16px 0"><label class="f" for="attDate" style="margin:0">Class date</label><input type="date" id="attDate" class="inp" style="width:auto" value="${date}"><button class="btn btn-secondary btn-sm" id="allP">Mark everyone present</button></div>
<div style="border-top:2px solid var(--navy)">${st.map(([mid,m])=>`<div class="item static"><span class="ic mute">${esc(m.name[0])}</span><span class="ttl">${esc(m.name)}</span><span class="att" data-mid="${mid}">${['P','L','A','E'].map(v=>`<button data-v="${v}" aria-pressed="${UI.attDraft.marks[mid]===v}" title="${{P:'Present',L:'Late',A:'Absent',E:'Excused'}[v]}">${v}</button>`).join('')}</span></div>`).join('')||'<div class="empty">No students in this class.</div>'}</div>
<p class="note" style="margin-top:10px">P present · L late (counts half) · A absent · E excused</p><button class="btn btn-primary btn-lg" id="saveAtt">Save register <span class="arr">→</span></button></div>
<div class="block"><h2 class="bh">Past classes</h2>${past.map(r=>{const v=Object.values(r.marks||{});const p=v.filter(x=>x==='P').length;return item('📅','mute',fmtD(r.date+'T12:00'),`${p}/${v.length} present · ${v.filter(x=>x==='L').length} late · ${v.filter(x=>x==='A').length} absent`,'',`attDate:${r.date}`)}).join('')||'<div class="empty">No registers yet.</div>'}</div></div>`}

function gradebookHtml(){
  const st=studentsOf(UI.classId),as=assignmentsOf(UI.classId).filter(([,a])=>a.status==='published');
  return`<div class="btnrow" style="margin-bottom:18px"><button class="btn btn-secondary" id="csv">Download gradebook (CSV)</button><span class="note">Click a cell to grade. Grades shown in each task’s own mark scheme.</span></div>
<div class="tablewrap" tabindex="0" role="region" aria-label="Table — scroll sideways for more"><table class="t gb"><thead><tr><th>Student</th>${as.map(([,a])=>`<th title="${esc(a.title)}">${esc(a.title.slice(0,18))}${a.title.length>18?'…':''}<br><span class="note" style="text-transform:none">${esc(schemeOf(a).name.slice(0,16))}</span></th>`).join('')}<th>Average</th><th>Attend.</th></tr></thead><tbody>
${st.map(([mid,m])=>`<tr><td><b>${esc(m.name)}</b></td>${as.map(([aid,a])=>{const s=subOf(aid,mid),stt=subState(a,s);const dd=display(schemeOf(a),finalPct(s,a));return`<td class="clickrow" data-go="view:grade,aid:${aid},mid:${mid}" style="cursor:pointer">${stt[0]==='graded'?`<span class="cell-g">${dd.val.split(' / ')[0]}</span>`:stt[0]==='missing'?'<span class="cell-m">missing</span>':s?'<span class="cell-s">to grade</span>':'<span class="note">—</span>'}</td>`}).join('')}<td><b>${(v=>v==null?'—':display(defScheme(),v).val)(studentAvg(mid,UI.classId))}</b></td><td>${(x=>x.pct==null?'—':x.pct+'%')(attendanceStats(mid,UI.classId))}</td></tr>`).join('')}</tbody></table></div>`}

function exportCsv(cids){
  const rows=[['Class','Student','Task','Mark scheme','Status','Percent','Grade','Band','Submitted','Late']];
  cids.forEach(cid=>{const c=D().classes[cid];studentsOf(cid).forEach(([mid,m])=>assignmentsOf(cid).filter(([,a])=>a.status==='published').forEach(([aid,a])=>{const s=subOf(aid,mid),st=subState(a,s),sc=schemeOf(a),p=finalPct(s,a),dd=display(sc,p);rows.push([c.name,m.name,a.title,sc.name,st[1],p==null?'':p,dd.val,dd.label,s?s.submittedAt:'',s&&s.late?'yes':''])}))});
  const csv=rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+csv],{type:'text/csv'}));a.download='gaja-grades-'+new Date().toISOString().slice(0,10)+'.csv';document.body.appendChild(a);a.click();a.remove();toast('📄 Gradebook downloaded ('+(rows.length-1)+' rows).')}

function teacherAssignment(){
  const a=D().assignments[UI.aid];if(!a)return teacherClass();
  const st=studentsOf(a.classId);const counts={graded:0,submitted:0,late:0,missing:0,todo:0,revise:0};
  st.forEach(([mid])=>counts[subState(a,subOf(UI.aid,mid))[0]]++);
  let h=header(esc(a.title),`${esc(a.type)} · ${esc((D().classes[a.classId]||{}).name)} · ${a.status==='draft'?'<b>Draft — students can’t see it</b>':'Published'}`,`<button class="btn btn-secondary" data-modal="assignment:${UI.aid}">Edit options</button>${a.status==='draft'?`<button class="btn btn-primary" id="publishA">Publish now <span class="arr">→</span></button>`:''}<button class="btn btn-danger btn-sm" id="delA">Delete</button>`);
  h+=`<div class="wrap lmsbody">${assignmentInfo(a)}<div class="kpis"><div><span class="tag jade">Graded</span><div class="kpi">${counts.graded}</div></div><div><span class="tag pink">To grade</span><div class="kpi">${counts.submitted+counts.late}</div></div><div><span class="tag red">Missing</span><div class="kpi">${counts.missing}</div></div><div><span class="tag navy">Not yet due</span><div class="kpi">${counts.todo}</div></div></div>
<div class="block"><h2 class="bh">Submissions</h2>${st.map(([mid,m])=>{const s=subOf(UI.aid,mid),x=subState(a,s),dd=display(schemeOf(a),finalPct(s,a));return item(esc(m.name[0]),x[0]==='graded'?'jade':x[0]==='missing'?'pink':'mute',esc(m.name),s?`Submitted ${fmt(s.submittedAt)}${s.files&&s.files.length?' · '+s.files.length+' file(s)':''}`:'Nothing handed in',`${x[0]==='graded'?`<b class="pct" style="font-size:18px">${dd.val}</b> `:''}${status(x[1],x[2])}`,`view:grade,mid:${mid}`)}).join('')||'<div class="empty">No students in this class.</div>'}</div>
<div class="block"><h2 class="bh">Instructions</h2><div class="post" data-noi18n style="white-space:pre-wrap">${esc(a.instructions)}</div></div></div>`;
  return h}

function gradeView(){
  const a=D().assignments[UI.aid],m=D().members[UI.mid];if(!a||!m)return teacherAssignment();
  const s=subOf(UI.aid,UI.mid),sc=schemeOf(a),g=(s&&s.grade)||{};const st=studentsOf(a.classId).map(([id])=>id);const i=st.indexOf(UI.mid);
  let h=header(esc(m.name),`${esc(a.title)} · graded with <b>${esc(sc.name)}</b>`,`${i>0?`<button class="btn btn-secondary btn-sm" data-go="mid:${st[i-1]}">← Previous</button>`:''}${i<st.length-1?`<button class="btn btn-secondary btn-sm" data-go="mid:${st[i+1]}">Next student →</button>`:''}`);
  h+=`<div class="wrap lmsbody"><div class="split"><div class="block"><h2 class="bh">Submission ${s?`<small>${fmt(s.submittedAt)}${s.late?' · <b style="color:var(--red)">late</b>':''}</small>`:''}</h2>
${s?`<div class="post" data-noi18n>${s.text?`<p class="ko" style="white-space:pre-wrap;font-size:18px">${esc(s.text)}</p>`:''}${s.link?`<p><a href="${esc(s.link)}" target="_blank" rel="noopener">${esc(s.link)}</a></p>`:''}${filesHtml(s.files)}${!s.text&&!s.link&&!(s.files||[]).length?'<p class="muted">Empty submission.</p>':''}
${(s.history||[]).length?`<p class="note" style="margin-top:12px">${s.history.length} earlier version(s) kept.</p>`:''}</div>`:`<div class="empty">${esc(m.name)} hasn’t handed anything in. You can still enter a grade (e.g. for work done on paper).</div>`}
<div class="post" style="border-left-color:var(--gold)"><b>Instructions:</b> <span class="muted" data-noi18n>${esc(a.instructions)}</span></div>${commentsHtml(UI.aid,UI.mid,true)}</div>
<div class="block"><h2 class="bh">Grade</h2><form id="gradeForm" class="post" style="border-left-color:var(--action)">
${sc.type==='rubric'?(sc.criteria||[]).map(c=>`<div class="score-row"><div><b>${esc(c.name)}</b><br><span class="note">weight ${c.weight}% · max ${c.max}</span></div><div>${sc.levels&&sc.levels.length&&c.max===sc.levels.length?`<div class="levels">${sc.levels.map(l=>`<label><input type="radio" name="c_${c.id}" value="${l.v}" ${(g.scores||{})[c.id]==l.v?'checked':''}><span>${l.v} ${esc(l.label)}</span></label>`).join('')}</div>`:`<input class="inp" type="number" min="0" max="${c.max}" step="0.5" name="c_${c.id}" value="${(g.scores||{})[c.id]!=null?g.scores[c.id]:''}" placeholder="0–${c.max}">`}</div></div>`).join('')
:sc.type==='complete'?`<label class="check"><input type="checkbox" name="complete" ${g.pct>=100?'checked':''}> Completed</label>`
:`<div class="field"><label class="f" for="gPts">Points (out of ${sc.max||100})</label><input class="inp" id="gPts" type="number" min="0" max="${sc.max||100}" step="0.5" name="points" value="${g.points!=null?g.points:''}"></div>`}
<div class="info" style="margin:18px 0"><span class="tag">Result</span><div id="gPreview" class="kpi" style="font-size:30px;margin-top:6px">—</div><div class="note" id="gPreviewNote"></div></div>
<div class="field"><label class="f" for="gFb">Feedback for ${esc(m.name.split(' ')[0])}</label><textarea class="inp" id="gFb" name="feedback">${esc(g.feedback||'')}</textarea>${bankHtml()}</div>
<div class="btnrow"><button class="btn btn-primary" type="submit" name="act" value="graded">Save &amp; return grade <span class="arr">→</span></button>${s?'<button class="btn btn-secondary" type="submit" name="act" value="revise">Ask to revise</button>':''}</div></form></div></div></div>`;
  return h}
function gradeInput(form,sc){const fd=new FormData(form);if(sc.type==='rubric'){const scores={};(sc.criteria||[]).forEach(c=>{const v=fd.get('c_'+c.id);if(v!==null&&v!=='')scores[c.id]=+v});return{scores}}
  if(sc.type==='complete')return{complete:!!fd.get('complete')};const p=fd.get('points');return{points:p===''||p==null?null:+p}}
function updatePreview(){const f=$('#gradeForm');if(!f)return;const a=D().assignments[UI.aid],sc=schemeOf(a),inp=gradeInput(f,sc),s=subOf(UI.aid,UI.mid);
  const incomplete=sc.type==='rubric'?Object.keys(inp.scores).length<(sc.criteria||[]).length:(sc.type==='points'&&inp.points==null);
  let p=computePct(sc,inp);if(s&&s.late&&a.latePenalty)p=p*(1-a.latePenalty/100);const dd=display(sc,p);
  $('#gPreview').textContent=incomplete?'—':dd.val;$('#gPreviewNote').textContent=incomplete?'Fill in every criterion':(dd.label+' · '+Math.round(p*10)/10+'%'+(s&&s.late&&a.latePenalty?' · after −'+a.latePenalty+'% late penalty':'')+(dd.pass?' · pass':' · below pass mark'))}
async function saveGrade(form,act){UI.dirty=false;const a=D().assignments[UI.aid],sc=schemeOf(a),inp=gradeInput(form,sc);
  if(sc.type==='rubric'&&Object.keys(inp.scores).length<(sc.criteria||[]).length&&act==='graded'){toast('Score every criterion first.');return}
  if(sc.type==='points'&&inp.points==null&&act==='graded'){toast('Enter the points first.');return}
  const pct=Math.round(computePct(sc,inp)*10)/10;const s=subOf(UI.aid,UI.mid);
  const grade=Object.assign({pct,by:UI.uid,at:new Date().toISOString(),feedback:form.feedback.value.trim()},inp);
  const base=s||{assignmentId:UI.aid,classId:a.classId,memberId:UI.mid,text:'',link:'',files:[],submittedAt:new Date().toISOString(),late:false,history:[],onPaper:true};
  const ok=await Store.set('submissions',UI.aid+'_'+UI.mid,Object.assign({},base,{status:act,grade}));
  if(ok){toast(act==='revise'?'↩️ Sent back for revision.':'✅ Grade saved and returned to '+esc(D().members[UI.mid].name)+'.');
    const st=studentsOf(a.classId).map(([id])=>id);const next=st.find(id=>{const x=subOf(UI.aid,id);return id!==UI.mid&&x&&x.status==='submitted'});if(next){UI.mid=next;render()}else go('view:assignment,mid:null')}}


/* ================= PRIVATE COMMENTS & COMMENT BANK (benchmark: Google Classroom) ================= */
function commentsOf(aid,sid){return Object.entries(D().comments||{}).filter(([,c])=>c.assignmentId===aid&&c.studentId===sid).sort((a,b)=>new Date(a[1].at)-new Date(b[1].at))}
function commentsHtml(aid,sid,teacherView){const list=commentsOf(aid,sid);
  return`<div class="block"><h2 class="bh">Private comments <small>${teacherView?'only you, other staff and this student see these':'only you and your teachers see these'}</small></h2><div class="post pc-box">${list.length?`<ol class="pc-list">${list.map(([,c])=>{const mine=c.by===UI.uid;return`<li class="${mine?'mine':''}"><b data-noi18n>${esc(mine?'You':nameOf(c.by))}</b> <span class="note">${fmt(c.at)}</span><p data-noi18n>${esc(c.text)}</p></li>`}).join('')}</ol>`:`<p class="note" style="margin:0 0 12px">${teacherView?'No comments yet. Ask a question or explain a mark here.':'Stuck or need more time? Ask your teacher privately here.'}</p>`}
<form id="pcForm" data-aid="${esc(aid)}" data-sid="${esc(sid)}" class="pc-form"><label class="sr" for="pcText">Add a private comment</label><textarea class="inp" id="pcText" name="text" rows="2" maxlength="1000" required placeholder="Add a private comment…"></textarea><button class="btn btn-primary btn-sm" type="submit">Send</button></form></div></div>`}
async function sendComment(form){const t=form.text.value.trim();if(!t){form.text.focus();return}const aid=form.dataset.aid,sid=form.dataset.sid,a=D().assignments[aid]||{};
  UI.dirty=false;const ok=await Store.set('comments','cm_'+uid(),{instituteId:instId(),classId:a.classId||null,assignmentId:aid,studentId:sid,by:UI.uid,text:t,at:new Date().toISOString()});
  if(ok){toast('💬 Comment sent.');render();const f=$('#pcText');if(f)f.focus()}}
const BANK_DEFAULT=['Great pronunciation — 발음이 정말 좋아요!','Check your particles: 은/는 vs 이/가.','Use 이에요 after a consonant and 예요 after a vowel.','Good effort — add one more example next time.','Excellent work — 최고예요! 👏','Watch the spacing (띄어쓰기) between words.'];
function bankKey(){return'gaja-commentbank-'+(UI.uid||'me')}
function bankGet(){try{const v=JSON.parse(localStorage.getItem(bankKey()));if(Array.isArray(v))return v}catch(e){}return BANK_DEFAULT.slice()}
function bankSet(v){try{localStorage.setItem(bankKey(),JSON.stringify(v.slice(0,30)))}catch(e){}}
function bankHtml(){const b=bankGet();return`<div class="cbank" role="group" aria-label="Comment bank"><span class="note">Comment bank — tap to add:</span>${b.map((t,i)=>`<span class="cb-chip"><button type="button" class="cb-add" data-cb="${i}">${esc(t)}</button><button type="button" class="cb-del" data-cbdel="${i}" aria-label="Remove from comment bank: ${esc(t)}">×</button></span>`).join('')}<button type="button" class="cb-save" id="cbSave">＋ Save current feedback to bank</button></div>`}
/* this-week agenda (benchmark: Canvas calendar / to-do) */
function weekAgenda(due){const days=[];for(let k=0;k<7;k++){const d=new Date(now()+k*DAY);days.push(d)}
  const key=d=>d.toISOString().slice(0,10),loc=(document.documentElement.lang||'en');
  const by={};due.forEach(([aid,a,c,st])=>{const k=new Date(a.dueAt);const kk=key(new Date(k.getTime()-k.getTimezoneOffset()*6e4));(by[kk]=by[kk]||[]).push([aid,a,c,st])});
  const late=due.filter(([,a])=>new Date(a.dueAt)<now());
  return`<div class="block"><h2 class="bh">This week</h2><ol class="agenda">${days.map((d,i)=>{const kk=key(new Date(d.getTime()-d.getTimezoneOffset()*6e4));const it=(by[kk]||[]).filter(([,a])=>new Date(a.dueAt)>=now()||i>0);
    return`<li class="${i===0?'today':''}${it.length?' has':''}"><span class="ag-d"><b>${i===0?'Today':d.toLocaleDateString(loc,{weekday:'short'})}</b><span>${d.getDate()}</span></span>${it.length?it.map(([aid,a])=>`<a href="#" data-go="view:assignment,classId:${a.classId},aid:${aid}" class="ag-i">${esc(a.title)}</a>`).join(''):'<span class="ag-free">—</span>'}</li>`}).join('')}</ol>${late.length?`<p class="note" style="margin:8px 0 0;color:var(--red)">${pl(late.length,'task')} past due — open ${late.length===1?'it':'them'} from Homework &amp; tasks.</p>`:''}</div>`}
/* ================= MARK SCHEMES ================= */
function schemesView(){
  const list=Object.entries(D().schemes).filter(([,s])=>s.instituteId===instId());
  let h=header('Mark schemes','Create your own grading for any subject: weighted rubrics, point scales (0–10, 0–20, 0–100…), letter bands or pass / fail.',`<button class="btn btn-primary" data-modal="scheme">+ New mark scheme</button>`);
  h+=`<div class="wrap lmsbody"><div class="cols c2">${list.map(([id,s])=>{const used=Object.values(D().assignments).filter(a=>a.schemeId===id).length;
    return`<div class="card"><div class="body"><span class="tag ${s.type==='rubric'?'gold':s.type==='complete'?'jade':'navy'}">${{rubric:'Rubric',points:'Point scale',complete:'Pass / fail'}[s.type]} · shown out of ${s.outOf}${inst().defaultSchemeId===id?' · institute default':''}</span><h2 data-h3>${esc(s.name)}</h2><p class="muted" style="margin:0">${esc(s.desc||'')}</p>
${s.type==='rubric'?`<div>${(s.criteria||[]).map(c=>`<span class="scale-chip">${esc(c.name)} · ${c.weight}%</span>`).join('')}</div>`:''}<div>${(s.bands||[]).slice().sort((a,b)=>b.min-a.min).map(b=>`<span class="scale-chip" style="border-color:var(--rule)">${b.min}%+ ${esc(b.label)}</span>`).join('')}</div>
<p class="note" style="margin:0">Pass mark ${s.passPct}% · used by ${used} task${used===1?'':'s'}</p><div class="btnrow" style="margin-top:auto;padding-top:12px;border-top:1.5px solid var(--rule-soft)"><button class="btn btn-secondary btn-sm" data-modal="scheme:${id}">Edit</button><button class="btn btn-secondary btn-sm" data-modal="scheme:${id}:copy">Duplicate</button>${role()==='admin'&&inst().defaultSchemeId!==id?`<button class="btn btn-secondary btn-sm" data-default="${id}">Make default</button>`:''}</div></div></div>`}).join('')}</div></div>`;
  return h}

/* ================= ADMIN ================= */
function adminDash(){
  const I=inst(),cls=classesFor('admin'),people=Object.entries(D().members).filter(([,m])=>m.instituteId===instId());
  const studs=people.filter(([,m])=>m.role==='student'),teach=people.filter(([,m])=>m.role==='teacher');
  const atts=studs.map(([id])=>attendanceStats(id).pct).filter(x=>x!=null),avgAtt=atts.length?Math.round(atts.reduce((a,b)=>a+b,0)/atts.length):null;
  const weekSubs=Object.values(D().submissions).filter(s=>now()-new Date(s.submittedAt)<7*DAY).length;
  const tabs=[['overview','Overview'],['classes','Classes'],['people','People'],['settings','Programme settings']];const t=['overview','classes','people','settings'].includes(UI.tab)?UI.tab:'overview';
  let h=header(esc(I.name),`${[I.programme,I.city].filter(Boolean).map(esc).join(' · ')}${I.free?' · <span class="badge-free">FREE PROGRAMME</span>':''}`,`<button class="btn btn-primary" data-modal="class">+ New class</button><button class="btn btn-secondary" data-go="view:schemes">Mark schemes</button>`,tabsHtml(tabs,t));
  h+='<div class="wrap lmsbody">';
  if(t==='overview'){h+=`<div class="kpis"><div><span class="tag navy">Classes</span><div class="kpi">${cls.length}</div></div><div><span class="tag">Students</span><div class="kpi">${studs.length}</div><div class="note">${pl(teach.length,'teacher')}</div></div><div><span class="tag jade">Avg attendance</span><div class="kpi">${avgAtt==null?'—':avgAtt+'%'}</div></div><div><span class="tag gold">Submissions this week</span><div class="kpi">${weekSubs}</div></div></div>
<div class="block"><h2 class="bh">Classes <small><button class="btn btn-secondary btn-sm" id="csvAll">Download all grades (CSV)</button></small></h2><div class="tablewrap" tabindex="0" role="region" aria-label="Table — scroll sideways for more"><table class="t"><thead><tr><th>Class</th><th>Teacher</th><th>Students</th><th>Join code</th><th>Avg grade</th><th>Attendance</th><th><span class="sr">Open</span></th></tr></thead><tbody>
${cls.map(([cid,c])=>{const st=studentsOf(cid),av=classAvg(cid),at=st.map(([id])=>attendanceStats(id,cid).pct).filter(x=>x!=null);return`<tr class="clickrow" data-go="view:class,classId:${cid},tab:gradebook"><td><b>${esc(c.name)}</b><br><span class="note">${esc(c.level)}</span></td><td>${esc((c.teacherIds||[]).map(nameOf).join(', ')||'—')}</td><td>${st.length}</td><td><span class="kbd">${esc(c.code)}</span></td><td>${av==null?'—':display(defScheme(),av).val}</td><td>${at.length?Math.round(at.reduce((a,b)=>a+b,0)/at.length)+'%':'—'}</td><td><a href="#" data-go="view:class,classId:${cid},tab:gradebook">Open</a></td></tr>`}).join('')||'<tr><td colspan="7" style="text-align:center;padding:22px;color:var(--muted)">No classes yet. Press “+ New class” to create the first one.</td></tr>'}</tbody></table></div></div>
<div class="split"><div class="block"><h2 class="bh">Institute announcements</h2>${Object.entries(D().posts).filter(([,p])=>!p.classId&&p.instituteId===instId()).map(([pid,p])=>`<div class="post"><span class="tag">${fmtD(p.at)}</span><h3 style="margin-top:8px" data-h4>${esc(p.title)}</h3><p class="muted" data-noi18n style="margin:0">${esc(p.body)}</p><p class="note" style="margin:8px 0 0"><a href="#" data-del="posts:${pid}">Delete</a></p></div>`).join('')||'<div class="empty">None yet.</div>'}</div>
<div class="block"><h2 class="bh">Post to everyone</h2><form id="instPost" class="post" style="border-left-color:var(--action)"><div class="field"><label class="f" for="ipT">Title</label><input class="inp" id="ipT" name="title" required></div><div class="field"><label class="f" for="ipB">Message</label><textarea class="inp" id="ipB" name="body" required></textarea></div><button class="btn btn-primary">Post to all classes <span class="arr">→</span></button></form></div></div>`}
  if(t==='classes')h+=`<div class="cols c3">${cls.map(([cid,c])=>`<div class="card"><div class="body" style="border-top:6px solid ${esc(c.color||'#1B2A5A')}"><span class="tag">${esc(c.level)}</span><h3>${esc(c.name)}</h3><p class="note" style="margin:0">${esc(c.schedule)}<br>Teacher: ${esc((c.teacherIds||[]).map(nameOf).join(', ')||'none')}<br>${pl(studentsOf(cid).length,'student')} · code <span class="kbd">${esc(c.code)}</span></p><div class="btnrow" style="margin-top:auto;padding-top:12px;border-top:1.5px solid var(--rule-soft)"><button class="btn btn-secondary btn-sm" data-modal="class:${cid}">Edit class</button><button class="btn btn-primary btn-sm" data-go="view:class,classId:${cid},tab:stream">Open <span class="arr">→</span></button></div></div></div>`).join('')}</div>`;
  if(t==='people')h+=`<div class="callout" style="margin-bottom:22px">Students join with a class code. Teachers join with the teacher code <span class="kbd">${esc(I.teacherCode||'')}</span>. ${Store.mode==='demo'||Store.cloud?'':'Everyone also needs Contributor access to this page (Share menu).'} <button class="btn btn-secondary btn-sm" data-modal="person">+ Add person to roster</button></div>
<div class="tablewrap" tabindex="0" role="region" aria-label="Table — scroll sideways for more"><table class="t"><thead><tr><th>Name</th><th>Role</th><th>Classes</th><th>Attendance</th><th>Average</th><th><span class="sr">Actions</span></th></tr></thead><tbody>${people.sort((a,b)=>a[1].role.localeCompare(b[1].role)||a[1].name.localeCompare(b[1].name)).map(([id,m])=>{const cl=m.role==='teacher'?Object.entries(D().classes).filter(([,c])=>(c.teacherIds||[]).includes(id)).map(([,c])=>c.name):(m.classIds||[]).map(c=>(D().classes[c]||{}).name).filter(Boolean);const at=attendanceStats(id).pct,av=studentAvg(id);
    return`<tr><td><b>${esc(m.name)}</b></td><td>${status(m.role,m.role==='admin'?'info':m.role==='teacher'?'ok':'mute')}</td><td>${esc(cl.join(', ')||'—')}</td><td>${m.role==='student'&&at!=null?at+'%':'—'}</td><td>${m.role==='student'&&av!=null?display(defScheme(),av).val:'—'}</td><td><button class="btn btn-secondary btn-sm" data-modal="person:${id}">Edit</button></td></tr>`}).join('')}</tbody></table></div>`;
  if(t==='settings')h+=`<form id="instForm" class="post narrow" style="max-width:760px;border-left-color:var(--action)"><div class="grid2"><div class="field"><label class="f" for="iN">Institute name</label><input class="inp" id="iN" name="name" value="${esc(I.name)}" required></div><div class="field"><label class="f" for="iC">City</label><input class="inp" id="iC" name="city" value="${esc(I.city||'')}"></div>
<div class="field"><label class="f" for="iP">Programme name</label><input class="inp" id="iP" name="programme" value="${esc(I.programme||'')}"></div><div class="field"><label class="f" for="iT">Teacher join code</label><input class="inp" id="iT" name="teacherCode" value="${esc(I.teacherCode||'')}"></div></div>
<div class="field"><label class="f" for="iA">About the programme</label><textarea class="inp" id="iA" name="about">${esc(I.about||'')}</textarea></div>
<div class="field"><label class="f" for="iS">Default mark scheme (used for overall averages)</label><select class="inp" id="iS" name="defaultSchemeId">${Object.entries(D().schemes).filter(([,s])=>s.instituteId===instId()).map(([id,s])=>`<option value="${id}" ${I.defaultSchemeId===id?'selected':''}>${esc(s.name)}</option>`).join('')}</select></div>
<label class="check"><input type="checkbox" name="free" ${I.free?'checked':''}> Free programme — students get full Tomolo access at no cost</label>
<button class="btn btn-primary btn-lg" style="margin-top:16px">Save settings <span class="arr">→</span></button></form>`;
  return h+'</div>'}

/* ================= JOIN (live mode, new people) ================= */
function joinView(){
  return`<div class="wrap lmsbody"><div class="joinbox"><img src="img/dalbi-wave.webp" alt="" style="width:120px;margin:0 auto 10px"><h1 style="font-size:32px;text-align:center">Join your class</h1><p class="muted" style="text-align:center">Type the code your teacher gave you. Teachers: use your institute’s teacher code.</p>
<form id="joinForm"><div class="field"><label class="f" for="jName">Your full name (as on the school list)</label><input class="inp" id="jName" name="name" required value="${esc(UI.myName||(me()&&me().name)||'')}"></div>
<div class="field"><label class="f" for="jCode">Class or teacher code</label><input class="inp" id="jCode" name="code" required placeholder="e.g. LUNA-1A" style="text-transform:uppercase;font-weight:700;letter-spacing:.06em"></div>
<button class="btn btn-primary btn-lg btn-block">Join <span class="arr">→</span></button></form>
${Store.cloud&&!me()?`<details class="newinst"><summary>Running a school? Set up a new institute</summary><form id="newInstForm"><div class="field"><label class="f" for="iName">Institute name</label><input class="inp" id="iName" name="p_name" required maxlength="120"></div><div class="field two"><div><label class="f" for="iCity">City</label><input class="inp" id="iCity" name="p_city" maxlength="80"></div><div><label class="f" for="iCountry">Country code</label><input class="inp" id="iCountry" name="p_country" maxlength="2" placeholder="LK" style="text-transform:uppercase"></div></div><div class="field"><label class="f" for="iProg">Programme (optional)</label><input class="inp" id="iProg" name="p_programme" maxlength="120"></div><button class="btn btn-secondary btn-block">Create institute and become its admin</button></form></details>`:''}
${UI.canEdit?`<p class="note" style="margin-top:22px;text-align:center">You can edit this page, so you can also <button class="btn btn-secondary btn-sm" id="joinAdmin">join as institute admin</button></p>`:''}
${me()&&!me().virtual?`<p style="text-align:center;margin-top:16px"><a href="#" data-go="view:dash">Back to my dashboard</a></p>`:''}</div></div>`}
async function doJoin(form){
  if(Store.cloud){const code=form.code.value.trim().toUpperCase(),name=form.name.value.trim();try{const r=await GajaLMSCloud.join(code,name);toast(r==='teacher'?'Welcome, teacher! 선생님, 환영합니다.':'🎉 Welcome to your class!');return go('view:dash')}catch(e){return toast('⚠️ '+esc(e.message||'Could not join'))}}
  const code=form.code.value.trim().toUpperCase(),name=form.name.value.trim();const cur=D().members[UI.uid];
  const cls=Object.entries(D().classes).find(([,c])=>(c.code||'').toUpperCase()===code);
  const ins=Object.entries(D().institutes).find(([,i])=>(i.teacherCode||'').toUpperCase()===code);
  if(cls){const [cid,c]=cls;const ids=[...new Set([...(cur?cur.classIds||[]:[]),cid])];
    if(cur&&cur.role==='teacher'){const t=[...new Set([...(c.teacherIds||[]),UI.uid])];await Store.update('classes',cid,{teacherIds:t});toast('You now teach '+esc(c.name)+'.');return go('view:dash')}
    const ok=await Store.set('members',UI.uid,Object.assign({},cur||{},{name,role:cur?cur.role:'student',instituteId:c.instituteId,classIds:ids,joinedAt:cur?cur.joinedAt:new Date().toISOString()}));
    if(ok){toast('🎉 Welcome to '+esc(c.name)+'!');go('view:dash')}return}
  if(ins){const ok=await Store.set('members',UI.uid,Object.assign({},cur||{},{name,role:'teacher',instituteId:ins[0],classIds:[],joinedAt:new Date().toISOString()}));if(ok){toast('Welcome, teacher! Open a class with its class code to start teaching it.');go('view:dash')}return}
  toast('That code doesn’t match any class. Check with your teacher.')}

/* ================= MODALS (forms) ================= */
let modalEl=null;
let modalBack=null;
function closeModal(){if(modalEl){modalEl.remove();modalEl=null;if(modalBack&&modalBack.isConnected)modalBack.focus();modalBack=null;if(UI.pendingRender&&!UI.dirty){UI.pendingRender=false;render()}}}
function openModal(title,body,submitLabel,onSubmit){const back=document.activeElement;closeModal();modalBack=back;modalEl=document.createElement('div');modalEl.className='modal';
  modalEl.innerHTML=`<form class="box" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="mh"><h2 style="font-size:24px">${title}</h2><button type="button" class="iconbtn" data-close aria-label="Close">✕</button></div><div class="mb">${body}</div><div class="mf"><button type="button" class="btn btn-secondary" data-close>Cancel</button><button type="submit" class="btn btn-primary">${submitLabel} <span class="arr">→</span></button></div></form>`;
  document.body.appendChild(modalEl);const f=$('form',modalEl);$$('[data-close]',modalEl).forEach(b=>b.onclick=closeModal);modalEl.addEventListener('mousedown',e=>{if(e.target===modalEl)closeModal()});
  f.addEventListener('submit',async e=>{e.preventDefault();const b=$('[type=submit]',f);b.disabled=true;try{if(await onSubmit(f)!==false)closeModal()}finally{b.disabled=false}});
  const first=$('input,select,textarea',f);if(first)first.focus();return f}
const isoLocal=iso=>{const t=new Date(iso||now());t.setMinutes(t.getMinutes()-t.getTimezoneOffset());return t.toISOString().slice(0,16)};

function assignmentModal(aid){
  const a=aid?D().assignments[aid]:{type:'Homework',schemeId:inst().defaultSchemeId,openAt:new Date().toISOString(),dueAt:new Date(now()+7*DAY).toISOString(),submitTypes:['text','file'],fileTypes:'any',maxFiles:3,allowLate:true,latePenalty:10,lateDays:3,allowResubmit:true,status:'published',materialIds:[],classId:UI.classId};
  const cls=classesFor(role()==='admin'?'admin':'teacher');const cid=a.classId||(cls[0]&&cls[0][0]);
  const mats=Object.entries(D().materials).filter(([,m])=>m.classId===cid);
  const sch=Object.entries(D().schemes).filter(([,s])=>s.instituteId===instId());const T=a.submitTypes||[];
  const body=`<div class="field"><label class="f" for="aT">Title</label><input class="inp" id="aT" name="title" required value="${esc(a.title||'')}" placeholder="e.g. Hoja de vocabulario 3"></div>
<div class="grid2"><div class="field"><label class="f" for="aC">Class</label><select class="inp" id="aC" name="classId">${cls.map(([id,c])=>`<option value="${id}" ${id===cid?'selected':''}>${esc(c.name)}</option>`).join('')}</select></div>
<div class="field"><label class="f" for="aY">Type</label><select class="inp" id="aY" name="type">${['Homework','Speaking task','Quiz','Project','Reading'].map(x=>`<option ${x===a.type?'selected':''}>${x}</option>`).join('')}</select></div></div>
<div class="field"><label class="f" for="aI">Instructions</label><textarea class="inp" id="aI" name="instructions" placeholder="What should students do?">${esc(a.instructions||'')}</textarea></div>
<fieldset class="opt"><legend>Dates</legend><div class="grid2"><div class="field"><label class="f" for="aO">Students can see it from</label><input class="inp" type="datetime-local" id="aO" name="openAt" value="${isoLocal(a.openAt)}"></div><div class="field"><label class="f" for="aD">Due</label><input class="inp" type="datetime-local" id="aD" name="dueAt" required value="${isoLocal(a.dueAt)}"></div></div></fieldset>
<fieldset class="opt"><legend>How students hand in</legend><div style="display:flex;gap:24px;flex-wrap:wrap">${[['text','Written answer'],['file','File upload'],['link','Link']].map(([v,l])=>`<label class="check"><input type="checkbox" name="submitTypes" value="${v}" ${T.includes(v)?'checked':''}> ${l}</label>`).join('')}</div>
<div class="grid2"><div class="field"><label class="f" for="aF">Allowed files</label><select class="inp" id="aF" name="fileTypes">${Object.entries(FT_LABEL).map(([k,l])=>`<option value="${k}" ${a.fileTypes===k?'selected':''}>${l}</option>`).join('')}</select></div><div class="field"><label class="f" for="aM">Max files</label><input class="inp" type="number" min="1" max="10" id="aM" name="maxFiles" value="${a.maxFiles||1}"></div></div></fieldset>
<fieldset class="opt"><legend>Grading</legend><div class="field"><label class="f" for="aS">Mark scheme</label><select class="inp" id="aS" name="schemeId">${sch.map(([id,s])=>`<option value="${id}" ${a.schemeId===id?'selected':''}>${esc(s.name)}</option>`).join('')}</select><div class="hint">Need a different one? <a href="#" data-go="view:schemes" data-closemodal>Create a mark scheme</a></div></div></fieldset>
<fieldset class="opt"><legend>Late work &amp; resubmission</legend><label class="check"><input type="checkbox" name="allowLate" ${a.allowLate?'checked':''}> Accept late work</label>
<div class="grid2"><div class="field"><label class="f" for="aL">Late penalty (%)</label><input class="inp" type="number" min="0" max="100" id="aL" name="latePenalty" value="${a.latePenalty||0}"></div><div class="field"><label class="f" for="aLd">Accept up to (days late)</label><input class="inp" type="number" min="0" max="60" id="aLd" name="lateDays" value="${a.lateDays||0}"></div></div>
<label class="check"><input type="checkbox" name="allowResubmit" ${a.allowResubmit?'checked':''}> Students can resubmit before it is graded</label></fieldset>
${mats.length?`<fieldset class="opt"><legend>Attach class materials</legend>${mats.map(([id,m])=>`<label class="check"><input type="checkbox" name="materialIds" value="${id}" ${(a.materialIds||[]).includes(id)?'checked':''}> ${esc(m.title)}</label>`).join('')}</fieldset>`:''}
<fieldset class="opt"><legend>Visibility</legend><div style="display:flex;gap:24px"><label class="check"><input type="radio" name="status" value="published" ${a.status!=='draft'?'checked':''}> Publish</label><label class="check"><input type="radio" name="status" value="draft" ${a.status==='draft'?'checked':''}> Save as draft</label></div></fieldset>`;
  openModal(aid?'Edit assignment':'New assignment',body,aid?'Save changes':'Create assignment',async f=>{const fd=new FormData(f);const st=fd.getAll('submitTypes');if(!st.length){toast('Choose at least one way to hand in.');return false}
    const due=new Date(fd.get('dueAt')),open=new Date(fd.get('openAt')||Date.now());if(isNaN(due)){toast('Set a due date.');return false}if(open>due){toast('The open date must be before the due date.');return false}
    const doc={title:fd.get('title').trim(),classId:fd.get('classId'),type:fd.get('type'),instructions:fd.get('instructions').trim(),openAt:open.toISOString(),dueAt:due.toISOString(),submitTypes:st,fileTypes:fd.get('fileTypes'),maxFiles:Math.max(1,Math.min(10,+fd.get('maxFiles')||1)),schemeId:fd.get('schemeId'),
      allowLate:!!fd.get('allowLate'),latePenalty:Math.max(0,Math.min(100,+fd.get('latePenalty')||0)),lateDays:Math.max(0,+fd.get('lateDays')||0),allowResubmit:!!fd.get('allowResubmit'),materialIds:fd.getAll('materialIds'),status:fd.get('status'),by:aid?a.by:UI.uid,at:aid?a.at:new Date().toISOString()};
    const id=aid||'as_'+uid();const ok=await Store.set('assignments',id,doc);if(!ok)return false;toast(doc.status==='draft'?'Draft saved.':'✅ Assignment published to '+esc(D().classes[doc.classId].name)+'.');
    UI.classId=doc.classId;UI.aid=id;UI.view='assignment';render()})}

function materialModal(){
  const body=`<div class="field"><label class="f">Type</label><div class="seg" id="mKind">${[['file','Upload file'],['link','Link'],['lesson','Tomolo lesson'],['note','Note']].map(([k,l],i)=>`<button type="button" data-k="${k}" aria-pressed="${i===0}">${l}</button>`).join('')}</div><input type="hidden" name="kind" value="file"></div>
<div class="field"><label class="f" for="mT">Title</label><input class="inp" id="mT" name="title" required></div>
<div class="field" data-for="file"><label class="f" for="mF">File (PDF, slides, audio, images — max 20 MB)</label><input class="inp" type="file" id="mF" name="file" style="padding:10px"></div>
<div class="field" data-for="link" hidden><label class="f" for="mU">Link</label><input class="inp" type="url" id="mU" name="url" placeholder="https://"></div>
<div class="field" data-for="lesson" hidden><label class="f" for="mL">Tomolo lesson</label><select class="inp" id="mL" name="lesson">${(window.CURRICULUM||[]).map(c=>`<option value="course-${c.id}.html">${esc(c.title)}</option>`).join('')||'<option value="lesson.html">Beginner 1 · Lesson 1</option>'}<option value="lesson.html">Beginner 1 · Lesson 1 (sample lesson)</option></select></div>
<div class="grid2"><div class="field"><label class="f" for="mW">Week</label><input class="inp" type="number" min="0" max="52" id="mW" name="week" value="${Math.max(1,...Object.values(D().materials).filter(m=>m.classId===UI.classId).map(m=>m.week||1))}"></div></div>
<div class="field"><label class="f" for="mD">Description / note for students</label><textarea class="inp" id="mD" name="desc"></textarea></div>`;
  const f=openModal('Add material',body,'Add to class',async f=>{const fd=new FormData(f),kind=fd.get('kind');const doc={classId:UI.classId,title:fd.get('title').trim(),kind,week:+fd.get('week')||1,desc:fd.get('desc').trim(),by:UI.uid,at:new Date().toISOString(),url:'',fileName:''};
    if(kind==='file'){const file=f.file.files[0];if(!file){toast('Choose a file to upload.');return false}if(file.size>20*1024*1024){toast('Files must be under 20 MB.');return false}
      try{const up=await Store.upload(file);doc.fileName=file.name;if(up.id)doc.fileId=up.id;doc.url=up.url||''}catch(e){toast('⚠️ Upload failed: '+esc(e.message||e));return false}}
    if(kind==='link'){doc.url=fd.get('url').trim();if(!doc.url){toast('Paste a link.');return false}}if(kind==='lesson')doc.url=fd.get('lesson');
    const ok=await Store.set('materials','m_'+uid(),doc);if(ok)toast('✅ Material shared with the class.');return ok});
  $$('#mKind button',f).forEach(b=>b.onclick=()=>{$$('#mKind button',f).forEach(x=>x.setAttribute('aria-pressed',x===b));f.kind.value=b.dataset.k;$$('[data-for]',f).forEach(x=>x.hidden=x.dataset.for!==b.dataset.k)})}

function schemeModal(id,copy){
  const s=id?JSON.parse(JSON.stringify(D().schemes[id])):{name:'',type:'rubric',outOf:10,decimals:1,passPct:60,max:100,criteria:[{id:'c1',name:'',max:4,weight:50},{id:'c2',name:'',max:4,weight:50}],levels:[],bands:[{min:90,label:'Excellent'},{min:70,label:'Good'},{min:60,label:'Pass'},{min:0,label:'Fail'}],desc:''};
  if(copy)s.name=s.name+' (copy)';
  const crit=c=>`<div class="crit"><div><label class="f">Criterion</label><input class="inp" name="cname" value="${esc(c.name)}" placeholder="e.g. Pronunciation"></div><div><label class="f">Max score</label><input class="inp" type="number" min="1" name="cmax" value="${c.max}"></div><div><label class="f">Weight %</label><input class="inp" type="number" min="0" name="cw" value="${c.weight}"></div><button type="button" class="iconbtn" data-rm aria-label="Remove criterion">✕</button></div>`;
  const band=b=>`<div class="crit" style="grid-template-columns:120px 1fr 44px"><div><label class="f">From %</label><input class="inp" type="number" min="0" max="100" name="bmin" value="${b.min}"></div><div><label class="f">Label</label><input class="inp" name="blabel" value="${esc(b.label)}"></div><button type="button" class="iconbtn" data-rm aria-label="Remove band">✕</button></div>`;
  const body=`<div class="field"><label class="f" for="sN">Name</label><input class="inp" id="sN" name="name" required value="${esc(s.name)}" placeholder="e.g. Science lab report rubric"></div>
<div class="field"><label class="f">Type</label><div class="seg" id="sType">${[['rubric','Rubric (criteria)'],['points','Point scale'],['complete','Pass / fail']].map(([k,l])=>`<button type="button" data-k="${k}" aria-pressed="${s.type===k}">${l}</button>`).join('')}</div><input type="hidden" name="type" value="${s.type}"></div>
<div class="field"><label class="f" for="sDs">Description</label><input class="inp" id="sDs" name="desc" value="${esc(s.desc||'')}"></div>
<fieldset class="opt" data-for="rubric"><legend>Criteria</legend><div id="crits">${(s.criteria||[]).map(crit).join('')}</div><button type="button" class="btn btn-secondary btn-sm" id="addCrit">+ Add criterion</button>
<div class="field" style="margin-top:14px"><label class="f" for="sLv">Level names (optional, comma-separated, lowest first — used when max score equals the number of levels)</label><input class="inp" id="sLv" name="levels" value="${esc((s.levels||[]).map(l=>l.label).join(', '))}" placeholder="Inicial, Básico, Bueno, Excelente"></div></fieldset>
<fieldset class="opt" data-for="points"><legend>Points</legend><div class="field"><label class="f" for="sMx">Teacher enters points out of</label><input class="inp" type="number" min="1" id="sMx" name="max" value="${s.max||100}"></div></fieldset>
<fieldset class="opt"><legend>How the grade is shown</legend><div class="grid3"><div class="field"><label class="f" for="sO">Show out of</label><input class="inp" type="number" min="1" id="sO" name="outOf" value="${s.outOf||100}"><div class="hint">10 for 0–10, 20, 100, 4 (GPA)…</div></div><div class="field"><label class="f" for="sDe">Decimals</label><input class="inp" type="number" min="0" max="2" id="sDe" name="decimals" value="${s.decimals!=null?s.decimals:1}"></div><div class="field"><label class="f" for="sP">Pass mark (%)</label><input class="inp" type="number" min="0" max="100" id="sP" name="passPct" value="${s.passPct}"></div></div>
<label class="f">Grade bands</label><div id="bands">${(s.bands||[]).slice().sort((a,b)=>b.min-a.min).map(band).join('')}</div><button type="button" class="btn btn-secondary btn-sm" id="addBand">+ Add band</button></fieldset>`;
  const f=openModal(id&&!copy?'Edit mark scheme':'New mark scheme',body,'Save mark scheme',async f=>{const fd=new FormData(f),type=fd.get('type');
    const names=fd.getAll('cname'),maxs=fd.getAll('cmax'),ws=fd.getAll('cw');const criteria=names.map((n,i)=>({id:'c'+(i+1),name:n.trim(),max:Math.max(1,+maxs[i]||1),weight:Math.max(0,+ws[i]||0)})).filter(c=>c.name);
    if(type==='rubric'&&!criteria.length){toast('Add at least one criterion.');return false}
    if(type==='rubric'&&!criteria.some(c=>c.weight>0)){toast('Give at least one criterion a weight.');return false}
    const bands=fd.getAll('bmin').map((m,i)=>({min:Math.max(0,Math.min(100,+m||0)),label:fd.getAll('blabel')[i].trim()})).filter(b=>b.label);
    const lv=(fd.get('levels')||'').split(',').map(x=>x.trim()).filter(Boolean).map((l,i)=>({v:i+1,label:l}));
    const doc={instituteId:instId(),name:fd.get('name').trim(),type,desc:fd.get('desc').trim(),outOf:type==='complete'?1:Math.max(1,+fd.get('outOf')||100),decimals:Math.max(0,Math.min(2,+fd.get('decimals')||0)),passPct:Math.max(0,Math.min(100,+fd.get('passPct')||0)),bands,by:UI.uid};
    if(type==='rubric'){doc.criteria=criteria;doc.levels=lv}if(type==='points')doc.max=Math.max(1,+fd.get('max')||100);
    const sid=id&&!copy?id:'sch_'+uid();const ok=await Store.set('schemes',sid,doc);if(ok)toast('✅ Mark scheme saved. Pick it when you create an assignment.');return ok});
  const showType=()=>$$('[data-for]',f).forEach(x=>x.hidden=x.dataset.for!==f.type.value);showType();
  $$('#sType button',f).forEach(b=>b.onclick=()=>{$$('#sType button',f).forEach(x=>x.setAttribute('aria-pressed',x===b));f.type.value=b.dataset.k;showType()});
  f.addEventListener('click',e=>{if(e.target.closest('[data-rm]'))e.target.closest('.crit').remove()});
  $('#addCrit',f).onclick=()=>$('#crits',f).insertAdjacentHTML('beforeend',crit({name:'',max:4,weight:25}));
  $('#addBand',f).onclick=()=>$('#bands',f).insertAdjacentHTML('beforeend',band({min:0,label:''}))}

function classModal(cid){
  const c=cid?D().classes[cid]:{name:'',level:'Beginner 1 · 초급 1',schedule:'',code:'',teacherIds:[],color:'#C2416B'};
  const teachers=Object.entries(D().members).filter(([,m])=>m.role==='teacher'&&m.instituteId===instId());
  const body=`<div class="grid2"><div class="field"><label class="f" for="kN">Class name</label><input class="inp" id="kN" name="name" required value="${esc(c.name)}" placeholder="Coreano 2A"></div><div class="field"><label class="f" for="kL">Level / course</label><input class="inp" id="kL" name="level" value="${esc(c.level)}"></div>
<div class="field"><label class="f" for="kS">Schedule</label><input class="inp" id="kS" name="schedule" value="${esc(c.schedule)}" placeholder="Tue & Thu 16:00 · Aula 12"></div><div class="field"><label class="f" for="kC">Join code</label><input class="inp" id="kC" name="code" value="${esc(c.code)}" placeholder="Leave empty to create one" style="text-transform:uppercase"></div></div>
<fieldset class="opt"><legend>Teachers</legend>${teachers.map(([id,m])=>`<label class="check"><input type="checkbox" name="teacherIds" value="${id}" ${(c.teacherIds||[]).includes(id)?'checked':''}> ${esc(m.name)}</label>`).join('')||'<p class="note">No teachers yet. Teachers join with the teacher code.</p>'}</fieldset>`;
  openModal(cid?'Edit class':'New class',body,cid?'Save class':'Create class',async f=>{const fd=new FormData(f);let code=(fd.get('code')||'').trim().toUpperCase();
    if(!code)code=(inst().name.split(' ').pop().slice(0,4)+'-'+Math.random().toString(36).slice(2,6)).toUpperCase();
    if(Object.entries(D().classes).some(([id,x])=>id!==cid&&(x.code||'').toUpperCase()===code)){toast('That join code is already used by another class.');return false}
    const id=cid||'cls_'+uid();const ok=await Store.set('classes',id,Object.assign({},c,{instituteId:instId(),name:fd.get('name').trim(),level:fd.get('level').trim(),schedule:fd.get('schedule').trim(),code,teacherIds:fd.getAll('teacherIds')}));
    if(ok)toast('✅ Class saved. Join code: '+esc(code));return ok})}

function personModal(pid){
  const m=pid?D().members[pid]:{name:'',role:'student',classIds:[]};const cls=Object.entries(D().classes).filter(([,c])=>c.instituteId===instId());
  const body=`<div class="grid2"><div class="field"><label class="f" for="pN">Full name</label><input class="inp" id="pN" name="name" required value="${esc(m.name)}"></div><div class="field"><label class="f" for="pR">Role</label><select class="inp" id="pR" name="role">${['student','teacher','admin'].map(r=>`<option ${m.role===r?'selected':''}>${r}</option>`).join('')}</select></div></div>
<fieldset class="opt"><legend>Classes (students)</legend>${cls.map(([id,c])=>`<label class="check"><input type="checkbox" name="classIds" value="${id}" ${(m.classIds||[]).includes(id)?'checked':''}> ${esc(c.name)}</label>`).join('')}</fieldset>
${pid?`<p><button type="button" class="btn btn-danger btn-sm" id="rmPerson">Remove from institute</button></p>`:'<p class="note">People added here appear on registers and gradebooks. To use the classroom themselves, they join with a class code.</p>'}`;
  const f=openModal(pid?'Edit person':'Add person to roster',body,'Save',async f=>{const fd=new FormData(f);return Store.set('members',pid||'r_'+uid(),Object.assign({},m,{name:fd.get('name').trim(),role:fd.get('role'),instituteId:instId(),classIds:fd.getAll('classIds'),joinedAt:m.joinedAt||new Date().toISOString()}))});
  const rm=$('#rmPerson',f);if(rm)rm.onclick=async()=>{if(pid===UI.uid){toast('You can’t remove yourself.');return}if(confirm('Remove '+m.name+' from the institute?')){await Store.del('members',pid);closeModal()}}}

/* ================= RENDER ================= */
function render(){
  const root=$('#app');if(!root||!Store.ready)return;
  if(Store.mode==='live'&&!Store.cloud&&!Object.keys(D().institutes).length){root.innerHTML=topBar()+`<div class="wrap lmsbody"><div class="joinbox"><h1 style="font-size:30px">No institute set up yet</h1><p class="muted">The classroom database is empty. ${UI.canEdit?'Ask Claude to set up your first institute, or create one now.':'Ask your institute to finish setting up Tomolo.'}</p>${UI.canEdit?'<button class="btn btn-primary" id="mkInst">Create my institute</button>':''}</div></div>`;bindView();return}
  const m=me();
  if(UI.view==='join'||(!m&&Store.mode==='live')){root.innerHTML=topBar()+joinView();bindView();return}
  const r=role();let v='';
  if(Store.readonly)v+='';
  if(UI.view==='schemes'&&r!=='student')v=schemesView();
  else if(UI.view==='class'&&UI.classId)v=r==='student'?studentClass():teacherClass();
  else if(UI.view==='assignment'&&UI.aid)v=r==='student'?studentAssignment():teacherAssignment();
  else if(UI.view==='grade'&&UI.aid&&UI.mid&&r!=='student')v=gradeView();
  else v=r==='student'?studentDash():r==='teacher'?teacherDash():adminDash();
  if(UI.view==='class'&&r!=='student'&&!['stream','materials','assignments','attendance','gradebook','students'].includes(UI.tab))UI.tab='stream';
  root.innerHTML=topBar()+(Store.readonly?'<div class="wrap" style="padding-top:20px"><div class="readonly-note">You can view this classroom but your access level doesn’t allow changes. Ask the owner for Contributor access.</div></div>':'')+v;
  bindView();updatePreview()}

function bindView(){
  $$('#app form').forEach(f=>f.addEventListener('input',()=>{UI.dirty=true}));
  const p=$('#persona');if(p)p.onchange=()=>{UI.uid=p.value;UI.view='dash';UI.classId=null;UI.preview=null;UI.tab='stream';render()};
  const rs=$('#resetDemo');if(rs)rs.onclick=()=>{if(confirm('Reset the demo classroom to the example data?')){localStorage.removeItem('gaja-lms-demo-v2');Store.D=demoSeed();render();toast('Demo data reset.')}};
  const pa=$('#previewAs');if(pa)pa.onchange=()=>{UI.preview=pa.value||null;UI.view='dash';UI.classId=null;render()};
  const inf=$('#newInstForm');if(inf)inf.onsubmit=async e=>{e.preventDefault();const f=new FormData(inf),nm=($('#jName')||{}).value||'';
    if(!nm.trim()){toast('Type your full name first.');($('#jName')||{}).focus&&$('#jName').focus();return}
    try{const r=await GajaLMSCloud.createInstitute({p_name:f.get('p_name'),p_city:f.get('p_city')||'',p_country:(f.get('p_country')||'').toUpperCase(),p_programme:f.get('p_programme')||'',p_my_name:nm});toast('🏫 Institute created. Teacher code: '+r.teacherCode);go('view:dash')}catch(er){toast('⚠️ '+esc(er.message||'Could not create the institute'))}};
  const so=$('#signOut');if(so)so.onclick=()=>GajaLMSCloud.signOut();
  const sf=$('#subForm');if(sf)sf.onsubmit=e=>{e.preventDefault();submitHomework(sf)};
  const pc=$('#pcForm');if(pc)pc.onsubmit=e=>{e.preventDefault();sendComment(pc)};
  const cb=$('.cbank');if(cb)cb.onclick=e=>{const fb=$('#gFb');if(!fb)return;const add=e.target.closest('[data-cb]'),del=e.target.closest('[data-cbdel]');const b=bankGet();
    if(add){const t=b[+add.dataset.cb];fb.value=fb.value.trim()?fb.value.trim()+' '+t:t;UI.dirty=true;fb.focus();return}
    if(del){b.splice(+del.dataset.cbdel,1);bankSet(b);cb.outerHTML=bankHtml();bindView();return}
    if(e.target.id==='cbSave'){const t=fb.value.trim();if(!t){toast('Write some feedback first.');fb.focus();return}if(b.includes(t)){toast('Already in your comment bank.');return}b.unshift(t);bankSet(b);cb.outerHTML=bankHtml();bindView();toast('Saved to your comment bank.')}};
  const gf=$('#gradeForm');if(gf){gf.addEventListener('input',updatePreview);gf.addEventListener('change',updatePreview);gf.onsubmit=e=>{e.preventDefault();saveGrade(gf,(e.submitter&&e.submitter.value)||'graded')}}
  const pf=$('#postForm');if(pf)pf.onsubmit=async e=>{e.preventDefault();const ok=await Store.set('posts','p_'+uid(),{instituteId:instId(),classId:UI.classId,by:UI.uid,title:pf.title.value.trim(),body:pf.body.value.trim(),at:new Date().toISOString()});if(ok)toast('📣 Posted to the class.')};
  const ip=$('#instPost');if(ip)ip.onsubmit=async e=>{e.preventDefault();const ok=await Store.set('posts','p_'+uid(),{instituteId:instId(),classId:null,by:UI.uid,title:ip.title.value.trim(),body:ip.body.value.trim(),at:new Date().toISOString()});if(ok)toast('📣 Posted to every class.')};
  const ifm=$('#instForm');if(ifm)ifm.onsubmit=async e=>{e.preventDefault();const fd=new FormData(ifm);const ok=await Store.update('institutes',instId(),{name:fd.get('name').trim(),city:fd.get('city').trim(),programme:fd.get('programme').trim(),teacherCode:fd.get('teacherCode').trim().toUpperCase(),about:fd.get('about').trim(),defaultSchemeId:fd.get('defaultSchemeId'),free:!!fd.get('free')});if(ok)toast('✅ Settings saved.')};
  const jf=$('#joinForm');if(jf)jf.onsubmit=e=>{e.preventDefault();doJoin(jf)};
  const ja=$('#joinAdmin');if(ja)ja.onclick=async()=>{const n=($('#jName').value||UI.myName||'Admin').trim();const ok=await Store.set('members',UI.uid,{name:n,role:'admin',instituteId:Object.keys(D().institutes)[0],classIds:[],joinedAt:new Date().toISOString()});if(ok)go('view:dash')};
  const mk=$('#mkInst');if(mk)mk.onclick=async()=>{await Store.set('institutes','inst_'+uid(),{name:'My institute',country:'',city:'',programme:'Korean programme',free:true,teacherCode:'TEACH-'+Math.random().toString(36).slice(2,6).toUpperCase()});};
  const ad=$('#attDate');if(ad)ad.onchange=()=>{UI.attDate=ad.value;UI.attDraft=null;render()};
  $$('.att').forEach(g=>g.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;UI.attDraft.marks[g.dataset.mid]=b.dataset.v;$$('button',g).forEach(x=>x.setAttribute('aria-pressed',x===b))}));
  const ap=$('#allP');if(ap)ap.onclick=()=>{studentsOf(UI.classId).forEach(([mid])=>UI.attDraft.marks[mid]='P');render()};
  const sa=$('#saveAtt');if(sa)sa.onclick=async()=>{const d=UI.attDate||new Date().toISOString().slice(0,10);const n=studentsOf(UI.classId).length,k=Object.keys(UI.attDraft.marks).length;if(k<n&&!confirm((n-k)+' student(s) have no mark. Save anyway?'))return;
    const ok=await Store.set('attendance',UI.classId+'_'+d,{classId:UI.classId,date:d,marks:UI.attDraft.marks,by:UI.uid});if(ok)toast('✅ Register saved for '+fmtD(d+'T12:00')+'.')};
  const csv=$('#csv');if(csv)csv.onclick=()=>exportCsv([UI.classId]);
  const ca=$('#csvAll');if(ca)ca.onclick=()=>exportCsv(classesFor('admin').map(([id])=>id));
  const pb=$('#publishA');if(pb)pb.onclick=async()=>{if(await Store.update('assignments',UI.aid,{status:'published'}))toast('✅ Published — students can see it now.')};
  const da=$('#delA');if(da)da.onclick=async()=>{const n=Object.values(D().submissions).filter(s=>s.assignmentId===UI.aid).length;if(!confirm('Delete this assignment'+(n?' and hide its '+n+' submission(s)':'')+'?'))return;const cid=D().assignments[UI.aid].classId;if(await Store.del('assignments',UI.aid)){toast('Assignment deleted.');go('view:class,classId:'+cid+',tab:assignments,aid:null')}}}

document.addEventListener('click',async e=>{
  const g=e.target.closest('[data-go]');if(g&&$('#app').contains(g)||g&&g.hasAttribute('data-closemodal')){e.preventDefault();if(g.hasAttribute('data-closemodal'))closeModal();go(g.dataset.go);return}
  const s=e.target.closest('[data-set]');if(s){UI[s.dataset.set.split(':')[0]]=s.dataset.set.split(':')[1];render();return}
  const md=e.target.closest('[data-modal]');if(md){e.preventDefault();const [k,id,x]=md.dataset.modal.split(':');({assignment:assignmentModal,material:materialModal,scheme:schemeModal,class:classModal,person:personModal})[k](id,x==='copy');return}
  const del=e.target.closest('[data-del]');if(del){e.preventDefault();const [c,id]=del.dataset.del.split(':');if(confirm('Delete this item?')){await Store.del(c,id);toast('Deleted.')}return}
  const df=e.target.closest('[data-default]');if(df){if(await Store.update('institutes',instId(),{defaultSchemeId:df.dataset.default}))toast('Default mark scheme updated.')}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});

/* ================= START ================= */
(async function start(){
  await Store.init();
  const hashRole=(location.hash||'').replace('#','');
  if(Store.mode==='live'){const u=Store.user;UI.uid=u?await u.id():null;try{const p=u&&await u.me();UI.myName=(p&&p.name)||'';UI.myEmail=(p&&p.email)||''}catch(e){}
    try{UI.canEdit=!!(u&&(await u.canEdit()))}catch(e){UI.canEdit=false}
    if(!UI.uid&&Store.cloud){$('#app').innerHTML=`<div class="wrap lmsbody"><div class="joinbox"><img src="img/dalbi-wave.webp" alt="" style="width:110px;margin:0 auto 10px"><h1 style="font-size:30px;text-align:center">Sign in to Tomolo Classroom</h1><p class="muted" style="text-align:center">We'll email you a sign-in link — no password needed.</p><form id="signIn"><div class="field"><label class="f" for="sEmail">Email</label><input class="inp" id="sEmail" type="email" autocomplete="email" required></div><button class="btn btn-primary btn-lg btn-block">Email me a sign-in link <span class="arr">→</span></button></form><p class="note" style="text-align:center;margin-top:16px">Just looking? <a href="?demo">Open the demo classroom</a></p></div></div>`;
      $('#signIn').onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector('button');b.disabled=true;try{await GajaLMSCloud.signIn($('#sEmail').value.trim());e.target.outerHTML='<p class="okbox">📬 Check your inbox and open the link on this device.</p>'}catch(er){b.disabled=false;toast('⚠️ '+esc(er.message||'Could not send the link'))}};return}
    if(!UI.uid){$('#app').innerHTML='<div class="wrap lmsbody"><div class="joinbox"><h1 style="font-size:30px">Sign in to use the classroom</h1><p class="muted">Open this page while signed in to see your classes.</p></div></div>';return}
    if(UI.canEdit&&['student','teacher','admin'].includes(hashRole)&&!(D().members[UI.uid]&&D().members[UI.uid].role===hashRole))UI.preview=hashRole;
    try{const w=u&&await u.can('data.write');if(w===false)Store.readonly=true}catch(e){}
  }else{const pick={student:'s_diego',teacher:'t_lucia',admin:'a_rosa'}[hashRole]||'s_diego';UI.uid=D().members[pick]?pick:Object.keys(D().members)[0]}
  render();
  window.addEventListener('hashchange',()=>{const h=location.hash.replace('#','');if(Store.mode==='demo'){const pick={student:'s_diego',teacher:'t_lucia',admin:'a_rosa'}[h];if(pick&&D().members[pick]){UI.uid=pick;UI.view='dash';UI.classId=null;render()}}else if(UI.canEdit&&['student','teacher','admin'].includes(h)){UI.preview=h;UI.view='dash';render()}});
})();
document.addEventListener('gaja:lang',()=>{if(Store.ready&&!modalEl)render()});
window.GajaLMS={Store,UI,computePct,display,render};
})();
