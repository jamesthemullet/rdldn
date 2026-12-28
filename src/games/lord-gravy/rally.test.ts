import { describe, expect, it } from "vitest";
import { isSnapElection } from "./calendar";
import { CORNCOBYN } from "./islington";
import { EAST_SOLIDS } from "./kings-cross";
import { BAND, BUS_MAN, RALLY_PLACES, stepRally, TEENAGERS } from "./rally";
import { resolveCollisions } from "./sim";

describe("the election rally", () => {
  it("is eleven teenagers, a brass band and a man waiting for a bus, all out of each other's way", () => {
    expect(TEENAGERS).toHaveLength(11);
    const everybody = [...TEENAGERS, ...BAND, BUS_MAN];
    everybody.forEach((at, i) => {
      expect(resolveCollisions(at, 0.4, EAST_SOLIDS)).toMatchObject(at);
      for (const other of everybody.slice(i + 1)) expect(Math.hypot(at.x - other.x, at.z - other.z)).toBeGreaterThan(1);
    });
  });

  it("leaves room to walk past, and to talk to him", () => {
    for (let x = 325; x < 350; x += 0.5) {
      const at = { x, z: 27 };
      expect(resolveCollisions(at, 0.5, [...EAST_SOLIDS, ...RALLY_PLACES.solids])).toMatchObject(at);
    }
  });

  it("only sings when somebody's listening, and stops for breath", () => {
    const rally = { quietFor: 0 };
    expect(stepRally(rally, { x: 270, z: 40 }, 1)).toBe(false);
    expect(stepRally(rally, CORNCOBYN, 1)).toBe(true);
    expect(stepRally(rally, CORNCOBYN, 1)).toBe(false);
    expect(stepRally(rally, CORNCOBYN, 20)).toBe(true);
  });

  it("is only on around June 2017", () => {
    const on = (date: string) => isSnapElection(new Date(`${date}T00:00:00Z`));
    expect(["2017-04-30", "2017-05-07", "2017-06-11", "2017-06-25"].map(on)).toEqual([false, true, true, false]);
  });
});
