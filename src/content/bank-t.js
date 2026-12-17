// Phase 3 content: Social Science (t.*, CBSE-style, Indian context) and interactive
// ordering / matching skills for English (e.*) and Hindi (h.*).
// Fact rows: [question en, question hi, [answer en, hi], [[wrong en, hi] x3], [explanation en, hi]].
// Interactive generators take (r, easy): easy=1 is the smaller "scaffold" version used by the guidance loop.
import { S, L, keyed, orderQ, matchQ } from './kit.js';
import { F } from './bank-sci.js';

const hi = s => L(s, s);

// ---------- Social Science: facts ----------
export const SST = [
  F('t.capitals', 4, L('States and their capitals', 'राज्य और उनकी राजधानियाँ'), [], L('Every state has one capital city where its government sits. Learn them in pairs: state, then capital.', 'हर राज्य की एक राजधानी होती है जहाँ उसकी सरकार बैठती है। जोड़ी में याद करो: राज्य, फिर राजधानी।'), null),
  F('t.monuments', 4, L('Famous monuments of India', 'भारत के प्रसिद्ध स्मारक'), [], L('Link each monument to its city and to the ruler or builder who made it.', 'हर स्मारक को उसके शहर और बनवाने वाले से जोड़ो।'), null),
  F('t.rivers', 5, L('Rivers of India', 'भारत की नदियाँ'), ['t.capitals'], L('Rivers start in mountains or plateaus and flow to a sea. Learn where each one starts and which state or city it waters.', 'नदियाँ पहाड़ों या पठारों से निकलकर समुद्र में मिलती हैं। याद करो कि कौन कहाँ से निकलती है और किस राज्य या शहर से गुज़रती है।'), null),
  F('t.landforms', 5, L('Mountains, plains, deserts and islands', 'पर्वत, मैदान, मरुस्थल और द्वीप'), ['t.capitals'], L('India has mountains in the north, plains in the middle, a plateau in the south, a desert in the west and islands in the seas.', 'भारत में उत्तर में पर्वत, बीच में मैदान, दक्षिण में पठार, पश्चिम में मरुस्थल और समुद्रों में द्वीप हैं।'), null),
  F('t.climate', 6, L('Monsoon, seasons and crops', 'मानसून, ऋतुएँ और फ़सलें'), ['t.landforms'], L('Rain from the monsoon decides what farmers grow: kharif crops in the rains, rabi crops in winter.', 'मानसून की वर्षा तय करती है कि किसान क्या उगाएँ: वर्षा में खरीफ़, सर्दी में रबी।'), null),
  F('t.history1', 6, L('Early India: Indus Valley to the Mughals', 'प्राचीन भारत: सिंधु घाटी से मुग़लों तक'), ['t.monuments'], L('Link each person or place to the age it belongs to: Indus, Maurya, Gupta, then the Mughals.', 'हर व्यक्ति या स्थान को उसके काल से जोड़ो: सिंधु, मौर्य, गुप्त, फिर मुग़ल।'), null),
  F('t.civics', 6, L('Our Constitution and government', 'हमारा संविधान और सरकार'), [], L('India is a democracy: people vote, Parliament makes laws, the President is the head of state and the Prime Minister leads the government.', 'भारत लोकतंत्र है: लोग मतदान करते हैं, संसद क़ानून बनाती है, राष्ट्रपति राज्य के प्रमुख हैं और प्रधानमंत्री सरकार का नेतृत्व करते हैं।'), null),
  F('t.freedom', 7, L('The freedom struggle', 'स्वतंत्रता संग्राम'), ['t.history1', 't.civics'], L('Remember each event with its year and the leader who made it famous.', 'हर घटना को उसके वर्ष और उसे प्रसिद्ध बनाने वाले नेता के साथ याद करो।'), null),
  F('t.rights', 7, L('Rights and duties of citizens', 'नागरिकों के अधिकार और कर्तव्य'), ['t.civics'], L('The Constitution gives every citizen six Fundamental Rights, and asks every citizen to follow Fundamental Duties.', 'संविधान हर नागरिक को छह मौलिक अधिकार देता है और मौलिक कर्तव्यों के पालन की अपेक्षा करता है।'), null),
  F('t.money', 7, L('Money, banks and the economy', 'धन, बैंक और अर्थव्यवस्था'), [], L('Money lets us trade easily. Banks keep savings safe and pay interest. A country\'s economy is how it earns, spends and shares money.', 'धन से लेन-देन आसान होता है। बैंक बचत सुरक्षित रखते हैं और ब्याज देते हैं। अर्थव्यवस्था यह है कि देश कैसे कमाता, खर्च करता और बाँटता है।'), null),
];

