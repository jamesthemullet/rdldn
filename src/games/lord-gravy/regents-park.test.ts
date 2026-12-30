import { describe, expect, it } from "vitest";
import { type Point, SOLIDS } from "./camden";
import { createCrowd, stepCrowd } from "./crowd";
import { detectiveWords, SIGNS } from "./dialogue";
import { HAMPSTEAD_BEND } from "./hampstead-people";
import { AREAS } from "./london";
import { PARK_LOOKS, PARK_TOWN } from "./park-people";
import { PHONE_BOX_DOORS, PHONE_BOX_SOLIDS } from "./phone-boxes";
import { PARK_BUS_STOPS, PARK_DISTRICTS, PARK_INTERACTABLES, PARK_PEA_HOMES, PARK_SOLIDS } from "./regents-park";
import { createGame, PEA_SIGHT, PLAYER_SPEED, resolveCollisions } from "./sim";
import { SOHO_SOLIDS } from "./soho";
import { ANIMALS, createZoo, PENS, stepZoo } from "./zoo";

const solids = [...SOLIDS, ...SOHO_SOLIDS, ...PARK_SOLIDS, ...PHONE_BOX_SOLIDS];
const gap = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
const CAMDEN = { x: -58, z: 30 };
/** Everywhere he can get to on foot from Camden, a step at a time. */
const reachable = (() => {
  const key = ({ x, z }: Point) => `${x},${z}`;
  const seen = new Map([[key(CAMDEN), CAMDEN]]);
  const queue = [CAMDEN];
  for (let at = queue.pop(); at; at = queue.pop()) {
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const next = { x: at.x + dx, z: at.z + dz };
      if (next.z < CAMDEN.z || next.x > -36 || seen.has(key(next)) || gap(resolveCollisions(next, 0.5, solids), next) > 0.01) continue;
      seen.set(key(next), next);
      queue.push(next);
    }
  }
  return [...seen.values()];
})();
const empty = () => createGame({ start: { x: 0, z: 0 }, solids: [], peaHomes: [], puddleHomes: [], tins: [], busStops: [], interactables: [] });

