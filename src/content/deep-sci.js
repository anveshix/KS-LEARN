// Deeper science (s.*), general knowledge (g.*) and social studies (t.*) for classes 4-6.
// Extra rows for existing fact banks live in deep-rows-data.js (old row keys unchanged).
// SKILLS_NEW: new fact skills and a few ordering / matching skills. LESSONS_NEW: one rule and one trap per new skill.
// Fact rows: [question en, question hi, [answer en, hi], [[wrong en, hi] x3], [explanation en, hi]].
import { S, L, keyed, orderQ, matchQ } from './kit.js';
import { FD } from './deep-store.js';


export const SKILLS_NEW = [
  FD('s.seeds', 4, L('Seeds and how they travel', 'बीज और उनका फैलाव'), ['s.plants'], L('Seeds travel by wind, water, animals and bursting pods, so new plants grow in new places.', 'बीज हवा, पानी, जानवरों और फटती फलियों से फैलते हैं, ताकि नई जगहों पर नए पौधे उगें।')),
  FD('s.forest', 5, L('Forests and wildlife of India', 'भारत के वन और वन्यजीव'), ['s.animals', 's.plants'], L('Forests give us air, rain, food and medicine; national parks and sanctuaries keep wild animals safe.', 'वन हमें हवा, वर्षा, भोजन और औषधि देते हैं; राष्ट्रीय उद्यान और अभयारण्य वन्य जीवों को सुरक्षित रखते हैं।')),
  FD('s.safety', 4, L('Safety and first aid', 'सुरक्षा और प्राथमिक उपचार'), [], L('Stay calm, move away from danger, tell an adult and call for help.', 'शांत रहो, ख़तरे से दूर हटो, किसी बड़े को बताओ और मदद बुलाओ।')),
];

// ---------- interactive: ordering and matching ----------
const pickOrdered = (r, list, n) => r.sample(list.map((_, i) => i), n).sort((a, b) => a - b).map(i => list[i]);
const CYCLES = [
  { id: 'frog', p: L('Put the stages of a frog\'s life in order.', 'मेंढक के जीवन की अवस्थाओं को क्रम में लगाओ।'), s: [['Egg', 'अंडा'], ['Tadpole', 'टैडपोल (बेंगची)'], ['Tadpole with legs', 'पैरों वाला टैडपोल'], ['Young frog with a tail', 'पूँछ वाला नन्हा मेंढक'], ['Adult frog', 'वयस्क मेंढक']], x: L('A tadpole lives in water and breathes with gills; it grows legs, loses its tail and becomes a frog.', 'टैडपोल पानी में रहकर गलफड़ों से साँस लेता है; उसके पैर निकलते हैं, पूँछ घट जाती है और वह मेंढक बन जाता है।') },
  { id: 'butterfly', p: L('Put the stages of a butterfly\'s life in order.', 'तितली के जीवन की अवस्थाओं को क्रम में लगाओ।'), s: [['Egg', 'अंडा'], ['Caterpillar (larva)', 'इल्ली (लार्वा)'], ['Pupa', 'प्यूपा'], ['Butterfly', 'तितली']], x: L('The caterpillar eats and grows, rests as a pupa, and comes out as a butterfly.', 'इल्ली खाकर बढ़ती है, प्यूपा बनकर आराम करती है और फिर तितली बनकर निकलती है।') },
  { id: 'mosquito', p: L('Put the stages of a mosquito\'s life in order.', 'मच्छर के जीवन की अवस्थाओं को क्रम में लगाओ।'), s: [['Egg on still water', 'ठहरे पानी पर अंडा'], ['Larva (wriggler)', 'लार्वा'], ['Pupa', 'प्यूपा'], ['Adult mosquito', 'वयस्क मच्छर']], x: L('The first three stages live in still water, so emptying stored water stops mosquitoes.', 'पहली तीन अवस्थाएँ ठहरे पानी में रहती हैं, इसलिए जमा पानी ख़ाली करने से मच्छर रुकते हैं।') },
  { id: 'plant', p: L('Put the stages of a plant\'s life in order.', 'पौधे के जीवन की अवस्थाओं को क्रम में लगाओ।'), s: [['Seed', 'बीज'], ['The seed sprouts', 'बीज अंकुरित होता है'], ['Seedling', 'नन्हा पौधा'], ['Grown plant with flowers', 'फूलों वाला बड़ा पौधा'], ['Fruit with new seeds', 'नए बीजों वाला फल']], x: L('The new seeds can start the cycle all over again.', 'नए बीज यह चक्र फिर से शुरू कर सकते हैं।') },
  { id: 'hen', p: L('Put the stages of a hen\'s life in order.', 'मुर्ग़ी के जीवन की अवस्थाओं को क्रम में लगाओ।'), s: [['Egg', 'अंडा'], ['Chick hatches', 'चूज़ा निकलता है'], ['Growing chick', 'बढ़ता चूज़ा'], ['Adult hen', 'वयस्क मुर्ग़ी']], x: L('The egg is kept warm until the chick inside is ready to hatch.', 'अंडे को तब तक गर्म रखा जाता है जब तक अंदर का चूज़ा निकलने को तैयार न हो।') },
  { id: 'human', p: L('Put the stages of a person\'s life in order.', 'मनुष्य के जीवन की अवस्थाओं को क्रम में लगाओ।'), s: [['Baby', 'शिशु'], ['Child', 'बच्चा'], ['Teenager', 'किशोर'], ['Adult', 'वयस्क'], ['Old person', 'बुज़ुर्ग']], x: L('People grow and change through these stages over many years.', 'मनुष्य कई वर्षों में इन अवस्थाओं से गुज़रकर बढ़ते और बदलते हैं।') },
];
const SYMBOLS = [['National animal', 'राष्ट्रीय पशु', 'Tiger', 'बाघ'], ['National bird', 'राष्ट्रीय पक्षी', 'Peacock', 'मोर'], ['National flower', 'राष्ट्रीय पुष्प', 'Lotus', 'कमल'],
  ['National tree', 'राष्ट्रीय वृक्ष', 'Banyan', 'बरगद'], ['National fruit', 'राष्ट्रीय फल', 'Mango', 'आम'], ['National river', 'राष्ट्रीय नदी', 'Ganga', 'गंगा'],
  ['National aquatic animal', 'राष्ट्रीय जलीय जीव', 'Ganges river dolphin', 'गंगा नदी डॉल्फ़िन'], ['National heritage animal', 'राष्ट्रीय धरोहर पशु', 'Elephant', 'हाथी'],
  ['National song', 'राष्ट्रीय गीत', 'Vande Mataram', 'वंदे मातरम्'], ['National anthem', 'राष्ट्रगान', 'Jana Gana Mana', 'जन गण मन'],
  ['National emblem', 'राष्ट्रीय चिह्न', 'Lion Capital of Ashoka', 'अशोक का सिंह स्तंभ-शीर्ष'], ['National motto', 'राष्ट्रीय आदर्श वाक्य', 'Satyameva Jayate', 'सत्यमेव जयते'],
  ['National calendar', 'राष्ट्रीय पंचांग', 'Saka calendar', 'शक संवत्']];
