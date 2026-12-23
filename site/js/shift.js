/* First Shift: your boss speaks Korean and you do what he says. No multiple choice. Part of Tomolo. */
(function () {
  'use strict';
  var root = document.getElementById('shift'); if (!root) return;
  var SW = 1800, SH = 2086, A = {'b_alarm':[0,0,300,358],'b_happy':[302,0,300,358],'b_talk':[604,0,300,358],'g_boots':[906,0,300,358],'g_gloves_carry':[1208,0,300,358],'g_gloves_cheer':[0,360,300,358],'g_gloves_idle':[302,360,300,358],'g_helmet':[604,360,300,358],'g_mask':[906,360,300,358],'t_carry':[1208,360,300,358],'t_cheer':[0,720,300,358],'t_idle':[302,720,300,358],'t_oops':[604,720,300,358],'f_bin':[906,720,300,300],'f_cart':[1208,720,300,300],'f_door':[0,1080,300,300],'f_dooropen':[302,1080,300,300],'f_machine':[604,1080,300,300],'f_machineoff':[906,1080,300,300],'f_shelf':[1208,1080,300,300],'f_table':[0,1382,300,300],'f_tank':[302,1382,300,300],'f_crate':[604,1382,300,260],'f_truck':[906,1382,300,231],'i_boots':[1208,1382,200,200],'i_box':[1410,1382,200,200],'i_broom':[0,1684,200,200],'i_can':[202,1684,200,200],'i_ext':[404,1684,200,200],'i_gloves':[606,1684,200,200],'i_hammer':[808,1684,200,200],'i_helmet':[1010,1684,200,200],'i_ladder':[1212,1684,200,200],'i_mask':[1414,1684,200,200],'i_oil':[0,1886,200,200],'i_potato':[202,1886,200,200],'i_shovel':[404,1886,200,200],'i_trash':[606,1886,200,200],'f_plants':[808,1886,300,186]};
  /* ---- everything you may want to tune ---- */
  var CFG = window.SHIFT_CONFIG = { walkMs: 420, praiseMs: 1150, stopSec: 4, fastSec: 9, idleHintSec: 22, patienceSec: 16, rate: .92, slowRate: .6, star3: .8, star2: .55, sfx: .5 };
  /* word: [Korean, sound, English, Sinhala, Tamil] */
  var W = {
    helmet: ['안전모', 'anjeonmo', 'safety helmet', 'ආරක්ෂිත හිස්වැසුම', 'பாதுகாப்பு தலைக்கவசம்'], gloves: ['장갑', 'janggap', 'gloves', 'අත්වැසුම්', 'கையுறைகள்'], boots: ['안전화', 'anjeonhwa', 'safety boots', 'ආරක්ෂිත සපත්තු', 'பாதுகாப்பு காலணி'], mask: ['마스크', 'maseukeu', 'mask', 'මුඛ ආවරණය', 'முகக்கவசம்'],
    box: ['상자', 'sangja', 'box', 'පෙට්ටිය', 'பெட்டி'], hammer: ['망치', 'mangchi', 'hammer', 'මිටිය', 'சுத்தியல்'], broom: ['빗자루', 'bitjaru', 'broom', 'කොස්ස', 'துடைப்பம்'], trash: ['쓰레기', 'sseuregi', 'rubbish', 'කුණු', 'குப்பை'], ext: ['소화기', 'sohwagi', 'fire extinguisher', 'ගිනි නිවන උපකරණය', 'தீயணைப்பான்'], ladder: ['사다리', 'sadari', 'ladder', 'ඉණිමඟ', 'ஏணி'], oil: ['기름', 'gireum', 'oil', 'තෙල්', 'எண்ணெய்'], shovel: ['삽', 'sap', 'shovel', 'සවල', 'மண்வெட்டி'], can: ['물뿌리개', 'mulppurigae', 'watering can', 'වතුර මල', 'நீர்த் தெளிப்பான்'], potato: ['감자', 'gamja', 'potatoes', 'අල', 'உருளைக்கிழங்கு'],
    shelf: ['선반', 'seonban', 'shelf', 'රාක්කය', 'அலமாரி'], table: ['작업대', 'jageopdae', 'workbench', 'වැඩ මේසය', 'வேலை மேசை'], cart: ['카트', 'kateu', 'cart', 'ට්‍රොලිය', 'தள்ளுவண்டி'], door: ['문', 'mun', 'door', 'දොර', 'கதவு'], machine: ['기계', 'gigye', 'machine', 'යන්ත්‍රය', 'இயந்திரம்'], bin: ['쓰레기통', 'sseuregitong', 'rubbish bin', 'කුණු බඳුන', 'குப்பைத் தொட்டி'], truck: ['트럭', 'teureok', 'truck', 'ට්‍රක් රථය', 'லாரி'], plants: ['밭', 'bat', 'field', 'වගා බිම', 'வயல்'], crate: ['바구니', 'baguni', 'basket', 'කූඩය', 'கூடை'], tank: ['물탱크', 'multaengkeu', 'water tank', 'වතුර ටැංකිය', 'தண்ணீர் தொட்டி'], boss: ['사장님', 'sajangnim', 'boss', 'ලොක්කා', 'முதலாளி'], me: ['저', 'jeo', 'me', 'මම', 'நான்']
  };
  var V = {
    kkida: ['끼다', 'kkida', 'to put on (gloves)', 'දාගන්නවා (අත්වැසුම්)', 'அணிய (கையுறை)'], sseuda: ['쓰다', 'sseuda', 'to put on (head or face)', 'දාගන්නවා (හිසට, මුහුණට)', 'அணிய (தலை, முகம்)'], sinda: ['신다', 'sinda', 'to put on (feet)', 'දාගන්නවා (පාදවලට)', 'அணிய (கால்)'], beotda: ['벗다', 'beotda', 'to take off', 'ගලවනවා', 'கழற்ற'], dadda: ['닫다', 'datda', 'to close', 'වහනවා', 'மூட'], nota: ['놓다', 'nota', 'to put down', 'තියනවා', 'வைக்க'], sitda: ['싣다', 'sitda', 'to load', 'පටවනවා', 'ஏற்ற'], beorida: ['버리다', 'beorida', 'to throw away', 'විසි කරනවා', 'எறிய'], gajyeo: ['가져오다', 'gajyeooda', 'to bring', 'ගේනවා', 'கொண்டு வர'], manjida: ['만지다', 'manjida', 'to touch', 'අල්ලනවා', 'தொட'], damda: ['담다', 'damda', 'to put in', 'දානවා', 'உள்ளே போட'], juda: ['주다', 'juda', 'to give', 'දෙනවා', 'கொடுக்க'], kkeuda: ['끄다', 'kkeuda', 'to turn off', 'නිවනවා', 'அணைக்க'], nagada: ['나가다', 'nagada', 'to go out', 'එළියට යනවා', 'வெளியே போக'], omgida: ['옮기다', 'omgida', 'to move, carry', 'ගෙනියනවා', 'நகர்த்த'], wiheom: ['위험', 'wiheom', 'danger', 'අනතුර', 'ஆபத்து'], tteugeo: ['뜨겁다', 'tteugeopda', 'to be hot', 'රස්නෙයි', 'சூடாக இருக்க'], meonjeo: ['먼저', 'meonjeo', 'first', 'මුලින්ම', 'முதலில்'], gae: ['개', 'gae', 'counter for things', 'බඩු ගණන් කරන වචනය', 'பொருட்களை எண்ணும் சொல்']
  };
  /* steps: ['wear',thing] ['off',thing] ['tap',place] ['put',thing,place] ['n',thing,how many,place] ['still'] */
  var DAYS = [
    { ko: '첫날', t: 'Day 1: Getting dressed', d: 'What to wear, and what not to touch', room: 0, fx: ['shelf', 'table', 'machine', 'dooropen'], it: ['gloves', 'helmet', 'boots', 'mask', 'box', 'hammer'], q: [
      ['장갑을 끼세요.', 'Put on the gloves.', 'අත්වැසුම් දාගන්න.', 'கையுறைகளை அணியுங்கள்.', [['wear', 'gloves']], ['gloves', 'kkida']],
      ['안전모를 쓰세요.', 'Put on the safety helmet.', 'ආරක්ෂිත හිස්වැසුම දාගන්න.', 'தலைக்கவசத்தை அணியுங்கள்.', [['wear', 'helmet']], ['helmet', 'sseuda']],
      ['안전화를 신으세요.', 'Put on the safety boots.', 'ආරක්ෂිත සපත්තු දාගන්න.', 'பாதுகாப்பு காலணியை அணியுங்கள்.', [['wear', 'boots']], ['boots', 'sinda']],
      ['마스크를 쓰세요.', 'Put on the mask.', 'මුඛ ආවරණය දාගන්න.', 'முகக்கவசத்தை அணியுங்கள்.', [['wear', 'mask']], ['mask']],
      ['문을 닫으세요.', 'Close the door.', 'දොර වහන්න.', 'கதவை மூடுங்கள்.', [['tap', 'door']], ['door', 'dadda']],
      ['상자를 작업대에 놓으세요.', 'Put the box on the workbench.', 'පෙට්ටිය වැඩ මේසය උඩ තියන්න.', 'பெட்டியை வேலை மேசையில் வையுங்கள்.', [['put', 'box', 'table']], ['box', 'table', 'nota']],
      ['기계가 뜨거워요. 만지지 마세요!', 'The machine is hot. Don’t touch it!', 'යන්ත්‍රය රස්නෙයි. අල්ලන්න එපා!', 'இயந்திரம் சூடாக உள்ளது. தொடாதீர்கள்!', [['still']], ['machine', 'tteugeo', 'manjida']],
      ['장갑을 벗으세요.', 'Take off the gloves.', 'අත්වැසුම් ගලවන්න.', 'கையுறைகளைக் கழற்றுங்கள்.', [['off', 'gloves']], ['beotda']]] },
    { ko: '둘째 날', t: 'Day 2: Moving things', d: 'Boxes, a cart and counting', room: 0, fx: ['shelf', 'cart', 'bin', 'door'], it: ['box', 'ladder', 'trash', 'broom', 'hammer', 'oil'], q: [
      ['상자를 카트에 실으세요.', 'Load the box onto the cart.', 'පෙට්ටිය ට්‍රොලියට පටවන්න.', 'பெட்டியை தள்ளுவண்டியில் ஏற்றுங்கள்.', [['put', 'box', 'cart']], ['cart', 'sitda']],
      ['망치를 선반에 놓으세요.', 'Put the hammer on the shelf.', 'මිටිය රාක්කයේ තියන්න.', 'சுத்தியலை அலமாரியில் வையுங்கள்.', [['put', 'hammer', 'shelf']], ['hammer', 'shelf']],
      ['상자를 두 개 실으세요.', 'Load two boxes.', 'පෙට්ටි දෙකක් පටවන්න.', 'இரண்டு பெட்டிகளை ஏற்றுங்கள்.', [['n', 'box', 2, 'cart']], ['gae']],
      ['쓰레기를 버리세요.', 'Throw away the rubbish.', 'කුණු විසි කරන්න.', 'குப்பையை எறியுங்கள்.', [['put', 'trash', 'bin']], ['trash', 'beorida', 'bin']],
      ['빗자루를 가져오세요.', 'Bring me the broom.', 'කොස්ස ගේන්න.', 'துடைப்பத்தைக் கொண்டு வாருங்கள்.', [['put', 'broom', 'boss']], ['broom', 'gajyeo']],
      ['사다리가 위험해요. 올라가지 마세요!', 'The ladder is dangerous. Don’t climb it!', 'ඉණිමඟ අනතුරුදායකයි. නගින්න එපා!', 'ஏணி ஆபத்தானது. ஏறாதீர்கள்!', [['still']], ['ladder', 'wiheom']],
      ['상자를 네 개 실으세요.', 'Load four boxes.', 'පෙට්ටි හතරක් පටවන්න.', 'நான்கு பெட்டிகளை ஏற்றுங்கள்.', [['n', 'box', 4, 'cart']], []],
      ['기름을 선반에 놓고 문을 여세요.', 'Put the oil on the shelf and open the door.', 'තෙල් රාක්කයේ තියලා දොර අරින්න.', 'எண்ணெயை அலமாரியில் வைத்துவிட்டு கதவைத் திறங்கள்.', [['put', 'oil', 'shelf'], ['tap', 'door']], ['oil']]] },
    { ko: '셋째 날', t: 'Day 3: On the farm', d: 'Potatoes, water and a truck', room: 1, fx: ['plants', 'tank', 'crate', 'truck'], it: ['can', 'shovel', 'potato', 'box', 'gloves', 'trash'], q: [
      ['장갑을 끼세요.', 'Put on the gloves.', 'අත්වැසුම් දාගන්න.', 'கையுறைகளை அணியுங்கள்.', [['wear', 'gloves']], []],
      ['물뿌리개를 가져오세요.', 'Bring me the watering can.', 'වතුර මල ගේන්න.', 'நீர்த் தெளிப்பானைக் கொண்டு வாருங்கள்.', [['put', 'can', 'boss']], ['can']],
      ['밭에 물을 주세요.', 'Water the field.', 'වගා බිමට වතුර දාන්න.', 'வயலுக்கு தண்ணீர் ஊற்றுங்கள்.', [['put', 'can', 'plants']], ['plants', 'juda']],
      ['감자를 바구니에 담으세요.', 'Put the potatoes in the basket.', 'අල කූඩයට දාන්න.', 'உருளைக்கிழங்கை கூடையில் போடுங்கள்.', [['put', 'potato', 'crate']], ['potato', 'crate', 'damda']],
      ['삽을 트럭에 실으세요.', 'Load the shovel onto the truck.', 'සවල ට්‍රක් එකට පටවන්න.', 'மண்வெட்டியை லாரியில் ஏற்றுங்கள்.', [['put', 'shovel', 'truck']], ['shovel', 'truck']],
      ['상자를 세 개 실으세요.', 'Load three boxes.', 'පෙට්ටි තුනක් පටවන්න.', 'மூன்று பெட்டிகளை ஏற்றுங்கள்.', [['n', 'box', 3, 'truck']], []],
      ['물탱크를 만지지 마세요!', 'Don’t touch the water tank!', 'වතුර ටැංකිය අල්ලන්න එපා!', 'தண்ணீர் தொட்டியைத் தொடாதீர்கள்!', [['still']], ['tank']],
      ['쓰레기를 트럭에 싣고 장갑을 벗으세요.', 'Load the rubbish on the truck, then take off your gloves.', 'කුණු ට්‍රක් එකට පටවලා අත්වැසුම් ගලවන්න.', 'குப்பையை லாரியில் ஏற்றிவிட்டு கையுறைகளைக் கழற்றுங்கள்.', [['put', 'trash', 'truck'], ['off', 'gloves']], []]] },
    { ko: '넷째 날', t: 'Day 4: Stay safe', d: 'Warnings come fast. Listen for them', room: 0, fx: ['shelf', 'table', 'machine', 'door'], it: ['helmet', 'gloves', 'ext', 'oil', 'box', 'boots'], q: [
      ['먼저 안전모를 쓰세요.', 'Put on the helmet first.', 'මුලින්ම හිස්වැසුම දාගන්න.', 'முதலில் தலைக்கவசத்தை அணியுங்கள்.', [['wear', 'helmet']], ['meonjeo']],
      ['기계를 끄세요.', 'Turn off the machine.', 'යන්ත්‍රය නිවන්න.', 'இயந்திரத்தை அணையுங்கள்.', [['tap', 'machine']], ['kkeuda']],
      ['위험해요! 밖으로 나가세요!', 'Danger! Go outside!', 'අනතුරක්! එළියට යන්න!', 'ஆபத்து! வெளியே போங்கள்!', [['tap', 'door']], ['wiheom', 'nagada'], 'fast'],
      ['장갑을 끼고 상자를 옮기세요. 작업대로요.', 'Put on gloves and move the box. To the workbench.', 'අත්වැසුම් දාගෙන පෙට්ටිය ගෙනියන්න. වැඩ මේසයට.', 'கையுறை அணிந்து பெட்டியை நகர்த்துங்கள். வேலை மேசைக்கு.', [['wear', 'gloves'], ['put', 'box', 'table']], ['omgida']],
      ['멈추세요! 움직이지 마세요!', 'Stop! Don’t move!', 'නවතින්න! හෙල්ලෙන්න එපා!', 'நில்லுங்கள்! அசையாதீர்கள்!', [['still']], []],
      ['불이야! 소화기를 가져오세요!', 'Fire! Bring the extinguisher!', 'ගින්නක්! ගිනි නිවන උපකරණය ගේන්න!', 'தீ! தீயணைப்பானைக் கொண்டு வாருங்கள்!', [['put', 'ext', 'boss']], ['ext', 'gajyeo'], 'fast'],
      ['기름을 만지지 마세요. 위험해요.', 'Don’t touch the oil. It’s dangerous.', 'තෙල් අල්ලන්න එපා. අනතුරුදායකයි.', 'எண்ணெயைத் தொடாதீர்கள். ஆபத்து.', [['still']], ['oil', 'manjida']],
      ['기계를 끄고 문을 여세요.', 'Turn off the machine and open the door.', 'යන්ත්‍රය නිවලා දොර අරින්න.', 'இயந்திரத்தை அணைத்துவிட்டு கதவைத் திறங்கள்.', [['tap', 'machine'], ['tap', 'door']], []]] },
    { ko: '다섯째 날', t: 'Day 5: The busy boss', d: 'Short, casual Korean, the way people really shout it', room: 0, casual: 1, fx: ['shelf', 'cart', 'bin', 'dooropen'], it: ['hammer', 'box', 'trash', 'broom', 'ladder', 'gloves'], q: [
      ['저기, 망치 좀 갖다줘.', 'Hey, bring me the hammer.', 'මේ, මිටිය ටිකක් ගෙනත් දෙන්න.', 'இங்கே பாரு, சுத்தியலைக் கொண்டு வா.', [['put', 'hammer', 'boss']], ['hammer']],
      ['문 좀 닫아.', 'Shut the door.', 'දොර වහන්න.', 'கதவை மூடு.', [['tap', 'door']], ['dadda']],
      ['상자 세 개만 실어.', 'Load just three boxes.', 'පෙට්ටි තුනක් විතරක් පටවන්න.', 'மூன்று பெட்டிகளை மட்டும் ஏற்று.', [['n', 'box', 3, 'cart']], ['sitda']],
      ['그거 만지지 마!', 'Don’t touch that!', 'ඒක අල්ලන්න එපා!', 'அதைத் தொடாதே!', [['still']], ['manjida']],
      ['쓰레기 좀 버려.', 'Take out the rubbish.', 'කුණු විසි කරන්න.', 'குப்பையை எறி.', [['put', 'trash', 'bin']], ['beorida']],
      ['장갑 끼고 해.', 'Wear gloves when you do it.', 'අත්වැසුම් දාගෙන කරන්න.', 'கையுறை அணிந்து செய்.', [['wear', 'gloves']], ['kkida']],
      ['사다리 저쪽 선반에 놔.', 'Put the ladder over there, on the shelf.', 'ඉණිමඟ අර රාක්කයේ තියන්න.', 'ஏணியை அங்கே அலமாரியில் வை.', [['put', 'ladder', 'shelf']], ['ladder', 'shelf']],
      ['빗자루 갖다주고 문 열어.', 'Bring me the broom, then open the door.', 'කොස්ස ගෙනත් දීලා දොර අරින්න.', 'துடைப்பத்தைக் கொடுத்துவிட்டு கதவைத் திற.', [['put', 'broom', 'boss'], ['tap', 'door']], ['broom']]] }];
  var PRAISE = [['좋아요!', 'Good!'], ['맞아요!', 'That’s right!'], ['잘했어요!', 'Well done!'], ['네, 그거예요!', 'Yes, that’s it!']];
  var L = { en: 2, si: 3, ta: 4 };
  /* ---- saved on this device ---- */
  var ls = { get: function (k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v } catch (e) { return d } }, set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} } };
  var S = Object.assign({ best: {}, sound: 1, ear: 0 }, ls.get('tomolo.shift', {})), sup = ls.get('tomolo.support', 'en'); if (!L[sup]) sup = 'en';
  function save() { ls.set('tomolo.shift', S) }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function $(s) { return root.querySelector(s) } function $$(s) { return [].slice.call(root.querySelectorAll(s)) }
  function track(n, d) { window.tomoloTrack && tomoloTrack(n, d) }
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  /* ---- voice: a Korean voice on the device, or the one the page is given ---- */
  var tts = null, speaking = 0; try { if (window.claude && claude.use) claude.use('tts').then(function (t) { tts = t; if (!G) title() }, function () {}) } catch (e) {}
  function voice() { try { return speechSynthesis.getVoices().filter(function (v) { return /^ko/i.test(v.lang) })[0] } catch (e) {} }
  function heard() { return !!(S.sound && (voice() || tts)) }
  function hush() { speaking++; try { speechSynthesis.cancel() } catch (e) {} if (tts) try { tts.stop() } catch (e) {} }
  function say(t, slow, who) { if (!S.sound) return; hush(); var v = voice(), r = slow ? CFG.slowRate : CFG.rate * (G && DAYS[G.day].casual ? 1.12 : 1);
    if (v) { var u = new SpeechSynthesisUtterance(t); u.voice = v; u.lang = v.lang; u.rate = r; u.pitch = who === 'me' ? 1.25 : .9; talk(1); u.onend = u.onerror = function () { talk(0) }; speechSynthesis.speak(u) }
    else if (tts) { var my = speaking; talk(1); tts.speak(t, { language: 'ko', rate: r }).then(function () { if (my === speaking) talk(0) }, function () { talk(0) }) } }
  function talk(on) { var b = $('#boss'); if (b) b.classList.toggle('talk', !!on) }
  /* ---- small sounds made on the spot ---- */
  var ac; function tone(f, t, d, type, g) { if (!S.sound || !CFG.sfx) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); var o = ac.createOscillator(), v = ac.createGain(), n = ac.currentTime + t; o.type = type || 'sine'; o.frequency.value = f; v.gain.setValueAtTime(0, n); v.gain.linearRampToValueAtTime((g || .16) * CFG.sfx, n + .01); v.gain.exponentialRampToValueAtTime(.0001, n + d); o.connect(v); v.connect(ac.destination); o.start(n); o.stop(n + d + .02) } catch (e) {} }
  var FX = { good: function (n) { var k = Math.pow(1.06, Math.min(n || 0, 7)); tone(523 * k, 0, .16); tone(659 * k, .08, .16); tone(784 * k, .16, .28) }, soft: function () { tone(220, 0, .18, 'triangle', .14); tone(185, .1, .2, 'triangle', .12) }, step: function () { tone(150, 0, .06, 'triangle', .1) }, pick: function () { tone(420, 0, .07, 'triangle', .14) }, alarm: function () { for (var i = 0; i < 3; i++) { tone(740, i * .3, .13, 'square', .05); tone(560, i * .3 + .15, .13, 'square', .05) } }, end: function () { [523, 659, 784, 1046].forEach(function (f, i) { tone(f, i * .12, .35) }) } };

  /* ---- pictures ---- */
  function spr(k, cls) { var a = A[k]; return '<i class="sp ' + (cls || '') + '" aria-hidden="true" style="aspect-ratio:' + a[2] + '/' + a[3] + ';background-size:' + (SW / a[2] * 100).toFixed(3) + '% ' + (SH / a[3] * 100).toFixed(3) + '%;background-position:' + (a[0] / (SW - a[2]) * 100).toFixed(3) + '% ' + (a[1] / (SH - a[3]) * 100).toFixed(3) + '%"></i>' }
  function me() { return ['idle', 'carry', 'cheer', 'oops'].map(function (p) { return spr('t_' + p, 'po ' + p) }).join('') + spr('g_boots', 'ge boots') + spr('g_mask', 'ge mask') + spr('g_helmet', 'ge helmet') + ['idle', 'carry', 'cheer'].map(function (p) { return spr('g_gloves_' + p, 'ge gloves gl-' + p) }).join('') }
  var FXW = { shelf: 25, table: 27, machine: 25, door: 24, dooropen: 24, cart: 26, bin: 17, truck: 30, plants: 27, tank: 18, crate: 20 }, FXX = [14, 39, 64, 87], IX = [[12, 74], [31, 73], [12, 96], [31, 97], [70, 97], [89, 97]];

  /* ---- title ---- */
  var G = null, timers = [];
  function after(ms, f) { var t = setTimeout(f, ms); timers.push(t); return t }
  function clear() { timers.forEach(clearTimeout); timers = [] }
  function stars(n) { return '<span class="st" role="img" aria-label="' + (n || 0) + ' of 3 stars">' + [1, 2, 3].map(function (i) { return '<svg viewBox="0 0 24 24" class="' + (i <= n ? 'on' : '') + '"><path d="M12 2.6l2.9 6 6.5.9-4.700 4.600 1.100 6.500L12 17.500l-5.800 3.100 1.100-6.500L2.600 9.500l6.500-.9z"/></svg>' }).join('') + '</span>' }
  function langs() { return '<div class="sh-lang" role="group" aria-label="Meanings in">' + [['en', 'English'], ['si', 'සිංහල'], ['ta', 'தமிழ்']].map(function (l) { return '<button type="button" lang="' + l[0] + '" data-lang="' + l[0] + '" aria-pressed="' + (l[0] === sup) + '">' + l[1] + '</button>' }).join('') + '</div>' }
  function title() {
    clear(); hush(); G = null; document.body.classList.remove('playing'); var next = 0; while (next < 4 && S.best[next + 1]) next++;
    root.innerHTML = '<div class="sh-home"><div class="sh-art" aria-hidden="true"><div class="shh h-me on-helmet on-gloves on-boots">' + me() + '</div><div class="shh h-lo">' + spr('b_talk') + '</div><p class="sh-bub" lang="ko">장갑을 끼세요!</p></div><div class="sh-menu"><h1>First Shift <span lang="ko">첫 출근</span></h1><p class="sh-lead">Your boss speaks Korean. Listen, then do it: pick things up, put them down, or stop. There are no answers to choose from.</p>' + langs() +
      '<ol class="sh-days">' + DAYS.map(function (d, i) { return '<li><button type="button" data-day="' + i + '"' + (i === next ? ' class="next"' : '') + '><span><b>' + esc(d.t) + '</b><small>' + esc(d.d) + '</small></span>' + stars((S.best[i + 1] || {}).st || 0) + '</button></li>' }).join('') + '</ol><p class="sh-note">Five short days, about three minutes each. ' + (heard() ? '' : 'No Korean voice was found on this device, so you’ll read the orders instead of hearing them. ') + 'The words you miss go into your Tomolo review.</p></div></div>';
  }
  /* ---- play ---- */
  function start(day) { clear(); G = { day: day, i: 0, list: DAYS[day].q.map(function (q, i) { return i }), first: 0, total: DAYS[day].q.length, asked: 0, unsafe: 0, streak: 0, miss: {}, wear: {}, seen: S['seen' + day] || 0 }; document.body.classList.add('playing'); if (day === 3 || day === 4) { G.wear.mask = 0 } draw(); order(); track('shift_start', { day: day + 1 }) }
  function draw() { var d = DAYS[G.day];
    root.innerHTML = '<div class="sh-play"><header class="sh-top"><button type="button" class="ic" data-home aria-label="Leave this day"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="sh-bar" role="progressbar" aria-label="Orders done" aria-valuemin="0" aria-valuemax="' + G.total + '" aria-valuenow="0"><i></i></div><button type="button" class="ic" data-snd aria-pressed="' + !!S.sound + '" aria-label="Sound"><svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path class="wv" d="M16.500 8.500a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12"/></svg></button></header>' +
      '<div class="sh-say" aria-live="polite"><p class="ko" lang="ko" id="ord"></p><p class="mean" id="mean"></p></div>' +
      '<div class="stage" id="stage" style="background-position:' + (d.room ? '100%' : '0') + ' 0"><div class="ring" id="ring" hidden><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44"/></svg><b></b></div></div>' +
      '<div class="sh-help" role="group" aria-label="Ask the boss"><button type="button" data-ask="again"><b lang="ko">다시 말해 주세요</b><small>Say it again</small></button><button type="button" data-ask="slow"><b lang="ko">천천히요</b><small>Slowly, please</small></button><button type="button" data-ask="what"><b lang="ko">무슨 뜻이에요?</b><small>What is it?</small></button></div></div>' }
  function pct(v) { return v + '%' }
  function scene(q) { var d = DAYS[G.day], st = $('#stage'), h = '', nbox = 0; q.steps.forEach(function (s) { if (s[0] === 'n') nbox = Math.max(5, s[2] + 1) });
    d.fx.forEach(function (f, i) { var k = f === 'dooropen' ? 'door' : f, pic = k === 'door' ? (G.door == null ? f : G.door) : k === 'machine' && G.off ? 'machineoff' : f; h += '<button type="button" class="ob fx" data-id="' + k + '" aria-label="' + W[k][0] + '" style="left:' + pct(FXX[i]) + ';top:' + pct(k === 'door' ? 47 : 52) + ';width:' + pct(FXW[f]) + ';z-index:' + (k === 'door' ? 2 : 10) + '">' + spr('f_' + pic) + '<span class="lb" lang="ko">' + W[k][0] + '</span></button>' });
    if (nbox) { for (var i = 0; i < nbox; i++) { var p = [[12, 74], [31, 74], [12, 96], [31, 97], [70, 97], [89, 97]][i]; h += ob('box', p, i) } }
    else { var it = d.it.slice(), r = shuffle([0, 1, 2, 3, 4, 5]); it.forEach(function (k, n) { if (!(G.wear[k])) h += ob(k, IX[r[n]], '') }) }
    h += '<button type="button" class="ob boss" id="boss" data-id="boss" aria-label="사장님" style="left:85%;top:78%;width:19%;z-index:39">' + spr('b_talk', 'b1') + spr('b_happy', 'b2') + spr('b_alarm', 'b3') + '</button>';
    h += '<button type="button" class="ob me" id="me" data-id="me" aria-label="Tomo, you" style="left:51%;top:84%;width:22%;z-index:42"><span class="bd">' + me() + '</span><span class="held"></span></button>';
    $$('.ob').forEach(function (o) { o.remove() }); st.insertAdjacentHTML('beforeend', h); dress() }
  function ob(k, p, n) { return '<button type="button" class="ob it" data-id="' + k + '" data-n="' + n + '" aria-label="' + W[k][0] + '" style="left:' + pct(p[0]) + ';top:' + pct(p[1]) + ';width:16.500%;z-index:' + Math.round(p[1] / 2) + '">' + spr('i_' + k) + '<span class="lb" lang="ko">' + W[k][0] + '</span></button>' }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t } return a }
  function dress() { var m = $('#me'); if (m) ['helmet', 'gloves', 'boots', 'mask'].forEach(function (k) { m.classList.toggle('on-' + k, !!G.wear[k]) }) }
  function pose(p) { var m = $('#me'); if (!m) return; ['carry', 'cheer', 'oops'].forEach(function (x) { m.classList.toggle('p-' + x, x === p) }) }
  function order() {
    clear(); if (G.i >= G.list.length) { finish(); return }
    var id = G.list[G.i], r = DAYS[G.day].q[id], q = G.q = { id: id, ko: r[0], en: r[1], si: r[2], ta: r[3], steps: r[4], words: r[5], fast: r[6] === 'fast', at: 0, hold: null, bad: 0, help: 0, n: 0, retry: G.i >= G.total, lock: 1, clean: 1 };
    G.held = null; if (q.steps.some(function (s) { return s[0] === 'tap' && s[1] === 'door' })) G.door = /닫/.test(q.ko) ? 'dooropen' : 'door'; if (q.steps.some(function (s) { return s[0] === 'tap' && s[1] === 'machine' })) G.off = 0;
    q.steps.forEach(function (s) { if (s[0] === 'off') G.wear[s[1]] = 1; if (s[0] === 'wear') G.wear[s[1]] = 0 });
    scene(q); bar(); pose(''); $('#boss').classList.toggle('alarm', q.fast || /멈추/.test(q.ko)); $('#boss').classList.remove('happy');
    var teach = G.day === 0 && G.i < 2 && !q.retry; q.ear = S.ear && heard();
    text(q.ear ? '<button type="button" class="see" data-see>Show the words</button>' : esc(q.ko), teach ? q[sup] : ''); if (teach) after(1100, function () { glow(need()) });
    $('#stage').classList.toggle('hot', q.fast); var fr = $('.fire'); if (fr) fr.remove(); if (/불이야/.test(q.ko)) $('#stage').insertAdjacentHTML('beforeend', '<span class="fire" aria-hidden="true"><i></i><i></i></span>');
    if (q.fast || /멈추/.test(q.ko)) FX.alarm(); after(q.fast ? 500 : 250, function () { say(q.ko) });
    if (q.steps[0][0] === 'still') { after(500, function () { q.lock = 0; if (G.day === 0) ring(CFG.stopSec, 'wait', function () { done() }); else after(CFG.stopSec * 1000, function () { if (G && G.q === q) done() }) }) } else { after(300, function () { q.lock = 0 }); if (q.fast) after(700, function () { ring(CFG.fastSec, 'fast', function () { late() }) }) }
    idle() }
  function text(ko, mean) { $('#ord').innerHTML = ko; $('#mean').textContent = mean || ''; $('#mean').lang = sup }
  function idle() { clearTimeout(G.idle); var q = G.q; if (q.steps[0][0] === 'still') return; G.idle = after(CFG.idleHintSec * 1000, function () { if (G && G.q === q) { q.help < 1 ? help('what', 1) : glow(need()); idle() } }) }
  function bar() { var b = $('.sh-bar'), k = Math.min(G.i, G.total); b.querySelector('i').style.transform = 'scaleX(' + k / G.total + ')'; b.setAttribute('aria-valuenow', k) }
  function ring(sec, cls, end) { var r = $('#ring'), c = r.querySelector('circle'), b = r.querySelector('b'), left = sec; r.hidden = false; r.className = 'ring ' + cls; c.style.animation = 'none'; void c.getBoundingClientRect(); c.style.animation = 'sh-ring ' + sec + 's linear forwards'; b.textContent = left; var my = G.q; (function tick() { after(1000, function () { if (!G || G.q !== my) return; left--; if (left <= 0) { r.hidden = true; end() } else { b.textContent = left; tick() } }) })() }
  /* what the current step needs next */
  function need() { var q = G.q, s = q.steps[q.at]; if (!s) return ''; if (s[0] === 'off') return 'me'; if (s[0] === 'put') return q.hold ? s[2] : s[1]; if (s[0] === 'n') return q.n < s[2] ? s[1] : 'ok'; return s[1] }
  function el(id) { return $('.ob[data-id="' + id + '"]:not(.gone)') }
  function glow(id) { $$('.glow').forEach(function (x) { x.classList.remove('glow') }); var e = id === 'ok' ? $('#okb') : el(id); if (e) { e.classList.add('glow'); after(2600, function () { e.classList.remove('glow') }) } }
  function walk(e, then) { var m = $('#me'), x = parseFloat(e.style.left), y = parseFloat(e.style.top), fx = e.classList.contains('fx'), nx = Math.max(11, Math.min(89, x + (e.id === 'boss' ? -17 : x > 80 ? -3 : 0))), ny = fx ? 66 : Math.max(66, Math.min(97, y - 1)); m.style.setProperty('--w', CFG.walkMs + 'ms'); m.classList.add('go'); m.style.left = pct(nx); m.style.top = pct(ny); m.style.zIndex = fx ? 30 : Math.round(ny / 2) + 6; FX.step(); after(160, FX.step); after(calm.matches ? 60 : CFG.walkMs, function () { m.classList.remove('go'); then() }) }
  function tap(id, e) { var q = G.q; if (!q || q.lock) return; var s = q.steps[q.at]; idle();
    if (s[0] === 'still') { G.unsafe++; q.lock = 1; clear(); $('#ring').hidden = true; miss(); pose('oops'); FX.soft(); shake(); text(esc(q.ko), q[sup]); say(q.ko, 1); after(2600, function () { requeue(); G.i++; order() }); return }
    if (id === 'boss' && need() !== 'boss') { help('again'); return }
    if (s[0] === 'off') { if (id === 'me') { q.lock = 1; G.wear[s[1]] = 0; dress(); FX.pick(); step() } else wrong(id, e); return }
    if (id === 'me') return;
    if (s[0] === 'n') { if (id === s[1] && !e.classList.contains('gone')) { load(e, s) } else if (id === s[3]) { count() } else wrong(id, e); return }
    if (id !== need()) { wrong(id, e); return }
    q.lock = 1; walk(e, function () {
      if (s[0] === 'wear') { e.classList.add('gone'); G.wear[id] = 1; dress(); FX.pick(); step(); return }
      if (s[0] === 'tap') { var pic = id === 'door' ? (G.door = (G.door || 'door') === 'door' ? 'dooropen' : 'door') : id === 'machine' ? (G.off = 1, 'machineoff') : id; e.querySelector('.sp').outerHTML = spr('f_' + pic); FX.pick(); step(); return }
      if (!q.hold) { q.hold = id; e.classList.add('gone'); $('#me .held').innerHTML = spr('i_' + id); pose('carry'); FX.pick(); q.lock = 0; idle(); return }
      var it = q.hold; q.hold = null; $('#me .held').innerHTML = ''; pose(''); drop(it, e, 0); step() }) }
  function drop(it, e, n) { if (e.id === 'boss') return; var on = document.createElement('span'); on.className = 'pl on-' + e.dataset.id; on.style.setProperty('--n', n || 0); on.innerHTML = spr('i_' + it); e.appendChild(on); FX.pick() }
  function load(e, s) { var q = G.q; e.classList.add('gone'); drop(s[1], el(s[3]), q.n); q.n++; if (!$('#okb')) { $('#stage').insertAdjacentHTML('beforeend', '<button type="button" id="okb"><b lang="ko">다 했어요</b><small>All done</small></button>') } $('#okb').setAttribute('aria-label', q.n + ' loaded. 다 했어요, all done') }
  function count() { var q = G.q, s = q.steps[q.at]; if (q.lock) return; if (q.n === s[2]) { q.lock = 1; $('#okb').remove(); step() } else { miss(); q.bad++; FX.soft(); shake(); var N = ['', '한', '두', '세', '네', '다섯', '여섯']; text(esc('아니요, ' + N[s[2]] + ' 개예요.'), sup === 'en' ? 'No, ' + s[2] + '. You loaded ' + q.n + '.' : q[sup] + ' (' + s[2] + ')'); say('아니요, ' + N[s[2]] + ' 개예요.'); q.lock = 1; after(1900, function () { q.n = 0; scene(q); var o = $('#okb'); o && o.remove(); text(esc(q.ko), q.bad > 1 ? q[sup] : ''); q.lock = 0 }) } }
  function step() { var q = G.q; q.at++; q.hold = null; if (q.at >= q.steps.length) done(); else { q.lock = 0; idle() } }
  function miss() { var q = G.q; q.clean = 0; q.words.concat(q.steps.map(function (s) { return s[1] })).forEach(function (k) { if (k && (W[k] || V[k])) G.miss[k] = 1 }); if (!q.words.length && q.steps[0][0] === 'still') G.miss.manjida = 1 }
  /* a wrong thing teaches its own name, then the order is said again */
  function wrong(id, e) { var q = G.q; q.bad++; miss(); G.streak = 0; q.lock = 1; FX.soft(); shake(); e.classList.add('name'); var w = W[id], t = '이건 ' + w[0] + (jong(w[0]) ? '이에요.' : '예요.'); if (id === 'boss') t = '저 말고요!'; text(esc(t), (id === 'boss' ? { en: 'Not me!', si: 'මම නෙමෙයි!', ta: 'நான் இல்லை!' }[sup] : w[L[sup]])); say(t);
    after(1700, function () { e.classList.remove('name'); if (!G || G.q !== q) return; q.lock = 0; text(esc(q.ko), q.bad > 1 || q.help ? q[sup] : ''); say(q.ko, q.bad > 1); if (q.bad > 1) glow(need()) }) }
  function jong(w) { return (w.charCodeAt(w.length - 1) - 44032) % 28 > 0 }
  function late() { var q = G.q; if (q.lock && q.at >= q.steps.length) return; miss(); q.help = 1; FX.soft(); text(esc(q.ko), q[sup]); say(q.ko); glow(need()) }
  function shake() { if (calm.matches) return; var s = $('#stage'); s.classList.remove('shake'); void s.offsetWidth; s.classList.add('shake') }
  function requeue() { var q = G.q; if (!q.retry && G.list.length < G.total + 4) G.list.push(q.id) }
  function done() { var q = G.q; q.lock = 1; clear(); $('#stage').classList.remove('hot'); var fr = $('.fire'); if (fr) fr.remove(); $('#ring').hidden = true; var ok = q.clean && !q.retry; if (ok) { G.first++; G.streak++ } else if (!q.clean) requeue(); FX.good(G.streak); pose('cheer'); $('#boss').classList.add('happy'); $('#boss').classList.remove('alarm'); var p = PRAISE[q.id % PRAISE.length]; text(esc(q.ko), q[sup]); if (!calm.matches) burst(); after(150, function () { say(p[0]) }); q.words.forEach(function (k) { learn(k, !q.clean) }); after(CFG.praiseMs + (heard() ? 500 : 250), function () { G.i++; order() }) }
  function learn(k, bad) { var w = W[k] || V[k]; if (w && window.TomoloReview) TomoloReview.meet('ko', w, bad) }
  function burst() { var h = '', c = ['#FF5A7A', '#2F49D1', '#F6B91C', '#58B27F']; for (var i = 0; i < 14; i++) h += '<i style="--a:' + (i * 25.7) + 'deg;--c:' + c[i % 4] + ';--d:' + (60 + i % 3 * 22) + 'px"></i>'; $('#me').insertAdjacentHTML('beforeend', '<span class="burst" aria-hidden="true">' + h + '</span>') }
  function help(k, auto) { var q = G.q; if (!q || (q.lock && k !== 'again')) return; if (!auto) { G.asked++; q.help++ } if (q.ear && k === 'what') q.ear = 0;
    if (k === 'what') { text(esc(q.ko), q[sup]); if (q.shown || auto) glow(need()); q.shown = 1; say(q.ko) } else { if (q.ear) text('<button type="button" class="see" data-see>Show the words</button>', ''); say(q.ko, k === 'slow'); if (!heard()) { $('#ord').classList.remove('pop'); void $('#ord').offsetWidth; $('#ord').classList.add('pop') } } idle() }
  /* ---- payslip ---- */
  function finish() { clear(); hush(); var d = DAYS[G.day], r = G.first / G.total, st = r >= CFG.star3 && !G.unsafe ? 3 : r >= CFG.star2 ? 2 : 1, old = S.best[G.day + 1] || {}, miss = Object.keys(G.miss), g = G;
    S.best[G.day + 1] = { st: Math.max(st, old.st || 0), r: Math.max(G.first, old.r || 0) }; save(); FX.end(); document.body.classList.remove('playing'); track('shift_done', { day: G.day + 1, first: G.first, unsafe: G.unsafe });
    try { TomoloCloud.ready().then(function (u) { if (u) TomoloCloud.client().then(function (c) { c.rpc('tomolo_save_run', { p_game: 'first-shift', p_stage: g.day + 1, p_right: g.first, p_total: g.total, p_unsafe: g.unsafe, p_asked: g.asked, p_weak: miss.map(function (k) { return (W[k] || V[k])[0] }) }) }) }).catch(function () {}) } catch (e) {}
    function row(a, b, c) { return '<div><dt>' + a + '</dt><dd>' + b + (c ? '<small>' + c + '</small>' : '') + '</dd></div>' }
    root.innerHTML = '<div class="sh-end"><div class="slip"><p class="sh-hi" lang="ko">수고하셨습니다!</p><p class="sh-hi2">Said at the end of every working day in Korea: “Thank you for your hard work.”</p><h1 tabindex="-1">Payslip, ' + esc(d.t.split(':')[0].toLowerCase()) + '</h1>' + stars(st) + '<dl>' + row('Right the first time', G.first + ' of ' + G.total) + row('Unsafe moves', G.unsafe, G.unsafe ? 'When you hear <b lang="ko">지 마세요</b>, keep your hands still' : 'Every warning understood') + row('Times you asked for help', G.asked, 'Asking never costs you anything') + '</dl>' +
      (miss.length ? '<h2>Words to look at again</h2><ul class="sh-w">' + miss.slice(0, 10).map(function (k) { var w = W[k] || V[k]; return '<li><button type="button" data-say="' + w[0] + '"><b lang="ko">' + w[0] + '</b><span lang="' + sup + '">' + esc(w[L[sup]]) + '</span></button></li>' }).join('') + '</ul><p class="sh-note">They are in your <a href="tonight.html">review</a> now.</p>' : '<p>Nothing to go back over. Every order was clear.</p>') +
      '<div class="sh-go">' + (G.day < 4 ? '<button type="button" class="btn b-main" data-day="' + (G.day + 1) + '">' + esc(DAYS[G.day + 1].t.split(':')[0]) + '</button>' : '<a class="btn b-main" href="talk.html">Talk with your boss</a>') + '<button type="button" class="btn b-soft" data-day="' + G.day + '">Work this day again</button><button type="button" class="btn b-soft" data-home>All days</button></div>' + (heard() ? '<label class="sh-ear"><input type="checkbox" data-ear' + (S.ear ? ' checked' : '') + '> Next time, hide the words so I have to listen</label>' : '') + '</div></div>'; G = null; $('h1').focus({ preventScroll: true }); scrollTo(0, 0) }
  root.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var d = b.dataset;
    if ('day' in d) start(+d.day); else if ('home' in d) title(); else if (d.lang) { sup = d.lang; ls.set('tomolo.support', sup); title() } else if ('snd' in d) { S.sound = S.sound ? 0 : 1; save(); if (!S.sound) hush(); b.setAttribute('aria-pressed', !!S.sound); if (G && G.q && G.q.ear && !heard()) { G.q.ear = 0; text(esc(G.q.ko), '') } } else if ('see' in d) { G.q.ear = 0; text(esc(G.q.ko), '') } else if (d.ask) help(d.ask); else if (d.say) say(d.say); else if (b.id === 'okb') count(); else if (d.id && G) tap(d.id, b) });
  root.addEventListener('change', function (e) { if ('ear' in e.target.dataset) { S.ear = e.target.checked ? 1 : 0; save() } });
  document.addEventListener('keydown', function (e) { if (G && !e.metaKey && !e.ctrlKey) { var k = { r: 'again', s: 'slow', m: 'what' }[e.key.toLowerCase()]; if (k) help(k); else if (e.key === 'Escape') title() }
    if (e.key.toLowerCase() === 't' && !/INPUT|TEXTAREA/.test(e.target.tagName)) tweak() });
  document.addEventListener('visibilitychange', function () { if (document.hidden) hush() });
  try { speechSynthesis.addEventListener('voiceschanged', function () { if (!G && $('.sh-home')) title() }) } catch (e) {}
  function tweak() { var p = document.getElementById('shtw'); if (p) { p.remove(); return } p = document.createElement('div'); p.id = 'shtw'; p.innerHTML = '<b>Tuning (press T to close)</b>' + Object.keys(CFG).map(function (k) { var v = CFG[k]; return '<label>' + k + ' <output>' + v + '</output><input type="range" min="0" max="' + (v * 3 || 1) + '" step="' + (v > 50 ? 10 : v > 2 ? 1 : .05) + '" value="' + v + '" data-k="' + k + '"></label>' }).join(''); p.oninput = function (e) { CFG[e.target.dataset.k] = +e.target.value; e.target.previousElementSibling.textContent = e.target.value }; document.body.appendChild(p) }
  window.__shift = { state: function () { return G && { i: G.i, n: G.list.length, need: need(), lock: G.q.lock, still: G.q.steps[0][0] === 'still', first: G.first } }, start: start, days: DAYS, words: W, verbs: V };
  title();
})();
