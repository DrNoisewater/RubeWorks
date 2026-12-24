# Handoff notes

What the game is for and why it works the way it does: `docs/DESIGN.md`.

## Status (2026-12-24)

The opening is redone: the first two chapters are 12 new, harder puzzles with new star rules. The user has not played them yet. The 24 later puzzles are unchanged and wait for that feedback. Why, the rules and ideas not chosen: `docs/DESIGN.md`.

Open question for the user: an official 2013 game is also called Rube Works (see `docs/DESIGN.md`).

Moved here from a Claude artifact called Rube Works (first name: Contraption workshop). The artifact still works but is a separate copy: its saves don't come over, and it doesn't update from here. The app adds: works offline, a Windows installer, automatic releases, an update check each time it opens.

## What the user asked for

- The highest graphical quality, and course building that's very easy and intuitive.
- A campaign of set puzzles where you place a few pieces, next to a sandbox that stays its own mode.
- A title screen where a quick Rube Goldberg machine spells the name, with campaign, sandbox, settings, and a small Noisewater Labs logo to click for the splash. The splash also plays by itself the first time.
- Automatic releases, and a check for updates when the game opens.

## How it fits together

| Where | What |
|---|---|
| `web/js/sim.js` | All 48 parts and the physics. 2D Planck at 120 steps a second, plus 3D rails for loops and tubes. Records itself for replay. `Dry` is a silent rehearsal |
| `web/js/looks.js`, `texture.js` | How each part looks |
| `web/js/scene.js`, `shading.js`, `post.js` | Rooms, camera, sunlight through a window, soft shadows, bounced light, glow, sunbeams. Quality steps down by itself on slow machines (`pace` in `app.js`) |
| `web/js/app.js` | The editor, playback, puzzles, title screen, menus and saving |
| `web/js/opening.js` | Puzzles 1 to 12, with their gear, time to beat (`fast`) and proofs (`proof`) |
| `web/js/levels.js` | The chapters and the other 24 puzzles: bolted parts, the kit, a tested solution, hint, gold gear spot, and `WILD`, the proof that a crown is possible |
| `web/js/puzzle.js` | Rules shared by game, tests and tools: goals and their order, smooth panels, domino room, third star |
| `web/js/game.js`, `picks.js` | Daily and endless puzzles: a proven machine with 2 or 3 pieces taken out. Also ranks, the order of endless, and the one-line notes on new parts |
| `web/js/great.js` | The Great Machine: one chain of 37 sections, one per solved campaign level plus the start |
| `web/js/prizes.js`, `trails.js` | What stars open, and the trails. The marbles are `SKINS` in `looks.js`, the rooms `ROOMS` in `scene.js` |
| `web/js/invent.js`, `recipes.js` | The sandbox's Next step cards and "Invent one for me" |
| `web/js/ports.js`, `predict.js` | Parts snapping together; the live path dots (a background thread) |
| `web/js/title.js`, `glyphs.js`, `splash.js` | The title machine, its letters, the Noisewater Labs splash (the user's own, don't edit) |
| `web/js/updates.js`, `electron/` | The update notice; the Windows window, updater and self-test |
| `tools/make/` | Makes more: `tune` finds a level's solution, `gears` places the gold gear, `grow` + `pack` make recipes, `carve` + `picks` make endless puzzles, `glyphs` makes the letters, `wild` finds a crown, `great` grows the Great Machine, `probe` measures how hard a puzzle is, `stars` places a gear and sets a time |

`window.__cw` has handles for tests: `play('gap')`, `titleUp()`, `runFrame(1/30)`, `stars`.

## The retry loop (app.js, "trying again, quickly")

- The silent rehearsal knows the whole run in advance. `pb.sure` says it is complete and matches the board. It gives the skip-ahead on a second try (`skipTo`) and ends a failed run as soon as nothing more can happen (`hopeless`).
- `tension` slows time near a bell or cup. It only changes how fast the recording is shown, never the physics.
- `lastTry` draws where the balls went. It is not saved between visits.

Saved under `contraption.*`: `stars` (bit 8 is the crown), `best` (fastest times), `known` (parts already met), `greatSeen`, and in `opt` the chosen `ball`, `trail` and `room`.

## Adding a level

One more level needs one more Great Machine section: grow it with `great.mjs`, giving it today's codes to carry on from (drop the last one, it is the finale). `node test/run.mjs great` plays every length of it.

1. Draft it: one idea with one catch (`opening.js` for the style).
2. Find a sturdy solution (`node tools/make/tune.mjs <id>`): after small random shifts, at least 9 of 12 still work.
3. Run the virtual players (`node tools/make/probe.mjs <id>`). From puzzle 4 on, careless tries should almost never solve it. This exposed a cheap shortcut in "Too early".
4. `node tools/make/stars.mjs <id>` finds the gear and the time, each with a proof. Save them in `gear`, `fast` and `proof`.
5. `npm test`, which checks the proofs.

The test puts pieces down one at a time in the order of `sol`, `proof` or `WILD`, letting each click onto what is there, because that is what a player's finger does. Order can matter. A flag or rocket as the goal can't be set off by bumping it. `reach` limits how far a wire stretches; `deaf` parts can't be wired.

## Releases

One workflow, `release.yml`: test, build on Windows, install and solve a level, publish, then check that the game finds the new release and that the previous version updates itself to it. If that last check fails, the release is turned back into a draft. The installer isn't signed, so Windows warns the first time.

## Not checked

- Frame rate and sound on real machines: ask the user how it runs and sounds.
- How hard the new puzzles feel. They were measured by virtual players, not people.
- The old Tailwind crown cheated with crowded dominoes. It has a new proof.

## Ideas not done

- New endless puzzles with dominoes, kicks, hoppers, trapdoors and fans. The inventor on a normal board reserves space past those parts and then finds nothing fits after them. For the Great Machine only (`big` in `invent.js`) that space is given back. Doing it for all would change every saved recipe, so new ones would have to be grown and added next to the old.

- A web version on GitHub Pages, for playing on a phone (not asked for yet).
- Bringing stars over from the artifact.