const DANCES = [['Bharatanatyam', 'भरतनाट्यम', 'Tamil Nadu', 'तमिलनाडु'], ['Kathakali', 'कथकली', 'Kerala', 'केरल'], ['Bhangra', 'भांगड़ा', 'Punjab', 'पंजाब'],
  ['Bihu', 'बिहू', 'Assam', 'असम'], ['Garba', 'गरबा', 'Gujarat', 'गुजरात'], ['Odissi', 'ओडिसी', 'Odisha', 'ओडिशा'], ['Kuchipudi', 'कुचिपुड़ी', 'Andhra Pradesh', 'आंध्र प्रदेश'],
  ['Manipuri', 'मणिपुरी', 'Manipur', 'मणिपुर'], ['Ghoomar', 'घूमर', 'Rajasthan', 'राजस्थान'], ['Lavani', 'लावणी', 'Maharashtra', 'महाराष्ट्र']];

SKILLS_NEW.push(
  S('s.order_lifecycle', 4, L('Life cycles in order', 'जीवन चक्र क्रम से'), ['s.animals'], L('Tap the stages from the first to the last. Tap a stage in your list to take it back.', 'अवस्थाओं को पहली से आख़िरी तक छुओ। हटाने के लिए सूची की अवस्था को छुओ।'),
    (r, easy) => { const c = r.pick(CYCLES); return keyed(orderQ(r, c.p, (easy ? pickOrdered(r, c.s, 3) : c.s).map(([e, h]) => L(e, h)), c.x), c.id + (easy ? 'e' : 'f')); }, { size: CYCLES.length }),
  S('t.match_symbols', 4, L('Match: national symbols', 'मिलान: राष्ट्रीय प्रतीक'), ['g.india'], L('Tap a type of symbol, then tap the symbol. Tap a pair again to undo it.', 'पहले प्रतीक का प्रकार छुओ, फिर प्रतीक। जोड़ी हटाने के लिए उसे फिर छुओ।'),
    (r, easy) => keyed(matchQ(r, L('Match each national symbol type with India\'s symbol.', 'हर राष्ट्रीय प्रतीक के प्रकार को भारत के प्रतीक से मिलाओ।'), r.sample(SYMBOLS, easy ? 3 : 4).map(([a, b, c, d]) => [L(a, b), L(c, d)]),
      L('The tiger is the national animal and the elephant the national heritage animal; Jana Gana Mana is the anthem and Vande Mataram the song.', 'बाघ राष्ट्रीय पशु और हाथी राष्ट्रीय धरोहर पशु है; जन गण मन राष्ट्रगान और वंदे मातरम् राष्ट्रीय गीत है।')), r.int(1, 99999)), { size: SYMBOLS.length }),
  S('t.match_dance', 5, L('Match: dances and states', 'मिलान: नृत्य और राज्य'), ['g.states'], L('Tap a dance, then tap the state it comes from. Tap a pair again to undo it.', 'पहले नृत्य छुओ, फिर वह राज्य जहाँ का वह है। जोड़ी हटाने के लिए उसे फिर छुओ।'),
    (r, easy) => keyed(matchQ(r, L('Match each dance with its state.', 'हर नृत्य को उसके राज्य से मिलाओ।'), r.sample(DANCES, easy ? 3 : 4).map(([a, b, c, d]) => [L(a, b), L(c, d)]),
      L('Every state has its own dances; classical dances like Bharatanatyam and Kathakali tell stories through movement.', 'हर राज्य के अपने नृत्य हैं; भरतनाट्यम और कथकली जैसे शास्त्रीय नृत्य मुद्राओं से कथा कहते हैं।')), r.int(1, 99999)), { size: DANCES.length }),
);

