// Deeper Hindi (h.*) and English (e.*) practice, classes 4-5: more rows for thin banks and new skills.
// Hindi questions in Hindi, English in English; instructions and explanations bilingual. Teacher review advised.
import { S, L, mcq, keyed, others, orderQ } from './kit.js';
import { FD } from './deep-store.js';

const en = s => L(s, s);
const hi = s => L(s, s);
const rows = s => s.trim().split('\n').map(l => l.split('|'));
// Fact row whose answer and options are the same in both languages (Hindi words, or English words).
const R = (qe, qh, a, ws, xe, xh) => [qe, qh, [a, a], ws.map(w => [w, w]), [xe, xh]];
const H = (q, a, ws, xe, xh) => R(q, q, a, ws, xe, xh);
const same = (a, b) => a.g && a.g === b.g;
const jn = (l, a, ws) => H(`"${l}" किन वर्णों से मिलकर बना है?`, a, ws, `${l} = ${a}.`, `${l} = ${a}।`);
const mt = (v, m, ws) => H(`"${v}" की मात्रा कौन-सी है?`, m, ws, `The ${v} sign: क${m}.`, `${v} की मात्रा: क${m}।`);

// ---------------------------------------------------------------- more rows for existing banks
const NK = ['व्यक्तिवाचक', 'जातिवाचक', 'भाववाचक'];
const PK = ['प्रश्नवाचक', 'निजवाचक', 'निश्चयवाचक', 'अनिश्चयवाचक', 'संबंधवाचक'];
const VK = ['गुणवाचक', 'संख्यावाचक', 'परिमाणवाचक', 'सार्वनामिक'];
const TN = ['वर्तमान काल', 'भूतकाल', 'भविष्यत् काल'];
const nounK = (w, a, odd, xe, xh) => R(`"${w}" is which kind of noun?`, `"${w}" किस प्रकार की संज्ञा है?`, a, [...NK.filter(k => k !== a), odd], xe, xh);
const pronK = (s, w, a, xe, xh) => R(`In "${s}", "${w}" is which kind of pronoun?`, `"${s}" में "${w}" किस प्रकार का सर्वनाम है?`, a, PK.filter(k => k !== a).slice(0, 3), xe, xh);
const adjK = (s, w, a, xe, xh) => R(`In "${s}", "${w}" is which kind of adjective?`, `"${s}" में "${w}" किस प्रकार का विशेषण है?`, a, VK.filter(k => k !== a), xe, xh);
const tense = (s, a, xe, xh) => R(`"${s}" Which tense?`, `"${s}" यह कौन-सा काल है?`, a, [...TN.filter(k => k !== a), 'कोई नहीं'], xe, xh);
const inS = (s, what, whatH, a, ws, xe, xh) => R(`In "${s}", which word is ${what}?`, `"${s}" में ${whatH} कौन-${whatH === 'क्रिया' ? 'सी' : 'सा'} है?`, a, ws, xe, xh);
const make = (from, kind, kindH, a, ws, xe, xh) => R(`Make ${kind} from "${from}".`, `"${from}" से ${kindH} बनाइए।`, a, ws, xe, xh);
const sd = (w, a, ws, rule) => R(`"${w}" is made of which two words?`, `"${w}" किन दो शब्दों से मिलकर बना है?`, a, ws, `${rule}: ${a} = ${w}.`, `${rule}: ${a} = ${w}।`);


// ---------------------------------------------------------------- Hindi word lists
// phrase | one word | group (words in one group are never distractors for each other)
const ANEK = rows(`
जिसका कोई आकार न हो|निराकार|y
जो दिखाई न दे|अदृश्य|y
जो कभी न मरे|अमर|x
जिसका कोई अंत न हो|अनंत|x
जो पढ़ना-लिखना न जानता हो|निरक्षर|
जो किसी का उपकार माने|कृतज्ञ|
जो किसी का उपकार न माने|कृतघ्न|
जो सप्ताह में एक बार हो|साप्ताहिक|
जो महीने में एक बार हो|मासिक|
जो हर दिन हो|दैनिक|
जो वर्ष में एक बार हो|वार्षिक|
जो सब कुछ जानता हो|सर्वज्ञ|
जो आकाश में उड़ता हो|नभचर|
जो जल में रहता हो|जलचर|
जो धरती पर रहता हो|थलचर|
जो मांस खाता हो|मांसाहारी|
जो केवल अनाज, फल और सब्ज़ी खाता हो|शाकाहारी|
जो बहुत बोलता हो|वाचाल|
जो कम बोलता हो|मितभाषी|
जो दूसरे देश का हो|विदेशी|
जिसे जीता न जा सके|अजेय|
जो आँखों के सामने हो|प्रत्यक्ष|
जो दूसरों पर दया करता हो|दयालु|
जो सदा सच बोलता हो|सत्यवादी|
जो बड़ी कठिनाई से मिले|दुर्लभ|
जहाँ पढ़ने के लिए पुस्तकें रखी जाती हैं|पुस्तकालय|`).map(([p, w, g]) => ({ p, w, g }));

