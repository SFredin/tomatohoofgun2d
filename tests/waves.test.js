import { describe, it, expect } from "vitest";
import {
  WAVE_ENEMY_COUNTS,
  WAVE_DELAY_MS,
  waveEdges,
  isStageCleared,
} from "../src/waves.js";

describe("wave configuration", () => {
  it("defines 5 waves with enemy counts 4, 5, 6, 7 and 10", () => {
    expect(WAVE_ENEMY_COUNTS).toEqual([4, 5, 6, 7, 10]);
  });

  it("waits 1 second between waves", () => {
    expect(WAVE_DELAY_MS).toBe(1000);
  });
});

describe("waveEdges", () => {
  it("gives wave 1 the current four enemies, one per edge", () => {
    expect(waveEdges(0)).toEqual(["left", "right", "top", "bottom"]);
  });

  it("cycles through the four edges for each wave", () => {
    const expected = [
      ["left", "right", "top", "bottom"],
      ["left", "right", "top", "bottom", "left"],
      ["left", "right", "top", "bottom", "left", "right"],
      ["left", "right", "top", "bottom", "left", "right", "top"],
      ["left", "right", "top", "bottom", "left", "right", "top", "bottom", "left", "right"],
    ];
    for (let i = 0; i < expected.length; i++) {
      expect(waveEdges(i)).toEqual(expected[i]);
    }
  });

  it("spawns the configured number of enemies per wave", () => {
    for (let i = 0; i < WAVE_ENEMY_COUNTS.length; i++) {
      expect(waveEdges(i).length).toBe(WAVE_ENEMY_COUNTS[i]);
    }
  });
});

describe("isStageCleared", () => {
  it("is false while the current wave is not the last wave", () => {
    expect(isStageCleared(0, 0)).toBe(false);
  });

  it("is false while enemies of the last wave remain", () => {
    expect(isStageCleared(WAVE_ENEMY_COUNTS.length - 1, 1)).toBe(false);
  });

  it("is true when the last wave's enemies are all gone", () => {
    expect(isStageCleared(WAVE_ENEMY_COUNTS.length - 1, 0)).toBe(true);
  });
});
