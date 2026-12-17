// Science (s.*) and general knowledge (g.*): curated fact questions.
// Each row: [question en, question hi, answer [en, hi], wrong answers [[en, hi]...], explanation [en, hi]].
import { S, L, mcq, keyed } from './kit.js';
import { FD } from './deep-store.js';

const bank = rows => rows.map(([qe, qh, a, w, x], i) => ({ q: L(qe, qh), a: L(...a), w: w.map(p => L(...p)), x: L(...x), k: i }));
const factGen = rows => r => { const it = r.pick(rows); return keyed(mcq(r, it.q, it.a, it.w, it.x), it.k); };
// rows null: the bank's rows live in deep-rows-data.js and ship packed (see deep-store.js).
export const F = (id, grade, title, pre, tip, rows) => { if (!rows) return FD(id, grade, title, pre, tip); const b = bank(rows); return S(id, grade, title, pre, tip, factGen(b), { size: b.length, rows }); };
// Append rows to an existing fact skill. Old rows keep their index keys, so history stays valid.
export const extendFacts = (sk, more) => (sk.rows ? F(sk.id, sk.grade, sk.title, sk.pre, sk.tip, [...sk.rows, ...more]) : sk);

export const SCIENCE = [
  F('s.plants', 4, L('Plants: parts and their work', 'पौधे: भाग और उनके कार्य'), [], L('Roots hold and drink, the stem carries, leaves make food, flowers make seeds.', 'जड़ पकड़ती और पानी सोखती है, तना पहुँचाता है, पत्तियाँ भोजन बनाती हैं, फूल बीज बनाते हैं।'), null),
  F('s.animals', 4, L('Animals: food and homes', 'जंतु: भोजन और आवास'), [], L('Herbivores eat plants, carnivores eat animals, omnivores eat both.', 'शाकाहारी पौधे खाते हैं, मांसाहारी जंतु खाते हैं, सर्वाहारी दोनों खाते हैं।'), null),
  F('s.body', 4, L('Our body', 'हमारा शरीर'), [], L('Each organ has a job: the heart pumps, the lungs breathe, the brain controls.', 'हर अंग का एक काम है: हृदय रक्त पंप करता है, फेफड़े साँस लेते हैं, मस्तिष्क नियंत्रण करता है।'), null),
  F('s.food', 5, L('Food and nutrients', 'भोजन और पोषक तत्व'), ['s.body'], L('Carbohydrates and fats give energy, proteins build the body, vitamins and minerals protect it.', 'कार्बोहाइड्रेट और वसा ऊर्जा देते हैं, प्रोटीन शरीर बनाते हैं, विटामिन और खनिज रक्षा करते हैं।'), null),
  F('s.water_air', 5, L('Water and air', 'जल और वायु'), ['s.plants'], L('Water keeps moving between sea, sky and land: evaporation, condensation, rain.', 'जल समुद्र, आकाश और धरती के बीच घूमता रहता है: वाष्पीकरण, संघनन, वर्षा।'), null),
  F('s.matter', 5, L('Materials and their states', 'पदार्थ और उनकी अवस्थाएँ'), ['s.water_air'], L('Solids keep their shape, liquids take the shape of the container, gases fill all the space.', 'ठोस का आकार निश्चित होता है, द्रव बर्तन का आकार ले लेता है, गैस पूरी जगह भर देती है।'), null),
  F('s.space', 5, L('Earth, Sun and Moon', 'पृथ्वी, सूर्य और चंद्रमा'), [], L('The Earth spins once a day (day and night) and goes round the Sun once a year.', 'पृथ्वी दिन में एक बार घूमती है (दिन और रात) और वर्ष में एक बार सूर्य की परिक्रमा करती है।'), null),
  F('s.light', 6, L('Light, shadows and sound', 'प्रकाश, छाया और ध्वनि'), ['s.space'], L('Light travels in straight lines; an opaque object blocks it and makes a shadow. Sound is made by vibration.', 'प्रकाश सीधी रेखा में चलता है; अपारदर्शी वस्तु उसे रोककर छाया बनाती है। ध्वनि कंपन से बनती है।'), null),
  F('s.force', 6, L('Force, motion and energy', 'बल, गति और ऊर्जा'), ['s.matter'], L('A force is a push or a pull. It can start, stop or change the direction of motion.', 'बल एक धक्का या खिंचाव है। यह गति शुरू कर सकता है, रोक सकता है या उसकी दिशा बदल सकता है।'), null),
  F('s.cells', 7, L('Cells and living things', 'कोशिका और सजीव'), ['s.body', 's.plants'], L('The cell is the basic unit of life. Plant cells have a cell wall and chloroplasts; animal cells do not.', 'कोशिका जीवन की मूल इकाई है। पादप कोशिका में कोशिका भित्ति और हरित लवक होते हैं; जंतु कोशिका में नहीं।'), null),
];

export const GK = [
  F('g.india', 4, L('Know India', 'भारत को जानिए'), [], L('Learn facts with a map: find each place as you learn it.', 'नक्शे के साथ तथ्य सीखिए: हर स्थान को सीखते समय नक्शे में खोजिए।'), null),
  F('g.world', 5, L('Our world', 'हमारा विश्व'), ['g.india'], L('Connect each fact to a place on the globe.', 'हर तथ्य को ग्लोब पर किसी स्थान से जोड़िए।'), null),
  F('g.scientists', 6, L('Great scientists and inventions', 'महान वैज्ञानिक और आविष्कार'), ['g.india'], L('Link each person to one discovery and one reason it mattered.', 'हर व्यक्ति को एक खोज और उसके महत्व के एक कारण से जोड़िए।'), null),
];

// AI literacy for a child growing up with AI: what it is, how it learns, and how to check it.
export const AI_LIT = [
  F('c.ai1', 5, L('AI basics: what AI is', 'AI की मूल बातें: AI क्या है'), [], L('AI learns patterns from many examples. It can be very useful and it can also be wrong, so we check it.', 'AI बहुत सारे उदाहरणों से पैटर्न सीखता है। यह बहुत उपयोगी हो सकता है और गलत भी हो सकता है, इसलिए हम इसे जाँचते हैं।'), null),
  F('c.ai2', 6, L('Using AI wisely', 'AI का समझदारी से उपयोग'), ['c.ai1'], L('Use AI to help you think, not to think for you. You stay responsible for your own work.', 'AI को सोचने में मदद के लिए उपयोग कीजिए, अपनी जगह सोचने के लिए नहीं। अपने काम की ज़िम्मेदारी आपकी ही है।'), null),
];

