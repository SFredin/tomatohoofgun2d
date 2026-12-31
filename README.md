# Tomato Runner

A simple top-down 2D game built with Phaser 4 (Arcade Physics) and Vite. The
player is a red tomato that moves in four directions using **WASD** (arrow
keys also work). Press **SPACE** to fire bullets, which travel in the
direction the tomato is currently moving.

Stage 1 is defined in `src/stages/stage-1.js`: it has 5 waves (enemy
counts 4, 5, 6, 7, 10), waits 1 second between waves, and starts the
tomato at the center of the game. Each wave's enemies enter from the
edges of the map (left, right, top, bottom, cycling); each one is a
green cactus wearing a brown cowboy hat. They chase the tomato.

Stage 2 is defined in `src/stages/stage-2.js`: it has Stage 1's waves
plus a sixth wave with a single boss — a mega-cactus, 5x the size of a
normal cactus, needing 30 hits to kill, moving slowly (60 px/s).
Each Stage is self-contained: its own file under
`src/stages/`, registered via the central index.

A Stage is cleared when its last wave's enemies are destroyed: a
dialog appears, congratulating the player (it says "Stage Cleared!"
and names the cleared Stage). The dialog contains a
"Next Stage" button; clicking it advances to the next Stage by
restarting the scene from scratch with the next Stage's data.

Each regular enemy can be shot by the tomato's bullets:
it survives 3 hits and then explodes. A boss (Stage 2's sixth wave)
survives 30 hits instead. If an enemy touches the tomato,
the tomato dies and the game is over. A **RESTART** button appears in the
middle of the screen (a dark button labeled "RESTART" with a `[R]`
hint); clicking it or pressing **R** instantly reloads the game (stage,
tomato and enemies are recreated from scratch).

A **Score: N** counter is shown in the bottom-left corner during play;
each enemy killed adds 100 points to it.
The score is tracked across Stages: advancing to the next Stage keeps
the score, while a full restart (the RESTART button or **R**) resets
it to 0.

## Run it

```sh
npm install
npm start
```

Then open <http://localhost:5173> in Chrome (or any modern browser).

Other commands:

- `npm run build` — production build into `dist/`
- `npm run preview` — serve the production build

## Files

- `index.html` — Vite entry point; loads the game as an ES module.
- `src/game.js` — the Phaser game: a desert stage background (from the
  current Stage's `visuals`), a red tomato
  circle (with a green stem and leaf that follow the player), and WASD/arrow
  key movement with smooth velocity easing. Bullets are fired in the
  direction the tomato is currently moving. Wave spawning, wave delays
  and Stage clearing are driven by the current Stage's data.
- `src/stages/` — the Stage system:
  - `stage.js` — the Stage contract (`assertStageDefinition`) and the
    edge layout for a wave of N enemies (edges cycle left, right,
    top, bottom). A wave entry is either a number (the count of
    regular cacti) or an object naming an enemy type (e.g. a boss
    wave: `{ count: 1, type: "boss", health: 30, scale: 5, speed: 60 }`)
  - `registry.js` — the Stage manager: registers Stages, tracks the
    current Stage, and finds the next Stage id
  - `index.js` — central index: imports each Stage file and registers it
  - `stage-1.js` — Stage 1's definition: 5 waves (enemy counts 4, 5,
    6, 7, 10), 1000 ms between waves, tomato starts at the center,
    stage visuals from `src/stage.js`
  - `stage-2.js` — Stage 2's definition: Stage 1's waves plus a
    sixth wave with a single boss (mega-cactus: 5x size, 30 hits,
    slow speed 60 px/s)
- `src/stage.js` — builds a top-down desert stage (full-screen sand
  ground, mesa hills, dunes, fence, cacti and rocks) as a canvas.
# tomatohoofgun2d
