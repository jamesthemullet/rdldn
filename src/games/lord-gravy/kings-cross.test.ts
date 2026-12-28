import { describe, expect, it } from "vitest";
import { isResolutionSeason, sundayAfter } from "./calendar";
import { INTERACTABLES, type Point, SOLIDS } from "./camden";
import { createAcross, createCrowd, createStanders, PERSONAL_SPACE, stepAcross, stepCrowd } from "./crowd";
import { PUB_WORDS, roastOffer, SIGNS } from "./dialogue";
import { createJoggers, JOGGING_LINE, joggersOut, LINE_LENGTH, pointAlong, stepJoggers, TOO_CLOSE } from "./joggers";
import { EAST_BUS_STOPS, EAST_DISTRICTS, EAST_DOORS, EAST_INTERACTABLES, EAST_PEA_HOMES, EAST_SOLIDS, MICROPHONE } from "./kings-cross";
import { EAST_LOOKS, ESSEX_ROAD, EUSTON_ROAD, FIRST_JOGGER, ISLINGTON_STANDING, JOGGER_LOOKS, KINGS_CROSS_STANDING, UPPER_STREET, YORK_WAY } from "./kings-cross-people";
import { AREAS, CANAL_WATER, EAST_ROADS, isInside, OPEN_GROUND } from "./london";
import { OXFORD_STREET, PORTOBELLO, WEST_LOOKS } from "./notting-hill-people";
import { PUBS } from "./pubs";
import { createGame, MAX_ENERGY, PEA_SIGHT, PLAYER_SPEED, resolveCollisions, type World } from "./sim";
import { isStation } from "./trains";
import { YORKIE_HOMES, YORKIE_SIGHT } from "./yorkies";

const solids = [...SOLIDS, ...EAST_SOLIDS];
const gap = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
const START = { x: 22, z: 5 };
/** Everywhere he can get to on foot from the canal in Camden, a step at a time. */
const reachable = (() => {
  const key = ({ x, z }: Point) => `${x},${z}`;
  const seen = new Map([[key(START), START]]);
  const queue = [START];
  for (let at = queue.pop(); at; at = queue.pop()) {
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const next = { x: at.x + dx, z: at.z + dz };
      if (next.x < 10 || next.z > 140 || seen.has(key(next))) continue;
      const free = resolveCollisions(next, 0.5, solids);
      if (gap(free, next) > 0.01) continue;
      seen.set(key(next), next);
      queue.push(next);
    }
  }
  return [...seen.values()];
})();
const canReach = (at: Point) => reachable.some((spot) => gap(spot, at) < 1.6);
const seeded = (seed: number) => {
  let n = seed;
  return () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
};
const world: World = { start: { x: 0, z: 0 }, solids, peaHomes: [], puddleHomes: [], tins: [], busStops: EAST_BUS_STOPS, interactables: [] };

