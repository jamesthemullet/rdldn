import { describe, expect, it } from "vitest";
import { sundayAfter } from "./calendar";
import { seasonOf } from "./seasons";

describe("the seasons", () => {
  it("starts in the snow, which is gone a week later", () => {
    expect(seasonOf(sundayAfter(0))).toBe("snow");
    expect(seasonOf(sundayAfter(1))).toBe("winter");
  });

  it("only snows on Sundays, and at most once a winter", () => {
    // A year here runs from July, so that each has one whole winter in it.
    const winters = Array.from({ length: 520 }, (_, i) => sundayAfter(i))
      .filter((date) => seasonOf(date) === "snow")
      .map((date) => date.getUTCFullYear() - (date.getUTCMonth() < 6 ? 1 : 0));
    expect(winters).toEqual([2016, 2017, 2018, 2020, 2022]);
  });

  it.each([
    ["2017-02-26", "winter"],
    ["2017-03-05", "spring"],
    ["2017-06-04", "summer"],
    ["2017-09-03", "autumn"],
    ["2017-12-03", "winter"],
  ])("is the right season on %s", (date, season) => {
    expect(seasonOf(new Date(date))).toBe(season);
  });

  it("gets through all four in a year of roasts", () => {
    const seen = Array.from({ length: 45 }, (_, sundays) => seasonOf(sundayAfter(sundays)));
    expect(new Set(seen)).toEqual(new Set(["snow", "winter", "spring", "summer", "autumn"]));
  });
});