describe("the way to Baker Street", () => {
  it("can be walked from Camden, to everything there is", () => {
    const boxes = PHONE_BOX_DOORS.filter(({ x, z }) => x < -38 && z > 36 && z < 160);
    expect(boxes).toHaveLength(2);
    const school = AREAS.find(({ id }) => id === "westminster")?.pubs["london-business-school"] ?? { x: 0, z: 0 };
    const door = { x: school.x, z: school.z + 5 };
    const missed = [...PARK_INTERACTABLES, ...PARK_BUS_STOPS, ...PARK_PEA_HOMES, ...boxes, door].filter((at) => !reachable.some((spot) => gap(spot, at) < 1.5));
    expect(missed).toEqual([]);
  });

  it("has something to say everywhere, and no peas near any of it", () => {
    for (const { id } of PARK_INTERACTABLES) expect(id === "detective" || id in SIGNS, id).toBe(true);
    for (const at of [...PARK_INTERACTABLES, ...PARK_BUS_STOPS]) {
      for (const home of PARK_PEA_HOMES) expect(gap(home, at), JSON.stringify([home, at])).toBeGreaterThan(PEA_SIGHT);
    }
    PARK_INTERACTABLES.forEach((thing, i) => {
      for (const other of PARK_INTERACTABLES.slice(i + 1)) expect(gap(thing, other), `${thing.id} and ${other.id}`).toBeGreaterThan(3);
    });
  });

  it.each(PARK_DISTRICTS)("has no buildings in a road or on top of each other", ({ buildings, roads, parks }) => {
    const hits = (a: Point & { w: number; d: number }, minX: number, maxX: number, minZ: number, maxZ: number) =>
      a.x + a.w / 2 > minX && a.x - a.w / 2 < maxX && a.z + a.d / 2 > minZ && a.z - a.d / 2 < maxZ;
    buildings.forEach((a, i) => {
      for (const { minX, maxX, minZ, maxZ } of [...roads.down, ...roads.across, ...parks]) expect(hits(a, minX, maxX, minZ, maxZ), `${a.x}, ${a.z}`).toBe(false);
      for (const { x, z, w, d } of buildings.slice(i + 1)) expect(hits(a, x - w / 2, x + w / 2, z - d / 2, z + d / 2), `${a.x}, ${a.z} and ${x}, ${z}`).toBe(false);
    });
  });

  it("has people who are all different, come last in the list of looks, and never get stuck", () => {
    expect(PARK_TOWN.firstLook).toBe(HAMPSTEAD_BEND.firstLook + HAMPSTEAD_BEND.people.length);
    expect(new Set(PARK_LOOKS.map((look) => JSON.stringify(look))).size).toBe(PARK_LOOKS.length);
    let n = 3;
    const random = () => {
      n = (n * 16807) % 2147483647;
      return n / 2147483647;
    };
    const walkers = createCrowd(random, PARK_TOWN);
    const seen = walkers.map(({ z }) => ({ min: z, max: z }));
    const game = empty();
    for (let i = 0; i < 120 * 60; i += 1) {
      stepCrowd(walkers, game, 1 / 60, random);
      if (i % 20 > 0) continue;
      walkers.forEach((walker, who) => {
        expect(gap(resolveCollisions(walker, 0.3, solids), walker), `${walker.x}, ${walker.z}`).toBeLessThan(0.01);
        seen[who] = { min: Math.min(seen[who].min, walker.z), max: Math.max(seen[who].max, walker.z) };
      });
    }
    for (const { min, max } of seen) expect(max - min).toBeGreaterThan(12);
  });

  it("has a detective who can tell where he's been", () => {
    expect(detectiveWords("The Lock Tavern").lines[0]).toContain("The Lock Tavern");
    expect(detectiveWords(null).lines[0]).toContain("haven’t had a roast");
  });
});

describe("the zoo", () => {
  const [giraffe, , , gorilla] = ANIMALS;
  const visit = (at: Point, seconds: number, swing = 0) => {
    const zoo = createZoo();
    const game = empty();
    Object.assign(game.player, at, { swing });
    const events = Array.from({ length: seconds * 60 }, () => stepZoo(zoo, game, 1 / 60)).flat();
    return { zoo, events };
  };

  it("has a giraffe that licks him once, and then has to get over it", () => {
    expect(visit(giraffe, 10).events).toEqual([{ type: "licked" }]);
    expect(visit({ x: -58, z: 50 }, 10).events).toEqual([]);
  });

  it("has a gorilla that copies the ladle, but only if it's near", () => {
    expect(visit(gorilla, 0.4, 0.3).events).toEqual([{ type: "copied" }]);
    expect(visit(gorilla, 1).events).toEqual([]);
    expect(visit({ x: -58, z: 80 }, 1, 0.3).events).toEqual([]);
  });

  it("has penguins who queue up beside him, in a line, and never get out", () => {
    const { x, z, w, d } = PENS.penguins;
    const player = { x: -53, z: 53 };
    const { zoo } = visit(player, 15);
    expect(gap(zoo.penguins[0], player)).toBeLessThan(2.2);
    zoo.penguins.slice(1).forEach((penguin, i) => {
      expect(gap(penguin, zoo.penguins[i])).toBeLessThan(1);
    });
    const alone = visit({ x: 0, z: 0 }, 60).zoo;
    for (const penguin of [...zoo.penguins, ...alone.penguins]) {
      expect(Math.abs(penguin.x - x)).toBeLessThan(w / 2 - 0.5);
      expect(Math.abs(penguin.z - z)).toBeLessThan(d / 2 - 0.5);
    }
  });

  it("isn't so far that he'd give up", () => {
    expect(120 / PLAYER_SPEED).toBeLessThan(30);
  });
});
