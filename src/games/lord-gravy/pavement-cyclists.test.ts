import { describe, expect, it } from "vitest";
import { ROADS, START } from "./camden";
import { createCrowd, PATHS, stepCrowd } from "./crowd";
import { type CyclistEvent, createPavementCyclists, stepPavementCyclists } from "./pavement-cyclists";
import { createGame, MAX_ENERGY, type World } from "./sim";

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

  it("keep to the pavement, get through the crowd and never ride through a red light", () => {
    const random = seeded(3);
    const game = createGame({ ...world, start: { x: 0, z: 1000 } });
    const crowd = createCrowd(random);
    const cyclists = createPavementCyclists();
    const seen = cyclists.map(({ z }) => ({ min: z, max: z }));
    let ranRed = 0;
    for (let i = 0; i < 180 * 60; i += 1) {
      const isGreen = i % 1800 < 600;
      const greens = ROADS.map(() => isGreen);
      const before = cyclists.map(({ z }) => z);
      stepCrowd(crowd, game, frame, random, greens);
      stepPavementCyclists(cyclists, game, crowd, world, frame, greens, random);
      cyclists.forEach(({ x, z, path }, c) => {
        const { side, nearest, furthest } = PATHS[path];
        expect(x * side).toBeGreaterThanOrEqual(nearest - 0.001);
        expect(x * side).toBeLessThanOrEqual(furthest + 0.001);
        seen[c] = { min: Math.min(seen[c].min, z), max: Math.max(seen[c].max, z) };
        const isIn = (at: number) => ROADS.some(({ minZ, maxZ }) => at > minZ && at < maxZ);
        if (!isGreen && isIn(z) && !isIn(before[c])) ranRed += 1;
      });
    }
    expect(ranRed).toBe(0);
    for (const { min, max } of seen) expect(max - min).toBeGreaterThan(90);
  });
});
