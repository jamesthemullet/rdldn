import { describe, expect, it } from "vitest";
import { sundayAfter } from "./calendar";
import { INTERACTABLES, PEA_HOMES, PUDDLE_HOMES, SOLIDS } from "./camden";
import { SIGNS, SNACK_WORDS } from "./dialogue";
import { EVENT_PLACES, eventOn } from "./events";
import { CUSTOMERS, DAVE } from "./quest";
import { PEA_SIGHT, PUDDLE_SIGHT, resolveCollisions } from "./sim";

describe("dated events", () => {
  it("starts at Christmas, and it's all gone by New Year", () => {
    expect(eventOn(sundayAfter(0))).toBe("christmas");
    expect(eventOn(sundayAfter(1))).toBe("christmas");
    expect(eventOn(sundayAfter(2))).toBeNull();
  });

  it("comes round again the year after, on two or three Sundays", () => {
    const next = Array.from({ length: 52 }, (_, i) => sundayAfter(i + 10)).filter((date) => eventOn(date));
    expect(next.length).toBeGreaterThanOrEqual(2);
    expect(next.length).toBeLessThanOrEqual(3);
  });
});

describe("what Christmas puts on the street", () => {
  const { solids, interactables } = EVENT_PLACES.christmas;

  it.each(interactables)("leaves room to stand at $label, with something to say", (thing) => {
    expect(resolveCollisions(thing, 0.5, [...SOLIDS, ...solids])).toEqual({ x: thing.x, z: thing.z });
    expect(thing.id in { ...SIGNS, ...SNACK_WORDS }).toBe(true);
  });

  it.each(interactables)("keeps $label away from trouble and other people", (thing) => {
    const gap = (other: { x: number; z: number }) => Math.hypot(other.x - thing.x, other.z - thing.z);
    for (const other of [...INTERACTABLES, ...CUSTOMERS, DAVE]) expect(gap(other)).toBeGreaterThan(4.8);
    for (const home of PEA_HOMES) expect(gap(home)).toBeGreaterThan(PEA_SIGHT);
    for (const home of PUDDLE_HOMES) expect(gap(home)).toBeGreaterThan(PUDDLE_SIGHT);
  });

  it("doesn't block a pub door or anyone waiting", () => {
    for (const at of [...INTERACTABLES, ...CUSTOMERS, DAVE]) {
      expect(resolveCollisions(at, 0.5, solids)).toEqual({ x: at.x, z: at.z });
    }
  });
});
