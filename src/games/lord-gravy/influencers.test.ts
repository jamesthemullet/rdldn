import { describe, expect, it } from "vitest";
import { INTERACTABLES, PEA_HOMES, type Point, PRIMROSE_HILL, SOLIDS } from "./camden";
import { PATHS } from "./crowd";
import { IN_SHOT, INFLUENCER_WORDS } from "./dialogue";
import { POSER_SOLIDS, POSERS, RESIDENT, SOLO_POSERS, STREET_FRIEND_AWAY, walkIntoShot } from "./influencer-street";
import { FRIEND_AWAY, INFLUENCER_SOLIDS, INFLUENCERS, type InfluencerId, isInfluencer, photobomb, SHOOTS } from "./influencers";
import { AREAS, isInside } from "./london";
import { WEST_BUS_STOPS, WEST_DISTRICTS, WEST_DOORS, WEST_INTERACTABLES, WEST_PEA_HOMES, WEST_SOLIDS } from "./notting-hill";
import { PORTOBELLO, WEST_STANDING } from "./notting-hill-people";
import { PHONE_BOX_DOORS, PHONE_BOX_SOLIDS } from "./phone-boxes";
import { PEA_SIGHT, resolveCollisions } from "./sim";
import { SOHO_CHARACTERS, SOHO_DOORS, SOHO_INTERACTABLES, SOHO_PEA_HOMES, SOHO_SOLIDS } from "./soho";
import { OLD_COMPTON, SOHO_TOWN } from "./soho-people";

const gap = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
const isIn = (id: string, at: Point) => AREAS.find((area) => area.id === id)?.patches.some((patch) => isInside(at, patch));

describe("the pastel street", () => {
  const solids = [...WEST_SOLIDS, ...INFLUENCER_SOLIDS, ...POSER_SOLIDS];
  const isClear = (at: Point) => gap(resolveCollisions(at, 0.5, solids), at) < 0.01;

  it("can be walked down, and he's in every photo by the end", () => {
    const ruined = new Set<number>();
    let at = { x: -247, z: 270 };
    for (let step = 0; step < 3000 && at.x < -160; step += 1) {
      at = resolveCollisions({ x: at.x + 0.08, z: at.z }, 0.5, solids);
      walkIntoShot(ruined, at);
    }
    expect(at.x).toBeGreaterThanOrEqual(-160);
    expect(ruined.size).toBe(POSERS.length);
  });

  it("has no way round the back of anybody", () => {
    for (const { x } of POSERS) {
      const ways = Array.from({ length: 70 }, (_, i) => ({ x, z: 267 + i * 0.1 })).filter(isClear);
      expect(ways.length).toBeGreaterThan(5);
      for (const way of ways) expect(walkIntoShot(new Set(), way), JSON.stringify(way)).not.toBeNull();
    }
  });

  it("has nobody in a wall, or stood on somebody else", () => {
    const posers = [...POSERS.flatMap(({ x, z }) => [{ x, z }, { x, z: z + STREET_FRIEND_AWAY }]), ...SOLO_POSERS, RESIDENT];
    const people = [...posers, ...SHOOTS.flatMap(({ x, z }) => [{ x, z }, { x, z: z + FRIEND_AWAY }]), ...WEST_STANDING];
    for (const { x, z } of posers) {
      expect(gap(resolveCollisions({ x, z }, 0.5, [...WEST_DISTRICTS.flatMap(({ buildings }) => buildings)]), { x, z }), `${x}, ${z}`).toBeLessThan(0.01);
      expect(people.filter((other) => gap(other, { x, z }) < 1), `${x}, ${z}`).toHaveLength(1);
      expect(isIn("notting-hill", { x, z })).toBe(true);
      for (const stop of WEST_BUS_STOPS) expect(gap(stop, { x, z })).toBeGreaterThan(1);
    }
  });

  it("has nobody on it who isn't dressed for it", () => {
    const everybody = [...POSERS, ...SHOOTS].flatMap(({ look, friend }) => [look, friend]).concat(SOLO_POSERS.map(({ look }) => look));
    for (const { hair, skirt, beard } of everybody) expect([hair.style, skirt, beard]).toEqual(["long", "short", undefined]);
    expect(new Set(everybody.map((look) => JSON.stringify(look))).size).toBe(everybody.length);
  });

  it("only counts each photo once, and has something to say about all of them", () => {
    const ruined = new Set<number>();
    const [{ x, z }] = POSERS;
    expect(walkIntoShot(ruined, { x: x + 3, z: z + 1 })).toBeNull();
    expect(walkIntoShot(ruined, { x, z: z + 1 })).toBe(0);
    expect(walkIntoShot(ruined, { x, z: z + 1 })).toBeNull();
    expect(new Set(IN_SHOT).size).toBe(POSERS.length);
  });
});

