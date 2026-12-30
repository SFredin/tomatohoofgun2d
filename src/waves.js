// Wave definitions for the stage.
//
// The stage has 5 waves with enemy counts 4, 5, 6, 7 and 10.
// Wave 1 is unchanged from before: 4 enemies, one per edge.
// Between waves, the game waits WAVE_DELAY_MS after the current
// wave's enemies are all destroyed, then starts the next wave.
//
// Enemies enter from the map edges, cycling through the four edges
// in order: enemy i enters from EDGES[i % EDGES.length].

export const WAVE_ENEMY_COUNTS = [4, 5, 6, 7, 10];

export const WAVE_DELAY_MS = 1000;

// The map edges that enemies enter from, in order.
const EDGES = ["left", "right", "top", "bottom"];

// Returns the list of edges from which the given wave's enemies
// enter. Wave i's enemy count is WAVE_ENEMY_COUNTS[i].
export function waveEdges(waveIndex) {
  const count = WAVE_ENEMY_COUNTS[waveIndex];
  const edges = [];
  for (let i = 0; i < count; i++) {
    edges.push(EDGES[i % EDGES.length]);
  }
  return edges;
}

// Returns true when the Stage is cleared: the current wave is the
// last wave and no enemies remain.
export function isStageCleared(waveIndex, remainingEnemyCount) {
  return (
    remainingEnemyCount === 0 &&
    waveIndex === WAVE_ENEMY_COUNTS.length - 1
  );
}
