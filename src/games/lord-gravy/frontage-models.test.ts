import { describe, expect, it } from "vitest";
import { BUILDINGS, INTERACTABLES } from "./camden";
import { makeFrontage } from "./frontage-models";
import { NORTH_DISTRICTS } from "./kentish-town";
import { EAST_DISTRICTS, EAST_DOORS } from "./kings-cross";
import { WEST_DISTRICTS, WEST_DOORS } from "./notting-hill";
import { PUBS } from "./pubs";
import { PARK_DISTRICTS, PARK_DOORS } from "./regents-park";
import { DISTRICTS, SOHO_DOORS } from "./soho";

const DOORS = [...INTERACTABLES, ...SOHO_DOORS, ...WEST_DOORS, ...EAST_DOORS, ...PARK_DOORS];
const EVERY_BUILDING = [...BUILDINGS, ...[...DISTRICTS, ...WEST_DISTRICTS, ...EAST_DISTRICTS, ...PARK_DISTRICTS, ...NORTH_DISTRICTS].flatMap(({ buildings }) => buildings)];

const pubs = PUBS.filter(({ isStall }) => !isStall).map(({ id }) => {
  const name = DOORS.find((thing) => thing.id === id)?.label;
  return { id, building: EVERY_BUILDING.find(({ sign }) => sign === name) };
});

describe("the front of each pub", () => {
  it.each(pubs)("has something of its own at $id", ({ building }) => {
    expect(building?.front?.features.length).toBeGreaterThan(0);
  });

  it("never looks the same twice", () => {
    expect(new Set(pubs.map(({ building }) => JSON.stringify(building?.front))).size).toBe(pubs.length);
  });

  it.each(pubs)("doesn't stick out into the street at $id", ({ building }) => {
    if (!building) throw new Error("no building");
    const shape = makeFrontage(building)?.geometry;
    shape?.computeBoundingBox();
    expect(shape?.boundingBox?.max.z).toBeLessThan(building.d / 2 + 0.85);
  });
});