// proverb | meaning | group
const LOK = rows(`
अब पछताए होत क्या जब चिड़िया चुग गई खेत|समय निकल जाने पर पछताना बेकार है|p
जैसी करनी वैसी भरनी|जैसा काम करोगे, वैसा ही फल मिलेगा|
नाच न जाने आँगन टेढ़ा|काम न आने पर बहाने बनाना|b
उल्टा चोर कोतवाल को डाँटे|दोषी व्यक्ति उल्टा दूसरों पर दोष लगाए|b
अधजल गगरी छलकत जाय|कम ज्ञान वाला अधिक दिखावा करता है|d
थोथा चना बाजे घना|गुणहीन व्यक्ति बढ़-चढ़कर बोलता है|d
बंदर क्या जाने अदरक का स्वाद|मूर्ख अच्छी चीज़ का मूल्य नहीं जानता|
दूर के ढोल सुहावने|दूर से हर चीज़ अच्छी लगती है|
एक अनार सौ बीमार|चीज़ एक है और चाहने वाले बहुत|
जिसकी लाठी उसकी भैंस|शक्तिशाली की ही बात चलती है|
ऊँट के मुँह में जीरा|ज़रूरत से बहुत कम मिलना|
घर का भेदी लंका ढाए|घर का भेद जानने वाला ही सबसे बड़ा नुकसान करता है|
आम के आम गुठलियों के दाम|एक काम से दोहरा लाभ|
बूँद-बूँद से घड़ा भरता है|थोड़ा-थोड़ा जोड़ने से बहुत हो जाता है|
जल में रहकर मगर से बैर|जिसके बीच रहना हो, उससे दुश्मनी ठीक नहीं|
मन चंगा तो कठौती में गंगा|मन साफ़ हो तो घर में ही तीर्थ है|
चोर की दाढ़ी में तिनका|दोषी व्यक्ति मन ही मन डरा रहता है|`).map(([p, m, g]) => ({ p, m, g }));

// word | prefix (उपसर्ग) | root
const UPS = rows(`
अपमान|अप|मान
अनपढ़|अन|पढ़
अज्ञान|अ|ज्ञान
सुपुत्र|सु|पुत्र
कुपुत्र|कु|पुत्र
दुर्बल|दुर्|बल
निडर|नि|डर
बेईमान|बे|ईमान
परदेश|पर|देश
प्रगति|प्र|गति
विदेश|वि|देश
उपवन|उप|वन
अनुशासन|अनु|शासन
पराजय|परा|जय
नापसंद|ना|पसंद
भरपेट|भर|पेट`);
// word | root | suffix (प्रत्यय)
const PRAT = rows(`
मिठास|मीठा|आस
बचपन|बच्चा|पन
लड़कपन|लड़का|पन
दयालु|दया|आलु
समझदार|समझ|दार
दुकानदार|दुकान|दार
धनवान|धन|वान
बलवान|बल|वान
सुंदरता|सुंदर|ता
मानवता|मानव|ता
भारतीय|भारत|ईय
लिखावट|लिख|आवट
सजावट|सज|आवट
पढ़ाई|पढ़|आई
चढ़ाई|चढ़|आई
रंगीला|रंग|ईला
दूधवाला|दूध|वाला
खिलाड़ी|खेल|आड़ी`);
const UP_ALL = [...new Set(UPS.map(x => x[1]))], PR_ALL = [...new Set(PRAT.map(x => x[2]))];

// word | meaning | partner word | partner meaning (श्रुतिसम भिन्नार्थक शब्द)
const SHRUTI = rows(`
अनल|आग|अनिल|हवा
दिन|दिवस|दीन|गरीब
कुल|वंश|कूल|किनारा
सुत|पुत्र|सूत|धागा
जलज|कमल|जलद|बादल
ओर|तरफ़|और|तथा
नीर|पानी|नीड़|घोंसला
अंश|हिस्सा|अंस|कंधा
मूल|जड़|मूल्य|कीमत
ग्रह|मंगल जैसा आकाशीय पिंड|गृह|घर
अपेक्षा|आशा|उपेक्षा|अनदेखी
हंस|एक सफ़ेद पक्षी|हँस|हँसना
प्रसाद|भगवान का भोग|प्रासाद|महल
आदि|आरंभ|आदी|आदत वाला
बहु|बहुत|बहू|बेटे की पत्नी
अन्न|अनाज|अन्य|दूसरा
अवधि|समय-सीमा|अवधी|अवध क्षेत्र की बोली`).flatMap(([a, ma, b, mb], i) => [{ w: a, m: ma, pw: b, pm: mb, i }, { w: b, m: mb, pw: a, pm: ma, i }]);

