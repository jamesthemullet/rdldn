import { describe, expect, it } from "vitest";
import {
  BOUNDS,
  BRIDGE,
  INTERACTABLES,
  NIGHT_BUS_STOPS,
  PEA_HOMES,
  type Point,
  SOLIDS,
  START,
} from "./camden";
import { CONVERSATIONS } from "./dialogue";
import {
  createGame,
  type Input,
  MAX_ENERGY,
  NIGHT_BUS_FARE,
  parseSave,
  resolveCollisions,
  STARTING_MONEY,
  step,
  toSave,
  type World,
} from "./sim";

const still: Input = { x: 0, z: 0, use: false, ladle: false };
const emptyWorld: World = {
  start: { x: 0, z: 0 },
  solids: [],
  peaHomes: [],
  busStops: [{ x: 20, z: 20 }],
  interactables: [],
};
const camden: World = {
  start: START,
  solids: SOLIDS,
  peaHomes: PEA_HOMES,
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
    expect(resolveCollisions({ x: 999, z: -999 }, 0.5, [])).toEqual({
      x: BOUNDS.maxX - 0.5,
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

describe("the night bus", () => {
  const world = { ...emptyWorld, peaHomes: [{ x: 0, z: 0.5 }] };

  it("drops him elsewhere with full energy and less money, keeping his score", () => {
    const game = createGame(world);
    Object.assign(game, { energy: 1, peasSquashed: 7 });
    expect(step(game, still, frame, world, half)).toEqual([{ type: "nightBus", fare: NIGHT_BUS_FARE }]);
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
    Object.assign(game, { energy: 3, money: 4, peasSquashed: 5 });
    game.player.x = 12;
    const restored = createGame(emptyWorld, parseSave(JSON.stringify(toSave(game))));
    expect(toSave(restored)).toEqual(toSave(game));
  });

  it.each([null, "", "null", "peas", "{}", '{"x":1,"z":"2","energy":1,"money":1,"peasSquashed":0}'])(
    "ignores a damaged save: %s",
    (raw) => {
      expect(parseSave(raw)).toBeUndefined();
    }
  );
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
        const free = resolveCollisions(next, 0.5, SOLIDS);
        if (seen.has(key(next)) || Math.hypot(free.x - next.x, free.z - next.z) > 0.01) continue;
        seen.add(key(next));
        queue.push(next);
      }
    }
    return [...seen].map((entry) => entry.split(",").map(Number));
  })();
  const canReach = (point: Point, within: number) =>
    reachable.some(([x, z]) => Math.hypot(x - point.x, z - point.z) <= within);

  it.each(INTERACTABLES)("lets him walk up to $label", (thing) => {
    expect(canReach(thing, 1)).toBe(true);
  });

  it.each(INTERACTABLES)("has something to say at $label", ({ id }) => {
    expect(CONVERSATIONS[id].lines.length).toBeGreaterThan(0);
  });

  it.each([...NIGHT_BUS_STOPS, ...PEA_HOMES])("has nothing stuck at $x, $z", (point) => {
    expect(canReach(point, 0.75)).toBe(true);
  });

  it("only lets him cross the canal by the bridge", () => {
    const crossings = reachable.filter(([, z]) => z === 0).map(([x]) => x);
    expect(crossings.length).toBeGreaterThan(0);
    expect(Math.min(...crossings)).toBeGreaterThanOrEqual(BRIDGE.minX);
    expect(Math.max(...crossings)).toBeLessThanOrEqual(BRIDGE.maxX);
  });

  it("opens a conversation when he presses use beside a pub", () => {
    const pub = INTERACTABLES[0];
    const game = createGame({ ...camden, start: pub, peaHomes: [] });
    expect(step(game, { ...still, use: true }, frame, camden)).toContainEqual({ type: "talk", id: pub.id });
  });
});
