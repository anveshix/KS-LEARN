# Life skills journey (जीवन कौशल)

KS-LEARN teaches school subjects well. This adds the skills a child of about ten needs for
everything else: getting along with people, knowing themselves, thinking for themselves,
handling money and everyday life, and being safe and smart with technology. These are the
skills that stay useful whatever job exists in 2040.

## 1. The skills map: five strands

| Strand | What it covers | Status |
|---|---|---|
| 🗣️ Communicate & connect (बोलो और जुड़ो) | listening, questions, explaining, feelings, saying no, sorry, solving disagreements, asking for help | **Built: Talk Trail** |
| 💛 Know myself, care for others (खुद को जानो, दूसरों की परवाह करो) | naming feelings, calming down, bouncing back, empathy | **Built: Heart Trail** |
| 🧩 Think, solve & create (सोचो, सुलझाओ, रचो) | asking why, weighing choices, breaking problems into steps, new ideas, learning to learn | **Built: Think Trail** (v2.13) |
| 🪙 Money & everyday life (पैसा और रोज़मर्रा का जीवन) | needs and wants, saving, planning time, helping at home, safety, nature | after |
| 🤖 Digital & AI smart (डिजिटल और AI की समझ) | privacy, checking what is true online, kind online talk, using AI as a helper | after |

Where this comes from (named in the app, never linked, because the app makes no requests):

