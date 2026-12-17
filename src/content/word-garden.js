// Original, small child-oriented vocabulary collection; one stated sense per entry.
// Synonyms are close in the given context, not interchangeable in every sentence.
const TL = {"curious": ["feel", 2], "brave": ["feel", 1], "calm": ["feel", 1], "kind": ["describe", 1], "tiny": ["describe", 1], "huge": ["describe", 1], "bright": ["describe", 1], "quiet": ["describe", 1], "eager": ["feel", 2], "careful": ["describe", 2], "discover": ["move", 2], "observe": ["move", 2], "gather": ["move", 2], "protect": ["move", 2], "enormous": ["describe", 3], "patient": ["feel", 3], "journey": ["place", 2], "mistake": ["school", 1]};
const word = (id, pos, meaning, hindi, near, opposite, example, exampleHi) => ({ id, pos, theme: TL[id][0], level: TL[id][1], meaning, hindi, near, opposite, example, exampleHi });
export const WORDS = [
  word('curious', 'adjective', 'wanting to know or learn more', 'जानने की इच्छा रखने वाला', ['inquisitive', 'interested'], [], 'The curious child asks how plants grow.', 'जिज्ञासु बच्चा पूछता है कि पौधे कैसे बढ़ते हैं।'),
  word('brave', 'adjective', 'ready to face something difficult or frightening', 'कठिनाई या डर का सामना करने वाला', ['courageous'], ['afraid'], 'The brave girl speaks in front of the class.', 'बहादुर लड़की कक्षा के सामने बोलती है।'),
  word('calm', 'adjective', 'peaceful and not worried or excited', 'शांत और घबराहट से दूर', ['peaceful', 'quiet'], [], 'Take a slow breath to feel calm.', 'शांत महसूस करने के लिए धीरे साँस लो।'),
  word('kind', 'adjective', 'caring about others and willing to help', 'दूसरों का ख्याल रखने और मदद करने वाला', ['caring', 'helpful'], ['unkind'], 'It is kind to share your pencils.', 'अपनी पेंसिल बाँटना दयालुता है।'),
  word('tiny', 'adjective', 'very small', 'बहुत छोटा', ['little', 'small'], ['huge'], 'A tiny seed can grow into a tree.', 'एक नन्हा बीज पेड़ बन सकता है।'),
  word('huge', 'adjective', 'very big', 'बहुत बड़ा', ['enormous', 'large'], ['tiny'], 'The elephant has huge ears.', 'हाथी के बहुत बड़े कान हैं।'),
  word('bright', 'adjective', 'giving out a lot of light', 'बहुत रोशनी वाला', ['shining', 'luminous'], ['dim'], 'The bright sun warmed the ground.', 'चमकते सूरज ने धरती को गर्म किया।'),
  word('quiet', 'adjective', 'making very little noise', 'बहुत कम आवाज़ वाला', ['silent', 'still'], ['noisy'], 'The library is quiet today.', 'आज पुस्तकालय शांत है।'),
  word('eager', 'adjective', 'excited and ready to do something', 'कुछ करने के लिए उत्सुक', ['keen', 'enthusiastic'], [], 'Aman is eager to read the new story.', 'अमन नई कहानी पढ़ने के लिए उत्सुक है।'),
  word('careful', 'adjective', 'taking care to avoid mistakes or harm', 'गलती या नुकसान से बचने के लिए सावधान', ['cautious'], ['careless'], 'Be careful when carrying a glass of water.', 'पानी का गिलास ले जाते समय सावधान रहो।'),
  word('discover', 'verb', 'to find or learn something for the first time', 'पहली बार कुछ ढूँढना या जानना', ['find', 'uncover'], [], 'We discover a small nest in the tree.', 'हम पेड़ में एक छोटा घोंसला ढूँढते हैं।'),
  word('observe', 'verb', 'to look at something carefully', 'ध्यान से देखना', ['watch', 'notice'], [], 'Observe the clouds before the rain.', 'बारिश से पहले बादलों को ध्यान से देखो।'),
  word('gather', 'verb', 'to bring things or people together', 'चीज़ों या लोगों को एक साथ लाना', ['collect', 'assemble'], ['scatter'], 'We gather dry leaves for the garden.', 'हम बगीचे के लिए सूखी पत्तियाँ इकट्ठी करते हैं।'),
  word('protect', 'verb', 'to keep someone or something safe', 'किसी को सुरक्षित रखना', ['guard', 'defend'], [], 'Trees protect the soil from heavy rain.', 'पेड़ मिट्टी को तेज़ बारिश से बचाते हैं।'),
  word('enormous', 'adjective', 'extremely large', 'बहुत विशाल', ['huge', 'very large'], ['tiny'], 'An enormous cloud covered the sky.', 'एक विशाल बादल ने आसमान ढक लिया।'),
  word('patient', 'adjective', 'able to wait without becoming upset', 'बिना परेशान हुए इंतज़ार कर सकने वाला', ['tolerant'], ['impatient'], 'Be patient while the seeds sprout.', 'बीज अंकुरित होने तक धैर्य रखो।'),
  word('journey', 'noun', 'a trip from one place to another', 'एक जगह से दूसरी जगह की यात्रा', ['trip', 'voyage'], [], 'The journey to the village took an hour.', 'गाँव की यात्रा में एक घंटा लगा।'),
  word('mistake', 'noun', 'something done or understood wrongly', 'किया या समझा हुआ गलत काम', ['error'], [], 'A mistake can help us learn.', 'गलती हमें सीखने में मदद कर सकती है।'),
];

