# Tomato Runner

A simple top-down 2D game built with Phaser 4 (Arcade Physics) and Vite. The
player is a red tomato that moves in four directions using **WASD** (arrow
keys also work). Press **SPACE** to fire bullets, which travel in the
direction the tomato is currently moving.

Four bandit cactuses also enter from the edges of the map (left, right,
top, bottom); each one is a green cactus wearing a brown cowboy hat.
They chase the tomato. Each enemy can be shot by the tomato's bullets:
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
- `src/stage.js` — builds a top-down desert stage (full-screen sand
  ground, mesa hills, dunes, fence, cacti and rocks) as a canvas.
# tomatohoofgun2d
