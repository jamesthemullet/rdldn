import { describe, expect, it } from "vitest";
import {
  ALL_ROADS,
  BIKE_PLACES,
  CLOSURE_PLACES,
  GRANULE_TINS,
  HIGH_STREET,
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
import { blockOf, canCrossHighStreet, canWalk, createAllTraffic, createTraffic, isInSameLane, isSafeToWalk, jumpsLights, SIZES, setClosed, stepTraffic, type TrafficEvent } from "./traffic";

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

  it.each(ALL_ROADS)("have nobody and nothing waiting in them at $minZ", (road) => {
    const across = (at: { x: number; z: number }) => (road.isNorthbound ? at.x : at.z);
    const isClear = (at: { x: number; z: number }) => across(at) <= road.minZ - half || across(at) >= road.maxZ + half;
    const events = Object.values(EVENT_PLACES);
    const spots = [
      START,
      DAVE,
      ...CUSTOMERS,
      ...INTERACTABLES,
      ...BIKE_PLACES.interactables,
      // They're only in the High Street when there is no traffic on it.
      ...(road.isNorthbound ? [] : CLOSURE_PLACES.interactables),
      ...events.flatMap(({ interactables }) => interactables),
      ...EGGS,
      ...STANDERS,
      ...NIGHT_BUS_STOPS,
      ...PEA_HOMES,
      ...PUDDLE_HOMES,
      ...GRANULE_TINS,
    ];
    expect(spots.filter((spot) => !isClear(spot))).toEqual([]);
    const solids = [...SOLIDS, ...BIKE_PLACES.solids, ...(road.isNorthbound ? [] : CLOSURE_PLACES.solids), ...events.flatMap((event) => event.solids)];
    expect(solids.filter((solid) => {
      const size = road.isNorthbound ? solid.w : solid.d;
      return across(solid) + size / 2 > road.minZ && across(solid) - size / 2 < road.maxZ;
    })).toEqual([]);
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
            if (a.id >= b.id || !isInSameLane(a, b)) continue;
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

describe("the High Street", () => {
  it.each([1, 2, 3, 4])("shares its junctions without a crash or a jam (%i)", (seed) => {
    const random = seeded(seed);
    const game = createGame({ ...world, start: { x: 0, z: 1000 } });
    const roads = createAllTraffic(world, random);
    const stoppedFor = new Map<string, number>();
    let crashes = 0;
    let longestStop = 0;
    let sawBus = false;
    for (let i = 0; i < 180 * 60; i += 1) {
      for (const road of roads) stepTraffic(road, game, [], world, frame, random, roads);
      if (i % 6 > 0) continue;
      const [first, second, highStreet] = roads;
      const crossing = highStreet.vehicles.map((vehicle) => blockOf(highStreet, vehicle));
      sawBus ||= highStreet.vehicles.some(({ kind }) => kind === "bus");
      roads.forEach((road, r) => {
        for (const { id, speed } of road.vehicles) {
          const stopped = speed < 0.1 ? (stoppedFor.get(`${r}-${id}`) ?? 0) + 0.1 : 0;
          stoppedFor.set(`${r}-${id}`, stopped);
          longestStop = Math.max(longestStop, stopped);
        }
      });
      for (const road of [first, second]) {
        for (const vehicle of road.vehicles) {
          const a = blockOf(road, vehicle);
          crashes += crossing.filter(
            (b) => Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.z - b.z) < (a.d + b.d) / 2
          ).length;
        }
      }
    }
    expect(crashes).toBe(0);
    expect(longestStop).toBeLessThan(90);
    expect(sawBus).toBe(true);
    for (const { nextId } of roads) expect(nextId).toBeGreaterThan(25);
  });

  it("only goes north, and is safe from the pavement", () => {
    const random = seeded(6);
    const game = createGame(world);
    const roads = createAllTraffic(world, random);
    const events: TrafficEvent[] = [];
    for (let i = 0; i < 120 * 60; i += 1) {
      for (const road of roads) events.push(...stepTraffic(road, game, [], world, frame, random, roads));
    }
    expect(events.filter(({ type }) => type !== "tanker")).toEqual([]);
    expect(roads[2].road).toBe(HIGH_STREET);
    expect(new Set(roads[2].vehicles.map(({ direction }) => direction))).toEqual(new Set([-1]));
  });

  it("is empty once it's closed, while the other roads carry on", () => {
    const random = seeded(6);
    const game = createGame({ ...world, start: { x: 0.9, z: 10 } });
    const roads = createAllTraffic(world, random);
    const [first, second, highStreet] = roads;
    const before = [first.nextId, second.nextId];
    setClosed(highStreet, true);
    for (let i = 0; i < 120 * 60; i += 1) {
      for (const road of roads) stepTraffic(road, game, [], world, frame, random, roads);
    }
    expect(highStreet.vehicles).toEqual([]);
    expect(game.energy).toBe(MAX_ENERGY);
    expect(first.nextId).toBeGreaterThan(before[0] + 10);
    expect(second.nextId).toBeGreaterThan(before[1] + 10);
  });

  it("knocks him sideways if he stands in it", () => {
    const random = seeded(6);
    const game = createGame({ ...world, start: { x: 0.9, z: 10 } });
    const roads = createAllTraffic(world, random);
    const events: TrafficEvent[] = [];
    for (let i = 0; i < 60 * 60 && !events.some(({ type }) => type === "hurt"); i += 1) {
      for (const road of roads) events.push(...stepTraffic(road, game, [], world, frame, random, roads));
    }
    expect(events.some(({ type }) => type === "hurt")).toBe(true);
    expect(game.player.push.z).toBeCloseTo(0);
  });
});

describe("the lights", () => {
  it("mean nothing to some cyclists", () => {
    const ran = { jumpers: 0, others: 0 };
    for (const seed of [1, 2, 3, 4]) {
      const random = seeded(seed);
      const game = createGame({ ...world, start: { x: 0, z: 1000 } });
      const traffic = createTraffic();
      const was = new Map<number, number>();
      for (let i = 0; i < 180 * 60; i += 1) {
        stepTraffic(traffic, game, [], world, frame, random);
        for (const vehicle of traffic.vehicles) {
          const { id, x } = vehicle;
          if (canWalk(traffic) && x > 0 !== (was.get(id) ?? x) > 0) ran[jumpsLights(vehicle) ? "jumpers" : "others"] += 1;
          was.set(id, x);
        }
      }
    }
    expect(ran.jumpers).toBeGreaterThan(0);
    expect(ran.others).toBe(0);
  });
});

describe("the crossings", () => {
  it("let people walk alongside whichever traffic is moving, and never across it", () => {
    const [road] = createAllTraffic(world, seeded(1));
    const at = (clock: number) => ({ ...road, clock });
    // The cars go first, then the High Street, with four seconds in between.
    expect([canWalk(at(5)), canCrossHighStreet(at(5), [])]).toEqual([false, true]);
    expect([canWalk(at(16)), canCrossHighStreet(at(16), [])]).toEqual([false, false]);
    expect([canWalk(at(22)), canCrossHighStreet(at(22), [])]).toEqual([true, false]);
    // Nobody is hurried off when the High Street's turn ends.
    expect(canWalk(at(30))).toBe(true);
    expect(canWalk(at(36))).toBe(true);
    expect(canWalk(at(43))).toBe(false);
  });

  it.each([4, 11, 23, 37, 58])("let everybody over without running anyone down or jamming the road (%i)", (seed) => {
    const random = seeded(seed);
    const game = createGame({ ...world, start: { x: 0, z: 1000 } });
    const crowd = createCrowd(random);
    const roads = createAllTraffic(world, random);
    const crossed = ROADS.map(() => new Set<number>());
    const paths = crowd.map(({ path }) => path);
    let overHighStreet = 0;
    const middles = ROADS.map(({ minZ, maxZ }) => (minZ + maxZ) / 2);
    let was = crowd.map(({ z }) => z);
    let hits = 0;
    let longestInTheWay = 0;
    const inTheWay = new Map<(typeof roads)[number]["vehicles"][number], number>();
    for (let i = 0; i < 180 * 60; i += 1) {
      stepCrowd(crowd, game, frame, random, roads.map(isSafeToWalk), roads.map((road) => canCrossHighStreet(road, roads)));
      crowd.forEach(({ path, isCrossing }, who) => {
        if (isCrossing || path === paths[who]) return;
        paths[who] = path;
        overHighStreet += 1;
      });
      for (const road of roads) stepTraffic(road, game, crowd, world, frame, random, roads);
      crowd.forEach(({ z }, who) => {
        middles.forEach((line, road) => {
          if (z > line !== was[who] > line) crossed[road].add(who);
        });
      });
      was = crowd.map(({ z }) => z);
      for (const road of roads) {
        for (const vehicle of road.vehicles) {
          const isOnCrossing = road.road.crossings.some(({ x, halfWidth }) => Math.abs(vehicle.x - x) < halfWidth + SIZES[vehicle.kind].length / 2);
          const seconds = isOnCrossing && canWalk(road) && vehicle.speed < 0.3 ? (inTheWay.get(vehicle) ?? 0) + frame : 0;
          inTheWay.set(vehicle, seconds);
          longestInTheWay = Math.max(longestInTheWay, seconds);
          if (vehicle.speed < 1) continue;
          const { x, z, w, d } = blockOf(road, vehicle);
          for (const walker of crowd) if (Math.abs(walker.x - x) < w / 2 && Math.abs(walker.z - z) < d / 2) hits += 1;
        }
      }
    }
    expect(hits).toBe(0);
    // They clear it, rather than sit there until everybody has walked round them.
    expect(longestInTheWay).toBeLessThan(5);
    expect(overHighStreet).toBeGreaterThan(5);
    expect(crossed[0].size).toBeGreaterThan(15);
    expect(crossed[1].size).toBeGreaterThan(8);
    for (const { nextId } of roads) expect(nextId).toBeGreaterThan(30);
  }, 20_000);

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
