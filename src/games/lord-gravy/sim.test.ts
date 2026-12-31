import { describe, expect, it } from "vitest";
import {
  BIKE_PLACES,
  BOUNDS,
  BRIDGES,
  CLOSURE_PLACES,
  GRANULE_TINS,
  HILLS,
  heightAt,
  INTERACTABLES,
  NIGHT_BUS_STOPS,
  PEA_HOMES,
  PICNICS,
  type Point,
  PUDDLE_HOMES,
  SOLIDS,
  START,
} from "./camden";
import { PUB_WORDS, SIGNS, SNACK_WORDS } from "./dialogue";
import { PUBS } from "./pubs";
import {
  createGame,
  HELPINGS_PER_TIN,
  type Input,
  MAX_ENERGY, 
  NIGHT_BUS_FARE,
  PEA_SIGHT,PEAS_PER_ENERGY, 
  PUDDLE_SIGHT,
  parseSave,
  pay,
  resolveCollisions,
  STARTING_MONEY,squashPea,
  step,
  toSave,
  type World,
} from "./sim";
import { SNACKS } from "./snacks";

const still: Input = { x: 0, z: 0, use: false, ladle: false };
const emptyWorld: World = {
  start: { x: 0, z: 0 },
  solids: [],
  peaHomes: [],
  puddleHomes: [],
  tins: [],
  busStops: [{ x: 20, z: 20 }],
  interactables: [],
};
const camden: World = {
  start: START,
  solids: SOLIDS,
  peaHomes: PEA_HOMES,
  puddleHomes: PUDDLE_HOMES,
  tins: GRANULE_TINS,
  busStops: NIGHT_BUS_STOPS,
  interactables: INTERACTABLES,
};
const frame = 1 / 60;
const half = () => 0.5;

describe("walking", () => {
  it("is no faster diagonally", () => {
    const straight = createGame(emptyWorld);
    const diagonal = createGame(emptyWorld);
    step(straight, { ...still, x: 1 }, frame, emptyWorld);
    step(diagonal, { ...still, x: 1, z: 1 }, frame, emptyWorld);
    expect(Math.hypot(diagonal.player.x, diagonal.player.z)).toBeCloseTo(straight.player.x);
  });

  it("stops at walls", () => {
    const world = { ...emptyWorld, solids: [{ x: 5, z: 0, w: 2, d: 10 }] };
    const game = createGame(world);
    for (let i = 0; i < 300; i++) step(game, { ...still, x: 1 }, frame, world);
    expect(game.player.x).toBeCloseTo(3.5);
  });

  it("pushes anything stuck inside a block out by the nearest side", () => {
    expect(resolveCollisions({ x: 0.9, z: 0 }, 0.5, [{ x: 0, z: 0, w: 2, d: 10 }]).x).toBeCloseTo(1.5);
  });

  it("stays on the map", () => {
    expect(resolveCollisions({ x: BOUNDS.minX - 20, z: BOUNDS.minZ - 20 }, 0.5, [])).toEqual({
      x: BOUNDS.minX + 0.5,
      z: BOUNDS.minZ + 0.5,
    });
  });
});

describe("peas", () => {
  const world = { ...emptyWorld, peaHomes: [{ x: 0, z: 1.8 }] };

  it("get squashed when the ladle hits them", () => {
    const game = createGame(world);
    game.player.facing = 0;
    const events = step(game, { ...still, ladle: true }, frame, world, half);
    expect(events.map((event) => event.type)).toEqual(["swing", "peaSquashed"]);
    expect(game.peasSquashed).toBe(1);
  });

  it("survive when Lord Gravy swings the other way", () => {
    const game = createGame(world);
    game.player.facing = Math.PI;
    step(game, { ...still, ladle: true }, frame, world, half);
    expect(game.peasSquashed).toBe(0);
  });

  it("drain energy once, then leave him a moment to recover", () => {
    const close = { ...emptyWorld, peaHomes: [{ x: 0, z: 0.5 }] };
    const game = createGame(close);
    expect(step(game, still, frame, close, half)).toEqual([{ type: "hurt" }]);
    step(game, still, frame, close, half);
    expect(game.energy).toBe(MAX_ENERGY - 1);
  });

  it("come back only when he is far away", () => {
    const game = createGame(world);
    game.peas[0].squashedFor = frame / 2;
    step(game, still, frame, world, half);
    expect(game.peas[0].squashedFor).toBeGreaterThan(0);
    game.player.x = 25;
    game.peas[0].squashedFor = frame / 2;
    step(game, still, frame, world, half);
    expect(game.peas[0].squashedFor).toBe(0);
  });
});

