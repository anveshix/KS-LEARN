// Class 4 general knowledge (g.*): ten curated fact banks with stable facts only.
import { L } from './kit.js';
import { FD } from './deep-store.js';
const F = (id, grade, title, pre, tip) => FD(id, grade, title, pre, tip);

// Fact rows live in deep-rows-data.js (shipped packed); FD reads them from there.
const ROWS = {};

const T = (id, en, hi, tipEn, tipHi) => F(id, 4, L(en, hi), [], L(tipEn, tipHi), ROWS[id]);
export const SKILLS_NEW = [
  T('g.festivals', 'Festivals of India', 'भारत के त्योहार', 'Each festival has a reason, a season and a place where it is loved most.', 'हर त्योहार का एक कारण, एक मौसम और एक ख़ास इलाका होता है।'),
  T('g.sports', 'Sports and games', 'खेल और खिलाड़ी', 'Remember each game by its team size and its equipment.', 'हर खेल को उसकी टीम के खिलाड़ियों और सामान से याद रखो।'),
  T('g.animal_world', 'Animal world', 'जानवरों की दुनिया', 'Animals differ in size, speed, homes, young ones and what they give us.', 'जानवर आकार, गति, घर, बच्चों और हमें दी जाने वाली चीज़ों में अलग होते हैं।'),
  T('g.food_world', 'Food, spices and crops', 'भोजन, मसाले और फ़सलें', 'Ask which part of the plant you eat and where it grows.', 'सोचो कि पौधे का कौन-सा भाग खाते हैं और वह कहाँ उगता है।'),
  T('g.space', 'Space and sky', 'अंतरिक्ष और आकाश', 'The Sun is a star, the planets go round it, the Moon goes round the Earth.', 'सूर्य तारा है, ग्रह उसके चारों ओर और चंद्रमा पृथ्वी के चारों ओर घूमता है।'),
  T('g.computer', 'Computer basics', 'कंप्यूटर की बुनियादी बातें', 'Input devices take information in; output devices give results out.', 'इनपुट उपकरण जानकारी अंदर लेते हैं; आउटपुट उपकरण परिणाम बाहर देते हैं।'),
  T('g.transport', 'Transport and communication', 'यातायात और संचार', 'Transport carries people and goods; communication carries messages.', 'यातायात लोगों और सामान को ले जाता है; संचार संदेश पहुँचाता है।'),
  T('g.languages', 'Languages and scripts of India', 'भारत की भाषाएँ और लिपियाँ', 'A language is what we speak; a script is how we write it.', 'भाषा वह है जो हम बोलते हैं; लिपि वह है जिसमें हम उसे लिखते हैं।'),
  T('g.books', 'Books and storytellers', 'किताबें और कहानीकार', 'Link each famous book or story with the person who wrote it.', 'हर प्रसिद्ध किताब या कहानी को उसके लेखक से जोड़ो।'),
  T('g.helpers', 'People who help us', 'हमारे सहायक', 'Think of the material each worker uses: wood, clay, iron, cloth.', 'सोचो कि हर कारीगर किस चीज़ से काम करता है: लकड़ी, मिट्टी, लोहा, कपड़ा।'),
];

const LS = (a, b, c, d) => ({ rule: L(a, b), trap: L(c, d) });
export const LESSONS_NEW = {
  'g.festivals': LS('Harvest festivals: Pongal (Tamil Nadu), Bihu (Assam), Onam (Kerala), Lohri and Baisakhi (Punjab).', 'फ़सल उत्सव: पोंगल (तमिलनाडु), बिहू (असम), ओणम (केरल), लोहड़ी और बैसाखी (पंजाब)।', 'Diwali is the festival of lights; Holi is the festival of colours.', 'दीवाली रोशनी का त्योहार है; होली रंगों का।'),
  'g.sports': LS('Cricket 11, kabaddi 7, basketball 5 players on each side.', 'क्रिकेट 11, कबड्डी 7, बास्केटबॉल 5 खिलाड़ी हर ओर।', 'A shuttlecock is for badminton, not tennis.', 'शटलकॉक बैडमिंटन में होती है, टेनिस में नहीं।'),
  'g.animal_world': LS('Horse: stable, lion: den, spider: web.', 'घोड़ा: अस्तबल, शेर: माँद, मकड़ी: जाला।', 'A spider has 8 legs, so it is not an insect.', 'मकड़ी की 8 टाँगें हैं, इसलिए वह कीट नहीं है।'),
  'g.food_world': LS('Spinach: leaf, cauliflower: flower, peas: seed.', 'पालक: पत्ती, फूलगोभी: फूल, मटर: बीज।', 'Black pepper is the king of spices, not turmeric.', 'मसालों का राजा काली मिर्च है, हल्दी नहीं।'),
  'g.space': LS('Order from the Sun: Mercury, Venus, Earth, Mars.', 'सूर्य से क्रम: बुध, शुक्र, पृथ्वी, मंगल।', 'The Moon does not make light; it reflects sunlight.', 'चंद्रमा प्रकाश नहीं बनाता; सूर्य का प्रकाश लौटाता है।'),
  'g.computer': LS('Keyboard, mouse, microphone: input. Monitor, printer, speakers: output.', 'कीबोर्ड, माउस, माइक्रोफ़ोन: इनपुट। मॉनिटर, प्रिंटर, स्पीकर: आउटपुट।', 'Backspace erases to the left, Delete to the right.', 'बैकस्पेस बाईं ओर मिटाती है, डिलीट दाईं ओर।'),
  'g.transport': LS('Land: bus, train. Water: ship. Air: aeroplane.', 'थल: बस, रेल। जल: जहाज़। वायु: हवाई जहाज़।', 'In India we drive on the left, not the right.', 'भारत में गाड़ियाँ बाईं ओर चलती हैं, दाईं ओर नहीं।'),
  'g.languages': LS('Hindi: Devanagari, Punjabi: Gurmukhi, Santhali: Ol Chiki.', 'हिंदी: देवनागरी, पंजाबी: गुरमुखी, संथाली: ओल चिकी।', 'A script is not a language: Devanagari is used for many languages.', 'लिपि भाषा नहीं है: देवनागरी में कई भाषाएँ लिखी जाती हैं।'),
  'g.books': LS('Ramayana: Valmiki. Ramcharitmanas: Tulsidas. Mahabharata: Ved Vyas.', 'रामायण: वाल्मीकि। रामचरितमानस: तुलसीदास। महाभारत: वेद व्यास।', 'Birbal was in Akbar\'s court; Tenali Raman in Krishnadevaraya\'s.', 'बीरबल अकबर के दरबार में थे; तेनालीराम कृष्णदेवराय के।'),
  'g.helpers': LS('Wood: carpenter. Clay: potter. Iron: blacksmith. Gold: goldsmith.', 'लकड़ी: बढ़ई। मिट्टी: कुम्हार। लोहा: लोहार। सोना: सुनार।', 'A weaver makes the cloth; a tailor stitches it.', 'बुनकर कपड़ा बुनता है; दर्ज़ी उसे सिलता है।'),
};
