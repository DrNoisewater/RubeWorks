# Handoff notes

## Status (2026-12-22)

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
| `web/js/levels.js` | The 24 levels: bolted parts, the kit, a tested solution, hint, gold gear spot |
| `web/js/game.js`, `picks.js` | Daily and endless puzzles: a proven machine with 2 or 3 pieces taken out |
| `web/js/invent.js`, `recipes.js` | The sandbox's Next step cards and "Invent one for me" |
| `web/js/ports.js`, `predict.js` | Parts snapping together; the live path dots (a background thread) |
| `web/js/title.js`, `glyphs.js`, `splash.js` | The title machine, its letters, the Noisewater Labs splash (the user's own, don't edit) |
| `web/js/updates.js`, `electron/` | The update notice; the Windows window, updater and self-test |
| `tools/make/` | Makes more: `tune` finds a level's solution, `gears` places the gold gear, `grow` + `pack` make recipes, `carve` + `picks` make endless puzzles, `glyphs` makes the letters |

`window.__cw` has handles for tests: `play('gap')`, `titleUp()`, `runFrame(1/30)`, `stars`.

## Adding a level

Add it to `LEVELS` in `levels.js` with a rough solution, run `node tools/make/tune.mjs <id>` for a forgiving one and `node tools/make/gears.mjs <id>` for the gear, then `npm test`. A flag or rocket as the goal can't be set off by bumping it. `reach` limits how far a wire stretches; `deaf` parts can't be wired.

## Releases

One workflow, `release.yml`: test, build on Windows, install and solve a level, publish, then check that the game finds the new release and that the previous version updates itself to it. If that last check fails, the release is turned back into a draft. The installer isn't signed, so Windows warns the first time.

## Not checked

- Frame rate and sound on real machines: ask the user how it runs and sounds.
- How hard the levels feel. They were solved by the physics test, not by people.

## Ideas not done

- A web version on GitHub Pages, for playing on a phone (not asked for yet).
- Bringing stars over from the artifact.
