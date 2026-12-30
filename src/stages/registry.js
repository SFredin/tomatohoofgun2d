// The Stage manager: owns the ordered list of registered Stages and
// tracks the current Stage.
//
// A Stage is registered with registerStage(id, definition); the
// definition must already satisfy the Stage contract (see
// assertStageDefinition in stage.js).

import { assertStageDefinition } from "./stage.js";

const stageOrder = []; // stage ids in registration order
const stageDefinitions = new Map(); // stage id -> definition
let currentStageId = null;

// Registers a Stage. Throws if the definition does not satisfy the
// Stage contract, if the definition's id does not match the
// registration id, or if the id is already registered.
export function registerStage(id, definition) {
  assertStageDefinition(definition);
  if (typeof id !== "string" || id.length === 0) {
    throw new TypeError("Stage id must be a non-empty string");
  }
  if (definition.id !== id) {
    throw new Error(
      `Stage definition id "${definition.id}" does not match registration id "${id}"`,
    );
  }
  if (stageDefinitions.has(id)) {
    throw new Error(`Stage already registered: ${id}`);
  }
  stageDefinitions.set(id, definition);
  stageOrder.push(id);
}

// The registered stage ids, in registration order.
export function getStageIds() {
  return stageOrder.slice();
}

// The definition of the Stage with the given id, or undefined.
export function getStage(id) {
  return stageDefinitions.get(id);
}

// The id of the current Stage: the explicitly set one, or the first
// registered Stage if none has been set.
export function getCurrentStageId() {
  if (currentStageId !== null) {
    return currentStageId;
  }
  return stageOrder.length > 0 ? stageOrder[0] : null;
}

// Sets the current Stage. Throws if the id is not a registered Stage.
export function setCurrentStageId(id) {
  if (!stageDefinitions.has(id)) {
    throw new Error(`Unknown stage: ${id}`);
  }
  currentStageId = id;
}

// The id of the Stage after the given one (default: the current
// Stage), or null if there is no next Stage.
export function getNextStageId(currentId = getCurrentStageId()) {
  const i = stageOrder.indexOf(currentId);
  if (i < 0 || i + 1 >= stageOrder.length) {
    return null;
  }
  return stageOrder[i + 1];
}