// ---------- interactive: ordering and matching ----------
const STATE_CAP = [['Rajasthan', 'राजस्थान', 'Jaipur', 'जयपुर'], ['Tamil Nadu', 'तमिलनाडु', 'Chennai', 'चेन्नई'], ['Kerala', 'केरल', 'Thiruvananthapuram', 'तिरुवनंतपुरम'],
  ['West Bengal', 'पश्चिम बंगाल', 'Kolkata', 'कोलकाता'], ['Karnataka', 'कर्नाटक', 'Bengaluru', 'बेंगलुरु'], ['Gujarat', 'गुजरात', 'Gandhinagar', 'गांधीनगर'],
  ['Maharashtra', 'महाराष्ट्र', 'Mumbai', 'मुंबई'], ['Uttar Pradesh', 'उत्तर प्रदेश', 'Lucknow', 'लखनऊ'], ['Bihar', 'बिहार', 'Patna', 'पटना'],
  ['Madhya Pradesh', 'मध्य प्रदेश', 'Bhopal', 'भोपाल'], ['Odisha', 'ओडिशा', 'Bhubaneswar', 'भुवनेश्वर'], ['Assam', 'असम', 'Dispur', 'दिसपुर']];
const TIMELINE = [['Indus Valley cities (about 2500 BCE)', 'सिंधु घाटी के नगर (लगभग 2500 ई.पू.)'], ['Ashoka\'s reign (about 260 BCE)', 'अशोक का शासन (लगभग 260 ई.पू.)'],
  ['Gupta age (about 400 CE)', 'गुप्त काल (लगभग 400 ई.)'], ['First Battle of Panipat (1526)', 'पानीपत की पहली लड़ाई (1526)'], ['Revolt of 1857', '1857 का विद्रोह'],
  ['Dandi March (1930)', 'दांडी यात्रा (1930)'], ['Independence (1947)', 'स्वतंत्रता (1947)'], ['Constitution comes into force (1950)', 'संविधान लागू (1950)']];
const LAW = [['A Bill is introduced in Parliament', 'संसद में विधेयक प्रस्तुत किया जाता है'], ['Lok Sabha discusses and passes the Bill', 'लोकसभा विधेयक पर चर्चा कर उसे पारित करती है'],
  ['Rajya Sabha discusses and passes the Bill', 'राज्यसभा विधेयक पर चर्चा कर उसे पारित करती है'], ['The President gives assent', 'राष्ट्रपति अपनी स्वीकृति देते हैं'], ['The Bill becomes an Act (law)', 'विधेयक अधिनियम (क़ानून) बन जाता है']];

const pickOrdered = (r, list, n) => r.sample(list.map((_, i) => i), n).sort((a, b) => a - b).map(i => list[i]);

// English sentences: every word must be unique in its sentence, so only one order is correct.
const SENT_EN = ['Riya buys fresh mangoes from the market', 'My father drives to Delhi every Monday', 'The train to Mumbai leaves at six', 'We light diyas and share sweets on Diwali',
  'Rahul plays cricket with his friends in the park', 'Mother cooks hot dal and rice for lunch', 'The peacock is our national bird', 'Priya paints a rangoli at the door',
  'Asha reads a story book', 'The cow eats green grass', 'Dadi tells us bedtime stories', 'Sita waters the tulsi plant', 'Papa buys ripe bananas today'];
const SENT_HI = ['राम बाज़ार से मीठे आम लाया', 'माँ रसोई में गरम खाना बनाती हैं', 'हम दीवाली पर दीये जलाते हैं', 'मोर हमारा राष्ट्रीय पक्षी है', 'बच्चे मैदान में क्रिकेट खेलते हैं',
  'गंगा भारत की पवित्र नदी है', 'सीमा रोज़ सुबह स्कूल जाती है', 'किसान खेत में गेहूँ बोता है',
  'दादी कहानी सुनाती हैं', 'गाय हरी घास खाती है', 'पापा आज फल लाए', 'सीता तुलसी को पानी देती है'];
