// Class 4 world: Social Science (t.*), Science (s.*), Hindi (h.*) and English (e.*) topics from CBSE class 4 EVS and language books.
// Fact rows: [question en, question hi, [answer en, hi], [[wrong en, hi] x3], [explanation en, hi]].
import { S, L, mcq, keyed, orderQ, matchQ } from './kit.js';
import { FD } from './deep-store.js';
const F = (id, grade, title, pre, tip) => FD(id, grade, title, pre, tip);

const hi = s => L(s, s);
const LS = (a, b, c, d) => ({ rule: L(a, b), trap: L(c, d) });

// Fact rows live in deep-rows-data.js (shipped packed); FD reads them from there.
const ROWS = {};

// ---------- matching: helpers and their tools, houses and where they are found ----------
const HELPERS = [['Doctor', 'डॉक्टर', 'Stethoscope', 'स्टेथोस्कोप'], ['Carpenter', 'बढ़ई', 'Saw', 'आरी'], ['Tailor', 'दर्ज़ी', 'Sewing machine', 'सिलाई मशीन'],
  ['Farmer', 'किसान', 'Plough', 'हल'], ['Barber', 'नाई', 'Razor and comb', 'उस्तरा और कंघी'], ['Firefighter', 'अग्निशमन कर्मी', 'Fire hose', 'आग बुझाने का पाइप'],
  ['Plumber', 'प्लंबर (नलसाज़)', 'Pipe wrench', 'पाइप रिंच (पाना)'], ['Mason', 'राजमिस्त्री', 'Trowel', 'करनी'], ['Potter', 'कुम्हार', 'Potter\'s wheel', 'चाक'],
  ['Painter', 'पेंटर (रंगसाज़)', 'Paint roller and brush', 'रंग का रोलर और ब्रश'], ['Electrician', 'बिजली मिस्त्री', 'Tester screwdriver', 'टेस्टर पेचकस'],
  ['Postman', 'डाकिया', 'Bag of letters', 'चिट्ठियों का थैला'], ['Teacher', 'शिक्षक', 'Chalk and blackboard', 'चॉक और श्यामपट'], ['Gardener', 'माली', 'Watering can', 'पानी देने का हज़ारा']];
// g: houses in the same group look alike, so only one of each group goes into a question.
const HOUSES = [
  ['Houseboat on a lake', 'झील पर तैरता हाउसबोट', 'Dal Lake, Kashmir', 'डल झील, कश्मीर'],
  ['Bamboo house on stilts', 'खंभों पर टिका बाँस का घर', 'Flood-prone Assam', 'बाढ़ वाला असम'],
  ['Round mud hut called bhunga', 'भुंगा नाम की गोल मिट्टी की झोंपड़ी', 'Kutch, Gujarat', 'कच्छ, गुजरात'],
  ['Mud house with thick walls and a flat roof', 'मोटी दीवारों और सपाट छत वाला मिट्टी का घर', 'Hot desert of Rajasthan', 'राजस्थान का गर्म रेगिस्तान', 'flat'],
  ['Stone house with a flat roof for drying apricots', 'खुबानी सुखाने के लिए सपाट छत वाला पत्थर का घर', 'Cold desert of Ladakh', 'लद्दाख का ठंडा रेगिस्तान', 'flat'],
  ['Wood and stone house with a steep sloping roof', 'तीखी ढलवाँ छत वाला लकड़ी-पत्थर का घर', 'Snowy hills of Himachal Pradesh', 'हिमाचल प्रदेश की बर्फ़ीली पहाड़ियाँ', 'slope'],
  ['House with a sloping roof of clay tiles', 'मिट्टी के खपरैल की ढलवाँ छत वाला घर', 'Rainy Kerala', 'भारी वर्षा वाला केरल', 'slope'],
  ['Igloo made of snow blocks', 'बर्फ़ की सिल्लियों से बना इग्लू', 'Icy Arctic lands far in the north', 'सुदूर उत्तर के बर्फ़ीले आर्कटिक प्रदेश'],
  ['Flats in tall buildings', 'ऊँची इमारतों में फ़्लैट', 'Big, crowded cities', 'भीड़ भरे बड़े शहर'],
];
const pickHouses = (r, n) => { const out = [], used = new Set(); for (const h of r.shuffle(HOUSES)) { if (h[4] && used.has(h[4])) continue; if (h[4]) used.add(h[4]); out.push(h); if (out.length === n) break; } return out; };

