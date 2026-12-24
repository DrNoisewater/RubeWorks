# Rube Works

A 3D Rube Goldberg machine game by Noisewater Labs.

![The title screen: a marble, a fuse and a row of dominoes spell out Rube Works in lit-up letters](docs/title.jpg)

## Play

**[Download the newest version](https://github.com/DrNoisewater/RubeWorks/releases/latest)** for Windows: get `RubeWorks-Setup-….exe` and run it. Windows may say it doesn't know the publisher: click **More info**, then **Run anyway**.

It looks for a newer version each time it opens and fetches it in the background. Press **Restart and update** on the title screen, or just close the game and the update goes in by itself. Your stars and machines stay.

## What's in it

- **Campaign:** 36 machines with pieces missing, in six chapters. Work out where your few pieces go. Three stars each: solve it, catch the gold gear, and beat a time or use the fewest pieces. Some also have a crown for making every piece take part.
- **The Great Machine:** every puzzle you solve bolts another section onto one enormous machine. Press Go on it whenever you like.
- **Prizes:** stars open new marbles, trails and rooms.
- **Daily puzzle:** a new one every day.
- **Endless:** 243 more machines to mend, easy ones first.
- **Sandbox:** build your own with 48 kinds of part. Tap **+** to choose what happens next, draw a track, or drag parts in. White dots show where the ball will go. Share a machine by copying its code.

**Keys:** Space starts and stops, R runs it again, hold F to hurry (or hold the mouse on the board). While you build, R turns a piece and Ctrl+Z takes back a step. F11 is full screen.

## Working on it

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
npm install
npm start        # the Windows app, from this folder
npm run web      # the same game in your browser, at http://localhost:8080
npm test         # solves every puzzle (under a minute)
```

**Releases are automatic.** Every change that reaches `main` is tested, built, installed and tried out on a Windows machine at GitHub, then published as a release. Changes to `.md` files alone don't make one. The version is the first two numbers in `package.json` plus a counter; change those two for a bigger step.

A pull request runs the same checks without releasing. Its installer is on the run's page under **try-this-build**, so you can try a change before merging it.

`HANDOFF.md` has the notes on how it's built.

## Thanks to

[three.js](https://threejs.org) (drawing), [Planck.js](https://piqnt.com/planck.js/) (physics), and the typefaces Zilla Slab, Figtree and Montserrat. Their licences are in `web/vendor/`.