// Graded readings: three checks each. find = stated in one sentence, think = worked out from
// clues, word = what a word means here. The same shape as READINGS_MORE in word-garden-more.js.
const q = (type, q, qHi, options, answer, why, whyHi) => ({ type, q, qHi, options, answer, why, whyHi });
export const READINGS = [
  { id: 'garden', level: 1, theme: 'nature', title: 'A tiny garden', titleHi: 'नन्हा बगीचा', sentences: ['Mina finds a tiny seed.', 'She is curious about the seed.', 'She puts it in soil and gives it water.', 'After a few days, a green shoot appears.'],
    help: 'मीना को एक नन्हा बीज मिलता है। वह उसे मिट्टी और पानी देती है। कुछ दिनों बाद अंकुर दिखता है।', words: ['tiny', 'curious'],
    qs: [
      q('find', 'What appears after a few days?', 'कुछ दिनों बाद क्या दिखाई देता है?', ['A green shoot', 'A red kite', 'A glass of milk'], 0, 'The last sentence says that a green shoot appears.', 'अंतिम वाक्य बताता है कि हरा अंकुर दिखाई देता है।'),
      q('think', 'Why does the shoot come up?', 'अंकुर क्यों निकलता है?', ['Mina forgets the seed', 'Mina plants it and gives it water', 'The seed is made of paper'], 1, 'She puts the seed in soil and waters it, and then it grows.', 'वह बीज को मिट्टी में डालकर पानी देती है, तब वह उगता है।'),
      q('word', 'Here, "tiny" means…', 'यहाँ "tiny" का अर्थ है…', ['very old', 'very bright', 'very small'], 2, 'A tiny seed is a very small seed.', 'tiny बीज यानी बहुत छोटा बीज।'),
    ] },
  { id: 'library', level: 1, theme: 'school', title: 'A quiet library', titleHi: 'शांत पुस्तकालय', sentences: ['Aman walks into the quiet library.', 'He is eager to find a book about birds.', 'He chooses a book and reads it slowly.', 'He learns that some birds build nests in trees.'],
    help: 'अमन शांत पुस्तकालय में पक्षियों की किताब पढ़ता है और घोंसलों के बारे में सीखता है।', words: ['quiet', 'eager'],
    qs: [
      q('find', 'What does Aman want to read about?', 'अमन किस बारे में पढ़ना चाहता है?', ['Boats', 'Birds', 'Buses'], 1, 'The second sentence says he wants a book about birds.', 'दूसरा वाक्य बताता है कि वह पक्षियों की किताब चाहता है।'),
      q('think', 'How does Aman feel about reading?', 'पढ़ने के बारे में अमन कैसा महसूस करता है?', ['He likes it', 'He is bored', 'He is angry'], 0, 'He is eager to find a book and reads it slowly, so he enjoys it.', 'वह किताब ढूँढने को उत्सुक है और ध्यान से पढ़ता है, इसलिए उसे पढ़ना अच्छा लगता है।'),
      q('word', 'Here, "quiet" means…', 'यहाँ "quiet" का अर्थ है…', ['full of people', 'very cold', 'with very little noise'], 2, 'A quiet library has very little noise.', 'शांत पुस्तकालय में बहुत कम आवाज़ होती है।'),
    ] },
  { id: 'rain', level: 1, theme: 'nature', title: 'Before the rain', titleHi: 'बारिश से पहले', sentences: ['Dark clouds gather above the school.', 'Ravi and his friends observe the sky.', 'They carry their books inside to protect them from the rain.', 'Then they watch the rain through the window.'],
    help: 'स्कूल के ऊपर बादल इकट्ठे होते हैं। बच्चे आसमान देखते हैं और किताबों को बारिश से बचाते हैं।', words: ['gather', 'observe', 'protect'],
    qs: [
      q('find', 'Why do they carry their books inside?', 'वे किताबें अंदर क्यों ले जाते हैं?', ['To paint them blue', 'To give them away', 'To protect them from rain'], 2, 'The third sentence says the books are moved to protect them from rain.', 'तीसरे वाक्य में किताबों को बारिश से बचाने की बात है।'),
      q('think', 'How did the children know rain was coming?', 'बच्चों को कैसे पता चला कि बारिश आने वाली है?', ['They saw dark clouds', 'They heard a bell', 'Their teacher sang'], 0, 'Dark clouds gathered, and the children looked at the sky.', 'काले बादल इकट्ठे हुए और बच्चों ने आसमान देखा।'),
      q('word', 'Here, "observe" means…', 'यहाँ "observe" का अर्थ है…', ['look at carefully', 'run away from', 'draw quickly'], 0, 'To observe the sky is to look at it carefully.', 'आसमान को observe करना यानी ध्यान से देखना।'),
    ] },
];