// ---------- Hindi: dictionary order and number names ----------
const KOSH_A = ['अनार', 'आम', 'इमली', 'ईख', 'उल्लू', 'ऊन', 'ऋषि', 'एड़ी', 'ऐनक', 'ओखली', 'औज़ार', 'कमल', 'खरगोश', 'गमला', 'घड़ी', 'चम्मच', 'छाता', 'जहाज़', 'झरना', 'टमाटर',
  'डमरू', 'ढोलक', 'तरबूज़', 'थाली', 'दवात', 'धनुष', 'नदी', 'पतंग', 'फल', 'बकरी', 'भालू', 'मछली', 'यात्री', 'रथ', 'लड्डू', 'वन', 'शेर', 'सड़क', 'हाथी'];
// Same first consonant, each with a different matra, already in barakhadi order: क का कि की कु कू कृ के कै को कौ.
const KOSH_B = [['कमल', 'काजू', 'किताब', 'कील', 'कुर्सी', 'कूलर', 'कृपा', 'केला', 'कैरम', 'कोयल', 'कौआ'],
  ['पतंग', 'पानी', 'पिता', 'पीपल', 'पुल', 'पूजा', 'पृथ्वी', 'पेड़', 'पैसा', 'पोशाक', 'पौधा'],
  ['मटर', 'माला', 'मिठाई', 'मीनार', 'मुकुट', 'मूली', 'मृग', 'मेला', 'मैदान', 'मोर', 'मौसम']];
const kramPick = (r, list, n) => r.sample(list.map((_, i) => i), n).sort((a, b) => a - b).map(i => list[i]);
const HN = ['', 'एक', 'दो', 'तीन', 'चार', 'पाँच', 'छह', 'सात', 'आठ', 'नौ', 'दस',
  'ग्यारह', 'बारह', 'तेरह', 'चौदह', 'पंद्रह', 'सोलह', 'सत्रह', 'अठारह', 'उन्नीस', 'बीस',
  'इक्कीस', 'बाईस', 'तेईस', 'चौबीस', 'पच्चीस', 'छब्बीस', 'सत्ताईस', 'अट्ठाईस', 'उनतीस', 'तीस',
  'इकतीस', 'बत्तीस', 'तैंतीस', 'चौंतीस', 'पैंतीस', 'छत्तीस', 'सैंतीस', 'अड़तीस', 'उनतालीस', 'चालीस',
  'इकतालीस', 'बयालीस', 'तैंतालीस', 'चवालीस', 'पैंतालीस', 'छियालीस', 'सैंतालीस', 'अड़तालीस', 'उनचास', 'पचास',
  'इक्यावन', 'बावन', 'तिरपन', 'चौवन', 'पचपन', 'छप्पन', 'सत्तावन', 'अट्ठावन', 'उनसठ', 'साठ',
  'इकसठ', 'बासठ', 'तिरसठ', 'चौंसठ', 'पैंसठ', 'छियासठ', 'सड़सठ', 'अड़सठ', 'उनहत्तर', 'सत्तर',
  'इकहत्तर', 'बहत्तर', 'तिहत्तर', 'चौहत्तर', 'पचहत्तर', 'छिहत्तर', 'सतहत्तर', 'अठहत्तर', 'उन्यासी', 'अस्सी',
  'इक्यासी', 'बयासी', 'तिरासी', 'चौरासी', 'पचासी', 'छियासी', 'सत्तासी', 'अट्ठासी', 'नवासी', 'नब्बे',
  'इक्यानवे', 'बानवे', 'तिरानवे', 'चौरानवे', 'पचानवे', 'छियानवे', 'सत्तानवे', 'अट्ठानवे', 'निन्यानवे', 'सौ'];
