# The learning model (Phase 2)

Two pieces, both on the device: a Bayesian Knowledge Tracing (BKT) estimate per skill, and a
recursive scaffolding ladder that decides how much help a missed question opens.

Nothing here is a grade, a rank or a prediction about the child. It is a model of *what to
practise next*, kept deliberately legible so a parent can read it.

## 1. BKT, per skill

Every skill has its own state (`src/core/mastery.js`) and its own estimate `p = P(known)`.
The maths is in `src/core/bkt.js`, with no dependencies.

Four parameters, all visible in one object:

| Parameter | Meaning | Starting value |
|---|---|---|
| `L0` | prior probability the skill is already known | 0.20 (0.60 for a foundation skill from an earlier class) |
| `T` | chance of learning from one practice opportunity | 0.12 |
| `G` | chance of a correct answer without knowing it (guessing) | from the item: 1/options, 1/orderings, 0.02 otherwise |
| `S` | chance of a wrong answer despite knowing it (slip) | 0.10 |

One answer is a weighted Bayesian update followed by a learning transition:

```
posterior = P(mastered | answer)              # Bayes, in log-odds
p'        = posterior + (1 − posterior) · T   # learning happens on every opportunity
```

### Evidence is weighted

A correct answer after help is weaker evidence than a cold first attempt. The weight scales
the update in log-odds, so it is exactly a fraction of the evidence:

| Where the answer came from | Weight |
|---|---|
| First attempt, no help | 1.00 |
| A retry after a hint | 0.75 |
| A prerequisite warm-up | 0.50 |
| A worked example or smaller version | 0.50 / 0.45 |

Assisted answers are recorded in the log with `a: 1`, their weight `w` and their rung `lv`.
They move `p` and are counted in the parent view, but they are **not** graded evidence: they
do not increment `n`/`c`, cannot trigger mastery, and earn no stars.

### The parameters adapt

`T` and `S` start at the classroom values and move with this child's answers, shrunk towards
the prior so a short run cannot swing them:

* **Slip** rises when the model thought a skill was secure (`p ≥ 0.85`) and the child still
  missed: `(errors + 1.2) / (attempts + 15)`, bounded 0.03–0.25.
* **Learn rate** follows the graded success rate: `0.65 · 0.12 + 0.35 · (0.06 + 0.14 ·
  success)`, bounded 0.06–0.18.
* Counters live on the skill (`hn`, `he`, `ln`, `lc`) and are sanitised on load.
* New log rows carry `p0`, the estimate the answer was given at. `refit(states, log)` can
  re-derive the counters from the log alone — used after a restore, where an older save has
  no counters. The app calls it with `onlyMissing`, so a skill that already has personal
  values is left untouched; called without that flag it is a full, idempotent re-fit.

Guess stays item-level, because a four-option question really does give a 25% chance and a
numeric answer does not. The model is honest about that difference.

### Mastery and review

Mastery is a claim about **later recall**, so it cannot be earned inside one sitting.

A skill becomes a *candidate* when all of these hold:

1. `p ≥ 0.95`;
2. enough graded evidence: 4 answers (2 for a foundation check);
3. the last two graded answers were right.

The candidate is recorded with a date (`cand`). It is mastered only when the child answers it
correctly **on a later day** and predicted recall across that real gap is at least 0.8 (using
the classroom slip, so a shaky patch can never make mastery permanently unreachable). Four
same-day answers produce the `nearly` event and the line “answer it correctly tomorrow”, not
a mastery badge.

Once mastered, reviews are scheduled at 2, 5, 12, 30, 75 and 180 days. A missed review is
information, not a verdict:

- the estimate moves down through the normal BKT update (no artificial cap at 0.5);
- the skill is marked as needing review and comes back **tomorrow**;
- mastery is only withdrawn if repeated misses push `p` below 0.6.

Early practice of a mastered skill never stretches its next review date. The assessment and
test modes never touch any of this state: a test is a measurement, not practice.

### Forgetting

`retention(p, days)` predicts the chance of a correct answer after a gap, using an exponential
decay of 2% per day and the personal slip/guess. It is used for two real decisions — ordering
due reviews (most forgotten first) and the *delayed* mastery check across the gap since the
candidate date — but it **never rewrites the stored estimate**. Time away is not treated as
forgetting: only answers move `p`.

### Choosing what to practise

Within the current class, `rankFrontier` orders open skills by the zone of proximal
development (`priority` peaks around `p ≈ 0.55`), so a partly-learned skill comes before a
brand-new one or one that is nearly secure. The session then stays with that skill until it
is mastered or set aside after three misses in a row. Due reviews are ordered by predicted
retention, not just by date.

## 2. Recursive scaffolding

`src/core/scaffold.js` builds a short ladder for each miss:

```
hint  →  rung 1  →  rung 2  →  reveal  →  retry the original question
```

* **Hint** — the misconception-specific fix when the wrong option reveals one, otherwise the
  skill's tip.
* **Rung 1** — a prerequisite warm-up (when the weakest available prerequisite is shaky,
  `p < 0.5`) or a worked example from the same skill. When a skill has several prerequisites,
  the warm-up uses the one with the lowest estimate; ties follow curriculum order and a missing
  estimate uses the new-skill prior of 0.2.
* **Rung 2** — the other of those, or a narrowed version of the same question (MCQ options cut
  to two) where the format allows it.
* **Reveal** — the answer and explanation, plainly, unscored.
* **Retry** — the original question, once, with the comeback reward if it is right.

Depth is capped at two scaffold questions (`MAX_DEPTH = 2`), then the reveal. A missed scaffold
opens the next rung; it never loops back to the same question.

