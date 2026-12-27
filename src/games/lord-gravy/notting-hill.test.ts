import { describe, expect, it } from "vitest";
import type { Point } from "./camden";
import { createAcross, createCrowd, createStanders, PERSONAL_SPACE, stepAcross, stepCrowd } from "./crowd";
import { PUB_WORDS, SIGNS } from "./dialogue";
import { AREAS, OPEN_GROUND, OXFORD_STREET_ENDS, WEST_ROADS } from "./london";
import { WEST_BUS_STOPS, WEST_DISTRICTS, WEST_DOORS, WEST_INTERACTABLES, WEST_PEA_HOMES, WEST_SOLIDS } from "./notting-hill";
import { OXFORD_STREET, PORTOBELLO, WEST_LOOKS, WEST_STANDING } from "./notting-hill-people";
import { PUBS } from "./pubs";
import { createGame, PEA_SIGHT, resolveCollisions } from "./sim";
import { SOHO_SOLIDS } from "./soho";
import { SOHO_LOOKS, SOHO_TOWN } from "./soho-people";

const solids = [...SOHO_SOLIDS, ...WEST_SOLIDS];
const SOHO = { x: 60, z: 215 };
/** Everywhere he can get to on foot from Soho, a step at a time. */
const reachable = (() => {
  const key = ({ x, z }: Point) => `${x},${z}`;
  const seen = new Map([[key(SOHO), SOHO]]);
  const queue = [SOHO];
  for (let at = queue.pop(); at; at = queue.pop()) {
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const next = { x: at.x + dx, z: at.z + dz };
      if (next.x > SOHO.x || next.z < 200 || seen.has(key(next))) continue;
      const free = resolveCollisions(next, 0.5, solids);
      if (Math.hypot(free.x - next.x, free.z - next.z) > 0.01) continue;
      seen.set(key(next), next);
      queue.push(next);
    }
  }
  return [...seen.values()];
})();
const gap = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
const canReach = (at: Point) => reachable.some((spot) => gap(spot, at) < 1.6);
const seeded = (seed: number) => {
  let n = seed;
  return () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
};
const emptyGame = () => createGame({ start: { x: 0, z: 0 }, solids: [], peaHomes: [], puddleHomes: [], tins: [], busStops: [], interactables: [] });

describe("the way to Notting Hill", () => {
  it("can be walked from Soho, to everything there is", () => {
    expect([...WEST_INTERACTABLES, ...WEST_PEA_HOMES, ...WEST_BUS_STOPS, ...WEST_DOORS].filter((at) => !canReach(at))).toEqual([]);
  });

  it("has something to say on every sign, and no peas near anything he stops at", () => {
    for (const { id } of WEST_DISTRICTS.flatMap(({ signs }) => signs)) expect(id in SIGNS, id).toBe(true);
    for (const at of [...WEST_INTERACTABLES, ...WEST_BUS_STOPS, ...WEST_DOORS]) {
      for (const home of WEST_PEA_HOMES) expect(gap(home, at), JSON.stringify([home, at])).toBeGreaterThan(PEA_SIGHT);
    }
  });

  it("has a door for every pub that is open, with nobody standing in it", () => {
    const open = PUBS.filter(({ area }) => area === "notting-hill").map(({ id }) => id);
    expect(open.sort()).toEqual(Object.keys(AREAS.find(({ id }) => id === "notting-hill")?.pubs ?? {}).sort());
    expect(WEST_DOORS.map(({ id }) => id).sort()).toEqual(open);
    for (const door of WEST_DOORS) {
      expect(door.label).toBe(PUB_WORDS[door.id].name);
      for (const at of [...WEST_STANDING, ...WEST_INTERACTABLES]) expect(gap(at, door), door.id).toBeGreaterThan(2.4);
    }
  });

  it("never leaves him in a road or a wall when he gets off the night bus", () => {
    for (const stop of WEST_BUS_STOPS) {
      expect(resolveCollisions(stop, 0.5, solids)).toMatchObject(stop);
      for (const { minZ, maxZ } of WEST_ROADS) expect(stop.z < minZ || stop.z > maxZ).toBe(true);
    }
  });

  it.each(WEST_DISTRICTS)("has no buildings in a road or on top of each other in $id", ({ buildings, roads, parks }) => {
    const hits = (a: Point & { w: number; d: number }, minX: number, maxX: number, minZ: number, maxZ: number) =>
      a.x + a.w / 2 > minX && a.x - a.w / 2 < maxX && a.z + a.d / 2 > minZ && a.z - a.d / 2 < maxZ;
    buildings.forEach((a, i) => {
      for (const { minX, maxX, minZ, maxZ } of [...roads.down, ...roads.across, ...parks]) expect(hits(a, minX, maxX, minZ, maxZ), `${a.x}, ${a.z}`).toBe(false);
      for (const { x, z, w, d } of buildings.slice(i + 1)) expect(hits(a, x - w / 2, x + w / 2, z - d / 2, z + d / 2), `${a.x}, ${a.z} and ${x}, ${z}`).toBe(false);
    });
  });

  it("keeps the end of Oxford Street out of sight, from both sides", () => {
    const [end] = OXFORD_STREET_ENDS;
    const { minZ, maxZ } = WEST_ROADS[0];
    for (const patch of OPEN_GROUND.filter((open) => open.minZ < maxZ && open.maxZ > minZ)) {
      expect(Math.max(patch.minX - end, end - patch.maxX), JSON.stringify(patch)).toBeGreaterThan(30);
    }
  });

  it("joins on to Soho without a gap", () => {
    for (let x = 60; x > -70; x -= 1) expect(OPEN_GROUND.some(({ minX, maxX, minZ, maxZ }) => x > minX && x < maxX && 215 > minZ && 215 < maxZ), `${x}`).toBe(true);
  });
});

