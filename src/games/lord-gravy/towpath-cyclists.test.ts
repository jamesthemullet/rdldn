import { describe, expect, it } from "vitest";
import { type Point, SOLIDS } from "./camden";
import { JOGGING_LINE } from "./joggers";
import { EAST_SOLIDS } from "./kings-cross";
import { CANAL_WATER, isInside, OPEN_GROUND } from "./london";
import { createGame, MAX_ENERGY, resolveCollisions, type World } from "./sim";
import { CYCLING_LENGTH, createTowpathCyclists, cyclingAlong, cyclistsOut, SUNK_SECONDS, stepTowpathCyclists } from "./towpath-cyclists";

const solids = [...SOLIDS, ...EAST_SOLIDS];
const world: World = { start: { x: 0, z: 0 }, solids, peaHomes: [], puddleHomes: [], tins: [], busStops: [], interactables: [] };
const dt = 1 / 60;
const LANE = cyclingAlong(0).z;

/** One of them, coming along behind him. */
const run = (at: Point, seconds: number, swing = 0) => {
  const game = createGame(world);
  Object.assign(game.player, at, { swing, facing: -Math.PI / 2 });
  const [cyclist] = createTowpathCyclists(cyclistsOut(false));
  Object.assign(cyclist, { along: 20, direction: 1 });
  const seen = [];
  for (let t = 0; t < seconds; t += dt) seen.push(...stepTowpathCyclists([cyclist], game, world, dt, () => 0.5));
  return { game, cyclist, seen, types: seen.map(({ type }) => type) };
};
const inFront = cyclingAlong(40).x;

describe("the towpath cyclists", () => {
  it("have the towpath to themselves, apart from the joggers' lane", () => {
    for (let along = 0; along <= CYCLING_LENGTH; along += 1) {
      const at = cyclingAlong(along);
      expect(Math.hypot(resolveCollisions(at, 0.4, solids).x - at.x, resolveCollisions(at, 0.4, solids).z - at.z), JSON.stringify(at)).toBeLessThan(0.01);
      expect(OPEN_GROUND.some((patch) => isInside(at, patch))).toBe(true);
    }
    expect(LANE - JOGGING_LINE[0].z).toBeGreaterThan(1.5);
  });

  it("ring, then hit him and stop to say whose fault it was", () => {
    const { game, types, cyclist } = run({ x: inFront, z: LANE }, 2.6);
    expect(types).toEqual(["bell", "hurt"]);
    expect(game.energy).toBe(MAX_ENERGY - 1);
    expect(cyclist.stoppedFor).toBeGreaterThan(0);
  });

  it("leave him alone beside the wall", () => {
    expect(run({ x: inFront, z: 7.9 }, 4).types).not.toContain("hurt");
  });

  it("go in the canal if he gets the ladle in first, and come back a long way off", () => {
    const { game, seen, types, cyclist } = run({ x: cyclingAlong(21).x, z: LANE + 0.5 }, SUNK_SECONDS - 1, 0.2);
    expect(types).toEqual(["bell", "sunk"]);
    for (const event of seen) if (event.type === "sunk") expect(CANAL_WATER.some((water) => isInside(event.at, water))).toBe(true);
    expect(game.energy).toBe(MAX_ENERGY);
    expect(cyclist.sunkFor).toBeGreaterThan(0);
    game.player.swing = 0;
    for (let t = 0; t < 1.5; t += dt) stepTowpathCyclists([cyclist], game, world, dt);
    expect(cyclist.sunkFor).toBe(0);
    expect(Math.hypot(cyclist.x - game.player.x, cyclist.z - game.player.z)).toBeGreaterThan(60);
  });
});
