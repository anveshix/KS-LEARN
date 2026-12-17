// Class 4 Reasoning (l.*) and unplugged Coding / computational thinking (c.*). Generated; every answer is computed.
import { S, L, num, mcq, keyed, orderQ, traps } from './kit.js';
import { FD } from './deep-store.js';
const F = (id, grade, title, pre, tip) => FD(id, grade, title, pre, tip);

const M = s => L(s + '.', s + '।');
const NM = [['Riya', 'रिया'], ['Aman', 'अमन'], ['Kabir', 'कबीर'], ['Meena', 'मीना'], ['Ravi', 'रवि'], ['Zoya', 'ज़ोया'], ['Arjun', 'अर्जुन'], ['Isha', 'ईशा']];
const DAYS = [['Monday', 'सोमवार'], ['Tuesday', 'मंगलवार'], ['Wednesday', 'बुधवार'], ['Thursday', 'गुरुवार'], ['Friday', 'शुक्रवार'], ['Saturday', 'शनिवार'], ['Sunday', 'रविवार']];
const D = i => DAYS[(i % 7 + 7) % 7], dayL = i => L(D(i)[0], D(i)[1]);
const DIRS = [['North', 'उत्तर'], ['East', 'पूर्व'], ['South', 'दक्षिण'], ['West', 'पश्चिम']];
const dirL = i => L(DIRS[(i + 4) % 4][0], DIRS[(i + 4) % 4][1]);
const C = i => String.fromCharCode(64 + i);
const cap = s => s[0].toUpperCase() + s.slice(1);
const sp = a => a.join(' ');

// ---- word categories for odd one out: [sgEn, plEn, sgHi, plHi, words en|hi]
const CATS = [
  ['a fruit', 'fruits', 'एक फल', 'फल', 'Mango|Banana|Apple|Guava|Grapes|Papaya|Litchi', 'आम|केला|सेब|अमरूद|अंगूर|पपीता|लीची'],
  ['a vegetable', 'vegetables', 'एक सब्ज़ी', 'सब्ज़ियाँ', 'Potato|Onion|Spinach|Cabbage|Carrot|Radish|Cauliflower', 'आलू|प्याज़|पालक|पत्तागोभी|गाजर|मूली|फूलगोभी'],
  ['a bird', 'birds', 'एक पक्षी', 'पक्षी', 'Parrot|Sparrow|Crow|Peacock|Pigeon|Owl', 'तोता|गौरैया|कौआ|मोर|कबूतर|उल्लू'],
  ['a tool', 'tools', 'एक औज़ार', 'औज़ार', 'Hammer|Saw|Screwdriver|Spanner|Axe', 'हथौड़ा|आरी|पेचकस|पाना|कुल्हाड़ी'],
  ['a musical instrument', 'musical instruments', 'एक वाद्य यंत्र', 'वाद्य यंत्र', 'Sitar|Tabla|Flute|Harmonium|Dholak|Veena', 'सितार|तबला|बाँसुरी|हारमोनियम|ढोलक|वीणा'],
  ['a vehicle', 'vehicles', 'एक वाहन', 'वाहन', 'Bus|Car|Truck|Bicycle|Train|Scooter', 'बस|कार|ट्रक|साइकिल|रेलगाड़ी|स्कूटर'],
  ['a colour', 'colours', 'एक रंग', 'रंग', 'Red|Blue|Green|Yellow|Pink|Purple', 'लाल|नीला|हरा|पीला|गुलाबी|बैंगनी'],
  ['a body part', 'body parts', 'शरीर का एक अंग', 'शरीर के अंग', 'Eye|Nose|Ear|Knee|Elbow|Finger', 'आँख|नाक|कान|घुटना|कोहनी|उँगली'],
  ['furniture', 'furniture', 'फ़र्नीचर की चीज़', 'फ़र्नीचर की चीज़ें', 'Chair|Table|Bed|Sofa|Almirah|Stool', 'कुर्सी|मेज़|पलंग|सोफ़ा|अलमारी|स्टूल'],
  ['clothing', 'clothes', 'एक कपड़ा', 'कपड़े', 'Shirt|Kurta|Saree|Frock|Sweater|Shorts', 'कमीज़|कुर्ता|साड़ी|फ़्रॉक|स्वेटर|निकर'],
  ['stationery', 'stationery', 'पढ़ाई-लिखाई की चीज़', 'पढ़ाई-लिखाई की चीज़ें', 'Pencil|Eraser|Sharpener|Notebook|Pen|Crayon', 'पेंसिल|रबड़|शार्पनर|कॉपी|पेन|क्रेयॉन'],
].map(c => ({ c, w: c[4].split('|').map((e, i) => [e, c[5].split('|')[i]]) }));
const CLASH = new Set(['3-10', '10-3']); // tools and stationery can blur

// ---- analogy relations: [name en, name hi, pairs: a en, a hi, b en, b hi]
const REL = [
  ['An animal and its young one', 'जंतु और उसका बच्चा', 'Cow|गाय|Calf|बछड़ा;Dog|कुत्ता|Puppy|पिल्ला;Hen|मुर्गी|Chick|चूज़ा;Horse|घोड़ा|Foal|बछेड़ा;Sheep|भेड़|Lamb|मेमना;Lion|शेर|Cub|शावक;Frog|मेंढक|Tadpole|टैडपोल'],
  ['An animal and its home', 'जंतु और उसका घर', 'Bird|पक्षी|Nest|घोंसला;Bee|मधुमक्खी|Hive|छत्ता;Lion|शेर|Den|माँद;Horse|घोड़ा|Stable|अस्तबल;Cow|गाय|Shed|गोशाला;Spider|मकड़ी|Web|जाला;Rabbit|खरगोश|Burrow|बिल'],
  ['An animal and its sound', 'जंतु और उसकी आवाज़', 'Dog|कुत्ता|Bark|भौंकना;Lion|शेर|Roar|दहाड़ना;Horse|घोड़ा|Neigh|हिनहिनाना;Elephant|हाथी|Trumpet|चिंघाड़ना;Snake|साँप|Hiss|फुफकारना;Cow|गाय|Moo|रँभाना;Bird|पक्षी|Chirp|चहचहाना'],
  ['A worker and the tool they use', 'काम करने वाला और उसका औज़ार', 'Tailor|दर्ज़ी|Needle|सुई;Carpenter|बढ़ई|Saw|आरी;Farmer|किसान|Plough|हल;Doctor|डॉक्टर|Stethoscope|स्टेथोस्कोप;Painter|चित्रकार|Brush|ब्रश;Potter|कुम्हार|Wheel|चाक;Barber|नाई|Scissors|कैंची'],
  ['Opposites', 'विलोम (उल्टे अर्थ)', 'Hot|गरम|Cold|ठंडा;Big|बड़ा|Small|छोटा;Up|ऊपर|Down|नीचे;Day|दिन|Night|रात;Fast|तेज़|Slow|धीमा;Happy|खुश|Sad|दुखी;Light|हल्का|Heavy|भारी'],
  ['A body part and its work', 'शरीर का अंग और उसका काम', 'Eye|आँख|See|देखना;Ear|कान|Hear|सुनना;Nose|नाक|Smell|सूँघना;Tongue|जीभ|Taste|चखना;Leg|पैर|Walk|चलना;Teeth|दाँत|Chew|चबाना'],
].map(([en, hi, p]) => ({ en, hi, p: p.split(';').map(x => x.split('|')) }));

