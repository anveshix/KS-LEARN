// English grammar and communication, class 5-6 level: nouns, articles, pronouns, verbs and tenses,
// sentence skills, and everyday communication. Questions are English; tips are bilingual.
// Tables are pipe-separated rows; every generator picks a row (or builds one) from a seeded RNG.
import { S, L, mcq, text, keyed, orderQ, matchQ } from './kit.js';

const en = s => L(s, s);
const rows = s => s.trim().split('\n').map(l => l.split('|'));
const csv = s => s.split(', ');
const T = (tip, hi) => L(tip, hi);
// Multiple choice from a row: prompt, correct, wrong list; keyed so a row never repeats back to back.
const pick = (r, list, prompt, ans, wrongs, why, o = {}) => keyed(mcq(r, typeof prompt === 'string' ? en(prompt) : prompt, en(ans), wrongs.map(en), why, o), prompt.en || prompt);
const why = (e, h) => L(e, h);

const NOUN_KIND = rows(`
teacher|common|river|common|table|common|mango|common|mountain|common
Delhi|proper|Ganga|proper|Meera|proper|India|proper|Diwali|proper|Monday|proper|Taj Mahal|proper
flock|collective|team|collective|bunch|collective|army|collective|herd|collective|crowd|collective|committee|collective|swarm|collective
honesty|abstract|kindness|abstract|courage|abstract|happiness|abstract|bravery|abstract|friendship|abstract|freedom|abstract`)
  .flatMap((row, i) => { const k = ['common', 'proper', 'collective', 'abstract'][i], out = []; for (let j = 0; j < row.length; j += 2) out.push([row[j], row[j + 1]]); return out; });
const KIND_HI = { common: 'सामान्य संज्ञा: किसी भी व्यक्ति, वस्तु या स्थान का सामान्य नाम', proper: 'व्यक्तिवाचक संज्ञा: किसी खास व्यक्ति, स्थान या दिन का नाम (बड़े अक्षर से शुरू)', collective: 'समूहवाचक संज्ञा: समूह का नाम', abstract: 'भाववाचक संज्ञा: भाव, गुण या विचार का नाम जिसे छू नहीं सकते' };

const COUNT = rows(`
How ___ water is in the jug?|much
How ___ books are on the shelf?|many
She drank too ___ juice.|much
He has too ___ toys to count.|many
There are only ___ mangoes left, so share them.|a few
There is only ___ milk left in the glass.|a little
I have ___ pencils in my box, enough for two friends.|a few
How ___ children are in your class?|many
How ___ time do we have?|much
Add ___ salt to the soup; it needs only a pinch.|a little`);

const ARTS = rows(`
___ sun rises in the east.|the|There is only one sun, so we use "the".
I saw ___ elephant at the zoo.|an|Elephant starts with a vowel sound.
She plays ___ cricket every evening.|no article|We do not use an article before the name of a game.
My father is ___ doctor.|a|A doctor is one of many, and "doctor" starts with a consonant sound.
Pilgrims bathe in ___ Ganga.|the|We use "the" before the names of rivers.
He is ___ honest boy.|an|"Honest" starts with a vowel sound because the h is silent.
Please close ___ door.|the|We mean one particular door that both of us know.
We had ___ dinner at eight.|no article|We do not use an article before meals.
India is ___ big country.|a|One of many big countries, and "big" starts with a consonant sound.
Mount Everest is ___ highest mountain in the world.|the|We use "the" before a superlative.
I need ___ umbrella; it is raining.|an|Umbrella starts with a vowel sound.
Meena is ___ best singer in our class.|the|We use "the" before a superlative.
My sister speaks ___ French.|no article|We do not use an article before the name of a language.
He wants to become ___ engineer.|an|Engineer starts with a vowel sound.
Look at ___ stars in the sky tonight!|the|We mean the particular stars that we can both see.`);

const PRON = rows(`
___ is my best friend.|She|Her, Hers, Him
Please give the book to ___.|him|he, his, himself
This pen is not yours; it is ___.|mine|my, me, I
My brother and I like chess. ___ play every Sunday.|We|Us, Our, Ours
The teacher praised ___ for our neat work.|us|we, our, ours
The cat licked ___ paws.|its|it's, it, their
Is this umbrella ___?|yours|your, you, yourself
Ravi lost ___ bag, so I lent him mine.|his|him, he, he's
The children finished ___ homework.|their|them, they, there
Look at Meena! ___ is dancing.|She|Her, Hers, Herself
My parents love ___ very much.|me|I, my, mine
That house is ___. We built it last year.|ours|our, us, we
Anil hurt ___ while playing.|himself|him, his, he
Can you help ___ with this sum?|me|I, my, mine`);

