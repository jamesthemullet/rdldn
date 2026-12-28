import { describe, expect, it } from "vitest";
import { ALL_ROADS } from "./camden";
import { createCrowd, stepCrowd } from "./crowd";
import { EAST_CAR_PARK } from "./islington";
import { CAR_PARK } from "./kings-cross";
import { EAST_ROADS, OPEN_GROUND, SOHO_ROADS, WEST_ROADS } from "./london";
import { createGame, type World } from "./sim";
import { SOHO_TOWN } from "./soho-people";
import { blockOf, createAllTraffic, createTraffic, endsOf, isSafeToWalk, isStreetClear, jumpsLights, stepTraffic } from "./traffic";

const dt = 1 / 60;
const seeded = (seed: number) => {
  let n = seed;
  return () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
};
const world: World = { start: { x: 100, z: 275 }, solids: [], peaHomes: [], puddleHomes: [], tins: [], busStops: [], interactables: [] };

describe("where the traffic starts and stops", () => {
  it("is well away from anywhere he can walk, or in the car park", () => {
    for (const road of [...ALL_ROADS, ...SOHO_ROADS, ...WEST_ROADS, ...EAST_ROADS]) {
      const middle = (road.minZ + road.maxZ) / 2;
      for (const end of endsOf(road)) {
        const at = road.isNorthbound ? { x: middle, z: end } : { x: end, z: middle };
        if ([CAR_PARK, EAST_CAR_PARK].some(({ x, z, w, d }) => Math.abs(at.x - x) < w / 2 - 2 && Math.abs(at.z - z) < d / 2)) continue;
        for (const { minX, maxX, minZ, maxZ } of OPEN_GROUND) {
          const away = Math.hypot(Math.max(minX - at.x, at.x - maxX, 0), Math.max(minZ - at.z, at.z - maxZ, 0));
          expect(away, JSON.stringify(at)).toBeGreaterThan(20);
        }
      }
    }
  });
});

describe("the traffic in Soho", () => {
  it("is only ever one or two cars on the back street, which stop for people and don't flatten them", () => {
    const random = seeded(9);
    const [, backStreet] = SOHO_ROADS;
    const traffic = createTraffic(backStreet);
    const crowd = createCrowd(random, SOHO_TOWN);
    const game = createGame(world);
    const seen = new Set<number>();
    let [most, empty, hits] = [0, 0, 0];
    for (let i = 0; i < 300 * 60; i += 1) {
      stepCrowd(crowd, game, dt, random, [true, true, isStreetClear(traffic, crowd)]);
      stepTraffic(traffic, game, crowd, world, dt, random);
      most = Math.max(most, traffic.vehicles.length);
      if (traffic.vehicles.length === 0) empty += 1;
      for (const vehicle of traffic.vehicles) {
        seen.add(vehicle.id);
        const { x, z, w, d } = blockOf(traffic, vehicle);
        if (vehicle.speed > 0.5) hits += crowd.filter((walker) => Math.abs(walker.x - x) < w / 2 && Math.abs(walker.z - z) < d / 2).length;
      }
    }
    expect(seen.size).toBeGreaterThan(5);
    expect(most).toBeLessThanOrEqual(3);
    expect(empty / (300 * 60)).toBeGreaterThan(0.2);
    expect(hits).toBe(0);
    // And nobody has been left sitting in a jam.
    expect(traffic.vehicles.every(({ id }) => id > seen.size - 4)).toBe(true);
  });

  it("is mostly buses on Oxford Street, and lots of them, but he can get over at the lights", () => {
    const random = seeded(3);
    const [oxfordStreet] = createAllTraffic(world, random, SOHO_ROADS);
    const buses = () => oxfordStreet.vehicles.filter(({ kind }) => kind === "bus").length;
    let [seconds, total, crossed, hits] = [0, 0, 0, 0];
    const game = createGame({ ...world, start: { x: 75, z: 206 } });
    for (let i = 0; i < 180 * 60; i += 1) {
      // Over as soon as the lights let him, then back to the start to go again.
      if (isSafeToWalk(oxfordStreet) || game.player.z > 208.5) game.player.z += 6 * dt;
      if (game.player.z > 215) {
        game.player.z = 206;
        crossed += 1;
      }
      const events = stepTraffic(oxfordStreet, game, [], world, dt, random);
      if (events.some(({ type }) => type === "hurt" || type === "nightBus")) {
        // Only ever a cyclist who thinks that red lights are for other people.
        const [nearest] = [...oxfordStreet.vehicles].sort((a, b) => Math.abs(a.x - game.player.x) - Math.abs(b.x - game.player.x));
        expect(jumpsLights(nearest), nearest.kind).toBe(true);
        hits += 1;
      }
      total += buses();
      seconds += 1;
    }
    expect(crossed).toBeGreaterThan(5);
    expect(hits).toBeLessThanOrEqual(1);
    expect(total / seconds).toBeGreaterThan(5);
    expect(buses()).toBeGreaterThan(oxfordStreet.vehicles.length / 2);
  });
});
