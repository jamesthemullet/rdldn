import { describe, expect, it } from "vitest";
import {
  BIKE_PLACES,
  GRANULE_TINS,
  INTERACTABLES,
  NIGHT_BUS_STOPS,
  PEA_HOMES,
  PUDDLE_HOMES,
  ROADS,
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
const [MAIN_ROAD] = ROADS;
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

describe("the roads", () => {
  const half = 0.5;

  it.each(ROADS)("have nobody and nothing waiting in them at $minZ", (road) => {
    const isClear = ({ z }: { z: number }) => z <= road.minZ - half || z >= road.maxZ + half;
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
    expect(solids.filter(({ z, d }) => z + d / 2 > road.minZ && z - d / 2 < road.maxZ)).toEqual([]);
  });

  it("are safe to stand beside for five minutes", () => {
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
      let overlaps = 0;
      for (let i = 0; i < 180 * 60; i += 1) {
        stepTraffic(traffic, game, [], world, frame, random);
        if (i % 10 > 0) continue;
        for (const a of traffic.vehicles) {
          for (const b of traffic.vehicles) {
            if (a.id >= b.id || a.lane !== b.lane) continue;
            if (Math.abs(a.x - b.x) <= (SIZES[a.kind].length + SIZES[b.kind].length) / 2) overlaps += 1;
          }
        }
      }
      expect(overlaps).toBe(0);
      expect(traffic.nextId).toBeGreaterThan(40);
      expect(traffic.vehicles.length).toBeLessThan(32);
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
  it.each([4, 11, 23, 37, 58])("let everybody over without running anyone down or jamming the road (%i)", (seed) => {
    const random = seeded(seed);
    const game = createGame({ ...world, start: { x: 0, z: 60 } });
    const crowd = createCrowd(random);
    const roads = ROADS.map(createTraffic);
    const crossed = roads.map(() => new Set<number>());
    const middles = ROADS.map(({ minZ, maxZ }) => (minZ + maxZ) / 2);
    let was = crowd.map(({ z }) => z);
    let hits = 0;
    for (let i = 0; i < 180 * 60; i += 1) {
      stepCrowd(crowd, game, frame, random, roads.map(canWalk));
      for (const road of roads) stepTraffic(road, game, crowd, world, frame, random);
      crowd.forEach(({ z }, who) => {
        middles.forEach((line, road) => {
          if (z > line !== was[who] > line) crossed[road].add(who);
        });
      });
      was = crowd.map(({ z }) => z);
      for (const vehicle of roads.flatMap(({ vehicles }) => vehicles)) {
        if (vehicle.speed < 1) continue;
        const { x, z, w, d } = blockOf(vehicle);
        for (const walker of crowd) if (Math.abs(walker.x - x) < w / 2 && Math.abs(walker.z - z) < d / 2) hits += 1;
      }
    }
    expect(hits).toBe(0);
    expect(crossed[0].size).toBeGreaterThan(15);
    expect(crossed[1].size).toBeGreaterThan(8);
    for (const { nextId } of roads) expect(nextId).toBeGreaterThan(30);
  });

  it("cover every path that people take", () => {
    for (const { path } of createCrowd()) {
      const x = path.middle + path.side * 2.5;
      for (const { minZ, maxZ, crossings } of ROADS) {
        if (path.minZ > maxZ || path.maxZ < minZ) continue;
        expect(crossings.some((crossing) => Math.abs(crossing.x - x) < crossing.halfWidth)).toBe(true);
      }
    }
  });
});