export const LESSONS_NEW = {
  's.seeds': { rule: L('Seeds travel by wind (light or hairy), water (floating), animals (hooks or tasty fruits) or bursting pods.', 'बीज हवा (हल्के या रोएँदार), पानी (तैरने वाले), जानवरों (काँटेदार या स्वादिष्ट फल) या फटती फलियों से फैलते हैं।'),
    trap: L('Thinking a seed needs soil or bright light to sprout: it needs water, air and warmth.', 'यह सोचना कि अंकुरण के लिए मिट्टी या तेज़ रोशनी चाहिए: बीज को पानी, हवा और गर्माहट चाहिए।') },
  's.forest': { rule: L('Match each park with its star animal: Kaziranga rhino, Gir lion, Sundarbans tiger in the mangroves.', 'हर उद्यान को उसके ख़ास जानवर से जोड़ो: काज़ीरंगा गैंडा, गिर शेर, सुंदरबन मैंग्रोव में बाघ।'),
    trap: L('Mixing up a zoo and a sanctuary: in a sanctuary animals live free in their natural home.', 'चिड़ियाघर और अभयारण्य को एक समझना: अभयारण्य में जानवर अपने प्राकृतिक घर में आज़ाद रहते हैं।') },
  's.safety': { rule: L('Stay calm, move away from danger, call an adult, and dial 112 in an emergency.', 'शांत रहो, ख़तरे से दूर हटो, किसी बड़े को बुलाओ और आपात स्थिति में 112 मिलाओ।'),
    trap: L('Old home remedies like butter on a burn or tilting the head back for a nosebleed can make things worse.', 'जले पर मक्खन लगाना या नकसीर में सिर पीछे झुकाना जैसे पुराने घरेलू उपाय हालत बिगाड़ सकते हैं।') },
  's.order_lifecycle': { rule: L('Every life cycle starts small and changes step by step: egg or seed, young one, adult.', 'हर जीवन चक्र छोटे से शुरू होकर क्रम से बदलता है: अंडा या बीज, बच्चा, वयस्क।'),
    trap: L('Putting the pupa before the caterpillar: the caterpillar eats and grows first, then becomes a pupa.', 'प्यूपा को इल्ली से पहले रखना: इल्ली पहले खाकर बढ़ती है, फिर प्यूपा बनती है।') },
  't.match_symbols': { rule: L('Say the type first, then the symbol: national bird, peacock; national flower, lotus.', 'पहले प्रकार बोलो, फिर प्रतीक: राष्ट्रीय पक्षी, मोर; राष्ट्रीय पुष्प, कमल।'),
    trap: L('The tiger is the national animal; the elephant is the national heritage animal.', 'बाघ राष्ट्रीय पशु है; हाथी राष्ट्रीय धरोहर पशु है।') },
  't.match_dance': { rule: L('Bharatanatyam Tamil Nadu, Kathakali Kerala, Bhangra Punjab, Garba Gujarat, Bihu Assam, Odissi Odisha.', 'भरतनाट्यम तमिलनाडु, कथकली केरल, भांगड़ा पंजाब, गरबा गुजरात, बिहू असम, ओडिसी ओडिशा।'),
    trap: L('Kathak and Kathakali sound alike: Kathak belongs to north India, Kathakali to Kerala.', 'कथक और कथकली मिलते-जुलते लगते हैं: कथक उत्तर भारत का है, कथकली केरल की।') },
};