describe("watery gravy", () => {
  const world = { ...emptyWorld, puddleHomes: [{ x: 0, z: 1.8 }] };
  const swingTwice = (granules: number) => {
    const game = createGame(world);
    Object.assign(game, { granules });
    game.player.facing = 0;
    const seen: string[] = [];
    for (let i = 0; i < 40; i++) {
      const ladle = i === 0 || i === 25;
      seen.push(...step(game, { ...still, ladle }, frame, world, half).map(({ type }) => type));
    }
    return { game, seen: seen.filter((type) => type !== "swing" && type !== "hurt") };
  };

  it("can't be beaten without granules", () => {
    expect(swingTwice(0).seen).toEqual(["tooWatery", "tooWatery"]);
  });

  it("takes one swing to thicken and another to finish, using one helping", () => {
    const { game, seen } = swingTwice(2);
    expect(seen).toEqual(["thickened", "gravyBeaten"]);
    expect(game.granules).toBe(1);
  });

  it("hurts him when it is watery, but not when it is thick", () => {
    const close = { ...emptyWorld, puddleHomes: [{ x: 0, z: 0.8 }] };
    const game = createGame(close);
    game.puddles[0].thickFor = 1;
    expect(step(game, still, frame, close, half)).toEqual([]);
    game.puddles[0].thickFor = 0;
    expect(step(game, still, frame, close, half)).toEqual([{ type: "hurt" }]);
  });

  it("goes home when he gets away", () => {
    const game = createGame(world);
    Object.assign(game.puddles[0], { x: 0, z: 9 });
    game.player.x = 25;
    for (let i = 0; i < 600; i++) step(game, still, frame, world, half);
    expect(game.puddles[0].z).toBeCloseTo(1.8, 0);
  });
});

describe("granules", () => {
  it("come in tins, which vanish once picked up", () => {
    const world = { ...emptyWorld, tins: [{ x: 0, z: 0.5 }] };
    const game = createGame(world);
    expect(step(game, still, frame, world)).toEqual([{ type: "tin" }]);
    expect(step(game, still, frame, world)).toEqual([]);
    expect(game.granules).toBe(HELPINGS_PER_TIN);
  });
});

describe("paying", () => {
  it("takes the money", () => {
    const game = createGame(emptyWorld);
    game.money = 20;
    expect(pay(game, 16)).toBe(true);
    expect(game.money).toBe(4);
  });

  it("does nothing if he can't afford it", () => {
    const game = createGame(emptyWorld);
    game.money = 15;
    expect(pay(game, 16)).toBe(false);
    expect(game.money).toBe(15);
  });
});

describe("the night bus", () => {
  const world = { ...emptyWorld, peaHomes: [{ x: 0, z: 0.5 }] };

  it("drops him elsewhere with full energy and less money, keeping his score", () => {
    const game = createGame(world);
    Object.assign(game, { energy: 1, peasSquashed: 7 });
    expect(step(game, still, frame, world, half)).toEqual([
      { type: "nightBus", fare: NIGHT_BUS_FARE, by: "peas" },
    ]);
    expect(game).toMatchObject({
      energy: MAX_ENERGY,
      money: STARTING_MONEY - NIGHT_BUS_FARE,
      peasSquashed: 7,
      player: { x: 20, z: 20 },
    });
  });

  it("never takes more than he has", () => {
    const game = createGame(world);
    Object.assign(game, { energy: 1, money: 1 });
    step(game, still, frame, world, half);
    expect(game.money).toBe(0);
  });
});

describe("saving", () => {
  it("survives a round trip", () => {
    const game = createGame(emptyWorld);
    Object.assign(game, { energy: 3, money: 4, peasSquashed: 5, granules: 2, eatenAt: ["lock-tavern"], shiftsWorked: 3, sundays: 4 });
    game.player.x = 12;
    const restored = createGame(emptyWorld, parseSave(JSON.stringify(toSave(game))));
    expect(toSave(restored)).toEqual(toSave(game));
  });

  it("still opens saves from before granules and roasts", () => {
    expect(parseSave('{"x":1,"z":2,"energy":3,"money":4,"peasSquashed":5}')).toMatchObject({
      money: 4,
      granules: 0,
      shiftsWorked: 0,
      sundays: 0,
      eatenAt: [],
    });
  });

  it.each([null, "", "null", "peas", "{}", '{"x":1,"z":"2","energy":1,"money":1,"peasSquashed":0}'])(
    "ignores a damaged save: %s",
    (raw) => {
      expect(parseSave(raw)).toBeUndefined();
    }
  );
});

