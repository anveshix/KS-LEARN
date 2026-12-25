# Architecture decisions (Super Grade)

The product brief for this upgrade named a modern stack: Tailwind, React Three Fiber,
Framer Motion, transformers.js. Some of those fit this repository and some fight its defining
property, so this note records what was chosen and why. Every later phase follows the same
rule: **the outcome is non-negotiable, the library is not.**

## What the repository already promises

1. `dist/ks-learn.html` is one file that opens from a USB stick with the network off.
2. Content-Security-Policy is `default-src 'none'` plus one hashed inline script and style —
   no CDN, no runtime fetch, no `unsafe-inline`.
3. `tools/verify-dist.mjs` fails the release if the script calls `fetch`, uses `eval` or
   `innerHTML`, loads an external host, or grows past 1600 KB (raised from 1560 KB for the bilingual offline Olympiad & Future Lab; the resulting single file is about 1571 KB) (raised from 1540 KB in v2.15.2 for the shared aurora and glass styling on every page, about 4 KB of CSS) (raised from 1460 KB in v2.15 for My notes: an on-device PDF reader with its own inflate, and the rules that turn English or Hindi notes into a mind map, flip cards and a quiz, about 57 KB with no runtime dependency) (raised from 1400 KB in v2.14 for the rest of the enrichment: 130 more Word Garden words, 18 graded readings and a 60-question Explorer quiz, gzip-packed at about 43 KB) (raised from 1350 KB in v2.13 for the Explore enrichment: six more story paths, the Think Trail, three new labs and 24 Talk Time cards; the story graphs ship gzip-packed at about 49 KB) (raised from 1200 KB in v2.12 for Story Time: 24 bilingual fables with listening and speaking checks, gzip-packed at about 73 KB) (raised from 1100 KB for diagrams on encyclopedia cards) (raised from 900 KB for the encyclopedia and again for learning memory, coins and certificates; its text is gzip-packed, so 66 bilingual entries cost about 26 KB). Since v2.9.0 the bundle ships Hindi as UTF-8 text rather than `\u` escapes (esbuild `charset: 'utf8'`), which took the single file from about 1222 KB to about 938 KB with no content removed; `verify-dist` checks it stays that way.
4. Zero runtime dependencies; one pinned build tool.

Any library that needs a network fetch, a worker/asset pipeline or a multi-megabyte payload
would delete promise 1 or 3. So the work is done in the existing vanilla module system
(`src/core`, `src/ui`) with the same CSP-safe DOM helper (`src/ui/dom.js`).

## Storage integrity (schema 3)

The state document is a child's whole history, so its failure modes are treated as product
defects, not edge cases.

- **Key and schema.** `kslearn.v3` (schema `v: 3`). A v2 document is read once from
  `kslearn.v2`, migrated through `sanitize()` and written under the new key; the old key is
  never deleted by the app, so a bad upgrade is recoverable.
- **One writer per device.** `src/core/lease.js` elects a writer with a 20-second lease. Other
  tabs are readers: they show a takeover card instead of saving, and a `storage` event can no
  longer replace in-memory state, abort a session or close the parent area. Taking over is a
  deliberate tap.
- **Checksummed backups.** Exports carry a 64-bit FNV-1a checksum over canonical JSON. A file
  edited by hand or truncated in transfer is refused with a clear message before anything is
  restored, and the parent sees a preview (child, class, skill count) before the second tap.
- **Two rolling snapshots.** At most one snapshot per day is kept in `kslearn.bak1` and
  `kslearn.bak2`. If the main document is unreadable, `load()` falls back through them and
  reports which copy was used; the damaged text is preserved in `kslearn.v3.damaged`.
- **Bounded state.** Log 6,000 rows, 4,000 days, 3,000 skills, 60 asks, 20 packs; imports are
  capped at 3 MB. `sanitize()` rebuilds every field, so no unknown key, prototype, absurd
  number or control character survives.

