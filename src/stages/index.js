// Central index: imports each Stage file and registers it.
//
// Also re-exports the Stage manager API so consumers can import
// everything Stage-system-related from this one module.

import { registerStage } from "./registry.js";
import { stage1 } from "./stage-1.js";

registerStage(stage1.id, stage1);

export {
  registerStage,
  getStageIds,
  getStage,
  getCurrentStageId,
  setCurrentStageId,
  getNextStageId,
} from "./registry.js";
