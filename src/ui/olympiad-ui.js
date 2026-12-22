// Offline practice lab. Session answers stay in memory until a complete session is saved.
import { L } from '../core/i18n.js';
import { xtile } from './dom.js';
import { DOMAINS, DOMAIN_LABEL, TOPICS } from '../content/olympiad-bank.js';
import { swoc } from '../core/swoc.js';
import { diagnosticPlan, buildPlan, makeItem, confidenceStep, commitSession, unlockedDomains, pacing } from '../core/olympiad-orchestrator.js';

const W = {
  title: L('Olympiad Practice', 'ओलंपियाड अभ्यास'),
  intro: L('Explore one small step at a time. These original practice questions are not official papers.', 'एक समय में एक छोटा कदम। ये मौलिक अभ्यास प्रश्न हैं, आधिकारिक प्रश्नपत्र नहीं।'),
  start: L('Friendly starting check', 'दोस्ताना शुरुआती जाँच'),
  check: L('Start check', 'जाँच शुरू करो'),
  checked: L('Check complete', 'जाँच पूरी'),
  checking: L('Try four questions. This is a starting point, not a grade. You can retry later.', 'चार प्रश्न आज़माओ। यह शुरुआत है, अंक नहीं। बाद में दोबारा कोशिश कर सकते हो।'),
  ready: L('Daily 1% mission', 'रोज़ का 1% मिशन'),
  noCheck: L('Complete a starting check first.', 'पहले शुरुआती जाँच पूरी करो।'),
  plan: L('The coach team chooses a warm-up, targeted practice, a stretch and a confidence closer.', 'कोच टीम वार्म-अप, ज़रूरी अभ्यास, चुनौती और आसान समापन चुनती है।'),
  think: L('Untimed think mode', 'बिना समय-सीमा सोचो'),
  gentle: L('Gentle pacer', 'सौम्य गति संकेत'),
  map: L('SWOC & coach team', 'SWOC और कोच टीम'),
  focus: L('Next focus', 'अगला अभ्यास'), warmup: L('Warm-up', 'वार्म-अप'), target: L('Targeted step', 'ज़रूरी अभ्यास'), stretch: L('Stretch', 'चुनौती'), closer: L('Confidence step', 'आसान समापन'), confidence: L('Gentle step', 'सौम्य कदम'), baseline: L('Starting check', 'शुरुआती जाँच'),
  mock: L('Exam-style mini mock', 'परीक्षा जैसा छोटा अभ्यास'),
  mockNote: L('Ten original questions and a ten-minute practice clock. Not an official paper or current exam pattern. Complete all four checks first.', 'दस मौलिक प्रश्न और दस मिनट का अभ्यास समय। यह आधिकारिक प्रश्नपत्र या वर्तमान परीक्षा प्रारूप नहीं है। पहले चारों जाँच पूरी करो।'),
  mockStart: L('Start mini mock', 'छोटा अभ्यास शुरू करो'),
  mode: L('Pacing', 'गति'),
  chooseExam: L('Practice focus', 'अभ्यास का लक्ष्य'),
  back: L('Back to lab', 'लैब पर वापस'), home: L('Home', 'मुख्य पृष्ठ'),
  quit: L('Leave without saving', 'बिना सहेजे छोड़ो'),
  hint: L('Show a hint', 'संकेत देखो'), answer: L('Check answer', 'उत्तर जाँचो'),
  pick: L('Choose an answer first.', 'पहले एक उत्तर चुनो।'),
  next: L('Next question', 'अगला प्रश्न'), finish: L('Finish', 'पूरा करो'),
  good: L('Good thinking!', 'बहुत अच्छी सोच!'), try: L('A useful try. Let us learn from it.', 'अच्छी कोशिश। इससे सीखते हैं।'),
  right: L('One answer is', 'एक सही उत्तर है'),
  help: L('Two tricky questions in a row? The next step is gentler.', 'लगातार दो कठिन प्रश्न? अगला कदम आसान होगा।'),
  pace: L('Take your time. Try the next step when ready.', 'आराम से सोचो। तैयार होने पर अगला कदम उठाओ।'),
  select: L('Choose one answer', 'एक उत्तर चुनो'),
  summary: L('You completed a practice round', 'तुमने एक अभ्यास पूरा किया'),
  saved: L('Your completed round was saved on this device.', 'पूरा अभ्यास इसी डिवाइस पर सहेजा गया।'),
  timerEnd: L('Practice time is up. Unanswered questions were not graded.', 'अभ्यास का समय पूरा हुआ। छूटे प्रश्नों को नहीं जाँचा गया।'),
  timed: L('Practice time left', 'बचा अभ्यास समय'),
  growth: L('Small-step index', 'छोटे कदमों का सूचक'),
  growthNote: L('A planning dial, not a percentage of intelligence or guaranteed daily progress. It can move by at most one point on a supported day.', 'यह अभ्यास तय करने का संकेत है, बुद्धि का प्रतिशत या रोज़ सुधार की गारंटी नहीं। पर्याप्त प्रमाण पर एक दिन में अधिकतम एक अंक बढ़ता है।'),
  mapNote: L('These are tentative practice cues from recent independent answers, not diagnoses. Timing is approximate.', 'ये हाल के बिना सहायता उत्तरों से बने अस्थायी अभ्यास संकेत हैं, निदान नहीं। समय अनुमानित है।'),
  strength: L('Strength', 'मज़बूत पक्ष'), weakness: L('Needs practice', 'अभ्यास चाहिए'),
  opportunity: L('Opportunity: accurate, taking longer', 'अवसर: सही, पर अधिक समय'), challenge: L('Challenge: quick misses', 'चुनौती: जल्दी में गलतियाँ'),
  developing: L('Developing', 'सीख रहे हो'), new: L('Not enough evidence yet', 'अभी पर्याप्त जानकारी नहीं'),
  fix: L('Fix my weak spot', 'कमज़ोर हिस्से का अभ्यास'),
  coach: L('Five helpers: starting check, question planner, pacing, practice map and encouragement.', 'पाँच सहायक: शुरुआती जाँच, प्रश्न योजना, गति, अभ्यास नक्शा और प्रोत्साहन।'),
  tier1: L('Foundation starting point', 'बुनियादी शुरुआत'), tier2: L('Bridge starting point', 'आगे बढ़ने की शुरुआत'),
};

