// What makes each pub look like itself from the street. Purely for show, so nothing here sticks out
// far enough to walk into.
import * as THREE from "three";
import type { Building, FrontFeature, Goods } from "./camden";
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
  /** Round, made of glass, and on the roof, where nobody can bump into it. */
  drum: ({ h }, trim) => {
    const drum = new THREE.CylinderGeometry(1, 1, 1, 20);
    return [
      makeMesh(drum, trim, [0, h + 0.5, 0], [3.4, 0.2, 3.4]),
      makeMesh(drum, GLASS, [0, h + 1.4, 0], [3, 1.7, 3]),
      makeMesh(drum, trim, [0, h + 2.3, 0], [3.4, 0.2, 3.4]),
      ...Array.from({ length: 10 }, (_, i) => {
        const at = (i / 10) * Math.PI * 2;
        return slab(trim, [Math.sin(at) * 3, h + 1.4, Math.cos(at) * 3], [0.16, 1.7, 0.16]);
      }),
    ];
  },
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

/** Each window's worth, from the middle of the window at the bottom. */
const GOODS: Record<Goods, (at: Vec) => Piece[]> = {
  sweets: ([x, y, z]) =>
    [0.25, 0.75, 1.25].flatMap((up, row) =>
      [-1.2, -0.6, 0, 0.6, 1.2].map((dx, i) => makeMesh(ball, ["#e23b3b", "#5ad0e8", "#f2d23a", "#e95fa8", "#7ac04a"][(i + row * 2) % 5], [x + dx, y + up, z], [0.22, 0.2, 0.08]))
    ),
  clothes: ([x, y, z]) =>
    [-1, 0, 1].flatMap((dx, i) => [
      makeMesh(ball, "#f0e6d8", [x + dx, y + 1.45, z], [0.16, 0.19, 0.08]),
      slab(["#c03a5a", "#2a4a8a", "#d8a030"][i], [x + dx, y + 0.95, z], [0.5, 0.65, 0.08]),
      slab(["#3a3438", "#d8cba0", "#2f5a4a"][i], [x + dx, y + 0.35, z], [0.36, 0.6, 0.08]),
    ]),
  // Too many of them for the window.
  fridges: ([x, y, z]) =>
    [-1.05, 0, 1.05].flatMap((dx) => [
      slab("#ffffff", [x + dx, y + 0.8, z + 0.12], [0.85, 1.6, 0.4]),
      slab("#a8b0b8", [x + dx, y + 1.05, z + 0.33], [0.85, 0.05, 0.02]),
      slab("#5a626a", [x + dx - 0.3, y + 0.75, z + 0.35], [0.06, 0.4, 0.05]),
    ]),
  phones: ([x, y, z]) =>
    [0.35, 1.1].flatMap((up, row) =>
      [-1.2, -0.6, 0, 0.6, 1.2].map((dx, i) => slab(["#e95fa8", "#26262c", "#5ad0e8", "#f2d23a"][(i + row) % 4], [x + dx, y + up, z], [0.32, 0.55, 0.06]))
    ),
  bags: ([x, y, z]) =>
    [-1, 0, 1].flatMap((dx, i) => {
      const colour = ["#f06a3a", "#3a8a6a", "#8a4ab8"][i];
      return [slab(colour, [x + dx, y + 0.5, z + 0.08], [0.7, 0.95, 0.25]), slab("#5a626a", [x + dx, y + 1.15, z + 0.05], [0.35, 0.35, 0.05])];
    }),
  toys: ([x, y, z]) =>
    [-0.9, 0.9].flatMap((dx) => [
      makeMesh(ball, "#a5673d", [x + dx, y + 0.5, z], [0.45, 0.5, 0.1]),
      makeMesh(ball, "#a5673d", [x + dx, y + 1.2, z], [0.34, 0.34, 0.1]),
      ...[-0.26, 0.26].map((ear) => makeMesh(ball, "#7a4a24", [x + dx + ear, y + 1.48, z], [0.13, 0.13, 0.1])),
    ]),
  shoes: ([x, y, z]) =>
    [0.3, 0.9, 1.5].flatMap((up, row) => [
      slab("#d8d8dc", [x, y + up - 0.12, z], [3, 0.05, 0.1]),
      ...[-1, 0, 1].map((dx, i) => slab(["#e23b3b", "#26262c", "#7ac04a"][(i + row) % 3], [x + dx, y + up, z], [0.6, 0.2, 0.1])),
    ]),
  sale: ([x, y, z]) => [-0.8, 0.8].map((dx, i) => {
    const poster = slab(i ? "#f2d23a" : "#d0202a", [x + dx, y + 0.95, z], [1.3, 1.1, 0.06]);
    poster.rotation.z = i ? -0.12 : 0.1;
    return poster;
  }),
};

