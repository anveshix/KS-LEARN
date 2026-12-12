// Deeper class 4-5 practice: Maths (m.*), Reasoning (l.*), Coding (c.*). All generated; every answer is computed.
import { S, L, num, text, mcq, traps, orderQ, fmt } from './kit.js';

const NM = [['Riya', 'रिया'], ['Aman', 'अमन'], ['Kabir', 'कबीर'], ['Meena', 'मीना'], ['Ravi', 'रवि'], ['Zoya', 'ज़ोया'], ['Arjun', 'अर्जुन'], ['Isha', 'ईशा']];
const nmL = p => L(p[0], p[1]);
const M = s => L(s + '.', s + '।');                       // a worked line that reads the same in both languages
const rs = p => (p % 100 ? `₹${(p / 100).toFixed(2)}` : `₹${fmt(p / 100)}`); // p in paise
const ord = n => n + ((n % 100 > 10 && n % 100 < 14) ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
const DAYS = [['Monday', 'सोमवार'], ['Tuesday', 'मंगलवार'], ['Wednesday', 'बुधवार'], ['Thursday', 'गुरुवार'], ['Friday', 'शुक्रवार'], ['Saturday', 'शनिवार'], ['Sunday', 'रविवार']];
const D = i => DAYS[(i % 7 + 7) % 7], dayL = i => L(D(i)[0], D(i)[1]);
const dayQ = (r, P, ans, near, ex) => mcq(r, P, dayL(ans), [...near.map(w => ({ t: dayL(w), m: 'day_count' })), ...r.shuffle([1, 2, 3, 4, 5, 6]).map(k => dayL(ans + k))], ex);
const MON = [['January', 'जनवरी', 31], ['February', 'फ़रवरी', 28], ['March', 'मार्च', 31], ['April', 'अप्रैल', 30], ['May', 'मई', 31], ['June', 'जून', 30], ['July', 'जुलाई', 31], ['August', 'अगस्त', 31], ['September', 'सितंबर', 30], ['October', 'अक्टूबर', 31], ['November', 'नवंबर', 30], ['December', 'दिसंबर', 31]];
const PRINTS = L('What does this program print?', 'यह प्रोग्राम क्या प्रिंट करेगा?');
const r10 = x => Math.round(x / 10) * 10, r100 = x => Math.round(x / 100) * 100;

export const MISC_NEW = {
  unit_factor: L('1 m = 100 cm, but 1 km = 1000 m, 1 kg = 1000 g, 1 L = 1000 mL.', '1 मी = 100 सेमी, पर 1 किमी = 1000 मी, 1 किग्रा = 1000 ग्रा, 1 ली = 1000 मिली।'),
  op_choice: L('Equal groups together: multiply. Sharing: divide.', 'बराबर समूह मिलाना: गुणा। बाँटना: भाग।'),
  picto_key: L('Each symbol stands for the key number.', 'हर चिह्न कुंजी की संख्या के बराबर है।'),
  count_ends: L('Both end days count: add 1.', 'दोनों सिरों के दिन गिनिए: 1 जोड़िए।'),
  face_edge: L('Faces are flat, edges are lines, corners are points.', 'फलक सपाट, किनारे रेखाएँ, कोने बिंदु हैं।'),
  flat_solid: L('A circle is flat; a ball is a solid sphere.', 'वृत्त सपाट है; गेंद ठोस गोला है।'),
  pattern_share: L('Neighbours share sticks, so each new shape adds fewer.', 'पास की आकृतियाँ तीलियाँ बाँटती हैं।'),
  off_by_one: L('Count both ends: 3 to 7 is 5 numbers.', 'दोनों सिरे गिनिए: 3 से 7 तक 5 संख्याएँ।'),
  angle_type: L('Acute < 90° < obtuse < 180° (straight).', 'न्यून < 90° < अधिक < 180° (ऋजु)।'),
  clock_30: L('Each hour gap on a clock is 30°.', 'घड़ी पर हर घंटे का अंतराल 30° है।'),
  volume_layers: L('Count one layer, then multiply by the layers.', 'एक परत गिनिए, फिर परतों से गुणा कीजिए।'),
  symmetry_lines: L('A line of symmetry folds a shape into matching halves.', 'सममित रेखा आकृति को मिलते आधों में मोड़ती है।'),
  roman_rule: L('Smaller before bigger is subtracted: IX = 9, XL = 40.', 'बड़े से पहले छोटा घटता है: IX = 9, XL = 40।'),
  rule_all: L('The rule must work for every pair or row.', 'नियम हर जोड़े या पंक्ति पर लागू होना चाहिए।'),
  rank_count: L('Total = front + back − 1: one person is counted twice.', 'कुल = आगे से + पीछे से − 1: एक व्यक्ति दो बार गिना गया।'),
  alpha_gap: L('Number the letters and count the jumps exactly.', 'अक्षरों को क्रमांक देकर छलाँग ठीक गिनिए।'),
  chain_order: L('Line up all the names before answering.', 'उत्तर से पहले सब नाम क्रम में लगाइए।'),
  mirror_clock: L('Mirror time = 11:60 − real time.', 'दर्पण का समय = 11:60 − असली समय।'),
  day_count: L('Start counting on the next day.', 'अगले दिन से गिनना शुरू कीजिए।'),
  nested_loop: L('Loops inside loops multiply.', 'लूप के अंदर लूप: गुणा कीजिए।'),
  turn_360: L('Turn 360 ÷ sides, not the inside angle.', '360 ÷ भुजाएँ मुड़िए, अंदर का कोण नहीं।'),
  event_match: L('Only the matching "when" script runs.', 'केवल मेल खाती "when" स्क्रिप्ट चलती है।'),
};

const UN = [{ b: ['m', 'मी'], s: ['cm', 'सेमी'], f: 100, c: ['A ribbon is', 'एक रिबन की लंबाई'], e: ' long', h: 'है' }, { b: ['km', 'किमी'], s: ['m', 'मी'], f: 1000, c: ['The walk to the station is', 'स्टेशन तक की दूरी'], e: '', h: 'है' },
  { b: ['kg', 'किग्रा'], s: ['g', 'ग्रा'], f: 1000, c: ['A bag of rice weighs', 'चावल के थैले का भार'], e: '', h: 'है' }, { b: ['L', 'ली'], s: ['mL', 'मिली'], f: 1000, c: ['A jug holds', 'एक जग में'], e: ' of milk', h: 'दूध आता है' }];
const both = (u, B, s) => L(`${B} ${u.b[0]} ${s} ${u.s[0]}`, `${B} ${u.b[1]} ${s} ${u.s[1]}`);
const SOL = [['cube', 'घन', 6, 12, 8], ['cuboid', 'घनाभ', 6, 12, 8], ['square pyramid', 'वर्ग पिरामिड', 5, 8, 5], ['triangular prism', 'त्रिभुजाकार प्रिज़्म', 5, 9, 6]];
const PART = [['faces', 'फलक'], ['edges', 'किनारे'], ['corners', 'कोने']];
const SOLID5 = [['cube', 'घन', 'square', 'वर्ग'], ['cuboid', 'घनाभ', 'rectangle', 'आयत'], ['sphere', 'गोला', 'circle', 'वृत्त'], ['cone', 'शंकु', 'triangle', 'त्रिभुज'], ['cylinder', 'बेलन', 'circle', 'वृत्त']];
const OBJ = [['A dice', 'पासे', 0], ['A brick', 'ईंट', 1], ['A matchbox', 'माचिस की डिब्बी', 1], ['A laddoo', 'लड्डू', 2], ['A cricket ball', 'क्रिकेट की गेंद', 2], ['A birthday cap', 'जन्मदिन की टोपी', 3], ['An ice-cream cone', 'आइसक्रीम कोन', 3], ['A gas cylinder', 'गैस सिलेंडर', 4]];
const CURVED = [['cylinder', 'बेलन', 2, 0], ['cone', 'शंकु', 1, 1], ['sphere', 'गोले', 0, 0]];
const PIC = [['mangoes picked', 'तोड़े गए आम', 'mangoes', 'आम'], ['runs scored', 'बनाए गए रन', 'runs', 'रन'], ['books read', 'पढ़ी गई किताबें', 'books', 'किताबें'], ['trees planted', 'लगाए गए पेड़', 'trees', 'पेड़']];
const RT = ['', 'X', 'XX', 'XXX', 'XL', 'L', 'LX', 'LXX', 'LXXX', 'XC', 'C'], RU = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
const roman = n => RT[Math.floor(n / 10)] + RU[n % 10];
const addAll = s => s.split('').reduce((a, c) => a + { I: 1, V: 5, X: 10, L: 50, C: 100 }[c], 0);   // reading without the subtract rule
const naive = n => ['', 'X', 'XX', 'XXX', 'XXXX', 'L', 'LX', 'LXX', 'LXXX', 'LXXXX'][Math.floor(n / 10)] + ['', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'VIIII'][n % 10];
const SYM_YES = 'ABCDEHIKMOTUVWXY'.split(''), SYM_NO = 'FGJLNPQRSZ'.split('');
const SYMSH = [['square', 'वर्ग', 4, 4], ['rectangle', 'आयत', 2, 4], ['equilateral triangle', 'समबाहु त्रिभुज', 3, 3], ['isosceles triangle', 'समद्विबाहु त्रिभुज', 1, 3], ['regular hexagon', 'सम षट्भुज', 6, 6],
  ['regular pentagon', 'सम पंचभुज', 5, 5], ['parallelogram (not a rectangle)', 'समांतर चतुर्भुज (आयत नहीं)', 0, 4], ['kite', 'पतंग आकृति', 1, 4], ['semicircle', 'अर्धवृत्त', 1, 0]];

export const SKILLS_NEW = [
  // ---------------- Maths, class 4 ----------------
  S('m.money', 4, L('Money: bills and change', 'पैसा: बिल और बाकी पैसे'), ['m.add3', 'm.sub3'],
    L('Bill: add the costs. Change: money given − bill.', 'बिल: दाम जोड़िए। बाकी पैसे: दिए पैसे − बिल।'),
    r => {
      const [n, nh] = r.pick(NM);
      if (r.bool()) {
        const note = r.pick([50, 100, 200, 500]), R = r.int(Math.ceil(note * 0.3), note - 1), P = r.pick([0, 50, 50]), cost = R * 100 + P, ch = note * 100 - cost;
        const [it, ih] = r.pick([['a cricket ball', 'एक क्रिकेट बॉल'], ['a storybook', 'एक कहानी की किताब'], ['a box of mangoes', 'आमों की एक पेटी'], ['a geometry box', 'एक ज्यामिति बॉक्स']]);
        return num(L(`${n} buys ${it} for ${rs(cost)} and pays with a ₹${note} note. How much change (in ₹) should ${n} get?`, `${ih} का दाम ${rs(cost)} है। ${nh} ने ₹${note} का नोट दिया। ${nh} को कितने रुपये वापस मिलेंगे?`), ch / 100,
          M(`₹${note} − ${rs(cost)} = ${rs(ch)}`), { traps: traps(P && { v: note - R + 0.5, m: 'borrow' }) });
      }
      {
        const A = r.pick([['notebooks', 'कॉपियाँ', 'की'], ['pencils', 'पेंसिलें', 'की']]), B = r.pick([['samosas', 'समोसे', 'का'], ['bananas', 'केले', 'का'], ['pens', 'पेन', 'का']]);
        const q1 = r.int(2, 6), q2 = r.int(2, 8), a = r.int(12, 45), b = r.int(4, 15), tot = q1 * a + q2 * b;
        return num(L(`${n}'s shopping: ${q1} ${A[0]} at ₹${a} each and ${q2} ${B[0]} at ₹${b} each. What is the total bill (in ₹)?`, `${nh} की खरीदारी: ${q1} ${A[1]}, हर एक ₹${a} ${A[2]}, और ${q2} ${B[1]}, हर एक ₹${b} ${B[2]}। कुल बिल कितने रुपये का है?`), tot,
          M(`${q1} × ₹${a} + ${q2} × ₹${b} = ₹${q1 * a} + ₹${q2 * b} = ₹${fmt(tot)}`), { traps: traps({ v: a + b, m: 'op_choice' }, { v: q1 * a + b, m: 'op_choice' }) });
      }
    }),
  S('m.measure', 4, L('Changing units of length, weight and capacity', 'लंबाई, भार और धारिता की इकाई बदलना'), ['m.mul1'],
    L('Big unit to small unit: multiply. Small to big: divide.', 'बड़ी से छोटी इकाई: गुणा। छोटी से बड़ी: भाग।'),
    r => {
      const u = r.pick(UN), B = r.int(1, 9);
      if (r.bool()) { const s = r.int(1, u.f - 1), tot = B * u.f + s;
        return num(L(`${u.c[0]} ${B} ${u.b[0]} ${s} ${u.s[0]}${u.e}. How much is that in ${u.s[0]}?`, `${u.c[1]} ${B} ${u.b[1]} ${s} ${u.s[1]} ${u.h}। यह कितने ${u.s[1]} है?`), tot,
          M(`${B} × ${fmt(u.f)} + ${s} = ${fmt(tot)}`), { traps: traps({ v: B * (u.f === 100 ? 1000 : 100) + s, m: 'unit_factor' }, { v: B + s, m: 'unit_factor' }) }); }
      const s = u.f === 100 ? r.int(1, 99) : r.int(1, 99) * 10, T = B * u.f + s, w = u.f === 100 ? 10 : 100;
      return mcq(r, L(`Which is the same as ${fmt(T)} ${u.s[0]}?`, `${fmt(T)} ${u.s[1]} किसके बराबर है?`), both(u, B, s),
        [{ t: both(u, Math.floor(T / w), T % w), m: 'unit_factor' }, both(u, B, Math.floor(s / 10)), both(u, B + 1, s), { t: L(`${fmt(T)} ${u.b[0]}`, `${fmt(T)} ${u.b[1]}`), m: 'unit_factor' }], M(`${fmt(T)} = ${B} × ${fmt(u.f)} + ${s}`));
    }),
  S('m.shapes4', 4, L('Solid shapes: faces, edges, corners', 'ठोस आकृतियाँ: फलक, किनारे, कोने'), [],
    L('Touch and count: each flat face, then each edge, then each corner.', 'छूकर गिनिए: हर सपाट फलक, फिर हर किनारा, फिर हर कोना।'),
    r => {
      const t = r.int(1, 3);
      if (t === 1) { const s = r.pick(SOL), i = r.int(0, 2);
        return num(L(`How many ${PART[i][0]} does a ${s[0]} have?`, `${s[1]} के कितने ${PART[i][1]} होते हैं?`), s[2 + i], L(`A ${s[0]} has ${s[2]} faces, ${s[3]} edges and ${s[4]} corners.`, `${s[1]} के ${s[2]} फलक, ${s[3]} किनारे और ${s[4]} कोने होते हैं।`),
          { traps: traps(...[0, 1, 2].map(j => ({ v: s[2 + j], m: 'face_edge' }))) }); }
      if (t === 2) { const c = r.pick(CURVED), fl = r.bool();
        return num(L(`How many ${fl ? 'flat faces' : 'corners'} does a ${c[0]} have?`, `${c[1]} में कितने ${fl ? 'सपाट फलक' : 'कोने'} होते हैं?`), fl ? c[2] : c[3],
          L(`A ${c[0]} has ${c[2]} flat face(s) and ${c[3]} corner(s); the rest is curved.`, `${c[1]} में ${c[2]} सपाट फलक और ${c[3]} कोने हैं; बाकी सतह वक्र है।`)); }
      const o = r.pick(OBJ), s = SOLID5[o[2]];
      return mcq(r, L(`${o[0]} has the shape of which solid?`, `${o[1]} का आकार किस ठोस जैसा है?`), L(s[0], s[1]), [{ t: L(s[2], s[3]), m: 'flat_solid' }, ...r.shuffle(SOLID5.filter(x => x !== s)).map(x => L(x[0], x[1]))],
        L(`It is a ${s[0]}. A ${s[2]} is flat, not solid.`, `यह ${s[1]} है। ${s[3]} सपाट है, ठोस नहीं।`));
    }),
  S('m.data', 4, L('Reading pictographs', 'चित्रालेख पढ़ना'), ['m.mul1'],
    L('Read the key first, then multiply.', 'पहले कुंजी पढ़िए, फिर गुणा कीजिए।'),
    r => {
      const c = r.pick(PIC), k = r.pick([2, 4, 5, 10]), half = (k === 2 || k === 10) && r.bool(), pp = r.sample(NM, 4), cs = r.sample([1, 2, 3, 4, 5, 6, 7], 4), hs = pp.map(() => half && r.bool());
      const val = cs.map((x, i) => x * k + (hs[i] ? k / 2 : 0)), sym = cs.map((x, i) => x + (hs[i] ? 1 : 0)), ve = i => `${cs[i]} × ${k}${hs[i] ? ` + ${k / 2}` : ''} = ${val[i]}`;
      const code = pp.map((p, i) => `${p[0]} (${p[1]}): ${'●'.repeat(cs[i])}${hs[i] ? '◐' : ''}`).join('\n'), H = [`Pictograph of ${c[0]}: each ● = ${k} ${c[2]}${half ? `, ◐ = ${k / 2}` : ''}.`, `चित्रालेख (${c[1]}): हर ● = ${k} ${c[3]}${half ? `, ◐ = ${k / 2}` : ''}।`];
      const t = r.int(1, 3), i = r.int(0, 3), j = (i + r.int(1, 3)) % 4;
      if (t === 1) return num(L(`${H[0]} How many ${c[2]} for ${pp[i][0]}?`, `${H[1]} ${pp[i][1]} के कितने ${c[3]} हैं?`), val[i], M(ve(i)), { code, traps: traps({ v: sym[i], m: 'picto_key' }) });
      if (t === 2) { const [a, b] = val[i] > val[j] ? [i, j] : [j, i];
        return num(L(`${H[0]} How many more ${c[2]} for ${pp[a][0]} than for ${pp[b][0]}?`, `${H[1]} ${pp[a][1]} के ${c[3]} ${pp[b][1]} से कितने अधिक हैं?`), val[a] - val[b], M(`${val[a]} − ${val[b]} = ${val[a] - val[b]}`), { code, traps: traps({ v: sym[a] - sym[b], m: 'picto_key' }) }); }
      const most = r.bool(), x = val.indexOf(most ? Math.max(...val) : Math.min(...val));
      return mcq(r, L(`${H[0]} Who has the ${most ? 'most' : 'fewest'}?`, `${H[1]} सबसे ${most ? 'अधिक' : 'कम'} किसके हैं?`), nmL(pp[x]), pp.filter((_, y) => y !== x).map(nmL), L(`${pp[x][0]}: ${val[x]}.`, `${pp[x][1]}: ${val[x]}।`), { code });
    }),
  S('m.mul_word', 4, L('Multiplication and division stories', 'गुणा और भाग की कहानियाँ'), ['m.mul1', 'm.div1'],
    L('Groups put together: multiply. Shared equally: divide.', 'समूह मिलें: गुणा। बराबर बँटें: भाग।'),
    r => {
      const t = r.int(1, 3);
      if (t === 1) { const c = r.int(8, 18), s = r.int(48, 80);
        return num(L(`A train has ${c} coaches with ${s} seats in each. How many seats in all?`, `एक ट्रेन में ${c} डिब्बे हैं और हर डिब्बे में ${s} सीटें। कुल कितनी सीटें हैं?`), c * s, M(`${c} × ${s} = ${fmt(c * s)}`), { traps: traps({ v: c + s, m: 'op_choice' }) }); }
      if (t === 2) { const b = r.int(3, 9), e = r.int(12, 40), N = b * e;
        return num(L(`${N} mangoes are packed equally into ${b} boxes. How many in each box?`, `${N} आम ${b} पेटियों में बराबर भरे गए। हर पेटी में कितने आम हैं?`), e, M(`${N} ÷ ${b} = ${e}`), { traps: traps({ v: N - b, m: 'op_choice' }, { v: N * b, m: 'op_choice' }) }); }
      const tr = r.pick([6, 10, 12, 30]); let N; do N = r.int(40, 400); while (N % tr === 0);
      return num(L(`${N} eggs are packed in trays of ${tr}. How many trays are needed?`, `${N} अंडे ${tr} वाली ट्रे में रखने हैं। कितनी ट्रे चाहिए?`), Math.ceil(N / tr),
        L(`${N} ÷ ${tr} = ${Math.floor(N / tr)} remainder ${N % tr}; the leftover eggs need one more tray: ${Math.ceil(N / tr)}.`, `${N} ÷ ${tr} = ${Math.floor(N / tr)}, शेष ${N % tr}; बचे अंडों को एक और ट्रे चाहिए: ${Math.ceil(N / tr)}।`), { traps: traps({ v: Math.floor(N / tr), m: 'word_remainder' }) });
    }),
  S('m.calendar', 4, L('Calendar: days, weeks and leap years', 'कैलेंडर: दिन, सप्ताह और लीप वर्ष'), [],
    L('April, June, September and November have 30 days; February has 28 or 29.', 'अप्रैल, जून, सितंबर और नवंबर में 30 दिन; फ़रवरी में 28 या 29।'),
    r => {
      if (r.bool(0.6)) { const i = r.pick([0, 2, 3, 4, 5, 6, 7, 8, 9, 10]), A = MON[i], B = MON[i + 1], d1 = r.int(A[2] - 8, A[2] - 1), d2 = r.int(1, 10), ans = A[2] - d1 + 1 + d2;
        return num(L(`A camp runs from ${d1} ${A[0]} to ${d2} ${B[0]}, both days included. How many days long is it?`, `एक शिविर ${d1} ${A[1]} से ${d2} ${B[1]} तक है, दोनों दिन शामिल। वह कितने दिन का है?`), ans,
          L(`${A[0]} has ${A[2]} days: ${A[2]} − ${d1} + 1 = ${A[2] - d1 + 1}, then + ${d2} = ${ans}.`, `${A[1]} में ${A[2]} दिन: ${A[2]} − ${d1} + 1 = ${A[2] - d1 + 1}, फिर + ${d2} = ${ans}।`), { traps: traps({ v: ans - 1, m: 'count_ends' }) }); }
      const y = r.int(2025, 2060), lp = y % 4 === 0;
      return num(L(`How many days are there in February ${y}?`, `फ़रवरी ${y} में कितने दिन होंगे?`), lp ? 29 : 28,
        L(`${y} ÷ 4 leaves remainder ${y % 4}, so it is ${lp ? '' : 'not '}a leap year.`, `${y} ÷ 4 का शेषफल ${y % 4} है, इसलिए यह लीप वर्ष ${lp ? '' : 'नहीं '}है।`), { traps: traps({ v: lp ? 28 : 29 }) });
    }),
  S('m.patterns', 4, L('Patterns in shapes and numbers', 'आकृतियों और संख्याओं के पैटर्न'), [],
    L('Find what repeats or what is added each time.', 'देखिए क्या दोहराता है या हर बार क्या जुड़ता है।'),
    r => {
      if (r.bool()) { const [e, h, f, a] = r.pick([['squares', 'वर्गों', 4, 3], ['triangles', 'त्रिभुजों', 3, 2], ['pentagons', 'पंचभुजों', 5, 4]]), n = r.int(5, 12), v = k => f + a * (k - 1);
        return num(L(`Matchsticks make a row of ${e}: 1 uses ${v(1)} sticks, 2 use ${v(2)}, 3 use ${v(3)}. How many for ${n}?`, `तीलियों से ${h} की पंक्ति: 1 में ${v(1)} तीलियाँ, 2 में ${v(2)}, 3 में ${v(3)}। ${n} में कितनी?`), v(n),
          L(`Each new one adds ${a}: ${f} + ${a} × ${n - 1} = ${v(n)}.`, `हर नई आकृति ${a} जोड़ती है: ${f} + ${a} × ${n - 1} = ${v(n)}।`), { traps: traps({ v: f * n, m: 'pattern_share' }) }); }
      { const len = r.int(3, 4), u = r.sample(['▲', '●', '■', '★', '◆'], len), k = r.int(10, 30), rem = k % len, q = Math.floor(k / len), ans = u[(k - 1) % len];
        return mcq(r, L(`The pattern ${[...u, ...u, u[0]].join(' ')} … keeps repeating. What is the ${ord(k)} shape?`, `पैटर्न ${[...u, ...u, u[0]].join(' ')} … दोहराता रहता है। ${k}वीं आकृति कौन-सी है?`), ans, [{ t: u[k % len], m: 'off_by_one' }, ...u],
          M(`${k} = ${len} × ${q}${rem ? ` + ${rem}` : ''} → ${ans}`), { fixed: u }); }
    }),

  // ---------------- Maths, class 5 ----------------
  S('m.angle_type', 5, L('Kinds of angles; angles on a clock', 'कोणों के प्रकार; घड़ी के कोण'), [],
    L('Compare with a right angle (90°), like the corner of a page.', 'समकोण (90°) से तुलना कीजिए, जैसे पन्ने का कोना।'),
    r => {
      if (r.bool()) { const TY = [['acute', 'न्यून कोण'], ['right angle', 'समकोण'], ['obtuse', 'अधिक कोण'], ['straight angle', 'ऋजु कोण']], ty = r.int(0, 3), d = [r.int(2, 17) * 5, 90, r.int(19, 35) * 5, 180][ty];
        return mcq(r, L(`What kind of angle is ${d}°?`, `${d}° किस प्रकार का कोण है?`), L(...TY[ty]), TY.filter((_, i) => i !== ty).map(x => ({ t: L(...x), m: 'angle_type' })),
          L(`${d}° is ${['less than 90°', 'exactly 90°', 'between 90° and 180°', 'exactly 180°'][ty]}.`, `${d}° ${['90° से कम', 'ठीक 90°', '90° और 180° के बीच', 'ठीक 180°'][ty]} है।`), { fixed: TY.map(x => x[0]) }); }
      { const h = r.int(1, 11), g = Math.min(h, 12 - h);
        return num(L(`What is the smaller angle between the hands of a clock at ${h} o'clock (in degrees)?`, `${h} बजे घड़ी की सुइयों के बीच छोटा कोण कितने डिग्री का है?`), 30 * g, M(`${g} × 30° = ${30 * g}°`), { traps: traps({ v: g * 5, m: 'clock_30' }) }); }
    }),
  S('m.volume_cube', 5, L('Volume: counting unit cubes', 'आयतन: इकाई घन गिनना'), ['m.area'],
    L('Count one layer, then multiply by the number of layers.', 'एक परत गिनिए, फिर परतों की संख्या से गुणा कीजिए।'),
    r => {
      const l = r.int(2, 8), b = r.int(2, 6), h = r.int(2, 5), V = l * b * h, t = r.int(1, 3);
      if (t === 1) return num(L(`A box is packed with unit cubes: ${l} long, ${b} wide and ${h} layers high. How many cubes?`, `एक डिब्बे में इकाई घन भरे हैं: लंबाई में ${l}, चौड़ाई में ${b}, ऊँचाई में ${h} परतें। कितने घन हैं?`), V,
        M(`${l} × ${b} = ${l * b}; ${l * b} × ${h} = ${V}`), { traps: traps({ v: l * b, m: 'volume_layers' }, { v: l + b + h, m: 'volume_layers' }) });
      if (t === 2) return num(L(`A cuboid is made of ${V} unit cubes. Its bottom layer is ${l} by ${b}. How many layers does it have?`, `एक घनाभ ${V} इकाई घनों से बना है। उसकी निचली परत ${l} × ${b} की है। कितनी परतें हैं?`), h,
        M(`${l} × ${b} = ${l * b}; ${V} ÷ ${l * b} = ${h}`), { traps: traps(V % l === 0 && { v: V / l, m: 'volume_layers' }) });
      const s = r.int(2, 6);
      return num(L(`How many unit cubes make a big cube with ${s} cubes along each edge?`, `जिस बड़े घन के हर किनारे पर ${s} घन हों, उसमें कितने इकाई घन होंगे?`), s ** 3, M(`${s} × ${s} × ${s} = ${s ** 3}`), { traps: traps({ v: s * s, m: 'volume_layers' }) });
    }),
  S('m.measure5', 5, L('Mixed units in word problems', 'मिश्रित इकाइयों के इबारती प्रश्न'), ['m.measure'],
    L('Change everything to the smaller unit first.', 'पहले सब कुछ छोटी इकाई में बदलिए।'),
    r => {
      const [n, nh] = r.pick(NM), t = r.int(1, 3);
      if (t === 1) { const a = r.int(1, 4), ag = r.int(1, 19) * 50, b = r.int(1, 3), bg = r.int(1, 19) * 50, tot = (a + b) * 1000 + ag + bg;
        return num(L(`${n} bought ${a} kg ${ag} g of apples and ${b} kg ${bg} g of grapes. What is the total weight in g?`, `${nh} ने ${a} किग्रा ${ag} ग्रा सेब और ${b} किग्रा ${bg} ग्रा अंगूर खरीदे। कुल भार कितने ग्राम है?`), tot,
          M(`${fmt(a * 1000 + ag)} + ${fmt(b * 1000 + bg)} = ${fmt(tot)}`), { traps: traps({ v: (a + b) * 100 + ag + bg, m: 'unit_factor' }) }); }
      if (t === 2) { const km = r.int(1, 2), m = r.int(1, 9) * 100, d = r.int(2, 6), one = km * 1000 + m;
        return num(L(`${n}'s school is ${km} km ${m} m from home. ${n} walks there and back each day. How many metres in ${d} days?`, `${nh} का स्कूल घर से ${km} किमी ${m} मी दूर है। रोज़ पैदल जाना और वापस आना होता है। ${d} दिन में कुल कितने मीटर?`), one * 2 * d,
          M(`${fmt(one)} × 2 × ${d} = ${fmt(one * 2 * d)}`), { traps: traps({ v: one * d }) }); }
      const p = r.pick([125, 150, 175, 200, 250]), B = r.int(5, 20), k = Math.floor(B * 100 / p), lf = B * 100 - k * p;
      return num(L(`A tailor has ${B} m of cloth. Each kurta needs ${p} cm. How many kurtas can be made?`, `एक दर्ज़ी के पास ${B} मी कपड़ा है। हर कुर्ते में ${p} सेमी लगता है। कितने कुर्ते बनेंगे?`), k,
        L(`${B} m = ${fmt(B * 100)} cm; ${fmt(B * 100)} ÷ ${p} = ${k}${lf ? ` (${lf} cm left)` : ''}.`, `${B} मी = ${fmt(B * 100)} सेमी; ${fmt(B * 100)} ÷ ${p} = ${k}${lf ? ` (${lf} सेमी बचा)` : ''}।`), { traps: traps(lf && { v: k + 1, m: 'word_remainder' }) });
    }),
  S('m.symmetry', 5, L('Lines of symmetry', 'सममित रेखाएँ'), ['m.shapes4'],
    L('Imagine folding the shape along the line.', 'आकृति को रेखा पर मोड़ने की कल्पना कीजिए।'),
    r => {
      if (r.bool()) { const yes = r.bool(), right = r.pick(yes ? SYM_YES : SYM_NO), wr = r.sample(yes ? SYM_NO : SYM_YES, 3);
        return mcq(r, yes ? L('Which capital letter has a line of symmetry?', 'किस अंग्रेज़ी बड़े अक्षर में सममित रेखा है?') : L('Which capital letter has NO line of symmetry?', 'किस अंग्रेज़ी बड़े अक्षर में कोई सममित रेखा नहीं है?'), right, wr.map(w => ({ t: w, m: 'symmetry_lines' })),
          yes ? L(`${right} folds into two matching halves.`, `${right} मोड़ने पर दो मिलते आधों में बँटता है।`) : L(`No fold makes the halves of ${right} match.`, `कोई मोड़ ${right} के आधों को नहीं मिलाता।`)); }
      const s = r.pick(SYMSH);
      return num(L(`How many lines of symmetry does a ${s[0]} have?`, `${s[1]} में कितनी सममित रेखाएँ होती हैं?`), s[2], L(`A ${s[0]} has ${s[2]}.`, `${s[1]} में ${s[2]} होती हैं।`),
        { traps: traps(s[3] && { v: s[3], m: 'symmetry_lines' }, s[0] === 'rectangle' && { v: 4, m: 'symmetry_lines' }) });
    }),
  S('m.estimate', 5, L('Estimating by rounding', 'निकटन से अनुमान'), ['m.round'],
    L('Round each number first, then work with the easy numbers.', 'पहले हर संख्या का निकटन, फिर आसान संख्याओं से हल।'),
    r => {
      if (r.bool()) { let a, b; do { a = r.int(101, 949); b = r.int(101, 949); } while (a % 100 < 50 && b % 100 < 50);
        return num(L(`Estimate ${a} + ${b} by rounding each to the nearest hundred.`, `${a} + ${b} का अनुमान लगाइए: हर संख्या को निकटतम सैकड़े तक पूर्णांकित कीजिए।`), r100(a) + r100(b),
          M(`${r100(a)} + ${r100(b)} = ${fmt(r100(a) + r100(b))}`), { traps: traps({ v: Math.floor(a / 100) * 100 + Math.floor(b / 100) * 100, m: 'round_half' }, { v: a + b }) }); }
      { let a, b; do { a = r.int(21, 98); b = r.int(11, 49); } while (a % 10 === 0 || b % 10 === 0 || (a % 10 < 5 && b % 10 < 5));
        return num(L(`Estimate ${a} × ${b} by rounding each to the nearest ten.`, `${a} × ${b} का अनुमान लगाइए: हर संख्या को निकटतम दहाई तक पूर्णांकित कीजिए।`), r10(a) * r10(b),
          M(`${r10(a)} × ${r10(b)} = ${fmt(r10(a) * r10(b))}`), { traps: traps({ v: Math.floor(a / 10) * Math.floor(b / 10) * 100, m: 'round_half' }, { v: a * b }) }); }
    }),
  S('m.roman', 5, L('Roman numerals up to 100', '100 तक रोमन अंक'), [],
    L('I = 1, V = 5, X = 10, L = 50, C = 100.', 'रोमन अंक: I = 1, V = 5, X = 10, L = 50, C = 100।'),
    r => {
      const n = r.bool(0.6) ? r.pick([4, 9, 14, 19, 24, 29, 34, 39, 40, 44, 49, 59, 64, 69, 74, 79, 84, 89, 90, 94, 99]) : r.int(11, 100), R = roman(n), tn = Math.floor(n / 10), u = n % 10;
      const why = tn && u ? M(`${RT[tn]} = ${tn * 10}, ${RU[u]} = ${u}; ${R} = ${n}`) : M(`${R} = ${n}`);
      if (r.bool()) return num(L(`Write the Roman numeral ${R} as a number.`, `रोमन अंक ${R} को संख्या में लिखिए।`), n, why, { traps: traps({ v: addAll(R), m: 'roman_rule' }) });
      return mcq(r, L(`Which is ${n} in Roman numerals?`, `${n} को रोमन अंकों में कैसे लिखेंगे?`), R, [...(n < 100 && naive(n) !== R ? [{ t: naive(n), m: 'roman_rule' }] : []), ...[n - 1, n + 1, n > 20 ? n - 10 : n + 10, n - 2].filter(x => x > 0 && x <= 100).map(roman)], why);
    }),

  // ---------------- Reasoning ----------------
  S('l.analogy', 5, L('Number and letter analogies', 'संख्या और अक्षर सादृश्य'), ['l.series_add'],
    L('Find the rule in the given pairs, then use it.', 'दिए जोड़ों में नियम खोजिए, फिर उसे लगाइए।'),
    r => {
      const t = r.int(1, 5), k = r.int(2, 6), d = r.int(3, 15);
      if (t === 5) { const s = r.int(1, 4), w = r.sample('ABCDEFGHIJKLMNOPQRSTU'.split(''), 3), f = c => String.fromCharCode(c.charCodeAt(0) + s);
        return text(L(`Find the missing letter: ${w[0]} : ${f(w[0])} :: ${w[1]} : ${f(w[1])} :: ${w[2]} : ?`, `लुप्त अक्षर ज्ञात कीजिए: ${w[0]} : ${f(w[0])} :: ${w[1]} : ${f(w[1])} :: ${w[2]} : ?`), f(w[2]),
          L(`Each letter moves ${s} place(s) forward.`, `हर अक्षर ${s} स्थान आगे जाता है।`), { caps: true }); }
      const [f, en, hi] = [[x => x * k, `× ${k}`, `× ${k}`], [x => x + d, `+ ${d}`, `+ ${d}`], [x => x * x, 'the number times itself', 'संख्या × वही संख्या'], [x => 2 * x + 1, '× 2, then + 1', '× 2, फिर + 1']][t - 1];
      const [a, b, c] = r.sample([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], 3), tr = [{ v: c + f(b) - b, m: 'rule_all' }];
      if (t === 3) tr.push({ v: 2 * c, m: 'sq_double' }); if (t === 4) tr.push({ v: 2 * c }); if (t === 2 && (c * f(b)) % b === 0) tr.push({ v: c * f(b) / b, m: 'rule_all' });
      return num(L(`Find the missing number: ${a} : ${f(a)} :: ${b} : ${f(b)} :: ${c} : ?`, `लुप्त संख्या ज्ञात कीजिए: ${a} : ${f(a)} :: ${b} : ${f(b)} :: ${c} : ?`), f(c),
        L(`The rule is ${en}, so ${c} → ${f(c)}.`, `नियम है ${hi}, अतः ${c} → ${f(c)}।`), { traps: traps(...tr) });
    }),
  S('l.rank', 5, L('Position in a line', 'पंक्ति में स्थान'), [],
    L('Draw the line of people and number it.', 'लोगों की पंक्ति बनाकर क्रमांक लिखिए।'),
    r => {
      const [n, nh] = r.pick(NM), N = r.int(12, 45), p = r.int(2, N - 1), q = N - p + 1, t = r.int(1, 3);
      if (t === 1) return num(L(`${N} children stand in a queue for the bus. ${n} is ${ord(p)} from the front. What is ${n}'s place from the back?`, `बस के लिए ${N} बच्चे पंक्ति में हैं। ${nh} आगे से ${p}वें स्थान पर है। पीछे से ${nh} का स्थान क्या है?`), q,
        M(`${N} − ${p} + 1 = ${q}`), { traps: traps({ v: N - p, m: 'rank_count' }) });
      if (t === 2) return num(L(`In a line, ${n} is ${ord(p)} from the front and ${ord(q)} from the back. How many children are in the line?`, `एक पंक्ति में ${nh} आगे से ${p}वें और पीछे से ${q}वें स्थान पर है। पंक्ति में कितने बच्चे हैं?`), N,
        M(`${p} + ${q} − 1 = ${N}`), { traps: traps({ v: p + q, m: 'rank_count' }) });
      const [m, mh] = r.pick(NM.filter(x => x[0] !== n)), a = r.int(2, 10), b = a + r.int(3, 12);
      return num(L(`In a row, ${n} sits ${ord(a)} from the left and ${m} sits ${ord(b)} from the left. How many children sit between them?`, `एक पंक्ति में ${nh} बाईं ओर से ${a}वें और ${mh} ${b}वें स्थान पर बैठे हैं। उनके बीच कितने बच्चे हैं?`), b - a - 1,
        M(`${b} − ${a} − 1 = ${b - a - 1}`), { traps: traps({ v: b - a, m: 'off_by_one' }) });
    }),
  S('l.letter_series', 4, L('Letter series', 'अक्षर श्रेणी'), [],
    L('Write A = 1, B = 2 … and find the jump.', 'A = 1, B = 2 … लिखकर छलाँग खोजिए।'),
    r => {
      const C = i => String.fromCharCode(64 + i), t = r.int(1, 3); let seq, ans, w, why;
      if (t === 1) { const k = r.int(1, 4), up = r.bool(0.7), s = up ? r.int(1, 26 - 4 * k) : r.int(1 + 4 * k, 26), v = [0, 1, 2, 3].map(i => s + (up ? i : -i) * k), a = s + (up ? 4 : -4) * k;
        seq = v.map(C); ans = C(a); w = [a + 1, a - 1, v[2]].filter(x => x >= 1 && x <= 26).map(x => ({ t: C(x), m: 'alpha_gap' }));
        why = L(`Each letter moves ${k} place(s) ${up ? 'forward' : 'back'}.`, `हर अक्षर ${k} स्थान ${up ? 'आगे' : 'पीछे'} जाता है।`); }
      else if (t === 2) { const s = r.int(1, 15), a = s + 10; seq = [s, s + 1, s + 3, s + 6].map(C); ans = C(a); w = [a - 1, s + 8, a + 1].map(x => ({ t: C(x), m: 'alpha_gap' }));
        why = L('The jumps are 1, 2, 3, so the next jump is 4.', 'छलाँगें 1, 2, 3 हैं, इसलिए अगली छलाँग 4 है।'); }
      else { const s = r.int(1, 8), pr = (i, j = i) => C(s + i) + C(27 - s - j); seq = [0, 1, 2].map(i => pr(i)); ans = pr(3); w = [pr(3, 2), pr(4, 3), pr(2, 3)].map(x => ({ t: x, m: 'alpha_gap' }));
        why = L('The first letter moves forward; the second moves back from Z.', 'पहला अक्षर आगे बढ़ता है; दूसरा Z से पीछे आता है।'); }
      return mcq(r, L(`What comes next? ${seq.join(', ')}, ?`, `आगे क्या आएगा? ${seq.join(', ')}, ?`), ans, w, why);
    }),
  S('l.grid_missing', 5, L('Missing number in a grid', 'जाल में लुप्त संख्या'), ['l.series_add'],
    L('Test a rule on the complete rows first.', 'पहले पूरी पंक्तियों पर नियम जाँचिए।'),
    r => {
      const t = r.int(1, 3), pos = r.int(0, 2), rows = []; let en, hi;
      if (t === 1) { for (const c of r.sample([...Array(30)].map((_, i) => i + 10), 3)) { const a = r.int(2, c - 2); rows.push([a, c - a, c]); } en = 'first + second = third'; hi = 'पहली + दूसरी = तीसरी'; }
      else if (t === 2) { const seen = new Set(); while (rows.length < 3) { const a = r.int(2, 9), b = r.int(2, 9); if (seen.has(a * b) || a * b === 4) continue; seen.add(a * b); rows.push([a, b, a * b]); } en = 'first × second = third'; hi = 'पहली × दूसरी = तीसरी'; }
      else { const s = r.int(15, 40); do { rows.length = 0; for (let i = 0; i < 3; i++) { const a = r.int(1, s - 8), b = r.int(1, s - a - 2); rows.push([a, b, s - a - b]); } } while (rows.every(x => x[0] + x[1] === x[2])); en = `each row adds up to ${s}`; hi = `हर पंक्ति का योग ${s} है`; }
      const z = rows[2], trap = t === 1 ? (pos === 2 ? z[0] * z[1] : z[2] + z[1 - pos]) : t === 2 ? (pos === 2 ? z[0] + z[1] : z[2] - z[1 - pos]) : rows[1][pos];
      return num(L('Each row follows the same rule. What number replaces the ?', 'हर पंक्ति एक ही नियम मानती है। ? की जगह कौन-सी संख्या आएगी?'), z[pos], L(`Rule: ${en}. So ? = ${z[pos]}.`, `नियम: ${hi}। अतः ? = ${z[pos]}।`),
        { code: rows.map((x, i) => x.map((v, j) => (i === 2 && j === pos ? '?' : String(v)).padStart(4)).join('')).join('\n'), traps: traps(trap > 0 && { v: trap, m: 'rule_all' }) });
    }),
  S('l.puzzle_logic', 5, L('Ordering clues: who is first?', 'क्रम के सुराग: पहला कौन?'), [],
    L('Add one clue at a time to a single line of names.', 'नामों की एक पंक्ति में एक-एक सुराग जोड़िए।'),
    r => {
      const n = r.int(3, 4), o = r.sample(NM, n), A = r.pick([
        [['is taller than', 'is shorter than'], a => `${a} की लंबाई`, ['Who is the tallest?', 'Who is the shortest?', 'Who is the second tallest?'], ['सबसे अधिक लंबाई किसकी है?', 'सबसे कम लंबाई किसकी है?', 'लंबाई में दूसरे नंबर पर कौन है?']],
        [['is older than', 'is younger than'], a => `${a} की उम्र`, ['Who is the oldest?', 'Who is the youngest?', 'Who is the second oldest?'], ['सबसे अधिक उम्र किसकी है?', 'सबसे कम उम्र किसकी है?', 'उम्र में दूसरे नंबर पर कौन है?']],
        [['scored more runs than', 'scored fewer runs than'], a => `${a} के रनों की संख्या`, ['Who scored the most runs?', 'Who scored the fewest runs?', 'Who scored the second most runs?'], ['सबसे अधिक रन किसके हैं?', 'सबसे कम रन किसके हैं?', 'रनों में दूसरे नंबर पर कौन है?']]]);
      const cl = r.shuffle(o.slice(0, -1).map((x, i) => { const y = o[i + 1]; return r.bool() ? [`${x[0]} ${A[0][0]} ${y[0]}.`, `${A[1](x[1])} ${y[1]} से अधिक है।`] : [`${y[0]} ${A[0][1]} ${x[0]}.`, `${A[1](y[1])} ${x[1]} से कम है।`]; }));
      const qi = r.int(0, 2), ans = [o[0], o[n - 1], o[1]][qi];
      return mcq(r, L(`${cl.map(c => c[0]).join(' ')} ${A[2][qi]}`, `${cl.map(c => c[1]).join(' ')} ${A[3][qi]}`), nmL(ans), [{ t: nmL(qi === 1 ? o[0] : o[n - 1]), m: 'chain_order' }, ...o.filter(x => x !== ans).map(nmL)],
        L(`Most to least: ${o.map(x => x[0]).join(' > ')}.`, `सबसे अधिक से कम: ${o.map(x => x[1]).join(' > ')}।`));
    }),
  S('l.clock_mirror', 5, L('Mirror image of a clock', 'घड़ी का दर्पण प्रतिबिंब'), ['m.time'],
    L('Subtract the time from 11:60.', 'समय को 11:60 में से घटाइए।'),
    r => {
      const tm = T => `${Math.floor(T / 60) || 12}:${String(T % 60).padStart(2, '0')}`; let T; do T = r.int(12, 132) * 5; while (T === 360);
      const Mi = 720 - T, w = [{ t: tm(T), m: 'mirror_clock' }, ...(T % 60 ? [{ t: tm(Mi + 60), m: 'mirror_clock' }] : []), tm(Mi + 30), tm(Mi - 30), tm(Mi - 60)];
      return mcq(r, r.bool() ? L(`A wall clock shows ${tm(T)}. What time does its mirror image seem to show?`, `दीवार घड़ी में ${tm(T)} बजे हैं। दर्पण में कौन-सा समय दिखेगा?`) : L(`In a mirror, a clock seems to show ${tm(T)}. What is the real time?`, `दर्पण में घड़ी ${tm(T)} दिखाती लगती है। असली समय क्या है?`),
        tm(Mi), w, M(`11:60 − ${tm(T)} = ${tm(Mi)}`));
    }),
  S('l.calendar_logic', 5, L('Calendar puzzles', 'कैलेंडर पहेलियाँ'), ['l.days'],
    L('Find today first, then count on.', 'पहले आज का दिन निकालिए, फिर आगे गिनिए।'),
    r => {
      const s = r.int(0, 6);
      if (r.bool()) { const d1 = r.int(1, 10), d2 = d1 + r.int(8, 18), df = d2 - d1;
        return dayQ(r, L(`If the ${ord(d1)} of a month is a ${D(s)[0]}, what day is the ${ord(d2)}?`, `यदि किसी महीने की ${d1} तारीख को ${D(s)[1]} है, तो ${d2} तारीख को कौन-सा दिन होगा?`), s + df, [s + df + 1, s + df - 1],
          L(`${d2} − ${d1} = ${df}; ${df} ÷ 7 leaves ${df % 7}, so count ${df % 7} on from ${D(s)[0]}.`, `${d2} − ${d1} = ${df}; ${df} ÷ 7 का शेषफल ${df % 7}, इसलिए ${D(s)[1]} से ${df % 7} आगे गिनिए।`)); }
      const Mo = r.pick(MON.filter(m => m[2] > 28)), ex = Mo[2] - 28, g = r.int(0, 6), extra = [...Array(ex)].map((_, i) => s + i), cnt = extra.some(x => x % 7 === g) ? 5 : 4;
      return num(L(`1 ${Mo[0]} is a ${D(s)[0]}. How many ${D(g)[0]}s are there in ${Mo[0]}?`, `1 ${Mo[1]} को ${D(s)[1]} है। ${Mo[1]} में कितने ${D(g)[1]} होंगे?`), cnt,
        L(`${Mo[2]} days = 4 weeks + ${ex} days: ${extra.map(x => D(x)[0]).join(', ')} come 5 times.`, `${Mo[2]} दिन = 4 सप्ताह + ${ex} दिन: ${extra.map(x => D(x)[1]).join(', ')} 5 बार आते हैं।`), { traps: traps({ v: 9 - cnt, m: 'day_count' }) });
    }),

  // ---------------- Coding ----------------
  S('c.algo', 4, L('Algorithms: steps in order', 'एल्गोरिदम: क्रम से चरण'), [],
    L('Ask: what must happen before this step?', 'पूछिए: इस चरण से पहले क्या होना ज़रूरी है?'),
    r => { const A = r.pick(ALGOS), st = A[2].split('|'), sh = A[3].split('|');
      return orderQ(r, L(`Put the steps for "${A[0]}" in order.`, `"${A[1]}" के चरण सही क्रम में लगाइए।`), st.map((e, i) => L(e, sh[i])), L(`First: ${st[0]}. Last: ${st.at(-1)}.`, `पहले: ${sh[0]}। अंत में: ${sh.at(-1)}।`)); }),
  S('c.trace', 5, L('Trace a program with two variables', 'दो चरों वाले प्रोग्राम का पीछा'), ['c.vars'],
    L('Write each variable\'s value after every line.', 'हर पंक्ति के बाद हर चर का मान लिखिए।'),
    r => {
      const a = r.int(2, 9), b = (a + r.int(1, 7)) % 9 + 1;
      if (r.bool(0.3)) return mcq(r, PRINTS, `${b} ${b}`, [{ t: `${b} ${a}`, m: 'old_value' }, `${a} ${b}`, `${a} ${a}`],
        L(`After x = y, both hold ${b}; the ${a} is lost, so y = x keeps ${b}.`, `x = y के बाद दोनों में ${b} है; ${a} खो जाता है, इसलिए y = x से भी ${b}।`), { code: `x = ${a}\ny = ${b}\nx = y\ny = x\nprint(x, y)` });
      const [p, q] = r.pick([['apples', 'mangoes'], ['runs', 'balls'], ['coins', 'notes'], ['x', 'y']]), OPS = [`${p} = ${p} + ${q}`, `${q} = ${q} + ${p}`, `${p} = ${p} * 2`, `${q} = ${q} + 3`, `${q} = ${p} - ${q}`];
      for (;;) {
        let P = a + 5, Q = b, sp = P, sq = Q; const ops = r.sample([0, 1, 2, 3, 4], 2), st = [];
        for (const i of ops) {
          if (i === 0) { P += Q; sp = a + 5 + b; } else if (i === 1) { Q += P; sq = a + 5 + b; } else if (i === 2) { P *= 2; sp = 2 * (a + 5); } else if (i === 3) { Q += 3; sq = b + 3; } else { Q = P - Q; sq = a + 5 - b; }
          st.push(`${i === 0 || i === 2 ? p : q} = ${i === 0 || i === 2 ? P : Q}`);
        }
        if (Q < 0) continue;
        return num(PRINTS, P + Q, M(`${st.join(', ')}; ${P} + ${Q} = ${P + Q}`), { code: `${p} = ${a + 5}\n${q} = ${b}\n${ops.map(i => OPS[i]).join('\n')}\nprint(${p} + ${q})`, traps: traps(sp + sq !== P + Q && { v: sp + sq, m: 'old_value' }) });
      }
    }),
  S('c.loop_count', 5, L('Counting loop rounds', 'लूप के चक्कर गिनना'), ['c.loop_robot'],
    L('Count the rounds, including both ends.', 'दोनों सिरों सहित चक्कर गिनिए।'),
    r => {
      const t = r.int(1, 4);
      if (t === 1) { const a = r.int(1, 12), b = a + r.int(4, 15);
        return num(L('How many numbers does this program print?', 'यह प्रोग्राम कितनी संख्याएँ प्रिंट करेगा?'), b - a + 1, M(`${b} − ${a} + 1 = ${b - a + 1}`), { code: `for i from ${a} to ${b}:\n    print(i)`, traps: traps({ v: b - a, m: 'off_by_one' }) }); }
      if (t === 2) { const p = r.int(2, 6), q = r.int(2, 6);
        return num(L('How many stars does this program print?', 'यह प्रोग्राम कितने तारे प्रिंट करेगा?'), p * q, M(`${p} × ${q} = ${p * q}`), { code: `repeat ${p} times:\n    repeat ${q} times:\n        print("*")`, traps: traps({ v: p + q, m: 'nested_loop' }) }); }
      if (t === 3) { const s = r.int(1, 6), k = r.int(3, 7), lim = r.int(15, 40); let x = s; const vs = [s]; while (x <= lim) vs.push(x += k);
        return num(PRINTS, x, M(`x: ${vs.join(' → ')}`), { code: `x = ${s}\nrepeat until x > ${lim}:\n    x = x + ${k}\nprint(x)`, traps: traps(x - k > 0 && { v: x - k, m: 'off_by_one' }) }); }
      const n = r.int(4, 12), k = r.int(2, 9);
      return num(L('What is the last number this program prints?', 'यह प्रोग्राम आखिरी कौन-सी संख्या प्रिंट करेगा?'), n * k, M(`i = ${n}: ${n} × ${k} = ${n * k}`), { code: `for i from 1 to ${n}:\n    print(i * ${k})`, traps: traps({ v: (n - 1) * k, m: 'off_by_one' }, { v: n }) });
    }),
  S('c.bug', 5, L("Debugging: fix the robot's shape", 'डीबगिंग: रोबोट की आकृति सुधारिए'), ['c.loop_robot'],
    L('Run the program in your head, line by line.', 'प्रोग्राम को मन में पंक्ति-दर-पंक्ति चलाइए।'),
    r => {
      const [n, en, hi] = r.pick([[3, 'triangle with equal sides', 'समबाहु त्रिभुज'], [4, 'square', 'वर्ग'], [5, 'regular pentagon', 'सम पंचभुज'], [6, 'regular hexagon', 'सम षट्भुज'], [8, 'regular octagon', 'सम अष्टभुज']]);
      const ext = 360 / n, inn = 180 - ext, prog = (pen, rep, turn) => `1  pen ${pen}\n2  repeat ${rep} times:\n3      move 60\n4      turn right ${turn}`;
      if (r.bool(0.4)) return num(L(`The robot should draw a ${en}. What number should replace ? in line 4?`, `रोबोट को ${hi} बनाना है। पंक्ति 4 में ? की जगह कौन-सी संख्या आएगी?`), ext,
        M(`360 ÷ ${n} = ${ext}`), { code: prog('down', n, '?'), traps: traps({ v: inn, m: 'turn_360' }, { v: 360, m: 'turn_360' }) });
      const bug = r.int(1, 3), ln = [1, 2, 4][bug - 1], LN = k => L(`Line ${k}`, `पंक्ति ${k}`);
      const code = bug === 1 ? prog('up', n, ext) : bug === 2 ? prog('down', r.pick([n - 1, n + 1]), ext) : prog('down', n, n === 4 ? r.pick([60, 45, 120]) : inn);
      const ex = [L('Line 1: with the pen up, nothing is drawn.', 'पंक्ति 1: पेन ऊपर हो तो कुछ नहीं बनता।'), L(`Line 2: ${n} sides need ${n} repeats.`, `पंक्ति 2: ${n} भुजाओं के लिए ${n} बार दोहराना है।`), L(`Line 4: turn 360 ÷ ${n} = ${ext}.`, `पंक्ति 4: 360 ÷ ${n} = ${ext} मुड़ना है।`)][bug - 1];
      return mcq(r, L(`The robot should draw a ${en}, but one line has a bug. Which line?`, `रोबोट को ${hi} बनाना है, पर एक पंक्ति में गलती है। कौन-सी?`), LN(ln), [1, 2, 3, 4].filter(k => k !== ln).map(k => ({ t: LN(k), m: k === 4 ? 'turn_360' : undefined })), ex, { code, fixed: ['Line 1', 'Line 2', 'Line 3', 'Line 4'] });
    }),
  S('c.if5', 5, L('If and else with numbers', 'संख्याओं के साथ if और else'), ['c.vars'],
    L('Put the real value into the condition first.', 'पहले असली मान शर्त में रखिए।'),
    r => {
      if (r.bool()) { const m = r.bool(0.25) ? 33 : r.int(15, 60), ok = m >= 33, out = ok ? 'Pass' : 'Try again';
        return mcq(r, PRINTS, out, [{ t: ok ? 'Try again' : 'Pass', m: 'wrong_branch' }, { t: 'Pass Try again', m: 'wrong_branch' }], L(`${m} >= 33 is ${ok ? 'true' : 'false'}.`, `${m} >= 33 ${ok ? 'सही' : 'गलत'} है।`),
          { code: `marks = ${m}\nif marks >= 33:\n    print("Pass")\nelse:\n    print("Try again")` }); }
      const age = r.bool(0.25) ? 12 : r.int(3, 16), c = r.int(1, 3) * 10, ok = age < 12;
      return num(PRINTS, ok ? c : 2 * c, L(`${age} < 12 is ${ok ? 'true' : 'false'}.`, `${age} < 12 ${ok ? 'सही' : 'गलत'} है।`), { code: `age = ${age}\nif age < 12:\n    ticket = ${c}\nelse:\n    ticket = ${2 * c}\nprint(ticket)`, traps: traps({ v: ok ? 2 * c : c, m: 'wrong_branch' }) });
    }),
  S('c.events', 4, L('Events: when a key is pressed', 'इवेंट: जब बटन दबे'), [],
    L('Match the event with its "when" block.', 'इवेंट को उसके "when" ब्लॉक से मिलाइए।'),
    r => {
      const EV = [['when green flag clicked', 'clicks the green flag', 'ने हरे झंडे पर क्लिक किया'], ['when space key pressed', 'presses the space key', 'ने स्पेस बटन दबाया'], ['when up arrow key pressed', 'presses the up arrow key', 'ने ऊपर वाला तीर दबाया'], ['when this sprite clicked', 'clicks on the cat', 'ने बिल्ली पर क्लिक किया']];
      const AC = [['move 10 steps', 'The cat moves 10 steps.', 'बिल्ली 10 कदम चलती है।'], ['say "Namaste!"', 'The cat says "Namaste!"', 'बिल्ली "नमस्ते!" कहती है।'], ['change color', 'The cat changes colour.', 'बिल्ली का रंग बदलता है।'], ['play sound "meow"', 'A meow sound plays.', 'म्याऊँ की आवाज़ आती है।'], ['hide', 'The cat hides.', 'बिल्ली छिप जाती है।']];
      const es = r.shuffle(EV), as = r.sample(AC, 3), code = as.map((a, i) => `${es[i][0]}:\n    ${a[0]}`).join('\n\n'), [n, nh] = r.pick(NM), aL = a => L(a[1], a[2]), none = L('Nothing happens.', 'कुछ नहीं होता।');
      const i = r.bool(0.2) ? 3 : r.int(0, 2), ex = i === 3 ? L('No script starts with this event.', 'कोई स्क्रिप्ट इस इवेंट से शुरू नहीं होती।') : M(`"${es[i][0]}" → "${as[i][0]}"`);
      return mcq(r, L(`${n} ${es[i][1]}. What happens?`, `${nh} ${es[i][2]}। क्या होगा?`), i === 3 ? none : aL(as[i]), [...as.filter((_, j) => j !== i).map(a => ({ t: aL(a), m: 'event_match' })), none], ex, { code });
    }),
  S('c.pattern_code', 5, L('Loops that print star patterns', 'तारों के पैटर्न वाले लूप'), ['c.loop_robot'],
    L('Count the rows, then the stars in each row.', 'पहले पंक्तियाँ, फिर हर पंक्ति के तारे गिनिए।'),
    r => {
      const n = r.int(3, 6), w = r.pick([2, 3, 5, 7].filter(x => x !== n)), F = [[`for r = 1 to ${n}: print r stars`, [...Array(n)].map((_, i) => i + 1)], [`for r = ${n} down to 1: print r stars`, [...Array(n)].map((_, i) => n - i)],
        [`repeat ${n} times: print ${n} stars`, Array(n).fill(n)], [`repeat ${n} times: print ${w} stars`, Array(n).fill(w)]];
      const k = r.int(0, 3), [prog, rows] = F[k], tot = rows.reduce((a, b) => a + b, 0);
      if (r.bool()) return mcq(r, L('Which program prints this pattern?', 'कौन-सा प्रोग्राम यह पैटर्न प्रिंट करेगा?'), prog,
        [{ t: [`for r = 1 to ${n - 1}: print r stars`, `for r = ${n + 1} down to 1: print r stars`, `repeat ${n - 1} times: print ${n} stars`, `repeat ${n - 1} times: print ${w} stars`][k], m: 'off_by_one' }, ...F.filter((_, j) => j !== k).map(f => f[0])],
        L(`${n} rows with ${rows.join(', ')} stars.`, `${n} पंक्तियाँ, जिनमें ${rows.join(', ')} तारे।`), { code: rows.map(x => '*'.repeat(x)).join('\n') });
      return num(L('How many stars does this program print in all?', 'यह प्रोग्राम कुल कितने तारे प्रिंट करेगा?'), tot, M(`${rows.join(' + ')} = ${tot}`), { code: prog, traps: traps(k > 1 ? { v: n + rows[0], m: 'nested_loop' } : { v: n * n }) });
    }),
];

const ALGOS = [
  ['Brushing teeth', 'दाँत साफ़ करना', 'Wet the brush|Put toothpaste on it|Brush all your teeth|Rinse your mouth|Wash the brush', 'ब्रश गीला करो|उस पर टूथपेस्ट लगाओ|सब दाँत ब्रश करो|कुल्ला करो|ब्रश धोकर रखो'],
  ['Making a sandwich', 'सैंडविच बनाना', 'Take two slices of bread|Spread chutney on one|Add cucumber and tomato|Cover with the other slice|Cut and serve', 'ब्रेड के दो टुकड़े लो|एक पर चटनी लगाओ|खीरा और टमाटर रखो|दूसरे टुकड़े से ढको|काटकर परोसो'],
  ['Planting a seed', 'बीज बोना', 'Fill a pot with soil|Make a small hole|Drop the seed in|Cover it with soil|Water the pot', 'गमले में मिट्टी भरो|छोटा गड्ढा करो|बीज डालो|मिट्टी से ढको|पानी डालो'],
  ['Washing hands', 'हाथ धोना', 'Wet your hands|Rub on soap|Scrub between the fingers|Rinse off the soap|Dry with a towel', 'हाथ गीले करो|साबुन लगाओ|उँगलियों के बीच रगड़ो|साबुन धो डालो|तौलिये से पोंछो'],
  ['Making nimbu pani', 'नींबू-पानी बनाना', 'Pour water into a glass|Squeeze in a lemon|Add sugar and salt|Stir well|Drink it', 'गिलास में पानी डालो|नींबू निचोड़ो|चीनी और नमक डालो|अच्छी तरह घोलो|पी लो'],
  ['Crossing the road', 'सड़क पार करना', 'Stop at the zebra crossing|Look right|Look left|Look right again|Cross when it is clear', 'ज़ेब्रा क्रॉसिंग पर रुको|दाईं ओर देखो|बाईं ओर देखो|फिर दाईं ओर देखो|सड़क खाली हो तब पार करो'],
];

const LS = (a, b, c, d) => ({ rule: L(a, b), trap: L(c, d) });
export const LESSONS_NEW = {
  'm.money': LS('Change = money given − bill.', 'बाकी पैसे = दिए पैसे − बिल।', '₹100 − ₹37.50 = ₹62.50, not ₹63.50.', '₹100 − ₹37.50 = ₹62.50, ₹63.50 नहीं।'),
  'm.measure': LS('m → cm: × 100. km → m, kg → g, L → mL: × 1000.', 'मी → सेमी: × 100। किमी → मी, किग्रा → ग्रा, ली → मिली: × 1000।', '2 kg 50 g = 2050 g, not 250 g.', '2 किग्रा 50 ग्रा = 2050 ग्रा, 250 नहीं।'),
  'm.shapes4': LS('Cube: 6 faces, 12 edges, 8 corners.', 'घन: 6 फलक, 12 किनारे, 8 कोने।', 'A ball is a sphere, not a circle.', 'गेंद गोला है, वृत्त नहीं।'),
  'm.data': LS('Value = symbols × key.', 'मान = चिह्न × कुंजी।', 'If ● = 5, ●●●● is 20, not 4.', 'यदि ● = 5, तो ●●●● = 20, 4 नहीं।'),
  'm.mul_word': LS('Leftovers need one more box.', 'बची चीज़ों को एक और डिब्बा चाहिए।', '245 eggs in trays of 30 need 9 trays, not 8.', '30 वाली ट्रे में 245 अंडों को 9 ट्रे चाहिए, 8 नहीं।'),
  'm.calendar': LS('1 week = 7 days; a leap February has 29 days.', '1 सप्ताह = 7 दिन; लीप वर्ष की फ़रवरी में 29 दिन।', '3 to 10 March, both included, is 8 days.', '3 से 10 मार्च, दोनों शामिल, 8 दिन हैं।'),
  'm.patterns': LS('Repeating patterns: use the remainder.', 'दोहराते पैटर्न: शेषफल का उपयोग करो।', '5 matchstick squares need 16 sticks, not 20.', '5 तीली-वर्गों को 16 तीलियाँ चाहिए, 20 नहीं।'),
  'm.angle_type': LS('Clock angle = hour gaps × 30°.', 'घड़ी का कोण = घंटे के अंतराल × 30°।', 'At 4 o\'clock it is 120°, not 20°.', '4 बजे 120° है, 20° नहीं।'),
  'm.volume_cube': LS('Cubes = length × breadth × height.', 'घन = लंबाई × चौड़ाई × ऊँचाई।', 'A 4 × 3 × 2 box holds 24, not 12.', '4 × 3 × 2 के डिब्बे में 24, 12 नहीं।'),
  'm.measure5': LS('Use one unit before you calculate.', 'हल से पहले एक ही इकाई लो।', '"There and back" is twice the distance.', '"जाना और आना" दोगुनी दूरी है।'),
  'm.symmetry': LS('Matching halves mean symmetry.', 'आधे मिलें तो सममिति।', 'A rectangle has 2 lines, not 4.', 'आयत में 2 रेखाएँ हैं, 4 नहीं।'),
  'm.estimate': LS('5 or more rounds up.', '5 या अधिक ऊपर जाता है।', '350 rounds to 400, not 300.', '350 का निकटन 400 है, 300 नहीं।'),
  'm.roman': LS('IV = 4, IX = 9, XL = 40, XC = 90.', 'IV = 4, IX = 9, XL = 40, XC = 90 होते हैं।', 'XL is 40, not 60.', 'XL = 40 है, 60 नहीं।'),
  'l.analogy': LS('One rule must fit every pair.', 'एक नियम हर जोड़े पर लागू हो।', '3 : 12, 5 : 20 is × 4, so 7 → 28.', '3 : 12, 5 : 20 में × 4, अतः 7 → 28।'),
  'l.rank': LS('From the back = total − from the front + 1.', 'पीछे से = कुल − आगे से + 1।', '7th from the front, 4th from the back: 10 in all, not 11.', 'आगे से 7वाँ, पीछे से 4वाँ: कुल 10, 11 नहीं।'),
  'l.letter_series': LS('Find the jump between letters.', 'अक्षरों के बीच की छलाँग खोजो।', 'A, C, E, G: next is I, not H.', 'A, C, E, G: अगला I है, H नहीं।'),
  'l.grid_missing': LS('The rule must fit every full row.', 'नियम हर पूरी पंक्ति पर लागू हो।', '2, 2, 4 fits + and ×: check another row.', '2, 2, 4 पर + और × दोनों: दूसरी पंक्ति देखो।'),
  'l.puzzle_logic': LS('Keep one line from most to least.', 'सबसे अधिक से कम तक एक पंक्ति रखो।', '"Shorter than" reverses the order.', '"से कम" क्रम उलट देता है।'),
  'l.clock_mirror': LS('Mirror time = 11:60 − real time.', 'दर्पण का समय = 11:60 − असली समय।', '2:40 in a mirror is 9:20, not 10:20.', 'दर्पण में 2:40 का 9:20 है, 10:20 नहीं।'),
  'l.calendar_logic': LS('Dates 7 apart share a weekday.', '7 के अंतर की तारीखों का वार समान है।', 'If yesterday was Monday, today is Tuesday.', 'यदि बीता कल सोमवार था, तो आज मंगलवार है।'),
  'c.algo': LS('An algorithm is steps in an exact order.', 'एल्गोरिदम सही क्रम में चरण है।', 'You cannot rinse before you brush.', 'ब्रश से पहले कुल्ला नहीं।'),
  'c.trace': LS('A new value replaces the old one.', 'नया मान पुराने को हटा देता है।', 'x = y then y = x does not swap.', 'x = y फिर y = x से अदला-बदली नहीं होती।'),
  'c.loop_count': LS('Nested loops multiply.', 'लूप के अंदर लूप: गुणा।', '3 to 7 is 5 numbers, not 4.', '3 से 7 तक 5 संख्याएँ, 4 नहीं।'),
  'c.bug': LS('n sides: repeat n, turn 360 ÷ n.', 'n भुजाएँ: n बार, 360 ÷ n मुड़ो।', 'A triangle turns 120, not 60.', 'त्रिभुज में 120 मुड़ो, 60 नहीं।'),
  'c.if5': LS('Only one branch runs.', 'केवल एक शाखा चलती है।', '33 >= 33 is true.', '33 >= 33 सही है।'),
  'c.events': LS('Each script waits for its own event.', 'हर स्क्रिप्ट अपने इवेंट की राह देखती है।', 'Space does not run the green-flag script.', 'स्पेस से हरे झंडे की स्क्रिप्ट नहीं चलती।'),
  'c.pattern_code': LS('Rows × stars, or add the rows.', 'पंक्तियाँ × तारे, या पंक्तियाँ जोड़ो।', '"for r = 1 to 4" prints 10 stars, not 16.', '"for r = 1 to 4" से 10 तारे, 16 नहीं।'),
};
