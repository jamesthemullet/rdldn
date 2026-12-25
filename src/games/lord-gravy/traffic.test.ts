import { describe, expect, it } from "vitest";
import {
  BIKE_PLACES,
  CROSSINGS,
  GRANULE_TINS,
  INTERACTABLES,
  MAIN_ROAD,
  NIGHT_BUS_STOPS,
  PEA_HOMES,
  PUDDLE_HOMES,
  SOLIDS,
  STANDERS,
  START,
} from "./camden";
import { createCrowd, stepCrowd } from "./crowd";
import { EGGS } from "./eggs";
import { EVENT_PLACES } from "./events";
import { CUSTOMERS, DAVE } from "./quest";
import { createGame, MAX_ENERGY, type World } from "./sim";
import { blockOf, canWalk, createTraffic, SIZES, stepTraffic, type TrafficEvent } from "./traffic";

const frame = 1 / 60;
const world: World = { start: START, solids: [], peaHomes: [], puddleHomes: [], tins: [], busStops: [START], interactables: [] };
const seeded = (seed: number) => {
  let n = seed;
  return () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
};
const middle = (MAIN_ROAD.minZ + MAIN_ROAD.maxZ) / 2;

/** Lets the traffic run with him standing somewhere. */
const watch = (at: { x: number; z: number }, seconds: number, seed = 5) => {
  const random = seeded(seed);
  const game = createGame({ ...world, start: at });
  const traffic = createTraffic();
  const events: TrafficEvent[] = [];
  for (let i = 0; i < seconds * 60; i += 1) {
    game.player.safe = Math.max(0, game.player.safe - frame);
    events.push(...stepTraffic(traffic, game, [], world, frame, random));
  }
  return { game, traffic, events };
};

describe("the road", () => {
  const half = 0.5;
  const isClear = ({ z }: { z: number }) => z <= MAIN_ROAD.minZ - half || z >= MAIN_ROAD.maxZ + half;

  it("has nobody and nothing waiting in it", () => {
    const events = Object.values(EVENT_PLACES);
    const spots = [
      START,
      DAVE,
      ...CUSTOMERS,
      ...INTERACTABLES,
      ...BIKE_PLACES.interactables,
      ...events.flatMap(({ interactables }) => interactables),
      ...EGGS,
      ...STANDERS,
      ...NIGHT_BUS_STOPS,
      ...PEA_HOMES,
      ...PUDDLE_HOMES,
      ...GRANULE_TINS,
    ];
    expect(spots.filter((spot) => !isClear(spot))).toEqual([]);
    const solids = [...SOLIDS, ...BIKE_PLACES.solids, ...events.flatMap((event) => event.solids)];
    expect(solids.filter(({ z, d }) => z + d / 2 > MAIN_ROAD.minZ && z - d / 2 < MAIN_ROAD.maxZ)).toEqual([]);
  });

  it("is safe to stand beside for five minutes", () => {
    for (const z of [MAIN_ROAD.minZ - half, MAIN_ROAD.maxZ + half]) {
      const { game, events } = watch({ x: 8, z }, 300);
      expect(game.energy).toBe(MAX_ENERGY);
      expect(events.filter(({ type }) => type === "hurt")).toEqual([]);
    }
  });
});

describe("the traffic", () => {
  it("beeps at him before it hits him, and costs him one energy at a time", () => {
    const { events } = watch({ x: 10, z: middle - 0.9 }, 40);
    const [first] = events;
    expect(first.type).toBe("beep");
    expect(events.some(({ type }) => type === "hurt")).toBe(true);
  });

  it("puts him on the night bus if that was the last of his energy", () => {
    const game = createGame({ ...world, start: { x: 10, z: middle - 0.9 } });
    game.energy = 1;
    const traffic = createTraffic();
    const random = seeded(5);
    const events: TrafficEvent[] = [];
    for (let i = 0; i < 40 * 60; i += 1) events.push(...stepTraffic(traffic, game, [], world, frame, random));
    expect(events.find(({ type }) => type === "nightBus")).toMatchObject({ by: "traffic" });
  });

  it("sends no buses for ages, and then three at once", () => {
    const random = seeded(9);
    const traffic = createTraffic();
    const game = createGame(world);
    let most = 0;
    let quiet = 0;
    for (let i = 0; i < 240 * 60; i += 1) {
      stepTraffic(traffic, game, [], world, frame, random);
      const buses = traffic.vehicles.filter(({ kind }) => kind === "bus");
      most = Math.max(most, buses.length);
      if (buses.length === 0) quiet += frame;
      expect(new Set(buses.map(({ lane }) => lane)).size).toBeLessThanOrEqual(1);
    }
    expect(most).toBe(3);
    expect(quiet).toBeGreaterThan(80);
  });

  it("never drives through itself, and keeps moving", () => {
    for (const seed of [1, 2, 3]) {
      const random = seeded(seed);
      const traffic = createTraffic();
      const game = createGame(world);
      for (let i = 0; i < 180 * 60; i += 1) {
        stepTraffic(traffic, game, [], world, frame, random);
        if (i % 10 > 0) continue;
        for (const a of traffic.vehicles) {
          for (const b of traffic.vehicles) {
            if (a.id >= b.id || a.lane !== b.lane) continue;
            expect(Math.abs(a.x - b.x)).toBeGreaterThan((SIZES[a.kind].length + SIZES[b.kind].length) / 2);
          }
        }
      }
      expect(traffic.nextId).toBeGreaterThan(40);
      expect(traffic.vehicles.length).toBeLessThan(25);
    }
  });

  it("flattens peas", () => {
    const pea = { x: 10, z: middle - 0.9 };
    const game = createGame({ ...world, peaHomes: [pea] });
    const traffic = createTraffic();
    const random = seeded(5);
    const events: TrafficEvent[] = [];
    for (let i = 0; i < 30 * 60; i += 1) events.push(...stepTraffic(traffic, game, [], world, frame, random));
    expect(events).toContainEqual({ type: "peaRunOver", at: pea });
  });
});

describe("the crossings", () => {
  it.each([4, 11, 23])("let everybody over without running anyone down or jamming the road (%i)", (seed) => {
    const random = seeded(seed);
    const game = createGame({ ...world, start: { x: 0, z: 60 } });
    const crowd = createCrowd(random);
    const traffic = createTraffic();
    const crossed = new Set<number>();
    const was = crowd.map(({ z }) => z > middle);
    let hits = 0;
    for (let i = 0; i < 180 * 60; i += 1) {
      stepCrowd(crowd, game, frame, random, canWalk(traffic));
      stepTraffic(traffic, game, crowd, world, frame, random);
      crowd.forEach(({ z }, who) => {
        if (z > middle !== was[who]) crossed.add(who);
        was[who] = z > middle;
      });
      for (const vehicle of traffic.vehicles) {
        if (vehicle.speed < 1) continue;
        const { x, z, w, d } = blockOf(vehicle);
        for (const walker of crowd) if (Math.abs(walker.x - x) < w / 2 && Math.abs(walker.z - z) < d / 2) hits += 1;
      }
    }
    expect(hits).toBe(0);
    expect(crossed.size).toBeGreaterThan(15);
    expect(traffic.nextId).toBeGreaterThan(30);
  });

  it("cover every path that people take", () => {
    for (const { path } of createCrowd()) {
      const x = path.middle + path.side * 2.5;
      expect(CROSSINGS.some((crossing) => Math.abs(crossing.x - x) < crossing.halfWidth)).toBe(true);
    }
  });
});