for (const s of SENT_EN) if (new Set(s.toLowerCase().split(' ')).size !== s.split(' ').length) throw new Error('duplicate word in sentence: ' + s);
for (const s of SENT_HI) if (new Set(s.split(' ')).size !== s.split(' ').length) throw new Error('duplicate word in sentence: ' + s);

const ANT = [['hot', 'cold'], ['early', 'late'], ['strong', 'weak'], ['rich', 'poor'], ['empty', 'full'], ['brave', 'cowardly'], ['ancient', 'modern'], ['honest', 'dishonest']];
const VILOM = [['दिन', 'रात'], ['सच', 'झूठ'], ['अमीर', 'ग़रीब'], ['सुख', 'दुःख'], ['ऊपर', 'नीचे'], ['मित्र', 'शत्रु'], ['प्रकाश', 'अंधकार'], ['जीत', 'हार']];
const LING = [['लड़का', 'लड़की'], ['राजा', 'रानी'], ['शेर', 'शेरनी'], ['माली', 'मालिन'], ['अध्यापक', 'अध्यापिका'], ['धोबी', 'धोबिन'], ['नर', 'नारी'], ['बेटा', 'बेटी']];
const T = s => L(s, s);

export const INTERACTIVE = [
  S('t.match_capitals', 4, L('Match: state and capital', 'मिलान: राज्य और राजधानी'), ['t.capitals'], L('Tap a state, then tap its capital. Tap a pair again to undo it.', 'पहले राज्य छुओ, फिर उसकी राजधानी। जोड़ी हटाने के लिए उसे फिर छुओ।'),
    (r, easy) => keyed(matchQ(r, L('Match each state with its capital.', 'हर राज्य को उसकी राजधानी से मिलाओ।'), r.sample(STATE_CAP, easy ? 3 : 5).map(([se, sh, ce, ch]) => [L(se, sh), L(ce, ch)]),
      L('Each state has one capital city where its government sits.', 'हर राज्य की एक राजधानी होती है जहाँ उसकी सरकार बैठती है।')), r.int(1, 99999)), { size: 12 }),
  S('t.timeline', 6, L('Put events in time order', 'घटनाओं को समय के क्रम में रखो'), ['t.history1'], L('Tap the events from the oldest to the newest. Tap an event in your list to take it back.', 'घटनाओं को सबसे पुरानी से सबसे नई के क्रम में छुओ। हटाने के लिए सूची की घटना को छुओ।'),
    (r, easy) => keyed(orderQ(r, L('Arrange these events from the oldest to the newest.', 'इन घटनाओं को सबसे पुरानी से सबसे नई के क्रम में लगाओ।'), pickOrdered(r, TIMELINE, easy ? 3 : 4).map(([e, h]) => L(e, h)),
      L('Indus cities came first, then Ashoka, the Guptas, the Mughals, the 1857 revolt, the freedom movement, and then independence and the Constitution.', 'पहले सिंधु नगर, फिर अशोक, गुप्त, मुग़ल, 1857 का विद्रोह, स्वतंत्रता आंदोलन, और फिर स्वतंत्रता व संविधान।')), r.int(1, 99999)), { size: 20 }),
  S('t.law_order', 8, L('How a Bill becomes a law', 'विधेयक कैसे क़ानून बनता है'), ['t.civics'], L('A Bill is introduced, passed by both Houses, then the President signs it.', 'विधेयक प्रस्तुत होता है, दोनों सदनों में पारित होता है, फिर राष्ट्रपति हस्ताक्षर करते हैं।'),
    (r, easy) => keyed(orderQ(r, L('Put the steps of making a law in the right order (for a Bill that starts in the Lok Sabha).', 'क़ानून बनने के चरणों को सही क्रम में रखो (लोकसभा से शुरू होने वाले विधेयक के लिए)।'), (easy ? LAW.slice(0, 3) : LAW).map(([e, h]) => L(e, h)),
      L('A Bill goes through both Houses and then needs the President\'s assent.', 'विधेयक दोनों सदनों से गुज़रता है और फिर उसे राष्ट्रपति की स्वीकृति चाहिए।')), 'law' + (easy ? 'e' : 'f')), { size: 2 }),
  S('e.order_sent', 4, L('Build the sentence', 'वाक्य बनाओ'), [], L('Tap the words in the right order. A sentence starts with a capital letter and tells one complete idea.', 'शब्दों को सही क्रम में छुओ। वाक्य कैपिटल अक्षर से शुरू होता है और एक पूरा विचार बताता है।'),
    (r, easy) => { const s = r.pick(easy ? SENT_EN.filter(x => x.split(' ').length <= 6) : SENT_EN); const w = s.split(' ');
      return keyed(orderQ(r, L('Arrange the words to make a correct sentence.', 'शब्दों को सही क्रम में लगाकर शुद्ध वाक्य बनाओ।'), w.map(T), L(`Correct sentence: ${s}.`, `सही वाक्य: ${s}.`)), s); }, { size: SENT_EN.length }),
  S('e.match_ant', 5, L('Match: opposites', 'मिलान: विपरीत शब्द'), ['e.ant'], L('An antonym means the opposite. Pair each word with its opposite.', 'विलोम शब्द का अर्थ उलटा होता है। हर शब्द को उसके उलटे से जोड़ो।'),
    (r, easy) => keyed(matchQ(r, L('Match each word with its opposite.', 'हर शब्द को उसके विलोम से मिलाओ।'), r.sample(ANT, easy ? 3 : 4).map(([a, b]) => [T(a), T(b)]),
      L('Antonyms are words with opposite meanings.', 'विलोम शब्द विपरीत अर्थ वाले शब्द होते हैं।')), r.int(1, 99999)), { size: ANT.length }),
  S('h.vakya_order', 4, hi('वाक्य बनाओ'), [], L('Tap the words in the right order. In Hindi the verb (क्रिया) usually comes at the end of the sentence.', 'शब्दों को सही क्रम में छुओ। हिंदी में क्रिया प्रायः वाक्य के अंत में आती है।'),
    (r, easy) => { const s = r.pick(easy ? SENT_HI.filter(x => x.split(' ').length <= 5) : SENT_HI); const w = s.split(' ');
      return keyed(orderQ(r, L('Arrange the words to make a correct sentence.', 'शब्दों को सही क्रम में लगाकर शुद्ध वाक्य बनाओ।'), w.map(T), L(`Correct sentence: ${s}`, `सही वाक्य: ${s}`)), s); }, { size: SENT_HI.length }),
  S('h.match_vilom', 5, hi('विलोम शब्द मिलाओ'), ['h.vilom'], L('A विलोम word means the opposite. Pair each word with its opposite.', 'विलोम शब्द का अर्थ उलटा होता है। हर शब्द को उसके उलटे से जोड़ो।'),
    (r, easy) => keyed(matchQ(r, L('Match each word with its विलोम (opposite).', 'हर शब्द को उसके विलोम से मिलाओ।'), r.sample(VILOM, easy ? 3 : 4).map(([a, b]) => [T(a), T(b)]),
      L('Vilom words have opposite meanings.', 'विलोम शब्दों के अर्थ एक-दूसरे के उलटे होते हैं।')), r.int(1, 99999)), { size: VILOM.length }),
  S('h.match_ling', 5, hi('पुल्लिंग से स्त्रीलिंग'), ['h.ling'], L('Many Hindi words change their ending to become feminine: लड़का → लड़की, शेर → शेरनी, माली → मालिन.', 'कई हिंदी शब्द अंत बदलकर स्त्रीलिंग बनते हैं: लड़का → लड़की, शेर → शेरनी, माली → मालिन।'),
    (r, easy) => keyed(matchQ(r, L('Match each पुल्लिंग (masculine) word with its स्त्रीलिंग (feminine) word.', 'हर पुल्लिंग शब्द को उसके स्त्रीलिंग रूप से मिलाओ।'), r.sample(LING, easy ? 3 : 4).map(([a, b]) => [T(a), T(b)]),
      L('Feminine forms usually end in ई, इन, नी or इका.', 'स्त्रीलिंग रूप प्रायः ई, इन, नी या इका पर समाप्त होते हैं।')), r.int(1, 99999)), { size: LING.length }),
  F('h.sandhi', 7, hi('संधि'), ['h.bhed'], L('Sandhi joins two words: विद्या + आलय = विद्यालय. Find the two words hidden inside the joined word.', 'संधि में दो शब्द मिलते हैं: विद्या + आलय = विद्यालय। जुड़े शब्द के भीतर छिपे दो शब्द खोजो।'), null),
];
