import { describe, expect, it } from "vitest";
import { SOLIDS } from "./camden";
import { QUIPS } from "./dialogue";
import { createWalk, stepWalk } from "./hampstead";
import { EAST_SOLIDS } from "./kings-cross";
import { WEST_SOLIDS } from "./notting-hill";
import { PHONE_BOX_SOLIDS } from "./phone-boxes";
import { PARK_SOLIDS } from "./regents-park";
import { createGame, resolveCollisions, type World } from "./sim";
import { SOHO_SOLIDS } from "./soho";
import { AHEAD, BORED_SECONDS, createWalkThings, HOPS, hasHisCrown, KINDS, type Kind, pickKind, pigeonPlace, RUNNERS, runnersOf, STRETCHES, stepWalkThings, type WalkThings } from "./walk-things";

const solids = [...SOLIDS, ...SOHO_SOLIDS, ...WEST_SOLIDS, ...EAST_SOLIDS, ...PARK_SOLIDS, ...PHONE_BOX_SOLIDS];
const world: World = { start: { x: -58, z: 60 }, solids, peaHomes: [], puddleHomes: [], tins: [], busStops: [], interactables: [] };
const STEP = 1 / 60;
const inThePark = () => {
  const game = createGame(world);
  Object.assign(game.player, { x: -58, z: 60, facing: 0, moving: true });
  return game;
};
const due = (last: Kind | null = null): WalkThings => ({ now: null, last, waitFor: 0 });
const start = (kind: Kind) => {
  const game = inThePark();
  const things = due(KINDS.find((other) => other !== kind) ?? null);
  const events = stepWalkThings(things, game, STEP, false, () => 0);
  return { game, things, events };
};
const run = (things: WalkThings, game: ReturnType<typeof inThePark>, seconds: number) =>
  Array.from({ length: Math.ceil(seconds / STEP) }, () => stepWalkThings(things, game, STEP, false)).flat().map(({ type }) => type);

describe("the things that happen on the walks", () => {
  it("are never the same one twice running", () => {
    for (const last of KINDS) for (const roll of [0, 0.5, 0.99]) expect(pickKind(last, () => roll)).not.toBe(last);
  });

  it("have clear road all the way along, including a step to each side", () => {
    for (const { name, line } of STRETCHES) {
      for (let along = 0; along <= line.length; along += 0.5) {
        const { x, z, heading } = line.at(along);
        for (const aside of [-0.9, 0, 0.9]) {
          const at = { x: x + Math.cos(heading) * aside, z: z - Math.sin(heading) * aside };
          const moved = resolveCollisions(at, 0.3, solids);
          expect(Math.hypot(moved.x - at.x, moved.z - at.z), `${name} ${at.x}, ${at.z}`).toBeLessThan(0.01);
        }
      }
    }
  });

  it("have something to say for every one", () => {
    for (const key of ["crownPinched", "crownHopped", "crownBack", "crownDropped", "marathon", "marathonJostle", "marathonPotato"] as const) expect(QUIPS[key].length).toBeGreaterThan(0);
  });

  it("don't start the moment he does", () => {
    expect(stepWalkThings(createWalkThings(() => 0), inThePark(), STEP, false)).toEqual([]);
  });

  it("don't start while he's busy, standing still or off the walks", () => {
    const game = inThePark();
    expect(stepWalkThings(due(), game, STEP, true)).toEqual([]);
    game.player.moving = false;
    expect(stepWalkThings(due(), game, STEP, false)).toEqual([]);
    Object.assign(game.player, { x: 0, z: 0, moving: true });
    expect(stepWalkThings(due(), game, STEP, false)).toEqual([]);
  });

  it("keep the potato in while one is on", () => {
    const game = inThePark();
    Object.assign(game.player, { x: 3.8, z: 80 });
    const walk = createWalk(() => 0);
    for (let i = 0; i < 1200; i += 1) stepWalk(walk, game, STEP, () => 0, true);
    expect(walk.potato).toBeNull();
  });
});

describe("the pigeon with his crown", () => {
  it("takes it, hops off a couple of times, then gives it up", () => {
    const { game, things, events } = start("pigeon");
    expect(events).toEqual([{ type: "crownPinched" }]);
    expect(hasHisCrown(things)).toBe(false);
    const got: string[] = [];
    for (let i = 0; i <= HOPS; i += 1) {
      run(things, game, 1);
      if (things.now?.kind !== "pigeon") break;
      const { x, z } = pigeonPlace(things.now);
      Object.assign(game.player, { x, z: z - 1 });
      got.push(...run(things, game, STEP));
    }
    expect(got).toEqual(["crownHopped", "crownHopped", "crownBack"]);
    expect(hasHisCrown(things)).toBe(true);
  });

  it("gives it up at once to the ladle", () => {
    const { game, things } = start("pigeon");
    run(things, game, 1);
    Object.assign(game.player, { z: 62.5, swing: 0.2 });
    expect(run(things, game, STEP)).toEqual(["crownBack"]);
  });

  it("gets bored and drops it, so he never loses it", () => {
    const { game, things } = start("pigeon");
    expect(run(things, game, BORED_SECONDS + 1)).toEqual(["crownDropped"]);
    expect(things.now).toBeNull();
  });

  it("is forgotten if he leaves on a train", () => {
    const { game, things } = start("pigeon");
    Object.assign(game.player, { x: 120, z: 240 });
    expect(run(things, game, STEP)).toEqual([]);
    expect(hasHisCrown(things)).toBe(true);
  });
});

describe("the marathon", () => {
  it("comes the other way, goes past him and is gone", () => {
    const { game, things, events } = start("marathon");
    expect(events).toEqual([{ type: "marathon" }]);
    if (things.now?.kind !== "marathon") throw new Error("No marathon");
    const [front] = runnersOf(things.now);
    expect(front.z - game.player.z).toBeCloseTo(AHEAD);
    expect(Math.cos(front.facing)).toBeCloseTo(-1);
    const got = run(things, game, 15);
    expect(got.filter((type) => type === "marathonJostle")).toHaveLength(1);
    expect(got.filter((type) => type === "marathonPotato").length).toBeLessThanOrEqual(1);
    expect(things.now).toBeNull();
    expect({ x: game.player.x, z: game.player.z }).toEqual({ x: -58, z: 60 });
  });

  it("has a potato at the back", () => {
    const { game, things } = start("marathon");
    // In the potato's lane.
    game.player.x += (((RUNNERS - 1) % 3) - 1) * 0.9;
    expect(run(things, game, 15)).toContain("marathonPotato");
  });
});
