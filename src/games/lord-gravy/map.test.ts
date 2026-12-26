import { describe, expect, it } from "vitest";
import { BRIDGES, CANAL, HILLS, INTERACTABLES, NIGHT_BUS_STOPS, PEA_HOMES, PUDDLE_HOMES, SOLIDS, START } from "./camden";
import { PATHS } from "./crowd";
import { PUBS } from "./pubs";
import { PEA_SIGHT, PUDDLE_SIGHT, resolveCollisions } from "./sim";

/** From the site's maps page. Yorkshire Burrito isn't on it. */
const REAL: Record<string, { lat: number; lng: number }> = {
  "spread-eagle": { lat: 51.53766, lng: -0.14492 },
  "lock-tavern": { lat: 51.54283, lng: -0.1477 },
  enterprise: { lat: 51.54402, lng: -0.15263 },
  "lord-southampton": { lat: 51.54974, lng: -0.15631 },
  "bull-and-last": { lat: 51.55893, lng: -0.14867 },
  "michael-nadra": { lat: 51.54013, lng: -0.15043 },
  guanabana: { lat: 51.54335, lng: -0.142 },
  "york-albany": { lat: 51.53609, lng: -0.14648 },
};
const places = Object.entries(REAL).map(([id, { lat, lng }]) => {
  const door = INTERACTABLES.find((thing) => thing.id === id);
  if (!door) throw new Error(`no door for ${id}`);
  // Metres north and east of the middle of London.
  return { id, x: door.x, z: door.z, north: (lat - 51.5) * 111_200, east: (lng + 0.12) * 69_200 };
});
const pairs = places.flatMap((a, i) => places.slice(i + 1).map((b) => ({ a, b })));

describe("where the pubs are", () => {
  it("includes all of them", () => {
    expect(places).toHaveLength(PUBS.filter(({ isStall, area }) => !isStall && !area).length);
  });

  it("has them in the right order from south to north", () => {
    for (const { a, b } of pairs) {
      if (Math.abs(a.north - b.north) < 100) continue;
      const [southern, northern] = a.north < b.north ? [a, b] : [b, a];
      expect(southern.z, `${southern.id} is south of ${northern.id}`).toBeGreaterThanOrEqual(northern.z);
    }
  });

  it("has neighbours in the right order from west to east", () => {
    for (const { a, b } of pairs) {
      // Any further apart than this, and straightening the High Street has changed it.
      if (Math.abs(a.north - b.north) > 350 || Math.abs(a.east - b.east) < 200) continue;
      const [western, eastern] = a.east < b.east ? [a, b] : [b, a];
      expect(western.x, `${western.id} is west of ${eastern.id}`).toBeLessThan(eastern.x);
    }
  });

  it("has them on the right side of the canal", () => {
    const south = places.filter(({ z }) => z > CANAL.maxZ).map(({ id }) => id);
    expect(south.sort()).toEqual(["spread-eagle", "york-albany"]);
  });
});

describe("getting about", () => {
  it("can reach every door, sign and stall from the start", () => {
    const key = (x: number, z: number) => `${x},${z}`;
    const seen = new Set([key(START.x, START.z)]);
    const queue = [START];
    for (let at = queue.pop(); at; at = queue.pop()) {
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const next = { x: at.x + dx, z: at.z + dz };
        if (seen.has(key(next.x, next.z))) continue;
        const moved = resolveCollisions(next, 0.5, SOLIDS);
        if (moved.x !== next.x || moved.z !== next.z) continue;
        seen.add(key(next.x, next.z));
        queue.push(next);
      }
    }
    const spots = [...seen].map((spot) => spot.split(",").map(Number));
    for (const { label, x, z } of [...INTERACTABLES, ...NIGHT_BUS_STOPS.map((stop) => ({ ...stop, label: "bus stop" }))]) {
      expect(spots.some(([sx, sz]) => Math.hypot(sx - x, sz - z) < 1.5), label).toBe(true);
    }
  });

  it("keeps walkers on the bridges", () => {
    for (const { middle, side, nearest, furthest } of PATHS) {
      const [a, b] = [middle + side * nearest, middle + side * furthest];
      expect(BRIDGES.some(({ minX, maxX }) => Math.min(a, b) >= minX && Math.max(a, b) <= maxX)).toBe(true);
    }
  });

  it("lets nobody get mugged at a door or at the top of a hill", () => {
    const quiet = [...INTERACTABLES.filter(({ id }) => PUBS.some((pub) => pub.id === id)), ...HILLS];
    for (const at of quiet) {
      const gap = (home: { x: number; z: number }) => Math.hypot(home.x - at.x, home.z - at.z);
      for (const home of PEA_HOMES) expect(gap(home)).toBeGreaterThan(PEA_SIGHT);
      for (const home of PUDDLE_HOMES) expect(gap(home)).toBeGreaterThan(PUDDLE_SIGHT);
    }
  });
});
