# Quality checks and known limits

This is a practical review checklist, not a claim that every answer or learning outcome has
been independently verified. The app must not silently change its own curriculum or code in
response to a child's performance; changes need human review and the release checks below.

## Automated checks on every change

`npm ci && npm run check` runs locally and in CI. It validates the curriculum graph, samples
500 seeds for each generated skill, checks question structure, language completeness, option
uniqueness and key collisions, verifies the coverage gate, runs the test suite, builds the
app, and verifies the offline and security policy of the build. The coverage table in
[CONTENT.md](CONTENT.md) is also checked against the actual skills.

`tests/quality-regressions.test.mjs` adds independent arithmetic checks for generated addition,
subtraction, multiplication, division and rounding; it checks fraction precision, practice
identity and session edge cases. These checks cover selected mathematical concepts, not every
subject or every possible generated question. Other tests exercise mastery, scaffolding,
consent, backup/restore, accessibility, security and simulated learner journeys.

The accessibility tests use jsdom and may print its `HTMLCanvasElement.getContext` warning;
this is not an actual browser accessibility audit. A passing test run is not proof of correct
translations, pedagogical quality, curriculum completeness, or legal compliance.

## Browser tests

The Playwright suite runs Chromium, Firefox and WebKit in separate CI jobs on pull requests and
branch pushes. It tests the real consent and local learner setup flow, guardian sign-in,
navigation of all eight learning strands, numeric, fraction, text, multiple-choice, ordering
and matching questions, and a missed answer through weakest-prerequisite support, a second rung
and assisted retry. It checks horizontal overflow at widths 320, 390, 768 and 1280 pixels on
home, map, skill dialog and question screens. It also fails on uncaught browser errors.

```sh
npm ci
npx playwright install --with-deps chromium firefox webkit
npm run e2e                             # builds first, then all three browser projects
npm run e2e -- --project=firefox       # one project
npx playwright show-report             # local failure traces and screenshots
```

Other than the real onboarding test, scenarios start with an isolated synthetic local profile,
consent and guardian account; no real learner data or test-only production hooks are used.
There is no student username/password login or accountancy subject in this application: the
suite checks the actual local learner profile, guardian login and maths/other strands instead.
Browser viewport resizing is not a substitute for testing physical phones or assistive tech.

## Review before wider use

- A teacher or subject expert should review bilingual explanations, distractors and curriculum
  alignment; structural and numerical tests cannot establish semantic correctness.
- Class 3 is a small starter set; class 8 is in progress and class 9 is not supported. See
  [CONTENT.md](CONTENT.md) for the actual coverage.
- Test on real low-end devices, assistive technologies and an installed offline PWA, including
  progress recovery and more than one tab. The Playwright suite described below covers the
  built single-file app; it does not yet cover PWA installation, offline service-worker reload,
  backups or multi-tab recovery. `tools/e2e.mjs` is an archived, stale script, not a release gate.
- Recheck targeting when content is added: skill-level adaptation works for untagged material,
  but misconception-specific practice needs appropriately authored tags.

## Workflow for a reported defect

Reproduce the learner-visible problem; add an independent failing regression test when possible;
fix the smallest cause; run `npm run check`; review the generated offline build and its privacy
impact. Automated checks reject known failure patterns but cannot monitor or repair a deployed
app by themselves.
