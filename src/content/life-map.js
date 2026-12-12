// Life Skills Journey: the five strands a child of about ten grows through, outside school
// subjects. Small and uncompressed because the map screen and the parent card need it at once.
// Sources are named, not linked: the app makes no requests and its pages carry no external host.
import { L } from '../core/i18n.js';

export const LIFE_STRANDS = [
  {
    id: 'talk', ico: '🗣️', open: true,
    name: L('Communicate & connect', 'बोलो और जुड़ो'),
    line: L('Listen, ask, explain, share feelings, say no, say sorry, solve a disagreement, ask for help.',
      'सुनना, पूछना, समझाना, भावना बताना, "ना" कहना, माफ़ी माँगना, मतभेद सुलझाना, मदद माँगना।'),
  },
  {
    id: 'self', ico: '💛', open: true,
    name: L('Know myself, care for others', 'खुद को जानो, दूसरों की परवाह करो'),
    line: L('Name feelings, calm big emotions, bounce back from mistakes, see through another person\'s eyes.',
      'भावनाओं को पहचानना, बड़ी भावनाओं को शांत करना, गलती से फिर उठना, दूसरे की नज़र से देखना।'),
  },
  {
    id: 'think', ico: '🧩', open: true,
    name: L('Think, solve & create', 'सोचो, सुलझाओ, रचो'),
    line: L('Ask why, weigh choices, break a big problem into steps, make new ideas, learn how you learn.',
      '"क्यों" पूछना, विकल्प तौलना, बड़ी समस्या को छोटे चरणों में बाँटना, नए विचार बनाना, सीखने का अपना तरीका जानना।'),
  },
  {
    id: 'life', ico: '🪙',
    name: L('Money & everyday life', 'पैसा और रोज़मर्रा का जीवन'),
    line: L('Needs and wants, saving and spending, planning time, helping at home, staying safe, caring for nature.',
      'ज़रूरत और इच्छा, बचत और खर्च, समय की योजना, घर में मदद, सुरक्षित रहना, प्रकृति की देखभाल।'),
  },
  {
    id: 'digital', ico: '🤖',
    name: L('Digital & AI smart', 'डिजिटल और AI समझ'),
    line: L('Check before you believe, keep private things private, how AI learns and makes mistakes, use tools wisely.',
      'मानने से पहले जाँचो, निजी बातें निजी रखो, AI कैसे सीखता है और गलती करता है, उपकरणों का समझदारी से उपयोग।'),
  },
];

// Where the map comes from. Each source is cited for what it actually lists.
export const LIFE_SOURCES = [
  L('WHO: ten core life skills (self-awareness, empathy, critical and creative thinking, decision making, problem solving, effective communication, relationships, coping with stress and emotions).',
    'WHO: दस मुख्य जीवन कौशल (आत्म-जागरूकता, सहानुभूति, आलोचनात्मक और रचनात्मक सोच, निर्णय, समस्या-समाधान, प्रभावी संवाद, संबंध, तनाव और भावनाओं से निपटना)।'),
  L('World Economic Forum, Future of Jobs Report 2025: core skills include analytical thinking, resilience, creative thinking, self-awareness, empathy and active listening, curiosity; AI and technology literacy grow fastest to 2030.',
    'विश्व आर्थिक मंच, फ़्यूचर ऑफ़ जॉब्स रिपोर्ट 2025: मुख्य कौशलों में विश्लेषणात्मक सोच, लचीलापन, रचनात्मक सोच, आत्म-जागरूकता, सहानुभूति और ध्यान से सुनना, जिज्ञासा; 2030 तक AI और तकनीकी समझ सबसे तेज़ी से बढ़ेंगे।'),
  L('NEP 2020: communication, collaboration, critical thinking, ethics and digital literacy as part of holistic development.',
    'राष्ट्रीय शिक्षा नीति 2020: समग्र विकास के हिस्से के रूप में संवाद, सहयोग, आलोचनात्मक सोच, नैतिकता और डिजिटल साक्षरता।'),
  L('OECD Learning Compass 2030: student agency, taking responsibility, and the anticipate, act, reflect cycle.',
    'OECD लर्निंग कम्पास 2030: विद्यार्थी की स्वायत्तता, ज़िम्मेदारी लेना, और सोचो, करो, विचार करो का चक्र।'),
];

// The order the next strands are built in, and why. Shown to the parent, not the child.
export const LIFE_ORDER = ['talk', 'self', 'think', 'life', 'digital'];
