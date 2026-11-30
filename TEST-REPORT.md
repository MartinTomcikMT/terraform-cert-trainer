# Test report — 1.0.4

## Executed successfully
- Node.js syntax checks for app-1.0.4.js, engine-1.0.4.js and sw.js.
- Content validation: 851 active questions, unique IDs and normalized stems including code, four supported interaction types only, correct answer sets, concept and objective references, 48 levels, 37 objectives, 185 concepts.
- Compared original 1.0.3 ZIP directly: all 651 previous questions retain answers, option order, types, concept and objective IDs; levels and all 407 legacy mappings unchanged. Versioned/unversioned copies byte-identical.
- 4,800 randomized learning rounds (100 per level); all have 15 unique in-scope questions, selection quotas and diversity checks pass. Small pools and unseen-question preference tested.
- All 851 questions checked through answerControl, answerReady, gradeAnswer. Correct responses accepted; empty and arbitrary-text responses rejected; wrong option sets rejected or graded incorrect, multi-answer selection counts enforced, ordering evaluated in sequence. Legacy fill/text format throws; invalid content and backups rejected.
- Content expansion: 200 additions with >=4 options each; all first-three-domain objectives have at least 32 questions.

Run `node tests/engine.test.mjs` for 10 regression test groups.

## Attempted but blocked
Chromium via Playwright was launched with a local HTTP server; first navigation failed with `net::ERR_BLOCKED_BY_ADMINISTRATOR`. A separate test with an intercepted HTTPS origin also failed with the same restriction before rendering. Browser smoke test code is provided in tests/browser.test.py (requires Python Playwright, Chromium at /usr/bin/chromium or editing the executable path). Its assertions have not been executed successfully. Live DOM interactions, IndexedDB persistence/migration, cache activation, offline use and GitHub Pages deployment have not been verified. No actual Terraform execution or comprehensive individual technical audit against primary documentation has been performed. Planned expert audit remains 1.0.8.
