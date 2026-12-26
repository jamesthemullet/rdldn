import { describe, expect, it } from "vitest";
import { BRIDGES, INTERACTABLES, RAILWAY, RAILWAY_PIERS, STANDERS } from "./camden";
import { PATHS } from "./crowd";
import { CARRIAGES, carriagesAt } from "./railway";

const times = Array.from({ length: 1100 }, (_, i) => i / 10);

describe("the railway", () => {
  it("sends a train each way, with a gap in between", () => {
    const west = times.filter((t) => t >= 55).map(carriagesAt).filter((at) => at.length === CARRIAGES);
    const east = times.filter((t) => t < 55).map(carriagesAt).filter((at) => at.length === CARRIAGES);
    expect(east[1][0]).toBeGreaterThan(east[0][0]);
    expect(west[1][0]).toBeLessThan(west[0][0]);
    expect(times.some((t) => carriagesAt(t).length === 0)).toBe(true);
  });

  it("holds every train on the bridge", () => {
    for (const from of [0, 55]) {
      const held = times.filter((t) => t >= from && t < from + 55 && String(carriagesAt(t)) === String(carriagesAt(t + 0.1)) && carriagesAt(t).length > 0);
      expect(held.length).toBeGreaterThan(50);
      expect(carriagesAt(held[0]).some((x) => Math.abs(x) < 5)).toBe(true);
    }
  });

  it("slows down for the signal and pulls away gently", () => {
    for (const from of [0, 55]) {
      // All of it is in sight for the whole of this, so the front carriage is always the same one.
      const seen = times.filter((t) => t >= from && t < from + 54.9 && carriagesAt(t).length === CARRIAGES && carriagesAt(t + 0.1).length === CARRIAGES);
      const speeds = seen.map((t) => Math.abs(carriagesAt(t + 0.1)[0] - carriagesAt(t)[0]) / 0.1);
      expect(Math.min(...speeds)).toBeCloseTo(0, 5);
      expect(Math.max(...speeds)).toBeGreaterThan(10);
      for (let i = 1; i < speeds.length; i += 1) expect(Math.abs(speeds[i] - speeds[i - 1])).toBeLessThan(0.3);
    }
  });

  it("never shows a carriage past the end of the line", () => {
    for (const x of times.flatMap(carriagesAt)) {
      expect(x).toBeGreaterThan(RAILWAY.minX);
      expect(x).toBeLessThan(RAILWAY.maxX);
    }
  });

  it("keeps its legs out of the streets, and away from anybody", () => {
    for (const pier of RAILWAY_PIERS) {
      const isClearOf = (minX: number, maxX: number) => pier.x + pier.w / 2 <= minX || pier.x - pier.w / 2 >= maxX;
      for (const { minX, maxX } of BRIDGES) expect(isClearOf(minX, maxX), `${pier.x}`).toBe(true);
      for (const { side, middle = 0, nearest, furthest } of PATHS) {
        const ends = [middle + side * nearest, middle + side * furthest];
        expect(isClearOf(Math.min(...ends), Math.max(...ends)), `${pier.x}`).toBe(true);
      }
      for (const at of [...STANDERS, ...INTERACTABLES]) {
        const isTouching = Math.abs(at.x - pier.x) < pier.w / 2 + 0.5 && Math.abs(at.z - pier.z) < pier.d / 2 + 0.5;
        expect(isTouching, `${pier.x}`).toBe(false);
      }
    }
  });
});
