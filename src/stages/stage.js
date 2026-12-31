// The Stage contract: the plain data that describes a Stage.
//
// A Stage is a plain data object:
// {
//   id: string,                 // e.g. "stage-1"
//   playerStart: { x: number, y: number }, // fractions of the game size
//   waves: WaveEntry[],       // Wave entries (see below)
//   waveDelayMs: number,       // delay between Waves
//   visuals: function(width, height) // canvas builder
// }
// The enemy edge layout is derived: a Wave with count N gets its N
// enemies from the four edges, cycling left, right, top, bottom.
//
// A Wave entry is either:
// - a number: the count of regular cacti in that Wave
// - an object: { count: number, type: string, ...params }
//   For type "boss": { count: 1, type: "boss", health: 30, scale: 5, speed: 60 }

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

// The enemy types a Wave entry object may name, with the params
// (each required to be a positive number) that the type needs.
const WAVE_ENTRY_TYPES = {
  boss: ["health", "scale", "speed"],
};

// Validates a Wave entry: a number (count of regular cacti) or an
// object like { count, type, ...params }.
function assertWaveEntry(entry) {
  if (typeof entry === "number") {
    return;
  }
  if (entry === null || typeof entry !== "object" || Array.isArray(entry)) {
    throw new TypeError("Wave entry must be a number or an object");
  }
  if (typeof entry.count !== "number" || !(entry.count > 0)) {
    throw new TypeError("Wave entry object requires count: a positive number");
  }
  if (typeof entry.type !== "string" || !(entry.type in WAVE_ENTRY_TYPES)) {
    throw new TypeError("Wave entry object requires type: a known enemy type");
  }
  for (const key of WAVE_ENTRY_TYPES[entry.type]) {
    if (typeof entry[key] !== "number" || !(entry[key] > 0)) {
      throw new TypeError(
        `Wave entry of type "${entry.type}" requires ${key}: a positive number`,
      );
    }
  }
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
  if (!Array.isArray(def.waves) || def.waves.some(assertWaveEntry)) {
    throw new TypeError(
      "Stage definition requires waves: an array of Wave entries",
    );
  }
  if (typeof def.waveDelayMs !== "number" || !(def.waveDelayMs > 0)) {
    throw new TypeError("Stage definition requires waveDelayMs: a positive number");
  }
  if (typeof def.visuals !== "function") {
    throw new TypeError("Stage definition requires visuals: a function");
  }
}
