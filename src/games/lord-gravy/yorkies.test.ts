import { describe, expect, it } from "vitest";
import { ALL_ROADS, INTERACTABLES, type Point, SOLIDS } from "./camden";
import { rooferTalk } from "./dialogue";
import { EAST_DOORS, EAST_INTERACTABLES, EAST_SOLIDS } from "./kings-cross";
import { EAST_ROADS, SOHO_ROADS, WEST_ROADS } from "./london";
import { WEST_DOORS, WEST_INTERACTABLES, WEST_SOLIDS } from "./notting-hill";
import { type Crumb, createPigeons, dropCrumbs, FLOCKS, heightOf, NERVOUS, stepPigeons } from "./pigeons";
import { createGame, MAX_ENERGY, PLAYER_SPEED, parseSave, resolveCollisions, step, toSave, type World } from "./sim";
import { SOHO_BUS_STOPS, SOHO_CHARACTERS, SOHO_DOORS, SOHO_INTERACTABLES, SOHO_SOLIDS } from "./soho";
import { SOHO_TOWN } from "./soho-people";
import { createYorkies, ROOFER, SPILL_RADIUS, SPILLS, sellTiles, stepYorkies, TILES_NEEDED, YORKIE_HOMES, YORKIE_SIGHT } from "./yorkies";

const frame = 1 / 60;
const half = () => 0.5;
const solids = [...SOLIDS, ...SOHO_SOLIDS, ...WEST_SOLIDS, ...EAST_SOLIDS];
const world: World = { start: { x: 0, z: 0 }, solids, peaHomes: [], puddleHomes: [], tins: [], busStops: [{ x: 91, z: 216 }], interactables: [] };
const gap = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
const isClear = (at: Point, radius: number) => gap(resolveCollisions(at, radius, solids), at) < 0.001;

const meet = (at: Point) => {
  const game = createGame(world);
  Object.assign(game.player, at);
  const yorkies = createYorkies([YORKIE_HOMES[0]]);
  const crumbs: Crumb[] = [];
  const run = (seconds: number, move = { x: 0, z: 0 }) => {
    const seen: string[] = [];
    for (let t = 0; t < seconds; t += frame) {
      step(game, { ...move, use: false, ladle: false }, frame, world, half);
      seen.push(...stepYorkies(yorkies, game, crumbs, world, frame, half).map(({ type }) => type));
    }
    return seen;
  };
  const swing = () => {
    Object.assign(game.player, { swing: 0.3, swingCount: game.player.swingCount + 1, x: yorkies[0].x, z: yorkies[0].z });
    return stepYorkies(yorkies, game, crumbs, world, frame, half).map(({ type }) => type);
  };
  return { game, yorkie: yorkies[0], crumbs, run, swing };
};

describe("where the burnt Yorkshire puddings live", () => {
  it("is clear of walls, with gravy close by, and nowhere he has to stop", () => {
    const stops = [...SOHO_DOORS, ...SOHO_INTERACTABLES, ...SOHO_CHARACTERS, ...SOHO_BUS_STOPS, ...SOHO_TOWN.standing, ...EAST_INTERACTABLES, ...EAST_DOORS];
    for (const home of YORKIE_HOMES) {
      expect(isClear(home, 0.8)).toBe(true);
      expect(SPILLS.filter((spill) => gap(spill, home) < YORKIE_SIGHT)).toHaveLength(2);
      for (const stop of stops) expect(gap(stop, home), `${stop.x}, ${stop.z}`).toBeGreaterThan(YORKIE_SIGHT);
    }
    for (const spill of SPILLS) expect(isClear(spill, SPILL_RADIUS), `${spill.x}, ${spill.z}`).toBe(true);
  });
});

describe("a burnt Yorkshire pudding", () => {
  it("takes no notice of him from a distance", () => {
    expect(meet({ x: 60 + YORKIE_SIGHT + 1, z: 310.5 }).run(3)).toEqual([]);
  });

  it("knocks him flying if he stands there, and leaves crumbs", () => {
    const { game, run, crumbs } = meet({ x: 60, z: 306.5 });
    expect(run(1.6)).toEqual(["yorkieCharge", "hurt"]);
    expect(game.energy).toBe(MAX_ENERGY - 1);
    expect(crumbs.length).toBeGreaterThan(0);
  });

  it("can't turn, so it misses him if he steps aside, but not if he runs straight away from it", () => {
    const dodger = meet({ x: 56, z: 307 });
    dodger.run(0.95);
    expect(dodger.run(0.8, { x: 1, z: 0 })).not.toContain("hurt");
    const runner = meet({ x: 60, z: 308 });
    Object.assign(runner.game.player, { x: 62.4, z: 310.5 });
    runner.run(0.95);
    expect(runner.run(1.5, { x: 1, z: 0 })).toContain("hurt");
    expect(PLAYER_SPEED).toBeLessThan(9);
  });

  it("is too hard for the ladle until it has been through some gravy", () => {
    // Standing behind the spill, so that it has to go through it.
    const { game, yorkie, crumbs, run, swing } = meet({ x: 67.2, z: 307.6 });
    expect(swing()).toEqual(["yorkieClonk"]);
    Object.assign(game.player, { x: 67.2, z: 307.6, swing: 0 });
    expect(run(2)).toEqual(["yorkieCharge", "yorkieSoggy"]);
    expect(game.energy).toBe(MAX_ENERGY);
    expect(swing()).toEqual(["yorkieFlattened"]);
    expect(game.yorkies).toBe(1);
    expect(yorkie.goneFor).toBeGreaterThan(0);
    expect(crumbs.length).toBeGreaterThanOrEqual(9);
  });

  it("only comes back once he has gone", () => {
    const { game, yorkie, run } = meet({ x: 60, z: 306.5 });
    yorkie.goneFor = 0.5;
    run(2);
    expect(yorkie.goneFor).toBeGreaterThan(0);
    Object.assign(game.player, { x: 90, z: 310 });
    run(1.5);
    expect(yorkie.goneFor).toBe(0);
  });
});

