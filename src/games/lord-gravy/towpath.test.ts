import { describe, expect, it } from "vitest";
import { type Point, SOLIDS } from "./camden";
import { createJoggers, stepJoggers } from "./joggers";
import { EAST_SOLIDS } from "./kings-cross";
import { CANAL_BRIDGES, CANAL_WATER, isInside, OPEN_GROUND } from "./london";
import { createGame, resolveCollisions, step, type World } from "./sim";
import { bounce, createWeaver, EDGE, GLARE_SECONDS, knockIn, nearestWater, SWIM_SECONDS, TOWPATH_LENGTH, towpathAt, weave } from "./towpath";
import { createTowpathCyclists, stepTowpathCyclists } from "./towpath-cyclists";

const solids = [...SOLIDS, ...EAST_SOLIDS];
const world: World = { start: { x: 0, z: 0 }, solids, peaHomes: [], puddleHomes: [], tins: [], busStops: [{ x: 0, z: 0 }], interactables: [] };
const dt = 1 / 60;
const gap = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
const seeded = (seed: number) => {
  let n = seed;
  return () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
};

describe("the towpath", () => {
  it("is clear from one side to the other, all the way along", () => {
    for (let along = 0; along <= TOWPATH_LENGTH; along += 0.5) {
      for (const aside of [-EDGE, -1, 0, 1, EDGE]) {
        const at = towpathAt(along, aside);
        expect(gap(resolveCollisions(at, 0.4, solids), at), JSON.stringify(at)).toBeLessThan(0.01);
        expect(OPEN_GROUND.some((patch) => isInside(at, patch))).toBe(true);
      }
    }
  });

  it("has everybody swerving over the whole of it, without jumping about, and going both ways", () => {
    const random = seeded(7);
    const game = createGame(world);
    const joggers = createJoggers(3);
    const cyclists = createTowpathCyclists(3);
    const everyone = [...joggers, ...cyclists];
    const seen = everyone.map(() => ({ least: 0, most: 0, directions: new Set<number>() }));
    for (let t = 0; t < 90; t += dt) {
      const before = everyone.map(({ x, z }) => ({ x, z }));
      stepJoggers(joggers, game, world, dt, random);
      stepTowpathCyclists(cyclists, game, world, dt, random);
      everyone.forEach((who, i) => {
        expect(gap(who, before[i])).toBeLessThan(0.35);
        seen[i].least = Math.min(seen[i].least, who.aside);
        seen[i].most = Math.max(seen[i].most, who.aside);
        seen[i].directions.add(who.direction);
      });
    }
    for (const { least, most, directions } of seen) {
      expect(least).toBeLessThan(-EDGE * 0.7);
      expect(most).toBeGreaterThan(EDGE * 0.7);
      expect(directions.size).toBe(2);
    }
  });
});