A wrong answer is never a reason to lose progress; neither is a second tab, a half-written
document or a hand-edited file.

## Library by library

| Brief | Decision | Why, and what the learner gets |
|---|---|---|
| **Tailwind** | Design tokens instead: one `:root` scale for colour, spacing, radius, elevation and motion in `src/ui/style.css` | Tailwind is a compile-time tool, not a runtime capability. The bento grid, glass surfaces, dark mode, reduced-motion and reduced-transparency support are all delivered as tokens and small utilities. No build dependency, no purge step, identical result. |
| **Glassmorphism / bento** | Implemented (`--glass`, `backdrop-filter`, `.bento`, `.b-*`, responsive 4/2/1 columns) | Matches the brief and stays legible at 320 px and in dark mode. |
| **Framer Motion** | CSS keyframes with a shared `--ease`, plus `prefers-reduced-motion` opt-out | The dopamine micro-animations (star pop, confetti, rise, pulse) are already CSS. A React animation runtime would add ~40 KB and a renderer for no visual gain. |
| **React / React Three Fiber** | Implemented as a purpose-built renderer in Phase 4 (`src/ui/gl.js`) | R3F needs React plus three.js (~600 KB minified), which alone would pass the 900 KB gate before any content. The Curiosity Labs (seven since v2.13) therefore use a small WebGL renderer (plus a software canvas fallback) inside the same single file, adding ~52 KB. Scene graph, camera, meshes, points and fallback are documented in [LABS.md](LABS.md). |
| **transformers.js (voice)** | Phase 3, with an honest split | The library runs on WASM/WebGPU, but model weights are tens of megabytes and would have to be downloaded, defeating offline-first. Phase 3 therefore: (a) uses the browser's own speech engine where it is on-device, and (b) offers a downloadable voice pack for a separate build so transformers.js can run with **zero network at runtime** and no telemetry. Audio never leaves the device in either path. |
| **Registration / login** | Device-local guardian account (PBKDF2 via WebCrypto + JS fallback), recovery code, 15-minute guardian session | A server-side email/password flow would break offline-first and create a children's database to protect, breach-notify and delete. The brief's privacy intent is met with a credential that never leaves the device; no OAuth, no email, no SMS. |
| **DPDP consent** | Fully implemented now (`src/core/consent.js`, `src/ui/consent-ui.js`) | See [DPDP.md](DPDP.md): purpose-by-purpose notice, guardian ceremony or issuer-signed token, digest-checked record, 12-month re-consent, withdrawal, erasure, grievance route. |
| **BKT / adaptive logic** | Implemented in Phase 2 (`src/core/bkt.js`, `mastery.js`, `scaffold.js`) | Per-skill Bayesian estimate with weighted evidence, per-learner slip/learn adaptation, retention for review ordering, and a fading Hint → Scaffold → Retry ladder. No dependency and no server; see [LEARNING.md](LEARNING.md). |

## Phase 2: the learning model

BKT runs in plain JavaScript, per skill, entirely on the device:

- a weighted log-odds posterior plus a learning transition (`p ← p + (1−p)·T`);
- `T` and `S` fitted per skill from this child's answers, with prior-mean shrinkage;
- item-level guess rate, so a four-option MCQ is not treated like a typed number;
- retention decay for scheduling reviews and checking mastery, never for rewriting state;
- a scaffolding ladder (prerequisite warm-up → worked/narrowed example → reveal → retry) whose
  depth fades as the estimate rises.

The answer log now carries the evidence weight, the ladder rung and the estimate each answer
was given at, which makes the model auditable and lets `refit()` rebuild adaptation from the
log after a restore. Full formulas, bounds and UI behaviour: [LEARNING.md](LEARNING.md).

## Phase 4: Curiosity Labs

Four on-device models (shapes, water cycle, day/night, plant parts), each with three
look-again questions and no mastery effect:

- procedural meshes and a Lambert shader, no textures, no assets, no network;
- orbit camera by drag, arrow keys and wheel; reduced-motion respected;
- a software canvas renderer when WebGL is unavailable, and a usable text path when neither
  exists;
