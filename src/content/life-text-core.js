// Life skills text the home tile, Grow card and parent card need before the packed text opens.
// Kept in its own file so the bundle carries only this: the rest is packed (tools/life-pack.mjs).
import { L } from '../core/i18n.js';

export const LIFE_UI_CORE = {
  title: L('Life skills', 'जीवन कौशल'),
  open: L('Open', 'खोलो'),
  trails: { talk: L('Talk Trail', 'बातचीत की राह'), self: L('Heart Trail', 'मन की राह'), think: L('Think Trail', 'सोच की राह') },
  stamps: L('stamps', 'ठप्पे'),
  stopsDone: L('stops complete', 'पड़ाव पूरे'),
  loading: L('Opening the trail…', 'राह खुल रही है…'),
  growLine: L('Learn to talk and get along, understand your feelings, care for others and think things through, your own way.', 'बात करना और मिलजुलकर रहना, अपनी भावनाएँ समझना, दूसरों की परवाह करना और सोच-समझकर काम करना सीखो, अपने तरीके से।'),
  parentTitle: L('Life skills trails', 'जीवन कौशल की राहें'),
  parentTry: L('real-life missions done', 'असल ज़िंदगी के मिशन पूरे'),
  parentPrivacy: L('Only the date each way was first finished is saved on this device. Choices, feelings picked, sentences and what happened in real life are never stored or sent.',
    'इस डिवाइस पर सिर्फ़ यह तारीख सहेजी जाती है कि हर तरीका पहली बार कब पूरा हुआ। चुनाव, चुनी गई भावनाएँ, वाक्य और असल ज़िंदगी में क्या हुआ, यह कभी न सहेजा जाता है, न भेजा जाता है।'),
};
