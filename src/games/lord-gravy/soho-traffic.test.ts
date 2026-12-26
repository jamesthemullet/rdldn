import { describe, expect, it } from "vitest";
import { createCrowd, stepCrowd } from "./crowd";
import { SOHO_ROADS } from "./london";
import { createGame, type World } from "./sim";
import { SOHO_TOWN } from "./soho-people";
import { blockOf, createTraffic, isStreetClear, stepTraffic } from "./traffic";

const dt = 1 / 60;
const seeded = (seed: number) => {
  let n = seed;
  return () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
};
const world: World = { start: { x: 100, z: 275 }, solids: [], peaHomes: [], puddleHomes: [], tins: [], busStops: [], interactables: [] };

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
});
