import { describe, expect, it } from "vitest";
import { INTERACTABLES, NIGHT_BUS_STOPS, type Point, SOLIDS, START } from "./camden";
import { PUB_WORDS, SIGNS } from "./dialogue";
import { AREAS, isInside, keepOnMap, OPEN_GROUND, SOHO_ROADS } from "./london";
import { PUBS } from "./pubs";
import { createGame, hurtPlayer, PEA_SIGHT, parseSave, resolveCollisions } from "./sim";
import { DISTRICTS, SOHO_BUS_STOPS, SOHO_CHARACTERS, SOHO_DOORS, SOHO_INTERACTABLES, SOHO_PEA_HOMES, SOHO_SOLIDS } from "./soho";
import { SOHO_TOWN } from "./soho-people";

const solids = [...SOLIDS, ...SOHO_SOLIDS];
/** Everywhere he can get to on foot from the start, a step at a time. */
const reachable = (() => {
  const key = ({ x, z }: Point) => `${x},${z}`;
  const seen = new Map([[key(START), START]]);
  const queue = [START];
  for (let at = queue.pop(); at; at = queue.pop()) {
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const next = { x: at.x + dx, z: at.z + dz };
      if (seen.has(key(next))) continue;
      const free = resolveCollisions(next, 0.5, solids);
      if (Math.hypot(free.x - next.x, free.z - next.z) > 0.01) continue;
      seen.set(key(next), next);
      queue.push(next);
    }
  }
  return [...seen.values()];
})();
const canReach = (at: Point) => reachable.some(({ x, z }) => Math.hypot(x - at.x, z - at.z) < 1.5);

describe("the way to Soho", () => {
  it("can be walked from the start, to every sign, pea and pub door", () => {
    const doors = Object.values(AREAS.find(({ id }) => id === "soho")?.pubs ?? {}).map(({ x, z }) => ({ x, z: z + 5 }));
    expect(doors).toHaveLength(8);
    expect([...SOHO_INTERACTABLES, ...SOHO_PEA_HOMES, ...doors].filter((at) => !canReach(at))).toEqual([]);
  });

  it("doesn't let him off the edge", () => {
    expect(keepOnMap({ x: 0, z: 100 })).toEqual({ x: 0, z: 100 });
    expect(keepOnMap({ x: 30, z: 100 }, 0.5)).toEqual({ x: 6.5, z: 100 });
    expect(keepOnMap({ x: 75, z: 209 }, 0.5)).toEqual({ x: 75, z: 209 });
    expect(keepOnMap({ x: 200, z: 400 }, 0.5)).toEqual({ x: 149.5, z: 313.5 });
  });

  it("remembers that he was in Soho", () => {
    const save = { x: 100, z: 275, energy: 3, money: 0, peasSquashed: 0 };
    expect(parseSave(JSON.stringify(save))).toMatchObject({ x: 100, z: 275 });
  });

  it("has something to say on every sign, with no pea watching him read it", () => {
    for (const { id, x, z } of SOHO_INTERACTABLES) {
      expect(id in SIGNS, id).toBe(true);
      expect(INTERACTABLES.some((thing) => thing.id === id), id).toBe(false);
      for (const home of SOHO_PEA_HOMES) expect(Math.hypot(home.x - x, home.z - z)).toBeGreaterThan(PEA_SIGHT);
    }
  });
});

describe("the corner of Oxford Street", () => {
  it("is open pavement right up to the shops, with no roadworks round it", () => {
    const [hampsteadRoad, soho] = DISTRICTS;
    for (let x = 46; x < 149; x += 1) {
      const at = { x, z: 206 };
      expect(resolveCollisions(at, 0.5, SOHO_SOLIDS), String(x)).toMatchObject(at);
      // The front of a shop, or the way up to Warren Street.
      const isHidden = [...soho.buildings, ...hampsteadRoad.buildings].some((shop) => Math.abs(x - shop.x) <= shop.w / 2 + 1.3 && Math.abs(shop.z + shop.d / 2 - 204) < 0.1);
      expect(isHidden || (x > 68 && x < 82), String(x)).toBe(true);
      if (x > 57 && x < 94) expect([...OPEN_GROUND, ...soho.gaps].some((patch) => isInside({ x, z: 205 }, patch)), String(x)).toBe(true);
    }
  });
});

