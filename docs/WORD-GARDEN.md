# Word Garden & Reading

From Home open **English Coach → Open Word Garden**. Since v2.14 it is an original, offline
class-4 garden: 148 English words in 10 themes (feelings, nature, school, home, body, food,
moving, describing, time, places) and three levels, each with one stated sense, English
definition, Hindi meaning, context-sensitive similar words, optional opposites, and an English
example with Hindi translation. Search English or Hindi locally and filter by theme and level.
It is **not** a Collins dictionary, a complete dictionary, a spell-checker, or a substitute for
expert review. Similar words can differ by meaning, register and context. Text was written for
this application, not copied from Collins or another proprietary dictionary. The 130 newer
words and 18 newer readings ship gzip-packed (`src/content/word-garden-more.js`, opened with
`unpack()`), so the screen shows a short loading line the first time.

**Readings.** 21 short original passages, 7 per level (🌱 Starter, 🌿 Explorer, 🌳 Brave
reader). Each has Hindi help, its own word list and three checks: *find it* (the answer is in
the text), *think it out* (a small inference) and *word sense* (meaning in context). A wrong
choice is greyed out and the child chooses again; the second miss shows a clue that points back
to the sentence. Stars are paid only for beating your own best first-try score: 1 per answer,
doubled at level 3, plus 2 the first time all three are right. The finish line praises effort
when the score is low ("you kept going until every answer was right").

**Word challenge.** Five words, three meanings each, drawn from one theme; words not yet known
come first. A word becomes "yours" the first time it is right on the first try (1 star, 2 at
level 3, once per word).

**Word of the day.** One level 2 or 3 word each day. The child writes their own sentence; a
local check asks for at least 4 words and the word itself, then praises it (2 stars once a
day). The sentence is never stored.

When the optional guardian read-aloud consent is enabled and the browser provides a voice,
children can listen to sentences, examples and words. Voices vary by device and can
mispronounce words; the app does not record audio or assess pronunciation. The suggestion line
compares existing reading and vocabulary estimates only when independent graded answers exist.
Word Garden never changes mastery, skill estimates or the review schedule. It saves only `wg`:
each reading's best score and day, the date each word became known, and the last
word-of-the-day date (see [DPDP.md](DPDP.md)).

## Before expanding

- Have English educators and Hindi-language reviewers validate the definitions, near-synonyms,
  examples, reading level, comprehension checks and cultural suitability with children.
- Develop a larger levelled corpus with a documented open licence and provenance, preserving
  age-appropriateness, context, offline size and secure content rendering. Do not imply that
  a small starter list has Collins-level coverage.
- Add validated phonics, grapheme/syllable segmentation and explicit pronunciation models
  only with expert review. Evaluate with teachers before making claims about reading gains.
- Design personalised spaced recall, age-appropriate goals, answer evidence and bounded
  opt-in storage/backup before tracking vocabulary, and assess privacy and consent implications.
- Test assistive technologies, child-facing voice controls, slow devices and physical mobile
  browsers. Speech recognition would require separate explicit consent, safety review and
  a reliable on-device implementation; it is not part of this release.