export function createOlympiadUI(ctx) {
  const { h, mount, go, header, nav, getState, today, u, t, persist, writable, toast } = ctx;
  let run = null, timer = null;
  const lab = () => getState().olympiad;
  const label = id => u(DOMAIN_LABEL[id]);
  const button = (text, fn, cls = 'btn') => h('button', { type: 'button', class: cls, onclick: fn }, u(text));
  const page = (...content) => mount(header(), h('main', { class: 'wrap narrow olympiad' }, content), nav('home'));
  const tile = () => xtile('olympiad', '🏆', u(L('Olympiad', 'ओलंपियाड')), u(L('Practice and mini mocks', 'अभ्यास और छोटे मॉक')), 'olympiad-entry');
  const stopClock = () => { if (timer) clearInterval(timer); timer = null; };
  function stop() { stopClock(); run = null; }
  function hub() {
    stop();
    const data = lab(), unlocked = unlockedDomains(data);
    const domains = DOMAINS.map(d => h('div', { class: 'oly-domain' }, h('b', {}, label(d)),
      h('span', { class: 'muted small' }, data.baseline[d] ? `${u(W.checked)} · ${u(data.baseline[d].tier === 1 ? W.tier1 : W.tier2)}` : u(W.noCheck)),
      !data.baseline[d] && button(W.check, () => begin('baseline', d))));
    const planned = buildPlan(data, { seed: 1, curriculumState: getState() }).find(x => x.role === 'target');
    const pace = h('select', { id: 'oly-mode', 'aria-label': u(W.mode) }, h('option', { value: 'think' }, u(W.think)), h('option', { value: 'gentle' }, u(W.gentle)));
    const exam = h('select', { id: 'oly-exam', 'aria-label': u(W.chooseExam) }, ['JNVST', 'Netarhat', 'CHS'].map(e => h('option', { value: e }, e)));
    page(h('h1', {}, u(W.title)), h('p', {}, u(W.intro)),
      h('p', { class: 'muted small' }, u(L('Completed checks and practice cues, including approximate time and hint use, stay on this device and in guardian backups.', 'पूरी जाँच और अभ्यास संकेत, अनुमानित समय और सहायता सहित, इसी डिवाइस और अभिभावक बैकअप में रहते हैं।'))),
      h('section', { class: 'card' }, h('h2', {}, u(W.start)), h('p', { class: 'muted small' }, u(W.checking)), h('div', { class: 'oly-domains' }, domains)),
      h('section', { class: 'card' }, h('h2', {}, u(W.ready)), h('p', {}, u(W.plan)),
        planned && h('p', {}, `${u(W.focus)}: ${label(planned.domain)} · ${t(TOPICS[planned.subskill].label)}`),
        h('p', {}, `${u(W.growth)}: ${data.growth}/100`), h('p', { class: 'muted small' }, u(W.growthNote)),
        h('label', { for: 'oly-mode' }, u(W.mode)), pace,
        h('button', { type: 'button', class: 'btn primary', disabled: !unlocked.length, onclick: () => begin('practice', null, pace.value) }, u(W.ready))),
      h('section', { class: 'card' }, h('h2', {}, u(W.map)), h('p', {}, u(W.coach)), button(W.map, mapView)),
      h('section', { class: 'card' }, h('h2', {}, u(W.mock)), h('p', {}, u(W.mockNote)),
        h('label', { for: 'oly-exam' }, u(W.chooseExam)), exam,
        h('button', { type: 'button', class: 'btn', disabled: unlocked.length < 4, onclick: () => begin('mock', null, 'exam', exam.value) }, u(W.mockStart))),
      h('a', { class: 'btn', href: '#home' }, u(W.home)));
  }
  function mapView() {
    stop(); const groups = swoc(lab());
    const priority = groups.flatMap(g => g.topics).find(x => ['weakness', 'challenge', 'opportunity'].includes(x.category) && lab().baseline[TOPICS[x.subskill].domain]);
    page(h('h1', {}, u(W.map)), h('p', {}, u(W.mapNote)), h('p', {}, u(W.coach)),
      groups.map(g => h('section', { class: 'card' }, h('h2', {}, label(g.domain)),
        h('ul', {}, g.topics.map(x => h('li', {}, h('b', {}, t(TOPICS[x.subskill].label)), ': ', u(W[x.category]), ` (${x.count})`))))),
      priority && button(W.fix, () => begin('practice', null, 'think', null, priority.subskill), 'btn primary'),
      button(W.back, hub));
  }
  function begin(kind, domain, mode = 'think', exam = null, focus = null) {
    if (!writable()) return;
    const seed = (Date.now() % 2000000000) + lab().sessions * 991;
    const plan = kind === 'baseline' ? diagnosticPlan(domain, seed) : buildPlan(lab(), { seed, focus, exam, curriculumState: getState() });
    if (!plan.length) return toast(u(W.noCheck));
    run = { kind, domain, mode, exam, plan, rows: [], reviews: [], i: 0, hints: 0, selected: null, q: null, qMs: 0, elapsed: 0, last: Date.now(), answered: false, expired: false };
    makeNext();
  }
  function makeNext() {
    if (!run) return;
    if (run.i >= run.plan.length) return complete();
    const step = run.kind === 'practice' ? confidenceStep(run.plan[run.i], run.rows) : run.plan[run.i];
    run.q = makeItem(step, lab().growth); run.hints = 0; run.selected = null; run.answered = false; run.qMs = 0; run.last = Date.now();
    question(step.role === 'confidence');
  }
  // Count visible, active foreground time. The mock stops at its local ten-minute budget.
  function advance() {
    if (!run) return;
    const now = Date.now(), delta = Math.max(0, Math.min(2000, now - run.last)); run.last = now;
    if (!document.hidden) { if (!run.answered) run.qMs += delta; run.elapsed += delta; }
    if (run.kind === 'mock' && run.elapsed >= 600000) { run.expired = true; complete(); }
  }
  function question(confidence) {
    stopClock(); if (!run) return;
    const r = run, q = r.q, feedback = h('div', { class: 'oly-feedback', role: 'status', 'aria-live': 'polite' });
    const hintArea = h('div', { class: 'oly-hints', 'aria-live': 'polite' });
    const time = h('p', { class: 'muted small', role: 'timer', 'aria-label': u(W.timed) });
    const pace = h('div', { class: 'bar oly-bar', role: 'progressbar', 'aria-label': u(W.mode), 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': '0' }, h('i', {}));
    const options = q.options.map((text, i) => h('button', { type: 'button', class: 'btn oly-option', 'aria-pressed': 'false', onclick: () => {
      if (r.answered) return; r.selected = i; options.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
    } }, t(text)));
    const check = button(W.answer, () => {
      if (!writable()) return;
      if (r.selected === null) { feedback.textContent = u(W.pick); return; }
      advance(); if (!run) return;
      const ok = r.selected === q.answer;
      r.rows.push({ domain: q.domain, subskill: q.subskill, ok, help: r.hints > 0, ratio: r.qMs / (q.targetTimeSec * 1000) });
      if (r.kind === 'mock') r.reviews.push({ q, selected: r.selected });
      r.answered = true; options.forEach(b => { b.disabled = true; }); check.remove(); if (hintBtn) hintBtn.remove();
      if (r.kind !== 'mock') {
        const cue = pacing(r.rows[r.rows.length - 1]);
        feedback.replaceChildren(h('p', {}, u(ok ? W.good : W.try)), h('p', {}, t(q.explanation)),
          !ok && h('p', {}, `${u(W.right)}: ${t(q.options[q.answer])}`), cue === 'slow' && h('p', {}, u(W.pace)));
      } else feedback.textContent = u(L('Answer recorded for this practice.', 'इस अभ्यास के लिए उत्तर दर्ज हुआ।'));
      feedback.append(button(r.i === r.plan.length - 1 ? W.finish : W.next, () => { r.i++; makeNext(); }, 'btn primary'));
    }, 'btn primary');
    const hintBtn = r.kind === 'practice' ? button(W.hint, () => {
      if (r.hints < 2) hintArea.append(h('p', {}, t(q.hintSteps[r.hints++])));
      if (r.hints >= 2) hintBtn.disabled = true;
    }) : null;
    const currentRole = confidence ? 'confidence' : r.plan[r.i].role;
    const progress = h('p', { class: 'muted small' }, `${r.i + 1}/${r.plan.length} · ${label(q.domain)} · ${t(TOPICS[q.subskill].label)} · ${u(W[currentRole])}`);
    const prompt = h('h1', { class: 'oly-prompt', tabindex: '-1' }, t(q.prompt));
    let visual = null;
    if (q.visual) {
      visual = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      visual.setAttribute('viewBox', '0 0 300 60'); visual.setAttribute('class', 'oly-visual'); visual.setAttribute('aria-hidden', 'true');
      q.visual.forEach((s, i) => { const el = document.createElementNS('http://www.w3.org/2000/svg', 'text'); el.setAttribute('x', String(25 + i * 55)); el.setAttribute('y', '42'); el.setAttribute('text-anchor', 'middle'); el.textContent = s; visual.append(el); });
    }
    page(h('div', { class: 'card' }, button(W.quit, hub, 'btn ghost small'), progress,
      confidence && h('p', { class: 'muted small' }, u(W.help)), prompt, visual,
      r.mode === 'gentle' && [pace, h('p', { class: 'muted small' }, u(W.pace))], r.kind === 'mock' && time,
      h('div', { class: 'oly-options', role: 'group', 'aria-label': u(W.select) }, options), hintArea,
      h('div', { class: 'actions wrap-row' }, hintBtn, check), feedback));
    prompt.focus({ preventScroll: true });
    const refresh = () => {
      advance(); if (!run || run !== r) return;
      if (r.mode === 'gentle') { const p = Math.min(100, Math.round(r.qMs / (q.targetTimeSec * 10))); pace.setAttribute('aria-valuenow', String(p)); pace.firstChild.style.width = `${p}%`; }
      if (r.kind === 'mock') { const s = Math.max(0, Math.ceil((600000 - r.elapsed) / 1000)); time.textContent = `${u(W.timed)}: ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
    };
    refresh(); if (run === r) timer = setInterval(refresh, 1000);
  }
  function complete() {
    if (!run) return; stopClock(); const r = run; run = null;
    let saved = false;
    if (r.rows.length && writable() && commitSession(lab(), { kind: r.kind, domain: r.domain, rows: r.rows, day: today() })) saved = persist({ light: true });
    page(h('section', { class: 'card' }, h('h1', {}, u(W.summary)),
      r.expired && h('p', {}, u(W.timerEnd)), h('p', {}, `${r.rows.filter(x => x.ok).length}/${r.rows.length}`),
      h('p', {}, saved ? u(W.saved) : u(L('Answers were not saved.', 'उत्तर सहेजे नहीं गए।'))),
      r.kind === 'baseline' && h('p', {}, u(L('This is a tentative starting point, not a final assessment.', 'यह अस्थायी शुरुआत है, अंतिम आकलन नहीं।'))),
      r.kind === 'mock' && r.reviews.length > 0 && h('details', {}, h('summary', {}, u(L('Review answers and explanations', 'उत्तर और समाधान देखो'))),
        h('ol', {}, r.reviews.map(x => h('li', {}, h('p', {}, t(x.q.prompt)), h('p', {}, `${u(W.right)}: ${t(x.q.options[x.q.answer])}`), h('p', {}, t(x.q.explanation)))))),
      button(W.map, mapView), button(W.back, hub)));
  }
  return { tile, hub, stop, isActive: () => !!run };
}
