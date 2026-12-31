// Everything that makes the top of Harrow on the Hill look like a village: lamps, benches, hedges and old graves.
import * as THREE from "three";
import { heightAt, type Point } from "./camden";
import { ball, box, copies, HEIGHTS, type Vec } from "./models";
import type { Village } from "./soho";

const PETALS = ["#e95fa8", "#f7e39a", "#f4f0e6"];
/** A different amount for each one, so that no two hedges or graves are quite the same. */
const uneven = (i: number) => ((i * 7) % 5) / 5;

export const makeVillage = ({ lamps, benches, graves, hedges, cobbles, letterbox }: Village) => {
  const root = new THREE.Group();
  /** So far off the ground, wherever the ground has got to. */
  const up = ({ x, z }: Point, y: number, dx = 0, dz = 0): Vec => [x + dx, heightAt({ x, z }) + y, z + dz];
  const bushes = hedges.flatMap(({ from, to }) => {
    const steps = Math.ceil(Math.hypot(to.x - from.x, to.z - from.z) / 1.5);
    return Array.from({ length: steps + 1 }, (_, i) => ({ x: from.x + ((to.x - from.x) * i) / steps, z: from.z + ((to.z - from.z) * i) / steps }));
  });
  const stones: Point[] = [];
  for (let z = cobbles.minZ + 0.4; z < cobbles.maxZ; z += 0.8) {
    for (let x = cobbles.minX + 0.4; x < cobbles.maxX; x += 0.8) stones.push({ x: x + uneven(stones.length) * 0.16, z });
  }
  const beds = benches.flatMap(({ x, z }) => [-1.5, 1.5].map((side) => ({ x: x + side, z })));
  root.add(
    copies(box, "#8a8274", stones.map((at) => ({ at: up(at, HEIGHTS.road + 0.02), size: [0.62, 0.04, 0.62] as Vec }))),
    copies(ball, "#3f7a3a", bushes.map((at, i) => ({ at: up(at, 0.6), size: [1.1, 0.9 + uneven(i) * 0.4, 1.1] as Vec }))),
    ...PETALS.map((petal, i) => copies(ball, petal, bushes.filter((_, n) => n % 9 === i * 3).map((at) => ({ at: up(at, 1.35), size: [0.3, 0.24, 0.3] as Vec })))),
    // Lamps, with a basket of flowers on each.
    copies(box, "#1f2a24", lamps.flatMap((at) => [
      { at: up(at, 1.7), size: [0.12, 3.4, 0.12] as Vec },
      { at: up(at, 0.15), size: [0.36, 0.3, 0.36] as Vec },
      { at: up(at, 4.05), size: [0.56, 0.12, 0.56] as Vec },
      { at: up(at, 2.7, 0.3), size: [0.6, 0.06, 0.06] as Vec },
    ])),
    copies(box, "#ffe9a8", lamps.map((at) => ({ at: up(at, 3.7), size: [0.4, 0.6, 0.4] as Vec }))),
    copies(ball, "#4f8f3f", lamps.map((at) => ({ at: up(at, 2.35, 0.5), size: [0.32, 0.24, 0.32] as Vec }))),
    copies(ball, "#e95fa8", lamps.map((at) => ({ at: up(at, 2.52, 0.5), size: [0.26, 0.16, 0.26] as Vec }))),
    copies(box, "#6b4526", benches.flatMap((at) => [
      { at: up(at, 0.5), size: [1.8, 0.1, 0.5] as Vec },
      { at: up(at, 0.9, 0, -0.24), size: [1.8, 0.5, 0.08] as Vec },
      ...[-0.75, 0.75].map((dx) => ({ at: up(at, 0.25, dx), size: [0.1, 0.5, 0.44] as Vec })),
    ])),
    ...PETALS.map((petal, i) => copies(ball, petal, beds.flatMap((at) => [-0.2, 0.2].map((dz, n) => ({ at: up(at, 0.35 + ((i + n) % 2) * 0.12, (i - 1) * 0.3, dz), size: [0.2, 0.18, 0.2] as Vec }))))),
    copies(box, "#a8a294", graves.map((at, i) => ({ at: up(at, 0.45), size: [0.6, 0.9 + uneven(i) * 0.4, 0.16] as Vec }))),
    copies(new THREE.CylinderGeometry(0.32, 0.34, 1, 12), "#c8171e", [{ at: up(letterbox, 0.75), size: [1, 1.5, 1] }, { at: up(letterbox, 1.55), size: [1.12, 0.14, 1.12] }]),
    copies(box, "#1a1a1e", [{ at: up(letterbox, 1.2, 0, 0.31), size: [0.34, 0.06, 0.06] }])
  );
  return root;
};