describe("the man with the leaky roof", () => {
  it("buys as many as he needs, and no more, and it's remembered", () => {
    const game = createGame(world);
    game.money = 0;
    game.yorkies = TILES_NEEDED - 1;
    expect(sellTiles(game)).toBe((TILES_NEEDED - 1) * 2);
    game.yorkies = 5;
    expect(sellTiles(game)).toBe(2);
    expect(sellTiles(game)).toBe(0);
    expect(game).toMatchObject({ yorkies: 4, tilesSold: TILES_NEEDED, money: TILES_NEEDED * 2 });
    expect(parseSave(JSON.stringify(toSave(game)))).toMatchObject({ yorkies: 4, tilesSold: TILES_NEEDED });
    const { yorkies, tilesSold, ...old } = toSave(game);
    expect(parseSave(JSON.stringify(old))).toMatchObject({ yorkies: 0, tilesSold: 0 });
  });

  it("has something to say whatever he turns up with", () => {
    const said = [[0, 0], [3, 0], [0, 5], [2, TILES_NEEDED]].map(([yorkies, tilesSold]) => rooferTalk({ yorkies, tilesSold }).lines[0]);
    expect(new Set(said).size).toBe(4);
    expect(SOHO_CHARACTERS).toContain(ROOFER);
  });
});

describe("pigeons", () => {
  const far = { x: 6, z: 0, swing: 0 };
  const flock = [{ x: 0, z: 0, birds: 5 }];

  it("live on clear ground, out of the traffic and away from doors", () => {
    const roads = [...ALL_ROADS, ...SOHO_ROADS, ...WEST_ROADS, ...EAST_ROADS];
    const doors = [...INTERACTABLES, ...SOHO_DOORS, ...WEST_DOORS, ...WEST_INTERACTABLES, ...EAST_DOORS].filter(({ verb }) => verb === "Go in");
    for (const { x, z } of FLOCKS) {
      expect(isClear({ x, z }, 0.6), `${x}, ${z}`).toBe(true);
      for (const { minZ, maxZ } of roads.filter((road) => "minZ" in road && !("minX" in road))) if (z > 150) expect(z < minZ || z > maxZ, `${x}, ${z}`).toBe(true);
      for (const door of doors) expect(gap(door, { x, z }), `${x}, ${z}`).toBeGreaterThan(2.4);
    }
  });

  it("fly off when he gets close, further off with a ladle, and come down again near home", () => {
    const birds = createPigeons(flock, half);
    expect(stepPigeons(birds, [], { ...far, x: NERVOUS + 0.5 }, frame, [], half)).toBe(0);
    expect(stepPigeons(birds, [], { ...far, x: NERVOUS + 0.5, swing: 0.2 }, frame, [], half)).toBe(5);
    stepPigeons(birds, [], far, 0.3, [], half);
    expect(heightOf(birds[0])).toBeGreaterThan(0.3);
    for (let t = 0; t < 60; t += frame) stepPigeons(birds, [], { ...far, x: 20 }, frame, []);
    for (const bird of birds) expect(gap(bird, bird.home)).toBeLessThan(5);
  });

  it("eat every crumb, wherever it was dropped", () => {
    const birds = createPigeons(flock, half);
    const crumbs: Crumb[] = [];
    dropCrumbs(crumbs, { x: -9, z: 2 }, 9, Math.random);
    for (let t = 0; t < 20; t += frame) stepPigeons(birds, crumbs, { ...far, x: 15 }, frame, []);
    expect(crumbs).toEqual([]);
  });

  it("never leave more crumbs about than can be drawn", () => {
    const crumbs: Crumb[] = [];
    for (let i = 0; i < 20; i += 1) dropCrumbs(crumbs, { x: 0, z: 0 }, 9, half);
    expect(crumbs).toHaveLength(40);
  });
});
