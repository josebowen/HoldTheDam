# Hold the Dam

A short 3D calculus demo that runs as a coach or as an exam. The player measures a submerged gate, chooses an axis, and writes the integral for the force of the water. The gate is built to the player's number and then tested.

**Live:** https://josebowen.github.io/HoldTheDam/

Built with AI (Claude, Anthropic) for José Antonio Bowen, [weteachwithai.com](https://weteachwithai.com/vibe-coding/), as a workshop demo.

- **Coach:** hints on request, feedback on each part, unlimited tests.
- **Exam:** a version from a five-character code, a clock, one attempt, four parts, 20 points, and an instructor's report with three oral questions written from the student's answers.

**Not a secure exam.** The key and the scoring run in the browser. "How a sim could work as an exam" on the start screen lists what a real deployment needs.

## Content
Method and weight density follow Gilbert Strang and Edwin "Jed" Herman, *Calculus Volume 2*, OpenStax, section 2.5, CC BY-NC-SA 4.0. Access for free at https://openstax.org/books/calculus-volume-2/pages/1-introduction. Problems, wording and graphics are original. No text or figures are reproduced. Not produced or endorsed by OpenStax. See `data/sources-verified.md`.

## Files
- `index.html`: the whole app. The only external request is Google Fonts.
- `src/model.js`: geometry, keys, expression reader, versions, scoring. `src/scene.js`: 3D. `src/main.js`: screens. `src/content.js`: teaching text.
- Build: `npm install && node build.mjs`
- Tests: `node test/model.test.mjs`, then `python3 test/verify.py` (exact symbolic check, needs sympy), then `node test/play.mjs 1600 900 desk` (needs Chrome).
