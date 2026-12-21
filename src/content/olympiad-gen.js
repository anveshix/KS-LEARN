// All questions are original. Four distinct choices and a single keyed answer.
import { L } from '../core/i18n.js';
import { rng } from '../core/rng.js';
import { TOPICS } from './olympiad-bank.js';

export function olympiadQuestion(subskill, seed = 1, tier = 1, growth = 0) {
  const meta = TOPICS[subskill]; if (!meta) return null;
  const r = rng(seed), level = Math.max(1, Math.min(5, Math.round(tier))), nudge = Math.max(0, Math.min(20, Math.floor(growth / 5)));
  let prompt, hints, explanation, options, visual = null;
  const choose = (right, wrong) => { options = [right, ...wrong].map((x, i) => ({ text: typeof x === 'object' ? x : L(String(x)), correct: i === 0 })); };
  if (subskill === 'number_series') {
    const start = r.int(2, 10 + level * 3 + nudge), step = r.int(2, 3 + level);
    const a = start + 4 * step;
    prompt = L(`What comes next? ${start}, ${start + step}, ${start + 2 * step}, ${start + 3 * step}, ?`, `अगली संख्या क्या होगी? ${start}, ${start + step}, ${start + 2 * step}, ${start + 3 * step}, ?`);
    hints = [L('Find the difference between neighbours.', 'पास की संख्याओं का अंतर देखो।'), L(`Add ${step} each time.`, `हर बार ${step} जोड़ो।`)];
    explanation = L(`The pattern adds ${step}, so the answer is ${a}.`, `हर बार ${step} जोड़ने पर उत्तर ${a} है।`);
    choose(a, [a + step, a - 1, a + 1]);
  } else if (subskill === 'odd_one_out') {
    const start = 2 * r.int(2, 8 + level + nudge), odd = start + 3;
    prompt = L(`Which number is the only odd number: ${start}, ${start + 2}, ${odd}, ${start + 4}?`, `कौन-सी संख्या अकेली विषम संख्या है: ${start}, ${start + 2}, ${odd}, ${start + 4}?`);
    hints = [L('Even numbers can be split into pairs with none left over.', 'सम संख्या के पूरे जोड़े बनते हैं।'), L('Look at the last digit.', 'इकाई का अंक देखो।')];
    explanation = L(`${odd} is odd; the other three numbers are even.`, `${odd} विषम है; बाकी तीन सम हैं।`);
    choose(odd, [start, start + 2, start + 4]);
  } else if (subskill === 'mirror_image') {
    const left = r.bool(), arrow = left ? '←' : '→', mirror = left ? '→' : '←';
    visual = [arrow, '?'];
    prompt = L(`A vertical mirror swaps left and right. Which arrow is the mirror image of ${arrow}?`, `सीधा दर्पण बायाँ और दायाँ बदलता है। ${arrow} का दर्पण प्रतिबिंब कौन-सा तीर है?`);
    hints = [L('The mirror reverses left and right.', 'दर्पण बायाँ और दायाँ उलटता है।'), L('The arrow stays horizontal.', 'तीर क्षैतिज ही रहता है।')];
    explanation = L(`${arrow} becomes ${mirror} in a vertical mirror.`, `सीधे दर्पण में ${arrow}, ${mirror} बनता है।`);
    choose(mirror, [arrow, '↑', '↓']);
  } else if (subskill === 'shape_pattern') {
    const pairs = [['▲', '●'], ['■', '★'], ['◆', '▲']], [a, b] = r.pick(pairs);
    visual = [a, b, a, b, '?'];
    prompt = L(`Complete the alternating pattern: ${a} ${b} ${a} ${b} ?`, `बारी-बारी आने वाला क्रम पूरा करो: ${a} ${b} ${a} ${b} ?`);
    hints = [L('Look for the repeating pair.', 'दोहराई जाने वाली जोड़ी देखो।'), L(`After ${b}, the pair starts again.`, `${b} के बाद जोड़ी फिर शुरू होती है।`)];
    explanation = L(`${a} and ${b} repeat, so ${a} is next.`, `${a} और ${b} दोहरते हैं, इसलिए अगली आकृति ${a} है।`);
    choose(a, [b, '✚', '⬟']);
  } else if (subskill === 'place_value') {
    const hundreds = r.int(1, 8), tens = r.int(0, 9), ones = r.int(0, 9), number = 100 * hundreds + 10 * tens + ones;
    prompt = L(`What is the value of the hundreds digit in ${number}?`, `${number} में सैकड़े के अंक का मान क्या है?`);
    hints = [L('The hundreds place is the third digit from the right.', 'दाईं ओर से तीसरा अंक सैकड़े का स्थान है।'), L(`The hundreds digit is ${hundreds}.`, `सैकड़े का अंक ${hundreds} है।`)];
    explanation = L(`${hundreds} hundreds = ${hundreds * 100}.`, `${hundreds} सैकड़े = ${hundreds * 100}।`);
    choose(hundreds * 100, [hundreds * 10, hundreds, (hundreds + 1) * 100]);
  } else if (subskill === 'word_problem_ratio') {
    const groups = r.int(2, 3 + level), each = r.int(3, 6 + level + nudge), total = groups * each;
    prompt = L(`${total} marbles are shared equally among ${groups} children. How many does each child get?`, `${total} कंचे ${groups} बच्चों में बराबर बाँटे गए। हर बच्चे को कितने मिलेंगे?`);
    hints = [L('Equal sharing means dividing.', 'बराबर बाँटने के लिए भाग करो।'), L(`Find ${total} ÷ ${groups}.`, `${total} ÷ ${groups} निकालो।`)];
    explanation = L(`${total} ÷ ${groups} = ${each}.`, `${total} ÷ ${groups} = ${each}।`);
    choose(each, [each + 1, each - 1, each + 2]);
  } else if (subskill === 'data_reading') {
    const first = r.int(4, 9 + nudge), diff = r.int(3, 5 + level), last = first + diff, middle = first + 1;
    prompt = L(`Books read: Asha ${first}, Bina ${middle}, Chintu ${last}. How many more books did Chintu read than Asha?`, `पढ़ी किताबें: आशा ${first}, बीना ${middle}, चिंटू ${last}। चिंटू ने आशा से कितनी अधिक किताबें पढ़ीं?`);
    hints = [L('Compare Chintu with Asha, not Bina.', 'चिंटू की तुलना आशा से करो, बीना से नहीं।'), L('Subtract Asha’s number from Chintu’s number.', 'चिंटू की संख्या से आशा की संख्या घटाओ।')];
    explanation = L(`${last} − ${first} = ${diff}.`, `${last} − ${first} = ${diff}।`);
    choose(diff, [diff - 1, diff + 1, diff + 2]);
  } else if (subskill === 'equal_groups') {
    const groups = r.int(2, 3 + level), each = r.int(3, 6 + level + nudge), a = groups * each;
    prompt = L(`${groups} boxes have ${each} pencils each. How many pencils altogether?`, `${groups} डिब्बों में हर एक में ${each} पेंसिल हैं। कुल कितनी पेंसिल हैं?`);
    hints = [L('Add equal groups or multiply.', 'समान समूह जोड़ो या गुणा करो।'), L(`There are ${groups} groups of ${each}.`, `${each} के ${groups} समूह हैं।`)];
    explanation = L(`${groups} × ${each} = ${a}.`, `${groups} × ${each} = ${a}।`);
    choose(a, [a + each, a - each, a + 1]);
  } else if (subskill === 'perimeter') {
    const a = r.int(4, 8 + level), b = a + r.int(2, 3 + level), answer = 2 * (a + b);
    prompt = L(`A rectangle is ${a} cm wide and ${b} cm long. What is its perimeter in cm?`, `एक आयत की चौड़ाई ${a} सेमी और लंबाई ${b} सेमी है। उसका परिमाप कितने सेमी है?`);
    hints = [L('Perimeter is the distance around all four sides.', 'परिमाप चारों भुजाओं की कुल लंबाई है।'), L('Add length and width twice.', 'लंबाई और चौड़ाई दो-दो बार जोड़ो।')];
    explanation = L(`${a} + ${b} + ${a} + ${b} = ${answer} cm.`, `${a} + ${b} + ${a} + ${b} = ${answer} सेमी।`);
    choose(answer, [a + b, answer + 2, answer - 2]);
  } else if (subskill === 'plant_needs') {
    const water = r.bool();
    prompt = water ? L('Two similar plants get equal light. One gets water and the other does not. What is being tested?', 'दो समान पौधों को बराबर प्रकाश मिलता है। एक को पानी मिलता है, दूसरे को नहीं। किसका प्रभाव जाँचा जा रहा है?') : L('Two similar plants get equal water. One gets light and the other stays in darkness. What is being tested?', 'दो समान पौधों को बराबर पानी मिलता है। एक को प्रकाश मिलता है और दूसरा अँधेरे में रहता है। किसका प्रभाव जाँचा जा रहा है?');
    hints = [L('Find what was changed.', 'देखो किस चीज़ को बदला गया है।'), water ? L('Both get the same light.', 'दोनों को बराबर प्रकाश मिला है।') : L('Both get the same water.', 'दोनों को बराबर पानी मिला है।')];
    explanation = water ? L('Only water changed, so the investigation tests water.', 'केवल पानी बदला गया है, इसलिए पानी का प्रभाव जाँचा गया।') : L('Only light changed, so the investigation tests light.', 'केवल प्रकाश बदला गया है, इसलिए प्रकाश का प्रभाव जाँचा गया।');
    choose(water ? L('Water', 'पानी') : L('Light', 'प्रकाश'), [water ? L('Light', 'प्रकाश') : L('Water', 'पानी'), L('Pot size', 'गमले का आकार'), L('Soil type', 'मिट्टी का प्रकार')]);
  } else if (subskill === 'shadows') {
    const near = r.bool();
    prompt = near ? L('A toy between a torch and a wall moves closer to the torch. What usually happens to its shadow on the wall?', 'टॉर्च और दीवार के बीच खिलौना टॉर्च के पास जाता है। दीवार पर उसकी परछाईं आम तौर पर कैसी होगी?') : L('A toy between a torch and a wall moves closer to the wall. What usually happens to its shadow on the wall?', 'टॉर्च और दीवार के बीच खिलौना दीवार के पास जाता है। दीवार पर उसकी परछाईं आम तौर पर कैसी होगी?');
    hints = [L('Think about how much light the toy blocks.', 'सोचो खिलौना कितना प्रकाश रोकता है।'), L('The blocked cone of light spreads as it travels.', 'रुकी हुई रोशनी का क्षेत्र आगे फैलता है।')];
    explanation = near ? L('Near the torch, the blocked light spreads wider before reaching the wall, making a larger shadow.', 'टॉर्च के पास रुकी रोशनी दीवार तक अधिक फैलती है, इसलिए परछाईं बड़ी होती है।') : L('Near the wall, there is less distance for the blocked light to spread, making a smaller shadow.', 'दीवार के पास रुकी रोशनी को फैलने की दूरी कम मिलती है, इसलिए परछाईं छोटी होती है।');
    choose(near ? L('It gets larger', 'बड़ी होती है') : L('It gets smaller', 'छोटी होती है'), [near ? L('It gets smaller', 'छोटी होती है') : L('It gets larger', 'बड़ी होती है'), L('It disappears', 'गायब हो जाती है'), L('It becomes a sound', 'आवाज़ बन जाती है')]);
  } else if (subskill === 'reading_inference') {
    const rain = r.bool();
    prompt = rain ? L('Ria saw dark clouds. She carried an umbrella to school. Why did she take it?', 'रिया ने काले बादल देखे। वह स्कूल छाता लेकर गई। उसने छाता क्यों लिया?') : L('Aman filled a bottle before playing outside on a hot day. Why did he take it?', 'गर्मी के दिन बाहर खेलने से पहले अमन ने बोतल भरी। वह उसे क्यों ले गया?');
    hints = [L('Use the clue in the first sentence.', 'पहले वाक्य का संकेत देखो।'), rain ? L('An umbrella helps when it rains.', 'बारिश में छाता काम आता है।') : L('A water bottle helps when you are thirsty.', 'प्यास लगने पर पानी की बोतल काम आती है।')];
    explanation = rain ? L('Dark clouds suggest rain, so Ria prepared for it.', 'काले बादल बारिश का संकेत हैं, इसलिए रिया ने तैयारी की।') : L('It is hot and he is playing, so he may need water.', 'गर्मी है और वह खेल रहा है, इसलिए उसे पानी की ज़रूरत हो सकती है।');
    choose(rain ? L('She thought it might rain', 'उसे लगा बारिश हो सकती है') : L('He might get thirsty', 'उसे प्यास लग सकती है'), [L('To plant a tree', 'पेड़ लगाने के लिए'), L('To find lost books', 'खोई किताबें ढूँढने के लिए'), L('To play music', 'संगीत बजाने के लिए')]);
  } else {
    const tiny = r.bool();
    prompt = tiny ? L('In “The tiny seed became a plant,” what does tiny mean?', '“नन्हा बीज पौधा बना” में नन्हा का क्या अर्थ है?') : L('In “The enormous tree gave shade,” what does enormous mean?', '“विशाल पेड़ ने छाया दी” में विशाल का क्या अर्थ है?');
    hints = [L('Think of the size described.', 'बताए गए आकार के बारे में सोचो।'), tiny ? L('Tiny is the opposite of very large.', 'नन्हा, बहुत बड़े का उल्टा है।') : L('Enormous is the opposite of very small.', 'विशाल, बहुत छोटे का उल्टा है।')];
    explanation = tiny ? L('Tiny means very small.', 'नन्हा का अर्थ बहुत छोटा है।') : L('Enormous means very large.', 'विशाल का अर्थ बहुत बड़ा है।');
    choose(tiny ? L('Very small', 'बहुत छोटा') : L('Very large', 'बहुत बड़ा'), [L('Very loud', 'बहुत तेज़ आवाज़ वाला'), L('Very heavy', 'बहुत भारी'), L('Very old', 'बहुत पुराना')]);
  }
  const shuffled = r.shuffle(options);
  return { domain: meta.domain, subskill, tier: level, targetTimeSec: subskill === 'perimeter' ? 75 : 60,
    hintSteps: hints, explanation, examTag: meta.exams, prompt, visual, options: shuffled.map(x => x.text), answer: shuffled.findIndex(x => x.correct) };
}