// ---- routines for debugging and decomposition: name en, name hi, steps en, steps hi
const ROUT = [
  ['Packing your school bag', 'स्कूल बैग लगाना', 'Look at the timetable|Pick the books for each period|Put the books in the bag|Add the pencil box and water bottle|Close the zip', 'समय-सारणी देखो|हर पीरियड की किताबें चुनो|किताबें बैग में रखो|पेंसिल बॉक्स और पानी की बोतल रखो|ज़िप बंद करो'],
  ['Getting ready for bed', 'सोने की तैयारी', 'Put away your toys|Brush your teeth|Change into night clothes|Switch off the light|Lie down and sleep', 'खिलौने समेटकर रखो|दाँत ब्रश करो|रात के कपड़े पहनो|बत्ती बुझाओ|लेटकर सो जाओ'],
  ['Watering a plant', 'पौधे को पानी देना', 'Take the watering can|Fill it with water|Walk to the plant|Pour water near the roots|Put the can back', 'पानी का डिब्बा (झारा) लो|उसमें पानी भरो|पौधे तक जाओ|जड़ों के पास पानी डालो|डिब्बा वापस रखो'],
  ['Borrowing a library book', 'पुस्तकालय से किताब लेना', 'Go to the library|Choose a book|Take it to the librarian|Get it written in the register|Take the book home', 'पुस्तकालय जाओ|एक किताब चुनो|उसे पुस्तकालय वाले शिक्षक के पास ले जाओ|रजिस्टर में किताब लिखवाओ|किताब घर ले जाओ'],
  ['Laying the table for dinner', 'खाने की मेज़ सजाना', 'Wipe the table clean|Put a plate for each person|Place a glass next to each plate|Bring the food to the table|Call everyone to eat', 'मेज़ पोंछकर साफ़ करो|हर व्यक्ति के लिए थाली रखो|हर थाली के पास गिलास रखो|खाना मेज़ पर लाओ|सबको खाने के लिए बुलाओ'],
  ['Making a greeting card', 'शुभकामना कार्ड बनाना', 'Fold a chart paper in half|Draw a picture on the front|Colour the picture|Write a message inside|Give the card to your friend', 'चार्ट पेपर को आधा मोड़ो|सामने चित्र बनाओ|चित्र में रंग भरो|अंदर संदेश लिखो|कार्ड दोस्त को दो'],
  ['Taking a bath', 'नहाना', 'Fill a bucket with water|Wet your body|Rub soap all over|Pour water to wash off the soap|Dry yourself with a towel', 'बाल्टी में पानी भरो|शरीर गीला करो|पूरे शरीर पर साबुन मलो|पानी डालकर साबुन धो लो|तौलिये से शरीर पोंछो'],
  ['Feeding the fish', 'मछलियों को दाना देना', 'Go to the fish tank|Take the fish food box|Open its lid|Sprinkle a pinch of food on the water|Close the lid and put it away', 'मछलीघर के पास जाओ|मछली के दाने का डिब्बा लो|उसका ढक्कन खोलो|पानी पर चुटकी भर दाना डालो|ढक्कन बंद करके डिब्बा रख दो'],
].map(([en, hi, a, b]) => ({ en, hi, s: a.split('|').map((x, i) => L(x, b.split('|')[i])) }));
const BUGS = [[0, 2, 'Put the books under the bed', 'किताबें पलंग के नीचे रखो'], [0, 4, 'Open the zip', 'ज़िप खोलो'], [1, 1, 'Brush your shoes', 'जूते ब्रश करो'], [1, 3, 'Switch on all the lights', 'सारी बत्तियाँ जलाओ'],
  [2, 1, 'Fill it with sand', 'उसमें रेत भरो'], [2, 3, 'Pour water on the roof', 'छत पर पानी डालो'], [3, 2, 'Hide it in your bag', 'उसे चुपके से बैग में छिपा लो'], [3, 4, 'Throw the book away', 'किताब फेंक दो'],
  [4, 2, 'Place a glass on each chair', 'हर कुर्सी पर गिलास रखो'], [4, 3, 'Eat all the food yourself', 'सारा खाना खुद खा लो'], [5, 0, 'Tear the chart paper into bits', 'चार्ट पेपर के टुकड़े कर दो'], [5, 3, 'Write the message on the floor', 'संदेश फ़र्श पर लिखो'],
  [6, 0, 'Fill a bucket with milk', 'बाल्टी में दूध भरो'], [6, 2, 'Rub mud all over', 'पूरे शरीर पर कीचड़ मलो'], [7, 2, 'Open the tank and take out a fish', 'टैंक खोलकर मछली बाहर निकालो'], [7, 3, 'Pour the whole box into the water', 'पूरा डिब्बा पानी में उलट दो']];

// ---- if-then-else rules: cond, then, else (en, hi), true situations, false situations
const RULES = [
  ['it is raining', 'बारिश हो रही है', 'take an umbrella', 'छाता लो', 'wear a cap', 'टोपी पहनो', [['It is raining.', 'बारिश हो रही है।']], [['It is sunny.', 'धूप खिली है।'], ['The sky is clear and dry.', 'आसमान साफ़ है और बारिश नहीं है।']]],
  ['the walking signal is green', 'पैदल चलने का सिग्नल हरा है', 'cross the road', 'सड़क पार करो', 'wait on the footpath', 'फ़ुटपाथ पर रुककर इंतज़ार करो', [['The signal is green.', 'सिग्नल हरा है।']], [['The signal is red.', 'सिग्नल लाल है।']]],
  ['it is cold', 'ठंड है', 'wear a sweater', 'स्वेटर पहनो', 'wear a T-shirt', 'टी-शर्ट पहनो', [['It is a cold winter morning.', 'सर्दी की ठंडी सुबह है।']], [['It is a hot summer day.', 'गर्मी का गरम दिन है।']]],
  ['the soil in the pot is dry', 'गमले की मिट्टी सूखी है', 'water the plant', 'पौधे को पानी दो', 'check it again tomorrow', 'कल फिर से जाँचो', [['The soil is dry.', 'मिट्टी सूखी है।']], [['The soil is wet.', 'मिट्टी गीली है।']]],
  ['the dustbin is full', 'कूड़ेदान भरा हुआ है', 'empty it first', 'पहले उसे खाली करो', 'put the wrapper in it', 'रैपर उसमें डाल दो', [['The dustbin is full.', 'कूड़ेदान भरा हुआ है।']], [['The dustbin is half empty.', 'कूड़ेदान आधा खाली है।']]],
  ['the room is dark', 'कमरे में अँधेरा है', 'switch on the light', 'बत्ती जलाओ', 'keep the light off', 'बत्ती बंद रहने दो', [['It is night and the room is dark.', 'रात है और कमरे में अँधेरा है।']], [['Sunlight fills the room.', 'कमरे में धूप की रोशनी भरी है।']]],
  ['the bell rings', 'घंटी बजती है', 'go to your class', 'अपनी कक्षा में जाओ', 'keep playing', 'खेलते रहो', [['The bell rings.', 'घंटी बजती है।']], [['The bell has not rung yet.', 'घंटी अभी नहीं बजी है।']]],
];

// ---- 4 x 4 letter grid for the arrow robot
const GRID = 'ABCD\nEFGH\nIJKL\nMNOP'.split('\n').map(r => r.split('').join(' ')).join('\n');
const MV = { '↑': [-1, 0], '↓': [1, 0], '→': [0, 1], '←': [0, -1] };
const walk = (s, arr) => { let r = Math.floor(s / 4), c = s % 4; const path = [s]; for (const a of arr) { r += MV[a][0]; c += MV[a][1]; if (r < 0 || r > 3 || c < 0 || c > 3) return null; path.push(r * 4 + c); } return path; };
const flip = (arr, a, b) => arr.map(x => (x === a ? b : x === b ? a : x));
const LT = i => String.fromCharCode(65 + i);

// ---- repeat actions
const ACT = [['clap', 'ताली', 'How many times will you clap?', 'तुम कुल कितनी बार ताली (clap) बजाओगे?'], ['jump', 'कूद', 'How many times will you jump?', 'तुम कुल कितनी बार कूदोगे (jump)?'],
  ['spin', 'घूमना', 'How many times will you spin?', 'तुम कुल कितनी बार घूमोगे (spin)?'], ['stamp', 'पैर पटकना', 'How many times will you stamp?', 'तुम कुल कितनी बार पैर पटकोगे (stamp)?']];

