import { describe, expect, it } from "vitest";
import { ROADS, START } from "./camden";
import { createCrowd, PATHS, stepCrowd } from "./crowd";
import { type CyclistEvent, createPavementCyclists, stepPavementCyclists } from "./pavement-cyclists";
import { createGame, MAX_ENERGY, type World } from "./sim";
import { blockOf, canWalk, createAllTraffic, isClearAt, stepTraffic } from "./traffic";

const frame = 1 / 60;
const world: World = { start: START, solids: [], peaHomes: [], puddleHomes: [], tins: [], busStops: [START], interactables: [] };
const seeded = (seed: number) => {
  let n = seed;
  return () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
};
const meet = (x: number) => {
  const game = createGame({ ...world, start: { x, z: 0 } });
  const [cyclist] = createPavementCyclists();
  const events: { type: CyclistEvent["type"]; at: number }[] = [];
  for (let i = 0; i < 8 * 60; i += 1) {
    for (const event of stepPavementCyclists([cyclist], game, [], world, frame)) events.push({ type: event.type, at: i / 60 });
  }
  return { game, events };
};

describe("cyclists on the pavement", () => {
  it("ring at him, give him a second to move, and then ride into him", () => {
    const { game, events } = meet(3.4);
    expect(events.map(({ type }) => type)).toEqual(["bell", "hurt"]);
    expect(events[1].at - events[0].at).toBeGreaterThan(1);
    expect(game.energy).toBe(MAX_ENERGY - 1);
  });

  it("miss him if he gets out of the way", () => {
    expect(meet(5).events.filter(({ type }) => type === "hurt")).toEqual([]);
    expect(meet(1.8).events.filter(({ type }) => type === "hurt")).toEqual([]);
  });

  it("leave him alone where he starts, until he has had time to look round", () => {
    const game = createGame(world);
    const cyclists = createPavementCyclists();
    const events = Array.from({ length: 5 * 60 }, () => stepPavementCyclists(cyclists, game, [], world, frame)).flat();
    expect(events).toEqual([]);
  });

  it("ride through red lights, but not into the traffic", () => {
    const random = seeded(3);
    const game = createGame({ ...world, start: { x: 0, z: 1000 } });
    const crowd = createCrowd(random);
    const cyclists = createPavementCyclists();
    const traffic = createAllTraffic(world, random);
    const seen = cyclists.map(({ z }) => ({ min: z, max: z }));
    let ranRed = 0;
    let crashes = 0;
    let strayed = 0;
    for (let i = 0; i < 120 * 60; i += 1) {
      const greens = traffic.map(canWalk);
      const before = cyclists.map(({ z }) => z);
      stepCrowd(crowd, game, frame, random, greens);
      stepPavementCyclists(cyclists, game, crowd, world, frame, (road, x) => isClearAt(traffic[road], x), random);
      for (const road of traffic) stepTraffic(road, game, [...crowd, ...cyclists], world, frame, random, traffic);
      cyclists.forEach(({ x, z, path }, c) => {
        const { side, nearest, furthest } = PATHS[path];
        if (x * side < nearest - 0.001 || x * side > furthest + 0.001) strayed += 1;
        seen[c] = { min: Math.min(seen[c].min, z), max: Math.max(seen[c].max, z) };
        ROADS.forEach(({ minZ, maxZ }, road) => {
          const isIn = (at: number) => at > minZ && at < maxZ;
          if (!greens[road] && isIn(z) && !isIn(before[c])) ranRed += 1;
        });
        for (const road of traffic) {
          for (const vehicle of road.vehicles) {
            const block = blockOf(road, vehicle);
            const isTouching = Math.abs(block.x - x) < block.w / 2 + 0.2 && Math.abs(block.z - z) < block.d / 2 + 0.2;
            if (isTouching && vehicle.speed > 1) crashes += 1;
          }
        }
      });
    }
    expect(strayed).toBe(0);
    expect(crashes).toBe(0);
    expect(ranRed).toBeGreaterThan(0);
    for (const { min, max } of seen) expect(max - min).toBeGreaterThan(90);
  }, 20_000);

  it("wait for a bus, and go behind it", () => {
    const [road] = createAllTraffic(world, seeded(1));
    const clockAtRed = Array.from({ length: 60 }, (_, clock) => clock).find((clock) => !canWalk({ ...road, clock })) ?? 0;
    const bus = (x: number) => ({ id: 1, kind: "bus" as const, lane: 0 as const, direction: 1 as const, x, z: 18, speed: 5, hasBeeped: false });
    const isClear = (x: number) => isClearAt({ ...road, clock: clockAtRed, vehicles: [bus(x)] }, 3.4);
    expect(isClear(-6)).toBe(false);
    expect(isClear(3.4)).toBe(false);
    expect(isClear(20)).toBe(true);
    expect(isClear(-60)).toBe(true);
  });
});
