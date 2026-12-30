import { createTopDownStage } from "../stage.js";

// Stage 1: the original stage (5 waves, enemy counts 4, 5, 6, 7, 10,
// 1000 ms between waves), starting at the center of the game.
export const stage1 = {
  id: "stage-1",
  playerStart: { x: 0.5, y: 0.5 },
  waves: [4, 5, 6, 7, 10],
  waveDelayMs: 1000,
  visuals: createTopDownStage,
};