- **WHO life skills** (the ten core skills, used by CBSE's life skills material): communication,
  interpersonal relationships, empathy, self-awareness, coping with emotions and stress,
  decision making, problem solving, critical and creative thinking.
- **WEF Future of Jobs Report 2025**: the core skills employers rank highest include analytical
  thinking, resilience and flexibility, leadership and social influence, creative thinking,
  self-awareness, empathy and active listening, curiosity and lifelong learning; AI and
  technological literacy grow fastest to 2030.
- **NEP 2020**: communication, teamwork, critical thinking, ethical and human values, digital
  literacy alongside subjects.
- **OECD Learning Compass 2030**: agency, and taking responsibility, reconciling tensions and
  creating new value.

Communication comes first because it appears in every one of these lists and a ten-year-old
uses it every hour of the day.

## 2. How the journey plays

- **Short stops, not lessons.** Each stop is one skill and one human value (respect, curiosity,
  helpfulness, honesty, courage, responsibility, fairness, trust). A stop takes 3 to 5 minutes.
- **Learn your own way.** Every stop can be learnt three ways, and the child picks:
  - 🎲 **Play**: two everyday situations (Indian homes, schools, playgrounds). Each option gets
    its own reply: best, okay, or think again. A missed option is set aside and the child tries
    again; nothing is counted. Best on the first try moves the child up to the tricky situation.
  - 🧱 **Build**: put together a sentence from word chips (in English and Hindi), hear it read,
    and say it aloud. There is no wrong build.
  - 🌍 **Try it**: one small mission at home, with a tip for the grown-up.
- **Your way first.** Once a child has clearly finished one way more than the others (at least
  two, and ahead), that way is shown first and marked "your way". All ways stay open. It is
  counted across every trail, because it is about the child: a way learnt on Talk Trail comes
  first on Heart Trail too.
- **Today's stop.** The trail suggests the first stop not started, then the one with fewest
  stamps. Every stop is always open; the child can go anywhere.
- **Stamps, not scores.** One stamp per way per stop (24 per trail). No stars, coins, timers or
  wrong-answer counts. Confetti when a stop gets all three.
- **Parent view.** In the parent area: stamps per stop, real-life missions done, and the next
  mission with its tip for the grown-up.

## 3. The Talk Trail stops

| # | Stop | Value |
|---|---|---|
| 1 | 👂 Listen like a detective | Respect |
| 2 | ❓ Ask great questions | Curiosity |
| 3 | 🎯 Say it clearly | Helpfulness |
| 4 | 💬 Say feelings with "I" | Honesty |
| 5 | ✋ A kind but firm "No" | Courage |
| 6 | 🤝 A sorry that mends | Responsibility |
| 7 | ⚖️ Solve a disagreement | Fairness |
| 8 | 🙋 Ask for help, speak up | Trust |

Safety content (stops 5 and 8: online strangers, getting lost, bullying) always ends at
"tell a trusted adult". The app never asks the child to type anything personal.

## 3b. The Heart Trail stops (मन की राह)

Four pairs: feelings, calming down, bouncing back, empathy.

| # | Stop | Value |
|---|---|---|
| 1 | 🌈 Every feeling has a name | Acceptance |
| 2 | 🫀 Clues in your body | Mindfulness |
| 3 | 🌬️ Calm the storm | Self-control |
| 4 | 🚦 Stop, think, choose | Wisdom |
| 5 | 🌱 Mistakes help me grow | Perseverance |
| 6 | 🏀 Bounce back after a bad day | Hope |
| 7 | 👟 Walk in their shoes | Compassion |
| 8 | 🤲 Small acts, big kindness | Kindness |

Ground rules for this trail, checked by `tests/life.test.mjs`:

- **Every feeling is okay; actions are the choice.** "Think again" replies talk about what was
  done, never about the child.
- **No labels, no health claims.** No diagnosis words, no therapy or medicine talk.
- **Heavy feelings go to a grown-up.** The tricky situations in "Calm the storm" and "Bounce back"
  (a feeling that stays big or sad for days) and online teasing in "Small acts" have "tell a
  grown-up you trust" as the best answer. The trail page says it too. The parent tip for
  "Bounce back" says when to talk to a doctor or the school counsellor.
- **Feelings stay on the screen.** Build sentences use feeling chips; the chosen feeling is never
  stored, same as every other choice.
- **Hindi without gendered verb endings** in build sentences (feeling nouns such as गुस्सा, उदासी
  in place of adjectives; subjunctive verbs such as बैठूँ, पूछूँ), so it fits any child.

## 3c. The Think Trail stops (सोच की राह, v2.13)

| # | Stop | Value |
|---|---|---|
| 1 | 🤔 Ask "why?" and "how do we know?" | Wonder |
| 2 | 🔎 Fact or opinion? Check first | Truth |
| 3 | 🧭 Weigh your choices | Good judgement |
| 4 | 🪜 Big job, small steps | Patience |
| 5 | 🧗 When it gets hard, keep going | Determination |
| 6 | 💡 Make new ideas | Imagination |
| 7 | ✅ Check and fix your work | Carefulness |
| 8 | 🧠 Learn how you learn | Love of learning |

Stop 5 is written for a child who gets upset when work is hard: getting stuck is treated as
normal and coming back is praised, and the parent tip says comfort first, then coach, and never
call the tears silly.
`tests/life.test.mjs` checks that its child-facing text has no shaming words.

## 4. Privacy

Saved per trail and stop (`state.life.talk`, `state.life.self`, `state.life.think`): the first date each way was
finished. Never saved: the option picked, the feeling chosen, the sentence built, what happened in
real life. See `docs/DPDP.md` and `sanitizeLife()` in
`src/core/life.js`.

## 5. Code

| File | Role |
|---|---|
| `src/content/life-map.js` | five strands and named sources (small, not packed) |
| `src/content/talk-trail.js` | Talk Trail's eight stops, bilingual, gzip-packed into the build by `tools/life-pack.mjs` |
| `src/content/self-trail.js` | Heart Trail's eight stops, packed the same way |
| `src/content/think-trail.js` | Think Trail's eight stops (why, facts, weigh, steps, stuck, ideas, check, learn), packed the same way |
| `src/core/life.js` | `TRAILS`, stamps per trail, "your way", today's stop, play rounds, sentence frames, content checker |
| `src/ui/life-ui.js` | `#life`, `#life/<trail>`, `#life/<trail>/<stop>`, Grow card, home tile, parent card |
| `tests/life.test.mjs` | content, logic, storage whitelist, packing |
| `tests/a11y.test.mjs` | axe scan of all three screens and every way, end-to-end stamps |

A new strand is a new content file with the same shape, its stop ids under `TRAILS` in `life.js`,
its stops in `lifeData()` in `tools/life-pack.mjs`, its name and intro in the life text files, and
its `open: true` on the map. `validateTrail()` checks every stop has three situations with exactly
one best option, sentence frames whose blanks match the chips in both languages, and Hindi in
Devanagari.

## 6. Next modules, in order

1. 🪙 Money & everyday life: needs and wants, saving jar, time plan, chores, safety.
2. 🤖 Digital & AI smart: privacy, true or fake, kind online, AI as a helper not a replacement.