const SHP = ['▲', '●', '■', '◆'];
const W3 = ['BAG', 'BED', 'CAB', 'CAT', 'DOG', 'EGG', 'FAN', 'HAT', 'JAM', 'LEG', 'MAP', 'PEN', 'SUN', 'BOX', 'CUP', 'ANT', 'BUS', 'HEN', 'OWL', 'TOP'];
const val = c => c.charCodeAt(0) - 64;
const AZ = ['apple', 'banana', 'cat', 'dog', 'egg', 'fish', 'grape', 'house', 'ink', 'jug', 'kite', 'lamp', 'mango', 'nest', 'orange', 'pen', 'queen', 'rose', 'sun', 'tree', 'umbrella', 'van', 'water', 'yak', 'zebra', 'ball', 'bat', 'bird', 'cap', 'cup', 'cow', 'sand', 'ship', 'star', 'milk', 'moon'];
const BYLEN = ['at|go|up|in|on', 'cat|sun|pen|box|cup', 'book|kite|tree|fish|lamp', 'apple|mango|tiger|chair|plant', 'banana|school|orange|pencil|garden', 'blanket|rainbow|chicken|monkeys', 'elephant|umbrella|computer|mountain'].map(x => x.split('|'));

export const SKILLS_NEW = [
  // ---------------- Reasoning ----------------
  S('l.word_odd', 4, L('Odd word out', 'बेमेल शब्द'), [],
    L('Find the group that three words belong to. The fourth word is the odd one.', 'तीन शब्द जिस समूह के हैं, वह खोजिए। चौथा शब्द बेमेल है।'),
    r => {
      let gi, oi; do { gi = r.int(0, CATS.length - 1); oi = r.int(0, CATS.length - 1); } while (gi === oi || CLASH.has(`${gi}-${oi}`));
      const g = CATS[gi], o = CATS[oi], three = r.sample(g.w, 3), odd = r.pick(o.w), wl = w => L(w[0], w[1]);
      return keyed(mcq(r, L('Which word is the odd one out?', 'कौन-सा शब्द बेमेल है?'), wl(odd), three.map(wl),
        L(`${odd[0]} is ${o.c[0]}; the others are ${g.c[1]}.`, `${odd[1]} ${o.c[2]} है; बाकी सब ${g.c[3]} हैं।`)), [gi, oi, odd[0], ...three.map(w => w[0]).sort()].join('|'));
    }, { size: 5000 }),
  S('l.word_analogy', 4, L('Word analogies', 'शब्द सादृश्य'), [],
    L('Say how the first pair is linked, then use the same link for the second pair.', 'पहला जोड़ा कैसे जुड़ा है, यह बोलिए; फिर वही संबंध दूसरे जोड़े पर लगाइए।'),
    r => {
      const ri = r.int(0, REL.length - 1), R = REL[ri], [p, q] = r.sample(R.p, 2), w = [];
      for (const R2 of REL) if (R2 !== R) for (const x of R2.p) if (x[0] === q[0]) w.push({ t: L(x[2], x[3]) });
      w.push(...r.shuffle(R.p.filter(x => x !== q)).map(x => ({ t: L(x[2], x[3]) })));
      return keyed(mcq(r, L(`Complete: ${p[0]} : ${p[2]} :: ${q[0]} : ?`, `पूरा कीजिए: ${p[1]} : ${p[3]} :: ${q[1]} : ?`), L(q[2], q[3]), w,
        L(`${R.en}: ${p[0]} → ${p[2]}, ${q[0]} → ${q[2]}.`, `${R.hi}: ${p[1]} → ${p[3]}, ${q[1]} → ${q[3]}।`)), [ri, p[0], q[0]].join('|'));
    }, { size: 240 }),
  S('l.alpha_pos', 4, L('Alphabet: position of letters', 'वर्णमाला: अक्षरों का स्थान'), [],
    L('Number the letters: A = 1, B = 2, C = 3 … Z = 26.', 'अक्षरों को नंबर दीजिए: A = 1, B = 2, C = 3 … Z = 26।'),
    (r, easy) => {
      const t = easy ? r.int(1, 3) : r.int(1, 5), i = easy ? r.int(2, 13) : r.int(2, 25), c = C(i), aw = xs => xs.filter(x => x >= 1 && x <= 26).map(x => ({ t: C(x), m: 'alpha_gap' }));
      if (t === 1) return keyed(num(L(`What number is ${c} in the English alphabet? (A is 1)`, `अंग्रेज़ी वर्णमाला में ${c} किस नंबर पर है? (A = 1)`), i,
        L(`Count A = 1, B = 2 … ${c} = ${i}.`, `गिनिए A = 1, B = 2 … ${c} = ${i}।`), { traps: traps({ v: i - 1, m: 'alpha_gap' }, { v: i + 1, m: 'alpha_gap' }) }), 'p' + i);
      if (t === 2) return keyed(mcq(r, L(`Which letter is number ${i} in the alphabet? (A is 1)`, `वर्णमाला में ${i} नंबर पर कौन-सा अक्षर है? (A = 1)`), c, aw([i - 1, i + 1, i + 2, i - 2]),
        L(`A = 1, so number ${i} is ${c}.`, `A = 1 है, इसलिए ${i} नंबर पर ${c} है।`)), 'n' + i);
      if (t === 3) {
        const k = easy ? 1 : r.int(1, 3), af = r.bool(), j = af ? i + k : i - k;
        if (j < 1 || j > 26) return keyed(mcq(r, L(`Which letter comes just after ${c}?`, `${c} के ठीक बाद कौन-सा अक्षर आता है?`), C(i + 1), aw([i - 1, i + 2, i]),
          L(`Count 1 forward from ${c}: ${C(i + 1)}.`, `${c} से 1 आगे गिनिए: ${C(i + 1)}।`)), `a1${i}`);
        const list = Array.from({ length: k }, (_, x) => C(af ? i + x + 1 : i - x - 1)).join(', ');
        const P = k === 1 ? L(`Which letter comes just ${af ? 'after' : 'before'} ${c}?`, `${c} के ठीक ${af ? 'बाद' : 'पहले'} कौन-सा अक्षर आता है?`)
          : L(`Which letter comes ${k} places ${af ? 'after' : 'before'} ${c}?`, `${c} से ${k} स्थान ${af ? 'बाद' : 'पहले'} कौन-सा अक्षर आता है?`);
        return keyed(mcq(r, P, C(j), aw([af ? i - k : i + k, j + 1, j - 1]), L(`Count ${k} ${af ? 'forward' : 'back'} from ${c}: ${list}.`, `${c} से ${k} ${af ? 'आगे' : 'पीछे'} गिनिए: ${list}।`)), `${af ? 'a' : 'b'}${k}${i}`);
      }
      if (t === 4) {
        const g = r.pick([2, 4, 6, 8]), x = r.int(1, 26 - g), m = x + g / 2, mid = Array.from({ length: g + 1 }, (_, k) => C(x + k)).join(', ');
        return keyed(mcq(r, L(`Which letter is exactly in the middle of ${C(x)} and ${C(x + g)}?`, `${C(x)} और ${C(x + g)} के ठीक बीच में कौन-सा अक्षर है?`), C(m), aw([m - 1, m + 1, x + g + 1]),
          L(`${mid}: the middle one is ${C(m)}.`, `${mid}: बीच वाला ${C(m)} है।`)), `m${x}${g}`);
      }
      const n = r.int(2, 8), a = 27 - n;
      return keyed(mcq(r, L(`Counting back from Z (Z is 1), which letter is number ${n}?`, `Z से उल्टा गिनने पर (Z = 1), ${n} नंबर पर कौन-सा अक्षर आता है?`), C(a), aw([a + 1, a - 1, n]),
        L(`Z, Y, X …: number ${n} is ${C(a)}.`, `Z, Y, X …: ${n} नंबर पर ${C(a)} है।`)), 'z' + n);
    }, { size: 270 }),
  S('l.alpha_code', 4, L('Letter–number codes', 'अक्षर-संख्या कूट'), ['l.alpha_pos'],
    L('In the code A = 1, B = 2 … Z = 26, change each letter to its number.', 'कूट A = 1, B = 2 … Z = 26 में हर अक्षर को उसकी संख्या में बदलिए।'),
    (r, easy) => {
      const t = easy ? r.int(1, 2) : r.int(1, 3), w = r.pick(W3), ls = w.split(''), cd = ls.map(val), parts = ls.map(c => `${c} = ${val(c)}`).join(', ');
      const CODE = 'A = 1, B = 2, C = 3 … Z = 26';
      if (t === 1) return keyed(mcq(r, L(`If ${CODE}, what is the code for ${w}?`, `यदि ${CODE} है, तो ${w} का कूट क्या होगा?`), sp(cd),
        [{ t: sp(cd.map(x => x + 1)), m: 'alpha_gap' }, sp(cd.slice().reverse()), { t: sp(cd.map(x => x - 1)), m: 'alpha_gap' }], M(parts)), 'e' + w);
      if (t === 2) return keyed(mcq(r, L(`In the code ${CODE}, which word is ${sp(cd)}?`, `कूट ${CODE} में ${sp(cd)} कौन-सा शब्द है?`), w,
        [ls.map(c => String.fromCharCode(c.charCodeAt(0) + 1)).join(''), ...r.sample(W3.filter(x => x !== w), 3)], M(parts)), 'd' + w);
      const s = cd.reduce((a, b) => a + b, 0);
      return keyed(num(L(`If ${CODE}, what is the value of ${w}? Add its letters.`, `यदि ${CODE} है, तो ${w} का मान क्या है? उसके अक्षरों के मान जोड़िए।`), s, M(`${cd.join(' + ')} = ${s}`)), 's' + w);
    }, { size: 60 }),
  S('l.pyramid', 4, L('Number pyramids', 'संख्या पिरामिड'), [],
    L('Each brick is the sum of the two bricks just below it. To go down, subtract.', 'हर ईंट अपने ठीक नीचे की दो ईंटों का योग है। नीचे जाना हो तो घटाइए।'),
    (r, easy) => {
      const top = easy ? 9 : 15, [a, b, c] = [r.int(1, top), r.int(1, top), r.int(1, top)], m1 = a + b, m2 = b + c, t = m1 + m2, pos = easy ? r.int(0, 2) : r.int(0, 5);
      const v = [t, m1, m2, a, b, c], ans = v[pos], show = v.map((x, i) => (i === pos ? ' ?' : String(x).padStart(2))), B = x => `[${x}]`;
      const code = `    ${B(show[0])}\n  ${B(show[1])}${B(show[2])}\n${B(show[3])}${B(show[4])}${B(show[5])}`;
      const ex = [`${m1} + ${m2} = ${t}`, `${a} + ${b} = ${m1}`, `${b} + ${c} = ${m2}`, `${m1} − ${b} = ${a}`, `${m1} − ${a} = ${b}`, `${m2} − ${b} = ${c}`][pos];
      const tr = pos === 3 ? m1 + b : pos === 4 ? m1 + a : pos === 5 ? m2 + b : pos === 0 ? m1 : 0;
      return keyed(num(L('Each brick is the sum of the two bricks just below it. What number goes in place of ?', 'हर ईंट अपने ठीक नीचे की दो ईंटों का योग है। ? की जगह कौन-सी संख्या आएगी?'), ans, M(ex),
        { code, traps: traps(tr && tr !== ans && { v: tr }) }), v.join(',') + '@' + pos);
    }, { size: 5000 }),
  S('l.days_near', 4, L('Days: yesterday, today, tomorrow', 'दिन: बीता कल, आज, आने वाला कल'), [],
    L('Say the days in order: Monday, Tuesday, Wednesday … and count on or back.', 'दिनों को क्रम से बोलिए: सोमवार, मंगलवार, बुधवार … फिर आगे या पीछे गिनिए।'),
    (r, easy) => {
      const t = easy ? r.int(1, 2) : r.int(1, 4), s = r.int(0, 6), dq = (P, ans, near, ex) => mcq(r, P, dayL(ans), [...near.map(x => ({ t: dayL(x), m: 'day_count' })), ...r.shuffle([1, 2, 3, 4, 5, 6]).map(k => dayL(ans + k))], ex);
      if (t <= 2) {
        const n = easy ? r.int(1, 3) : r.int(1, 6), f = t === 1, e = f ? s + n : s - n, list = Array.from({ length: n }, (_, k) => D(f ? s + k + 1 : s - k - 1));
        const P = f ? L(`If today is ${D(s)[0]}, what day will it be after ${n} day${n > 1 ? 's' : ''}?`, `यदि आज ${D(s)[1]} है, तो ${n} दिन बाद कौन-सा दिन होगा?`)
          : L(`If today is ${D(s)[0]}, what day was it ${n} day${n > 1 ? 's' : ''} ago?`, `यदि आज ${D(s)[1]} है, तो ${n} दिन पहले कौन-सा दिन था?`);
        return keyed(dq(P, e, [f ? e - 1 : e + 1, f ? e + 1 : e - 1], L(`Count ${n} ${f ? 'on' : 'back'} from ${D(s)[0]}: ${list.map(x => x[0]).join(', ')}.`, `${D(s)[1]} से ${n} दिन ${f ? 'आगे' : 'पीछे'} गिनिए: ${list.map(x => x[1]).join(', ')}।`)), `${t}${s}${n}`);
      }
      if (t === 3) return keyed(dq(L(`If yesterday was ${D(s)[0]}, what day will tomorrow be?`, `यदि बीता हुआ कल ${D(s)[1]} था, तो आने वाला कल कौन-सा दिन होगा?`), s + 2, [s + 1, s + 3],
        L(`Yesterday ${D(s)[0]}, today ${D(s + 1)[0]}, tomorrow ${D(s + 2)[0]}.`, `बीता कल ${D(s)[1]}, आज ${D(s + 1)[1]}, आने वाला कल ${D(s + 2)[1]}।`)), '3' + s);
      return keyed(dq(L(`If tomorrow is ${D(s)[0]}, what was the day before yesterday?`, `यदि आने वाला कल ${D(s)[1]} है, तो बीते हुए कल से एक दिन पहले कौन-सा दिन था?`), s - 3, [s - 2, s - 4],
        L(`Tomorrow ${D(s)[0]}, today ${D(s - 1)[0]}, yesterday ${D(s - 2)[0]}, the day before ${D(s - 3)[0]}.`, `आने वाला कल ${D(s)[1]}, आज ${D(s - 1)[1]}, बीता कल ${D(s - 2)[1]}, उससे पहले ${D(s - 3)[1]}।`)), '4' + s);
    }, { size: 98 }),
  S('l.turns', 4, L('Turning left and right', 'दाएँ-बाएँ मुड़ना'), [],
    L('A right turn goes clockwise: North → East → South → West. A left turn goes the other way.', 'दाएँ मुड़ना घड़ी की दिशा में है: उत्तर → पूर्व → दक्षिण → पश्चिम। बाएँ मुड़ना उल्टी ओर है।'),
    r => {
      const t = r.int(0, 6), d = t === 6 ? 1 : r.int(0, 3), k = t === 6 ? r.pick([1, 3, 2]) : [1, 3, 2, 1, 3, 2][t], a = (d + k) % 4, F0 = `You are facing ${DIRS[d][0]}.`, H0 = `तुम्हारा मुँह ${DIRS[d][1]} की ओर है।`;
      const ask = [['You turn right. Which way are you facing now?', 'तुम दाएँ मुड़ते हो। अब तुम्हारा मुँह किस दिशा में है?'], ['You turn left. Which way are you facing now?', 'तुम बाएँ मुड़ते हो। अब तुम्हारा मुँह किस दिशा में है?'],
        ['You turn around (a half turn). Which way are you facing now?', 'तुम पीछे घूम जाते हो (आधा चक्कर)। अब तुम्हारा मुँह किस दिशा में है?'], ['Which direction is on your right?', 'तुम्हारे दाएँ हाथ की ओर कौन-सी दिशा है?'],
        ['Which direction is on your left?', 'तुम्हारे बाएँ हाथ की ओर कौन-सी दिशा है?'], ['Which direction is behind you?', 'तुम्हारी पीठ के पीछे कौन-सी दिशा है?']][t === 6 ? { 1: 3, 3: 4, 2: 5 }[k] : t];
      const P = t === 6 ? L(`The sun rises in the East. You face the rising sun. ${ask[0]}`, `सूर्य पूर्व में उगता है। तुम उगते सूर्य की ओर मुँह करके खड़े हो। ${ask[1]}`) : L(`${F0} ${ask[0]}`, `${H0} ${ask[1]}`);
      const ex = k === 1 ? L(`Right is one step clockwise: ${DIRS[d][0]} → ${DIRS[a][0]}.`, `दायाँ घड़ी की दिशा में एक कदम है: ${DIRS[d][1]} → ${DIRS[a][1]}।`)
        : k === 3 ? L(`Left is one step anticlockwise: ${DIRS[d][0]} → ${DIRS[a][0]}.`, `बायाँ घड़ी की उल्टी दिशा में एक कदम है: ${DIRS[d][1]} → ${DIRS[a][1]}।`)
          : L(`Behind is the opposite way: ${DIRS[d][0]} → ${DIRS[a][0]}.`, `पीछे बिल्कुल उल्टी दिशा है: ${DIRS[d][1]} → ${DIRS[a][1]}।`);
      return keyed(mcq(r, P, dirL(a), [0, 1, 2, 3].filter(i => i !== a).map(i => ({ t: dirL(i), m: k !== 2 && i === (d + 4 - k) % 4 ? 'turn_lr' : undefined })), ex, { fixed: DIRS.map(x => x[0]) }), `${t}${d}${k}`);
    }, { size: 27 }),
  S('l.mirror_letter', 4, L('Mirror letters', 'दर्पण में अक्षर'), [],
    L('A letter looks the same in a side mirror only if its left and right halves match.', 'बगल के दर्पण में अक्षर तभी वैसा ही दिखता है जब उसका बायाँ और दायाँ आधा एक जैसा हो।'),
    r => {
      const Y = 'AHIMOTUVWXY'.split(''), N = 'BCDEFGJKLNPQRSZ'.split(''), t = r.int(1, 3);
      if (t === 1) { const c = r.pick(Y); return keyed(mcq(r, L('Which capital letter looks exactly the same in a mirror kept beside it?', 'कौन-सा कैपिटल अक्षर बगल में रखे दर्पण में बिल्कुल वैसा ही दिखता है?'), c, r.sample(N, 3),
        L(`${c} has matching left and right halves, so the mirror shows the same ${c}.`, `${c} के बाएँ और दाएँ आधे एक जैसे हैं, इसलिए दर्पण में वैसा ही ${c} दिखता है।`)), 'y' + c); }
      if (t === 2) { const c = r.pick(N); return keyed(mcq(r, L('Which capital letter looks different (flipped) in a mirror kept beside it?', 'कौन-सा कैपिटल अक्षर बगल में रखे दर्पण में उल्टा (बदला हुआ) दिखता है?'), c, r.sample(Y, 3),
        L(`${c} does not have matching left and right halves, so it flips in the mirror.`, `${c} के बाएँ और दाएँ आधे एक जैसे नहीं हैं, इसलिए दर्पण में वह उल्टा दिखता है।`)), 'n' + c); }
      const w = r.pick(['MOM', 'WOW', 'TOOT', 'AHA', 'MUM']);
      return keyed(mcq(r, L('Which word looks exactly the same in a mirror kept beside it?', 'कौन-सा शब्द बगल में रखे दर्पण में बिल्कुल वैसा ही दिखता है?'), w, [...r.sample(['DAD', 'NOON', 'POP', 'BOB'], 2), ...r.sample(['HIM', 'TOY', 'MAT', 'OUT', 'YOU'], 1)],
        L(`${w} reads the same backwards and every letter in it is mirror-symmetric.`, `${w} उल्टा पढ़ने पर भी वही है और उसका हर अक्षर सममित है।`)), 'w' + w);
    }, { size: 31 }),
  S('l.compare3', 4, L('Comparing three: which is the most?', 'तीन की तुलना: सबसे अधिक कौन?'), [],
    L('Put all three in one line, from most to least, before you answer.', 'उत्तर देने से पहले तीनों को सबसे अधिक से सबसे कम तक एक पंक्ति में लगाइए।'),
    r => {
      const TH = [
        { o: x => L(`Box ${x}`, `डिब्बा ${x}`), mo: (x, y) => [`Box ${x} is heavier than box ${y}.`, `डिब्बा ${x}, डिब्बे ${y} से भारी है।`], le: (y, x) => [`Box ${y} is lighter than box ${x}.`, `डिब्बा ${y}, डिब्बे ${x} से हल्का है।`],
          q: [['Which box is the heaviest?', 'सबसे भारी डिब्बा कौन-सा है?'], ['Which box is the lightest?', 'सबसे हल्का डिब्बा कौन-सा है?']], ln: ['Heaviest to lightest', 'सबसे भारी से सबसे हल्का'] },
        { o: x => L(`Rope ${x}`, `रस्सी ${x}`), mo: (x, y) => [`Rope ${x} is longer than rope ${y}.`, `रस्सी ${x}, रस्सी ${y} से लंबी है।`], le: (y, x) => [`Rope ${y} is shorter than rope ${x}.`, `रस्सी ${y}, रस्सी ${x} से छोटी है।`],
          q: [['Which rope is the longest?', 'सबसे लंबी रस्सी कौन-सी है?'], ['Which rope is the shortest?', 'सबसे छोटी रस्सी कौन-सी है?']], ln: ['Longest to shortest', 'सबसे लंबी से सबसे छोटी'] },
        { o: x => L(`Bucket ${x}`, `बाल्टी ${x}`), mo: (x, y) => [`Bucket ${x} has more water than bucket ${y}.`, `बाल्टी ${x} में बाल्टी ${y} से ज़्यादा पानी है।`], le: (y, x) => [`Bucket ${y} has less water than bucket ${x}.`, `बाल्टी ${y} में बाल्टी ${x} से कम पानी है।`],
          q: [['Which bucket has the most water?', 'किस बाल्टी में सबसे ज़्यादा पानी है?'], ['Which bucket has the least water?', 'किस बाल्टी में सबसे कम पानी है?']], ln: ['Most water to least', 'सबसे ज़्यादा पानी से सबसे कम'] }];
      const ti = r.int(0, 2), T = TH[ti], o = r.shuffle(r.pick(['PQR', 'XYZ', 'ABC', 'LMN']).split('')), f = [r.bool(), r.bool()];
      const cl = r.shuffle([0, 1].map(i => (f[i] ? T.mo(o[i], o[i + 1]) : T.le(o[i + 1], o[i])))), qi = r.int(0, 1), ans = qi ? o[2] : o[0];
      return keyed(mcq(r, L(`${cl.map(c => c[0]).join(' ')} ${T.q[qi][0]}`, `${cl.map(c => c[1]).join(' ')} ${T.q[qi][1]}`), T.o(ans), [{ t: T.o(qi ? o[0] : o[2]), m: 'chain_order' }, T.o(o[1])],
        L(`${T.ln[0]}: ${o.join(' > ')}.`, `${T.ln[1]}: ${o.join(' > ')}।`)), [ti, o.join(''), f.join(), cl[0][0], qi].join('|'));
    }, { size: 1150 }),

  // ---------------- Coding (unplugged) ----------------
  S('c.grid_arrows', 4, L('Robot on a grid: follow the arrows', 'जाल पर रोबोट: तीरों के साथ'), [],
    L('Move one square for each arrow: ↑ up, ↓ down, → right, ← left.', 'हर तीर पर एक खाना चलिए: ↑ ऊपर, ↓ नीचे, → दाएँ, ← बाएँ।'),
    (r, easy) => {
      for (;;) {
        const s = r.int(0, 15);
        if (r.bool(0.65)) {
          const n = easy ? r.int(2, 3) : r.int(2, 4), arr = Array.from({ length: n }, () => r.pick(Object.keys(MV))), p = walk(s, arr);
          if (!p || p.at(-1) === s) continue;
          const e = p.at(-1), w = [], add = (q, m) => { if (q && q.at(-1) !== e) w.push(m ? { t: LT(q.at(-1)), m } : LT(q.at(-1))); };
          add(walk(s, flip(arr, '→', '←')), 'turn_lr'); add(walk(s, flip(arr, '↑', '↓'))); add(p.slice(0, -1)); add([s]);
          for (const k of r.shuffle([-1, 1, -4, 4])) { const x = e + k; if (x >= 0 && x < 16 && (Math.abs(k) === 4 || Math.floor(x / 4) === Math.floor(e / 4))) w.push(LT(x)); }
          return keyed(mcq(r, L(`The robot starts on ${LT(s)}. It follows: ${sp(arr)}. Which letter does it stop on? (One arrow = one square.)`, `रोबोट ${LT(s)} पर है। वह ये तीर मानता है: ${sp(arr)}। वह किस अक्षर पर रुकेगा? (एक तीर = एक खाना)`), LT(e), w,
            L(`One arrow at a time: ${p.map(LT).join(' → ')}.`, `एक-एक तीर मानिए: ${p.map(LT).join(' → ')}।`), { code: GRID }), LT(s) + arr.join(''));
        }
        const e = r.int(0, 15), dr = Math.floor(e / 4) - Math.floor(s / 4), dc = e % 4 - s % 4, dist = Math.abs(dr) + Math.abs(dc);
        if (dist < 2 || dist > (easy ? 3 : 4)) continue;
        const arr = [...Array(Math.abs(dc)).fill(dc > 0 ? '→' : '←'), ...Array(Math.abs(dr)).fill(dr > 0 ? '↓' : '↑')], w = [];
        for (const c of [flip(arr, '→', '←'), flip(arr, '↑', '↓'), arr.slice(0, -1), [...arr, arr.at(-1)], flip(flip(arr, '→', '←'), '↑', '↓')]) { const q = walk(s, c); if (c.length && (!q || q.at(-1) !== e)) w.push(sp(c)); }
        if (w.length < 2) continue;
        return keyed(mcq(r, L(`Which arrows take the robot from ${LT(s)} to ${LT(e)}?`, `कौन-से तीर रोबोट को ${LT(s)} से ${LT(e)} तक ले जाएँगे?`), sp(arr), w,
          L(`${sp(arr)}: ${walk(s, arr).map(LT).join(' → ')}.`, `${sp(arr)}: ${walk(s, arr).map(LT).join(' → ')}।`), { code: GRID }), LT(s) + '>' + LT(e));
      }
    }, { size: 2000 }),
  S('c.repeat_life', 4, L('Repeat loops in daily life', 'रोज़मर्रा में दोहराव (लूप)'), [],
    L('Count what happens in one round, then multiply by the number of rounds.', 'एक चक्कर में क्या होता है गिनिए, फिर चक्करों की संख्या से गुणा कीजिए।'),
    (r, easy) => {
      const n = easy ? r.int(2, 3) : r.int(2, 5), [A, B] = r.sample(ACT, 2), ka = r.int(1, 3), kb = r.int(1, 2), body = r.shuffle([...Array(ka).fill(A[0]), ...Array(kb).fill(B[0])]);
      const code = `repeat ${n} times:\n` + body.map(x => '    ' + x).join('\n'), tot = !easy && r.bool(0.3), ans = tot ? n * (ka + kb) : n * ka;
      if (tot) return keyed(num(L('Follow these steps. How many actions will you do in all?', 'इन चरणों का पालन करो। तुम कुल कितने काम (actions) करोगे?'), ans,
        L(`One round has ${ka + kb} actions; ${n} rounds: ${n} × ${ka + kb} = ${ans}.`, `एक चक्कर में ${ka + kb} काम हैं; ${n} चक्कर में ${n} × ${ka + kb} = ${ans}।`), { code, traps: traps({ v: ka + kb, m: 'loop_once' }, { v: n + ka + kb, m: 'nested_loop' }) }), 't' + code);
      return keyed(num(L(`Follow these steps. ${A[2]}`, `इन चरणों का पालन करो। ${A[3]}`), ans,
        L(`"${A[0]}" comes ${ka} time(s) in one round; ${n} rounds: ${n} × ${ka} = ${ans}.`, `एक चक्कर में "${A[1]}" ${ka} बार है; ${n} चक्कर में ${n} × ${ka} = ${ans}।`),
        { code, traps: traps({ v: ka, m: 'loop_once' }, { v: n + ka, m: 'nested_loop' }) }), A[0] + code);
    }, { size: 2300 }),
  S('c.if_then', 4, L('If-then-else rules', 'यदि-तो-नहीं तो के नियम'), [],
    L('Check the IF part first. If it is true, do the THEN part; if not, do the ELSE part. Never both.', 'पहले "यदि" वाला भाग जाँचिए। सही हो तो "तो" वाला काम, नहीं तो "नहीं तो" वाला काम। दोनों कभी नहीं।'),
    r => {
      let R, yes, sit;
      if (r.bool(0.25)) { const n = r.int(11, 40); yes = n % 2 === 0; R = ['the number is even', 'संख्या सम है', 'clap', 'ताली बजाओ', 'stamp your foot', 'पैर पटको']; sit = [`The number is ${n}.`, `संख्या ${n} है।`]; }
      else { R = r.pick(RULES); yes = r.bool(); sit = r.pick(yes ? R[6] : R[7]); }
      const th = L(cap(R[2]), R[3]), el = L(cap(R[4]), R[5]), act = yes ? R : [0, 0, R[4], R[5]];
      return keyed(mcq(r, L(`Rule: IF ${R[0]} THEN ${R[2]}, ELSE ${R[4]}. ${sit[0]} What will you do?`, `नियम: यदि ${R[1]}, तो ${R[3]}, नहीं तो ${R[5]}। ${sit[1]} तुम क्या करोगे?`),
        yes ? th : el, [{ t: yes ? el : th, m: 'wrong_branch' }, { t: L('Do both', 'दोनों काम करो'), m: 'wrong_branch' }],
        L(`"${R[0]}" is ${yes ? 'true' : 'false'} here, so ${act[2]}.`, `यहाँ "${R[1]}" ${yes ? 'सही' : 'गलत'} है, इसलिए ${act[3]}।`)), R[0] + sit[0]);
    }, { size: 45 }),
  S('c.debug_steps', 4, L('Debugging: find the wrong step', 'डीबगिंग: गलत चरण खोजो'), ['c.algo'],
    L('Read every step and ask: does this step help finish the job?', 'हर चरण पढ़िए और पूछिए: क्या यह चरण काम पूरा करने में मदद करता है?'),
    r => {
      const bi = r.int(0, BUGS.length - 1), [ri, si, be, bh] = BUGS[bi], R = ROUT[ri], ok = r.sample(R.s.filter((_, i) => i !== si), 3);
      return keyed(mcq(r, L(`The steps for "${R.en}" have one bug (a wrong step). Which step is the bug?`, `"${R.hi}" के चरणों में एक बग (गलत चरण) है। कौन-सा चरण गलत है?`), L(be, bh), ok,
        L(`"${be}" is wrong. It should be: "${R.s[si].en}".`, `"${bh}" गलत है। सही चरण है: "${R.s[si].hi}"।`)), 'b' + bi);
    }, { size: BUGS.length }),
  S('c.io_machine', 4, L('Input, machine, output', 'इनपुट, मशीन, आउटपुट'), [],
    L('A machine does the same thing to every number that goes IN.', 'मशीन अंदर (IN) जाने वाली हर संख्या के साथ एक ही काम करती है।'),
    (r, easy) => {
      const ty = r.int(0, 2), k = ty === 2 ? r.int(2, 5) : ty === 0 ? r.int(2, 20) : r.int(2, 9), op = ['+', '−', '×'][ty] + ' ' + k, f = x => [x + k, x - k, x * k][ty];
      const lo = ty === 1 ? k + 1 : ty === 2 ? 2 : 1, hi = ty === 2 ? 12 : 40, x = r.int(lo, hi), y = f(x), t = easy ? r.int(1, 2) : r.int(1, 4);
      if (t === 1) return keyed(num(L('What number comes OUT of the machine?', 'मशीन से कौन-सी संख्या बाहर (OUT) आएगी?'), y, M(`${x} ${op} = ${y}`), { code: `IN ${x}  →  [ ${op} ]  →  OUT ?` }), `o${op}${x}`);
      if (t === 2) { const inv = ['−', '+', '÷'][ty] + ' ' + k, wrong = [y + k, y - k, y * k][ty];
        return keyed(num(L('What number went IN?', 'मशीन में कौन-सी संख्या (IN) डाली गई थी?'), x, L(`Undo the machine: ${y} ${inv} = ${x}.`, `मशीन का उल्टा कीजिए: ${y} ${inv} = ${x}।`),
          { code: `IN ?  →  [ ${op} ]  →  OUT ${y}`, traps: traps(wrong > 0 && wrong !== x && { v: wrong }) }), `i${op}${y}`); }
      if (t === 3) {
        const xs = r.sample(Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).filter(v => v <= 15), 3).sort((a, b) => a - b), ps = xs.map(v => `${v} → ${f(v)}`).join(', ');
        const fits = s => { const [o, n] = s.split(' '), g = v => (o === '+' ? v + +n : o === '−' ? v - +n : v * +n); return xs.every(v => g(v) === f(v)); };
        const d = f(xs[0]) - xs[0], o = op[0], cand = [{ t: d > 0 ? `+ ${d}` : `− ${-d}`, m: 'rule_all' }, { t: `${o} ${k + 1}` }, { t: `${o} ${k - 1}` }, { t: `${{ '+': '−', '−': '+', '×': '+' }[o]} ${k}` }, { t: `× 2` }].filter(c => c.t !== op && !/ [01]$/.test(c.t) && !fits(c.t));
        return keyed(mcq(r, L('Which rule does this machine use?', 'यह मशीन कौन-सा नियम लगाती है?'), op, cand, L(`${op} works for every pair: ${ps}.`, `${op} हर जोड़े पर सही बैठता है: ${ps}।`),
          { code: 'IN  →  OUT\n' + xs.map(v => `${String(v).padStart(2)}  →  ${f(v)}`).join('\n') }), `r${op}${xs}`);
      }
      const a = r.int(1, 9), b = r.int(2, 4), x2 = r.int(1, 9), m = x2 + a, z = m * b;
      return keyed(num(L('The number goes through both machines. What comes OUT?', 'संख्या दोनों मशीनों से होकर जाती है। बाहर (OUT) क्या आएगा?'), z, M(`${x2} + ${a} = ${m}; ${m} × ${b} = ${z}`),
        { code: `IN ${x2}  →  [ + ${a} ]  →  [ × ${b} ]  →  OUT ?`, traps: traps({ v: x2 * b + a }) }), `c${x2}${a}${b}`);
    }, { size: 6000 }),
  S('c.sort_rule', 4, L('Sorting by a rule', 'नियम से क्रम लगाना'), [],
    L('First read the rule. Then find the first item, then the next, and so on.', 'पहले नियम पढ़िए। फिर पहली चीज़ खोजिए, फिर अगली, और इसी तरह।'),
    (r, easy) => {
      const t = r.int(1, 5), sum = (en, hi) => L(`Sorted: ${en.join(', ')}.`, `सही क्रम: ${hi.join(', ')}।`);
      if (t === 1) { const w = r.sample(Array.from({ length: 20 }, (_, i) => i + 1), 4).sort((a, b) => a - b), it = w.map(x => L(`Bag of ${x} kg`, `${x} किग्रा का थैला`));
        return keyed(orderQ(r, L('Sort the bags from lightest to heaviest.', 'थैलों को सबसे हल्के से सबसे भारी के क्रम में लगाइए।'), it, sum(it.map(x => x.en), it.map(x => x.hi))), 'w' + w); }
      if (t === 2) { const nm = r.sample(NM, 4), h = r.sample(Array.from({ length: 31 }, (_, i) => 120 + i), 4).sort((a, b) => b - a), it = nm.map((p, i) => L(`${p[0]}: ${h[i]} cm`, `${p[1]}: ${h[i]} सेमी`));
        return keyed(orderQ(r, L('Sort the children from tallest to shortest.', 'बच्चों को सबसे लंबे से सबसे छोटे के क्रम में लगाइए।'), it, sum(it.map(x => x.en), it.map(x => x.hi))), 'h' + h + nm); }
      if (t === 3) { let w; do w = r.sample(AZ, 4); while (new Set(w.map(x => (easy ? x[0] : x.slice(0, 2)))).size < 4); w.sort();
        return keyed(orderQ(r, L('Sort these English words in dictionary order (A to Z).', 'इन अंग्रेज़ी शब्दों को शब्दकोश के क्रम (A से Z) में लगाइए।'), w, sum(w, w)), 'a' + w); }
      if (t === 4) { const w = r.sample(BYLEN, 4).sort((a, b) => a[0].length - b[0].length).map(g => r.pick(g));
        return keyed(orderQ(r, L('Sort from the shortest word to the longest. Count the letters.', 'सबसे छोटे शब्द से सबसे लंबे शब्द के क्रम में लगाइए। अक्षर गिनिए।'), w, sum(w, w)), 'l' + w); }
      const ns = r.sample(Array.from({ length: 900 }, (_, i) => 100 + i), 4).sort((a, b) => b - a).map(String);
      return keyed(orderQ(r, L('Sort from the biggest number to the smallest.', 'सबसे बड़ी संख्या से सबसे छोटी संख्या के क्रम में लगाइए।'), ns, sum(ns, ns)), 'n' + ns);
    }, { size: 5000 }),
  S('c.repeat_pattern', 4, L('Repeating patterns', 'दोहराते पैटर्न'), [],
    L('Find the smallest part that repeats from the start. Then the whole pattern is easy.', 'शुरू से दोहराने वाला सबसे छोटा भाग खोजिए। फिर पूरा पैटर्न आसान है।'),
    (r, easy) => {
      let u; do u = Array.from({ length: easy ? r.int(2, 3) : r.int(2, 4) }, () => r.pick(SHP)); while (new Set(u).size < 2 || (u.length === 4 && u[0] === u[2] && u[1] === u[3]));
      const n = u.length, t = easy ? 1 : r.int(1, 3), U = sp(u);
      if (t === 1) { const p = r.int(0, n - 1), seq = [...u, ...u, ...u.slice(0, p)];
        return keyed(mcq(r, L(`What comes next? ${sp(seq)} ?`, `आगे क्या आएगा? ${sp(seq)} ?`), u[p], SHP.filter(x => x !== u[p]), L(`The part "${U}" repeats, so next is ${u[p]}.`, `"${U}" भाग दोहराता है, इसलिए अगला ${u[p]} है।`), { fixed: SHP }), 'x' + u.join('') + p); }
      const seq = [...u, ...u, ...u];
      if (t === 2) return keyed(mcq(r, L(`${sp(seq)} What is the smallest part that repeats?`, `${sp(seq)} दोहराने वाला सबसे छोटा भाग कौन-सा है?`), U, [sp(u.slice(0, -1)), sp([...u, u[0]]), sp([...u, ...u])],
        L(`"${U}" has ${n} shapes and comes 3 times.`, `"${U}" में ${n} आकृतियाँ हैं और यह 3 बार आता है।`)), 'u' + u.join(''));
      if (n === 2) seq.push(...u);
      const pos = r.int(n, seq.length - 1), bad = r.pick(SHP.filter(x => x !== seq[pos])), s2 = seq.slice(); s2[pos] = bad;
      return keyed(num(L(`${sp(s2)} One shape breaks the pattern. What is its place, counting from the left?`, `${sp(s2)} एक आकृति पैटर्न तोड़ रही है। बाईं ओर से गिनने पर वह किस नंबर पर है?`), pos + 1,
        L(`The part "${U}" repeats; place ${pos + 1} should be ${seq[pos]}.`, `"${U}" भाग दोहराता है; ${pos + 1} नंबर पर ${seq[pos]} होना चाहिए।`)), 'b' + s2.join(''));
    }, { size: 5000 }),
  S('c.decompose', 4, L('Breaking a task into steps', 'काम को छोटे चरणों में बाँटना'), ['c.algo'],
    L('A big job is a chain of small steps. Look at the step before and after the gap.', 'बड़ा काम छोटे चरणों की कड़ी है। खाली जगह से पहले और बाद वाला चरण देखिए।'),
    r => {
      const ri = r.int(0, ROUT.length - 1), R = ROUT[ri], mi = r.int(0, 4), st = R.s.map((x, i) => (i === mi ? L('?', '?') : x)), w = [];
      const bug = BUGS.find(b => b[0] === ri && b[1] === mi); if (bug) w.push(L(bug[2], bug[3]));
      w.push(r.pick(R.s.filter((_, i) => i !== mi)));
      for (const j of r.shuffle([0, 1, 2, 3, 4, 5, 6, 7].filter(j => j !== ri && !((j === 2 && ri === 6) || (j === 6 && ri === 2))))) w.push(ROUT[j].s[mi]);
      return keyed(mcq(r, L(`Steps for "${R.en}": ${st.map(x => x.en).join(' → ')}. Which step is missing?`, `"${R.hi}" के चरण: ${st.map(x => x.hi).join(' → ')}। कौन-सा चरण छूट गया है?`), R.s[mi], w,
        L(`Without "${R.s[mi].en}", the job cannot be finished.`, `"${R.s[mi].hi}" के बिना काम पूरा नहीं होगा।`)), `${ri}${mi}`);
    }, { size: 40 }),
];