// base | he/she/it form | -ing | past | past participle | the rest of the sentence
const VERBS = rows(`
play|plays|playing|played|played|cricket
eat|eats|eating|ate|eaten|an apple
write|writes|writing|wrote|written|a letter
drink|drinks|drinking|drank|drunk|milk
go|goes|going|went|gone|to school
see|sees|seeing|saw|seen|a peacock
take|takes|taking|took|taken|a photo
draw|draws|drawing|drew|drawn|a picture
sing|sings|singing|sang|sung|a song
clean|cleans|cleaning|cleaned|cleaned|the room
wash|washes|washing|washed|washed|the plates
cook|cooks|cooking|cooked|cooked|rice
speak|speaks|speaking|spoke|spoken|English
buy|buys|buying|bought|bought|vegetables
watch|watches|watching|watched|watched|a film
help|helps|helping|helped|helped|the neighbours`);
// subject | k: I, s (he/she/it/one), p (we/you/they/many)
const SUBJ = [['I', 'I'], ['You', 'p'], ['He', 's'], ['She', 's'], ['Rahul', 's'], ['My sister', 's'], ['We', 'p'], ['They', 'p'], ['The children', 'p'], ['My parents', 'p'], ['Meera and Riya', 'p'], ['The teacher', 's']];
const lf = s => (/^(I$|I |Rahul|Meera)/.test(s) ? s : s[0].toLowerCase() + s.slice(1));
const TENSES = {
  pres: { n: 'Simple present', hi: 'सामान्य वर्तमान', clue: ['every day', 'every morning', 'on Sundays'], ph: (v, k) => (k === 's' ? v[1] : v[0]),
    ruleE: 'A habit or a fact: use the base verb, and add -s or -es with he, she, it or one person.', ruleH: 'आदत या सच्चाई: क्रिया का मूल रूप; he, she, it या एक व्यक्ति के साथ -s/-es जोड़ो।' },
  past: { n: 'Simple past', hi: 'सामान्य भूतकाल', clue: ['yesterday', 'last night', 'two days ago'], ph: v => v[3],
    ruleE: 'Finished in the past (yesterday, ago): use the past form of the verb.', ruleH: 'बीता हुआ काम (yesterday, ago): क्रिया का भूतकाल रूप।' },
  fut: { n: 'Simple future', hi: 'सामान्य भविष्यत्', clue: ['tomorrow', 'next week'], ph: v => 'will ' + v[0],
    ruleE: 'Will happen later (tomorrow, next week): use will + the base verb.', ruleH: 'आगे होने वाला काम (tomorrow, next week): will + क्रिया का मूल रूप।' },
  pcont: { n: 'Present continuous', hi: 'अपूर्ण वर्तमान', clue: ['right now', 'at this moment'], ph: (v, k) => (k === 'I' ? 'am' : k === 's' ? 'is' : 'are') + ' ' + v[2],
    ruleE: 'Happening now: use am, is or are + the -ing verb.', ruleH: 'अभी हो रहा काम: am/is/are + क्रिया में -ing।' },
  pastcont: { n: 'Past continuous', hi: 'अपूर्ण भूतकाल', pre: "At 6 o'clock yesterday, ", ph: (v, k) => (k === 'p' ? 'were' : 'was') + ' ' + v[2],
    ruleE: 'Was in progress at a time in the past: use was or were + the -ing verb.', ruleH: 'बीते समय में चल रहा काम: was/were + क्रिया में -ing।' },
  perf: { n: 'Present perfect', hi: 'पूर्ण वर्तमान', clue: ['already', 'since morning'], ph: (v, k) => (k === 's' ? 'has ' : 'have ') + v[4],
    ruleE: 'Finished but still connected to now (already, since): use has or have + the past participle.', ruleH: 'काम पूरा हो चुका पर अब से जुड़ा है (already, since): has/have + क्रिया का तीसरा रूप।' },
};
function tenseItem(r, forms) {
  const f = r.pick(forms), t = TENSES[f], v = r.pick(VERBS), [sub, k] = r.pick(SUBJ), clue = t.clue ? r.pick(t.clue) : '';
  const P = x => TENSES[x].ph(v, k), ans = P(f), c = [];
  const add = (...xs) => xs.forEach(x => { if (x && x !== ans && !c.includes(x)) c.push(x); });
  const flipBe = k === 'p' ? 'was ' + v[2] : 'were ' + v[2];
  if (f === 'pres') add(P('fut'), k === 's' ? v[0] : v[1], v[2], v[3]);
  else if (f === 'past') add(P('pres'), P('fut'), v[2], P('perf'), v[4]);
  else if (f === 'fut') add(P('pres'), P('past'), v[0], v[2]);
  else if (f === 'pcont') add(P('pres'), P('past'), P('fut'), v[2], P('perf'));
  else if (f === 'pastcont') add(P('pres'), P('fut'), P('perf'), v[2], flipBe);
  else add(P('pres'), P('fut'), k === 's' ? 'have ' + v[4] : 'has ' + v[4], v[4], v[2]);
  const body = t.pre ? `${t.pre}${lf(sub)} ___ ${v[5]}.` : `${sub} ___ ${v[5]} ${clue}.`;
  return { f, t, v, ans, body, filled: body.replace('___', ans), wrongs: c, sub };
}
const tenseGen = forms => r => {
  const it = tenseItem(r, forms), W = r.shuffle(it.wrongs).slice(0, 3);
  return keyed(mcq(r, L(`Choose the correct form: ${it.body}`, `सही रूप चुनिए: ${it.body}`), en(it.ans), W.map(en),
    L(`${it.filled} (${it.t.n}). ${it.t.ruleE}`, `${it.filled} (${it.t.hi})। ${it.t.ruleH}`)), it.body);
};
const tenseIdGen = r => {
  const it = tenseItem(r, ['pres', 'past', 'fut', 'pcont', 'pastcont', 'perf']);
  const names = Object.values(TENSES).map(x => x.n);
  return keyed(mcq(r, en(`Which tense is this sentence in? "${it.filled}"`), en(it.t.n), names.filter(n => n !== it.t.n).map(en),
    L(`It is ${it.t.n}. ${it.t.ruleE}`, `यह ${it.t.hi} (${it.t.n}) है। ${it.t.ruleH}`), { fixed: names }), it.filled);
};
const svGen = r => {
  const v = r.pick(VERBS), [sub, k] = r.pick(csv('Everyone|s, Each of the boys|s, Nobody|s, The children|p, My parents|p, My sister and I|p, Rani|s, The birds|p').map(x => x.split('|'))), ans = k === 's' ? v[1] : v[0];
  return keyed(mcq(r, en(`Choose the correct verb: ${sub} ___ ${v[5]} every day.`), en(ans), [v[2], v[3], k === 's' ? v[0] : v[1]].map(en),
    L(`"${sub}" takes ${k === 's' ? 'a singular verb (with -s/-es)' : 'a plural verb (no -s)'}: ${sub} ${ans} ${v[5]} every day.`, `"${sub}" के साथ ${k === 's' ? 'एकवचन क्रिया (-s/-es सहित)' : 'बहुवचन क्रिया (बिना -s)'} आती है: ${sub} ${ans} ${v[5]} every day.`)), sub + v[0]);
};
const MODAL = rows(`
You ___ wear a helmet when you ride a bike. It is the rule.|must|might, would, could
___ I borrow your pencil, please?|May|Must, Should, Shall
A fish ___ swim, but it cannot walk.|can|must, should, may
When I was five, I ___ not swim, but now I can.|could|can, must, shall
It ___ rain this evening; the sky is full of dark clouds.|may|must, shall, would
Students ___ not talk during the exam. It is not allowed.|must|might, would, could
___ you help me carry this bag, please?|Could|Must, Shall, Should
If you are ill, you ___ see a doctor.|should|might, could, would
I forgot my book. ___ I share yours?|Shall|Must, Would, Might`);
const ADV = rows(`
She walked ___ on the icy road.|carefully|careful, carefuly
The tortoise moves very ___.|slowly|slow, slowlily
He plays the guitar ___.|well|good, goodly
The baby slept ___ in the cradle.|peacefully|peaceful, peacefuly
They won the match ___.|easily|easy, easyly
The bell rang ___.|loudly|loud, loudy
She answered ___ in the quiz.|correctly|correct, correctily
He ran ___ to catch the bus.|fast|fastly, faster
Rani worked ___ for the exam.|hard|hardly, harder
The old man spoke ___ to the children.|kindly|kind, kindily
The boy shouted ___ at the dog.|angrily|angry, angryly
Children, please sit ___.|quietly|quiet, quietily
The train arrived ___ today.|late|lately, latly`);
const CONJ = rows(`
I was tired, ___ I went to bed early.|so|but, because, or
She stayed at home ___ she had a fever.|because|so, but, or
Do you want tea ___ coffee?|or|and, but, so
He is very rich, ___ he is not proud.|but|so, because, or
___ it was raining, we went out to play.|Although|Because, So, Or
Brush your teeth ___ you go to bed.|before|because, but, so
I will wait here ___ you come back.|until|because, but, or
You will be late ___ you hurry.|unless|and, so, because
We took an umbrella ___ it might rain.|because|but, or, although
Study hard, ___ you will pass.|and|but, because, although
Hurry up, ___ you will miss the train.|or|and, so, because`);
const PUNCT = rows(`
Where do you live?|Where do you live.|where do you live?|Where do you live
What a beautiful rainbow!|What a beautiful rainbow?|what a beautiful rainbow!|What a beautiful rainbow
Rahul and I went to the market.|Rahul and i went to the market.|rahul and I went to the market.|Rahul and I went to the market
My teacher, Mrs Sharma, is very kind.|My teacher Mrs Sharma, is very kind.|My teacher, Mrs Sharma is very kind.|My, teacher Mrs Sharma is very kind.
I bought mangoes, bananas, apples and grapes.|I bought mangoes bananas apples and grapes.|I bought, mangoes, bananas, apples and grapes.|I bought mangoes, bananas, apples, and, grapes.
It's raining, so take an umbrella.|Its raining, so take an umbrella.|It's raining so, take an umbrella.|Its' raining, so take an umbrella.
Don't touch the hot pan!|Dont touch the hot pan!|Don't touch the hot pan?|don't touch the hot pan!
The dog wagged its tail.|The dog wagged it's tail.|the dog wagged its tail.|The dog wagged its tail
Which is your favourite colour?|Which is your favourite colour.|which is your favourite colour?|Which is your favourite colour
On Monday, we will visit Jaipur.|On monday, we will visit jaipur.|On Monday we, will visit Jaipur.|on Monday we will visit Jaipur
The children's toys are on the floor.|The childrens toys are on the floor.|The childrens' toys are on the floor.|The children toy's are on the floor.
After lunch, we played cricket.|After lunch we, played cricket.|after lunch, we played cricket.|After lunch, we played cricket`);
const WH = rows(`
___ is your name? "My name is Anya."|What|Where, When, Why
___ opened the window? "Ravi did."|Who|What, When, Where
___ bag is this? "It is Meena's."|Whose|Who, Where, Why
___ do you go to school? "By bus."|How|Why, Who, Whose
___ did you miss the class? "I was ill."|Why|When, Who, Whose
___ is the post office? "Near the bank."|Where|When, Who, Why
___ do you wake up? "At six o'clock."|When|Where, Whose, Who
___ many pencils do you have? "Five."|How|What, Which, Who
___ one do you like, red or blue? "Blue."|Which|Whose, Where, Why
___ is your favourite sport? "Cricket."|What|Who, Where, When
___ old is your sister? "She is ten."|How|What, Which, Who
___ is the principal of your school? "Mrs Rao."|Who|What, Where, When`);
const ORDER = csv(`Birds build nests in tall trees., My mother cooks delicious food every day., Rahul reads a story before bedtime., We are going to Jaipur tomorrow., She has never seen a snow-covered mountain., Please open your books to page ten., Our teacher told us an interesting story., Did you finish your homework yesterday?, What is the capital of India?, Where are you going after school?, Children were playing in the garden., I would like a glass of cold water., My brother and I walk to school together., Is your sister older than you?, How many books are on the shelf?, Ravi has been waiting for an hour., They did not go out because it was raining., Honesty is the best policy., Wash your hands before eating food., Good manners make a person great., A stitch in time saves nine., Elephants live in groups called herds.`);
const POLITE = rows(`
You want to borrow a friend's eraser.|Can I borrow your eraser, please?|Give me your eraser.|I want your eraser now.|Eraser, give.
You bump into someone by accident.|I'm sorry. Are you all right?|Why are you standing there?|It's your fault.|Move away.
Someone gives you a gift.|Thank you so much! It's lovely.|Is this all?|I don't like it.|Okay. Bye.
You enter the class late.|May I come in, ma'am? Sorry I'm late.|Move, I'm coming in.|Why did you start without me?|I don't care.
You did not hear what the teacher said.|Excuse me, could you please repeat that?|What? Say again!|Huh?|You were not clear.
You meet your friend's parents.|Good evening, uncle. How are you?|Hey, you.|What do you want?|Hello, man.
You want to leave the room.|May I go to the washroom, please?|I'm going out.|Let me out.|Open the door now.
Your friend is sad.|Don't worry. I am here to help you.|Stop crying.|It's silly to be sad.|That's not my problem.
You answer the phone.|Hello, this is Anu speaking. How may I help you?|Who is this? Speak!|What do you want?|Hello? Hello?!
You do not like a friend's idea.|That's an interesting idea, but I think we can try another way.|That's a stupid idea.|No way.|You always have silly ideas.
You want to ask a stranger for directions.|Excuse me, could you tell me the way to the station?|Hey! Where is the station?|Tell me the station.|Station, where?
You need help to lift a heavy bag.|Could you please help me lift this bag?|Lift it for me.|Hey, help!|Carry it.
You win a prize.|Thank you! I'm very happy.|Finally!|It's easy.|I knew I'd beat everyone.
You want to join a game.|Can I play with you, please?|Let me play.|I'm playing too.|Give me a turn.`);
const CONVO = rows(`
How are you?|I am fine, thank you.
What is your name?|My name is Aarav.
Thank you very much.|You're welcome.
Sorry, I am late.|That's all right. Please sit down.
Happy birthday!|Thank you!
Would you like some tea?|Yes, please.
Where do you live?|I live in Lucknow.
Good night!|Good night. Sweet dreams!
Can I help you?|Yes, I am looking for a notebook.
See you tomorrow.|Yes, see you. Take care!
Excuse me, what time is it?|It is half past four.
I got first prize!|Congratulations! Well done!
I have a headache.|Oh no! You should rest.
May I come in?|Yes, come in.
Do you like cricket?|Yes, it is my favourite game.
How old are you?|I am eleven years old.
Please pass the salt.|Here you are.
Nice to meet you.|Nice to meet you too.`);
const REGISTER = rows(`
You ask the principal for leave.|I request you to grant me leave for two days.|Give me leave for two days.|I'm not coming for two days, okay?|Two days leave. Thanks.
You begin a letter to the principal.|Respected Sir/Madam,|Hey Principal,|Dear friend,|Hi,
You end a formal letter.|Yours obediently,|Bye bye,|See you soon,|Love,
You text a friend about your party.|Hey! Are you coming to my birthday party?|I solicit your presence at my birthday party.|You are requested to attend my birthday ceremony.|Kindly confirm your attendance.
You offer water to an elder guest.|Namaste, aunty. Would you like some water?|Hey, want water?|Water?|Take water.
You write the subject of an email to a teacher.|Request for a doubt-clearing session|hey sir!!|Need help|plz read
You thank your teacher after a lesson.|Thank you, ma'am. The lesson was very helpful.|Thanks, bye.|Okay, done.|Good one.
You apologise to your principal.|I am sorry for my mistake. It will not happen again.|Sorry, my bad.|Oops, forget it.|Whatever.
You talk to a close friend.|Let's meet at the park after school!|I request you to meet me at the park.|Kindly be present at the park.|You are asked to come to the park.
You answer a question in class.|Ma'am, I think the answer is photosynthesis.|It's photosynthesis, duh.|Photosynthesis!|Easy. Photosynthesis.`);
const ERR = rows(`
She doesn't like spicy food.|She don't like spicy food.|She doesn't likes spicy food.|She not like spicy food.
There are many students in the hall.|There is many students in the hall.|There are much students in the hall.|There be many students in the hall.
He has been living here since 2019.|He has been living here from 2019.|He is living here since 2019.|He have been living here since 2019.
The news is good.|The news are good.|The news were good.|The newses is good.
My friend and I are going to the park.|Me and my friend is going to the park.|My friend and me are going to the park.|My friend and I is going to the park.
I have finished my homework.|I have finish my homework.|I has finished my homework.|I am finished my homework yesterday.
Neither of the boys was late.|Neither of the boys were late.|Neither of boys was late.|Neither the boys is late.
She is taller than her brother.|She is more tall than her brother.|She is taller then her brother.|She is tallest than her brother.
I saw an owl in the forest.|I saw a owl in the forest.|I seen an owl in the forest.|I saw an owl on the forest.
Each of the girls has a prize.|Each of the girls have a prize.|Each of the girl has a prize.|Each of girls has a prize.
Please give me some advice.|Please give me some advices.|Please give me an advice.|Please gives me some advice.
The children are playing outside.|The children is playing outside.|The childrens are playing outside.|The children are play outside.
We did not go out because it rained.|We did not went out because it rained.|We do not go out because it rained.|We not went out because it rained.
He is good at mathematics.|He is good in mathematics at.|He is good on mathematics.|He good at mathematics.`);
const PARA = [
  ['First, Meera filled a pot with soil.', 'Then she planted a small seed in it.', 'Every day she poured a little water.', 'Finally, a green shoot came out.'],
  ['Ravi woke up early in the morning.', 'He brushed his teeth and had a bath.', 'After that, he ate his breakfast.', 'At last, he left for school.'],
  ['The sky became dark and cloudy.', 'Soon, strong winds began to blow.', 'Then it started to rain heavily.', 'After an hour, the sun came out again.'],
  ['Sita wanted to bake a cake.', 'First, she mixed flour, sugar and eggs.', 'Next, she put the mixture in the oven.', 'Finally, the whole family enjoyed the cake.'],
  ['A thirsty crow found a jug with a little water.', 'He could not reach the water with his beak.', 'So, he dropped small stones into the jug.', 'The water rose, and the crow drank happily.'],
  ['Our school organised a cleanliness drive.', 'Students gathered with brooms and bags.', 'They cleaned the playground and the road.', 'In the end, everyone felt proud of their work.'],
  ['Aman lost his pencil box in the bus.', 'He told the conductor about it.', 'The conductor searched under the seats.', 'Soon, the box was found and returned to Aman.'],
];
const IDIOM = rows(`
a piece of cake|very easy
break the ice|make people feel relaxed at the start
once in a blue moon|very rarely
under the weather|slightly ill
hit the books|study hard
let the cat out of the bag|reveal a secret
cost an arm and a leg|be very expensive
the ball is in your court|it is your turn to decide
on cloud nine|extremely happy
bite off more than you can chew|take on too much work
burn the midnight oil|work late at night
when pigs fly|never
a blessing in disguise|something good that seemed bad at first
in hot water|in trouble`);

