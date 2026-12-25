// The enormous things stuck to the front of Camden's shops, and the railway bridge.
import * as THREE from "three";
import { RAILWAY_BRIDGE, type StuckOn } from "./camden";
import { ball, box, makeSign, paint, part, type Vec } from "./models";

const spike = new THREE.ConeGeometry(1, 1, 5);

/** Each is about two and a half metres tall, standing on y = 0 and facing south. */
const THINGS: Record<StuckOn, () => THREE.Mesh<THREE.BufferGeometry, THREE.Material>[]> = {
  boot: () => {
    const leather = paint("#8c1c13");
    const sole = paint("#f0c64a");
    const laces = [0.9, 1.3, 1.7].map((y) => part(box, sole, [0, y, 0.5], [0.7, 0.1, 0.1]));
    return [
      part(box, sole, [0, 0.12, 0.35], [1.3, 0.24, 2.1]),
      part(box, leather, [0, 0.55, 0.45], [1.15, 0.65, 1.8]),
      part(box, leather, [0, 1.5, -0.05], [1.1, 1.7, 1]),
      ...laces,
    ];
  },
  jeans: () => {
    const denim = paint("#3a62a8");
    const legs = [-0.5, 0.5].map((x) => {
      const leg = part(box, denim, [x, 0.9, 0.2], [0.8, 1.8, 0.6]);
      leg.rotation.z = x * 0.25;
      return leg;
    });
    return [
      ...legs,
      part(box, denim, [0, 2, 0.2], [1.6, 0.7, 0.65]),
      part(box, paint("#6b4526"), [0, 2.35, 0.2], [1.7, 0.16, 0.7]),
      part(ball, paint("#f0b13e"), [0, 2.35, 0.58], [0.13, 0.13, 0.08]),
    ];
  },
  dragon: () => {
    const scales = paint("#2f8a4a");
    const fire = paint("#f07a2a");
    // Curling along the wall, tail first.
    const body = Array.from({ length: 8 }, (_, i) => {
      const fat = 0.25 + i * 0.045;
      return part(ball, scales, [-2.6 + i * 0.6, 0.9 + Math.sin(i * 1.1) * 0.45, 0.2], [0.42, fat, fat]);
    });
    const wings = [-0.6, 0.6].map((x) => {
      const wing = part(spike, fire, [x, 2, 0], [0.7, 1.7, 0.12]);
      wing.rotation.z = -x * 0.6;
      return wing;
    });
    const eyes = [-0.18, 0.18].map((x) => part(ball, paint("#f4e02e"), [2.3 + x, 1.75, 0.75], [0.1, 0.12, 0.08]));
    return [
      ...body,
      ...wings,
      part(ball, scales, [2.3, 1.5, 0.35], [0.6, 0.5, 0.55]),
      part(box, scales, [2.3, 1.35, 0.85], [0.5, 0.3, 0.6]),
      ...eyes,
    ];
  },
};

export const makeStuckOn = (thing: StuckOn, at: Vec) => {
  const root = new THREE.Group();
  root.position.set(...at);
  const meshes = THINGS[thing]();
  root.add(...meshes);
  return { root, materials: [...new Set(meshes.map(({ material }) => material))] };
};

/** Goes over the High Street just past the canal. The trains are delayed. */
export const makeRailwayBridge = () => {
  const { x, z, w, d, h, wall, roof: top } = RAILWAY_BRIDGE;
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  const steel = paint(wall);
  const roof = paint(top);
  const brick = paint("#8a5a44");
  const sign = makeSign("CAMDEN LOCK", 8);
  sign.position.set(0, h - 0.55, d / 2 + 0.35);
  group.add(
    part(box, steel, [0, h - 0.6, 0], [w, 1.2, d]),
    part(box, roof, [0, h + 0.06, 0], [w + 0.2, 0.14, d + 0.2]),
    ...[-6.2, 6.2].map((side) => part(box, brick, [side, (h - 1.2) / 2, 0], [0.8, h - 1.2, 1.2])),
    sign
  );
  const materials: THREE.Material[] = [steel, roof, brick, sign.material];
  return { building: RAILWAY_BRIDGE, group, materials, roof };
};