const near = n => [...new Set([n % 10 === 9 ? n + 2 : n + 1, n - 1, n + 10, n - 10, n + 1, n + 2, n - 2, n + 20])].filter(x => x >= 11 && x <= 100 && x !== n);

// ---------- English: dictionary order and end marks ----------
const ABC_SAME = [['ball', 'bed', 'bird', 'blue', 'boat', 'bus', 'bread'], ['cat', 'cherry', 'city', 'clock', 'cow', 'cup', 'crow'], ['sand', 'seed', 'ship', 'sky', 'snake', 'sock', 'sun', 'star'],
  ['mango', 'melon', 'milk', 'moon', 'mud', 'mynah'], ['pan', 'pen', 'pig', 'plate', 'pot', 'pumpkin', 'prize'], ['table', 'tent', 'tiger', 'toy', 'tree', 'tub']];
const ABC_ALL = ['apple', 'egg', 'fish', 'goat', 'hat', 'ink', 'jug', 'kite', 'lamp', 'nest', 'owl', 'queen', 'rain', 'umbrella', 'van', 'water', 'yak', 'zebra', ...ABC_SAME.flat()];
const abc = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const ENDS = [['Where do you live', '?'], ['What is your name', '?'], ['Can you help me carry this bag', '?'], ['Do you like mangoes', '?'], ['Why is the sky blue', '?'],
  ['How many pencils do you have', '?'], ['Is it raining outside', '?'], ['When does the market open', '?'], ['Who is your best friend', '?'],
  ['My sister reads a story every night', '.'], ['The cat is sleeping under the table', '.'], ['We planted a mango tree in the garden', '.'], ['Ravi has two red kites', '.'],
  ['I like to drink warm milk', '.'], ['The sun sets in the west', '.'], ['Our school bus is yellow', '.'], ['Tell me where you live', '.'], ['Please tell me your name', '.']];
const CAPS = [['My friend lives in jaipur', 'jaipur'], ['On monday we play football', 'monday'], ['Yesterday i saw a rainbow', 'i'], ['Our class monitor is zoya', 'zoya'],
  ['The river ganga is very long', 'ganga'], ['We visit grandma in june', 'june'], ['My cousin aman can swim', 'aman'], ['Dad and i went to the market', 'i'],
  ['The school is closed on sunday', 'sunday'], ['We went to kolkata by train', 'kolkata'], ['Her birthday is in march', 'march'], ['My uncle lives in patna', 'patna']];

