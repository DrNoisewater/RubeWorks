# Rube Works: notes for Claude

A 3D Rube Goldberg game (three.js, Planck physics) in plain ES modules with **no build step**, wrapped in Electron for Windows. Read `HANDOFF.md` first. Write to the user in plain words, with no code talk.

## Rules

- **Everything that reaches `main` is released to players within minutes.** Work on a branch and open a pull request, so the user can try the installer from the run (`try-this-build`) before merging.
- The sandbox stays as its own mode. Puzzles never change the player's saved machines.
- Saved games live in localStorage under `contraption.*` (the game's first name). Never rename those keys, `app://rubeworks`, or the app's `name` and `appId` in `package.json`: players would lose their saves or stop getting updates.
- The physics must stay deterministic. After any change to `sim.js`, `ports.js` or `invent.js`, run `npm test`: the puzzles were solved against the exact physics.
- In `invent.js`, don't change the order of random calls. The recipes replay it.
- No links to the internet from `web/`. Libraries and fonts are in `web/vendor` (`npm run vendor` after a version change).
- Many lines are long. Don't put a `//` comment in the middle of one: it silently switches off the rest of the line (this happened twice). Use `/* */`.

## Checks

- `npm test` (under a minute): every puzzle, every example machine, the title, no internet links. Parts: `node test/run.mjs levels|endless|machines|great|files`.
- `tools/look/*.py`: stills and real clicks in Chrome with software 3D. Slow, so run one at a time and only when a change can't be judged otherwise.
- `RUBE_SMOKE=start npx electron .` (with `xvfb-run` and `--no-sandbox` in the cloud): the app opens and solves a level.
- Windows packaging and real updating only run on GitHub (`.github/workflows/release.yml`, `test/windows.ps1`).
