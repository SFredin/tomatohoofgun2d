import { createTopDownStage } from "../stage.js";

// Stage 2: Stage 1's waves plus a sixth Wave with a single boss (a
// mega-cactus: 5x the size of a normal cactus, 30 hits to kill,
// and a slow chase speed of 60 px/s).
export const stage2 = {
  id: "stage-2",
  playerStart: { x: 0.5, y: 0.5 },
  waves: [
    4,
    5,
    6,
    7,
    10,
    { count: 1, type: "boss", health: 30, scale: 5, speed: 60 },
  ],
  waveDelayMs: 1000,
  visuals: createTopDownStage,
};
