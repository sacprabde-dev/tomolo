/* Tomolo Play — “Dalbi and the Road to the Moon” (달비의 달맞이 길)
   An original adventure built on public-domain Korean folktales:
   The Sun and the Moon (해와 달이 된 오누이), the Moon Rabbit (옥토끼), the Tale of the Rabbit and the Turtle (별주부전),
   Heungbu and Nolbu (흥부와 놀부), Kongjwi and Patjwi (콩쥐팥쥐), the Woodcutter and the Fairy (선녀와 나무꾼),
   the Dokkaebi tales and the Imugi legend. All text here is original to Tomolo. */
window.PLAY_STORY=(function(){
var CH={ // cast: id → [name, Korean name, role, image, short description]
 dalbi:['Dalbi','달비','hero','dalbi-wave','A moon rabbit who fell to earth'],
 siblings:['Haenim & Dalnim','해님 달님','helper','ch-siblings','Brave brother and sister from the old tale'],
 magpie:['Kkachi','까치','helper','ch-magpie','A magpie who brings good news'],
 swallow:['Jebi','제비','helper','ch-swallow','A grateful swallow with a gourd seed'],
 woodcutter:['Namu','나무꾼','helper','ch-woodcutter','A kind woodcutter with a ferry boat'],
 kongjwi:['Kongjwi','콩쥐','helper','ch-kongjwi','A gentle girl who never gives up'],
 turtle:['Byeoljubu','별주부','helper','ch-turtle','The Dragon King’s turtle — once a rival'],
 halmeoni:['Grandma Samsin','삼신 할머니','healer','ch-halmeoni','A herbalist grandmother with warm tea'],
 sansin:['Mountain Spirit','산신령','healer','ch-sansin','An old spirit with a white beard and a staff'],
 seonnyeo:['Seonnyeo','선녀','healer','ch-seonnyeo','A heavenly fairy with a rainbow robe'],
 tiger:['Horangi','호랑이','enemy','ch-tiger','The tiger who wants the moon’s light'],
 dokkaebi:['The Dokkaebi','도깨비','enemy','ch-dokkaebi','Mischievous goblins with magic clubs'],
 gumiho:['Gumiho','구미호','enemy','ch-gumiho','A nine-tailed fox who loves tricks'],
 imugi:['Imugi','이무기','enemy','ch-imugi','A serpent who dreams of becoming a dragon'],
 nolbu:['Nolbu','놀부','enemy','ch-nolbu','A greedy brother who hoards everything']
};
var REG=[ // regions: [name, Korean, background image]
 ['Moonfall Village','달떨어진 마을','bg-village'],['Whispering Bamboo','속삭이는 대숲','bg-bamboo'],['Golden Rice Fields','황금 들판','bg-fields'],
 ['Silver River Ferry','은빛 나루','bg-river'],['Lantern Market','등불 장터','bg-market'],['Snowbell Temple','눈꽃 산사','bg-temple'],
 ['Dragon Sea','용궁 바다','bg-sea'],['Royal City','왕의 도성','bg-palace'],['Misty Peaks','안개 봉우리','bg-peaks'],['The Road to the Moon','달맞이 길','bg-moon']];
// sections: [title, region index, helper, healer, enemy, light-stone word, 5 story beats]
var S=[
['The Night Dalbi Fell',0,'siblings','halmeoni','dokkaebi','빛 (light)',[
 'Chuseok night. Dalbi was pounding rice cakes on the moon when Horangi the tiger shook the moon tree — and she fell.',
 'Two children, Haenim and Dalnim, find her in the persimmon tree. “Don’t be afraid. Say the sounds with us: 아, 어, 오…”',
 'The Dokkaebi snatch the first Light Stone! “Shiny! Ours!” they giggle, and run into the dark.',
 'Grandma Samsin wraps Dalbi’s paw. “Every word you learn makes a little light, child. Light finds its way home.”',
 'You and Dalbi call out each vowel. The goblins blink — they have never heard such pretty sounds. They give the stone back.']],
['Letters in the Dark',0,'siblings','halmeoni','dokkaebi','소리 (sound)',[
 'Dalbi looks up. The moon is a little dimmer tonight. “Eomma must be worried,” she whispers.',
 'Dalnim draws letters in the dirt with a stick: ㄱ, ㄴ, ㄷ. “Consonants are the bones of words.”',
 'The Dokkaebi come back with a riddle drum. “Name our letters, or the stone is ours forever!”',
 'Grandma brings barley tea. “Mistakes are just steps on the path. Try again.”',
 'You read every letter. The goblins cheer and dance — and decide to follow Dalbi as friends.']],
['First Words',0,'siblings','halmeoni','dokkaebi','말 (word)',[
 'Letters join hands and become words. Dalbi laughs for the first time since she fell.',
 'Haenim points: 우유, 나무, 바다. “Milk, tree, sea! You can read Korean now!”',
 'A grumpy old Dokkaebi king blocks the village gate. “No one passes without a word gift.”',
 'Grandma hugs Dalbi goodbye. “Take this rice ball. And remember — you are never alone.”',
 'You give the king a word: 친구, friend. He smiles. The gate opens and the third Light Stone shines.']],
['Hello, Bamboo',1,'magpie','sansin','gumiho','인사 (greeting)',[
 'The bamboo forest whispers. Dalbi holds your hand tighter. “Is someone there?”',
 'Kkachi the magpie lands on a branch. “In Korea, every meeting starts with 안녕하세요!”',
 'A beautiful lady appears… with nine fluffy tails. “Come closer, little rabbit,” purrs the Gumiho.',
 'The Mountain Spirit taps his staff. “Kind words are stronger than tricks. Speak politely and clearly.”',
 'You greet the Gumiho with a true 안녕하세요. Her trick melts. “No one has been polite to me in years…”']],
['What Is Your Name?',1,'magpie','sansin','gumiho','이름 (name)',[
 'Dalbi practises: “저는 달비예요.” Her ears stand tall with pride.',
 'Kkachi teaches you to ask: 이름이 뭐예요? “Names are little doors to hearts.”',
 'The Gumiho steals names to confuse travellers. Kkachi forgets his own!',
 'The Mountain Spirit gives you each a bamboo tag. “Write your name. Hold it in your heart.”',
 'You help Kkachi say his name again. The Gumiho sighs, “Mine is Yeowoo… I had forgotten it too.”']],
['A Family Far Away',1,'magpie','sansin','gumiho','가족 (family)',[
 'At night Dalbi cries quietly. “I miss my mother. I miss my little brother.”',
 'Kkachi sits close. “Tell me about your family.” Dalbi learns 엄마, 아빠, 동생.',
 'The Gumiho shows Dalbi a fake moon in the pond. “Your family forgot you.” Dalbi’s heart sinks.',
 'The Mountain Spirit lifts her chin. “Look up. The real moon is still waiting. Family never forgets.”',
 'You say the family words together. The fake moon shatters. The Gumiho turns away, ashamed, and lets you pass.']],
['Counting Swallows',2,'swallow','halmeoni','nolbu','하나 (one)',[
 'Golden fields stretch to the sky. Dalbi spins in the warm wind. “It’s so beautiful!”',
 'Jebi the swallow flies by. “I’ll teach you to count: 하나, 둘, 셋 — like wings beating!”',
 'Greedy Nolbu has locked every rice barn. “Count all my sacks or go hungry!”',
 'Grandma Samsin has come to the harvest. “Kindness multiplies, greed divides.”',
 'You count every sack. Nolbu is speechless — and Jebi drops a gourd seed at his feet. “Share it.”']],
['The Harvest Table',2,'swallow','halmeoni','nolbu','밥 (rice)',[
 'The farmers invite Dalbi to eat. Rice, kimchi, soup — she has never seen so much food!',
 'Jebi chirps the names: 밥, 김치, 물. “Say 잘 먹겠습니다 before you eat!”',
 'Nolbu pushes in and grabs every plate. “Mine! All mine!”',
 'Grandma pours tea. “Hungry people are angry people. Maybe he is just lonely.”',
 'You invite Nolbu to sit. “같이 먹어요.” Let’s eat together. For the first time, Nolbu smiles.']],
['How Much Is the Moon?',2,'swallow','halmeoni','nolbu','값 (price)',[
 'At the village shop Dalbi wants to buy a ribbon for her mother.',
 'Jebi teaches big numbers: 십, 백, 천, 원. “Korean money uses these!”',
 'Nolbu, the shopkeeper, doubles every price. “A thousand won! No, ten thousand!”',
 'Grandma whispers, “Ask clearly: 얼마예요? Honest questions get honest answers.”',
 'You ask the price clearly, and Nolbu blushes. He gives Dalbi the ribbon free. “For your mother.”']],
['Where Is the River?',3,'woodcutter','seonnyeo','imugi','길 (way)',[
 'The road ends at a wide silver river. Somewhere across it is the next Light Stone.',
 'Namu the woodcutter waves from his boat. “Tell me where you want to go!” 학교, 시장, 집…',
 'The river boils. Imugi the giant serpent rises. “Nobody crosses MY river!”',
 'Seonnyeo floats down on a rainbow. “Imugi is not evil. He is sad — he has waited 1,000 years to become a dragon.”',
 'You call each place by name. Imugi listens, curious. “Words… can they help me fly?” He lowers his head and lets the boat pass.']],
['Left, Right, Straight',3,'woodcutter','seonnyeo','imugi','왼쪽 (left)',[
 'Fog covers the river. Dalbi can’t see anything. “Which way?”',
 'Namu teaches directions: 왼쪽, 오른쪽, 앞, 뒤. “Listen and steer!”',
 'Imugi stirs whirlpools to spin the boat around and around.',
 'Seonnyeo sings a calm song. “Breathe. Then speak one step at a time.”',
 'You call the directions one by one, and the boat glides through. Imugi watches, amazed.']],
['Boats, Buses and Wings',3,'woodcutter','seonnyeo','imugi','배 (boat)',[
 'On the far shore Dalbi sees strange wagons, carts and even a flying kite.',
 'Namu laughs. “In Korea today we take the 버스, 지하철, 기차. Long ago, the 배!”',
 'Imugi blocks the bridge. “Teach me a word that means flying, or I flood the shore!”',
 'Seonnyeo gives you a feather from her robe. “Hope is a kind of flying.”',
 'You teach Imugi “비행기” — airplane — and “날다,” to fly. Tears fall from his eyes. “One day…”']],
['The Lantern Market',4,'kongjwi','halmeoni','dokkaebi','시장 (market)',[
 'Lanterns glow red and gold. The market smells of sweet hotteok. Dalbi’s nose twitches.',
 'Kongjwi sells straw sandals. “I’ll show you how to shop: 이거 주세요!”',
 'The Dokkaebi market appears at midnight. Their coins turn into leaves!',
 'Grandma Samsin buys you warm chestnuts. “Real coins come from honest work.”',
 'You trade fairly with real words. The goblins laugh. “You can’t be tricked anymore!” They hand over the stone.']],
['Colours of the Hanbok',4,'kongjwi','halmeoni','dokkaebi','색 (colour)',[
 'Kongjwi has only one old jacket. Her stepsister tore it. She still smiles.',
 'You learn colours to choose new cloth: 빨간색, 파란색, 노란색.',
 'A Dokkaebi tailor mixes up every colour so nothing matches.',
 'Grandma sews with you all night. “Love is the strongest thread.”',
 'You name every colour right. Kongjwi’s new hanbok is the most beautiful in the market. She cries happy tears.']],
['A Table for Friends',4,'kongjwi','halmeoni','dokkaebi','친구 (friend)',[
 'Everyone is hungry after the market. Dalbi wants to treat her friends.',
 'Kongjwi shows you how to order: 커피 주세요, 떡볶이 하나 주세요!',
 'The Dokkaebi chef cooks only rocks and sand. “Order properly or eat gravel!”',
 'Grandma winks. “A polite order gets the best food.”',
 'You order perfectly. The chef bows and serves real tteokbokki. Dalbi, Kongjwi and the goblins eat together.']],
['The Temple Bell',5,'siblings','sansin','tiger','시간 (time)',[
 'Snow falls on the mountain temple. The bell rings: one, two, three…',
 'Haenim and Dalnim are here! “We came to help. The tiger is close.”',
 'Two yellow eyes glow in the snow. Horangi. “Give me the Light Stones, little rabbit.” Dalbi shakes.',
 'The Mountain Spirit lights a candle. “Courage is being afraid and speaking anyway.”',
 'You call out the time with the bell. Each word lights a lantern. The tiger backs away from the light — for now.']],
['A Day at the Temple',5,'siblings','sansin','tiger','하루 (day)',[
 'The monks wake before the sun. Dalbi yawns. “So early!”',
 'Dalnim teaches the day: 일어나요, 먹어요, 자요. Wake, eat, sleep.',
 'Horangi sneaks into the kitchen and eats all the rice cakes.',
 'The Mountain Spirit shares his last rice cake with Dalbi. “Giving makes us rich.”',
 'You tell the story of your day in Korean. The tiger listens from the shadows… almost smiling.']],
['Four Seasons',5,'siblings','sansin','tiger','봄 (spring)',[
 'Winter is long. Dalbi wonders if she will ever see spring again.',
 'Haenim teaches the seasons: 봄, 여름, 가을, 겨울. “Every winter ends.”',
 'Horangi blows a storm of snow. “Stay in winter forever!”',
 'The Mountain Spirit plants a seed in the snow. “Hope grows quietly.”',
 'You say “봄이 와요” — spring is coming. A blossom opens on the frozen branch. The storm stops.']],
['The Turtle’s Invitation',6,'magpie','seonnyeo','turtle','몸 (body)',[
 'The sea sparkles. Dalbi has never seen so much water. “It looks like the sky fell down!”',
 'Kkachi warns, “Be careful who you trust by the sea.” You learn the body: 머리, 눈, 손.',
 'Byeoljubu the turtle bows deeply. “The Dragon King is sick. Only a rabbit’s liver can cure him. Come!”',
 'Seonnyeo pulls Dalbi back. “A liver is not a gift you can give. But maybe there is another medicine.”',
 'Dalbi says cleverly, “I left my liver at home on the moon!” The turtle blinks… then laughs. “You are wiser than the old story.”']],
['How Do You Feel?',6,'magpie','seonnyeo','turtle','마음 (heart)',[
 'Byeoljubu looks sad. “If the king dies, it is my fault. I failed.”',
 'Kkachi teaches feelings: 기뻐요, 슬퍼요, 무서워요. “Naming feelings makes them smaller.”',
 'The turtle grabs Dalbi again in panic. “Please! I have no choice!”',
 'Seonnyeo holds the turtle’s flipper. “You are scared. That is okay. Let us help you.”',
 'You ask, “괜찮아요?” — Are you okay? The turtle cries. Together you decide to find real medicine.']],
['Under the Sea',6,'magpie','seonnyeo','turtle','바다 (sea)',[
 'Seonnyeo gives you bubble cloaks. Down you go to the Dragon Palace!',
 'Fish swim past. You learn nature words: 물고기, 꽃, 하늘, 별.',
 'The palace guards attack. “Rabbit! Seize her!”',
 'Seonnyeo brews sea-herb tea from the words you learned. The Dragon King drinks — and gets better!',
 'The king laughs. “Words heal better than livers!” Byeoljubu becomes your friend and gives you the Light Stone.']],
['The Royal School',7,'turtle','halmeoni','gumiho','공부 (study)',[
 'Through the great gate lies the Royal City. Students in white robes hurry to class.',
 'Byeoljubu carries you on his shell to the school. “공부해요! Let’s study!”',
 'A new court lady smiles too sweetly… she has nine shadows. The Gumiho is back!',
 'Grandma Samsin is the school cook now. “Study with a full stomach and a kind heart.”',
 'You pass the royal exam. The Gumiho, watching, whispers, “Could I… learn too?”']],
['Jobs in the City',7,'turtle','halmeoni','gumiho','일 (work)',[
 'Everyone in the city has a job. Dalbi wonders what she will be when she grows up.',
 'You learn jobs: 선생님, 의사, 요리사, 경찰.',
 'The Gumiho disguises herself as a doctor and gives wrong medicine!',
 'Grandma checks every bottle. “A true healer listens first.”',
 'You catch the trick with clear questions. The Gumiho drops her disguise. “I just wanted to belong somewhere.”']],
['What Do You Love?',7,'turtle','halmeoni','gumiho','취미 (hobby)',[
 'At the festival people sing, paint and play baduk. Dalbi loves to dance!',
 'Byeoljubu asks, “취미가 뭐예요?” You learn hobbies: 노래, 운동, 그림.',
 'The Gumiho tries to steal the festival drum — then stops, listening to the music.',
 'Grandma hands the Gumiho a brush. “Paint what you feel.”',
 'The Gumiho paints a moon. You tell her, “잘했어요!” She joins Dalbi’s journey as a friend.']],
['Yesterday’s Path',8,'woodcutter','sansin','imugi','어제 (yesterday)',[
 'The peaks are wrapped in mist. Dalbi looks back at how far you have come.',
 'Namu the woodcutter meets you again. “Tell me what you did yesterday!” 갔어요, 먹었어요.',
 'Imugi, angry and lost in the fog, smashes rocks down the mountain.',
 'The Mountain Spirit says, “Remember your past steps. They prove you can take the next one.”',
 'You tell Imugi the story of your journey. He listens… and remembers his own long road.']],
['Tomorrow’s Promise',8,'woodcutter','sansin','imugi','내일 (tomorrow)',[
 'Dalbi dreams of the moon. “Tomorrow, will I be home?”',
 'Namu teaches the future: 갈 거예요, 할 거예요. “Plans are wishes with legs.”',
 'Imugi roars. “I have no tomorrow! I will never be a dragon!”',
 'The Mountain Spirit smiles. “A dragon is not made of scales. It is made of a brave heart.”',
 'You tell Imugi, “당신은 할 수 있어요.” You can do it. Light wraps around him… and he becomes a shining dragon!']],
['Friends on the Mountain',8,'woodcutter','sansin','tiger','약속 (promise)',[
 'All your friends gather: the siblings, Kkachi, Jebi, Kongjwi, Byeoljubu, even the Gumiho and the Dokkaebi.',
 'Namu teaches invitations: 같이 갈래요? 좋아요!',
 'Horangi attacks the camp at night, scattering the Light Stones into the snow.',
 'The Mountain Spirit and the dragon light the sky so you can find every stone.',
 'You and your friends promise: “같이 가요.” We go together. The tiger has never seen friends like this.']],
['The Last Journey',9,'siblings','seonnyeo','tiger','여행 (journey)',[
 'The road to the moon begins at the highest peak. Twenty-seven Light Stones glow in Dalbi’s bag.',
 'Haenim and Dalnim say, “Long ago, a rope came from heaven for us. Now we will help make one for you.”',
 'Horangi blocks the path, bigger than ever. “The moon’s light should be MINE!”',
 'Seonnyeo weaves a golden rope from the words you’ve learned.',
 'You speak every travel word you know. The rope grows longer and brighter, up into the clouds.']],
['Chuseok Under the Moon',9,'siblings','seonnyeo','tiger','추석 (Chuseok)',[
 'It is Chuseok again — one full year since Dalbi fell. Families gather everywhere.',
 'Dalnim teaches the holiday words: 송편, 가족, 감사해요.',
 'Horangi climbs the rope after you. But he is shivering, thin and alone.',
 'Seonnyeo says softly, “He shook the moon tree because he was cold and lonely in the dark.”',
 'Dalbi turns back and offers Horangi a songpyeon. “Come with us. 같이 해요.” The tiger’s eyes fill with tears.']],
['Home Is Where the Light Is',9,'siblings','seonnyeo','tiger','희망 (hope)',[
 'At the top of the rope, the moon shines silver. Dalbi hears her mother’s voice: “Dalbi-ya!”',
 'Haenim and Dalnim become the sun and the moon, just like the old tale. “We will always watch over you.”',
 'Horangi bows his head. “I wanted the light because I had none. I’m sorry.”',
 'Seonnyeo places the 30th Light Stone in the moon mortar. The whole sky glows.',
 'Dalbi hugs you. “You learned Korean, and you brought me home. Every word was a light. 고마워요, my friend.”']]
];
return {CH:CH,REG:REG,S:S};
})();
