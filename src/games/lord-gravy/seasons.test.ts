import { describe, expect, it } from "vitest";
import { sundayAfter } from "./calendar";
import { seasonOf } from "./seasons";

describe("the seasons", () => {
  it("starts in the snow", () => {
    expect(seasonOf(sundayAfter(0))).toBe("winter");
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
    expect(new Set(seen).size).toBe(4);
  });
});