export const SKILLS_NEW = [
  // ---------------- Social Science ----------------
  F('t.family', 4, L('Family and relations', 'परिवार और रिश्ते'), [], L('Father\'s side: Dada, Dadi, Chacha, Bua. Mother\'s side: Nana, Nani, Mama, Mausi.', 'पिता की ओर: दादा, दादी, चाचा, बुआ। माँ की ओर: नाना, नानी, मामा, मौसी।'), ROWS['t.family']),
  S('t.match_helpers', 4, L('Match: helpers and their tools', 'मिलान: सहायक और उनके औज़ार'), [], L('Think of what each helper does all day, then find the tool for that job.', 'सोचो कि हर सहायक दिन भर क्या करता है, फिर उस काम का औज़ार खोजो।'),
    (r, easy) => keyed(matchQ(r, L('Match each helper with the tool they use.', 'हर सहायक को उसके औज़ार से मिलाओ।'), r.sample(HELPERS, easy ? 3 : 4).map(([a, b, c, d]) => [L(a, b), L(c, d)]),
      L('Every helper uses special tools for their work.', 'हर सहायक अपने काम के लिए ख़ास औज़ार इस्तेमाल करता है।')), r.int(1, 99999)), { size: HELPERS.length }),
  F('t.maps', 4, L('Maps, directions and our country', 'मानचित्र, दिशाएँ और हमारा देश'), [], L('North is at the top of a map. Face the rising sun: east in front, west behind, north on the left.', 'मानचित्र में उत्तर ऊपर होता है। उगते सूर्य की ओर मुँह करो: सामने पूर्व, पीछे पश्चिम, बाएँ उत्तर।'), ROWS['t.maps']),
  S('t.match_houses', 4, L('Match: houses and where they are found', 'मिलान: घर और वे कहाँ मिलते हैं'), [], L('Houses suit the weather: stilts for floods, sloping roofs for rain and snow, thick walls for heat.', 'घर मौसम के अनुसार बनते हैं: बाढ़ के लिए खंभे, वर्षा-बर्फ़ के लिए ढलवाँ छत, गर्मी के लिए मोटी दीवारें।'),
    (r, easy) => keyed(matchQ(r, L('Match each house with the place where it is found.', 'हर घर को उस जगह से मिलाओ जहाँ वह मिलता है।'), pickHouses(r, easy ? 3 : 4).map(([a, b, c, d]) => [L(a, b), L(c, d)]),
      L('People build houses from local materials to suit the weather.', 'लोग मौसम के अनुसार स्थानीय सामग्री से घर बनाते हैं।')), r.int(1, 99999)), { size: HOUSES.length }),
  F('t.water', 4, L('Water: sources and saving it', 'पानी: स्रोत और बचत'), [], L('Rain fills rivers, ponds and wells. Save water: close taps, use a bucket, reuse water for plants.', 'वर्षा नदियों, तालाबों और कुओं को भरती है। पानी बचाओ: नल बंद करो, बाल्टी लो, पौधों में दोबारा उपयोग करो।'), ROWS['t.water']),
  F('t.transport', 4, L('Transport and communication', 'परिवहन और संचार'), [], L('Transport carries people and goods; communication carries messages and news.', 'परिवहन लोगों और सामान को ले जाता है; संचार संदेश और समाचार पहुँचाता है।'), ROWS['t.transport']),
  F('t.road_safety', 4, L('Traffic rules and road safety', 'यातायात के नियम और सड़क सुरक्षा'), [], L('Red stop, yellow get ready, green go. Use the footpath and the zebra crossing.', 'लाल रुको, पीली तैयार रहो, हरी चलो। फुटपाथ और ज़ेबरा क्रॉसिंग का उपयोग करो।'), ROWS['t.road_safety']),
  F('t.food_india', 4, L('Food across India', 'भारत के विविध भोजन'), [], L('Each region cooks what grows there: rice in wet lands, wheat and millets in drier lands, fish near the sea.', 'हर क्षेत्र वही पकाता है जो वहाँ उगता है: नम भूमि में चावल, सूखी भूमि में गेहूँ-बाजरा, समुद्र के पास मछली।'), ROWS['t.food_india']),
  // ---------------- Science ----------------
  F('s.teeth', 4, L('Teeth and digestion', 'दाँत और पाचन'), ['s.body'], L('Incisors cut, canines tear, molars grind. Saliva softens food and starts digestion.', 'कृंतक काटते हैं, रदनक फाड़ते हैं, चर्वणक पीसते हैं। लार भोजन को नरम कर पाचन शुरू करती है।'), ROWS['s.teeth']),
  F('s.birds', 4, L('Birds: beaks, claws, nests and feathers', 'पक्षी: चोंच, पंजे, घोंसले और पंख'), ['s.animals'], L('A bird\'s beak and feet tell you what it eats and where it lives.', 'पक्षी की चोंच और पैर बताते हैं कि वह क्या खाता है और कहाँ रहता है।'), ROWS['s.birds']),
  F('s.materials', 4, L('Materials around us', 'हमारे आस-पास के पदार्थ'), [], L('Ask two things about a material: where does it come from, and what can it do (see-through, waterproof, strong)?', 'हर पदार्थ के बारे में दो बातें पूछो: यह कहाँ से आता है, और इसका गुण क्या है (पारदर्शी, जलरोधी, मज़बूत)?'), ROWS['s.materials']),
  // ---------------- Hindi ----------------
  S('h.shabd_kram', 4, L('Dictionary order (शब्दकोश क्रम)', 'शब्दकोश क्रम (वर्णमाला क्रम)'), ['h.varnamala'], L('Compare the first letters in varnamala order: vowels अ to औ first, then क to ह. If the first letter is the same, compare the matras: क, का, कि, की, कु, कू, कृ, के, कै, को, कौ.', 'पहले अक्षर को वर्णमाला के क्रम से मिलाओ: पहले स्वर अ से औ, फिर क से ह। पहला अक्षर एक जैसा हो तो मात्रा देखो: क, का, कि, की, कु, कू, कृ, के, कै, को, कौ।'),
    (r, easy) => {
      const same = !easy && r.bool(0.4), words = same ? kramPick(r, r.pick(KOSH_B), 4) : kramPick(r, KOSH_A, easy ? 3 : 4);
      const how = same ? L('The first letter is the same, so the matra decides: क, का, कि, की, कु, कू, कृ, के, कै, को, कौ.', 'पहला अक्षर एक जैसा है, इसलिए मात्रा से क्रम तय होगा: क, का, कि, की, कु, कू, कृ, के, कै, को, कौ।')
        : L('Look at the first letter of each word in varnamala order.', 'हर शब्द का पहला अक्षर वर्णमाला के क्रम से देखो।');
      const x = L(`Order: ${words.join(', ')}. ${how.en}`, `क्रम: ${words.join(', ')}। ${how.hi}`), mode = r.int(0, 2), id = words.join('|');
      if (mode === 2) return keyed(orderQ(r, L('Put the words in dictionary (varnamala) order.', 'शब्दों को शब्दकोश (वर्णमाला) के क्रम में लगाओ।'), words.map(hi), x), 'o' + id);
      const ans = mode === 0 ? words[0] : words.at(-1);
      return keyed(mcq(r, mode === 0 ? L('Which word comes FIRST in dictionary (varnamala) order?', 'शब्दकोश (वर्णमाला) के क्रम में सबसे पहले कौन-सा शब्द आएगा?') : L('Which word comes LAST in dictionary (varnamala) order?', 'शब्दकोश (वर्णमाला) के क्रम में सबसे बाद में कौन-सा शब्द आएगा?'),
        hi(ans), words.filter(w => w !== ans).map(hi), x), mode + id);
    }, { size: 120 }),
  S('h.ginti', 4, L('Number names in Hindi (1 to 100)', 'हिंदी में गिनती (1 से 100)'), [], L('Learn the tens first: दस, बीस, तीस, चालीस, पचास, साठ, सत्तर, अस्सी, नब्बे, सौ. Names starting with उन mean "one less": उनचास = 49.', 'पहले दहाइयाँ याद करो: दस, बीस, तीस, चालीस, पचास, साठ, सत्तर, अस्सी, नब्बे, सौ। "उन" से शुरू होने वाले नाम एक कम बताते हैं: उनचास = 49।'),
    (r, easy) => {
      const n = easy ? r.int(11, 50) : r.bool(0.6) ? r.int(51, 99) : r.int(11, 50), wr = r.shuffle(near(n)).slice(0, 3);
      const un = HN[n].startsWith('उन') ? L(` "un" means one less: ${n} = ${n + 1} − 1.`, ` "उन" यानी एक कम: ${n} = ${n + 1} − 1।`) : L('', '');
      const x = L(`${n} = ${HN[n]}.${un.en}`, `${n} = ${HN[n]}।${un.hi}`);
      if (r.bool()) return keyed(mcq(r, L(`How do we write ${n} in Hindi words?`, `${n} को हिंदी में शब्दों में कैसे लिखते हैं?`), hi(HN[n]), wr.map(w => hi(HN[w])), x), 'w' + n);
      return keyed(mcq(r, L(`Which number is "${HN[n]}"?`, `"${HN[n]}" कौन-सी संख्या है?`), String(n), wr.map(String), x), 'n' + n);
    }, { size: 180 }),
  // ---------------- English ----------------
  S('e.abc_order', 4, L('Dictionary (alphabetical) order', 'शब्दकोश (वर्णमाला) क्रम'), [], L('Compare the first letters a to z. If the first letters are the same, compare the second letters.', 'पहले अक्षर a से z के क्रम में मिलाओ। पहले अक्षर एक जैसे हों तो दूसरे अक्षर मिलाओ।'),
    (r, easy) => {
      const same = !easy && r.bool(0.4);
      let words;
      if (same) words = r.sample(r.pick(ABC_SAME), 4);
      else { const firsts = new Set(); words = []; for (const w of r.shuffle(ABC_ALL)) { if (firsts.has(w[0])) continue; firsts.add(w[0]); words.push(w); if (words.length === (easy ? 3 : 4)) break; } }
      words = words.slice().sort(abc);
      const how = same ? L(`They all start with "${words[0][0]}", so look at the second letter.`, `सब "${words[0][0]}" से शुरू होते हैं, इसलिए दूसरा अक्षर देखो।`) : L('Look at the first letter of each word.', 'हर शब्द का पहला अक्षर देखो।');
      const x = L(`Order: ${words.join(', ')}. ${how.en}`, `क्रम: ${words.join(', ')}। ${how.hi}`), mode = r.int(0, 2), id = words.join('|');
      if (mode === 2) return keyed(orderQ(r, L('Put the words in dictionary (alphabetical) order.', 'शब्दों को शब्दकोश (वर्णमाला) के क्रम में लगाओ।'), words, x), 'o' + id);
      const ans = mode === 0 ? words[0] : words.at(-1);
      return keyed(mcq(r, mode === 0 ? L('Which word comes FIRST in a dictionary?', 'शब्दकोश में सबसे पहले कौन-सा शब्द आएगा?') : L('Which word comes LAST in a dictionary?', 'शब्दकोश में सबसे बाद में कौन-सा शब्द आएगा?'), ans, words.filter(w => w !== ans), x), mode + id);
    }, { size: 120 }),
  S('e.punct4', 4, L('Full stop, question mark and capital letters', 'पूर्ण विराम, प्रश्नवाचक चिह्न और बड़े अक्षर'), [], L('A telling sentence ends with a full stop (.). An asking sentence ends with a question mark (?). Names, days, months and "I" take a capital letter.', 'बताने वाला वाक्य पूर्ण विराम (.) से और पूछने वाला वाक्य प्रश्नवाचक चिह्न (?) से ख़त्म होता है। नाम, दिन, महीने और "I" बड़े अक्षर से लिखते हैं।'),
    (r, easy) => {
      if (easy || r.bool(0.55)) {
        const [s, m] = r.pick(ENDS), ask = m === '?';
        return keyed(mcq(r, L(`Which mark should end this sentence?\n"${s} ___"`, `इस वाक्य के अंत में कौन-सा चिह्न लगेगा?\n"${s} ___"`), m, [ask ? '.' : '?', ','],
          ask ? L('It asks something, so it ends with a question mark (?).', 'यह कुछ पूछता है, इसलिए अंत में प्रश्नवाचक चिह्न (?) लगेगा।') : L('It is not a question, so it ends with a full stop (.).', 'यह प्रश्न नहीं है, इसलिए अंत में पूर्ण विराम (.) लगेगा।'), { fixed: ['.', '?', ','] }), 'e' + s);
      }
      const [s, w] = r.pick(CAPS), rest = s.split(' ').slice(1).filter(x => x !== w);
      const why = w === 'i' ? L('"I" is always a capital letter.', '"I" हमेशा बड़े अक्षर में लिखा जाता है।') : L(`"${w}" is a name (of a person, place, day or month), so write it as "${w[0].toUpperCase() + w.slice(1)}".`, `"${w}" एक नाम (व्यक्ति, स्थान, दिन या महीने का) है, इसलिए इसे "${w[0].toUpperCase() + w.slice(1)}" लिखेंगे।`);
      return keyed(mcq(r, L(`Which word should start with a capital letter?\n"${s}."`, `किस शब्द को बड़े अक्षर (capital letter) से लिखना चाहिए?\n"${s}."`), w, r.sample(rest, 3), why), 'c' + s);
    }, { size: ENDS.length + CAPS.length }),
];

