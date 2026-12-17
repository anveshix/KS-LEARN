# English Coach

Word Garden adds a small offline bilingual dictionary, contextual similar words and guided
short reading practice. See [WORD-GARDEN.md](WORD-GARDEN.md) for scope and limitations.

**Level first, then practice.** Open *English Coach* from the home screen.

1. **Level check** (`src/core/english.js`): 20 questions, one per topic, from class 3 to class 6
   (nouns, articles, pronouns, agreement, tenses, conjunctions, punctuation, polite English,
   modals, error-spotting, formal/informal, sentence order). It is a measurement: nothing is
   stored. The level climbs only while each lower class is passed (>= 60%; class 3 >= 50%), so a
   good class-6 answer does not hide weak basics. The report names strong and weak topic groups.
   Easy skills the app had fast-tracked for an older child, but the check shows are missing, go
   back to a normal start (`applyCheck`), so the gap is taught, not hidden.
2. **Booster**: 18 questions on the weakest topics (plus any unmastered prerequisite), interleaved,
   with a short lesson the first time. With no weak topic it gives hard practice.
3. **Topics**: every English skill by group, with progress; tap one to practise it.
4. **Talk Time** (rebuilt in v2.13): 24 class-4 talks in three levels (First words, Building
   sentences, Brave speaker), each on its own screen (`#english/talk/<id>`) in three steps:
   1. **Listen**: the model is read aloud by the browser, and the child reads it once along.
   2. **Say it your way**: sentence starters on screen; the child ticks an honest three-line
      self-check (full sentences, slow and clear, my own idea), and two ticks unlock "I said it!"
      for **1 star** the first time.
   3. **Brave voice**: a harder version (no screen, longer, because/but, a real listener) for
      **2 stars** the first time, or "Not today" with no penalty. Then three written sentences
      with the five-point checklist.
   Speaking is not scored: there is no speech recognition, by design (offline, no audio leaves
   the device). Only the first date a card was said, and said bravely, is kept (`state.talk`,
   `sanitizeTalk()` in `src/core/talk.js`). Content: `src/content/talk-cards.js`.

New skills (`src/content/bank-eng.js`, class 5-6): kinds of nouns, much/many/a few/a little,
a/an/the/no article, pronouns, subject-verb agreement, simple tenses, continuous and perfect
tenses, naming the tense, modals, adverbs, joining words, punctuation, question words, sentence
order, spot the correct sentence, paragraph order, polite English, complete the conversation,
formal vs informal, idioms. Tense questions are built from a verb table and the clue word, so
they never repeat and cannot disagree with their own answer.
