import { describe, expect, it } from "vitest";
import { nextIndex } from "./roving.ts";

const on = [false, false, false];

describe("nextIndex", () => {
  it.each([
    ["ArrowRight", 0, on, 1],
    ["ArrowRight", 2, on, 0],
    ["ArrowLeft", 0, on, 2],
    ["Home", 2, on, 0],
    ["End", 0, on, 2],
    ["ArrowRight", 0, [false, true, false], 2],
    ["ArrowLeft", 2, [false, true, false], 0],
    ["Home", 2, [true, false, false], 1],
    ["End", 0, [false, false, true], 1],
  ])("%s from %i", (key, current, disabled, expected) => {
    expect(nextIndex(key, current, disabled)).toBe(expected);
  });

  it("moves nowhere for another key, a lone item, no item or no enabled item", () => {
    expect(nextIndex("a", 0, on)).toBeUndefined();
    expect(nextIndex("toString", 0, on)).toBeUndefined();
    expect(nextIndex("Home", 0, on)).toBeUndefined();
    expect(nextIndex("ArrowRight", 0, [false])).toBeUndefined();
    expect(nextIndex("ArrowRight", 0, [])).toBeUndefined();
    expect(nextIndex("End", 0, [true, true])).toBeUndefined();
  });
});