- buffers, shaders and the animation loop released on route change;
- only local progress (opened, finished, tries) is stored; no telemetry, no camera.

Full design, accessibility and limits: [LABS.md](LABS.md).

## Phase 5: wellbeing, quests and stories

A five-petal Panchakosha wheel, a gentle active-use timer with a real 4-2-6 breathing break,
three self-chosen daily quests and four branching moral stories. The design choices worth
recording:

- **CSS, not canvas, for the wheel.** Conic gradients, repeating radial rings and five
  positioned buttons keep the screen sharp at any size and usable in the text-only fallback.
- **One clock for the breath.** Animation, phase word, countdown and reward all read the same
  elapsed time, so they cannot disagree. Reduced motion keeps the numbers and drops the scale.
- **A nudge, never a lock.** The timer counts active seconds (gaps are rest), resets on a
  real pause, and its limit is a guardian choice behind the PIN. No screen is ever blocked.
- **Autonomy before progress.** The child picks one of three deterministic daily offers and
  may switch only before progress, so a choice is never taken away. No streak, no loss.
- **Stories are graphs in memory.** Validation proves reachability and acyclicity; the test
  suite walks every path. The chosen path is never written to storage — only seen/finished/
  reflected counts, so no behavioural profile of a child can be built from it.

Full design and the exact stored fields: [WELLBEING.md](WELLBEING.md).

## Rules for later phases

- A dependency is allowed only if it keeps the single-file, offline, CSP-hashed build under
  the size gate, or if it is confined to an explicitly optional build.
- No behavioural tracking, ever. Any feature that needs it is redesigned.
- Anything that touches a child's data gets a purpose in `POLICY` and a line in DPDP.md
  before it ships.
- Every phase ends with `npm run check` green: content audit, unit tests, build, dist verify.

## Every save is a commit (v2.14.1)

`persist()` in `src/ui/app.js` is the one place a change reaches storage, so it also finishes
whatever the change completed, in the same call: the chosen daily quest is paid the moment its
goal is met (`autoClaimQuest`, with a "Quest complete!" toast, no Claim press needed), badges,
levels and the weekly passport are settled, and the result is written to `localStorage` before
the function returns. Nothing waits for a visit to Home or the quest screen, so a reload or a
closed tab keeps it. Rewards that a screen does not show itself are celebrated as soon as no
practice session is running; `settleNow()` hands any unshown rewards to the screen that asks.
During a practice session only the quest is paid, so the end-of-session summary keeps its own
mission bonus. Leaving the page (`visibilitychange` to hidden, `pagehide`) saves once more, but only from the tab that already holds the writer lease, so a reload never opens read-only. The
once-a-15-seconds wellbeing clock save is light and skips this work.

## Records are never lost (v2.15.7)
A guardian reported all records gone after an app update and a login attempt. Cause found in code: `sanitize()` dropped a
profile whose name or PIN record did not validate, so the app offered "create a learner" and that form replaced every
saved answer; and nothing brought records back when the main key was missing. Fixes, all in `src/core/store.js`:
- A profile on this device is repaired, not dropped (`sanitize(raw, true)`); imported files stay strict.
- `save()` refuses to replace a document that holds a child with one that does not.
- Copies: two daily snapshots, one before every app version (`kslearn.pre`), one per month for the newest 8 months
  (`kslearn.keep.YYYY-MM`), unreadable documents set aside in three never-overwritten slots.
- A missing main key restores the newest copy. A profile-less start with copies on the device shows "bring these records back".
- Parent > Backup lists every copy. Only the typed ERASE removes them (`wipeCopies`); `kslearn.undo` is kept.
- v2.15.8 vault: `kslearn.vault1..8` hold the fullest copy of each child (name + profile date), filled at load and before any
  overwrite, so daily rotation or a second profile cannot push records out. `dumpAll()` saves every key to a file.
