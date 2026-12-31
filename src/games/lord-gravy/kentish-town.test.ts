import { describe, expect, it } from "vitest";
import { INTERACTABLES, type Point, ROADS, SOLIDS } from "./camden";
import { createCrowd, stepCrowd } from "./crowd";
import { roastOffer, SIGNS } from "./dialogue";
import { NO_EDGE, NORTH_BUS_STOPS, NORTH_DISTRICTS, NORTH_DOORS, NORTH_INTERACTABLES, NORTH_PEA_HOMES, NORTH_SOLIDS, STANDARDS } from "./kentish-town";
import { KENTISH_ROAD, NO_EDGE_LOOK, NORTH_LOOKS } from "./kentish-town-people";
import { EAST_SOLIDS } from "./kings-cross";
import { PARK_LOOKS, PARK_TOWN } from "./park-people";
import { createGame, PEA_SIGHT, resolveCollisions } from "./sim";
import { isStation } from "./trains";

const solids = [...SOLIDS, ...EAST_SOLIDS, ...NORTH_SOLIDS];
const gap = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
/** Everywhere he can get to on foot from the top road in Camden, a step at a time. */
const reachable = (() => {
  const start = { x: 30, z: -36 };
  const key = ({ x, z }: Point) => `${x},${z}`;
  const seen = new Map([[key(start), start]]);
  const queue = [start];
  for (let at = queue.pop(); at; at = queue.pop()) {
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const next = { x: at.x + dx, z: at.z + dz };
      if (next.x < 25 || next.z > -6 || seen.has(key(next))) continue;
      if (gap(resolveCollisions(next, 0.5, solids), next) > 0.01) continue;
      seen.set(key(next), next);
      queue.push(next);
    }
  }
  return [...seen.values()];
})();

describe("Kentish Town", () => {
  it("can be walked to from Camden, and everything in it can be reached", () => {
    for (const at of [...NORTH_INTERACTABLES, ...NORTH_DOORS, ...NORTH_BUS_STOPS]) {
      expect(reachable.some((spot) => gap(spot, at) < 1.6), JSON.stringify(at)).toBe(true);
    }
  });

  it("has something to say everywhere, with no peas near", () => {
    for (const { id } of NORTH_INTERACTABLES) {
      expect(id in SIGNS || isStation(id) || [NO_EDGE.id, STANDARDS.id].includes(id), id).toBe(true);
      expect(INTERACTABLES.some((thing) => thing.id === id), id).toBe(false);
    }
    for (const at of [...NORTH_INTERACTABLES, ...NORTH_DOORS, ...NORTH_BUS_STOPS]) {
      for (const home of NORTH_PEA_HOMES) expect(gap(home, at), JSON.stringify([home, at])).toBeGreaterThan(PEA_SIGHT);
    }
  });

  it("never leaves him in a road or a wall when he gets off the night bus", () => {
    for (const stop of NORTH_BUS_STOPS) {
      expect(resolveCollisions(stop, 0.5, solids)).toMatchObject(stop);
      expect(stop.z < ROADS[1].minZ || stop.z > ROADS[1].maxZ).toBe(true);
    }
  });

  it.each(NORTH_DISTRICTS)("has no buildings in a road or on top of each other", ({ buildings, roads, parks }) => {
    const hits = (a: Point & { w: number; d: number }, minX: number, maxX: number, minZ: number, maxZ: number) =>
      a.x + a.w / 2 > minX && a.x - a.w / 2 < maxX && a.z + a.d / 2 > minZ && a.z - a.d / 2 < maxZ;
    // The road itself stops being seen behind the last row.
    const down = roads.down.map((road) => ({ ...road, minZ: -70 }));
    buildings.forEach((a, i) => {
      for (const { minX, maxX, minZ, maxZ } of [...down, { minX: 44, maxX: 100, ...ROADS[1] }]) expect(hits(a, minX, maxX, minZ, maxZ), `${a.x}, ${a.z}`).toBe(false);
      // Except the farm's own shed.
      if (a.h > 3) for (const { minX, maxX, minZ, maxZ } of parks) expect(hits(a, minX, maxX, minZ, maxZ), `${a.x}, ${a.z}`).toBe(false);
      for (const { x, z, w, d } of [...buildings.slice(i + 1), ...SOLIDS]) expect(hits(a, x - w / 2, x + w / 2, z - d / 2, z + d / 2), `${a.x}, ${a.z} and ${x}, ${z}`).toBe(false);
    });
  });
});

it("sends him back to Camden for cash", () => {
  expect(roastOffer("lion-and-unicorn", 17.5, 5, true).lines[1]).toContain("The Enterprise");
});

describe("the people of Kentish Town", () => {
  it("come after everybody in Regent's Park in the list of looks, and don't look like each other", () => {
    expect(KENTISH_ROAD.firstLook).toBe(PARK_TOWN.firstLook + PARK_LOOKS.length);
    expect(NORTH_LOOKS).toHaveLength(KENTISH_ROAD.people.length + KENTISH_ROAD.standing.length);
    expect(new Set(NORTH_LOOKS.map((look) => JSON.stringify(look))).size).toBe(NORTH_LOOKS.length);
  });

  it("aren't dressed as tourists", () => {
    for (const { headwear } of [...NORTH_LOOKS, NO_EDGE_LOOK]) expect(["beanie", "flagHat"]).not.toContain(headwear?.style);
  });

  it("have clear paths, and never get stuck", () => {
    let n = 3;
    const random = () => {
      n = (n * 16807) % 2147483647;
      return n / 2147483647;
    };
    const game = createGame({ start: { x: 0, z: 1000 }, solids: [], peaHomes: [], puddleHomes: [], tins: [], busStops: [], interactables: [] });
    const walkers = createCrowd(random, KENTISH_ROAD);
    const seen = walkers.map(({ z }) => ({ min: z, max: z }));
    for (let i = 0; i < 120 * 60; i += 1) {
      stepCrowd(walkers, game, 1 / 60, random);
      if (i % 20 > 0) continue;
      walkers.forEach(({ x, z }, who) => {
        expect(gap(resolveCollisions({ x, z }, 0.3, solids), { x, z }), `${x}, ${z}`).toBeLessThan(0.01);
        seen[who] = { min: Math.min(seen[who].min, z), max: Math.max(seen[who].max, z) };
      });
    }
    for (const { min, max } of seen) expect(max - min).toBeGreaterThan(20);
  });
});
