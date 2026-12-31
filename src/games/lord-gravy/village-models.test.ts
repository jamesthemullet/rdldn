import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { heightAt } from "./camden";
import { makeDistrict } from "./district-models";
import { HILL_DISTRICTS } from "./harrow";
import { makePhoneBoxes } from "./park-models";

vi.stubGlobal("document", { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => ({ width: 1 }), set: () => true }) }) });

/** The bottom of each copy of everything, and where it is. */
const everything = (root: THREE.Object3D) => {
  const found: { x: number; z: number; bottom: number; w: number; d: number }[] = [];
  root.updateMatrixWorld(true);
  root.traverse((thing) => {
    if (!(thing instanceof THREE.Mesh)) return;
    thing.geometry.computeBoundingBox();
    const shape = thing.geometry.boundingBox ?? new THREE.Box3();
    const add = (matrix: THREE.Matrix4) => {
      const box = shape.clone().applyMatrix4(matrix);
      const middle = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      found.push({ x: middle.x, z: middle.z, bottom: box.min.y, w: size.x, d: size.z });
    };
    if (!(thing instanceof THREE.InstancedMesh)) return add(thing.matrixWorld);
    for (let i = 0; i < thing.count; i += 1) {
      const each = new THREE.Matrix4();
      thing.getMatrixAt(i, each);
      add(each.premultiply(thing.matrixWorld));
    }
  });
  return found;
};

describe("Harrow's hill", () => {
  it.each(HILL_DISTRICTS)("has nothing sunk into it in $id", (district) => {
    const small = everything(makeDistrict(district).root).filter(({ w, d }) => w < 20 && d < 20);
    // The hedges are round, so the bottoms of them are in the ground.
    expect(small.length).toBeGreaterThan(100);
    for (const { x, z, bottom } of small) expect(bottom - heightAt({ x, z }), `${x}, ${z}`).toBeGreaterThan(-0.75);
  });

  it("has its phone box standing on the ground", () => {
    const boxes = everything(makePhoneBoxes()).filter(({ x }) => x < -300);
    expect(Math.min(...boxes.map(({ x, z, bottom }) => bottom - heightAt({ x, z })))).toBeCloseTo(0);
  });
});
