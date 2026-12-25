// What makes each pub look like itself from the street. Purely for show, so nothing here sticks out
// far enough to walk into.
import * as THREE from "three";
import type { Building, FrontFeature } from "./camden";
import { ball, box, type Vec } from "./models";
import { makeMesh, merge, type Piece, tube } from "./person-model";

const GLASS = "#ffe9a8";
const slab = (colour: string, at: Vec, size: Vec) => makeMesh(box, colour, at, size);

const BUILD: Record<FrontFeature, (building: Building, trim: string, accent: string) => Piece[]> = {
  /** A flat sign on a bracket, turned to face the street. */
  hangingSign: ({ w, d }, trim, accent) => {
    const x = w / 2 - 0.7;
    return [
      slab(trim, [x, 4.35, d / 2 + 0.35], [0.1, 0.1, 0.7]),
      slab(trim, [x, 3.8, d / 2 + 0.6], [0.95, 1, 0.1]),
      slab(accent, [x, 3.8, d / 2 + 0.66], [0.75, 0.8, 0.06]),
    ];
  },
  baskets: ({ d }) =>
    [-1.95, 1.95].flatMap((x) => [
      makeMesh(ball, "#3f7a35", [x, 2.25, d / 2 + 0.3], [0.36, 0.28, 0.28]),
      ...[-0.2, 0, 0.2].map((dx, i) =>
        makeMesh(ball, ["#e0508a", "#f4efe4", "#c03a5a"][i], [x + dx, 2.36, d / 2 + 0.46], [0.12, 0.12, 0.12])
      ),
    ]),
  /** Railings, and somewhere to sit when it isn't raining. */
  terrace: ({ w, d, h }, trim, accent) => [
    slab(trim, [0, h + 1, d / 2], [w, 0.1, 0.1]),
    ...[-1, 1].map((side) => slab(trim, [(side * w) / 2, h + 1, 0], [0.1, 0.1, d])),
    ...Array.from({ length: 6 }, (_, i) => slab(trim, [(i / 5 - 0.5) * w, h + 0.65, d / 2], [0.1, 0.8, 0.1])),
    ...[-2.6, 0.6].flatMap((x, i) => [
      slab("#e8e2d4", [x, h + 1.1, 1], [0.1, 1.7, 0.1]),
      makeMesh(new THREE.ConeGeometry(1, 1, 8), i ? "#f4efe4" : accent, [x, h + 2.1, 1], [1.3, 0.6, 1.3]),
      slab("#8a5a30", [x, h + 0.75, 1], [1.1, 0.1, 1.1]),
    ]),
  ],
  blackboard: ({ d }) => [
    slab("#8a5a30", [2.1, 0.65, d / 2 + 0.25], [1, 1.3, 0.12]),
    slab("#20242a", [2.1, 0.7, d / 2 + 0.32], [0.82, 1.05, 0.06]),
    ...[0.95, 0.72, 0.5].map((y, i) => slab("#f4efe4", [2.1, y, d / 2 + 0.36], [0.6 - i * 0.12, 0.07, 0.02])),
  ],
  porch: ({ d }, trim) => [
    ...[-1.05, 1.05].map((x) => makeMesh(tube(0.13, 0.16), trim, [x, 1.2, d / 2 + 0.3], [1, 2.4, 1])),
    slab(trim, [0, 2.45, d / 2 + 0.25], [2.7, 0.2, 0.5]),
  ],
  bigWindows: ({ w, d }, trim) =>
    [-1, 1].flatMap((side) => {
      const x = side * (w / 4 + 0.45);
      return [
        slab(trim, [x, 1.3, d / 2 + 0.06], [w / 2 - 1.5, 2, 0.1]),
        slab(GLASS, [x, 1.3, d / 2 + 0.1], [w / 2 - 1.8, 1.7, 0.08]),
        slab(trim, [x, 1.3, d / 2 + 0.15], [0.08, 1.7, 0.04]),
      ];
    }),
  awning: ({ w, d }, _trim, accent) =>
    Array.from({ length: 10 }, (_, i) => {
      const strip = slab(i % 2 ? "#f4efe4" : accent, [(i / 9 - 0.5) * (w - 1), 2.4, d / 2 + 0.35], [(w - 1) / 10, 0.06, 0.8]);
      strip.rotation.x = 0.35;
      return strip;
    }),
  plants: ({ d }) =>
    [-2, 2].flatMap((x) => [
      makeMesh(tube(0.26, 0.2), "#c9552f", [x, 0.25, d / 2 + 0.3], [1, 0.5, 1]),
      ...[-0.5, 0, 0.5].map((lean) => {
        const leaf = makeMesh(ball, "#3f8a45", [x + lean * 0.5, 1, d / 2 + 0.3], [0.12, 0.65, 0.1]);
        leaf.rotation.z = -lean;
        return leaf;
      }),
    ]),
};

/** One shape for the whole frontage, or nothing for a building that hasn't got one. */
export const makeFrontage = (building: Building) => {
  const { w, d, front } = building;
  if (!front) return null;
  const { trim, accent, features } = front;
  return merge(
    [
      slab(trim, [0, 1.25, d / 2 + 0.005], [w, 2.5, 0.05]),
      slab(trim, [0, 2.5, d / 2 + 0.1], [w + 0.1, 0.16, 0.24]),
      ...[-1, 1].map((side) => slab(trim, [side * (w / 2 - 0.15), 1.25, d / 2 + 0.08], [0.3, 2.5, 0.16])),
      slab(accent, [0, 1.05, d / 2 + 0.1], [1.2, 2, 0.06]),
      ...features.flatMap((feature) => BUILD[feature](building, trim, accent)),
    ],
    // Its own, because the front fades out when he walks behind the building.
    new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })
  );
};
