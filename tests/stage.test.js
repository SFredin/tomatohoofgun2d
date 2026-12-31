import { describe, it, expect } from "vitest";
import { assertStageDefinition, stageWaveEdges } from "../src/stages/stage.js";

const validStage = {
  id: "stage-1",
  playerStart: { x: 0.5, y: 0.5 },
  waves: [4, 5, 6],
  waveDelayMs: 1000,
  visuals: () => {},
};

describe("assertStageDefinition", () => {
  it("accepts a valid Stage definition", () => {
    expect(() => assertStageDefinition(validStage)).not.toThrow();
  });

  it("rejects a definition that is not an object", () => {
    expect(() => assertStageDefinition(null)).toThrow(TypeError);
    expect(() => assertStageDefinition("nope")).toThrow(TypeError);
  });

  it("rejects a definition without a non-empty string id", () => {
    const bad = { ...validStage };
    delete bad.id;
    expect(() => assertStageDefinition(bad)).toThrow(TypeError);
  });

  it("rejects a playerStart without numeric x and y", () => {
    const bad = { ...validStage, playerStart: { x: 0.5 } };
    expect(() => assertStageDefinition(bad)).toThrow(TypeError);
  });

  it("rejects waves that is not an array", () => {
    const bad = { ...validStage, waves: "4" };
    expect(() => assertStageDefinition(bad)).toThrow(TypeError);
  });

  it("rejects a wave count that is not a number", () => {
    const bad = { ...validStage, waves: [4, "5"] };
    expect(() => assertStageDefinition(bad)).toThrow(TypeError);
  });

  it("rejects a Wave entry that is not a number or object", () => {
    for (const bad of [null, [1], "5", {}]) {
      const stage = { ...validStage, waves: [4, bad] };
      expect(() => assertStageDefinition(stage)).toThrow(TypeError);
    }
  });

  it("accepts a Wave entry object that describes a boss wave", () => {
    const stage = {
      ...validStage,
      waves: [4, { count: 1, type: "boss", health: 30, scale: 5, speed: 60 }],
    };
    expect(() => assertStageDefinition(stage)).not.toThrow();
  });

  it("rejects a Wave entry object without count", () => {
    const stage = {
      ...validStage,
      waves: [{ type: "boss", health: 30, scale: 5, speed: 60 }],
    };
    expect(() => assertStageDefinition(stage)).toThrow(TypeError);
  });

  it("rejects a Wave entry object with a non-positive count", () => {
    const stage = {
      ...validStage,
      waves: [{ count: 0, type: "boss", health: 30, scale: 5, speed: 60 }],
    };
    expect(() => assertStageDefinition(stage)).toThrow(TypeError);
  });

  it("rejects a Wave entry object with an unknown enemy type", () => {
    const stage = { ...validStage, waves: [{ count: 1, type: "cactus" }] };
    expect(() => assertStageDefinition(stage)).toThrow(TypeError);
  });

  it("rejects a boss Wave entry without health", () => {
    const stage = {
      ...validStage,
      waves: [{ count: 1, type: "boss", scale: 5, speed: 60 }],
    };
    expect(() => assertStageDefinition(stage)).toThrow(TypeError);
  });

  it("rejects a boss Wave entry with a non-positive health", () => {
    const stage = {
      ...validStage,
      waves: [{ count: 1, type: "boss", health: 0, scale: 5, speed: 60 }],
    };
    expect(() => assertStageDefinition(stage)).toThrow(TypeError);
  });

  it("rejects a boss Wave entry with a non-positive scale", () => {
    const stage = {
      ...validStage,
      waves: [{ count: 1, type: "boss", health: 30, scale: 0, speed: 60 }],
    };
    expect(() => assertStageDefinition(stage)).toThrow(TypeError);
  });

  it("rejects a boss Wave entry with a non-positive speed", () => {
    const stage = {
      ...validStage,
      waves: [{ count: 1, type: "boss", health: 30, scale: 5, speed: 0 }],
    };
    expect(() => assertStageDefinition(stage)).toThrow(TypeError);
  });

  it("rejects waveDelayMs that is not a positive number", () => {
    const bad = { ...validStage, waveDelayMs: 0 };
    expect(() => assertStageDefinition(bad)).toThrow(TypeError);
  });

  it("rejects visuals that is not a function", () => {
    const bad = { ...validStage, visuals: "createTopDownStage" };
    expect(() => assertStageDefinition(bad)).toThrow(TypeError);
  });
});

describe("stageWaveEdges", () => {
  it("gives a wave of 4 enemies one per edge", () => {
    expect(stageWaveEdges(4)).toEqual(["left", "right", "top", "bottom"]);
  });

  it("cycles through the four edges for more than 4 enemies", () => {
    expect(stageWaveEdges(6)).toEqual([
      "left",
      "right",
      "top",
      "bottom",
      "left",
      "right",
    ]);
  });

  it("returns no edges for zero enemies", () => {
    expect(stageWaveEdges(0)).toEqual([]);
  });
});
