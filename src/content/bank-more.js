// Extra fact banks: Hindi grammar, more science, civics/geography, and "check before you believe".
import { L } from './kit.js';
import { F } from './bank-sci.js';

export const HINDI_MORE = [
  F('h.sangya', 4, L('Nouns (संज्ञा)', 'संज्ञा'), [], L('A noun is the name of a person, place, thing or idea.', 'किसी व्यक्ति, स्थान, वस्तु या भाव के नाम को संज्ञा कहते हैं।'), null),
  F('h.sarvanam', 4, L('Pronouns (सर्वनाम)', 'सर्वनाम'), ['h.sangya'], L('A pronoun stands in place of a noun: मैं, तुम, वह, यह।', 'जो शब्द संज्ञा के स्थान पर आते हैं वे सर्वनाम हैं: मैं, तुम, वह, यह।'), null),
  F('h.kriya', 5, L('Verbs and tenses (क्रिया और काल)', 'क्रिया और काल'), ['h.sangya'], L('Verb shows work. Tense shows time: present, past, future.', 'क्रिया काम बताती है। काल समय बताता है: वर्तमान, भूत, भविष्य।'), null),
  F('h.visheshan', 5, L('Adjectives (विशेषण)', 'विशेषण'), ['h.sangya'], L('An adjective tells more about a noun: लाल गुलाब, मीठा आम।', 'विशेषण संज्ञा की विशेषता बताता है: लाल गुलाब, मीठा आम।'), null),
];

export const SCIENCE_MORE = [
  F('s.soil', 5, L('Soil and weather', 'मिट्टी और मौसम'), ['s.water_air'], L('Soil has particles of different sizes; weather is the day-to-day condition of the air.', 'मिट्टी में अलग-अलग आकार के कण होते हैं; मौसम हवा की रोज़ की स्थिति है।'), null),
  F('s.electric', 6, L('Electricity and circuits', 'विद्युत और परिपथ'), ['s.matter'], L('Current flows only in a closed circuit: cell, wires, switch and bulb.', 'धारा केवल बंद परिपथ में बहती है: सेल, तार, स्विच और बल्ब।'), null),
  F('s.env', 6, L('Environment and conservation', 'पर्यावरण और संरक्षण'), ['s.plants', 's.animals'], L('Reduce, reuse, recycle. Every living thing depends on others in a food chain.', 'कम उपयोग, पुनः उपयोग, पुनर्चक्रण। हर जीव खाद्य शृंखला में दूसरों पर निर्भर है।'), null),
];

export const GK_MORE = [
  F('g.states', 5, L('States and capitals', 'राज्य और राजधानियाँ'), ['g.india'], L('Find each state on the map as you learn its capital.', 'राजधानी सीखते समय राज्य को नक्शे पर खोजिए।'), null),
  F('g.civics', 6, L('Our Constitution and democracy', 'हमारा संविधान और लोकतंत्र'), ['g.india'], L('In a democracy, people choose their government. The Constitution gives rights and duties.', 'लोकतंत्र में लोग अपनी सरकार चुनते हैं। संविधान अधिकार और कर्तव्य देता है।'), null),
  F('g.verify', 5, L('Check before you believe', 'मानने से पहले जाँचिए'), [], L('Ask: who made this, what proof is there, and do other trusted sources agree?', 'पूछिए: यह किसने बनाया, प्रमाण क्या है, और क्या दूसरे भरोसेमंद स्रोत भी यही कहते हैं?'), null),
];
