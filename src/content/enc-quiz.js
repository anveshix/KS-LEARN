// Encyclopedia quiz: 4 multiple-choice questions per category.
// Every answer can be found in the text (body or "wow") of the entry named by `title`.
// Item: { cat, title, q: [en, hi], options: [[en, hi] x3], answer: 0|1|2, why: [en, hi] }
export const ENC_QUIZ = [
  // ---- sp: Space
  {
    cat: "sp", title: "The Sun",
    q: ["How long does sunlight take to reach us?", "सूर्य की रोशनी को हम तक पहुँचने में कितना समय लगता है?"],
    options: [["About 8 minutes 20 seconds", "लगभग 8 मिनट 20 सेकंड"], ["About 1 second", "लगभग 1 सेकंड"], ["About 2 days", "लगभग 2 दिन"]],
    answer: 0,
    why: ["Sunlight takes about 8 minutes 20 seconds to reach us.", "सूर्य की रोशनी हम तक पहुँचने में लगभग 8 मिनट 20 सेकंड लेती है।"]
  },
  {
    cat: "sp", title: "Jupiter",
    q: ["About how long is one day on Jupiter?", "बृहस्पति पर एक दिन लगभग कितना लंबा होता है?"],
    options: [["About 24 hours", "लगभग 24 घंटे"], ["About 10 hours", "लगभग 10 घंटे"], ["About 100 hours", "लगभग 100 घंटे"]],
    answer: 1,
    why: ["Jupiter spins so fast that its day is only about 10 hours.", "बृहस्पति इतनी तेज़ घूमता है कि उसका दिन केवल लगभग 10 घंटे का होता है।"]
  },
  {
    cat: "sp", title: "Chandrayaan-3",
    q: ["What was the name of Chandrayaan-3's lander?", "चंद्रयान-3 के लैंडर का नाम क्या था?"],
    options: [["Pragyan", "प्रज्ञान"], ["Aryabhata", "आर्यभट"], ["Vikram", "विक्रम"]],
    answer: 2,
    why: ["The lander Vikram touched down, and the rover Pragyan rolled out.", "लैंडर विक्रम चंद्रमा पर उतरा, और रोवर प्रज्ञान बाहर निकला।"]
  },
  {
    cat: "sp", title: "Space is silent",
    q: ["Why can no one hear a rocket roar in space?", "अंतरिक्ष में रॉकेट की गर्जना कोई क्यों नहीं सुन सकता?"],
    options: [["Space is almost empty, so nothing carries sound", "अंतरिक्ष लगभग खाली है, ध्वनि ले जाने वाला कुछ नहीं"], ["Rockets make no noise", "रॉकेट कोई आवाज़ नहीं करते"], ["Space is too bright", "अंतरिक्ष में बहुत रोशनी है"]],
    answer: 0,
    why: ["Sound needs air or water to travel, and space is almost empty.", "ध्वनि को चलने के लिए हवा या पानी चाहिए, और अंतरिक्ष लगभग खाली है।"]
  },
  // ---- ea: Earth & weather
  {
    cat: "ea", title: "Rainbows",
    q: ["Where must the Sun be when you see a rainbow?", "इंद्रधनुष देखते समय सूर्य कहाँ होना चाहिए?"],
    options: [["In front of you", "तुम्हारे सामने"], ["Behind you", "तुम्हारी पीठ की ओर"], ["Right above your head", "ठीक तुम्हारे सिर के ऊपर"]],
    answer: 1,
    why: ["You must stand with the Sun behind you.", "इसके लिए सूर्य तुम्हारी पीठ की ओर होना चाहिए।"]
  },
  {
    cat: "ea", title: "The oceans",
    q: ["About how much of the Earth do oceans cover?", "महासागर पृथ्वी के लगभग कितने हिस्से को ढकते हैं?"],
    options: [["About 30%", "लगभग 30%"], ["About 50%", "लगभग 50%"], ["About 71%", "लगभग 71%"]],
    answer: 2,
    why: ["Oceans cover about 71% of the Earth.", "महासागर पृथ्वी के लगभग 71% हिस्से को ढके हैं।"]
  },
  {
    cat: "ea", title: "Moving continents",
    q: ["Why are the Himalayas still growing?", "हिमालय अब भी ऊँचा क्यों हो रहा है?"],
    options: [["The Indian plate still pushes north", "भारतीय प्लेट अब भी उत्तर की ओर धक्का दे रही है"], ["Snow keeps piling up on top", "ऊपर बर्फ़ जमा होती जा रही है"], ["Rivers add mud to them", "नदियाँ उन पर मिट्टी जोड़ती हैं"]],
    answer: 0,
    why: ["The Indian plate is still pushing north by about 5 cm a year.", "भारतीय प्लेट अब भी हर साल लगभग 5 सेमी उत्तर की ओर धक्का दे रही है।"]
  },
  {
    cat: "ea", title: "Deserts",
    q: ["Which is the largest desert on Earth?", "पृथ्वी का सबसे बड़ा रेगिस्तान कौन-सा है?"],
    options: [["The Sahara", "सहारा"], ["Antarctica", "अंटार्कटिका"], ["The Thar", "थार"]],
    answer: 1,
    why: ["The largest desert on Earth is not sand at all. It is icy Antarctica!", "पृथ्वी का सबसे बड़ा रेगिस्तान रेत का नहीं, बर्फ़ीला अंटार्कटिका है!"]
  },
  // ---- bo: Human body
  {
    cat: "bo", title: "The heart",
    q: ["About how big is your heart?", "तुम्हारा हृदय लगभग कितना बड़ा है?"],
    options: [["The size of a pea", "मटर के दाने जितना"], ["The size of your head", "तुम्हारे सिर जितना"], ["The size of your fist", "तुम्हारी मुट्ठी जितना"]],
    answer: 2,
    why: ["Your heart is a muscle about the size of your fist.", "तुम्हारा हृदय एक मांसपेशी है, लगभग तुम्हारी मुट्ठी जितना।"]
  },
  {
    cat: "bo", title: "The brain",
    q: ["The brain is about 2% of your weight. How much of your energy does it use?", "मस्तिष्क तुम्हारे भार का लगभग 2% है। वह तुम्हारी कितनी ऊर्जा इस्तेमाल करता है?"],
    options: [["About 20%", "लगभग 20%"], ["About 2%", "लगभग 2%"], ["About 50%", "लगभग 50%"]],
    answer: 0,
    why: ["The brain is only about 2% of your weight but uses about 20% of your energy.", "मस्तिष्क भार का केवल लगभग 2% है पर लगभग 20% ऊर्जा इस्तेमाल करता है।"]
  },
  {
    cat: "bo", title: "Bones",
    q: ["How many bones does an adult have?", "एक वयस्क में कितनी हड्डियाँ होती हैं?"],
    options: [["300", "300"], ["206", "206"], ["32", "32"]],
    answer: 1,
    why: ["A baby has about 300 bones, but an adult has 206, because many join together.", "शिशु में लगभग 300 हड्डियाँ होती हैं, पर वयस्क में 206, क्योंकि कई जुड़ जाती हैं।"]
  },
  {
    cat: "bo", title: "Teeth",
    q: ["How many milk teeth do children have?", "बच्चों के कितने दूध के दाँत होते हैं?"],
    options: [["32", "32"], ["12", "12"], ["20", "20"]],
    answer: 2,
    why: ["Children have 20 milk teeth, later replaced by up to 32 permanent teeth.", "बच्चों के 20 दूध के दाँत होते हैं, जो बाद में 32 तक स्थायी दाँतों से बदलते हैं।"]
  },
  // ---- an: Animals
  {
    cat: "an", title: "The octopus",
    q: ["How many hearts does an octopus have?", "ऑक्टोपस के कितने हृदय होते हैं?"],
    options: [["Three", "तीन"], ["One", "एक"], ["Eight", "आठ"]],
    answer: 0,
    why: ["It has three hearts and blue blood!", "उसके तीन हृदय होते हैं और खून नीला होता है!"]
  },
  {
    cat: "an", title: "Elephants",
    q: ["Who leads an elephant family?", "हाथियों के परिवार का नेतृत्व कौन करता है?"],
    options: [["The biggest male", "सबसे बड़ा नर"], ["The oldest female", "सबसे बुज़ुर्ग मादा"], ["The youngest calf", "सबसे छोटा बच्चा"]],
    answer: 1,
    why: ["Elephants live in families led by the oldest female.", "हाथी सबसे बुज़ुर्ग मादा के नेतृत्व में परिवार में रहते हैं।"]
  },
  {
    cat: "an", title: "Bats",
    q: ["How do bats find insects in the dark?", "चमगादड़ अँधेरे में कीड़े कैसे ढूँढ़ते हैं?"],
    options: [["By smell only", "केवल सूँघकर"], ["With a light on their head", "सिर पर लगी रोशनी से"], ["By listening to echoes of their squeaks", "अपनी चीं-चीं की गूँज सुनकर"]],
    answer: 2,
    why: ["They make high squeaks and listen to the echoes. This is called echolocation.", "वे ऊँची चीं-चीं करते हैं और गूँज सुनते हैं। इसे इकोलोकेशन कहते हैं।"]
  },
  {
    cat: "an", title: "Dolphins",
    q: ["What is a group of dolphins called?", "डॉल्फ़िन के झुंड को अंग्रेज़ी में क्या कहते हैं?"],
    options: [["A pod", "पॉड (pod)"], ["A hive", "हाइव (hive)"], ["A nest", "नेस्ट (nest)"]],
    answer: 0,
    why: ["Dolphins live in groups called pods.", "डॉल्फ़िन झुंड में रहती हैं, जिन्हें पॉड (pod) कहते हैं।"]
  },
  // ---- pl: Plants & nature
  {
    cat: "pl", title: "Photosynthesis",
    q: ["What do green leaves give out while making food?", "भोजन बनाते समय हरी पत्तियाँ क्या छोड़ती हैं?"],
    options: [["Carbon dioxide", "कार्बन डाइऑक्साइड"], ["Oxygen", "ऑक्सीजन"], ["Soil", "मिट्टी"]],
    answer: 1,
    why: ["Leaves turn carbon dioxide and water into sugar, giving out oxygen.", "पत्तियाँ कार्बन डाइऑक्साइड और पानी से शर्करा बनाती हैं और ऑक्सीजन छोड़ती हैं।"]
  },
  {
    cat: "pl", title: "The banyan tree",
    q: ["What do the banyan's hanging roots grow into?", "बरगद की लटकती जड़ें किसमें बदल जाती हैं?"],
    options: [["Flowers", "फूलों में"], ["Fruits", "फलों में"], ["New trunks", "नए तनों में"]],
    answer: 2,
    why: ["Its hanging roots grow into new trunks, so the tree keeps spreading sideways.", "उसकी लटकती जड़ें नए तनों में बदल जाती हैं, इसलिए पेड़ बगल में फैलता जाता है।"]
  },
  {
    cat: "pl", title: "Bamboo",
    q: ["What is bamboo really?", "बाँस असल में क्या है?"],
    options: [["A giant grass", "एक विशाल घास"], ["A kind of tree", "एक तरह का पेड़"], ["A kind of creeper", "एक तरह की बेल"]],
    answer: 0,
    why: ["Bamboo is really a giant grass, not a tree.", "बाँस असल में एक विशाल घास है, पेड़ नहीं।"]
  },
  {
    cat: "pl", title: "The Chipko movement",
    q: ["What did the Chipko villagers do to save the trees?", "पेड़ बचाने के लिए चिपको आंदोलन के गाँववासियों ने क्या किया?"],
    options: [["They built fences", "उन्होंने बाड़ लगाई"], ["They hugged the trees", "वे पेड़ों से लिपट गए"], ["They painted the trees", "उन्होंने पेड़ों को रंग दिया"]],
    answer: 1,
    why: ["Villagers hugged trees so the loggers could not cut them down.", "गाँववासियों ने पेड़ों से लिपटकर उन्हें कटने से बचाया।"]
  },
  // ---- sc: Science & inventions
  {
    cat: "sc", title: "Magnets",
    q: ["Which of these do magnets pull on?", "चुंबक इनमें से किन्हें खींचता है?"],
    options: [["Gold, silver and copper", "सोना, चाँदी और तांबा"], ["Wood, glass and plastic", "लकड़ी, काँच और प्लास्टिक"], ["Iron, nickel and cobalt", "लोहा, निकल और कोबाल्ट"]],
    answer: 2,
    why: ["Magnets pull on iron, nickel and cobalt.", "चुंबक लोहे, निकल और कोबाल्ट को खींचता है।"]
  },
  {
    cat: "sc", title: "The first flight",
    q: ["How long did the very first flight last?", "पहली उड़ान कितनी देर चली?"],
    options: [["Just 12 seconds", "केवल 12 सेकंड"], ["About 1 hour", "लगभग 1 घंटा"], ["About 12 minutes", "लगभग 12 मिनट"]],
    answer: 0,
    why: ["The very first flight lasted just 12 seconds and covered about 36 metres.", "पहली उड़ान केवल 12 सेकंड चली और लगभग 36 मीटर गई।"]
  },
  {
    cat: "sc", title: "Why ice floats",
    q: ["What happens to water when it turns to ice?", "पानी बर्फ़ बनते समय क्या होता है?"],
    options: [["It shrinks a lot", "बहुत सिकुड़ जाता है"], ["It expands about 9%", "लगभग 9% फैलता है"], ["It turns into gas", "गैस बन जाता है"]],
    answer: 1,
    why: ["As water turns to ice it expands about 9% and becomes lighter, so ice floats.", "बर्फ़ बनते समय पानी लगभग 9% फैलता है और हल्का हो जाता है, इसलिए बर्फ़ तैरती है।"]
  },
  {
    cat: "sc", title: "Why blood is red",
    q: ["Which metal in haemoglobin makes our blood red?", "हीमोग्लोबिन में कौन-सी धातु हमारे खून को लाल बनाती है?"],
    options: [["Copper", "तांबा"], ["Gold", "सोना"], ["Iron", "लोहा"]],
    answer: 2,
    why: ["Haemoglobin contains iron, and iron turns bright red when it grabs oxygen.", "हीमोग्लोबिन में लोहा होता है, जो ऑक्सीजन पकड़कर चटक लाल हो जाता है।"]
  },
  // ---- in: India & history
  {
    cat: "in", title: "Aryabhata",
    q: ["In which year did Aryabhata write the Aryabhatiya?", "आर्यभट ने आर्यभटीय किस वर्ष लिखा?"],
    options: [["499 CE", "499 ई."], ["1975", "1975"], ["1928", "1928"]],
    answer: 0,
    why: ["Aryabhata wrote the Aryabhatiya in 499 CE.", "आर्यभट ने 499 ई. में आर्यभटीय लिखा।"]
  },
  {
    cat: "in", title: "C. V. Raman",
    q: ["On which day does India celebrate National Science Day?", "भारत राष्ट्रीय विज्ञान दिवस किस दिन मनाता है?"],
    options: [["22 December", "22 दिसंबर"], ["28 February", "28 फ़रवरी"], ["26 January", "26 जनवरी"]],
    answer: 1,
    why: ["India celebrates National Science Day on 28 February.", "भारत 28 फ़रवरी को राष्ट्रीय विज्ञान दिवस मनाता है।"]
  },
  {
    cat: "in", title: "The Constitution of India",
    q: ["When did the Constitution of India come into force?", "भारत का संविधान कब लागू हुआ?"],
    options: [["15 August 1947", "15 अगस्त 1947"], ["26 November 1949", "26 नवंबर 1949"], ["26 January 1950", "26 जनवरी 1950"]],
    answer: 2,
    why: ["It was adopted on 26 November 1949 and came into force on 26 January 1950.", "यह 26 नवंबर 1949 को अपनाया गया और 26 जनवरी 1950 को लागू हुआ।"]
  },
  {
    cat: "in", title: "Where chess began",
    q: ["What was chess called when it began in India?", "भारत में शुरू होने पर शतरंज का नाम क्या था?"],
    options: [["Chaturanga", "चतुरंग"], ["Kabaddi", "कबड्डी"], ["Ludo", "लूडो"]],
    answer: 0,
    why: ["Chess began in India about 1,500 years ago as a game called chaturanga.", "शतरंज लगभग 1,500 साल पहले भारत में चतुरंग नाम के खेल से शुरू हुआ।"]
  },
  // ---- ma: Maths & numbers
  {
    cat: "ma", title: "The zero",
    q: ["Who wrote rules for adding, subtracting and multiplying with zero in 628 CE?", "628 ई. में शून्य से जोड़ने, घटाने और गुणा करने के नियम किसने लिखे?"],
    options: [["Aryabhata", "आर्यभट"], ["Brahmagupta", "ब्रह्मगुप्त"], ["Ramanujan", "रामानुजन"]],
    answer: 1,
    why: ["Brahmagupta wrote how to add, subtract and multiply with zero in 628 CE.", "ब्रह्मगुप्त ने 628 ई. में शून्य के साथ जोड़ने, घटाने और गुणा करने के नियम लिखे।"]
  },
  {
    cat: "ma", title: "Prime numbers",
    q: ["Which is the only even prime number?", "अकेली सम अभाज्य संख्या कौन-सी है?"],
    options: [["4", "4"], ["10", "10"], ["2", "2"]],
    answer: 2,
    why: ["2 is the only even prime.", "2 अकेली सम अभाज्य संख्या है।"]
  },
  {
    cat: "ma", title: "Ramanujan and 1729",
    q: ["Which day is celebrated as National Mathematics Day?", "राष्ट्रीय गणित दिवस किस दिन मनाया जाता है?"],
    options: [["22 December", "22 दिसंबर"], ["28 February", "28 फ़रवरी"], ["14 September", "14 सितंबर"]],
    answer: 0,
    why: ["Ramanujan's birthday, 22 December, is celebrated as National Mathematics Day.", "रामानुजन का जन्मदिन, 22 दिसंबर, राष्ट्रीय गणित दिवस के रूप में मनाया जाता है।"]
  },
  {
    cat: "ma", title: "Googol",
    q: ["What is a googol?", "गूगोल क्या है?"],
    options: [["1 followed by 10 zeros", "1 के बाद 10 शून्य"], ["1 followed by 100 zeros", "1 के बाद 100 शून्य"], ["1 followed by 1,000 zeros", "1 के बाद 1,000 शून्य"]],
    answer: 1,
    why: ["A googol is 1 followed by 100 zeros.", "गूगोल 1 के बाद 100 शून्य वाली संख्या है।"]
  },
  // ---- so: Social science
  {
    cat: "so", title: "One country, one time",
    q: ["How far ahead of the world clock, UTC, is India's IST?", "भारत का IST विश्व घड़ी UTC से कितना आगे है?"],
    options: [["2 hours", "2 घंटे"], ["10 hours", "10 घंटे"], ["5 hours 30 minutes", "5 घंटे 30 मिनट"]],
    answer: 2,
    why: ["IST is 5 hours 30 minutes ahead of the world clock, UTC.", "IST विश्व घड़ी UTC से 5 घंटे 30 मिनट आगे है।"]
  },
  {
    cat: "so", title: "Before money",
    q: ["Long ago, what was swapping goods called?", "बहुत पहले चीज़ों की अदला-बदली को क्या कहते थे?"],
    options: [["Barter", "वस्तु-विनिमय"], ["Banking", "बैंकिंग"], ["Shopping", "ख़रीदारी"]],
    answer: 0,
    why: ["Long ago people swapped goods, called barter.", "बहुत पहले लोग चीज़ों की अदला-बदली करते थे, जिसे वस्तु-विनिमय कहते हैं।"]
  },
  {
    cat: "so", title: "The spice that changed the world",
    q: ["Which spice from India was once called black gold?", "भारत का कौन-सा मसाला कभी काला सोना कहलाता था?"],
    options: [["Turmeric", "हल्दी"], ["Black pepper", "काली मिर्च"], ["Cardamom", "इलायची"]],
    answer: 1,
    why: ["Black pepper from the Malabar coast was so valuable it was called black gold.", "मालाबार तट की काली मिर्च इतनी क़ीमती थी कि उसे काला सोना कहा जाता था।"]
  },
  {
    cat: "so", title: "Why maps lie a little",
    q: ["In truth, how much bigger is Africa than Greenland?", "असल में अफ़्रीका ग्रीनलैंड से कितना बड़ा है?"],
    options: [["About the same size", "लगभग बराबर"], ["About 2 times", "लगभग 2 गुना"], ["About 14 times", "लगभग 14 गुना"]],
    answer: 2,
    why: ["Greenland may look as big as Africa, but Africa is about 14 times bigger.", "ग्रीनलैंड अफ़्रीका जितना दिख सकता है, पर अफ़्रीका लगभग 14 गुना बड़ा है।"]
  },
  // ---- te: Tech & AI
  {
    cat: "te", title: "A photo is only numbers",
    q: ["What are the tiny dots that make a photo on a screen?", "स्क्रीन की तस्वीर बनाने वाले नन्हे बिंदुओं को क्या कहते हैं?"],
    options: [["Pixels", "पिक्सेल"], ["Cables", "केबल"], ["Atoms", "परमाणु"]],
    answer: 0,
    why: ["A photo on a screen is a grid of tiny dots called pixels.", "स्क्रीन की तस्वीर पिक्सेल नाम के नन्हे बिंदुओं की जाली है।"]
  },
  {
    cat: "te", title: "The internet lives under the sea",
    q: ["What causes most breaks in undersea internet cables?", "समुद्र के नीचे की इंटरनेट केबलें ज़्यादातर किससे टूटती हैं?"],
    options: [["Sharks biting them", "शार्क के काटने से"], ["Ship anchors and earthquakes", "जहाज़ों के लंगर और भूकंप से"], ["Too much light inside", "अंदर बहुत ज़्यादा प्रकाश से"]],
    answer: 1,
    why: ["Sharks get blamed, but ship anchors and earthquakes cause most breaks.", "शार्क पर आरोप लगता है, पर ज़्यादातर टूट-फूट जहाज़ों के लंगर और भूकंप से होती है।"]
  },
  {
    cat: "te", title: "The secret of a QR code",
    q: ["What tells the camera which way is up on a QR code?", "QR कोड में कैमरे को कौन बताता है कि ऊपर किधर है?"],
    options: [["Its colour", "उसका रंग"], ["A small arrow", "एक छोटा तीर"], ["Three big corner squares", "तीन बड़े कोने वाले वर्ग"]],
    answer: 2,
    why: ["Three big corner squares tell the camera which way is up.", "तीन बड़े कोने वाले वर्ग कैमरे को बताते हैं कि ऊपर किधर है।"]
  },
  {
    cat: "te", title: "How an AI learns",
    q: ["What do experts call a confident wrong answer from an AI?", "AI के आत्मविश्वास से दिए ग़लत उत्तर को विशेषज्ञ क्या कहते हैं?"],
    options: [["A hallucination", "हैलुसिनेशन"], ["A virus", "वायरस"], ["A password", "पासवर्ड"]],
    answer: 0,
    why: ["Experts call a confident wrong answer a \"hallucination\".", "विशेषज्ञ आत्मविश्वास से दिए ग़लत उत्तर को \"हैलुसिनेशन\" कहते हैं।"]
  },
  // ---- en: English language
  {
    cat: "en", title: "\"Bungalow\" came from Bengal",
    q: ["Which word did the English word \"bungalow\" come from?", "अंग्रेज़ी शब्द \"bungalow\" किस शब्द से आया है?"],
    options: [["bangle", "bangle (चूड़ी)"], ["bangla", "बांग्ला"], ["balloon", "balloon (गुब्बारा)"]],
    answer: 1,
    why: ["\"Bungalow\" comes from \"bangla\", meaning \"of Bengal\".", "\"bungalow\" शब्द \"बांग्ला\" से आया है, जिसका अर्थ है \"बंगाल का\"।"]
  },
  {
    cat: "en", title: "\"A\" or \"an\": the sound decides",
    q: ["Which is correct, if the sound decides?", "अगर ध्वनि तय करती है, तो कौन-सा सही है?"],
    options: [["a hour", "a hour"], ["an university", "an university"], ["an hour", "an hour"]],
    answer: 2,
    why: ["We say \"an hour\" because the h is silent and it starts with a vowel sound.", "हम \"an hour\" कहते हैं, क्योंकि h मौन है और शब्द स्वर-ध्वनि से शुरू होता है।"]
  },
  {
    cat: "en", title: "Why \"children\", not \"childs\"?",
    q: ["Which word stays the same in the singular and the plural?", "कौन-सा शब्द एकवचन और बहुवचन में एक ही रहता है?"],
    options: [["sheep", "sheep"], ["mouse", "mouse"], ["child", "child"]],
    answer: 0,
    why: ["Sheep, deer and fish stay the same in the singular and the plural.", "Sheep, deer और fish एकवचन और बहुवचन में एक ही रहते हैं।"]
  },
  {
    cat: "en", title: "A sentence with every letter",
    q: ["What is a sentence that uses all 26 letters called?", "सभी 26 अक्षरों वाले वाक्य को क्या कहते हैं?"],
    options: [["A proverb", "कहावत"], ["A pangram", "पैंग्राम"], ["A poem", "कविता"]],
    answer: 1,
    why: ["A sentence that uses all 26 letters is called a pangram.", "सभी 26 अक्षरों वाले वाक्य को पैंग्राम कहते हैं।"]
  },
  // ---- hi: Hindi language
  {
    cat: "hi", title: "Why 14 September is Hindi Diwas",
    q: ["On which day is Hindi Diwas celebrated every year?", "हर साल हिंदी दिवस किस दिन मनाया जाता है?"],
    options: [["26 January", "26 जनवरी"], ["22 December", "22 दिसंबर"], ["14 September", "14 सितंबर"]],
    answer: 2,
    why: ["On 14 September 1949 Hindi was adopted as the official language of the Union.", "14 सितंबर 1949 को हिंदी को संघ की राजभाषा के रूप में अपनाया गया।"]
  },
  {
    cat: "hi", title: "The shirorekha: the line that holds Hindi together",
    q: ["What is the shirorekha?", "शिरोरेखा क्या है?"],
    options: [["The top line that Devanagari letters hang from", "वह ऊपरी रेखा जिससे देवनागरी अक्षर लटकते हैं"], ["A dot above a letter", "अक्षर के ऊपर का बिंदु"], ["A full stop at the end", "वाक्य के अंत का पूर्ण विराम"]],
    answer: 0,
    why: ["Devanagari letters hang from a top line called the shirorekha.", "देवनागरी अक्षर एक ऊपरी रेखा से लटकते हैं, जिसे शिरोरेखा कहते हैं।"]
  },
  {
    cat: "hi", title: "Anusvar and chandrabindu: the tiny dots",
    q: ["Which mark makes the vowel itself nasal?", "कौन-सा चिह्न स्वर को ही अनुनासिक बना देता है?"],
    options: [["Anusvar (ं)", "अनुस्वार (ं)"], ["Chandrabindu (ँ)", "चंद्रबिंदु (ँ)"], ["Shirorekha", "शिरोरेखा"]],
    answer: 1,
    why: ["The chandrabindu (ँ) makes the vowel itself nasal.", "चंद्रबिंदु (ँ) स्वर को ही अनुनासिक बना देता है।"]
  },
  {
    cat: "hi", title: "Bharatendu and the everyday Hindi",
    q: ["Who is called the father of modern Hindi literature?", "आधुनिक हिंदी साहित्य का जनक किसे कहा जाता है?"],
    options: [["Aryabhata", "आर्यभट"], ["C. V. Raman", "सी. वी. रमन"], ["Bharatendu Harishchandra", "भारतेंदु हरिश्चंद्र"]],
    answer: 2,
    why: ["Bharatendu Harishchandra is called the father of modern Hindi literature.", "भारतेंदु हरिश्चंद्र को आधुनिक हिंदी साहित्य का जनक कहा जाता है।"]
  },
  // ---- lg: Logic & puzzles
  {
    cat: "lg", title: "Pigeonhole: a guaranteed match",
    q: ["13 students have birthdays in 12 months. What must be true?", "13 छात्रों के जन्मदिन 12 महीनों में हैं। क्या ज़रूर सच होगा?"],
    options: [["At least two share a birthday month", "कम से कम दो का जन्म-महीना एक होगा"], ["Everyone has a different month", "सबका महीना अलग होगा"], ["Nobody is born in May", "मई में किसी का जन्म नहीं होगा"]],
    answer: 0,
    why: ["With 13 students and only 12 months, at least two share a month.", "13 छात्र और केवल 12 महीने हों, तो कम से कम दो का महीना एक होगा।"]
  },
  {
    cat: "lg", title: "Tower of Hanoi: 2 to the power n, minus 1",
    q: ["In the Tower of Hanoi, how many moves do three discs need?", "हनोई के मीनार में तीन चकतियों के लिए कितनी चालें चाहिए?"],
    options: [["3", "3"], ["7", "7"], ["9", "9"]],
    answer: 1,
    why: ["Three discs need 7 moves (2 × 2 × 2 − 1).", "तीन चकतियों के लिए 7 चालें चाहिए (2 × 2 × 2 − 1)।"]
  },
  {
    cat: "lg", title: "The Monty Hall choice",
    q: ["In the Monty Hall game, how often does switching doors win?", "मॉन्टी हॉल खेल में दरवाज़ा बदलने से कितनी बार जीत मिलती है?"],
    options: [["1 out of 3 times", "3 में से 1 बार"], ["Never", "कभी नहीं"], ["2 out of 3 times", "3 में से 2 बार"]],
    answer: 2,
    why: ["Switching wins 2 out of 3 times, which surprises most people.", "बदलने से 3 में से 2 बार जीत मिलती है, जो ज़्यादातर लोगों को हैरान करता है।"]
  },
  {
    cat: "lg", title: "Odd numbers that make squares",
    q: ["What is the sum of the first 10 odd numbers?", "पहली 10 विषम संख्याओं का योग कितना है?"],
    options: [["100", "100"], ["50", "50"], ["20", "20"]],
    answer: 0,
    why: ["The sum of the first n odd numbers is n × n, so the first 10 make 100.", "पहली n विषम संख्याओं का योग n × n है, इसलिए पहली 10 का योग 100 है।"]
  },
  // ---- cd: Coding & computers
  {
    cat: "cd", title: "Why 1 KB is 1024 bytes",
    q: ["In computing, how many bytes make 1 kilobyte?", "कंप्यूटिंग में 1 किलोबाइट में कितने बाइट होते हैं?"],
    options: [["1000", "1000"], ["1024", "1024"], ["100", "100"]],
    answer: 1,
    why: ["In computing, 1 kilobyte is 2¹⁰ = 1024 bytes, not 1000.", "कंप्यूटिंग में 1 किलोबाइट = 2¹⁰ = 1024 बाइट होता है, 1000 नहीं।"]
  },
  {
    cat: "cd", title: "Why programmers count from 0",
    q: ["In most programming languages, what is the index of the first item in a list?", "अधिकतर प्रोग्रामिंग भाषाओं में सूची की पहली चीज़ का index क्या होता है?"],
    options: [["1", "1"], ["10", "10"], ["0", "0"]],
    answer: 2,
    why: ["The first item is zero steps from the start, so its index is 0.", "पहली चीज़ शुरुआत से 0 कदम दूर है, इसलिए उसका index 0 होता है।"]
  },
  {
    cat: "cd", title: "The first computer program",
    q: ["Who wrote what many historians call the first computer program?", "कई इतिहासकार किसके लिखे को पहला कंप्यूटर प्रोग्राम मानते हैं?"],
    options: [["Ada Lovelace", "एडा लवलेस"], ["Charles Babbage", "चार्ल्स बैबेज"], ["Seymour Papert", "सेमूर पेपर्ट"]],
    answer: 0,
    why: ["In 1843 Ada Lovelace wrote notes on Babbage's engine, called the first program.", "1843 में एडा लवलेस ने बैबेज के इंजन पर टिप्पणियाँ लिखीं, जिन्हें पहला प्रोग्राम माना जाता है।"]
  },
  {
    cat: "cd", title: "Logo: the turtle that drew",
    q: ["In the Logo language, what moves on screen and draws lines?", "लोगो भाषा में स्क्रीन पर कौन चलकर रेखाएँ खींचता है?"],
    options: [["A rabbit", "एक खरगोश"], ["A turtle", "एक कछुआ"], ["A robot car", "एक रोबोट कार"]],
    answer: 1,
    why: ["In Logo a turtle moves on screen and draws lines as you give it commands.", "लोगो में कछुआ स्क्रीन पर चलता है और आदेश मिलने पर रेखाएँ खींचता है।"]
  },
  // ---- gk: World & general knowledge
  {
    cat: "gk", title: "The flag that is not a rectangle",
    q: ["Nepal's national flag is made of which shapes?", "नेपाल का राष्ट्रीय झंडा किन आकृतियों से बना है?"],
    options: [["One big circle", "एक बड़े वृत्त से"], ["Four squares", "चार वर्गों से"], ["Two stacked triangles", "दो ऊपर-नीचे रखे त्रिकोणों से"]],
    answer: 2,
    why: ["Nepal's flag is made of two stacked triangles.", "नेपाल का झंडा दो ऊपर-नीचे रखे त्रिकोणों से बना है।"]
  },
  {
    cat: "gk", title: "Russia has 11 time zones",
    q: ["How many time zones does Russia stretch across?", "रूस कितने समय क्षेत्रों में फैला है?"],
    options: [["11", "11"], ["5", "5"], ["15", "15"]],
    answer: 0,
    why: ["Russia stretches across 11 time zones, the most of any country.", "रूस 11 समय क्षेत्रों में फैला है, किसी भी देश से सबसे ज़्यादा।"]
  },
  {
    cat: "gk", title: "Japan has thousands of islands",
    q: ["Japan has about 6,800 islands. About how many have people living on them?", "जापान में लगभग 6,800 द्वीप हैं। लगभग कितनों में लोग रहते हैं?"],
    options: [["About 40", "लगभग 40"], ["About 400", "लगभग 400"], ["About 4,000", "लगभग 4,000"]],
    answer: 1,
    why: ["Japan has around 6,800 islands, but only about 400 are inhabited.", "जापान में लगभग 6,800 द्वीप हैं, पर केवल लगभग 400 में लोग रहते हैं।"]
  },
  {
    cat: "gk", title: "Greenland is mostly ice",
    q: ["About how much of Greenland is covered by an ice sheet?", "ग्रीनलैंड का लगभग कितना हिस्सा बर्फ़ की चादर से ढका है?"],
    options: [["About 10 percent", "लगभग 10 प्रतिशत"], ["About 50 percent", "लगभग 50 प्रतिशत"], ["About 80 percent", "लगभग 80 प्रतिशत"]],
    answer: 2,
    why: ["About 80 percent of Greenland is covered by an ice sheet.", "ग्रीनलैंड का लगभग 80 प्रतिशत हिस्सा बर्फ़ की चादर से ढका है।"]
  }
];