const gen = (list, make) => r => make(r, r.pick(list));
const ruleTip = (e, h) => T(e, h);

export const ENGLISH_PLUS = [
  // ---- nouns, articles, pronouns
  S('e.noun_kind', 5, L('Kinds of nouns', 'संज्ञा के प्रकार'), [], ruleTip('Common: any person or thing. Proper: a special name (capital letter). Collective: a group. Abstract: a feeling or idea you cannot touch.', 'सामान्य: कोई भी नाम। व्यक्तिवाचक: खास नाम (बड़ा अक्षर)। समूहवाचक: समूह। भाववाचक: भाव या गुण जिसे छू नहीं सकते।'),
    gen(NOUN_KIND, (r, [w, k]) => pick(r, 0, `Which kind of noun is "${w}"?`, k, ['common', 'proper', 'collective', 'abstract'].filter(x => x !== k), L(`"${w}" is a ${k} noun. ${KIND_HI[k] ? '' : ''}`, `"${w}" ${KIND_HI[k]}।`), { fixed: ['common', 'proper', 'collective', 'abstract'] })), { size: NOUN_KIND.length }),
  S('e.noun_count', 5, L('much, many, a few, a little', 'much, many, a few, a little'), [], ruleTip('Things you can count (books) take many and a few. Things you cannot count (water) take much and a little.', 'गिनी जा सकने वाली चीज़ें (books): many, a few। न गिनी जा सकने वाली (water): much, a little।'),
    gen(COUNT, (r, [s, a]) => pick(r, 0, s, a, ['much', 'many', 'a little', 'a few'].filter(x => x !== a), L(`Correct: "${s.replace('___', a)}"`, `सही: "${s.replace('___', a)}"। गिनने योग्य के लिए many/a few, न गिनने योग्य के लिए much/a little।`), { fixed: ['much', 'many', 'a little', 'a few'] })), { size: COUNT.length }),
  S('e.the', 5, L('a, an, the, or no article', 'a, an, the या कोई नहीं'), ['e.article'], ruleTip('A or an for one of many; the for one particular or unique thing; no article for games, meals, languages and names of most places.', 'a/an: कई में से कोई एक; the: खास या अकेली चीज़; खेल, भोजन और भाषा से पहले कोई article नहीं।'),
    gen(ARTS, (r, [s, a, w]) => pick(r, 0, s, a, ['a', 'an', 'the', 'no article'].filter(x => x !== a), L(`${s.replace('___', a === 'no article' ? '—' : a)} ${w}`, `सही उत्तर: ${a}। ${w}`), { fixed: ['a', 'an', 'the', 'no article'] })), { size: ARTS.length }),
  S('e.pron', 5, L('Pronouns: I, me, my, mine', 'सर्वनाम: I, me, my, mine'), [], ruleTip('I, he, she, we, they do the action. Me, him, her, us, them receive it. My, his, her, our, their go before a noun; mine, yours, ours stand alone.', 'I, he, she, we, they काम करते हैं; me, him, her, us, them पर काम होता है; my, his, her, our, their संज्ञा से पहले आते हैं; mine, yours, ours अकेले।'),
    gen(PRON, (r, [s, a, w]) => pick(r, 0, s, a, w.split(', '), L(`"${s.replace('___', a)}"`, `सही वाक्य: "${s.replace('___', a)}"`))), { size: PRON.length }),
  // ---- verbs and tenses
  S('e.svagree', 5, L('Subject and verb agreement', 'कर्ता और क्रिया का मेल'), ['e.has'], ruleTip('A singular subject (everyone, each, nobody, Rani) takes a verb with -s. A plural subject (the birds, my parents) takes the base verb.', 'एकवचन कर्ता (everyone, each, nobody) के साथ -s वाली क्रिया; बहुवचन (the birds, my parents) के साथ मूल क्रिया।'), svGen, { size: 99 }),
  S('e.tense1', 5, L('Simple present, past and future', 'सामान्य वर्तमान, भूत, भविष्य'), ['e.svagree', 'e.past'], ruleTip('Look for the clue word: every day = present, yesterday = past, tomorrow = will + verb.', 'संकेत शब्द देखो: every day = वर्तमान, yesterday = भूत, tomorrow = will + क्रिया।'), tenseGen(['pres', 'past', 'fut']), { size: 99 }),
  S('e.tense2', 6, L('Continuous and perfect tenses', 'continuous और perfect काल'), ['e.tense1'], ruleTip('Now = am/is/are + -ing. At that time yesterday = was/were + -ing. Already, since = has/have + past participle.', 'अभी = am/is/are + -ing; कल उस समय = was/were + -ing; already, since = has/have + तीसरा रूप।'), tenseGen(['pcont', 'pastcont', 'perf']), { size: 99 }),
  S('e.tense_id', 6, L('Name the tense', 'काल पहचानो'), ['e.tense1'], ruleTip('Find the verb phrase and the clue word, then match it to its tense.', 'क्रिया और संकेत शब्द देखकर उसका काल पहचानो।'), tenseIdGen, { size: 99 }),
  S('e.modal', 6, L('can, could, may, must, should', 'can, could, may, must, should'), ['e.tense1'], ruleTip('Can = ability. May and could = polite request or possibility. Must = a rule. Should = advice. Shall = a suggestion with I or we.', 'can = क्षमता; may/could = विनम्र अनुरोध या संभावना; must = नियम; should = सलाह; shall = I/we के साथ सुझाव।'),
    gen(MODAL, (r, [s, a, w]) => pick(r, 0, s, a, w.split(', '), L(`"${s.replace('___', a)}"`, `सही वाक्य: "${s.replace('___', a)}"`))), { size: MODAL.length }),
  // ---- sentence skills
  S('e.adverb', 5, L('Adjective or adverb?', 'adjective या adverb?'), ['e.pos'], ruleTip('An adjective describes a noun (a quick boy). An adverb describes a verb (he runs quickly). Many adverbs end in -ly; good becomes well.', 'adjective संज्ञा की विशेषता बताता है; adverb क्रिया की। अधिकतर adverb -ly पर समाप्त होते हैं; good का adverb well है।'),
    gen(ADV, (r, [s, a, w]) => pick(r, 0, s, a, w.split(', '), L(`"${s.replace('___', a)}"`, `सही वाक्य: "${s.replace('___', a)}"`))), { size: ADV.length }),
  S('e.conj', 5, L('Joining words: and, but, so, because', 'जोड़ने वाले शब्द'), [], ruleTip('And adds, but shows a contrast, so shows a result, because gives the reason, or gives a choice, although shows a surprise.', 'and जोड़ता है; but विरोध; so परिणाम; because कारण; or विकल्प; although आश्चर्य।'),
    gen(CONJ, (r, [s, a, w]) => pick(r, 0, s, a, w.split(', '), L(`"${s.replace('___', a)}"`, `सही वाक्य: "${s.replace('___', a)}"`))), { size: CONJ.length }),
  S('e.punct', 5, L('Capital letters and punctuation', 'बड़े अक्षर और विराम-चिह्न'), [], ruleTip('Start a sentence and every name with a capital letter. End with . ? or !. Use a comma in a list and after an opening phrase. I is always a capital.', 'वाक्य और नाम बड़े अक्षर से शुरू करो; अंत में . ? या !; सूची में और शुरुआती पद के बाद कॉमा; I हमेशा बड़ा।'),
    gen(PUNCT, (r, [c, ...w]) => keyed(pick(r, 0, L('Which sentence is written correctly?', 'कौन-सा वाक्य सही लिखा गया है?'), c, w, L(`Correct: ${c}`, `सही: ${c}`), { lead: L('Which sentence is written correctly?', 'कौन-सा वाक्य सही लिखा गया है?') }), c)), { size: PUNCT.length, exact: true }),
  S('e.wh', 5, L('Question words', 'प्रश्नवाचक शब्द'), [], ruleTip('What = thing, who = person, whose = owner, which = choice, where = place, when = time, why = reason, how = way, how many/much = amount.', 'what = वस्तु; who = व्यक्ति; whose = मालिक; which = चुनाव; where = स्थान; when = समय; why = कारण; how = तरीका।'),
    gen(WH, (r, [s, a, w]) => pick(r, 0, s, a, w.split(', '), L(`The answer tells us it is a "${a}" question.`, `उत्तर बताता है कि यह "${a}" वाला प्रश्न है।`))), { size: WH.length }),
  S('e.order', 5, L('Make a sentence', 'वाक्य बनाओ'), [], ruleTip('Start with the doer (who), then the action (what happens), then the rest. The capital letter starts the sentence.', 'पहले कर्ता, फिर क्रिया, फिर बाकी। बड़े अक्षर वाला शब्द वाक्य की शुरुआत है।'),
    r => { const s = r.pick(ORDER); return keyed(orderQ(r, L('Put the words in order to make a correct sentence.', 'शब्दों को सही क्रम में रखकर शुद्ध वाक्य बनाओ।'), s.split(' ').map(en), L(`Correct sentence: ${s}`, `सही वाक्य: ${s}`)), s); }, { size: ORDER.length }),
  S('e.errfix', 6, L('Spot the correct sentence', 'सही वाक्य पहचानो'), ['e.tense1', 'e.punct'], ruleTip('Check each sentence for agreement, tense, articles, plurals and prepositions, one at a time.', 'हर वाक्य में मेल, काल, article, बहुवचन और preposition एक-एक करके जाँचो।'),
    gen(ERR, (r, [c, ...w]) => keyed(pick(r, 0, L('Which sentence is correct?', 'कौन-सा वाक्य सही है?'), c, w, L(`Correct: ${c}`, `सही: ${c}`)), c)), { size: ERR.length }),
  S('e.para', 6, L('Order a paragraph', 'अनुच्छेद का क्रम'), ['e.order'], ruleTip('Look for words like first, then, after that, finally, so. They show the order of ideas.', 'first, then, after that, finally, so जैसे शब्द विचारों का क्रम बताते हैं।'),
    r => { const p = r.pick(PARA); return keyed(orderQ(r, L('Arrange the sentences to make a paragraph.', 'वाक्यों को सही क्रम में रखकर अनुच्छेद बनाओ।'), p.map(en), L('The linking words (first, then, finally) show the order.', 'जोड़ने वाले शब्द (first, then, finally) क्रम बताते हैं।')), p[0]); }, { size: PARA.length }),
  // ---- communication
  S('e.polite', 5, L('Polite everyday English', 'विनम्र रोज़मर्रा की अंग्रेज़ी'), [], ruleTip('Say please, thank you, sorry and excuse me. Ask with can, could or may. Be kind in your tone.', 'please, thank you, sorry, excuse me कहो। can, could या may से माँगो। लहजा नरम रखो।'),
    gen(POLITE, (r, [s, c, ...w]) => pick(r, 0, L(`What is the best thing to say? ${s}`, `सबसे अच्छा क्या कहना होगा? ${s}`), c, w, L(`Best: "${c}" It is polite and clear.`, `सबसे अच्छा: "${c}" यह विनम्र और स्पष्ट है।`))), { size: POLITE.length }),
  S('e.convo', 5, L('Complete the conversation', 'बातचीत पूरी करो'), [], ruleTip('Listen to what is asked, then give a reply that fits: a greeting for a greeting, thanks for a gift, advice for a problem.', 'जो पूछा गया उसे सुनो और उसी से जुड़ा उत्तर दो।'),
    r => { const p = r.shuffle(CONVO).slice(0, 4); return keyed(matchQ(r, L('Match each sentence with the best reply.', 'हर वाक्य को उसके सही उत्तर से मिलाओ।'), p.map(([a, b]) => [en(a), en(b)]), L('A reply must fit the question or feeling.', 'उत्तर प्रश्न या भाव से मेल खाना चाहिए।')), p.map(x => x[0]).join()); }, { size: 99 }),
  S('e.register', 6, L('Formal and informal English', 'औपचारिक और अनौपचारिक अंग्रेज़ी'), ['e.polite'], ruleTip('Use polite, complete words with elders and in letters (formal). With friends you can be relaxed (informal). Never be rude.', 'बड़ों से और पत्र में पूरे, विनम्र शब्द (औपचारिक); दोस्तों से सहज भाषा (अनौपचारिक); कभी अशिष्ट नहीं।'),
    gen(REGISTER, (r, [s, c, ...w]) => pick(r, 0, L(`Which is best? ${s}`, `कौन-सा सबसे उचित है? ${s}`), c, w, L(`Best: "${c}"`, `सबसे उचित: "${c}"`))), { size: REGISTER.length }),
  S('e.idiom', 6, L('English idioms', 'अंग्रेज़ी मुहावरे'), ['e.vocab'], ruleTip('An idiom means something different from its words. Learn it with a sentence: "The test was a piece of cake."', 'मुहावरे का अर्थ शब्दों से अलग होता है; वाक्य के साथ याद करो।'),
    gen(IDIOM, (r, [i, m]) => pick(r, 0, `What does "${i}" mean?`, m, r.shuffle(IDIOM.filter(x => x[1] !== m)).slice(0, 3).map(x => x[1]), L(`"${i}" means "${m}".`, `"${i}" का अर्थ है "${m}"।`))), { size: IDIOM.length }),
];
