import { describe, it, expect } from "vitest";
import { getScore, addScore, resetScore } from "../src/score.js";

describe("score module", () => {
  it("starts at 0", () => {
    resetScore();
    expect(getScore()).toBe(0);
  });

  it("accumulates points", () => {
    resetScore();
    addScore(100);
    addScore(50);
    expect(getScore()).toBe(150);
  });

  it("returns the new total from addScore", () => {
    resetScore();
    expect(addScore(100)).toBe(100);
    expect(addScore(100)).toBe(200);
  });

  it("can be reset", () => {
    addScore(300);
    resetScore();
    expect(getScore()).toBe(0);
  });
});
