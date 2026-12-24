# Rube Works: game design

What the game is for, how it keeps you playing, and what is built. Short on purpose; HANDOFF.md has the technical side.

## The idea

**Small fix, big chain reaction.** You place one to four pieces; the machine does the rest, and it is always more than you asked for.

**Why play?** Your workshop has a Great Machine in it, and it is in pieces. Every campaign puzzle you solve bolts one more section onto it. Press Go on it whenever you like: one marble and a lever at the start, a wall of chaos by the end.

## The loop

| How long | What you do | What you get |
|---|---|---|
| 10 seconds | Place, press Go, watch, fix | Instant retry, a trail of your last try, a near miss |
| 3 minutes | Solve a puzzle | Up to 3 stars, a new Great Machine section |
| 15 minutes | Fill the prize bar | Marbles, trails and rooms for every mode |
| Days | Daily puzzle, crowns, best times, endless | Ranks and a streak |

## Retrying must cost nothing

- **Skip what you've seen.** From the second try, the run plays at 4 times speed until your first piece comes in.
- **Last try.** The path the ball took stays on the board, faintly, with a cross where it ended.
- **Near miss.** A failed run says how close the ball came to the goal, and how that compares with your best try.
- **Tap to fix.** Tap one of your own pieces while the machine runs, and you are back to building with that piece selected.
- **Keys.** Space starts and stops, R runs again, hold F to go fast. A button takes all your pieces back.
- **Speeds.** 4×, 2×, 1×, ½, ¼ and a tenth.

## Why the opening was redone

The player tried the first 10 puzzles: too easy, three stars came for free, and nothing made them want to go on. Measured: 7 of those 10 needed one piece, 17 of all 36 needed one or none, over 80% of random solutions picked up the gear on puzzles 1 and 2, and the real ramp began around puzzle 24.

Lessons from other games:

- One idea per puzzle, with one catch that is hard to see, rather than more pieces (Baba Is You).
- Introduce, develop, twist, combine, boss (Portal, Nintendo).
- Difficulty climbs inside a chapter and drops a little at the next (Where's My Water).
- One new element per chapter (Cut the Rope).
- Many forgiving solutions. No pixel hunting, single narrow path, blind trial and error, filling the gap or free stars (the usual complaints about contraption games).
- Solving always moves you on. Extra stars are separate, harder ways to play (Opus Magnum, World of Goo).

## Teaching without a tutorial

1. **Show it alone.** The first puzzle with a new part has almost nothing else in it.
2. **Break the obvious idea.** The first thing most people try should fail in a way that shows why.
3. **Combine, then boss.** Later puzzles mix it with what came before. A boss puzzle asks for all of it.

A part you have never met carries a "New" mark and one line on what it does.

## Campaign: 36 puzzles in 6 chapters

| Chapter | About |
|---|---|
| First rolls | Gravity, bouncing, speed |
| Push and shove | Dominoes, springs, seesaws |
| Sparks | Wires, cannons, timing |
| Strange forces | Belts, magnets, balloons, tubes, catapults |
| Broken masterpieces | Holes in big machines |
| Mad science | Three or four pieces, decoys, two things at once |

A chapter opens when you solve 4 in the one before, or beat its boss, so a good player can skip ahead. Enough stars open it too. A chapter that was open before an update never closes again.

The first two chapters are new (`web/js/opening.js`). The other 24 puzzles are the old ones.

| # | Puzzle | The catch |
|---|---|---|
| 1 | Mind the gap | The ramp's high end goes where the first one stops |
| 2 | There and back | Nothing hangs by the cup: arrive with speed, off both walls |
| 3 | Too fast | Let it roll up a hill and come back |
| 4 | Down to go up | Waste none of the drop on the way to a high bell |
| 5 | Low note first | The near note is in the way of the far one |
| 6 | The long way down (boss) | One gap at a time: under, up to the note, back over the cup |
| 7 | Small beginnings | A domino only topples one a little bigger |
| 8 | Too early | The glove must wait: send one marble the slow way |
| 9 | Straight down | Stop the steel ball in mid-air, over the seesaw's very end |
| 10 | After you | One marble opens the trapdoor, then has its own bell |
| 11 | Stepping stones | The first spring has to land on the second |
| 12 | The clockmaker (boss) | Start at the seesaw, then follow the red marble |

## Stars

- **Solve it.** Always enough to move on.
- **Gold gear.** Hung off the easy path. Aim: only 4 to 15% of the different solutions pass it.
- **A time to beat,** where a puzzle has a fair one (about 2 to 20% of solutions make it). Otherwise, fewest pieces.
- **Crown.** Use every piece you were given, and make each one take part. Only offered where a test run proved it can be done. In the first two chapters: There and back, Small beginnings and Stepping stones.

Some puzzles have several goals, some in a set order (numbered frames, and a "Wrong order" card). Smooth steel panels mark where nothing can hang. From puzzle 4 on, and in all later chapters, the dots only show the start of the fall.

## Prizes

Stars open prizes in a fixed order, always with the next one in sight. No coins, no chance, nothing for sale, and nothing that was free before gets locked. Prizes only change how things look, never the physics.

## Moments

- Close to the goal, time slows and the camera leans in. Hit or miss, you hold your breath.
- A chain counter climbs with every step of the reaction.
- Everything flashy is calmer if the device asks for less motion, and can be switched off.

## Fairness

- Same machine, same result, every time.
- Every puzzle, crown and Great Machine section is proved by the physics test before release.
- Hints come in steps: a nudge first, then the whole fall (where the dots were cut short), then where a piece goes.
- Solutions should be forgiving: after small random shifts, at least 9 of 12 still work.
- Dominoes that share space with something would fall by themselves, so the game refuses it ("Dominoes need room to stand").

## Not done

- The user has not played the new opening yet.
- The 24 later puzzles still have the old, flatter difficulty. Give them the same treatment after feedback.
- Ideas offered, none chosen yet: chaos mode, workshop run, twists, a hands-on button, challenge a friend, hidden ducks, golden machines, a photo album. New parts: portals, TNT, gravity switch, ball splitter, paint, water.

## Open question for the user

A 2013 officially licensed game has the same name and genre: "Rube Works: The Official Rube Goldberg Invention Game" (iPad 2013, Steam 2014). Worth deciding before a wider release. Whatever the answer, never rename the internal names.