export const LESSONS_NEW = {
  't.family': LS('Father\'s side: Dada, Chacha, Bua. Mother\'s side: Nana, Mama, Mausi.', 'पिता की ओर: दादा, चाचा, बुआ। माँ की ओर: नाना, मामा, मौसी।', 'Mama is mother\'s brother, not father\'s brother.', 'मामा माँ के भाई हैं, पिता के भाई नहीं।'),
  't.match_helpers': LS('Match the tool to the job the helper does.', 'औज़ार को सहायक के काम से मिलाओ।', 'The potter uses a wheel (chaak), not a saw.', 'कुम्हार चाक चलाता है, आरी नहीं।'),
  't.maps': LS('North is up on a map; the legend explains the symbols.', 'मानचित्र में उत्तर ऊपर; संकेत-सूची चिह्न समझाती है।', 'Facing north, east is on the right, not the left.', 'उत्तर की ओर मुँह हो तो पूर्व दाएँ है, बाएँ नहीं।'),
  't.match_houses': LS('Houses suit the weather and local materials.', 'घर मौसम और स्थानीय सामग्री के अनुसार बनते हैं।', 'Stilt houses are for floods, not for deserts.', 'खंभों वाले घर बाढ़ के लिए हैं, रेगिस्तान के लिए नहीं।'),
  't.water': LS('Rain is the source; save every drop.', 'वर्षा मूल स्रोत है; हर बूँद बचाओ।', 'Clear-looking pond water can still have germs.', 'साफ़ दिखने वाले तालाब के पानी में भी कीटाणु हो सकते हैं।'),
  't.transport': LS('Transport moves people and goods; communication moves messages.', 'परिवहन लोग और सामान ले जाता है; संचार संदेश।', 'A phone is communication, not transport.', 'फ़ोन संचार का साधन है, परिवहन का नहीं।'),
  't.road_safety': LS('Red stop, yellow get ready, green go.', 'लाल रुको, पीली तैयार रहो, हरी चलो।', 'Yellow does not mean go faster.', 'पीली बत्ती का अर्थ तेज़ चलना नहीं है।'),
  't.food_india': LS('Each region eats what grows there.', 'हर क्षेत्र वही खाता है जो वहाँ उगता है।', 'Dhokla is from Gujarat, not Punjab.', 'ढोकला गुजरात का है, पंजाब का नहीं।'),
  's.teeth': LS('Incisors cut, canines tear, molars grind.', 'कृंतक काटते, रदनक फाड़ते, चर्वणक पीसते हैं।', 'Children have 20 milk teeth, not 32.', 'बच्चों के 20 दूध के दाँत होते हैं, 32 नहीं।'),
  's.birds': LS('Beak and feet show how a bird lives.', 'चोंच और पैर पक्षी का जीवन बताते हैं।', 'The tailorbird stitches leaves; the baya weaves grass.', 'दर्ज़िन चिड़िया पत्ते सिलती है; बया घास बुनती है।'),
  's.materials': LS('Transparent, translucent, opaque: all, some, no light.', 'पारदर्शी, पारभासी, अपारदर्शी: पूरा, थोड़ा, कोई प्रकाश नहीं।', 'Wool comes from sheep; silk comes from silkworms.', 'ऊन भेड़ से, रेशम रेशम के कीड़े से मिलता है।'),
  'h.shabd_kram': LS('Vowels first, then क to ह; same letter, then matra order.', 'पहले स्वर, फिर क से ह; अक्षर एक हो तो मात्रा का क्रम।', 'कमल comes before काजू: no matra comes before ा.', 'कमल काजू से पहले आता है: बिना मात्रा वाला ा से पहले।'),
  'h.ginti': LS('Learn the tens, then the names in between.', 'पहले दहाइयाँ, फिर बीच की संख्याओं के नाम।', 'उनतीस is 29, not 31; इकतीस is 31.', 'उनतीस 29 है, 31 नहीं; इकतीस 31 है।'),
  'e.abc_order': LS('First letters a to z; if same, the second letter.', 'पहले अक्षर a से z; एक जैसे हों तो दूसरा अक्षर।', 'bird comes before boat: i comes before o.', 'bird, boat से पहले: i, o से पहले आता है।'),
  'e.punct4': LS('Telling: full stop. Asking: question mark.', 'बताना: पूर्ण विराम। पूछना: प्रश्नवाचक चिह्न।', '"Tell me where you live." is telling, so it ends with a full stop.', '"Tell me where you live." बताने वाला वाक्य है, अंत में पूर्ण विराम।'),
};
