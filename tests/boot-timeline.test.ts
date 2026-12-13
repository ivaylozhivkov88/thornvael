import { describe, expect, it } from "vitest";
import {
  bootElapsed,
  bootMark,
  bootMarks,
  bootReset,
} from "../src/boot-timeline";

describe("boot timeline (T-044)", () => {
  it("records marks in order with non-decreasing timestamps", () => {
    bootReset();
    expect(bootMarks()).toHaveLength(0);
    bootMark("screen");
    bootMark("data");
    bootMark("world");
    const marks = bootMarks();
    expect(marks.map((m) => m.name)).toEqual(["screen", "data", "world"]);
    for (let i = 1; i < marks.length; i++) {
      expect(marks[i].at).toBeGreaterThanOrEqual(marks[i - 1].at);
    }
    expect(bootElapsed()).toBeGreaterThanOrEqual(marks[marks.length - 1].at);
  });

  it("resets for the next boot without leaking old stages", () => {
    bootMark("first-frame");
    bootReset();
    expect(bootMarks()).toHaveLength(0);
  });

  it("never lets the caller mutate the published timeline through the returned marks", () => {
    bootReset();
    bootMark("screen");
    const marks = bootMarks() as { name: string; at: number }[];
    marks.push({ name: "tampered", at: 0 });
    expect(bootMarks().map((m) => m.name)).toEqual(["screen"]);
  });
});
