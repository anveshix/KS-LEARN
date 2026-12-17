# Content coverage: what this release can honestly teach

KS-LEARN's marketing says “class 3–9”. The curriculum does not yet support that sentence
evenly, so the app now makes a narrower, enforced claim and names the gap instead of papering
over it.

## The gate

`tools/content-gate.mjs` runs in `npm run check` and in CI. It:

1. publishes the minimum a class must meet before the app may offer it;
2. measures the real curriculum against that minimum;
3. fails the build if a declared class stops meeting it, or if an undeclared class starts
   meeting it (which means the declaration is stale).

| Minimum per class | Value |
|---|---|
| Skills | 8 |
| Maths skills | 3 |
| Language skills (English or Hindi) | 1 |
| Distinct strands represented | 3 |

Why these numbers: eight skills is roughly two short missions with variety; three maths skills
keep the daily mixed mission numerically meaningful; one language skill stops a “bilingual”
class from being maths-only; three strands preserve the multidisciplinary intent of NEP 2020.

## Measured coverage (this release)

| Class | Skills | Strands | Maths | Language | Supported |
|---|---:|---:|---:|---:|---|
| 3 | 11 | 4 | 4 | 4 | Yes — FLN starter set (EVS, English, Hindi) |
| 4 | 90 | 8 | 13 | 21 | Yes |
| 5 | 95 | 8 | 26 | 38 | Yes |
| 6 | 36 | 8 | 11 | 10 | Yes |
| 7 | 13 | 5 | 6 | 1 | Yes |
| 8 | 3 | 2 | 2 | 0 | **No** |
| 9–12 | 0 | 0 | 0 | 0 | **No** |

`SUPPORTED_CLASSES = [3, 4, 5, 6, 7]` in `src/core/planner.js` is the single source of truth.
The setup form, the parent settings and the gate all read it. The class list no longer offers
9–12, which never had content.

## What a child in another class sees

- **Class 3:** offered as a small starter set, including maths, English, Hindi and EVS;
  it is not a complete class-3 curriculum. The “content in progress” card identifies
  enabled strands without content at or below the learner's class.
- **Class 8+:** the profile can advance into class 8 after a school year, so the same
  “content in progress” card appears and the mission builder uses only what exists.
- **Above-class work** is never selected invisibly. When a class is exhausted, the planner may
  return an explicit `ahead` step, and every question card labels it “one class ahead”.

## Deeper domains (v2.10)

46 new skills and 29 deeper fact banks, across all eight domains (maths money, measures, data,
calendar, Roman numerals, estimation; reasoning series, analogies, ranks, puzzles; coding
algorithms, tracing, loops, bugs; Hindi anekarthi, lokokti, upsarg, shrutisam; English
homophones, prefixes, collective nouns, story order; science seeds, forests, safety, life
cycles; social science symbols). The new fact rows live in `src/content/deep-rows-data.js`;
the build ships them gzip-packed (`deep-rows-packed.js`, about 62 KB for 174 KB of text) and
`content/deep-store.js` opens them once at start. Existing rows keep their keys, new rows
follow them, so earlier answers still map to the same questions. Hindi idioms, sandhi rows and
class-5 grammar categories would benefit from a Hindi teacher's review.

## Every subject at class 4 (v2.11)

43 new class-4 skills so every tile in "Practise a subject" has at least 11 class-4 topics
(maths 17, English 13, Hindi 12, science 12, reasoning 12, coding 12, GK 11, social science 12).
They live in `src/content/c4-think.js` (reasoning and coding), `c4-gk.js` (GK banks) and
`c4-world.js` (social science, science, Hindi, English). Their fact rows, and the rows of the
base banks in `bank-sci.js`, `bank-t.js` and `bank-more.js`, now sit in `deep-rows-data.js`
and ship packed; `F(..., null)` reads them through `FD`. Disputed or changing facts (helpline
numbers, records, renamed places) are left out on purpose. Hindi number names and a few words
(बछेड़ा, शकरखोरा, किलकिला, बावड़ी, भानजा) would benefit from a Hindi teacher's review.

