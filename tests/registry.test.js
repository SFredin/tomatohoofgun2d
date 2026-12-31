import { describe, it, expect } from "vitest";
import "../src/stages/index.js"; // registers stage-1 and stage-2 via the central index
import { stage1 } from "../src/stages/stage-1.js";
import { stage2 } from "../src/stages/stage-2.js";
import { createTopDownStage } from "../src/stage.js";
import {
  registerStage,
  getStageIds,
  getStage,
  getCurrentStageId,
  setCurrentStageId,
  getNextStageId,
} from "../src/stages/index.js";

const dummyStage = {
  id: "stage-dummy",
  playerStart: { x: 0.5, y: 0.5 },
  waves: [1],
  waveDelayMs: 1000,
  visuals: () => {},
};

describe("stage registry", () => {
  it("lists the stage ids registered by the central index", () => {
    expect(getStageIds()).toEqual(["stage-1", "stage-2"]);
  });

  it("returns stage-1's definition", () => {
    expect(getStage("stage-1")).toBe(stage1);
  });

  it("returns stage-2's definition", () => {
    expect(getStage("stage-2")).toBe(stage2);
  });

  it("defaults the current stage to the first registered stage", () => {
    expect(getCurrentStageId()).toBe("stage-1");
  });

  it("rejects setCurrentStageId for an unknown stage", () => {
    expect(() => setCurrentStageId("stage-nope")).toThrow();
  });

  it("returns the next stage id after the current one", () => {
    expect(getNextStageId()).toBe("stage-2");
  });

  it("returns null for the last registered stage", () => {
    expect(getNextStageId("stage-2")).toBeNull();
  });
});

describe("stage-1 definition", () => {
  it("has waves [4, 5, 6, 7, 10] and waveDelayMs 1000", () => {
    expect(stage1.waves).toEqual([4, 5, 6, 7, 10]);
    expect(stage1.waveDelayMs).toBe(1000);
  });

  it("starts at the center of the game", () => {
    expect(stage1.playerStart).toEqual({ x: 0.5, y: 0.5 });
  });

  it("uses the top-down stage canvas builder as visuals", () => {
    expect(stage1.visuals).toBe(createTopDownStage);
  });
});

describe("stage-2 definition", () => {
  it("has stage-1's waves plus a sixth wave with a single boss", () => {
    expect(stage2.waves).toEqual([
      4,
      5,
      6,
      7,
      10,
      { count: 1, type: "boss", health: 30, scale: 5, speed: 60 },
    ]);
  });

  it("starts at the center of the game", () => {
    expect(stage2.playerStart).toEqual({ x: 0.5, y: 0.5 });
  });

  it("uses the top-down stage canvas builder as visuals", () => {
    expect(stage2.visuals).toBe(createTopDownStage);
  });

  it("has id stage-2", () => {
    expect(stage2.id).toBe("stage-2");
  });
});

describe("registerStage", () => {
  it("rejects a definition whose id does not match the registration id", () => {
    expect(() => registerStage("stage-1", { ...dummyStage, id: "stage-other" })).toThrow();
  });

  it("rejects duplicate registration", () => {
    expect(() => registerStage("stage-1", stage1)).toThrow();
  });

  it("accepts a new stage and tracks the next stage id", () => {
    registerStage(dummyStage.id, dummyStage);
    expect(getStageIds()).toEqual(["stage-1", "stage-2", "stage-dummy"]);
    expect(getNextStageId("stage-1")).toBe("stage-2");
    expect(getNextStageId("stage-2")).toBe("stage-dummy");
    expect(getNextStageId("stage-dummy")).toBeNull();
  });
});
