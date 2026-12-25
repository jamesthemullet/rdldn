import { describe, expect, it } from "vitest";
import { showDate, sundayAfter, sundaysToSleepOff } from "./calendar";

describe("the calendar", () => {
  it("starts on Sunday 18 December 2016", () => {
    expect(showDate(sundayAfter(0))).toBe("Sun 18 Dec 2016");
  });

  it("moves on a week at a time, into the new year", () => {
    expect(showDate(sundayAfter(1))).toBe("Sun 25 Dec 2016");
    expect(showDate(sundayAfter(2))).toBe("Sun 1 Jan 2017");
  });

  it("is still Sunday ten years later, through every clock change", () => {
    for (let sundays = 0; sundays <= 520; sundays += 1) expect(sundayAfter(sundays).getUTCDay()).toBe(0);
  });

  it("usually takes one Sunday to sleep off a roast, and sometimes two", () => {
    expect(sundaysToSleepOff(() => 0.5)).toBe(1);
    expect(sundaysToSleepOff(() => 0.1)).toBe(2);
  });
});