describe("the way to King's Cross", () => {
  it("can be walked from Camden, to everything there is", () => {
    expect([...EAST_INTERACTABLES, ...EAST_PEA_HOMES, ...EAST_BUS_STOPS, ...EAST_DOORS, ...YORKIE_HOMES.filter(({ z }) => z < 150)].filter((at) => !canReach(at))).toEqual([]);
  });

  it("has a door for every pub that is open, with nobody standing in it", () => {
    const pubs = AREAS.find(({ id }) => id === "kings-cross")?.pubs ?? {};
    expect(EAST_DOORS.map(({ id }) => id).sort()).toEqual(PUBS.filter(({ area }) => area === "kings-cross").map(({ id }) => id).sort());
    for (const door of EAST_DOORS) {
      expect(door).toMatchObject({ x: pubs[door.id].x, label: PUB_WORDS[door.id].name });
      for (const at of [...KINGS_CROSS_STANDING, ...ISLINGTON_STANDING, ...EAST_INTERACTABLES]) expect(gap(at, door), door.id).toBeGreaterThan(2.4);
    }
  });

  it("sends him to the station when he can't afford a roast, unless he's done his shift this week", () => {
    expect(roastOffer("rotunda", 20, 5, true, true).lines[1]).toContain("microphone");
    expect(roastOffer("rotunda", 20, 5, true).lines[1]).toContain("shout at tourists");
    expect(roastOffer("rotunda", 20, 5, false).lines[1]).toContain("The Enterprise");
    expect(roastOffer("rotunda", 20, 20, true).lines).toHaveLength(1);
  });

  it("never lets him walk on water", () => {
    for (const at of reachable) {
      const isWet = CANAL_WATER.some((water) => isInside(at, water));
      if (isWet) expect((at.x > 151 && at.x < 159) || (at.x > 169 && at.x < 178), JSON.stringify(at)).toBe(true);
    }
  });

  it("has something to say everywhere, with no peas or Yorkshire puddings near", () => {
    for (const { id } of EAST_INTERACTABLES) {
      expect(id in SIGNS || isStation(id) || id === MICROPHONE.id, id).toBe(true);
      expect(INTERACTABLES.some((thing) => thing.id === id), id).toBe(false);
    }
    for (const at of [...EAST_INTERACTABLES, ...EAST_DOORS, ...EAST_BUS_STOPS, ...INTERACTABLES]) {
      for (const home of EAST_PEA_HOMES) expect(gap(home, at), JSON.stringify([home, at])).toBeGreaterThan(PEA_SIGHT);
      for (const home of YORKIE_HOMES) expect(gap(home, at), JSON.stringify([home, at])).toBeGreaterThan(YORKIE_SIGHT);
    }
  });

  it("never leaves him in a road or a wall when he gets off the night bus", () => {
    for (const stop of EAST_BUS_STOPS) {
      expect(resolveCollisions(stop, 0.5, solids)).toMatchObject(stop);
      for (const { minZ, maxZ } of EAST_ROADS) expect(stop.z < minZ || stop.z > maxZ).toBe(true);
    }
  });

  it.each(EAST_DISTRICTS)("has no buildings in a road, in the canal or on top of each other in $id", ({ buildings, roads }) => {
    const hits = (a: Point & { w: number; d: number }, minX: number, maxX: number, minZ: number, maxZ: number) =>
      a.x + a.w / 2 > minX && a.x - a.w / 2 < maxX && a.z + a.d / 2 > minZ && a.z - a.d / 2 < maxZ;
    buildings.forEach((a, i) => {
      for (const { minX, maxX, minZ, maxZ } of [...roads.down, ...roads.across, ...CANAL_WATER]) expect(hits(a, minX, maxX, minZ, maxZ), `${a.x}, ${a.z}`).toBe(false);
      for (const { x, z, w, d } of buildings.slice(i + 1)) expect(hits(a, x - w / 2, x + w / 2, z - d / 2, z + d / 2), `${a.x}, ${a.z} and ${x}, ${z}`).toBe(false);
    });
  });
});

describe("the people of King's Cross", () => {
  it("come after everybody in Notting Hill in the list of looks", () => {
    expect(YORK_WAY.firstLook).toBe(PORTOBELLO.firstLook + WEST_LOOKS.length);
    expect(YORK_WAY.firstLook).toBe(OXFORD_STREET.firstLook + OXFORD_STREET.people.length);
    expect(FIRST_JOGGER + JOGGER_LOOKS.length).toBe(YORK_WAY.firstLook + EAST_LOOKS.length);
    expect(new Set(EAST_LOOKS.map((look) => JSON.stringify(look))).size).toBe(EAST_LOOKS.length);
  });

  it("are in the same order in every list, so that nobody looks like somebody else", () => {
    const lookOf = (index: number) => EAST_LOOKS[index - YORK_WAY.firstLook];
    for (const town of [YORK_WAY, EUSTON_ROAD, UPPER_STREET, ESSEX_ROAD]) {
      [...town.people, ...town.standing].forEach((person, i) => {
        const { x: _x, z: _z, ...look } = { x: 0, z: 0, ...person };
        expect(lookOf(town.firstLook + i)).toMatchObject(look);
      });
    }
  });

  it.each([
    ["King's Cross", YORK_WAY, EUSTON_ROAD],
    ["Islington", UPPER_STREET, ESSEX_ROAD],
  ])("have clear paths, and never get stuck in %s", (_, down, along) => {
    const random = seeded(3);
    const game = createGame({ ...world, solids: [] });
    const walkers = createCrowd(random, down);
    const commuters = createAcross(random, along);
    const seen = [...walkers, ...commuters].map(({ x, z }) => ({ minX: x, maxX: x, minZ: z, maxZ: z }));
    for (let i = 0; i < 120 * 60; i += 1) {
      stepCrowd(walkers, game, 1 / 60, random);
      stepAcross(commuters, game, 1 / 60, random);
      if (i % 20 > 0) continue;
      [...walkers, ...commuters].forEach(({ x, z }, who) => {
        expect(gap(resolveCollisions({ x, z }, 0.3, solids), { x, z }), `${x}, ${z}`).toBeLessThan(0.01);
        const { minX, maxX, minZ, maxZ } = seen[who];
        seen[who] = { minX: Math.min(minX, x), maxX: Math.max(maxX, x), minZ: Math.min(minZ, z), maxZ: Math.max(maxZ, z) };
      });
    }
    for (const { minX, maxX, minZ, maxZ } of seen) expect(Math.max(maxX - minX, maxZ - minZ)).toBeGreaterThan(20);
  });

  it("stand about in pairs, clear of walls, signs and each other", () => {
    const standers = [...createStanders(YORK_WAY), ...createStanders(UPPER_STREET)];
    expect(standers).toHaveLength(KINGS_CROSS_STANDING.length + ISLINGTON_STANDING.length);
    const walls = solids.filter(({ x, z }) => !standers.some((stander) => stander.x === x && stander.z === z));
    standers.forEach((stander, i) => {
      expect(resolveCollisions(stander, 0.4, walls)).toMatchObject({ x: stander.x, z: stander.z });
      expect(stander.friend?.kind).toBe(stander.kind);
      for (const sign of EAST_INTERACTABLES) expect(gap(stander, sign), sign.id).toBeGreaterThan(2.4);
      for (const other of standers.slice(i + 1)) expect(gap(stander, other)).toBeGreaterThan(PERSONAL_SPACE);
    });
  });
});

