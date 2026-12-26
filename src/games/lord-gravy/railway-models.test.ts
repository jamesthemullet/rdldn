import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { RAILWAY, RAILWAY_PIERS } from "./camden";

// There's no canvas to draw the sign on in here.
vi.stubGlobal("document", { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => ({ width: 1 }), set: () => true }) }) });
const { makeRailway } = await import("./railway-models");

describe("the railway bridge and its arches", () => {
  const stretches = makeRailway();

  it("runs all the way across without a gap", () => {
    const ends = stretches.map(({ building: { x, w } }) => [x - w / 2, x + w / 2]);
    for (let i = 1; i < ends.length; i += 1) expect(ends[i][0]).toBeCloseTo(ends[i - 1][1], 5);
    expect(ends.at(-1)?.[1]).toBeCloseTo(RAILWAY.maxX, 5);
  });

  it("has brick wherever something is solid, and a hole big enough for him everywhere else", () => {
    const meshes = stretches.map(({ group }) => {
      group.updateMatrixWorld(true);
      return group;
    });
    const isBrick = (x: number, y: number) =>
      new THREE.Raycaster(new THREE.Vector3(x, y, 0), new THREE.Vector3(0, 0, -1)).intersectObjects(meshes, true).length > 0;
    for (const { x } of RAILWAY_PIERS) expect(isBrick(x, 1), `${x}`).toBe(true);
    for (const x of [0, 9, -9, 33, -33, 39, -27, 15.5]) expect(isBrick(x, 2), `${x}`).toBe(false);
    // Nothing falls through it, either.
    for (let x = -41; x < 61; x += 1) expect(isBrick(x, 4.6), `${x}`).toBe(true);
  });
});
