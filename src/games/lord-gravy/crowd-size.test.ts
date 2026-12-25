import { describe, expect, it } from "vitest";
import { CROWD_SIZES, createPace, watchPace } from "./crowd-size";
import { PASSERS_BY } from "./people";

const runAt = (fps: number, seconds: number, pace = createPace()) => {
  for (let i = 0; i < fps * seconds; i += 1) watchPace(pace, 1 / fps);
  return pace;
};

describe("the size of the crowd", () => {
  it("starts with everybody", () => {
    expect(createPace().size).toBe(PASSERS_BY.length);
  });

  it("stays full on a phone that keeps up", () => {
    expect(runAt(60, 60).size).toBe(CROWD_SIZES[0]);
  });

  it("shrinks a step at a time on a slow phone, and never empties the street", () => {
    expect(runAt(30, 7).size).toBe(CROWD_SIZES[1]);
    expect(runAt(30, 60).size).toBe(CROWD_SIZES[CROWD_SIZES.length - 1]);
  });

  it("puts up with one slow patch", () => {
    const pace = runAt(30, 4);
    expect(runAt(60, 20, pace).size).toBe(CROWD_SIZES[0]);
  });

  it("ignores the gap when the game was in the background", () => {
    const pace = createPace();
    for (let i = 0; i < 20; i += 1) {
      watchPace(pace, 60);
      runAt(60, 1, pace);
    }
    expect(pace.size).toBe(CROWD_SIZES[0]);
  });
});