describe("the joggers", () => {
  it("are out in force in January, and there's a different one for each of them", () => {
    expect(isResolutionSeason(sundayAfter(0))).toBe(false);
    expect(isResolutionSeason(sundayAfter(3))).toBe(true);
    expect(isResolutionSeason(sundayAfter(8))).toBe(false);
    expect(joggersOut(true)).toBeGreaterThan(joggersOut(false) * 2);
    expect(joggersOut(true)).toBe(JOGGER_LOOKS.length);
  });

  it("are all faster than he is on foot", () => {
    for (const { speed } of createJoggers(JOGGER_LOOKS.length)) expect(speed).toBeGreaterThan(PLAYER_SPEED);
  });

  const run = (at: Point, seconds: number, swing = 0) => {
    const game = createGame(world);
    Object.assign(game.player, at, { swing, facing: -Math.PI / 2 });
    const joggers = createJoggers(1);
    Object.assign(joggers[0], { along: 20, direction: 1 });
    const seen: string[] = [];
    for (let t = 0; t < seconds; t += 1 / 60) seen.push(...stepJoggers(joggers, game, world, 1 / 60, () => 0.5).map(({ type }) => type));
    return { game, seen, jogger: joggers[0] };
  };

  it("keep to the towpath, all the way there and back", () => {
    for (let along = 0; along <= LINE_LENGTH; along += 1) {
      const at = pointAlong(along);
      expect(gap(resolveCollisions(at, 0.4, solids), at), JSON.stringify(at)).toBeLessThan(0.01);
      expect(OPEN_GROUND.some((patch) => isInside(at, patch))).toBe(true);
    }
    const joggers = createJoggers(JOGGER_LOOKS.length);
    const game = createGame(world);
    Object.assign(game.player, { x: 130, z: 41 });
    const seen = new Set<number>();
    for (let t = 0; t < 120; t += 1 / 60) {
      stepJoggers(joggers, game, world, 1 / 60, () => 0.5);
      seen.add(joggers[0].direction);
    }
    expect(seen.size).toBe(2);
  });

  it("shout, then knock him in the canal if he's beside it", () => {
    const { x } = JOGGING_LINE[0];
    const { game, seen } = run({ x: x + 32, z: 4.9 }, 4);
    expect(seen).toEqual(["behindYou", "splash", "hurt"]);
    expect(game.energy).toBe(MAX_ENERGY - 1);
  });

  it("only shove him if he's further from the edge, and leave him alone on the far side", () => {
    const { x } = JOGGING_LINE[0];
    const { game, seen } = run({ x: x + 32, z: 3 + TOO_CLOSE + 0.1 }, 4);
    expect(seen).toEqual(["behindYou", "shoved"]);
    expect(game.energy).toBe(MAX_ENERGY);
    expect(run({ x: x + 32, z: 7.6 }, 4).seen).toEqual([]);
  });

  it("stop to be furious if he waves a ladle at them", () => {
    const { seen, jogger, game } = run({ x: JOGGING_LINE[0].x + 21, z: 5.5 }, 1, 0.2);
    expect(seen).toContain("watchPaused");
    expect(jogger.pauseFor).toBeGreaterThan(0);
    expect(game.energy).toBe(MAX_ENERGY);
  });
});