const KAHANI = [
  ['एक प्यासा कौआ पानी ढूँढ रहा था।', 'उसे एक घड़ा मिला, जिसमें थोड़ा पानी था।', 'कौए ने घड़े में एक-एक करके कंकड़ डाले।', 'पानी ऊपर आ गया और कौए ने पानी पिया।'],
  ['खरगोश और कछुए में दौड़ हुई।', 'खरगोश तेज़ दौड़ा और पेड़ के नीचे सो गया।', 'कछुआ बिना रुके चलता रहा।', 'खरगोश जागा तो कछुआ दौड़ जीत चुका था।'],
  ['मीना ने गमले में एक बीज बोया।', 'वह रोज़ उसमें पानी डालती थी।', 'कुछ दिनों बाद एक नन्हा पौधा निकला।', 'अब उस पौधे पर लाल फूल खिलते हैं।'],
  ['राजू सुबह जल्दी उठा।', 'उसने दाँत साफ़ किए और नहाया।', 'फिर उसने नाश्ता किया।', 'अंत में वह बस्ता लेकर स्कूल गया।'],
  ['एक कुत्ते को रोटी का टुकड़ा मिला।', 'पुल पार करते समय उसने पानी में अपनी परछाई देखी।', 'दूसरी रोटी छीनने के लिए वह भौंका।', 'उसकी अपनी रोटी भी पानी में गिर गई।'],
  ['चिड़िया तिनके इकट्ठे करने लगी।', 'उसने पेड़ की डाल पर घोंसला बनाया।', 'घोंसले में उसने अंडे दिए।', 'कुछ दिनों बाद अंडों से बच्चे निकले।'],
  ['आसमान में काले बादल छा गए।', 'ठंडी हवा चलने लगी।', 'फिर ज़ोर से बारिश होने लगी।', 'बारिश रुकने पर आसमान में इंद्रधनुष दिखा।'],
  ['एक शेर पेड़ के नीचे सो रहा था।', 'एक चूहे ने उसे जगा दिया, पर शेर ने उसे छोड़ दिया।', 'एक दिन शेर शिकारी के जाल में फँस गया।', 'चूहे ने जाल काटकर शेर को आज़ाद किया।'],
  ['सोनू ने गुल्लक में रोज़ एक सिक्का डाला।', 'कुछ महीनों में गुल्लक भर गई।', 'उसने गुल्लक खोलकर पैसे गिने।', 'उन पैसों से उसने नई किताबें खरीदीं।'],
  ['एक भूखी लोमड़ी ने अंगूर का गुच्छा देखा।', 'वह अंगूर पाने के लिए उछली।', 'बार-बार कोशिश करके भी वह अंगूर तक नहीं पहुँची।', 'अंत में वह बोली, "अंगूर खट्टे हैं।"'],
  ['अमन दो दिन से स्कूल नहीं आया था।', 'रीना को पता चला कि वह बीमार है।', 'शाम को रीना उससे मिलने गई।', 'उसने अमन को उस दिन का पाठ समझाया।'],
  ['स्कूल में वन-महोत्सव मनाया गया।', 'बच्चों ने मिलकर गड्ढे खोदे।', 'फिर उनमें पौधे लगाए गए।', 'अंत में सबने पौधों को पानी दिया।'],
  ['राहुल को सड़क पर एक बटुआ मिला।', 'उसमें मालिक का पता लिखा था।', 'राहुल पिता के साथ उस पते पर गया।', 'मालिक ने बटुआ पाकर राहुल को धन्यवाद दिया।'],
  ['होली के दिन बच्चे जल्दी उठे।', 'उन्होंने रंग और पिचकारियाँ निकालीं।', 'सबने मिलकर खूब रंग खेला।', 'फिर नहाकर सबने गुझिया खाई।'],
];

// ---------------------------------------------------------------- English word lists
// sentence | answer | wrong homophones
const HOMO = rows(`
I can ___ the birds singing.|hear|here
Come ___ and sit with me.|here|hear
The children packed ___ bags.|their|there, they're
Please put the box over ___.|there|their, they're
___ going to the zoo today.|They're|Their, There
I ate ___ bananas.|two|to, too
We went ___ the market.|to|two, too
This tea is ___ hot to drink.|too|to, two
There are seven days in a ___.|week|weak
After the fever, Asha felt ___.|weak|week
Please ___ a letter to Grandma.|write|right
Turn ___ at the temple.|right|write
The ___ is shining brightly.|sun|son
Mr Rao's ___ plays the flute.|son|sun
The table is made of ___.|wood|would
___ you like some water?|Would|Wood
The wind ___ the papers away.|blew|blue
The sky is clear and ___.|blue|blew
I ___ the answer!|know|no
There is ___ milk left in the jug.|no|know
Our team ___ the match.|won|one
I have only ___ pencil.|one|won
Fish live in the ___.|sea|see
I can ___ a rainbow!|see|sea
___ is my blue bag?|Where|Wear
Please ___ your raincoat today.|wear|where
Yesterday I ___ a funny story.|read|red
She tied a ___ ribbon in her hair.|red|read
Mother makes rotis with ___.|flour|flower
A rose is a beautiful ___.|flower|flour
The dog wagged its ___.|tail|tale
Grandpa told us a ___ about a king.|tale|tail
I need a new ___ of shoes.|pair|pear
A ___ is a juicy fruit.|pear|pair
Let us ___ after school.|meet|meat
There is a ___ in my sock.|hole|whole
Ravi ate the ___ cake by himself!|whole|hole`).map(([s, a, w]) => ({ s, a, w: w.split(', ') }));
const MEAN = Object.fromEntries(rows(`
hear|to listen|कानों से सुनना
here|this place|यहाँ
their|belongs to them|उनका
there|that place|वहाँ
they're|they are|वे हैं
two|the number 2|संख्या 2
to|towards|की ओर
too|also, or very|बहुत अधिक, या भी
week|seven days|सात दिन
weak|not strong|कमज़ोर
write|to put words on paper|लिखना
right|correct, or not left|सही, या दायाँ
sun|the star in our sky|सूरज
son|a boy child|बेटा
wood|part of a tree|लकड़ी
would|used to ask politely|विनम्रता से पूछने का शब्द
blew|the past of blow|blow (बहना, फूँकना) का भूतकाल
blue|a colour|नीला रंग
know|to have in your mind|जानना
no|not any|नहीं, बिल्कुल नहीं
won|the past of win|win (जीतना) का भूतकाल
one|the number 1|संख्या 1
sea|a big body of salt water|समुद्र
see|to look with your eyes|देखना
where|in which place|कहाँ
wear|to put on clothes|पहनना
read|past of read, said "red"|पढ़ा (read का भूतकाल)
red|a colour|लाल रंग
flour|powder for rotis|आटा
flower|part of a plant|फूल
tail|back part of an animal|पूँछ
tale|a story|कहानी
pair|two of a kind|जोड़ा
pear|a fruit|नाशपाती
meet|to come together|मिलना
meat|animal flesh as food|माँस
hole|an opening|छेद
whole|all of it|पूरा`).map(([w, e, h]) => [w, { e, h }]));

