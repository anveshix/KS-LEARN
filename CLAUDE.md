# CLAUDE.md — KS-LEARN

Offline-first personal mastery-practice app for one child (classes 3–7, Hindi + English). Vanilla JS modules,
no framework, zero runtime dependencies. Output is ONE file, `dist/ks-learn.html`, plus `dist/pwa` for Pages.

## Commands (Node 20+)
- `npm ci` then `npm run check` — content audit → content gate → unit tests → build → dist verification. Must be green before every push.
- `npm run e2e` — build + Playwright (`e2e/app.spec.mjs`, base URL 127.0.0.1:4173). Run before a PR, not after every edit.
- Deploy: push to `main` → `.github/workflows/static.yml` builds, verifies and publishes to GitHub Pages.

## Map
- `src/core/` logic (store.js = state `kslearn.v3`, lease.js = one writer per device, bkt.js/mastery.js = learning model,
  planner.js, quests.js, rewards.js, coach.js, notes.js). `src/ui/` screens (`*-ui.js`), `dom.js` = the only DOM helper.
- `src/content/` question banks, stories, fables, encyclopedia (many are gzip-packed `*-packed.js`).
- `tools/` build, audit, content gate, verify-dist. `tests/*.test.mjs` node:test. `docs/` design notes (read only the one the task names).

## Hard rules (from docs/ARCHITECTURE.md)
1. No `fetch`, `eval`, `innerHTML`, CDN or external host. CSP is `default-src 'none'`. `tools/verify-dist.mjs` enforces it.
2. Bundle size cap is set in `tools/verify-dist.mjs`; raise it only with a reason written in `docs/ARCHITECTURE.md`.
3. Never lose a child's progress: every finished activity saves at once (v2.14.1); migrations go through `sanitize()`
   and never delete the old key.
   Records are removed only by a guardian's typed ERASE. Keep the pre-update and monthly copies (8 months), a profile
   is never dropped by `sanitize(…, true)`, and an empty state never overwrites a saved child (`tests/never-lose.test.mjs`).
4. Bump `version` in `package.json` for every release.

## Child and content
- Tone: real challenge plus warm praise for effort; never shaming or scary copy.
- New facts, questions and stories: age-appropriate, checked by a person before release; say so in the PR.
- Bilingual: English with the Hindi term in brackets where both show.
- One task = one branch = one PR. PR text: Before / After in plain words, then How. Keep this file under 40 lines.
