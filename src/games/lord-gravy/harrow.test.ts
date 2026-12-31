import { describe, expect, it } from "vitest";
import { HARROW_SLOPES, HARROW_VIEW, heightAt, type Point, viewAt } from "./camden";
import { createCrowd, stepCrowd } from "./crowd";
import { roastOffer, SIGNS } from "./dialogue";
import { HILL_BUS_STOPS, HILL_DISTRICTS, HILL_DOORS, HILL_INTERACTABLES, HILL_PEA_HOMES, HILL_SOLIDS } from "./harrow";
import { BORDER_LOOK, HARROW_HIGH_STREET, HILL_LOOKS, INDIAN_SKINS } from "./harrow-people";
import { KENTISH_ROAD, NORTH_LOOKS } from "./kentish-town-people";
import { HARROW, isInside, OPEN_GROUND } from "./london";
import { PHONE_BOX_DOORS, PHONE_BOX_SOLIDS } from "./phone-boxes";
import { createGame, PEA_SIGHT, resolveCollisions } from "./sim";
import { isStation, STATIONS } from "./trains";

const solids = [...HILL_SOLIDS, ...PHONE_BOX_SOLIDS];
const gap = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
/** Everywhere he can get to on foot from the station, half a step at a time. */
const reachable = (() => {
  const start = { x: Math.round(STATIONS.harrow.x), z: STATIONS.harrow.z + 1 };
  const key = ({ x, z }: Point) => `${x},${z}`;
  const seen = new Map([[key(start), start]]);
  const queue = [start];
  for (let at = queue.pop(); at; at = queue.pop()) {
    for (const [dx, dz] of [[0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]]) {
      const next = { x: at.x + dx, z: at.z + dz };
      if (seen.has(key(next)) || gap(resolveCollisions(next, 0.5, solids), next) > 0.01) continue;
      seen.set(key(next), next);
      queue.push(next);
    }
  }
  return [...seen.values()];
})();
const things = [...HILL_INTERACTABLES, ...HILL_DOORS, ...HILL_BUS_STOPS];

describe("Harrow on the Hill", () => {
  it("doesn't join up with anywhere, so he can't walk out of it", () => {
    for (const patch of OPEN_GROUND.filter((each) => each !== HARROW)) expect(patch.minX).toBeGreaterThan(HARROW.maxX + 100);
    expect(reachable.every((at) => isInside(at, HARROW))).toBe(true);
  });

  it("can be walked all round from the station", () => {
    const phone = PHONE_BOX_DOORS.filter((door) => isInside(door, HARROW));
    expect(phone).toHaveLength(1);
    for (const at of [...things, ...phone]) expect(reachable.some((spot) => gap(spot, at) < 1.5), JSON.stringify(at)).toBe(true);
  });

  it("has something to say everywhere, with no peas near", () => {
    for (const { id } of HILL_INTERACTABLES) expect(id in SIGNS || isStation(id), id).toBe(true);
    for (const at of things) for (const home of HILL_PEA_HOMES) expect(gap(home, at), JSON.stringify([home, at])).toBeGreaterThan(PEA_SIGHT);
    for (const home of HILL_PEA_HOMES) expect(resolveCollisions(home, 0.5, solids)).toMatchObject(home);
  });

  it("has no buildings in the road, on a slope or on top of each other", () => {
    for (const { buildings, roads } of HILL_DISTRICTS) {
      buildings.forEach((a, i) => {
        for (const { minX, maxX } of roads.down) expect(a.x + a.w / 2 <= minX || a.x - a.w / 2 >= maxX, `${a.x}, ${a.z}`).toBe(true);
        expect(Math.abs(heightAt({ x: a.x, z: a.z + a.d / 2 }) - heightAt({ x: a.x, z: a.z - a.d / 2 })), `${a.x}, ${a.z}`).toBeLessThan(0.1);
        for (const b of buildings.slice(i + 1)) expect(Math.abs(a.x - b.x) >= (a.w + b.w) / 2 || Math.abs(a.z - b.z) >= (a.d + b.d) / 2, `${a.x}, ${a.z} and ${b.x}, ${b.z}`).toBe(true);
      });
    }
  });

  it("is uphill all the way from the station to the church and The Castle, and The White Horse is down the other side", () => {
    const at = (id: string): Point => [...HILL_DOORS, ...HILL_INTERACTABLES].find((thing) => thing.id === id) ?? { x: Number.NaN, z: Number.NaN };
    const [castle, horse, church, school] = ["castle", "white-horse", "harrow-church", "harrow-school"].map(at);
    expect(heightAt(STATIONS.harrow)).toBe(0);
    for (const place of [castle, church, school]) expect(heightAt(place)).toBeCloseTo(HARROW_SLOPES.high);
    expect(heightAt(horse)).toBeCloseTo(HARROW_SLOPES.low);
    // The church is on the way to the High Street, with the school east of it and The Castle west.
    expect(church.z).toBeLessThan(castle.z);
    expect(castle.x).toBeLessThan(school.x);
    let before = 0;
    for (let z = STATIONS.harrow.z; z <= castle.z; z += 1) {
      const now = heightAt({ x: -406, z });
      expect(now).toBeGreaterThanOrEqual(before);
      // Steep, but not a ladder.
      expect(now - before).toBeLessThan(0.35);
      before = now;
    }
  });

  it("only moves the camera back for the view", () => {
    expect(viewAt(HARROW_VIEW)).toBe(3);
    expect(viewAt({ x: -406, z: -160 })).toBe(0);
  });

  it("tells him he can get home for nothing", () => {
    expect(roastOffer("castle", 16, 1, true).lines.join(" ")).toContain("go home for nothing");
  });
});