// Fact rows live in deep-rows-data.js (shipped packed); FD reads them from there.
const ROWS = {};
SKILLS_NEW.push(F('c.safe_online', 4, L('Staying safe online', 'इंटरनेट पर सुरक्षित रहना'), [],
  L('Keep personal details private, be kind, and tell a trusted adult when something feels wrong.', 'अपनी निजी जानकारी गुप्त रखो, दयालु रहो, और कुछ गलत लगे तो किसी भरोसेमंद बड़े को बताओ।'), ROWS['c.safe_online']));

const LS = (a, b, c, d) => ({ rule: L(a, b), trap: L(c, d) });
export const LESSONS_NEW = {
  'l.word_odd': LS('Name the group three words share.', 'तीन शब्दों का साझा समूह पहचानो।', 'All four may be things; find a closer group.', 'चारों "चीज़ें" हो सकती हैं; ज़्यादा पास का समूह खोजो।'),
  'l.word_analogy': LS('Use the same link in both pairs.', 'दोनों जोड़ों में एक ही संबंध लगाओ।', 'Cow : calf, so dog : puppy, not bark.', 'गाय : बछड़ा, तो कुत्ता : पिल्ला, भौंकना नहीं।'),
  'l.alpha_pos': LS('A = 1, M = 13, Z = 26.', 'A = 1, M = 13, Z = 26।', 'Two after M is O, not N.', 'M से 2 बाद O है, N नहीं।'),
  'l.alpha_code': LS('Each letter becomes its number.', 'हर अक्षर अपनी संख्या बनता है।', 'CAT is 3 1 20, not 4 2 21.', 'CAT = 3 1 20, 4 2 21 नहीं।'),
  'l.pyramid': LS('Up: add. Down: subtract.', 'ऊपर: जोड़ो। नीचे: घटाओ।', 'A missing bottom brick needs −, not +.', 'नीचे की ईंट के लिए − करो, + नहीं।'),
  'l.days_near': LS('Start counting on the next day.', 'अगले दिन से गिनना शुरू करो।', '2 days after Monday is Wednesday, not Tuesday.', 'सोमवार के 2 दिन बाद बुधवार, मंगलवार नहीं।'),
  'l.turns': LS('Right turn: N → E → S → W.', 'दायाँ मोड़: उत्तर → पूर्व → दक्षिण → पश्चिम।', 'Facing North, your right is East, not West.', 'उत्तर की ओर मुँह हो तो दायाँ पूर्व है, पश्चिम नहीं।'),
  'l.mirror_letter': LS('Same in a side mirror: A H I M O T U V W X Y.', 'बगल के दर्पण में वैसे ही: A H I M O T U V W X Y।', 'DAD reads the same backwards but D flips.', 'DAD उल्टा भी वही है, पर D उल्टा दिखता है।'),
  'l.compare3': LS('Line up all three first.', 'पहले तीनों को क्रम में लगाओ।', '"Lighter than" turns the order around.', '"से हल्का" क्रम उलट देता है।'),
  'c.grid_arrows': LS('One arrow, one square.', 'एक तीर, एक खाना।', '→ is your right on the page, not left.', '→ पन्ने पर दाईं ओर है, बाईं नहीं।'),
  'c.repeat_life': LS('Total = one round × rounds.', 'कुल = एक चक्कर × चक्कर।', 'Clap 2, repeat 3 times = 6, not 5.', '2 ताली, 3 बार दोहराओ = 6, 5 नहीं।'),
  'c.if_then': LS('Only one part runs: THEN or ELSE.', 'केवल एक भाग चलता है: तो या नहीं तो।', 'If the IF is false, skip THEN.', 'यदि शर्त गलत है, तो "तो" वाला भाग छोड़ो।'),
  'c.debug_steps': LS('A bug is a step that spoils the job.', 'बग वह चरण है जो काम बिगाड़ दे।', 'Check every step, not just the first.', 'हर चरण जाँचो, केवल पहला नहीं।'),
  'c.io_machine': LS('Same rule for every input.', 'हर इनपुट पर वही नियम।', 'To find IN, undo: × becomes ÷.', 'IN खोजने के लिए उल्टा करो: × का ÷।'),
  'c.sort_rule': LS('Pick the first item, then the next.', 'पहली चीज़ चुनो, फिर अगली।', 'bat comes before bird: compare the 2nd letter.', 'bat, bird से पहले: दूसरा अक्षर देखो।'),
  'c.repeat_pattern': LS('Find the part that repeats from the start.', 'शुरू से दोहराने वाला भाग खोजो।', '▲ ● ● ▲ ● ●: the part is ▲ ● ●, not ▲ ●.', '▲ ● ● ▲ ● ●: भाग ▲ ● ● है, ▲ ● नहीं।'),
  'c.decompose': LS('Each step needs the one before it.', 'हर चरण को पिछला चरण चाहिए।', 'You cannot pour water before filling the can.', 'डिब्बा भरे बिना पानी नहीं डाल सकते।'),
  'c.safe_online': LS('Private stays private; tell a trusted adult.', 'निजी बातें निजी रखो; भरोसेमंद बड़े को बताओ।', 'A "friend" online may be a stranger.', 'ऑनलाइन "दोस्त" अनजान भी हो सकता है।'),
};