// word | three misspellings | tricky part
const SPELL5 = rows(`
although|allthough, althogh, altough|one l, and ends in -ough
autumn|autum, autumm, awtumn|a silent n at the end
bicycle|bicycel, bycycle, bicicle|bi + cycle: two wheels
biscuit|biscit, buscuit, biskuit|a silent u after c
building|bilding, buliding, buildng|u before i: bu-ild-ing
castle|casle, castel, cassle|a silent t, ends in -le
certain|certin, sertain, certian|starts with c, ends in -ain
chocolate|chocolet, choclate, chocolete|choc-o-late: three parts
daughter|dauter, doughter, daugther|au, then a silent gh
delicious|delicous, delishious, dilicious|ends in -cious
dictionary|dictonary, dictionery, dictionarry|dic-tion-ar-y
exercise|exercize, excercise, exersise|ex-er-cise, no c after x
guard|gaurd, gard, guared|u comes before a
guess|gess, guss, guese|a silent u, ends in double s
height|hieght, hight, heigth|e before i, then ght
holiday|holliday, holyday, holidey|one l, ends in -day
interesting|intresting, interisting, intersting|in-ter-est-ing: say every part
laugh|laf, lauf, lagh|the f sound is spelt gh
machine|mashine, machin, machene|the sh sound is spelt ch
medicine|medcine, medicin, medisine|med-i-cine
ninety|ninty, ninenty, nintey|nine keeps its e: nine-ty
piece|peice, pice, peece|a piece of pie: ie
straight|straigt, staight, streight|ends in -aight
thousand|thousend, thosand, thousund|thou-sand
address|adress, addres, adresss|double d and double s
tongue|tounge, tongeu, tung|ends in -ngue`);

// meaning | answer | parts | p (prefix) or s (suffix) | the affix | wrong words
const AFFIX = rows(`
not happy|unhappy|un + happy|p|un|dishappy, imhappy, nonhappy
not honest|dishonest|dis + honest|p|dis|unhonest, imhonest, inhonest
not possible|impossible|im + possible|p|im|unpossible, dispossible, inpossible
not correct|incorrect|in + correct|p|in|uncorrect, discorrect, imcorrect
not agree|disagree|dis + agree|p|dis|unagree, imagree, inagree
not kind|unkind|un + kind|p|un|diskind, inkind, imkind
not polite|impolite|im + polite|p|im|unpolite, dispolite, inpolite
cannot be seen|invisible|in + visible|p|in|unvisible, disvisible, imvisible
write again|rewrite|re + write|p|re|unwrite, diswrite, imwrite
fill again|refill|re + fill|p|re|unfill, disfill, imfill
not tidy|untidy|un + tidy|p|un|distidy, intidy, imtidy
full of care|careful|care + ful|s|ful|careless, carement, careness
without fear|fearless|fear + less|s|less|fearful, fearness, fearment
full of colour|colourful|colour + ful|s|ful|colourless, colourment, colourly
the quality of being kind|kindness|kind + ness|s|ness|kindful, kindment, kindless
a person who teaches|teacher|teach + er|s|er|teachment, teachful, teachness
able to be washed|washable|wash + able|s|able|washful, washness, washless
in a slow way|slowly|slow + ly|s|ly|slowful, slowment, slowless
without a home|homeless|home + less|s|less|homeful, homeness, homement
the act of moving|movement|move + ment|s|ment|moveness, moveful, moveless
full of help|helpful|help + ful|s|ful|helpless, helpment, helpness`);