describe("the people of Harrow", () => {
  it("come after everybody in Kentish Town in the list of looks, and don't look like each other", () => {
    expect(HARROW_HIGH_STREET.firstLook).toBe(KENTISH_ROAD.firstLook + NORTH_LOOKS.length);
    expect(HILL_LOOKS).toHaveLength(HARROW_HIGH_STREET.people.length + HARROW_HIGH_STREET.standing.length);
    expect(new Set(HILL_LOOKS.map((look) => JSON.stringify(look))).size).toBe(HILL_LOOKS.length);
  });

  it("are about half Indian, and so are the ones who say it isn't London", () => {
    const share = (looks: { skin: string }[]) => looks.filter(({ skin }) => INDIAN_SKINS.includes(skin)).length / looks.length;
    expect(share(HILL_LOOKS)).toBeCloseTo(0.5);
    const villagers = HILL_LOOKS.filter((look) => "kind" in look && look.kind === "villager");
    expect(share(villagers)).toBeGreaterThan(0.3);
    expect(share(villagers)).toBeLessThan(0.7);
  });

  it("aren't dressed as tourists", () => {
    for (const { headwear } of [...HILL_LOOKS, BORDER_LOOK]) expect(["beanie", "flagHat"]).not.toContain(headwear?.style);
  });

  it("have clear paths, and never get stuck", () => {
    let n = 5;
    const random = () => {
      n = (n * 16807) % 2147483647;
      return n / 2147483647;
    };
    const game = createGame({ start: { x: 0, z: 1000 }, solids: [], peaHomes: [], puddleHomes: [], tins: [], busStops: [], interactables: [] });
    const walkers = createCrowd(random, HARROW_HIGH_STREET);
    const seen = walkers.map(({ z }) => ({ min: z, max: z }));
    for (let i = 0; i < 120 * 60; i += 1) {
      stepCrowd(walkers, game, 1 / 60, random);
      if (i % 20 > 0) continue;
      walkers.forEach(({ x, z }, who) => {
        expect(gap(resolveCollisions({ x, z }, 0.3, solids), { x, z }), `${x}, ${z}`).toBeLessThan(0.01);
        seen[who] = { min: Math.min(seen[who].min, z), max: Math.max(seen[who].max, z) };
      });
    }
    for (const { min, max } of seen) expect(max - min).toBeGreaterThan(20);
  });
});
