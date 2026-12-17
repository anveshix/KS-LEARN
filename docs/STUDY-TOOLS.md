# Study cards and mind map

The Study tools tile on Home, or the button in a skill's map sheet, opens three
read-only views built from the actual curriculum (including validated local content packs):

- **Concept card:** the skill title, its existing teaching tip and direct prerequisites.
- **Mind map:** direct prerequisites → selected skill → direct dependents. Select a branch
  to navigate. This is a local relationship map, not a free-form editor or an AI-generated map.
- **Flashcard:** (v2.13) the front is a real question from the skill's own generator, when it
  reads on its own (no code, grid, matching list, passage or dictation); otherwise "explain this
  idea in your own words". Reveal shows the worked explanation and the key idea; "Another
  question" draws a new one. The child then rates "I knew it" or "Not yet", and "Not yet" skills
  are listed with a practise button. The tally lives only on screen: nothing is saved, and it
  never touches mastery or review dates.

Cards and their order use existing device-local progress. Within the selected subject,
due mastered skills come first, then previously attempted/seen unmastered skills (weakest
estimate first), then new skills, then other mastered skills. Only enabled subjects at or
below the child's current class are shown; map edges to other skills are omitted. The current
prerequisite gate is respected when starting practice. Card browsing and revealing never store
answers, change mastery, earn stars, or reschedule a review. Use normal practice to provide
independent evidence. No additional tracking, storage or network access is introduced.

The Hindi/English material is the existing skill content; a concise tip is not a substitute
for a teacher-authored, fully worked concept lesson. Some skills have no prerequisites or
dependents. Each map shows immediate connections, not an entire course graph. Flashcards do
not have their own per-card spaced-repetition scheduler, ratings, or reminders; the ordering
uses the app's existing skill review dates. Selecting a subject may show no skills if that class
has no available content in it.

## Repository comparison and design choice

- [Markmap](https://github.com/markmap/markmap) (MIT) turns Markdown into foldable visual
  mind maps. Its navigable branches informed the skill-link view. It is a general-purpose
  Markdown/SVG/canvas tool; this app already has a validated prerequisite graph and a strict
  offline single-file size and security budget, so it was not integrated as a dependency.
- [Anki](https://github.com/ankitects/anki) is a spaced-repetition flashcard application.
  Its reveal-after-recall interaction informed the flashcard. This implementation is not
  Anki or its scheduler; the existing skill review schedule remains the source of due dates.
- [LearnKit](https://github.com/ctrlaltwill/LearnKit) (MIT) combines notes, flashcards,
  reviews and tests in Obsidian. It illustrates a fuller study workflow; its vault/plugin
  architecture is not a match for this app's self-contained, child-oriented offline design.

Only high-level ideas were considered; no code was copied or repositories installed. Check
upstream licenses and dependency/security consequences before incorporating their code later.

## Next improvements for a modern personalised learning app

1. **Content quality and depth:** teacher- and subject-expert review of Hindi/English tips,
   examples and misconceptions; add worked examples and richer cards for each class, especially
   the smaller class 3 and incomplete class 8 coverage.
2. **Real card learning:** author atomic question/answer cards and validate their answers;
   add a transparent per-card recall schedule and safe bounded local persistence/backup,
   only after deciding how recall evidence differs from graded mastery.
3. **Explainability and control:** make recommendations explain *why* each item is offered,
   let the child/guardian set goals and pacing, and avoid presenting uncertain BKT estimates
   as definitive measures of ability.
4. **Accessibility and learner research:** test keyboard and screen-reader flows, contrast,
   physical phones, slow devices and installed/offline updates with children and teachers;
   add adjustable type/spacing and more complete Hindi/audio support.
5. **Progress and continuity:** age-appropriate insights and recovery guidance, reliable
   backups and optional guardian-controlled multi-device sync. There is currently no cloud
   sync, separate student account, teacher dashboard or assignment workflow; any future sync
   needs a separate privacy/security and consent design.
6. **Evaluation:** compare learning and retention against ordinary practice with opt-in,
   ethical studies; validate algorithm parameters and recommendation fairness. Passing
   software tests alone does not show improved educational outcomes.

## My notes: mind map and flip cards from your own text (v2.15)

The 📝 tile on Home opens **My notes**. The child (or a parent) pastes a lesson, types notes,
or opens a `.txt` or `.pdf` file. Everything runs on the device: no upload, no network, no AI
model. A PDF is read by a small built-in reader (`src/core/pdf-text.js` with
`src/core/inflate.js`): Flate, ASCII85 and hex streams, object streams, ToUnicode maps,
WinAnsi and `/Differences` encodings, and `/ActualText` spans (how many Hindi PDFs keep their
real text). The text lands in the editable box first, so anything odd can be fixed before
making the set. Scanned PDFs (pictures only), locked PDFs and files over 20 MB get a kind,
honest message instead.

`src/core/notes.js` then makes, with plain rules that work for English, Hindi and a mix:

- **Mind map:** the title in the centre, one branch per heading (or per key idea when there
  are no headings), up to four leaves per branch. Tapping any node shows the line from the
  notes it came from.
- **Flip cards:** up to 30, in the order of the notes: definitions ("X is …", "… is called X",
  "इसे X कहते हैं", "X कहलाता है"), question/answer lines, glossary lines, a few
  fill-the-gap sentences and one "what did you learn about …?" card per heading. After flipping,
  "I knew it" or "Not yet" is saved at once; "Not yet" cards come first next time.
- **Quick quiz:** up to 8 fill-the-gap questions with four choices. The first try counts.
  Stars pay only for beating the best score, plus one for the first perfect round.

Kept: the set (name, map, cards), each card's last rating and the best quiz score
(see [DPDP.md](DPDP.md)). Never kept: the pasted text or the file. At most 8 sets; the child
can delete any. The rules find headings, definitions and key words; they do not understand
the text like a teacher, so a set from dense or designed notes may have a few weak cards.
PDFs whose fonts scramble Hindi letter order can show wrong matras; the editable box is
there for that.