// phrase | one word | Hindi meaning | group
const ONEW = rows(`
a person who writes books|author|लेखक|
a person who paints pictures|painter|चित्रकार|
a doctor who treats sick animals|vet|पशु चिकित्सक|d
a doctor who looks after teeth|dentist|दंत चिकित्सक|d
a person who flies an aeroplane|pilot|विमान चालक|
a person who repairs pipes and taps|plumber|नल का मिस्त्री|
a person who grows crops|farmer|किसान|
a person who cares for patients in a hospital|nurse|नर्स|
a person who catches fish|fisherman|मछुआरा|
a person who does magic tricks|magician|जादूगर|
a person who travels into space|astronaut|अंतरिक्ष यात्री|
a person who designs buildings|architect|वास्तुकार|
a place where books are kept for reading|library|पुस्तकालय|
a place where wild animals are kept for people to see|zoo|चिड़ियाघर|
a place where aeroplanes land and take off|airport|हवाई अड्डा|
a place where films are shown|cinema|सिनेमाघर|
a place where bread and cakes are baked|bakery|बेकरी|
a book of words and their meanings|dictionary|शब्दकोश|
an animal that eats only plants|herbivore|शाकाहारी जीव|
an animal that eats only other animals|carnivore|मांसाहारी जीव|
a period of ten years|decade|दशक|
a period of a hundred years|century|शताब्दी|
a house made of blocks of snow|igloo|बर्फ़ का घर|`);

// noun | collective noun | groups (sharing a letter = never distractors for each other)
const COLL = rows(`
sheep|flock|a
cattle|herd|a
bees|swarm|d
wolves|pack|wg
grapes|bunch|c
flowers|bouquet|c
lions|pride|
players|team|e
soldiers|army|de
people|crowd|e
ships|fleet|
sticks|bundle|c
ants|colony|d
fish|school|
singers|choir|e
thieves|gang|eg
puppies|litter|w
students|class|e`).map(([n, c, g]) => ({ n, c, g }));

// masculine | feminine
const GEND = rows(`
king|queen
prince|princess
actor|actress
lion|lioness
tiger|tigress
horse|mare
uncle|aunt
nephew|niece
husband|wife
son|daughter
grandfather|grandmother
hero|heroine
host|hostess
waiter|waitress
monk|nun
bull|cow
gentleman|lady
peacock|peahen
landlord|landlady`);
const MASC = GEND.map(x => x[0]), FEM = GEND.map(x => x[1]);


const STORY = [
  ['A lion was sleeping under a tree.', 'A little mouse ran over his face and woke him up.', 'The angry lion caught the mouse, but then let him go.', 'One day, the lion was trapped in a hunter\'s net.', 'The mouse cut the net with his teeth and set the lion free.'],
  ['A hare laughed at a slow tortoise.', 'The tortoise said, "Let us have a race."', 'The hare ran fast and then slept under a tree.', 'The tortoise kept walking without stopping.', 'When the hare woke up, the tortoise had already won.'],
  ['First, Dadi boiled water in a pan.', 'Then she added tea leaves and ginger.', 'Next, she poured in milk and sugar.', 'Finally, she strained the tea into cups.'],
  ['On the way home, Kabir heard a puppy crying.', 'It was stuck in a dry drain.', 'Kabir ran to call his father for help.', 'Together, they lifted the puppy out gently.', 'Now the puppy follows Kabir everywhere.'],
  ['In summer, the ant worked hard to collect food.', 'The grasshopper only sang and played all day.', 'When winter came, the grasshopper had nothing to eat.', 'The ant shared some food and said, "Next time, work while you can."'],
  ['Anu bought a bright yellow kite.', 'She tied the string to it carefully.', 'Her brother held the kite up while she ran.', 'Soon, the kite was flying high in the sky.'],
  ['It was Mother\'s birthday.', 'Riya and her brother made a card for her.', 'They hid the card under her pillow.', 'At night, Mother found the card and smiled.'],
  ['A hungry fox saw some grapes hanging on a vine.', 'He jumped high to reach them.', 'He tried again and again, but he could not reach them.', 'At last, he walked away saying, "Those grapes are sour."'],
  ['An ant fell into a river.', 'A dove dropped a leaf near it.', 'The ant climbed onto the leaf and reached the bank.', 'Later, a hunter aimed his arrow at the dove.', 'The ant bit his foot, and the dove flew away safely.'],
  ['Ravi put some ice cubes in a glass.', 'He left the glass on a table in the sun.', 'After some time, the ice melted.', 'Ravi learned that heat turns ice into water.'],
  ['The bell rang for lunch.', 'The children washed their hands.', 'They opened their tiffin boxes and shared food.', 'After lunch, they went back to class.'],
  ['A crow found a piece of bread.', 'A fox saw it and praised the crow\'s sweet voice.', 'The crow opened its beak to sing.', 'The bread fell, and the fox ran away with it.'],
  ['It was a hot day, and Tara felt thirsty.', 'She took her water bottle out of her bag.', 'Oh no, the bottle was empty!', 'Her friend Sam happily shared his water.'],
  ['Papa bought Dev a new football.', 'Dev and his friends played with it in the park.', 'Dev kicked it too hard, and it flew over the wall.', 'An old man threw it back, and the boys thanked him.'],
];

const order = (r, list, i, hiText) => { const k = list[i], w = hiText ? hi : en;
  return keyed(orderQ(r, L('Arrange the sentences to tell the story in order.', 'वाक्यों को सही क्रम में लगाकर कहानी बनाइए।'), k.map(w),
    L(`It begins: "${k[0]}" Each sentence follows the one before.`, `शुरुआत: "${k[0]}" हर वाक्य पिछले वाक्य के बाद आता है।`)), (hiText ? 'k' : 's') + i); };