/** Nearly all window, as they are when the rent is that high. */
const makeShopFront = ({ w, d }: Building, { colour, goods }: NonNullable<Building["shop"]>): Piece[] => {
  const front = d / 2;
  const glass = w / 2 - 1.2;
  return [
    slab("#e8e4da", [0, 1.25, front + 0.06], [w, 2.5, 0.12]),
    slab(colour, [0, 2.95, front + 0.12], [w + 0.1, 1.05, 0.26]),
    slab("#3a3f48", [0, 1.1, front + 0.13], [1.5, 2.2, 0.06]),
    slab("#cfe8ee", [0, 1.15, front + 0.17], [1.2, 1.9, 0.04]),
    ...[-1, 1].flatMap((side) => {
      const x = side * (w / 4 + 0.35);
      return [slab("#cfe8ee", [x, 1.3, front + 0.13], [glass, 1.95, 0.06]), slab(colour, [x, 0.2, front + 0.15], [glass, 0.25, 0.1]), ...GOODS[goods]([x, 0.35, front + 0.2])];
    }),
  ];
};

const DOORS = ["#1f3a5a", "#7a1f2a", "#1f4a3a", "#26262c", "#c9a23a", "#5a7a8a", "#8a4a6a"];
const WHITE = "#f4f0e6";
/** White downstairs and brick upstairs, with a front door that has its own colour consultant. */
const makeTerrace = ({ x, z, w, d, h }: Building): Piece[] => {
  const front = d / 2;
  const houses = Math.max(1, Math.round(w / 3.3));
  const width = w / houses;
  const sash = (at: number, y: number, wide: number, high: number) => [
    slab(WHITE, [at, y, front + 0.05], [wide + 0.2, high + 0.2, 0.08]),
    slab(GLASS, [at, y, front + 0.1], [wide, high, 0.04]),
    slab(WHITE, [at, y, front + 0.13], [wide, 0.06, 0.03]),
    slab(WHITE, [at, y, front + 0.13], [0.05, high, 0.03]),
  ];
  return [
    slab(WHITE, [0, 1.2, front + 0.01], [w, 2.4, 0.06]),
    slab(WHITE, [0, 2.45, front + 0.06], [w, 0.14, 0.14]),
    slab(WHITE, [0, h - 0.1, front + 0.06], [w, 0.24, 0.16]),
    ...Array.from({ length: houses }, (_, i) => {
      const middle = (i + 0.5) * width - w / 2;
      const door = middle - width / 4;
      const fanlight = makeMesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 12), GLASS, [door, 1.85, front + 0.08], [1, 1, 1]);
      fanlight.rotation.x = Math.PI / 2;
      return [
        fanlight,
        slab(DOORS[Math.abs(Math.round(x + z) + i * 3) % DOORS.length], [door, 0.95, front + 0.1], [0.84, 1.8, 0.08]),
        slab("#d8b45f", [door + 0.26, 0.95, front + 0.15], [0.07, 0.07, 0.04]),
        slab("#d8d3c6", [door, 0.07, front + 0.25], [1.1, 0.14, 0.4]),
        ...sash(middle + width / 4, 1.35, 0.8, 1.2),
        ...[-1, 1].flatMap((side) => [...sash(middle + (side * width) / 4, 3.45, 0.7, 1.35), ...sash(middle + (side * width) / 4, 5.15, 0.7, 0.85)]),
        // The railings, and a rail along the top of them.
        slab("#1a1a1e", [middle + width / 4, 0.8, front + 0.42], [width / 2 - 0.1, 0.06, 0.05]),
        ...[0, 1, 2, 3].map((bar) => slab("#1a1a1e", [middle + 0.12 + (bar * (width / 2 - 0.24)) / 3, 0.42, front + 0.42], [0.05, 0.84, 0.05])),
      ];
    }).flat(),
  ];
};

/** One shape for the whole frontage, or nothing for a building that hasn't got one. */
export const makeFrontage = (building: Building) => {
  const { w, d, front, shop, isTerrace } = building;
  // Its own, because the front fades out when he walks behind the building.
  const material = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  if (shop && !shop.isOnRoof) return merge(makeShopFront(building, shop), material);
  if (isTerrace) return merge(makeTerrace(building), material);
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
    material
  );
};
