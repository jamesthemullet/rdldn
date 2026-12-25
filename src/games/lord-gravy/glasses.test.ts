import { describe, expect, it } from "vitest";
import {
  GOOD_SHIFT,
  LEVELS,
  MAX_CARRIED,
  nextRowdiness,
  PAY_PER_GLASS,
  SHIFT_SECONDS,
  type Shift,
  startShift,
  stepShift,
} from "./glasses";
import { guessBonus } from "./pubs";
import { TABLES } from "./room";
import type { Input } from "./sim";

const still: Input = { x: 0, z: 0, use: false, ladle: false };
const frame = 1 / 60;
const quietShift = (): Shift => ({ ...startShift(), punters: [] });

describe("collecting glasses", () => {
  it("picks up the empties from a table he walks past", () => {
    const shift = quietShift();
    shift.empties = TABLES.map(() => 2);
    Object.assign(shift.player, { x: TABLES[0].x, z: TABLES[0].z + 1.4 });
    expect(stepShift(shift, still, frame)).toEqual(["pickedUp"]);
    expect(shift.carried).toBe(2);
    expect(shift.empties[0]).toBe(0);
  });

  it("leaves behind what he can't carry", () => {
    const shift = quietShift();
    shift.empties = TABLES.map(() => 2);
    shift.carried = MAX_CARRIED - 1;
    Object.assign(shift.player, { x: TABLES[0].x, z: TABLES[0].z + 1.4 });
    stepShift(shift, still, frame);
    expect(shift.carried).toBe(MAX_CARRIED);
    expect(shift.empties[0]).toBe(1);
  });

  it("pays for glasses that reach the bar", () => {
    const shift = quietShift();
    shift.carried = 4;
    Object.assign(shift.player, { x: 0, z: -3.6 });
    expect(stepShift(shift, still, frame)).toEqual(["delivered"]);
    expect(shift).toMatchObject({ carried: 0, earned: 4 * PAY_PER_GLASS });
  });

  it("smashes the lot when he bumps into a punter, but keeps what he has earned", () => {
    const shift = quietShift();
    Object.assign(shift, { carried: 5, earned: 3 });
    Object.assign(shift.player, { x: 2.5, z: 1 });
    shift.punters = [{ x: 2.5, z: 1.5, heading: 0, turnIn: 1, sway: 0 }];
    expect(stepShift(shift, still, frame)).toEqual(["smashed"]);
    expect(shift).toMatchObject({ carried: 0, earned: 3 });
  });

  it("walks more slowly with an armful", () => {
    const [light, heavy] = [quietShift(), quietShift()];
    heavy.carried = MAX_CARRIED;
    for (const shift of [light, heavy]) {
      Object.assign(shift.player, { x: 2.5, z: -2 });
      stepShift(shift, { ...still, x: 1 }, frame);
    }
    expect(heavy.player.x).toBeLessThan(light.player.x);
  });

  it("gets busier and drunker each time", () => {
    for (let i = 1; i < LEVELS.length; i++) {
      expect(startShift(i).punters.length).toBeGreaterThan(startShift(i - 1).punters.length);
      expect(LEVELS[i].drunk).toBeGreaterThan(LEVELS[i - 1].drunk);
    }
  });

  it("has drunk punters lurch at him for a hug, but not sober ones", () => {
    const headingAfterTurn = (shiftsWorked: number) => {
      const shift = startShift(shiftsWorked);
      Object.assign(shift.player, { x: 2.5, z: -2 });
      shift.punters = [{ x: 2.5, z: 1.5, heading: 0, turnIn: 0, sway: 0 }];
      stepShift(shift, still, frame, () => 0.25);
      return shift.punters[0].heading;
    };
    expect(Math.abs(headingAfterTurn(LEVELS.length - 1))).toBeCloseTo(Math.PI);
    expect(headingAfterTurn(0)).toBeCloseTo(Math.PI / 2);
  });

  it("gets rowdier after a good shift and quieter after a poor one", () => {
    const top = LEVELS.length - 1;
    expect(nextRowdiness(1, GOOD_SHIFT)).toBe(2);
    expect(nextRowdiness(top, GOOD_SHIFT)).toBe(top);
    expect(nextRowdiness(3, GOOD_SHIFT - 1)).toBe(1);
    expect(nextRowdiness(0, 0)).toBe(0);
    // Saves from before this rule can hold any number of shifts.
    expect(nextRowdiness(40, 0)).toBe(top - 2);
  });

  it("stops getting harder after the last level", () => {
    expect(startShift(500).level).toBe(LEVELS[LEVELS.length - 1]);
    expect(startShift(500).punters).toHaveLength(LEVELS[LEVELS.length - 1].punters);
  });

  it("ends once, when the time is up", () => {
    const shift = startShift();
    const events = Array.from({ length: SHIFT_SECONDS * 60 + 60 }, () => stepShift(shift, still, frame)).flat();
    expect(events.filter((event) => event === "finished")).toHaveLength(1);
  });
});

describe("guessing the score", () => {
  it.each([
    [8.4, 8.36, 8],
    [3, 3.5, 8],
    [4.5, 3.5, 4],
    [5.5, 3.5, 2],
    [9, 3.5, 0],
  ])("a guess of %d for a %d earns £%d", (guess, score, bonus) => {
    expect(guessBonus(guess, score)).toBe(bonus);
  });
});