const pickFrom = (r, list, x, n) => r.shuffle(list.filter(x)).slice(0, n);

// ---------------------------------------------------------------- new skills
export const SKILLS_NEW = [
  // ---- Hindi
  FD('h.varnamala', 4, L('Letters and matras (वर्णमाला)', 'वर्णमाला: स्वर, व्यंजन, मात्राएँ'), [], L('Vowels (स्वर) are said on their own; consonants (व्यंजन) need a vowel.', 'स्वर अपने-आप बोले जाते हैं; व्यंजन स्वर की सहायता से।')),
  S('h.anek', 5, L('One word for many words', 'अनेक शब्दों के लिए एक शब्द'), ['h.paryay'], L('Say a long phrase in one word: जो कभी न मरे = अमर.', 'लंबी बात एक शब्द में: जो कभी न मरे = अमर।'),
    r => { const it = r.pick(ANEK); return keyed(mcq(r, hi(`"${it.p}" के लिए एक शब्द कौन-सा है?`), hi(it.w), others(r, ANEK, it, 3, same).map(x => hi(x.w)),
      L(`"${it.p}" = ${it.w}.`, `"${it.p}" के लिए एक शब्द: ${it.w}।`)), it.w); }, { size: ANEK.length }),
  S('h.lokokti', 5, L('Proverbs (लोकोक्तियाँ)', 'लोकोक्तियाँ'), [], L('A proverb is a whole old saying with a life lesson.', 'लोकोक्ति एक पूरा पुराना कथन है जिसमें जीवन की सीख हो।'),
    r => { const it = r.pick(LOK), w = others(r, LOK, it, 3, same), m = r.bool(), x = L(`Meaning: ${it.m}.`, `अर्थ: ${it.m}।`);
      return keyed(m ? mcq(r, hi(`लोकोक्ति "${it.p}" का अर्थ क्या है?`), hi(it.m), w.map(o => hi(o.m)), x)
        : mcq(r, hi(`किस लोकोक्ति का अर्थ है: "${it.m}"?`), hi(it.p), w.map(o => hi(o.p)), x), (m ? 'm' : 'p') + it.p); }, { size: LOK.length * 2 }),
  S('h.upsarg', 5, L('Prefixes and suffixes (उपसर्ग, प्रत्यय)', 'उपसर्ग और प्रत्यय'), ['h.bhed'], L('A prefix (उपसर्ग) joins at the start, a suffix (प्रत्यय) at the end: अप + मान, मीठा + आस.', 'उपसर्ग शब्द के आरंभ में, प्रत्यय अंत में जुड़ता है: अप + मान, मीठा + आस।'),
    r => { const u = r.bool(), [w, b, c] = r.pick(u ? UPS : PRAT), a = u ? b : c;
      return keyed(mcq(r, hi(`"${w}" शब्द में कौन-सा ${u ? 'उपसर्ग' : 'प्रत्यय'} है?`), hi(a), pickFrom(r, u ? UP_ALL : PR_ALL, x => x !== a && !(u ? w.startsWith(x) : w.endsWith(x)), 3).map(hi),
        u ? L(`${b} + ${c} = ${w}. A prefix joins at the start.`, `${b} + ${c} = ${w}। उपसर्ग आरंभ में जुड़ता है।`) : L(`${b} + ${c} = ${w}. A suffix joins at the end.`, `${b} + ${c} = ${w}। प्रत्यय अंत में जुड़ता है।`)), (u ? 'u' : 'p') + w); }, { size: UPS.length + PRAT.length }),
  S('h.shrutisam', 5, L('Sound-alike words (श्रुतिसम शब्द)', 'श्रुतिसम भिन्नार्थक शब्द'), ['h.shuddh'], L('Some words sound alike but mean different things: अनल (आग), अनिल (हवा).', 'कुछ शब्द सुनने में मिलते-जुलते, पर अर्थ में अलग हैं: अनल (आग), अनिल (हवा)।'),
    r => { const it = r.pick(SHRUTI), o = others(r, SHRUTI, it, 2, (a, b) => a.i === b.i), m = r.bool(), x = L(`${it.w} = ${it.m}, but ${it.pw} = ${it.pm}.`, `${it.w} = ${it.m}, पर ${it.pw} = ${it.pm}।`);
      return keyed(m ? mcq(r, hi(`"${it.w}" का सही अर्थ क्या है?`), hi(it.m), [it.pm, ...o.map(y => y.m)].map(hi), x)
        : mcq(r, hi(`किस शब्द का अर्थ "${it.m}" है?`), hi(it.w), [it.pw, ...o.map(y => y.w)].map(hi), x), (m ? 'm' : 'w') + it.w); }, { size: SHRUTI.length * 2 }),
  S('h.kahani_kram', 4, L('Put the story in order', 'कहानी का क्रम'), ['h.vakya_order'], L('What happened first? फिर, उसके बाद, अंत में show the order.', 'पहले क्या हुआ? फिर, उसके बाद, अंत में क्रम बताते हैं।'),
    r => order(r, KAHANI, r.int(0, KAHANI.length - 1), 1), { size: KAHANI.length }),
  // ---- English
  S('e.homophone', 5, L('Homophones', 'समध्वनि शब्द (homophones)'), ['e.spell4'], L('Same sound, different spelling and meaning: hear (with ears), here (this place).', 'ध्वनि एक, वर्तनी और अर्थ अलग: hear (सुनना), here (यहाँ)।'),
    r => { const it = r.pick(HOMO), a = MEAN[it.a.toLowerCase()], w = it.w[0], b = MEAN[w.toLowerCase()];
      return keyed(mcq(r, en(it.s), en(it.a), it.w.map(en), L(`"${it.a}": ${a.e}. "${w}": ${b.e}.`, `"${it.a}": ${a.h}। "${w}": ${b.h}।`), { lead: L('Choose the correct word.', 'सही शब्द चुनिए।') }), it.s); }, { size: HOMO.length }),
  S('e.spell5', 5, L('Spelling: tricky words', 'वर्तनी: कठिन शब्द'), ['e.spell4'], L('Find the tricky part (a silent letter, ie or ei, a double letter) and learn it.', 'कठिन भाग पहचानिए (मूक अक्षर, ie या ei, दोहरा अक्षर) और याद कीजिए।'),
    r => { const [w, bad, t] = r.pick(SPELL5);
      return keyed({ ...mcq(r, L('Which spelling is correct?', 'कौन-सी वर्तनी सही है?'), en(w), bad.split(', ').map(en), L(`"${w}": ${t}.`, `सही वर्तनी "${w}" है। ध्यान दीजिए: ${t}।`)), say: w }, w); }, { size: SPELL5.length }),
  S('e.prefix_suffix', 5, L('Prefixes and suffixes', 'उपसर्ग और प्रत्यय (prefix, suffix)'), ['e.vocab'], L('A prefix joins at the front (un + happy), a suffix at the end (care + ful).', 'Prefix आगे जुड़ता है (un + happy), suffix अंत में (care + ful)।'),
    r => { const [m, a, parts, t, x, bad] = r.pick(AFFIX), p = t === 'p';
      return keyed(mcq(r, en(`Which word means "${m}"?`), en(a), bad.split(', ').map(en),
        p ? L(`${parts} = ${a}. "${x}" is a prefix.`, `${parts} = ${a}। "${x}" उपसर्ग (prefix) है, जो आगे जुड़ता है।`) : L(`${parts} = ${a}. "-${x}" is a suffix.`, `${parts} = ${a}। "-${x}" प्रत्यय (suffix) है, जो अंत में जुड़ता है।`)), a); }, { size: AFFIX.length }),
  S('e.one_word', 5, L('One word for many words', 'अनेक शब्दों के लिए एक शब्द (English)'), ['e.vocab'], L('"A person who writes books" is an author. Ask: who, where or what?', '"A person who writes books" = author। पूछिए: कौन, कहाँ या क्या?'),
    r => { const it = r.pick(ONEW); return keyed(mcq(r, en(`What is one word for "${it[0]}"?`), en(it[1]), others(r, ONEW, it, 3, (a, b) => a[3] && a[3] === b[3]).map(x => en(x[1])),
      L(`"${it[0]}" = ${it[1]}.`, `"${it[0]}" = ${it[1]} (${it[2]})।`)), it[1]); }, { size: ONEW.length }),
  S('e.collective', 4, L('Collective nouns', 'समूहवाचक संज्ञा (collective nouns)'), [], L('A collective noun names a group: a flock of sheep, a swarm of bees.', 'Collective noun समूह का नाम है: a flock of sheep, a swarm of bees।'),
    r => { const it = r.pick(COLL); return keyed(mcq(r, en(`a ___ of ${it.n}`), en(it.c), others(r, COLL, it, 3, (x, y) => [...x.g].some(c => y.g.includes(c))).map(x => en(x.c)),
      L(`We say "a ${it.c} of ${it.n}".`, `हम "a ${it.c} of ${it.n}" कहते हैं।`), { lead: L('Choose the collective noun.', 'समूहवाचक संज्ञा चुनिए।') }), it.n); }, { size: COLL.length }),
  S('e.gender', 4, L('Masculine and feminine', 'पुल्लिंग और स्त्रीलिंग (gender)'), [], L('Some feminine words add -ess (actor, actress); some are new words (king, queen).', 'कुछ स्त्रीलिंग शब्दों में -ess लगता है (actor, actress); कुछ अलग होते हैं (king, queen)।'),
    r => { const [m, f] = r.pick(GEND), x = L(`${m} (masculine), ${f} (feminine).`, `${m} पुल्लिंग, ${f} स्त्रीलिंग।`);
      if (r.bool()) return keyed(mcq(r, L(`What is the feminine of "${m}"?`, `"${m}" का स्त्रीलिंग क्या है?`), en(f), [...(m.endsWith('e') || m + 'ess' === f ? [] : [m + 'ess']), ...r.shuffle(FEM.filter(y => y !== f))].map(en), x), 'f' + m);
      return keyed(mcq(r, L(`What is the masculine of "${f}"?`, `"${f}" का पुल्लिंग क्या है?`), en(m), r.shuffle(MASC.filter(y => y !== m)).map(en), x), 'm' + f); }, { size: GEND.length * 2 }),
  FD('e.riddle_vocab', 4, L('Word riddles', 'शब्द पहेलियाँ (riddles)'), [], L('Riddles use a second meaning: a clock has "hands", a needle has an "eye".', 'पहेलियाँ दूसरा अर्थ लेती हैं: घड़ी के "hands", सुई की "eye"।')),
  S('e.story_order', 5, L('Put the story in order', 'कहानी का क्रम (English)'), ['e.order_sent'], L('Find the beginning. first, then, one day, at last show the order.', 'पहले शुरुआत खोजिए। first, then, one day, at last क्रम बताते हैं।'),
    r => order(r, STORY, r.int(0, STORY.length - 1), 0), { size: STORY.length }),
];

