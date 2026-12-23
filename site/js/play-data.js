/* Tomolo Play — course content. Each word: k (Korean), r (romanisation), en, es, e (emoji). */
window.PLAY_DATA=(function(){
var W=function(k,r,en,es,e){return {k:k,r:r,en:en,es:es,e:e}};
var S=function(k,en,es){return {k:k,en:en,es:es}};
var units=[
{id:'u1',title:'Hangul: the Korean alphabet',ko:'한글',color:0,dalbi:'dalbi-teacher',
 tip:'Hangul has 14 basic consonants and 10 basic vowels. Each block is one syllable: consonant + vowel (+ consonant).',
 phrases:[['ㅏ','a — as in “father”'],['ㄱ','g / k'],['가','ga — ㄱ + ㅏ'],['아','a — ㅇ is silent at the start']],
 lessons:[
  {t:'Vowels ㅏ ㅓ ㅗ ㅜ ㅡ ㅣ',kind:'letters',items:[W('ㅏ','a','a','a',''),W('ㅓ','eo','eo','eo',''),W('ㅗ','o','o','o',''),W('ㅜ','u','u','u',''),W('ㅡ','eu','eu','eu',''),W('ㅣ','i','i','i','')],say:{'ㅏ':'아','ㅓ':'어','ㅗ':'오','ㅜ':'우','ㅡ':'으','ㅣ':'이'}},
  {t:'Consonants ㄱ ㄴ ㄷ ㄹ ㅁ',kind:'letters',items:[W('ㄱ','g','g','g',''),W('ㄴ','n','n','n',''),W('ㄷ','d','d','d',''),W('ㄹ','r/l','r/l','r/l',''),W('ㅁ','m','m','m','')],say:{'ㄱ':'가','ㄴ':'나','ㄷ':'다','ㄹ':'라','ㅁ':'마'}},
  {t:'Consonants ㅂ ㅅ ㅇ ㅈ ㅎ',kind:'letters',items:[W('ㅂ','b','b','b',''),W('ㅅ','s','s','s',''),W('ㅇ','silent / ng','silent / ng','muda / ng',''),W('ㅈ','j','j','j',''),W('ㅎ','h','h','h','')],say:{'ㅂ':'바','ㅅ':'사','ㅇ':'아','ㅈ':'자','ㅎ':'하'}},
  {t:'First words',kind:'words',items:[W('아이','a-i','child','niño','🧒'),W('우유','u-yu','milk','leche','🥛'),W('오이','o-i','cucumber','pepino','🥒'),W('나무','na-mu','tree','árbol','🌳'),W('바다','ba-da','sea','mar','🌊'),W('모자','mo-ja','hat','gorro','🧢')]}
 ],
 sentences:[S('아이 우유','child milk','niño leche'),S('나무 모자','tree hat','árbol gorro')],
 fills:[],dialogues:[],
 story:{t:'Dalbi’s first letters',lines:[{w:'d',k:'안녕! 저는 달비예요.',en:'Hi! I’m Dalbi.'},{w:'m',k:'안녕, 달비! 이거 뭐예요?',en:'Hi, Dalbi! What is this?'},{w:'d',k:'이거는 우유예요.',en:'This is milk.'},{q:'What is Dalbi holding?',o:['Milk','A hat','A tree'],a:0},{w:'m',k:'와! 바다도 있어요!',en:'Wow! There’s the sea too!'},{w:'d',k:'가자! 바다에 가자!',en:'Let’s go! Let’s go to the sea!'},{q:'Where do they decide to go?',o:['To school','To the sea','Home'],a:1}]}
},
{id:'u2',title:'Greetings & manners',ko:'인사',color:1,dalbi:'dalbi-wave',
 tip:'Use polite -요 endings with people you don’t know well. Bow slightly when you say 안녕하세요.',
 phrases:[['안녕하세요','Hello'],['감사합니다','Thank you'],['죄송합니다','I’m sorry'],['안녕히 가세요','Goodbye (to someone leaving)']],
 lessons:[
  {t:'Hello & thank you',kind:'words',items:[W('안녕하세요','annyeonghaseyo','hello','hola','👋'),W('감사합니다','gamsahamnida','thank you','gracias','🙏'),W('네','ne','yes','sí','👍'),W('아니요','aniyo','no','no','🙅')]},
  {t:'Sorry & goodbye',kind:'words',items:[W('죄송합니다','joesonghamnida','I’m sorry','lo siento','😔'),W('안녕히 가세요','annyeonghi gaseyo','goodbye','adiós','🚶'),W('괜찮아요','gwaenchanayo','it’s okay','está bien','👌'),W('만나서 반가워요','mannaseo bangawoyo','nice to meet you','mucho gusto','🤝')]},
  {t:'Short conversations',kind:'mix'},
  {t:'Polite replies',kind:'mix'}
 ],
 sentences:[S('안녕하세요 감사합니다','hello thank you','hola gracias'),S('네 괜찮아요','yes it’s okay','sí está bien'),S('아니요 괜찮아요','no it’s okay','no está bien'),S('만나서 반가워요','nice to meet you','mucho gusto')],
 fills:[],
 dialogues:[{s:'감사합니다!',en:'Thank you!',o:['괜찮아요.','안녕하세요.','모자예요.'],a:0},{s:'안녕하세요!',en:'Hello!',o:['안녕하세요!','죄송합니다.','우유예요.'],a:0},{s:'죄송합니다.',en:'I’m sorry.',o:['괜찮아요.','감사합니다.','네, 바다예요.'],a:0}],
 story:{t:'Meeting Minho',lines:[{w:'m',k:'안녕하세요!',en:'Hello!'},{w:'d',k:'안녕하세요! 만나서 반가워요.',en:'Hello! Nice to meet you.'},{q:'What does Dalbi say after hello?',o:['Nice to meet you','Goodbye','I’m sorry'],a:0},{w:'m',k:'아! 죄송합니다!',en:'Oh! I’m sorry!'},{w:'d',k:'괜찮아요.',en:'It’s okay.'},{w:'m',k:'감사합니다. 안녕히 가세요!',en:'Thank you. Goodbye!'},{q:'How does Dalbi answer “I’m sorry”?',o:['Thank you','It’s okay','Hello'],a:1}]}
},
{id:'u3',title:'Me & my country',ko:'나',color:2,dalbi:'dalbi-travel',
 tip:'저는 … 이에요/예요 means “I am …”. Use 이에요 after a consonant (학생이에요) and 예요 after a vowel (달비예요).',
 phrases:[['저는 학생이에요','I am a student'],['이름이 뭐예요?','What is your name?'],['스리랑카 사람이에요','I’m Sri Lankan'],['멕시코 사람이에요','I’m Mexican']],
 lessons:[
  {t:'People',kind:'words',items:[W('학생','haksaeng','student','estudiante','🧑‍🎓'),W('선생님','seonsaengnim','teacher','profesor','🧑‍🏫'),W('사람','saram','person','persona','🧍'),W('친구','chingu','friend','amigo','🧑‍🤝‍🧑')]},
  {t:'Countries',kind:'words',items:[W('한국','hanguk','Korea','Corea','🇰🇷'),W('스리랑카','seurirangka','Sri Lanka','Sri Lanka','🇱🇰'),W('멕시코','meksiko','Mexico','México','🇲🇽'),W('이름','ireum','name','nombre','📛')]},
  {t:'I am …',kind:'mix'},
  {t:'Introduce yourself',kind:'mix'}
 ],
 sentences:[S('저는 학생이에요','I am a student','yo soy estudiante'),S('저는 스리랑카 사람이에요','I am Sri Lankan','yo soy de Sri Lanka'),S('이름이 뭐예요','what is your name','cómo te llamas'),S('선생님은 한국 사람이에요','the teacher is Korean','el profesor es coreano'),S('저는 멕시코 사람이에요','I am Mexican','yo soy mexicano')],
 fills:[{k:'저___ 학생이에요.',a:'는',o:['는','를','에'],en:'I am a student.'},{k:'이름___ 뭐예요?',a:'이',o:['이','을','도'],en:'What is your name?'},{k:'저는 선생님___.',a:'이에요',o:['이에요','예요','있어요'],en:'I am a teacher.'}],
 dialogues:[{s:'이름이 뭐예요?',en:'What is your name?',o:['저는 달비예요.','감사합니다.','우유예요.'],a:0},{s:'학생이에요?',en:'Are you a student?',o:['네, 학생이에요.','안녕히 가세요.','바다예요.'],a:0}],
 story:{t:'New friend at school',lines:[{w:'m',k:'안녕하세요! 이름이 뭐예요?',en:'Hello! What is your name?'},{w:'d',k:'저는 달비예요. 저는 학생이에요.',en:'I’m Dalbi. I’m a student.'},{q:'What is Dalbi?',o:['A teacher','A student','A doctor'],a:1},{w:'m',k:'저는 민호예요. 한국 사람이에요.',en:'I’m Minho. I’m Korean.'},{w:'d',k:'제 친구는 스리랑카 사람이에요.',en:'My friend is Sri Lankan.'},{q:'Where is Dalbi’s friend from?',o:['Mexico','Korea','Sri Lanka'],a:2}]}
},
{id:'u4',title:'Things & numbers',ko:'물건',color:3,dalbi:'dalbi-coins',
 tip:'이거 = this (thing near me). Native Korean numbers 하나, 둘, 셋 are used for counting things.',
 phrases:[['이거 뭐예요?','What is this?'],['하나, 둘, 셋','one, two, three'],['사과 하나 주세요','One apple, please'],['물 있어요?','Do you have water?']],
 lessons:[
  {t:'Everyday things',kind:'words',items:[W('물','mul','water','agua','💧'),W('책','chaek','book','libro','📕'),W('가방','gabang','bag','mochila','🎒'),W('사과','sagwa','apple','manzana','🍎')]},
  {t:'Numbers 1–3',kind:'words',items:[W('하나','hana','one','uno','1️⃣'),W('둘','dul','two','dos','2️⃣'),W('셋','set','three','tres','3️⃣'),W('이거','igeo','this','esto','👉')]},
  {t:'What is this?',kind:'mix'},
  {t:'Asking for things',kind:'mix'}
 ],
 sentences:[S('이거 뭐예요','what is this','qué es esto'),S('사과 하나 주세요','one apple please','una manzana por favor'),S('이거는 책이에요','this is a book','esto es un libro'),S('물 있어요','do you have water','tienes agua')],
 fills:[{k:'이거___ 책이에요.',a:'는',o:['는','를','과'],en:'This is a book.'},{k:'사과 하나 ___.',a:'주세요',o:['주세요','있어요','예요'],en:'One apple, please.'}],
 dialogues:[{s:'이거 뭐예요?',en:'What is this?',o:['가방이에요.','감사합니다.','안녕하세요.'],a:0},{s:'물 있어요?',en:'Do you have water?',o:['네, 있어요.','저는 학생이에요.','죄송합니다, 모자예요.'],a:0}],
 story:{t:'Dalbi packs a bag',lines:[{w:'m',k:'달비 씨, 이거 뭐예요?',en:'Dalbi, what is this?'},{w:'d',k:'가방이에요. 책 둘, 사과 하나!',en:'It’s a bag. Two books, one apple!'},{q:'How many apples are in the bag?',o:['One','Two','Three'],a:0},{w:'m',k:'물 있어요?',en:'Do you have water?'},{w:'d',k:'아니요… 물 주세요!',en:'No… water, please!'},{q:'What does Dalbi need?',o:['A book','Water','A bag'],a:1}]}
},
{id:'u5',title:'At the café',ko:'카페',color:4,dalbi:'dalbi-game',
 tip:'Add 주세요 after any item to order it politely: 커피 주세요 = “Coffee, please.” 얼마예요? = “How much is it?”',
 phrases:[['커피 주세요','Coffee, please'],['이거 얼마예요?','How much is this?'],['맛있어요!','It’s delicious!'],['차 한 잔 주세요','One cup of tea, please']],
 lessons:[
  {t:'Café menu',kind:'words',items:[W('커피','keopi','coffee','café','☕'),W('차','cha','tea','té','🍵'),W('빵','ppang','bread','pan','🍞'),W('케이크','keikeu','cake','pastel','🍰')]},
  {t:'Ordering',kind:'words',items:[W('주세요','juseyo','please give me','deme por favor','🙋'),W('얼마예요','eolmayeyo','how much is it','cuánto cuesta','💰'),W('맛있어요','masisseoyo','it’s delicious','está rico','😋'),W('한 잔','han jan','one cup','una taza','🥤')]},
  {t:'Order a drink',kind:'mix'},
  {t:'Pay & enjoy',kind:'mix'}
 ],
 sentences:[S('커피 주세요','coffee please','café por favor'),S('이거 얼마예요','how much is this','cuánto cuesta esto'),S('빵이 맛있어요','the bread is delicious','el pan está rico'),S('차 한 잔 주세요','one cup of tea please','una taza de té por favor')],
 fills:[{k:'커피 ___.',a:'주세요',o:['주세요','이에요','있어요'],en:'Coffee, please.'},{k:'빵___ 맛있어요.',a:'이',o:['이','가','를'],en:'The bread is delicious.'},{k:'이거 ___?',a:'얼마예요',o:['얼마예요','주세요','감사합니다'],en:'How much is this?'}],
 dialogues:[{s:'뭐 드릴까요?',en:'What can I get you?',o:['커피 주세요.','저는 학생이에요.','안녕히 가세요.'],a:0},{s:'오천 원이에요.',en:'It’s 5,000 won.',o:['여기요. 감사합니다.','이름이 뭐예요?','죄송합니다, 나무예요.'],a:0}],
 story:{t:'Coffee with Minho',lines:[{w:'s',k:'어서 오세요! 뭐 드릴까요?',en:'Welcome! What can I get you?'},{w:'d',k:'커피 한 잔 주세요.',en:'One coffee, please.'},{w:'m',k:'저는 차 주세요. 그리고 케이크도!',en:'Tea for me, please. And cake too!'},{q:'What does Minho order?',o:['Coffee','Tea and cake','Bread'],a:1},{w:'d',k:'얼마예요?',en:'How much is it?'},{w:'s',k:'만 원이에요.',en:'It’s 10,000 won.'},{w:'m',k:'와, 케이크가 맛있어요!',en:'Wow, the cake is delicious!'},{q:'What does Minho say about the cake?',o:['It’s expensive','It’s delicious','It’s small'],a:1}]}
}
];
var hangul={cons:[['ㄱ','g','가'],['ㄴ','n','나'],['ㄷ','d','다'],['ㄹ','r/l','라'],['ㅁ','m','마'],['ㅂ','b','바'],['ㅅ','s','사'],['ㅇ','ng','아'],['ㅈ','j','자'],['ㅊ','ch','차'],['ㅋ','k','카'],['ㅌ','t','타'],['ㅍ','p','파'],['ㅎ','h','하'],['ㄲ','kk','까'],['ㄸ','tt','따'],['ㅃ','pp','빠'],['ㅆ','ss','싸'],['ㅉ','jj','짜']],
 vow:[['ㅏ','a','아'],['ㅑ','ya','야'],['ㅓ','eo','어'],['ㅕ','yeo','여'],['ㅗ','o','오'],['ㅛ','yo','요'],['ㅜ','u','우'],['ㅠ','yu','유'],['ㅡ','eu','으'],['ㅣ','i','이'],['ㅐ','ae','애'],['ㅔ','e','에'],['ㅘ','wa','와'],['ㅝ','wo','워'],['ㅢ','ui','의']]};
var leagues=[['Bronze','🥉','#B4762A'],['Silver','🥈','#8A93A6'],['Gold','🥇','#E0A21E'],['Jade','💚','#1E8C74'],['Ruby','❤️','#C8372E'],['Moon','🌙','#4A7BD9'],['Diamond','💎','#7A4FB8']];
var names=['Ana','Kasun','Sofía','Ji-woo','Nimal','Diego','Haruka','Priya','Mateo','Sakura','Dilini','Luis','Min-jun','Amaya','Carlos','Tharushi','Emma','Ravi','Valeria','Seo-yeon','Chamod','Lucía','Arjun','Yuna'];
return {units:units,hangul:hangul,leagues:leagues,names:names};
})();
