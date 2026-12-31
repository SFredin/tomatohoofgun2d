import { createTopDownStage } from "../stage.js";

// Stage 2: a duplicate of Stage 1 for now (same waves, waveDelayMs,
// playerStart and visuals).
export const stage2 = {
  id: "stage-2",
  playerStart: { x: 0.5, y: 0.5 },
  waves: [4, 5, 6, 7, 10],
  waveDelayMs: 1000,
  visuals: createTopDownStage,
};
