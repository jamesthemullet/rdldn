import { describe, expect, it } from "vitest";
import { BOUNDS, INTERACTABLES, type Point, ROADS, SOLIDS } from "./camden";
import { PATHS } from "./crowd";
import { PHONE_BOX_WORDS } from "./dialogue";
import { HAMPSTEAD_BEND, HAMPSTEAD_TOWN } from "./hampstead-people";
import { HILL_BUS_STOPS, HILL_DISTRICTS, HILL_DOORS, HILL_INTERACTABLES, HILL_SOLIDS } from "./harrow";
import { INFLUENCERS } from "./influencers";
import { NORTH_BUS_STOPS, NORTH_DISTRICTS, NORTH_DOORS, NORTH_INTERACTABLES, NORTH_SOLIDS } from "./kentish-town";
import { KENTISH_ROAD } from "./kentish-town-people";
import { EAST_BUS_STOPS, EAST_DISTRICTS, EAST_DOORS, EAST_INTERACTABLES, EAST_SOLIDS } from "./kings-cross";
import { ESSEX_ROAD, EUSTON_ROAD, UPPER_STREET, YORK_WAY } from "./kings-cross-people";
import { EAST_ROADS, isInside, OPEN_GROUND, type Patch, SOHO_ROADS, WEST_ROADS } from "./london";
import { WEST_BUS_STOPS, WEST_DISTRICTS, WEST_DOORS, WEST_INTERACTABLES, WEST_SOLIDS } from "./notting-hill";
import { OXFORD_STREET, PORTOBELLO } from "./notting-hill-people";
import { PARK_TOWN } from "./park-people";
import { isPhoneBox, PHONE_BOX_DOORS, PHONE_BOX_SOLIDS, PHONE_BOXES } from "./phone-boxes";
import { PARK_BUS_STOPS, PARK_DISTRICTS, PARK_DOORS, PARK_INTERACTABLES, PARK_SOLIDS } from "./regents-park";
import { resolveCollisions } from "./sim";
import { DISTRICTS, SOHO_BUS_STOPS, SOHO_CHARACTERS, SOHO_DOORS, SOHO_INTERACTABLES, SOHO_SOLIDS } from "./soho";
import { OLD_COMPTON, SOHO_TOWN } from "./soho-people";

const districts = [...DISTRICTS, ...WEST_DISTRICTS, ...EAST_DISTRICTS, ...PARK_DISTRICTS, ...NORTH_DISTRICTS, ...HILL_DISTRICTS];
const solids = [...SOLIDS, ...SOHO_SOLIDS, ...WEST_SOLIDS, ...EAST_SOLIDS, ...PARK_SOLIDS, ...NORTH_SOLIDS, ...HILL_SOLIDS];
const things = [
  ...INTERACTABLES, ...SOHO_INTERACTABLES, ...SOHO_DOORS, ...SOHO_CHARACTERS, ...WEST_INTERACTABLES, ...WEST_DOORS, ...EAST_INTERACTABLES, ...EAST_DOORS, ...PARK_INTERACTABLES, ...PARK_DOORS, ...NORTH_INTERACTABLES, ...NORTH_DOORS, ...HILL_INTERACTABLES, ...HILL_DOORS, ...INFLUENCERS,
  ...SOHO_BUS_STOPS, ...WEST_BUS_STOPS, ...EAST_BUS_STOPS, ...PARK_BUS_STOPS, ...NORTH_BUS_STOPS, ...HILL_BUS_STOPS,
];
const gap = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
/** Joggers and cyclists need all of it. */
const NOT_THERE = ["towpath"];
const areas: { id: string; patches: Patch[] }[] = [{ id: "camden", patches: [BOUNDS] }, ...districts.filter(({ id }) => !NOT_THERE.includes(id))];

describe("the phone boxes", () => {
  it.each(areas)("are in $id", ({ patches }) => {
    expect(PHONE_BOXES.some((box) => patches.some((patch) => isInside(box, patch)))).toBe(true);
  });

  it("are in every area that has been built, so none has been left out above", () => {
    const checked = [BOUNDS, ...districts.flatMap(({ patches }) => patches)];
    expect(OPEN_GROUND.filter((patch) => !checked.includes(patch))).toEqual([]);
  });

  it("can be got into, and aren't in front of anything else", () => {
    PHONE_BOXES.forEach((box, i) => {
      const door = PHONE_BOX_DOORS[i];
      expect(gap(resolveCollisions(box, 0.9, solids), box), door.id).toBeLessThan(0.01);
      expect(gap(resolveCollisions(door, 0.5, [...solids, ...PHONE_BOX_SOLIDS]), door), door.id).toBeLessThan(0.01);
      for (const thing of things) expect(gap(thing, door), `${door.id} and ${JSON.stringify(thing)}`).toBeGreaterThan(2.8);
    });
  });

  it("are out of the traffic", () => {
    const roads = [...ROADS, ...SOHO_ROADS, ...WEST_ROADS, ...EAST_ROADS];
    for (const { x, z } of [...PHONE_BOXES, ...PHONE_BOX_DOORS]) {
      for (const { minZ, maxZ, flow } of roads) {
        const [from, to] = flow?.ends ?? [BOUNDS.minX, BOUNDS.maxX];
        const isCamdens = !flow && z > BOUNDS.maxZ;
        if (x < from || x > to || isCamdens) continue;
        expect(z < minZ || z > maxZ, `${x}, ${z}`).toBe(true);
      }
    }
  });

  it("don't have anybody walking through them", () => {
    const down = [...PATHS, ...[SOHO_TOWN, PORTOBELLO, YORK_WAY, UPPER_STREET, HAMPSTEAD_TOWN, PARK_TOWN, KENTISH_ROAD].flatMap(({ paths }) => paths)];
    const across = [OLD_COMPTON, OXFORD_STREET, EUSTON_ROAD, ESSEX_ROAD, HAMPSTEAD_BEND].flatMap(({ paths }) => paths);
    const isOn = (over: number, along: number) => ({ middle, side, nearest, furthest, minZ, maxZ }: (typeof PATHS)[number]) => {
      const out = (over - middle) * side;
      return along > minZ - 1 && along < maxZ + 1 && out > nearest - 0.7 && out < furthest + 0.7;
    };
    for (const { x, z } of PHONE_BOXES) {
      expect(down.some(isOn(x, z)), `${x}, ${z}`).toBe(false);
      expect(across.some(isOn(z, x)), `${x}, ${z}`).toBe(false);
    }
  });

  it("have something different in each, for a while", () => {
    expect(new Set(PHONE_BOX_WORDS.map((words) => words.join())).size).toBe(PHONE_BOX_WORDS.length);
    expect(PHONE_BOX_WORDS.length).toBeGreaterThan(6);
    expect(PHONE_BOX_DOORS.every(({ id }) => isPhoneBox(id))).toBe(true);
    expect(isPhoneBox("spread-eagle")).toBe(false);
  });
});
