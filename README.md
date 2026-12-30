# Tomato Runner

A simple top-down 2D game built with Phaser 4 (Arcade Physics) and Vite. The
player is a red tomato that moves in four directions using **WASD** (arrow
keys also work). Press **SPACE** to fire bullets, which travel in the
direction the tomato is currently moving.

The stage is divided into 5 waves: wave 1 has 4 enemies, wave 2 has 5,
wave 3 has 6, wave 4 has 7 and wave 5 has 10. Each wave's enemies enter
from the edges of the map (left, right, top, bottom, cycling); each one
is a green cactus wearing a brown cowboy hat. They chase the tomato.
A wave is completed once all its enemies are destroyed; the game then
waits 1 second and starts the next wave.

When the last enemy of the last wave is destroyed, the Stage is
cleared: a dialog appears, congratulating the player (it says
"Stage Cleared!") and telling them the next stage is coming. The
dialog contains a placeholder "Next Stage" button; clicking it does
nothing for now, because the next Stage is not implemented yet.

Each enemy can be shot by the tomato's bullets:
it survives 3 hits and then explodes. If an enemy touches the tomato,
the tomato dies and the game is over. A **RESTART** button appears in the
middle of the screen (a dark button labeled "RESTART" with a `[R]`
hint); clicking it or pressing **R** instantly reloads the game (stage,
tomato and enemies are recreated from scratch).

A **Score: N** counter is shown in the bottom-left corner during play;
each enemy killed adds 100 points to it.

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
- `src/game.js` — the Phaser game: a desert stage background, a red tomato
  circle (with a green stem and leaf that follow the player), and WASD/arrow
  key movement with smooth velocity easing. Bullets are fired in the
  direction the tomato is currently moving.
- `src/waves.js` — wave definitions: enemy counts per wave (4, 5, 6, 7, 10)
  and the edges from which each wave's enemies enter; also
  `isStageCleared`, which tells whether the Stage is cleared.
- `src/stage.js` — builds a top-down desert stage (full-screen sand
  ground, mesa hills, dunes, fence, cacti and rocks) as a canvas.
# tomatohoofgun2d
