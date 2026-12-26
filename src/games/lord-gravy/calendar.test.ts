import { describe, expect, it } from "vitest";
import { hasLimeBikes, isHighStreetClosed, showDate, sundayAfter, sundaysToSleepOff, sundaysUntil } from "./calendar";
import { eventOn } from "./events";

it("has no Lime bikes until December 2018, and then always has", () => {
  const on = (date: string) => hasLimeBikes(new Date(date));
  expect(on("2016-12-18")).toBe(false);
  expect(on("2018-12-09")).toBe(false);
  expect(on("2018-12-16")).toBe(true);
  expect(on("2024-07-07")).toBe(true);
});

it("closes the High Street in May 2025, for good", () => {
  const on = (date: string) => isHighStreetClosed(new Date(date));
  expect(on("2025-05-04")).toBe(false);
  expect(on("2025-05-11")).toBe(true);
  expect(on("2026-12-20")).toBe(true);
});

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

  it("can find any date for testing", () => {
    expect(sundaysUntil("2016-12-18")).toBe(0);
    expect(showDate(sundayAfter(sundaysUntil("2017-07-04") ?? 0))).toBe("Sun 2 Jul 2017");
    expect(sundaysUntil(null)).toBeNull();
    expect(sundaysUntil("lunchtime")).toBeNull();
  });

  it("usually takes one Sunday to sleep off a roast, and sometimes two", () => {
    expect(sundaysToSleepOff(2, () => 0.5)).toBe(1);
    expect(sundaysToSleepOff(2, () => 0.1)).toBe(2);
  });

  it("never sleeps through a whole event, however big the roasts", () => {
    const seen = [];
    for (let sundays = 0; sundays < 520; sundays += sundaysToSleepOff(sundays, () => 0)) {
      const date = sundayAfter(sundays);
      const event = eventOn(date);
      if (event) seen.push(`${event} ${date.getUTCFullYear()}`);
    }
    for (let year = 2017; year <= 2025; year += 1) {
      for (const event of ["mothers-day", "easter", "halloween", "bonfire-night", "christmas"]) expect(seen).toContain(`${event} ${year}`);
    }
  });
});
