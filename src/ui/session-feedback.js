// "How did this feel?" after every activity (practice, lab, story, life-skill stop).
// The choice is intentionally ephemeral: it is neither recorded nor used to alter learning state,
// grading, rewards, consent or recommendations. The reply is kind and fits the choice.
import { L } from '../core/i18n.js';

const F = {
  title: L('How did this feel?', 'यह कैसा लगा?'),
  note: L('Optional. Your choice stays on this screen only; it is not saved or sent.', 'वैकल्पिक। तुम्हारा चुनाव केवल इस स्क्रीन पर रहेगा; न सहेजा जाएगा, न भेजा जाएगा।'),
  thanks: [
    L('Thanks for sharing. Ask your parent, or press "I don\'t understand" on a question, and we will go step by step.', 'बताने के लिए धन्यवाद। माता-पिता से पूछो, या प्रश्न पर "समझ नहीं आया" दबाओ, हम कदम-कदम चलेंगे।'),
    L('Thanks for sharing. Okay is a good start; next time try for one more star!', 'बताने के लिए धन्यवाद। ठीक भी अच्छी शुरुआत है; अगली बार एक तारा और कमाने की कोशिश करो!'),
    L('Thanks for sharing. Wonderful! Learning feels best when it is fun.', 'बताने के लिए धन्यवाद। बहुत बढ़िया! मज़े से सीखना सबसे अच्छा लगता है।'),
  ],
};
const CHOICES = [
  ['😕', L('I need more help', 'मुझे और मदद चाहिए')],
  ['🙂', L('It was okay', 'ठीक लगा')],
  ['😄', L('I enjoyed it', 'अच्छा लगा')],
];
// kind only keeps heading ids unique when two cards share a page.
export function sessionFeedback(h, u, kind = 'practice') {
  const status = h('p', { class: 'feedback-thanks', role: 'status', 'aria-live': 'polite' });
  const buttons = [];
  const id = `feeling-title-${String(kind).replace(/\W/g, '')}`;
  const group = h('div', { class: 'feeling-options', role: 'group', 'aria-label': u(F.title) });
  CHOICES.forEach(([emoji, label], i) => {
    const button = h('button', { type: 'button', class: 'feeling-btn', 'aria-pressed': 'false', onclick: () => {
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
      status.textContent = u(F.thanks[i]);
    } }, h('span', { class: 'feeling-emoji', 'aria-hidden': 'true' }, emoji), h('span', {}, u(label)));
    buttons.push(button); group.append(button);
  });
  return h('section', { class: 'session-feeling', 'aria-labelledby': id },
    h('h2', { id }, u(F.title)), h('p', { class: 'muted small' }, u(F.note)), group, status);
}