describe("the people of Notting Hill", () => {
  it("come after everybody in Soho in the list of looks", () => {
    expect(PORTOBELLO.firstLook).toBe(SOHO_TOWN.firstLook + SOHO_LOOKS.length);
    expect(PORTOBELLO.people.length + WEST_STANDING.length + OXFORD_STREET.people.length).toBe(WEST_LOOKS.length);
    expect(new Set(WEST_LOOKS.map((look) => JSON.stringify(look))).size).toBe(WEST_LOOKS.length);
  });

  it("have clear paths, and never get stuck", () => {
    const random = seeded(3);
    const game = emptyGame();
    const walkers = createCrowd(random, PORTOBELLO);
    const shoppers = createAcross(random, OXFORD_STREET);
    const seen = [...walkers, ...shoppers].map(({ x, z }) => ({ minX: x, maxX: x, minZ: z, maxZ: z }));
    for (let i = 0; i < 120 * 60; i += 1) {
      stepCrowd(walkers, game, 1 / 60, random);
      stepAcross(shoppers, game, 1 / 60, random);
      if (i % 20 > 0) continue;
      [...walkers, ...shoppers].forEach(({ x, z }, who) => {
        const free = resolveCollisions({ x, z }, 0.3, solids);
        expect(gap(free, { x, z }), `${x}, ${z}`).toBeLessThan(0.01);
        const { minX, maxX, minZ, maxZ } = seen[who];
        seen[who] = { minX: Math.min(minX, x), maxX: Math.max(maxX, x), minZ: Math.min(minZ, z), maxZ: Math.max(maxZ, z) };
      });
    }
    for (const { minX, maxX, minZ, maxZ } of seen) expect(Math.max(maxX - minX, maxZ - minZ)).toBeGreaterThan(20);
  });

  it("stand about in pairs, clear of walls, signs and each other", () => {
    const standers = createStanders(PORTOBELLO);
    const walls = solids.filter(({ x, z }) => !standers.some((stander) => stander.x === x && stander.z === z));
    standers.forEach((stander, i) => {
      expect(resolveCollisions(stander, 0.4, walls)).toMatchObject({ x: stander.x, z: stander.z });
      expect(stander.friend?.kind).toBe(stander.kind);
      for (const sign of WEST_DISTRICTS.flatMap(({ signs }) => signs)) expect(gap(stander, sign), sign.id).toBeGreaterThan(2.4);
      for (const other of standers.slice(i + 1)) expect(gap(stander, other)).toBeGreaterThan(PERSONAL_SPACE);
    });
  });
});