// ---------------------------------------------------------------- lesson cards
const LS = (re, rh, te, th) => ({ rule: L(re, rh), trap: L(te, th) });
export const LESSONS_NEW = {
  'h.varnamala': LS('क्ष, त्र, ज्ञ, श्र are joined consonants.', 'क्ष, त्र, ज्ञ, श्र संयुक्त व्यंजन हैं।', 'य and व sound soft, but they are consonants.', 'य और व कोमल लगते हैं, पर व्यंजन हैं।'),
  'h.anek': LS('Find the key idea: न often gives अ- or नि- (अमर, निराकार).', 'मुख्य भाव देखिए: न से प्रायः अ- या नि- (अमर, निराकार)।', 'कृतज्ञ thanks you; कृतघ्न forgets your help.', 'कृतज्ञ उपकार मानता है; कृतघ्न भूल जाता है।'),
  'h.lokokti': LS('A proverb is a full saying with a lesson: जैसी करनी वैसी भरनी.', 'लोकोक्ति सीख देने वाला पूरा कथन है: जैसी करनी वैसी भरनी।', '"ऊँट के मुँह में जीरा" is not about camels: it means far too little.', '"ऊँट के मुँह में जीरा" ऊँट की बात नहीं: बहुत कम मिलना।'),
  'h.upsarg': LS('उपसर्ग comes first (अप + मान), प्रत्यय last (मीठा + आस).', 'उपसर्ग पहले (अप + मान), प्रत्यय अंत में (मीठा + आस)।', 'In अनपढ़ the prefix is अन, not अ.', 'अनपढ़ में उपसर्ग अन है, केवल अ नहीं।'),
  'h.shrutisam': LS('दिन (day) and दीन (poor) differ only in ि and ी.', 'दिन और दीन में केवल ि और ी का अंतर है।', 'हंस is a bird; हँस (moon-dot) is to laugh.', 'हंस पक्षी है; हँस (चंद्रबिंदु) हँसना है।'),
  'h.kahani_kram': LS('Find the first sentence, then ask "what next?"', 'पहला वाक्य खोजिए, फिर पूछिए: "इसके बाद?"', 'A sentence with फिर or अंत में is never first.', 'फिर या अंत में वाला वाक्य पहला नहीं होता।'),
  'e.homophone': LS('there (place), their (belongs to them), they\'re (they are).', 'there (वहाँ), their (उनका), they\'re (वे हैं)।', '"to bananas" is wrong: the number is two.', '"to bananas" गलत है: संख्या two है।'),
  'e.spell5': LS('Split the word: au-tumn has a silent n.', 'शब्द तोड़िए: au-tumn में n मूक है।', 'piece is ie, but height is ei.', 'piece में ie, पर height में ei है।'),
  'e.prefix_suffix': LS('un-, dis-, im-, in- make opposites; -ful = full of, -less = without.', 'un-, dis-, im-, in- उलटा अर्थ; -ful = भरा हुआ, -less = बिना।', 'careful and careless are opposites.', 'careful और careless उलटे हैं।'),
  'e.one_word': LS('Ask: a person, a place or a thing?', 'पूछिए: व्यक्ति, स्थान या वस्तु?', 'herbivore eats plants (herb), carnivore eats meat.', 'herbivore पौधे (herb) खाता है, carnivore मांस।'),
  'e.collective': LS('Learn pairs: a flock of sheep, a swarm of bees.', 'जोड़ियाँ याद कीजिए: a flock of sheep, a swarm of bees।', 'A "school" of fish is not a building!', 'A "school" of fish कोई इमारत नहीं, मछलियों का झुंड है!'),
  'e.gender': LS('lion, lioness; but horse, mare.', 'lion, lioness; पर horse, mare।', 'There is no "horsess": learn special pairs.', '"horsess" नहीं होता: विशेष जोड़ियाँ याद कीजिए।'),
  'e.riddle_vocab': LS('Think of the second meaning of a word.', 'शब्द का दूसरा अर्थ सोचिए।', 'The answer must fit every clue.', 'उत्तर हर संकेत पर ठीक बैठना चाहिए।'),
  'e.story_order': LS('Beginning, then problem, then ending.', 'शुरुआत, फिर समस्या, फिर अंत।', '"He" or "she" needs the name in an earlier sentence.', '"he" या "she" से पहले नाम वाला वाक्य आता है।'),
};
