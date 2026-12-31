import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { BUILDINGS, INTERACTABLES } from "./camden";
import { makeFrontage } from "./frontage-models";
import { HILL_DISTRICTS, HILL_DOORS } from "./harrow";
import { NORTH_DISTRICTS, NORTH_DOORS } from "./kentish-town";
import { EAST_DISTRICTS, EAST_DOORS } from "./kings-cross";
import { makeBuilding } from "./models";
import { WEST_DISTRICTS, WEST_DOORS } from "./notting-hill";
import { PUBS } from "./pubs";
import { PARK_DISTRICTS, PARK_DOORS } from "./regents-park";
import { DISTRICTS, SOHO_DOORS } from "./soho";

const DOORS = [...INTERACTABLES, ...SOHO_DOORS, ...WEST_DOORS, ...EAST_DOORS, ...PARK_DOORS, ...NORTH_DOORS, ...HILL_DOORS];
const EVERY_BUILDING = [...BUILDINGS, ...[...DISTRICTS, ...WEST_DISTRICTS, ...EAST_DISTRICTS, ...PARK_DISTRICTS, ...NORTH_DISTRICTS, ...HILL_DISTRICTS].flatMap(({ buildings }) => buildings)];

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

describe("the low buildings", () => {
  const low = EVERY_BUILDING.filter(({ h, sign }) => h < 4 && !sign);
  it.each(low)("have no windows on top of the door at $x, $z", (building) => {
    const { group, materials } = makeBuilding(building);
    group.updateMatrixWorld(true);
    // Shrunk a bit, so that only touching doesn't count.
    const boxes = (material: THREE.Material) =>
      group.children.filter((child) => child instanceof THREE.Mesh && child.material === material).map((child) => new THREE.Box3().setFromObject(child).expandByScalar(-0.01));
    const [, , window, wood] = materials;
    const [door] = boxes(wood);
    expect(door).toBeDefined();
    for (const pane of boxes(window)) expect(pane.intersectsBox(door)).toBe(false);
  });
});
