// The Stage contract: the plain data that describes a Stage.
//
// A Stage is a plain data object:
// {
//   id: string,                 // e.g. "stage-1"
//   playerStart: { x: number, y: number }, // fractions of the game size
//   waves: number[],           // enemy counts per Wave
//   waveDelayMs: number,       // delay between Waves
//   visuals: function(width, height) // canvas builder
// }
// The enemy edge layout is derived: a Wave with count N gets its N
// enemies from the four edges, cycling left, right, top, bottom.

// The edges enemies enter from, in order.
const EDGE_ORDER = ["left", "right", "top", "bottom"];

// Returns the edges from which a Wave of the given enemy count enters.
export function stageWaveEdges(count) {
  const edges = [];
  for (let i = 0; i < count; i++) {
    edges.push(EDGE_ORDER[i % EDGE_ORDER.length]);
  }
  return edges;
}

// Validates a Stage definition; throws TypeError if it does not match
// the contract.
export function assertStageDefinition(def) {
  if (def === null || typeof def !== "object" || Array.isArray(def)) {
    throw new TypeError("Stage definition must be an object");
  }
  if (typeof def.id !== "string" || def.id.length === 0) {
    throw new TypeError("Stage definition requires a non-empty string id");
  }
  if (
    def.playerStart === null ||
    typeof def.playerStart !== "object" ||
    typeof def.playerStart.x !== "number" ||
    typeof def.playerStart.y !== "number"
  ) {
    throw new TypeError(
      "Stage definition requires playerStart: { x: number, y: number }",
    );
  }
  if (
    !Array.isArray(def.waves) ||
    def.waves.some((count) => typeof count !== "number")
  ) {
    throw new TypeError("Stage definition requires waves: an array of enemy counts");
  }
  if (typeof def.waveDelayMs !== "number" || !(def.waveDelayMs > 0)) {
    throw new TypeError("Stage definition requires waveDelayMs: a positive number");
  }
  if (typeof def.visuals !== "function") {
    throw new TypeError("Stage definition requires visuals: a function");
  }
}
