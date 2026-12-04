// Class 3 foundation: EVS, English and Hindi (FLN priority, NEP 2020). Fact banks via F().
import { L } from '../core/i18n.js';
import { F } from './bank-sci.js';

const same = s => [s, s];
const w = (...a) => a.map(x => (Array.isArray(x) ? x : same(x)));
const ex = (e, h) => [e, h];

export const CLASS3 = [
  F('s.c3_senses', 3, L('Our senses', 'हमारी ज्ञानेंद्रियाँ'), [], L('Eyes see, ears hear, nose smells, tongue tastes, skin feels.', 'आँख देखती है, कान सुनते हैं, नाक सूँघती है, जीभ चखती है, त्वचा छूकर महसूस करती है।'), [
    ['Which part helps us to see?', 'हमें देखने में कौन-सा अंग मदद करता है?', ['Eyes', 'आँखें'], w(['Ears', 'कान'], ['Nose', 'नाक'], ['Tongue', 'जीभ']), ex('We see with our eyes.', 'हम आँखों से देखते हैं।')],
    ['Which part helps us to hear?', 'हमें सुनने में कौन-सा अंग मदद करता है?', ['Ears', 'कान'], w(['Eyes', 'आँखें'], ['Nose', 'नाक'], ['Hands', 'हाथ']), ex('We hear with our ears.', 'हम कानों से सुनते हैं।')],
    ['Which part do we use to smell a flower?', 'फूल सूँघने के लिए हम किस अंग का उपयोग करते हैं?', ['Nose', 'नाक'], w(['Ears', 'कान'], ['Eyes', 'आँखें'], ['Feet', 'पैर']), ex('The nose smells.', 'नाक से हम सूँघते हैं।')],
    ['Which part tells us that a lemon is sour?', 'नींबू खट्टा है, यह हमें कौन-सा अंग बताता है?', ['Tongue', 'जीभ'], w(['Nose', 'नाक'], ['Ears', 'कान'], ['Eyes', 'आँखें']), ex('The tongue tastes sweet, sour, salty and bitter.', 'जीभ मीठा, खट्टा, नमकीन और कड़वा स्वाद बताती है।')],
    ['Which sense organ helps us to feel hot and cold?', 'गर्म और ठंडा महसूस करने में कौन-सा अंग मदद करता है?', ['Skin', 'त्वचा'], w(['Eyes', 'आँखें'], ['Ears', 'कान'], ['Tongue', 'जीभ']), ex('Skin feels touch, heat and cold.', 'त्वचा स्पर्श, गर्मी और ठंड महसूस करती है।')],
    ['How many main sense organs do we have?', 'हमारी मुख्य ज्ञानेंद्रियाँ कितनी हैं?', ['Five', 'पाँच'], w(['Three', 'तीन'], ['Four', 'चार'], ['Seven', 'सात']), ex('Eyes, ears, nose, tongue and skin: five.', 'आँख, कान, नाक, जीभ और त्वचा: पाँच।')],
    ['You hear a bell ring. Which sense do you use?', 'आप घंटी की आवाज़ सुनते हैं। कौन-सी इंद्रिय काम आई?', ['Hearing', 'सुनना'], w(['Seeing', 'देखना'], ['Smelling', 'सूँघना'], ['Tasting', 'चखना']), ex('Ears give us the sense of hearing.', 'कान हमें सुनने की शक्ति देते हैं।')],
    ['Which sense do we use to enjoy the colours of a rainbow?', 'इंद्रधनुष के रंग देखने के लिए कौन-सी इंद्रिय काम आती है?', ['Seeing', 'देखना'], w(['Hearing', 'सुनना'], ['Tasting', 'चखना'], ['Smelling', 'सूँघना']), ex('Colours are seen with the eyes.', 'रंग आँखों से दिखते हैं।')],
  ]),
  F('s.c3_animals', 3, L('Animals around us', 'हमारे आस-पास के जानवर'), [], L('Animals live in different homes and eat different food.', 'जानवर अलग-अलग घरों में रहते हैं और अलग-अलग भोजन खाते हैं।'), [
    ['Where does a bird live?', 'पक्षी कहाँ रहता है?', ['Nest', 'घोंसला'], w(['Burrow', 'बिल'], ['Den', 'माँद'], ['Stable', 'अस्तबल']), ex('Birds build nests.', 'पक्षी घोंसला बनाते हैं।')],
    ['Where does a rabbit live?', 'खरगोश कहाँ रहता है?', ['Burrow', 'बिल'], w(['Nest', 'घोंसला'], ['Hive', 'छत्ता'], ['Pond', 'तालाब']), ex('Rabbits dig burrows in the ground.', 'खरगोश ज़मीन में बिल खोदते हैं।')],
    ['Which animal gives us milk?', 'कौन-सा जानवर हमें दूध देता है?', ['Cow', 'गाय'], w(['Lion', 'शेर'], ['Eagle', 'चील'], ['Snake', 'साँप']), ex('Cows and buffaloes give milk.', 'गाय और भैंस दूध देती हैं।')],
    ['Which animal lives in water all its life?', 'कौन-सा जानवर जीवन भर पानी में रहता है?', ['Fish', 'मछली'], w(['Dog', 'कुत्ता'], ['Hen', 'मुर्गी'], ['Goat', 'बकरी']), ex('Fish breathe in water with gills.', 'मछलियाँ गलफड़ों से पानी में साँस लेती हैं।')],
    ['Which animal eats only plants?', 'कौन-सा जानवर केवल पौधे खाता है?', ['Cow', 'गाय'], w(['Tiger', 'बाघ'], ['Lion', 'शेर'], ['Crocodile', 'मगरमच्छ']), ex('A cow is a herbivore: it eats grass and plants.', 'गाय शाकाहारी है: वह घास और पौधे खाती है।')],
    ['Which animal eats meat only?', 'कौन-सा जानवर केवल माँस खाता है?', ['Lion', 'शेर'], w(['Cow', 'गाय'], ['Goat', 'बकरी'], ['Deer', 'हिरन']), ex('A lion is a carnivore.', 'शेर माँसाहारी है।')],
    ['Which of these can fly?', 'इनमें से कौन उड़ सकता है?', ['Sparrow', 'गौरैया'], w(['Dog', 'कुत्ता'], ['Cat', 'बिल्ली'], ['Cow', 'गाय']), ex('Birds have wings and feathers; many can fly.', 'पक्षियों के पंख होते हैं; बहुत-से उड़ सकते हैं।')],
    ['Where do bees store honey?', 'मधुमक्खियाँ शहद कहाँ जमा करती हैं?', ['Hive', 'छत्ता'], w(['Nest', 'घोंसला'], ['Burrow', 'बिल'], ['Cave', 'गुफा']), ex('Bees make honey in a hive.', 'मधुमक्खियाँ छत्ते में शहद बनाती हैं।')],
  ]),
  F('s.c3_food', 3, L('Food and healthy habits', 'भोजन और अच्छी आदतें'), [], L('Fruits, vegetables, milk and clean water keep us healthy. Wash hands before eating.', 'फल, सब्ज़ियाँ, दूध और साफ़ पानी हमें स्वस्थ रखते हैं। खाने से पहले हाथ धोइए।'), [
    ['Which is a fruit?', 'इनमें से कौन-सा फल है?', ['Mango', 'आम'], w(['Potato', 'आलू'], ['Spinach', 'पालक'], ['Onion', 'प्याज़']), ex('A mango is a fruit.', 'आम एक फल है।')],
    ['Which one is a vegetable?', 'इनमें से कौन-सी सब्ज़ी है?', ['Carrot', 'गाजर'], w(['Apple', 'सेब'], ['Banana', 'केला'], ['Orange', 'संतरा']), ex('Carrot is a vegetable.', 'गाजर एक सब्ज़ी है।')],
    ['What should we do before eating?', 'खाने से पहले हमें क्या करना चाहिए?', ['Wash our hands', 'हाथ धोना'], w(['Run around', 'इधर-उधर दौड़ना'], ['Sleep', 'सो जाना'], ['Play in mud', 'मिट्टी में खेलना']), ex('Clean hands keep germs away.', 'साफ़ हाथ कीटाणुओं को दूर रखते हैं।')],
    ['How many times a day should we brush our teeth?', 'हमें दिन में कितनी बार दाँत साफ़ करने चाहिए?', ['Twice', 'दो बार'], w(['Never', 'कभी नहीं'], ['Once a week', 'हफ़्ते में एक बार'], ['Ten times', 'दस बार']), ex('Brush in the morning and before bed.', 'सुबह और सोने से पहले दाँत साफ़ कीजिए।')],
    ['Which drink is best when we are thirsty?', 'प्यास लगने पर सबसे अच्छा पेय कौन-सा है?', ['Clean water', 'साफ़ पानी'], w(['Muddy water', 'गंदा पानी'], ['Sugary drink', 'मीठा शरबत'], ['Soda', 'सोडा']), ex('Clean, safe water is the healthiest drink.', 'साफ़ पानी सबसे स्वास्थ्यकर पेय है।')],
    ['Which food gives us strong bones?', 'कौन-सा भोजन हमारी हड्डियाँ मज़बूत करता है?', ['Milk', 'दूध'], w(['Candy', 'टॉफ़ी'], ['Chips', 'चिप्स'], ['Cold drink', 'कोल्ड ड्रिंक']), ex('Milk has calcium for bones and teeth.', 'दूध में कैल्शियम होता है, जो हड्डियों और दाँतों के लिए ज़रूरी है।')],
    ['Why should we wash fruits before eating?', 'फल खाने से पहले उन्हें क्यों धोना चाहिए?', ['To remove dirt and germs', 'गंदगी और कीटाणु हटाने के लिए'], w(['To make them sour', 'उन्हें खट्टा बनाने के लिए'], ['To make them hard', 'उन्हें कड़ा बनाने के लिए'], ['No reason', 'कोई कारण नहीं']), ex('Washing removes dirt and germs.', 'धोने से गंदगी और कीटाणु निकल जाते हैं।')],
    ['How many hours should a child sleep at night?', 'एक बच्चे को रात में कितने घंटे सोना चाहिए?', ['About 9 to 10 hours', 'लगभग 9 से 10 घंटे'], w(['2 hours', '2 घंटे'], ['4 hours', '4 घंटे'], ['15 hours', '15 घंटे']), ex('Enough sleep helps us grow and learn.', 'पर्याप्त नींद हमें बढ़ने और सीखने में मदद करती है।')],
  ]),
  F('e.c3_noun', 3, L('Naming words (nouns)', 'संज्ञा (naming words)'), [], L('A noun is the name of a person, place, animal or thing.', 'Noun किसी व्यक्ति, स्थान, जानवर या वस्तु का नाम होता है।'), [
    ['Which word is a noun? "The cat sat on the mat."', 'Noun कौन-सा शब्द है? "The cat sat on the mat."', ['cat', 'cat'], w('sat', 'on', 'the'), ex('"cat" names an animal.', '"cat" एक जानवर का नाम है।')],
    ['Pick the naming word for a place.', 'स्थान का नाम बताने वाला शब्द चुनिए।', ['school', 'school'], w('run', 'happy', 'quickly'), ex('A school is a place.', 'School एक स्थान है।')],
    ['Which word names a person?', 'व्यक्ति का नाम बताने वाला शब्द कौन-सा है?', ['teacher', 'teacher'], w('jump', 'green', 'slowly'), ex('"teacher" is a person.', '"teacher" एक व्यक्ति है।')],
    ['Which word names a thing?', 'वस्तु का नाम बताने वाला शब्द कौन-सा है?', ['book', 'book'], w('read', 'big', 'loudly'), ex('A book is a thing.', 'Book एक वस्तु है।')],
    ['Which word is NOT a noun?', 'कौन-सा शब्द noun नहीं है?', ['run', 'run'], w('river', 'girl', 'chair'), ex('"run" is an action word.', '"run" एक क्रिया है।')],
    ['"Riya has a red ball." Which word is the name of a person?', '"Riya has a red ball." व्यक्ति का नाम कौन-सा शब्द है?', ['Riya', 'Riya'], w('has', 'red', 'ball'), ex('Riya is a person\'s name.', 'Riya एक व्यक्ति का नाम है।')],
    ['Choose the noun: "The dog barks."', 'Noun चुनिए: "The dog barks."', ['dog', 'dog'], w('The', 'barks', 'loudly'), ex('"dog" names an animal.', '"dog" एक जानवर का नाम है।')],
    ['Which of these is a place?', 'इनमें से कौन-सा स्थान है?', ['park', 'park'], w('sing', 'blue', 'soft'), ex('A park is a place.', 'Park एक स्थान है।')],
  ]),
  F('e.c3_opp', 3, L('Opposites', 'विपरीत शब्द (opposites)'), [], L('Opposite words mean the reverse: hot and cold.', 'विपरीत शब्दों का अर्थ उलटा होता है: hot और cold।'), [
    ['What is the opposite of "big"?', '"big" का विपरीत क्या है?', ['small', 'small'], w('tall', 'wide', 'long'), ex('Big and small are opposites.', 'Big और small विपरीत हैं।')],
    ['What is the opposite of "up"?', '"up" का विपरीत क्या है?', ['down', 'down'], w('over', 'high', 'top'), ex('Up and down are opposites.', 'Up और down विपरीत हैं।')],
    ['What is the opposite of "day"?', '"day" का विपरीत क्या है?', ['night', 'night'], w('sun', 'noon', 'light'), ex('Day and night are opposites.', 'Day और night विपरीत हैं।')],
    ['What is the opposite of "happy"?', '"happy" का विपरीत क्या है?', ['sad', 'sad'], w('glad', 'kind', 'funny'), ex('Happy and sad are opposites.', 'Happy और sad विपरीत हैं।')],
    ['What is the opposite of "hot"?', '"hot" का विपरीत क्या है?', ['cold', 'cold'], w('warm', 'dry', 'soft'), ex('Hot and cold are opposites.', 'Hot और cold विपरीत हैं।')],
    ['What is the opposite of "open"?', '"open" का विपरीत क्या है?', ['close', 'close'], w('start', 'push', 'break'), ex('Open and close are opposites.', 'Open और close विपरीत हैं।')],
    ['What is the opposite of "fast"?', '"fast" का विपरीत क्या है?', ['slow', 'slow'], w('quick', 'loud', 'late'), ex('Fast and slow are opposites.', 'Fast और slow विपरीत हैं।')],
    ['What is the opposite of "full"?', '"full" का विपरीत क्या है?', ['empty', 'empty'], w('heavy', 'round', 'tall'), ex('Full and empty are opposites.', 'Full और empty विपरीत हैं।')],
  ]),
  F('h.c3_matra', 3, L('अक्षर और मात्राएँ', 'अक्षर और मात्राएँ'), [], L('Each मात्रा changes the sound of the letter: क, का, कि, की.', 'हर मात्रा अक्षर की ध्वनि बदल देती है: क, का, कि, की।'), [
    ['"का" में कौन-सी मात्रा है?', '"का" में कौन-सी मात्रा है?', ['आ की मात्रा (ा)', 'आ की मात्रा (ा)'], w('इ की मात्रा (ि)', 'उ की मात्रा (ु)', 'ए की मात्रा (े)'), ex('"का" में आ की मात्रा (ा) है।', '"का" में आ की मात्रा (ा) है।')],
    ['"कि" में कौन-सी मात्रा है?', '"कि" में कौन-सी मात्रा है?', ['छोटी इ की मात्रा (ि)', 'छोटी इ की मात्रा (ि)'], w('बड़ी ई की मात्रा (ी)', 'आ की मात्रा (ा)', 'ओ की मात्रा (ो)'), ex('"कि" में छोटी इ की मात्रा है।', '"कि" में छोटी इ की मात्रा है।')],
    ['"की" में कौन-सी मात्रा है?', '"की" में कौन-सी मात्रा है?', ['बड़ी ई की मात्रा (ी)', 'बड़ी ई की मात्रा (ी)'], w('छोटी इ की मात्रा (ि)', 'ऊ की मात्रा (ू)', 'ऐ की मात्रा (ै)'), ex('"की" में बड़ी ई की मात्रा है।', '"की" में बड़ी ई की मात्रा है।')],
    ['कौन-सा शब्द सही है?', 'कौन-सा शब्द सही है?', ['पानी', 'पानी'], w('पाणी', 'पानि', 'पनी'), ex('सही शब्द "पानी" है।', 'सही शब्द "पानी" है।')],
    ['"कु" में कौन-सी मात्रा है?', '"कु" में कौन-सी मात्रा है?', ['छोटे उ की मात्रा (ु)', 'छोटे उ की मात्रा (ु)'], w('बड़े ऊ की मात्रा (ू)', 'ए की मात्रा (े)', 'आ की मात्रा (ा)'), ex('"कु" में छोटे उ की मात्रा है।', '"कु" में छोटे उ की मात्रा है।')],
    ['"के" में कौन-सी मात्रा है?', '"के" में कौन-सी मात्रा है?', ['ए की मात्रा (े)', 'ए की मात्रा (े)'], w('ऐ की मात्रा (ै)', 'ओ की मात्रा (ो)', 'इ की मात्रा (ि)'), ex('"के" में ए की मात्रा है।', '"के" में ए की मात्रा है।')],
    ['"कू" में कौन-सी मात्रा है?', '"कू" में कौन-सी मात्रा है?', ['बड़े ऊ की मात्रा (ू)', 'बड़े ऊ की मात्रा (ू)'], w('छोटे उ की मात्रा (ु)', 'ई की मात्रा (ी)', 'अं की मात्रा (ं)'), ex('"कू" में बड़े ऊ की मात्रा है।', '"कू" में बड़े ऊ की मात्रा है।')],
    ['"को" में कौन-सी मात्रा है?', '"को" में कौन-सी मात्रा है?', ['ओ की मात्रा (ो)', 'ओ की मात्रा (ो)'], w('औ की मात्रा (ौ)', 'ए की मात्रा (े)', 'आ की मात्रा (ा)'), ex('"को" में ओ की मात्रा है।', '"को" में ओ की मात्रा है।')],
  ]),
  F('h.c3_sangya', 3, L('संज्ञा', 'संज्ञा'), [], L('किसी व्यक्ति, स्थान, वस्तु या जानवर के नाम को संज्ञा कहते हैं।', 'किसी व्यक्ति, स्थान, वस्तु या जानवर के नाम को संज्ञा कहते हैं।'), [
    ['"राम स्कूल जाता है।" इसमें व्यक्ति का नाम कौन-सा है?', '"राम स्कूल जाता है।" इसमें व्यक्ति का नाम कौन-सा है?', ['राम', 'राम'], w('स्कूल', 'जाता', 'है'), ex('"राम" व्यक्ति का नाम है।', '"राम" व्यक्ति का नाम है।')],
    ['इनमें से कौन-सा शब्द स्थान का नाम है?', 'इनमें से कौन-सा शब्द स्थान का नाम है?', ['बाज़ार', 'बाज़ार'], w('दौड़ना', 'लाल', 'मीठा'), ex('बाज़ार एक स्थान है।', 'बाज़ार एक स्थान है।')],
    ['इनमें से कौन-सा शब्द जानवर का नाम है?', 'इनमें से कौन-सा शब्द जानवर का नाम है?', ['हाथी', 'हाथी'], w('पढ़ना', 'नीला', 'ऊँचा'), ex('हाथी एक जानवर है।', 'हाथी एक जानवर है।')],
    ['इनमें से कौन-सा शब्द वस्तु का नाम है?', 'इनमें से कौन-सा शब्द वस्तु का नाम है?', ['किताब', 'किताब'], w('खेलना', 'छोटा', 'तेज़'), ex('किताब एक वस्तु है।', 'किताब एक वस्तु है।')],
    ['कौन-सा शब्द संज्ञा नहीं है?', 'कौन-सा शब्द संज्ञा नहीं है?', ['दौड़ना', 'दौड़ना'], w('नदी', 'लड़की', 'कुर्सी'), ex('"दौड़ना" एक क्रिया है।', '"दौड़ना" एक क्रिया है।')],
    ['"गाय घास खाती है।" इसमें जानवर का नाम कौन-सा है?', '"गाय घास खाती है।" इसमें जानवर का नाम कौन-सा है?', ['गाय', 'गाय'], w('घास', 'खाती', 'है'), ex('"गाय" एक जानवर है।', '"गाय" एक जानवर है।')],
    ['इनमें से कौन-सा शब्द व्यक्ति का नाम है?', 'इनमें से कौन-सा शब्द व्यक्ति का नाम है?', ['शिक्षिका', 'शिक्षिका'], w('मेज़', 'बग़ीचा', 'सुंदर'), ex('शिक्षिका एक व्यक्ति है।', 'शिक्षिका एक व्यक्ति है।')],
    ['इनमें से कौन-सा शब्द स्थान का नाम है?', 'इनमें से कौन-सा शब्द स्थान का नाम है?', ['अस्पताल', 'अस्पताल'], w('गाना', 'हरा', 'धीरे'), ex('अस्पताल एक स्थान है।', 'अस्पताल एक स्थान है।')],
  ]),
];