## Story Time (v2.12)

24 bilingual fables in Explore: 15 from the Panchatantra (13 in `fables-pt.js`, the last two
in `fables-hp.js`) and 9 from the Hitopadesha. Each has 5 to 7 short pages, a moral, a "brave
like the story" line, 3 words to catch, 4 listening questions (each tied to the page that answers
it) and 3 speaking prompts. `validateFables()` in `src/core/fables.js` checks every field; run
`node tools/fable-pack.mjs` after editing to refresh the shelf index. Deaths and violence in the
traditional plots are softened for a class-4 reader (the crocodile is outwitted, the heron is
sent away, the hunter is escaped). Words that would benefit from a Hindi teacher's review: कील,
टब, कौवी, टिटहरी, बिल्ला, ख़याली पुलाव, हथिनी, and the animal-sound spellings.

## Explore enrichment (v2.13)

- **Story paths:** six more (`stories-more.js`: stage fright at assembly, a sum that will not
  open, lost at the mela, Nani's broken vase, standing by a teased classmate, the race you
  trained for), ten in all. The graphs ship packed; run `node tools/story-pack.mjs` after
  editing any story to refresh `story-index.js` (a test fails if you forget).
- **Think Trail:** eight life-skills stops in `think-trail.js` (see docs/LIFE-SKILLS.md).
- **Labs:** Sun and shadows, Clock workshop, Fraction bar (see docs/LABS.md).
- **Talk Time:** 24 class-4 talks in three levels in `talk-cards.js` (see docs/ENGLISH.md).
- **Flashcards** now ask a real question from the skill's own generator (see docs/STUDY-TOOLS.md).
- **My Progress** has an Explore journey card: done counts for every corner, what the child
  shines at, and one brave next step.

Hindi a teacher could review: ममेरा भाई, फुस्स, भिनभिनाता, चरमराता, झेंपकर, "नंबर दूसरा, पर
लड़का पहले दर्जे का", सिपाही दीदी, सहायता केंद्र (stories); अचरज, हौसला, सूझ-बूझ, जोड़-पहेली,
"पहाड़ों में कच्चा" (Think Trail); किरदार, विनम्रता से, कदम-दर-कदम, तुलना, विषय (Talk Time).

## Adding content

Two routes:

1. **In the repository** — add skills to `src/content/`, run `npm run check`, then update the
   constants in `tools/content-gate.mjs` (`MINIMA`) and `SUPPORTED_CLASSES` only when the
   curriculum genuinely meets them. The gate will fail until both agree.
2. **By pack** — a parent or teacher imports a validated pack (`src/core/packs.js`). Packs are
   checked item by item, are capped at 300 skills, and never override an existing id.

## What still needs authoring

In priority order for NEP 2020:

1. **Deepen class 3**, including language and EVS (the existing 11-skill starter set is not
   a complete foundational curriculum).
2. **Class 8** — one full set across maths, science, language and social science.
3. **Class 7 English and world** — currently one Hindi skill and no English.
4. **Class 9** — nothing exists; do not advertise it.
5. **Item formats** — speaking, listening, drawing and performance tasks, not only MCQ,
   numeric, fraction, ordering and matching.

Until then the honest sentence is: **“Class 3–7, with class 8 in progress.” Class 3 is a thin starter set (11 skills); deepen it next.**

## Class 6 focus: hard class-5 practice

`HARD_FROM = { 6: 5 }` in `src/core/planner.js`. For a class-6 learner about 35% of each mission
is **hard** practice: class-5 skills (unlocked) plus the learner's own mastered class-6 skills,
round-robin across every strand, weakest first, rotated by day so different skills appear each
time. Hardness is chosen at draw time (`src/core/challenge.js`): the generator is sampled
several times and the most demanding question (bigger numbers, more misconception traps) is
served. Nothing above class 6 is served, and each such card is labelled "💪 challenge".

