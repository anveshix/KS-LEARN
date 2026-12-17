// Read-only concept, graph and recall views, derived from the existing curriculum.
import { L } from '../core/i18n.js';
import { studySkills, studyConnections, flashSample, tallyRecall } from '../core/study.js';
import { rng } from '../core/rng.js';

const S = {
  title: L('Study cards & mind map', 'अध्ययन कार्ड और माइंड मैप'),
  tile: L('Explore ideas, connections and recall cards', 'विचार, संबंध और याद करने के कार्ड देखो'),
  open: L('Open study tools', 'अध्ययन साधन खोलो'),
  back: L('Back to home', 'मुख्य पृष्ठ'),
  intro: L('Pick a skill to explore. Due reviews and skills you have found difficult come first.', 'कोई कौशल चुनकर खोजो। दोहराने वाले और कठिन लगे कौशल पहले हैं।'),
  note: L('Card review is for recall only: it does not change your progress or schedule. Practise to record answers.', 'कार्ड से याद करने का अभ्यास होता है: प्रगति या समय-सारणी नहीं बदलती। उत्तर दर्ज करने के लिए अभ्यास करो।'),
  subject: L('Subject', 'विषय'), skill: L('Choose a skill', 'कौशल चुनो'),
  concept: L('Concept card', 'अवधारणा कार्ड'), mind: L('Mind map', 'माइंड मैप'), flash: L('Flashcard', 'फ्लैशकार्ड'),
  idea: L('Key idea', 'मुख्य विचार'), needs: L('Builds on', 'पहले सीखो'), next: L('Leads to', 'आगे के कौशल'),
  none: L('None in the available curriculum', 'उपलब्ध पाठ्यक्रम में कोई नहीं'),
  locked: L('First practise its prerequisite skills to unlock practice.', 'अभ्यास खोलने के लिए पहले आवश्यक कौशल सीखो।'),
  practice: L('Practise this skill', 'इस कौशल का अभ्यास करो'),
  front: L('Can you explain this idea in your own words?', 'क्या तुम यह विचार अपने शब्दों में समझा सकते हो?'),
  reveal: L('Show answer', 'उत्तर दिखाओ'), hide: L('Hide answer', 'उत्तर छिपाओ'),
  previous: L('Previous card', 'पिछला कार्ड'), nextCard: L('Next card', 'अगला कार्ड'),
  empty: L('No skills available for this subject and class.', 'इस विषय और कक्षा में कोई कौशल उपलब्ध नहीं है।'),
  review: L('Review due', 'दोहराना है'), focus: L('Needs practice', 'अभ्यास चाहिए'), new: L('Explore', 'खोजो'), mastered: L('Practised', 'अभ्यास किया'),
  level: L('Class', 'कक्षा'),
  tryQ: L('Try this question in your head, then check.', 'यह प्रश्न मन में हल करो, फिर जाँचो।'),
  anotherQ: L('Another question', 'दूसरा प्रश्न'),
  how: L('How it works', 'कैसे होता है'),
  knew: L('I knew it', 'मुझे आता था'), notYet: L('Not yet', 'अभी नहीं'),
  tally: L('This round', 'इस बार'), knewN: L('knew', 'आते थे'), againN: L('to practise', 'अभ्यास करना है'),
  againList: L('Practise these next', 'अगली बार इनका अभ्यास करो'),
  honest: L('Being honest about "not yet" is how you get stronger. Nothing here is saved.', '"अभी नहीं" ईमानदारी से कहना ही मज़बूत बनने का तरीका है। यहाँ कुछ सहेजा नहीं जाता।'),
};

