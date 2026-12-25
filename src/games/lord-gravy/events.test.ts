import { describe, expect, it } from "vitest";
import { sundayAfter } from "./calendar";
import { BIKE_PLACES, INTERACTABLES, PEA_HOMES, PUDDLE_HOMES, SOLIDS } from "./camden";
import { SIGNS, SNACK_WORDS } from "./dialogue";
import { EVENT_PLACES, easterSunday, eventOn } from "./events";
import { CUSTOMERS, DAVE } from "./quest";
import { PEA_SIGHT, PUDDLE_SIGHT, resolveCollisions } from "./sim";

describe("dated events", () => {
  it("starts at Christmas, and it's all gone by New Year", () => {
    expect(eventOn(sundayAfter(0))).toBe("christmas");
    expect(eventOn(sundayAfter(1))).toBe("christmas");
    expect(eventOn(sundayAfter(2))).toBeNull();
  });

  it("comes round again the year after, on two or three Sundays", () => {
    const next = Array.from({ length: 52 }, (_, i) => sundayAfter(i + 10)).filter(
      (date) => eventOn(date) === "christmas"
    );
    expect(next.length).toBeGreaterThanOrEqual(2);
    expect(next.length).toBeLessThanOrEqual(3);
  });
});

describe("Easter and Mother's Day", () => {
  it.each(["2017-04-16", "2018-04-01", "2019-04-21", "2020-04-12", "2021-04-04", "2024-03-31", "2026-04-05"])(
    "knows Easter is on %s",
    (date) => {
      expect(easterSunday(Number(date.slice(0, 4))).toISOString().slice(0, 10)).toBe(date);
      expect(eventOn(new Date(date))).toBe("easter");
    }
  );

  it.each(["2017-03-26", "2018-03-11", "2019-03-31", "2020-03-22"])("knows Mother's Day is on %s", (date) => {
    expect(eventOn(new Date(date))).toBe("mothers-day");
  });
});

describe("Halloween and Bonfire Night", () => {
  it.each([
    ["2017-10-29", "2017-11-05"],
    ["2021-10-31", "2021-11-07"],
    ["2020-10-25", "2020-11-01"],
    ["2025-10-26", "2025-11-02"],
  ])("are on %s and %s", (halloween, bonfire) => {
    expect(eventOn(new Date(halloween))).toBe("halloween");
    expect(eventOn(new Date(bonfire))).toBe("bonfire-night");
  });

  it("each come once a year", () => {
    const autumn = Array.from({ length: 52 }, (_, i) => eventOn(sundayAfter(i + 2)));
    for (const id of ["halloween", "bonfire-night"]) expect(autumn.filter((event) => event === id)).toHaveLength(1);
  });
});

describe.each(Object.entries(EVENT_PLACES))("what %s puts on the street", (_, { solids, interactables }) => {

  it.each(interactables)("leaves room to stand at $label, with something to say", (thing) => {
    expect(resolveCollisions(thing, 0.5, [...SOLIDS, ...solids])).toEqual({ x: thing.x, z: thing.z });
    expect(thing.id in { ...SIGNS, ...SNACK_WORDS }).toBe(true);
  });

  it.each(interactables)("keeps $label away from trouble and other people", (thing) => {
    const gap = (other: { x: number; z: number }) => Math.hypot(other.x - thing.x, other.z - thing.z);
    for (const other of [...INTERACTABLES, ...BIKE_PLACES.interactables, ...CUSTOMERS, DAVE]) expect(gap(other)).toBeGreaterThan(4.8);
    for (const home of PEA_HOMES) expect(gap(home)).toBeGreaterThan(PEA_SIGHT);
    for (const home of PUDDLE_HOMES) expect(gap(home)).toBeGreaterThan(PUDDLE_SIGHT);
  });

  it("doesn't block a pub door or anyone waiting", () => {
    for (const at of [...INTERACTABLES, ...CUSTOMERS, DAVE]) {
      expect(resolveCollisions(at, 0.5, solids)).toEqual({ x: at.x, z: at.z });
    }
  });
});