describe("Soho's night bus stops", () => {
  it("can be walked away from, with no pea waiting", () => {
    for (const stop of SOHO_BUS_STOPS) {
      const free = resolveCollisions(stop, 0.5, solids);
      expect(free, `${stop.x}, ${stop.z}`).toMatchObject(stop);
      expect(canReach(stop), `${stop.x}, ${stop.z}`).toBe(true);
      for (const { minZ, maxZ } of SOHO_ROADS) expect(stop.z < minZ || stop.z > maxZ).toBe(true);
      for (const home of SOHO_PEA_HOMES) expect(Math.hypot(home.x - stop.x, home.z - stop.z)).toBeGreaterThan(PEA_SIGHT);
    }
  });

  it("could be where he ends up from anywhere, but never anywhere handy", () => {
    const busStops = [...NIGHT_BUS_STOPS, ...SOHO_BUS_STOPS];
    const world = { start: START, solids: [], interactables: [], peaHomes: [], puddleHomes: [], tins: [], busStops };
    for (const from of [{ x: 100, z: 275 }, { x: -40, z: -10 }]) {
      const dumpedAt = Array.from({ length: 60 }, (_, i) => {
        const game = createGame(world);
        Object.assign(game.player, from);
        game.energy = 1;
        hurtPlayer(game, from, "peas", world, () => i / 60);
        return { x: game.player.x, z: game.player.z };
      });
      expect(dumpedAt.some(({ z }) => z < 100)).toBe(true);
      expect(dumpedAt.some(({ z }) => z > 200)).toBe(true);
      for (const { x, z } of dumpedAt) expect(Math.hypot(x - from.x, z - from.z)).toBeGreaterThan(50);
    }
  });
});

describe("the way into the pubs", () => {
  it("has a door for each one that is open, at its own address", () => {
    expect(SOHO_DOORS.map(({ id }) => id)).toEqual(PUBS.filter(({ area }) => area === "soho").map(({ id }) => id));
    expect(SOHO_DOORS.map(({ id, label }) => [id, label])).toEqual(SOHO_DOORS.map(({ id }) => [id, PUB_WORDS[id].name]));
  });

  it("has nobody standing in it, and no pea near it", () => {
    for (const { id, x, z } of SOHO_DOORS) {
      const gap = (at: Point) => Math.hypot(at.x - x, at.z - z);
      for (const at of [...SOHO_TOWN.standing, ...SOHO_CHARACTERS]) expect(gap(at), id).toBeGreaterThan(2.4);
      for (const home of SOHO_PEA_HOMES) expect(gap(home), id).toBeGreaterThan(PEA_SIGHT);
    }
  });
});

describe("the buildings", () => {
  it.each(DISTRICTS)("aren't in a road or on top of each other in $id", ({ buildings, roads, parks }) => {
    const overlaps = (a: (typeof buildings)[number], minX: number, maxX: number, minZ: number, maxZ: number) =>
      a.x + a.w / 2 > minX && a.x - a.w / 2 < maxX && a.z + a.d / 2 > minZ && a.z - a.d / 2 < maxZ;
    buildings.forEach((a, i) => {
      for (const { minX, maxX, minZ, maxZ } of [...roads.down, ...roads.across, ...parks]) {
        expect(overlaps(a, minX, maxX, minZ, maxZ), `${a.x}, ${a.z}`).toBe(false);
      }
      for (const { x, z, w, d } of buildings.slice(i + 1)) {
        expect(overlaps(a, x - w / 2, x + w / 2, z - d / 2, z + d / 2), `${a.x}, ${a.z} and ${x}, ${z}`).toBe(false);
      }
    });
  });

  it("don't block Hampstead Road", () => {
    const [road] = DISTRICTS;
    for (const { x, z, w, d } of road.buildings) {
      const isInTheWay = OPEN_GROUND.some((patch) => x + w / 2 > patch.minX && x - w / 2 < patch.maxX && z + d / 2 > patch.minZ && z - d / 2 < patch.maxZ);
      expect(isInTheWay, `${x}, ${z}`).toBe(false);
    }
  });
});