export function createStudyUI(ctx) {
  const { h, mount, go, header, nav, t, u, getState, getSkills, currentClass, today, startSkill, unlocked, strandName } = ctx;
  let strand = '', selected = '', mode = 'concept', revealed = false, qSeed = 1, tally = { knew: new Set(), again: new Set() };
  const homeTile = () => h('section', { class: 'card tile b-half study-tile' },
    h('div', { class: 'eyebrow' }, `🧠 ${u(S.title)}`),
    h('p', { class: 'muted small' }, u(S.tile)),
    h('button', { class: 'btn small', onclick: () => go('study') }, u(S.open)));
  function openSkill(id) { selected = id; strand = ''; mode = 'concept'; revealed = false; go('study'); }
  function viewStudy(focus = '') {
    const state = getState(), all = studySkills(getSkills(), state.skills, state.profile, currentClass(), today());
    const strands = [...new Set(all.map(s => s.strand))];
    if (!strands.includes(strand)) strand = strands.includes(all.find(s => s.id === selected)?.strand) ? all.find(s => s.id === selected).strand : strands[0] || '';
    const list = all.filter(s => s.strand === strand);
    let sk = list.find(s => s.id === selected);
    if (!sk) { sk = list[0]; selected = sk?.id || ''; revealed = false; }
    const pick = (s, focus = '#study-skill') => { if (!s) return; selected = s.id; strand = s.strand; revealed = false; viewStudy(focus); };
    const status = s => {
      const p = state.skills[s.id];
      return p?.m && p.due && p.due <= today() ? u(S.review) : p?.m ? u(S.mastered) : (p?.n || p?.seen) ? u(S.focus) : u(S.new);
    };
    const select = h('select', { id: 'study-skill', 'aria-label': u(S.skill), onchange: e => pick(list.find(s => s.id === e.target.value)) },
      list.map(s => h('option', { value: s.id, selected: s.id === selected }, `${t(s.title)} · ${u(S.level)} ${s.grade} · ${status(s)}`)));
    const subject = h('select', { id: 'study-subject', 'aria-label': u(S.subject), onchange: e => { strand = e.target.value; selected = ''; revealed = false; viewStudy('#study-subject'); } },
      strands.map(s => h('option', { value: s, selected: s === strand }, strandName(s))));
    const modes = h('div', { class: 'chips study-modes', role: 'group', 'aria-label': u(S.title) },
      [['concept', S.concept], ['mind', S.mind], ['flash', S.flash]].map(([id, label]) => h('button', {
        id: `study-mode-${id}`, class: 'chip' + (id === mode ? ' on' : ''), 'aria-pressed': String(id === mode),
        onclick: () => { mode = id; revealed = false; viewStudy(`#study-mode-${id}`); },
      }, u(label))));
    let content = h('p', {}, u(S.empty));
    if (sk) {
      const graph = studyConnections(sk, all), canPractise = unlocked(sk, state.skills);
      const practice = canPractise ? h('button', { class: 'btn primary', onclick: () => startSkill(sk.id) }, u(S.practice)) : h('p', { class: 'muted small' }, u(S.locked));
      if (mode === 'concept') content = h('section', { class: 'card study-card' },
        h('div', { class: 'eyebrow' }, `${u(S.concept)} · ${u(S.level)} ${sk.grade}`), h('h2', {}, t(sk.title)),
        h('h3', {}, u(S.idea)), h('p', {}, t(sk.tip)),
        h('p', { class: 'muted small' }, `${u(S.needs)}: ${graph.prerequisites.map(p => t(p.title)).join(', ') || u(S.none)}`), practice);
      if (mode === 'mind') {
        const branch = (title, nodes) => h('section', { class: 'study-branch' }, h('h2', { class: 'study-branch-title' }, title), nodes.length
          ? h('ul', {}, nodes.map(s => h('li', {}, h('button', { class: 'btn study-node', onclick: () => pick(s) }, t(s.title)))))
          : h('p', { class: 'muted small' }, u(S.none)));
        content = h('section', { class: 'card study-card' }, h('div', { class: 'eyebrow' }, u(S.mind)),
          h('div', { class: 'study-graph' }, branch(u(S.needs), graph.prerequisites),
            h('div', { class: 'study-center' }, h('span', { class: 'muted small' }, `${u(S.level)} ${sk.grade}`), h('h2', {}, t(sk.title))),
            branch(u(S.next), graph.dependents)), practice);
      }
      if (mode === 'flash') {
        const index = list.findIndex(s => s.id === sk.id);
        const sample = flashSample(sk, rng(qSeed * 7919 + index));
        const rate = knew => { tally = tallyRecall(tally, sk.id, knew); if (index < list.length - 1) pick(list[index + 1], '#study-reveal'); else { revealed = false; viewStudy('#study-reveal'); } };
        const againRows = list.filter(s => tally.again.has(s.id));
        content = h('section', { class: 'card study-card' }, h('div', { class: 'eyebrow' }, `${u(S.flash)} · ${index + 1}/${list.length}`),
          h('h2', {}, t(sk.title)),
          sample ? [h('p', { class: 'muted small' }, u(S.tryQ)), h('p', { class: 'study-q' }, h('b', {}, t(sample.prompt)))] : h('p', {}, u(S.front)),
          h('div', { class: 'study-answer', 'aria-live': 'polite' }, revealed && [
            sample ? h('p', {}, t(sample.explain)) : null,
            h('p', {}, h('b', {}, `${u(S.idea)}: `), t(sk.tip))]),
          h('div', { class: 'actions' }, h('button', { id: 'study-reveal', class: 'btn primary', 'aria-expanded': String(revealed), onclick: () => { revealed = !revealed; viewStudy('#study-reveal'); } }, u(revealed ? S.hide : S.reveal)),
            sample ? h('button', { class: 'btn', onclick: () => { qSeed++; revealed = false; viewStudy('#study-reveal'); } }, `🔄 ${u(S.anotherQ)}`) : null),
          revealed ? h('div', { class: 'actions study-rate' },
            h('button', { id: 'study-knew', class: 'btn', onclick: () => rate(true) }, `✅ ${u(S.knew)}`),
            h('button', { id: 'study-again', class: 'btn', onclick: () => rate(false) }, `🔁 ${u(S.notYet)}`)) : null,
          h('div', { class: 'actions' },
            h('button', { class: 'btn', disabled: index <= 0, onclick: () => pick(list[index - 1], '#study-reveal') }, u(S.previous)),
            h('button', { class: 'btn', disabled: index >= list.length - 1, onclick: () => pick(list[index + 1], '#study-reveal') }, u(S.nextCard))),
          (tally.knew.size || tally.again.size) ? h('p', { class: 'muted small' }, `${u(S.tally)}: ✅ ${tally.knew.size} ${u(S.knewN)} · 🔁 ${tally.again.size} ${u(S.againN)}`) : null,
          againRows.length ? h('div', { class: 'study-again' }, h('p', {}, h('b', {}, u(S.againList))),
            h('ul', {}, againRows.map(s => h('li', {}, h('button', { class: 'btn small', onclick: () => startSkill(s.id) }, t(s.title)))))) : null,
          h('p', { class: 'muted small' }, u(S.honest)),
          practice);
      }
    }
    mount(header(), h('main', { class: 'wrap study' },
      h('button', { class: 'btn ghost small', onclick: () => go('home') }, `← ${u(S.back)}`),
      h('h1', {}, u(S.title)), h('p', {}, u(S.intro)), h('p', { class: 'muted small' }, u(S.note)),
      h('section', { class: 'card study-controls' }, h('label', { for: 'study-subject' }, u(S.subject)), subject,
        h('label', { for: 'study-skill' }, u(S.skill)), select, modes), content), nav('home'));
    if (focus) document.querySelector(focus)?.focus();
  }
  return { homeTile, openSkill, viewStudy };
}