describe("squashing peas", () => {
  const pea = { x: 0, z: 0 };
  const squash = (game: ReturnType<typeof createGame>, count: number) => Array.from({ length: count }, () => squashPea(game, pea));

  it("gives him a little energy for every few", () => {
    const game = createGame(emptyWorld);
    game.energy = 2;
    expect(squash(game, PEAS_PER_ENERGY - 1).some((event) => "fed" in event && event.fed)).toBe(false);
    expect(game.energy).toBe(2);
    expect(squash(game, 1)).toEqual([{ type: "peaSquashed", at: pea, fed: true }]);
    expect(game.energy).toBe(3);
  });

  it("never fills him past full", () => {
    const game = createGame(emptyWorld);
    expect(squash(game, PEAS_PER_ENERGY).at(-1)).toMatchObject({ fed: false });
    expect(game).toMatchObject({ energy: MAX_ENERGY, peasSquashed: PEAS_PER_ENERGY });
  });
});

describe("Camden", () => {
  // Flood-fills the map in half-metre steps from the start.
  const reachable = (() => {
    const key = ({ x, z }: Point) => `${x},${z}`;
    const seen = new Set([key(START)]);
    const queue: Point[] = [START];
    for (let at = queue.pop(); at; at = queue.pop()) {
      for (const [dx, dz] of [[0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]]) {
        const next = { x: at.x + dx, z: at.z + dz };
        const free = resolveCollisions(next, 0.5, [...SOLIDS, ...BIKE_PLACES.solids, ...CLOSURE_PLACES.solids]);
        if (seen.has(key(next)) || Math.hypot(free.x - next.x, free.z - next.z) > 0.01) continue;
        seen.add(key(next));
        queue.push(next);
      }
    }
    return [...seen].map((entry) => entry.split(",").map(Number));
  })();
  const canReach = (point: Point, within: number) =>
    reachable.some(([x, z]) => Math.hypot(x - point.x, z - point.z) <= within);

  it.each([...INTERACTABLES, ...BIKE_PLACES.interactables, ...CLOSURE_PLACES.interactables])("lets him walk up to $label", (thing) => {
    expect(canReach(thing, 1)).toBe(true);
  });

  it.each(INTERACTABLES)("has something to say at $label", ({ id }) => {
    const isPub = PUBS.some((pub) => pub.id === id);
    const isSnack = SNACKS.some((snack) => snack.id === id);
    // What these say depends on what he has already bought, so they aren't in a list.
    if (!["camden-town", "punks", "tattoo", "bench", "gravy-cook", ...PICNICS.map((picnic) => picnic.id)].includes(id)) expect(id in (isPub ? PUB_WORDS : { ...SIGNS, ...SNACK_WORDS })).toBe(true);
    expect(isSnack).toBe(id in SNACK_WORDS);
  });

  it.each([...NIGHT_BUS_STOPS, ...PEA_HOMES, ...PUDDLE_HOMES, ...GRANULE_TINS])("has nothing stuck at $x, $z", (point) => {
    expect(canReach(point, 0.75)).toBe(true);
  });

  it.each(INTERACTABLES)("has no puddle lying in wait at $label", (thing) => {
    for (const home of PUDDLE_HOMES) {
      expect(Math.hypot(home.x - thing.x, home.z - thing.z)).toBeGreaterThan(PUDDLE_SIGHT);
    }
  });

  it.each(INTERACTABLES.filter(({ id }) => id in SNACK_WORDS || id === "tattoo"))("has no pea watching him shop at $label", (thing) => {
    for (const home of PEA_HOMES) {
      expect(Math.hypot(home.x - thing.x, home.z - thing.z)).toBeGreaterThan(PEA_SIGHT);
    }
  });

  it("only lets him cross the canal by a bridge, and lets him use all of them", () => {
    const crossings = reachable.filter(([, z]) => z === 0).map(([x]) => x);
    const isOn = ({ minX, maxX }: (typeof BRIDGES)[number]) => (x: number) => x >= minX && x <= maxX;
    for (const bridge of BRIDGES) expect(crossings.some(isOn(bridge))).toBe(true);
    for (const x of crossings) expect(BRIDGES.some((bridge) => isOn(bridge)(x))).toBe(true);
  });

  it("only has one hill, with a flat bottom", () => {
    expect(heightAt(START)).toBe(0);
    for (const hill of HILLS) {
      expect(heightAt(hill)).toBe(hill.h);
      expect(heightAt({ x: hill.x + hill.r, z: hill.z })).toBe(0);
    }
  });

  it("lets him into a pub by walking into its door", () => {
    const pub = INTERACTABLES[0];
    const game = createGame({ ...camden, start: pub, peaHomes: [] });
    const events = Array.from({ length: 30 }, () => step(game, { ...still, z: -1 }, frame, camden)).flat();
    expect(events).toContainEqual({ type: "talk", id: pub.id });
  });

  it("opens a conversation when he presses use beside a pub", () => {
    const pub = INTERACTABLES[0];
    const game = createGame({ ...camden, start: pub, peaHomes: [] });
    expect(step(game, { ...still, use: true }, frame, camden)).toContainEqual({ type: "talk", id: pub.id });
  });
});