describe("bumping into each other on the towpath", () => {
  it.each([
    ["head on", 26, -1, 8],
    ["from behind", 22, 1, 5],
  ] as const)("bounces them apart, and then they get past, %s", (_, along, direction, speed) => {
    const one = createWeaver(20, 1, 0);
    const other = createWeaver(along, direction, 0);
    for (const who of [one, other]) Object.assign(who, { ...towpathAt(who.along, 0), aside: 0, aim: 0, swerveIn: 9 });
    const closest = { gap: 9 };
    let wasKnockedBack = false;
    for (let t = 0; t < 3; t += dt) {
      const before = one.along;
      weave(one, 9.5, 3.2, { x: 0, z: 0 }, dt, () => 0.5);
      weave(other, speed, 2.2, { x: 0, z: 0 }, dt, () => 0.5);
      bounce([one, other], dt, () => 1);
      closest.gap = Math.min(closest.gap, gap(one, other));
      wasKnockedBack ||= one.along < before;
    }
    expect(closest.gap).toBeGreaterThan(0.6);
    expect(wasKnockedBack).toBe(true);
    expect(one.along).toBeGreaterThan(other.along);
  });

  it("sometimes makes them stop and stare at each other", () => {
    const game = createGame(world);
    const [one, other] = createJoggers(2);
    Object.assign(one, { ...towpathAt(20, 0), along: 20, aside: 0, aim: 0, direction: 1 });
    Object.assign(other, { ...towpathAt(20.9, 0), along: 20.9, aside: 0, aim: 0, direction: -1 });
    expect(bounce([one, other], dt, () => 0)).toHaveLength(1);
    const go = (seconds: number) => {
      for (let t = 0; t < seconds; t += dt) {
        stepJoggers([one, other], game, world, dt, () => 0.5);
        expect(bounce([one, other], dt, () => 0)).toEqual([]);
      }
    };
    go(GLARE_SECONDS / 2);
    for (const [who, at] of [[one, other], [other, one]]) {
      expect(who.glare).not.toBeNull();
      expect(Math.sin(who.facing)).toBeCloseTo((at.x - who.x) / gap(who, at));
      expect(Math.cos(who.facing)).toBeCloseTo((at.z - who.z) / gap(who, at));
    }
    go(GLARE_SECONDS / 2 + 0.1);
    expect(one.glare).toBeNull();
    expect(other.glare).toBeNull();
    go(1);
    expect(one.along).toBeGreaterThan(other.along);
  });

  it("never jams the path up, or knocks anybody off it, even in January", () => {
    const random = seeded(11);
    const game = createGame(world);
    const joggers = createJoggers(12);
    const cyclists = createTowpathCyclists(7);
    const everyone = [...joggers, ...cyclists];
    const seen = everyone.map(() => new Set<number>());
    let overlapping = 0;
    let steps = 0;
    for (let t = 0; t < 90; t += dt) {
      stepJoggers(joggers, game, world, dt, random);
      stepTowpathCyclists(cyclists, game, world, dt, random);
      bounce(everyone, dt, random);
      steps += 1;
      everyone.forEach((who, i) => {
        seen[i].add(Math.floor(who.along / 20));
        expect(Math.abs(who.aside)).toBeLessThanOrEqual(EDGE);
        if (everyone.slice(i + 1).some((other) => gap(who, other) < 0.5)) overlapping += 1;
      });
    }
    // All of them get from one end to the other.
    for (const places of seen) expect(places.size).toBeGreaterThan(9);
    expect(overlapping / steps).toBeLessThan(0.02);
  });
});

describe("falling in the canal", () => {
  it("puts him in the water, and never under a bridge", () => {
    for (let along = 0; along <= TOWPATH_LENGTH; along += 0.5) {
      const at = nearestWater(towpathAt(along, -EDGE));
      expect(CANAL_WATER.some((water) => isInside(at, water)), JSON.stringify(at)).toBe(true);
      expect(CANAL_BRIDGES.some((bridge) => isInside(at, bridge)), JSON.stringify(at)).toBe(false);
    }
  });

  it("keeps him there for a couple of seconds, then lets him out where he went in", () => {
    const game = createGame(world);
    Object.assign(game.player, { x: 80, z: 4 });
    knockIn(game, { x: 79, z: 4 }, "canal", world, () => 0);
    const go = (seconds: number) => {
      const events = [];
      for (let t = 0; t < seconds; t += dt) events.push(...step(game, { x: 1, z: 0, use: true, ladle: true }, dt, world));
      return events;
    };
    expect(go(SWIM_SECONDS - 0.1)).toEqual([]);
    expect(game.swim).not.toBeNull();
    expect(game.player).toMatchObject({ x: 80, z: 4 });
    go(0.3);
    expect(game.swim).toBeNull();
    expect(game.player.safe).toBeGreaterThan(0);
    expect(game.player.x).toBeGreaterThan(80);
  });

  it("doesn't leave him in there if he's on the night bus", () => {
    const game = createGame(world);
    game.energy = 1;
    Object.assign(game.player, { x: 80, z: 4 });
    expect(knockIn(game, { x: 79, z: 4 }, "canal", world, () => 0).map(({ type }) => type)).toEqual(["splash", "nightBus"]);
    expect(game.swim).toBeNull();
  });
});