describe("the influencers", () => {
  it("are only where there's something worth standing in front of", () => {
    const [doorstep, hill, lunch] = SHOOTS;
    expect(isIn("notting-hill", doorstep)).toBe(true);
    expect(gap(hill, PRIMROSE_HILL)).toBeLessThan(PRIMROSE_HILL.r / 2);
    expect(isIn("soho", lunch)).toBe(true);
    // It hasn't got the edge.
    for (const at of SHOOTS) expect(isIn("kentish-town", at)).toBe(false);
  });

  it("aren't in a wall, in anybody's way or on top of anything else", () => {
    const solids = [...SOLIDS, ...WEST_SOLIDS, ...SOHO_SOLIDS, ...PHONE_BOX_SOLIDS];
    const things = [...INTERACTABLES, ...WEST_INTERACTABLES, ...WEST_DOORS, ...SOHO_INTERACTABLES, ...SOHO_DOORS, ...SOHO_CHARACTERS, ...PHONE_BOX_DOORS];
    const down = [...PATHS, ...SOHO_TOWN.paths, ...PORTOBELLO.paths];
    for (const { x, z } of SHOOTS) {
      for (const at of [{ x, z }, { x, z: z + FRIEND_AWAY }]) {
        expect(gap(resolveCollisions(at, 0.5, solids), at), `${x}, ${z}`).toBeLessThan(0.01);
        for (const thing of things) expect(gap(thing, at), JSON.stringify(thing)).toBeGreaterThan(2.8);
        const isOn = ({ middle, side, nearest, furthest, minZ, maxZ }: (typeof PATHS)[number], over: number, along: number) =>
          along > minZ - 1 && along < maxZ + 1 && (over - middle) * side > nearest - 0.7 && (over - middle) * side < furthest + 0.7;
        expect(down.some((path) => isOn(path, at.x, at.z)) || OLD_COMPTON.paths.some((path) => isOn(path, at.z, at.x))).toBe(false);
      }
      for (const home of [...PEA_HOMES, ...WEST_PEA_HOMES, ...SOHO_PEA_HOMES]) expect(gap(home, { x, z })).toBeGreaterThan(PEA_SIGHT);
    }
  });

  it("can be got to, and have something to say", () => {
    const solids = [...SOLIDS, ...WEST_SOLIDS, ...SOHO_SOLIDS, ...INFLUENCER_SOLIDS];
    for (const { id, x, z } of INFLUENCERS) {
      expect(isInfluencer(id)).toBe(true);
      const beside = { x: x - 1.2, z };
      expect(gap(resolveCollisions(beside, 0.5, solids), beside), id).toBeLessThan(0.01);
    }
    for (const { asks, takes, bombs, again } of Object.values(INFLUENCER_WORDS)) for (const lines of [asks, takes, bombs, again]) expect(lines.length).toBeGreaterThan(0);
    expect(isInfluencer("spread-eagle")).toBe(false);
  });

  it("make him famous once he has ruined all of them", () => {
    const bombed = new Set<InfluencerId>();
    expect(photobomb(bombed, "influencer-hill")).toBe(false);
    expect(photobomb(bombed, "influencer-hill")).toBe(false);
    expect(photobomb(bombed, "influencer-lunch")).toBe(false);
    expect(photobomb(bombed, "influencer-doorstep")).toBe(true);
    expect(photobomb(bombed, "influencer-doorstep")).toBe(false);
  });
});
