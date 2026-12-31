import { describe, expect, it } from "vitest";
import { BIKE_PLACES, PUNKS, ROADS, SOLIDS, STANDERS, START } from "./camden";
import {
  type Crowd,
  createCrowd,
  PATHS,
  PERSONAL_SPACE,
  stepCrowd,
  thinOut,
} from "./crowd";
import { PASSERS_BY } from "./people";
import { createGame, type Game, type Input, resolveCollisions, step, type World } from "./sim";

const frame = 1 / 60;
const world: World = {
  start: START,
  solids: [],
  peaHomes: [],
  puddleHomes: [],
  tins: [],
  busStops: [],
  interactables: [],
};
const still: Input = { x: 0, z: 0, use: false, ladle: false };

/** The same "random" numbers every time, so a failure can be repeated. */
const seeded = (seed: number) => {
  let n = seed;
  return () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
};
const run = (crowd: Crowd, game: Game, input: Input, seconds: number, random: () => number, check?: () => void) => {
  for (let i = 0; i < seconds * 60; i += 1) {
    step(game, input, frame, world, random);
    stepCrowd(crowd, game, frame, random);
    check?.();
  }
};
const gap = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - b.x, a.z - b.z);

describe("the High Street crowd", () => {
  it("has somebody for everyone described", () => {
    expect(createCrowd()).toHaveLength(PASSERS_BY.length);
  });

  it("keeps to the pavement and the street for five minutes", () => {
    const random = seeded(7);
    const crowd = createCrowd(random);
    const seen = { tooNear: 0, tooFar: 0, past: 0 };
    run(crowd, createGame(world), still, 300, random, () => {
      for (const { x, z, path } of crowd) {
        const out = (x - path.middle) * path.side;
        seen.tooNear = Math.max(seen.tooNear, path.nearest - out);
        seen.tooFar = Math.max(seen.tooFar, out - path.furthest);
        seen.past = Math.max(seen.past, z - path.maxZ, path.minZ - z);
      }
    });
    expect(seen.tooNear).toBeLessThan(0.001);
    expect(seen.tooFar).toBeLessThan(0.001);
    expect(seen.past).toBeLessThan(1);
  });

  it("stands still at the kerb when the lights are against them, out of the road", () => {
    const random = seeded(7);
    const crowd = createCrowd(random);
    const game = createGame(world);
    const reds = ROADS.map(() => false);
    for (let i = 0; i < 60 * 60; i += 1) stepCrowd(crowd, game, frame, random, reds);
    const waiting = crowd.filter(({ isWaiting }) => isWaiting);
    expect(waiting.length).toBeGreaterThan(5);
    for (const { x, z } of waiting) expect(ROADS.some(({ minZ, maxZ }) => z > minZ && z < maxZ), `${x}, ${z}`).toBe(false);
    for (let i = 0; i < 60; i += 1) stepCrowd(crowd, game, frame, random, ROADS.map(() => true));
    expect(crowd.filter(({ isWaiting }) => isWaiting)).toHaveLength(0);
  });

  it("keeps every path clear of walls and water", () => {
    const people = STANDERS.map(({ x, z }) => `${x},${z}`);
    const solids = [...SOLIDS, ...BIKE_PLACES.solids].filter(({ x, z }) => !people.includes(`${x},${z}`));
    for (const { middle, side, nearest, furthest, minZ, maxZ } of PATHS) {
      for (const out of [nearest, furthest]) {
        for (let z = minZ; z <= maxZ; z += 0.5) {
          const at = { x: middle + side * out, z };
          expect(resolveCollisions(at, 0.2, solids)).toEqual(at);
        }
      }
    }
  });

  it("puts somebody on every path", () => {
    expect(new Set(createCrowd().map(({ path }) => path))).toEqual(new Set(PATHS));
  });

  it("walks, turns round, stops and chats without anyone getting stuck", () => {
    const random = seeded(11);
    const crowd = createCrowd(random);
    const furthest = crowd.map(({ z }) => ({ min: z, max: z }));
    let hasStopped = false;
    let hasChatted = false;
    run(crowd, createGame(world), still, 180, random, () => {
      crowd.forEach(({ z, pauseFor, chatIn }, i) => {
        furthest[i] = { min: Math.min(furthest[i].min, z), max: Math.max(furthest[i].max, z) };
        if (pauseFor > 0) hasStopped = true;
        if (pauseFor > 0 && chatIn > 8) hasChatted = true;
      });
    });
    expect(hasStopped).toBe(true);
    expect(hasChatted).toBe(true);
    for (const { min, max } of furthest) expect(max - min).toBeGreaterThan(30);
  });

  it("goes round people instead of through them", () => {
    const random = seeded(3);
    const crowd = createCrowd(random);
    let closest = Number.POSITIVE_INFINITY;
    run(crowd, createGame(world), still, 120, random, () => {
      crowd.forEach((a, i) => {
        for (const b of crowd.slice(i + 1)) closest = Math.min(closest, gap(a, b));
      });
    });
    expect(closest).toBeGreaterThan(PERSONAL_SPACE * 0.6);
  });

  it("walks round the punks on the bridge", () => {
    const random = seeded(13);
    const crowd = createCrowd(random);
    let closest = Number.POSITIVE_INFINITY;
    run(crowd, createGame(world), still, 120, random, () => {
      for (const punk of PUNKS) for (const walker of crowd) closest = Math.min(closest, gap(punk, walker));
    });
    expect(closest).toBeGreaterThan(PERSONAL_SPACE * 0.6);
  });

  it.each([4.2, 4.3, 4.32, 4.4])("gets past the punks from x = %d", (x) => {
    for (const direction of [1, -1] as const) {
      const random = seeded(2);
      const [walker] = createCrowd(random);
      Object.assign(walker, { x, z: -5 * direction, path: PATHS[0], direction, lane: 4.4, nextStop: 60 });
      run([walker], createGame({ ...world, start: { x: 0, z: 20 } }), still, 12, random);
      expect(walker.z * direction).toBeGreaterThan(3);
    }
  });

  it("never moves him while he is standing still", () => {
    const random = seeded(5);
    const game = createGame({ ...world, start: { x: 2.5, z: 0 } });
    run(createCrowd(random), game, still, 120, random);
    expect(game.player).toMatchObject({ x: 2.5, z: 0 });
  });

  it.each([-4, -2, 0, 2, 4])("gets in his way but lets him walk the whole street at x = %i", (x) => {
    for (let seed = 1; seed <= 10; seed += 1) {
      const random = seeded(seed);
      const game = createGame({ ...world, start: { x, z: 33 } });
      // Walking straight there takes about ten seconds.
      run(createCrowd(random), game, { ...still, z: -1 }, 16, random);
      expect(game.player.z).toBeLessThan(-30);
    }
  });

  it("only sends people home while they are out of sight", () => {
    const crowd = createCrowd(seeded(1));
    const nearby = crowd.filter((walker) => gap(walker, START) <= 45);
    thinOut(crowd, 6, START);
    expect(crowd.length).toBeLessThan(PASSERS_BY.length);
    expect(crowd).toEqual(expect.arrayContaining(nearby));
    thinOut(crowd, 6, { x: 0, z: 200 });
    expect(crowd).toHaveLength(6);
  });

  it("slows him down when somebody is in front of him", () => {
    const [walker] = createCrowd(seeded(1));
    const blocked = createGame({ ...world, start: { x: 3, z: 2 } });
    const clear = createGame({ ...world, start: { x: 3, z: 2 } });
    const blocker = { ...walker, x: 3, z: 0.8, pauseFor: 60 };
    run([blocker], blocked, { ...still, z: -1 }, 0.3, seeded(1));
    run([], clear, { ...still, z: -1 }, 0.3, seeded(1));
    expect(blocked.player.z).toBeGreaterThan(clear.player.z + 0.3);
  });
});
