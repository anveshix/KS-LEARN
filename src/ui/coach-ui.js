// Coach card on Home: this week's passport (a stamp for every subject), today's must-do subjects,
// and how stars are earned. Plus the "+N ⭐" line after a right answer, with the reasons.
import { L } from '../core/i18n.js';
import { DRIVE, STAR } from '../core/drive.js';

const C = {
  title: L("This week's passport", 'इस हफ़्ते का पासपोर्ट'),
  line: L('Get 4 right in every subject this week to fill it: +30 ⭐ and an All-Rounder badge.', 'इस हफ़्ते हर विषय में 4 सही उत्तर दो और पासपोर्ट भरो: +30 ⭐ और ऑल-राउंडर बैज।'),
  full: L('Passport full! Every subject stamped this week.', 'पासपोर्ट भर गया! इस हफ़्ते हर विषय पर मुहर।'),
  must: L("Today's must-do", 'आज ज़रूरी'),
  mustNote: L('These are in your mission today. A subject that needs care gives +1 brave star on every right answer.', 'ये आज के मिशन में हैं। जिस विषय पर ध्यान चाहिए, उसके हर सही उत्तर पर +1 बहादुरी तारा।'),
  care: L('needs care', 'ध्यान चाहिए'),
  idle: L('waiting for you', 'तुम्हारा इंतज़ार'),
  stamp: L('stamp missing', 'मुहर बाकी'),
  strong: L('Strong in', 'मज़बूत'),
  strongNote: L('Challenge questions come here: 2 ⭐ each.', 'यहाँ चुनौती प्रश्न आएँगे: हर एक पर 2 ⭐।'),
  how: L('How to earn more stars', 'ज़्यादा तारे कैसे कमाएँ'),
  rules: [
    L('Right on the first try: 1 ⭐', 'पहली बार में सही: 1 ⭐'),
    L('Challenge question: +1 ⭐', 'चुनौती प्रश्न: +1 ⭐'),
    L('Next-class question: +1 ⭐', 'अगली कक्षा का प्रश्न: +1 ⭐'),
    L('Subject that needs care: +1 brave ⭐', 'जिस विषय पर ध्यान चाहिए: +1 बहादुरी ⭐'),
    L('5 right in a row: +2 ⭐ combo', 'लगातार 5 सही: +2 ⭐ कॉम्बो'),
    L('Master a skill: +5 ⭐ (+3 more in a subject that needs care)', 'कौशल पूरा सीखो: +5 ⭐ (ध्यान वाले विषय में +3 और)'),
    L('Fill the weekly passport: +30 ⭐', 'साप्ताहिक पासपोर्ट भरो: +30 ⭐'),
  ],
  why: {
    challenge: L('challenge', 'चुनौती'), ahead: L('next class', 'अगली कक्षा'), brave: L('brave', 'बहादुरी'),
    combo: L('5 in a row!', 'लगातार 5!'), mastered: L('skill mastered', 'कौशल पूरा'),
  },
  passport: L('Weekly passport full', 'साप्ताहिक पासपोर्ट भरा'),
};
export const COACH_LABELS = C;

export function createCoachUI({ h, u, strandName, icon }) {
  function card(drive) {
    if (!drive) return null;
    const pass = drive.passport, rep = drive.report;
    const stamps = Object.keys(pass.stamps).map(s => {
      const n = pass.stamps[s], ok = n >= pass.need;
      return h('div', { class: 'cp-stamp' + (ok ? ' on' : ''), role: 'img', 'aria-label': `${strandName(s)}: ${n}/${pass.need}` },
        h('span', { class: 'cp-ico', 'aria-hidden': 'true' }, ok ? '✅' : icon(s)), h('small', {}, strandName(s)), h('b', {}, `${n}/${pass.need}`));
    });
    const why = s => (rep[s]?.status === 'weak' ? C.care : rep[s]?.idle >= DRIVE.idleDays ? C.idle : C.stamp);
    return h('section', { class: 'card coach-pass' },
      h('div', { class: 'eyebrow' }, `🛂 ${u(C.title)}`),
      h('p', { class: 'muted small' }, u(pass.done ? C.full : C.line)),
      h('div', { class: 'cp-grid' }, stamps),
      drive.mustDo.length ? h('div', { class: 'cp-must' }, h('b', {}, `🎯 ${u(C.must)}: `),
        drive.mustDo.map(s => `${strandName(s)} (${u(why(s))})`).join(' · '), h('p', { class: 'muted small' }, u(C.mustNote))) : null,
      drive.stretch.length ? h('p', { class: 'small' }, h('b', {}, `🏔️ ${u(C.strong)}: `), drive.stretch.map(strandName).join(' · '), ` · ${u(C.strongNote)}`) : null,
      h('details', { class: 'cp-how' }, h('summary', {}, `⭐ ${u(C.how)}`), h('ul', { class: 'small' }, C.rules.map(r => h('li', {}, u(r))))));
  }
  // "+N ⭐" with the reasons, after a right answer.
  function gainLine(gain) {
    const n = gain && gain.stars ? gain.stars : STAR.base;
    const why = gain && gain.why ? gain.why.filter(w => C.why[w]).map(w => u(C.why[w])) : [];
    return h('span', { class: 'star-pop' + (n > 1 ? ' big' : '') }, `+${n} ⭐${why.length ? ` · ${why.join(' · ')}` : ''}`);
  }
  return { card, gainLine };
}
