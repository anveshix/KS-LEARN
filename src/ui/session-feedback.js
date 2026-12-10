// Optional moment-of-reflection UI. The choice is intentionally ephemeral and is neither
// recorded nor used to alter learning state, grading, rewards, consent, or recommendations.
import { L } from '../core/i18n.js';

const F = {
  title: L('How did this practice feel?', 'यह अभ्यास कैसा लगा?'),
  note: L('Optional. Your choice stays on this screen only; it is not saved or sent.', 'वैकल्पिक। तुम्हारा चुनाव केवल इस स्क्रीन पर रहेगा; न सहेजा जाएगा, न भेजा जाएगा।'),
  thanks: L('Thanks for sharing. You can change your choice or skip it.', 'बताने के लिए धन्यवाद। तुम चुनाव बदल सकते हो या छोड़ सकते हो।'),
};
const CHOICES = [
  ['😕', L('I need more help', 'मुझे और मदद चाहिए')],
  ['🙂', L('It was okay', 'ठीक लगा')],
  ['😄', L('I enjoyed it', 'अच्छा लगा')],
];
export function sessionFeedback(h, u) {
  const status = h('p', { class: 'feedback-thanks', role: 'status', 'aria-live': 'polite' });
  const buttons = [];
  const group = h('div', { class: 'feeling-options', role: 'group', 'aria-label': u(F.title) });
  for (const [emoji, label] of CHOICES) {
    const button = h('button', { type: 'button', class: 'feeling-btn', 'aria-pressed': 'false', onclick: () => {
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
      status.textContent = u(F.thanks);
    } }, h('span', { class: 'feeling-emoji', 'aria-hidden': 'true' }, emoji), h('span', {}, u(label)));
    buttons.push(button); group.append(button);
  }
  return h('section', { class: 'session-feeling', 'aria-labelledby': 'feeling-title' },
    h('h2', { id: 'feeling-title' }, u(F.title)), h('p', { class: 'muted small' }, u(F.note)), group, status);
}