### Recent patterns and targeted practice

The app also looks at the last eight **graded first attempts for the same skill** in the local
answer log. Two unresolved misses with the same authored misconception tag suggest a practice
cue, not a diagnosis. A correct independent answer on a question carrying that tag reduces the
cue; an assisted answer or an unrelated correct answer does not. Old attempts fall out of the
window. Older backups without question tags remain usable: their answers age out normally, but
cannot retroactively show which misconception a correct answer tested.

When a cue exists, the question generator samples up to 12 ordinary seeded questions from that
same skill and prefers a fresh one carrying the tag. Challenge mode still chooses a difficult
question among the matching samples. If no match is available, it falls back to a fresh regular
question; it never fabricates a misconception or jumps to a different class. For a scaffold,
the current miss's tag takes priority, and narrowed multiple-choice questions retain its relevant
distractor when possible. Content without misconception tags, including imported packs, still
receives skill-level support based on recent misses and mastery; it cannot offer specific
misconception targeting until its questions carry appropriate tags.

This applies to the shared graded practice engine across all eight curriculum strands, including
imported skills. Tests do not use the pattern or write practice evidence. Labs, stories,
wellbeing and other ungraded activities are not converted into assessments or tracked as skill
errors. The existing answer log stores up to eight authored tag identifiers per graded item so
relevant independent success can be recognised; no answer text or new profile is collected.

### Fading

Support fades as the estimate rises (`buildLadder`), but recent repeated difficulty can add
support without changing the stored mastery estimate: two misses among the last four graded
attempts open at least one rung, and three misses or a recurring tagged misconception open the
full ladder. After a missed scaffold, the next rung is regenerated from the latest prerequisite
estimates, without repeating the first rung, and remains capped at two scaffold questions.
The learner can still choose a retry instead of the ladder.

The baseline when there is no repeated difficulty is:

| `p` | Support opened |
|---|---|
| ≥ 0.85 | hint + retry first; the ladder is one tap away if the child asks |
| 0.50–0.85 | hint + one rung + retry |
| < 0.50 | hint + the full ladder + retry |

Wrong answers are never painted red. The styles are `feedback try` (a soft amber outline) and
`feedback note`; the word "wrong" is not used.

### What the parent sees

The parent area gains one card, "How the learning model sees it":
average estimate across practised skills, skills practised, share of answers given after help,
and how many skills need a re-teach. It also states how many skills have their own fitted
slip/learning rates. Strand-level averages are available from `learningModel()` for future
views. No ranking, no comparison with other children.

## 3. The domain coach and harder-work stars (v2.10)

`core/drive.js` reads the child's own recent log, on this device only, and keeps every domain
in play. Nothing here is a grade or a rank; it only changes what today's mission holds and how
stars are paid.

| Status | Rule (last 14 days, first-try answers, help excluded) | What the coach does |
|---|---|---|
| weak | accuracy under 60% over 6+ answers | joins today's mission first; answers there earn a **brave** star |
| strong | 85%+ over 10+ answers | up to 2 **challenge** steps at the own class (never a new topic) |
| idle | not practised for 5+ days | joins today's mission |
| new | no answers yet | joins when the weekly passport needs it |

- **Must-do domains**: up to 3 a day, weak first, then idle or unstamped ones. Maths and a
  language stay; the rotating domain gives way so a mission keeps its length.
- **Weekly passport**: 4 right first-try answers in every available domain, Monday to Sunday.
  A full passport pays 30 stars once a week and counts toward the all-rounder badges.
- **Stars per right first-try answer** (`starsFor`): 1, +1 challenge, +1 ahead of class,
  +1 brave (weak domain), +2 every 5 in a row; mastering a skill pays 5 (8 in a weak domain).
  A wrong or second try pays nothing, so stars stay honest.
- Home shows the coach card: passport stamps, today's must-do line, the strong domain, and a
  "How to earn more stars" list. Each right answer says why its stars were paid.
- **Error guard**: a question that cannot be made sets that skill aside for the session and the
  session goes on; a screen error shows "Back home" and "Reload" with progress saved.

A simulated fortnight (child strong in maths, weak in Hindi) gave Hindi a place every day with
brave stars, two maths challenge steps a day, and a full passport by day 5 of each week.

## Files

| File | Responsibility |
|---|---|
| `src/core/bkt.js` | priors, log-odds update, transition, retention, ZPD priority, parameter fitting, log refit |
| `src/core/mastery.js` | stored skill shape, evidence gate, delayed mastery check, review schedule, events |
| `src/core/adaptive.js` | recent independent patterns, misconception tags, bounded targeted draws |
| `src/core/scaffold.js` | dynamic ladder construction, fading, evidence weights |
| `src/core/session.js` | graded answers, assisted practice, focus, logging |
| `src/core/planner.js` | ZPD ordering, retention-ordered reviews |
| `src/core/insights.js` | `learningModel()` and the existing parent summaries |
| `src/ui/app.js` | ladder UI, fading choice, parent card |

Tests: `tests/bkt.test.mjs`, `tests/scaffold.test.mjs`, plus the existing mastery and session
tests (`npm run check`).

## Privacy

The model is arithmetic on the device. No answer, estimate or parameter is transmitted;
there is no analytics call anywhere in the build (`tools/verify-dist.mjs` enforces it). The
answer log is part of the same local document as the rest of the progress, is included only
when a parent exports a backup, and is deleted by the account-authorised erase. The DPDP
purpose is `teach` (essential), described in [DPDP.md](DPDP.md).