## Code Studio (Class 4+)

Block-based turtle graphics (`src/core/blocks.js`, `src/ui/studio-ui.js`), played as a game: Kachhu the turtle (कछुआ) is the guide and the sprite, missions sit on a quest path, and each mission shows its goal in a speech bubble with a hint, a dotted "goal shape" to trace, and a worked answer that opens only after the hint. Runs animate step by step (speed 🐢/🐇/⚡) while the running block glows; short tones play unless the child mutes them. Blocks unlock by class (4: move/turn/repeat/pen/stamp/sparkle/background; 5: step variable; 6: mirror copies). 10 missions check what was drawn, not which blocks were used, and each worked answer is verified by the tests. Finishing a mission rates it 1–3 stars against the worked answer's block count (`rate()`): this rating is for fun and is shown only; reward stars are still paid once per mission. Layout: phone keeps the stage at the top and the block tray at the bottom on screen; tablet uses two columns; laptop uses three (blocks, code, stage). Stored on-device: mission completion dates (`state.code.done`), best rating per mission (`state.code.best`), the sound setting (`state.code.quiet`) and up to 8 named programs in "My gallery" (`state.code.gallery`); pictures are never saved or sent. Blocks can be dragged (pointer events) or tapped; linked skills: `SKILL_MISSION` in `blocks.js`.

## Encyclopedia "think" entries

`src/content/encyclopedia-plus.js` holds Class 5+ entries (universe, science, social science, tech and AI). Each has a surprising fact, a "Think" question and a hidden answer, so the child reasons before reading. Wording is original; numbers are rounded. Extend by appending rows (12 fields); a teacher should review new rows.

## Subject enrichment (Encyclopedia)

`src/content/encyclopedia-subjects.js` adds 35 think-first entries across English language (`en`), Hindi language (`hi`), Logic and puzzles (`lg`), Coding and computers (`cd`), General knowledge (`gk`) and Maths (`ma`). Each is one fact, a "Think" question and a hidden answer, in both languages, and was written from standard references. A teacher should review them before wider release. Not yet done: a full rewrite of all 158 skill tips into lessons, which is a larger job.

## Encyclopedia diagrams

`src/ui/enc-visuals.js` holds 12 schematic diagrams (Earth's layers, the Moon, rainbow, heart, binary, Tower of Hanoi, pigeonhole, odd-number squares, 3-4-5 triangle, Logo square, Nepal's flag, Gauss pairing). They are drawn with the DOM API, not innerHTML, and keyed by the entry's English title; a test checks each key matches a real entry. Other entries still have only the emoji. Adding more is one function per entry.

## Remaining enrichment (v2.14)

- **Word Garden:** 148 words in 10 themes and 3 levels, 21 graded readings with three kinds of
  check, a theme word challenge and a word of the day (see [WORD-GARDEN.md](WORD-GARDEN.md)).
  New content lives in `src/content/word-garden-more.js`; `buildGarden()` checks ids and fields.
- **Explorer quiz:** 60 questions, 4 for each of the 15 encyclopedia topics
  (`src/content/enc-quiz.js`). Each item names the exact card it comes from; `validateQuiz()`
  checks the title exists, the text is bilingual and the answer index is valid. A miss offers
  "Open the card"; a second miss shows a clue. Stars only for beating your best: 1 per
  first-try answer, plus 3 the first time all four are right.
- **Daily quests:** 12 quests. The breathing quest is replaced by "One good pause" (a riddle,
  a stretch or resting your eyes). New quests cover Talk Time, a brave voice, Story Time, a
  graded reading, five new words, an Explorer quiz and a 20-question marathon. Brave quests are
  marked and pay more stars, and the chosen quest has a "Go there now" button.
- **My Progress:** the Explore journey card now also counts Word Garden readings and words, and
  Explorer quizzes.
- **Not changed:** Code Studio (approved as it is in v2.11 PR 21).
