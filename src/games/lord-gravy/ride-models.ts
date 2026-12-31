// What goes past on the way to Harrow, and the train that he sticks out of. The rules are in ride.ts.
import * as THREE from "three";
import { box, copies, flat, makeSign, paint, part, type Vec } from "./models";
import { merge } from "./person-model";
import { isInTunnel, LINE_LENGTH, type Ride, rideAt, TUNNEL } from "./ride";

const CARRIAGE = 9.6;
const FLOOR = 0.9;
/** Up through the roof, or down out of the way of the tunnel. */
const HEAD_OUT = 2.5;
const HEAD_IN = 0.5;
const WALLS = ["#b5604a", "#d8cba0", "#c98a6a", "#e4ddcf"];
const every = (from: number, to: number, gap: number) => Array.from({ length: Math.floor((to - from) / gap) + 1 }, (_, i) => -(from + i * gap));

const makeCarriages = () => {
  const root = new THREE.Group();
  const black = paint("#26262c");
  const pieces = [
    part(box, paint("#eef0f2"), [0, FLOOR + 1.1, 0], [CARRIAGE - 0.3, 2.1, 2.3]),
    part(box, paint("#24408a"), [0, FLOOR + 0.25, 0], [CARRIAGE - 0.28, 0.4, 2.34]),
    part(box, black, [0, FLOOR + 1.45, 0], [CARRIAGE - 1, 0.8, 2.36]),
    part(box, paint("#b8bcc4"), [0, FLOOR + 2.2, 0], [CARRIAGE - 0.5, 0.16, 2]),
    part(box, black, [0, 0.55, 0], [CARRIAGE - 1.6, 0.5, 1.7]),
    ...[-3.3, 0, 3.3].map((x) => part(box, paint("#d2272f"), [x, FLOOR + 1.1, 0], [1.3, 1.9, 2.4])),
  ];
  // He's in the middle one.
  for (const x of [-CARRIAGE, 0, CARRIAGE]) {
    const carriage = merge(pieces);
    carriage.position.x = x;
    root.add(carriage);
  }
  // The hatch, which wasn't open when he got on.
  const lid = part(box, paint("#8a8d94"), [0.95, FLOOR + 2.6, 0], [0.1, 0.9, 1.1]);
  root.add(lid);
  return root;
};

const makePlatform = (name: string, west: number, length: number) => {
  const sign = makeSign(name, 7);
  sign.position.set(-west, 3.2, -7.4);
  return [
    part(box, paint("#c9c3b6"), [-west, 0.45, -7.2], [length, 0.9, 4]),
    part(box, paint("#f0d03e"), [-west, 0.92, -5.4], [length, 0.03, 0.25]),
    ...[-1, 1].map((side) => part(box, paint("#5a3a2a"), [-west + side * 3, 1.9, -7.6], [0.2, 2.4, 0.2])),
    sign,
  ];
};

/** Rows of houses, a few colours at a time. */
const makeHouses = (from: number, to: number, gap: number, { w, h, d, z }: { w: number; h: number; d: number; z: number }) => {
  const places = every(from, to, gap);
  const roof = new THREE.CylinderGeometry(0.02, 0.72, 1, 4).rotateY(Math.PI / 4);
  return [
    ...WALLS.map((wall, i) => copies(box, wall, places.filter((_, n) => n % WALLS.length === i).map((x) => ({ at: [x, h / 2, z] as Vec, size: [w, h, d] as Vec })))),
    copies(roof, "#6b4a40", places.map((x) => ({ at: [x, h + 0.9, z] as Vec, size: [w, 1.8, d] as Vec }))),
    copies(box, "#f4efe4", places.flatMap((x) => [-1, 1].map((side) => ({ at: [x + (side * w) / 4, h * 0.6, z + d / 2] as Vec, size: [w / 5, h / 4, 0.08] as Vec })))),
    copies(box, "#5a3016", places.map((x) => ({ at: [x, 0.8, z + d / 2] as Vec, size: [w / 6, 1.6, 0.1] as Vec }))),
  ];
};

const makeTunnel = () => {
  const middle = -(TUNNEL.from + TUNNEL.to) / 2;
  const length = TUNNEL.to - TUNNEL.from;
  return [
    part(box, paint("#8a5a44"), [middle, 2.4, -1.7], [length, 4.8, 7]),
    part(box, paint("#6aa84f"), [middle, 4.95, -1.7], [length + 0.4, 0.4, 7.4]),
    // Going by the graffiti, somebody has been past slower than this.
    part(box, paint("#e95fa8"), [middle - 4, 1.9, 1.84], [3.4, 1, 0.04]),
    part(box, paint("#5ad0e8"), [middle + 5, 2.4, 1.84], [2.4, 0.8, 0.04]),
  ];
};

const makeWembley = () => {
  const white = paint("#f7f7f7");
  return [
    part(new THREE.CylinderGeometry(9, 8, 3.6, 20), paint("#c8ccd2"), [-130, 1.8, -20], [1, 1, 0.7]),
    part(new THREE.CylinderGeometry(9.2, 9.2, 0.5, 20), paint("#a8342c"), [-130, 3.7, -20], [1, 1, 0.7]),
    part(new THREE.TorusGeometry(7, 0.28, 6, 28, Math.PI), white, [-130, 1.6, -15]),
  ];
};

const makeHarrowHill = () => [
  part(new THREE.SphereGeometry(1, 20, 10), paint("#5f9a48"), [-LINE_LENGTH - 2, -2, -21], [22, 6.5, 9]),
  part(box, paint("#a8a294"), [-LINE_LENGTH - 5, 5.2, -19], [3, 2.6, 2]),
  part(box, paint("#a8a294"), [-LINE_LENGTH - 7, 5.8, -19], [1.4, 3.8, 1.4]),
  part(new THREE.ConeGeometry(0.9, 3.4, 6), paint("#5a6a72"), [-LINE_LENGTH - 7, 9.3, -19]),
];

export const makeRide = () => {
  const root = new THREE.Group();
  const [east, west] = [60, -LINE_LENGTH - 60];
  const train = makeCarriages();
  const sleepers = every(-30, LINE_LENGTH + 30, 1.2).flatMap((x) => [0, -3.4].map((z) => ({ at: [x, 0.06, z] as Vec, size: [0.3, 0.08, 2.2] as Vec })));
  const hedge = every(150, 240, 1.9).map((x, i) => ({ at: [x, 0.5, 5.4] as Vec, size: [1.8, 0.8 + (i % 3) * 0.2, 0.9] as Vec }));
  const trees = every(58, 246, 7.3).map((x, i) => ({ x, z: i % 2 === 0 ? -8.4 : -9.2 })).filter(({ x }) => x < -88 || x > -56);
  root.add(
    flat("#b9ad95", -TUNNEL.to, east, -60, 40, 0, 1),
    flat("#7fae5f", west, -TUNNEL.to, -60, 40, 0, 1),
    flat("#7a7468", west, east, -5, 1.8, 0.03),
    copies(box, "#5a4638", sleepers),
    ...[0, -3.4].flatMap((z) => [-0.75, 0.75].map((side) => part(box, paint("#c9ccd2"), [(east + west) / 2, 0.16, z + side], [east - west, 0.1, 0.1]))),
    // It's all wall at Baker Street.
    part(box, paint("#c9a86a"), [6, 2.6, -10], [44, 5.2, 1]),
    ...makePlatform("Baker Street", 0, 32),
    ...makeTunnel(),
    ...makeHouses(56, 104, 4.2, { w: 4, h: 5.4, d: 4, z: -13 }),
    ...makePlatform("Finchley Road", 72, 24),
    ...makeWembley(),
    ...makePlatform("Wembley Park", 112, 14),
    ...makeHouses(158, 238, 8, { w: 6, h: 3.6, d: 5, z: -14 }),
    copies(box, "#3f7a3a", hedge),
    copies(box, "#6b4a30", trees.map(({ x, z }) => ({ at: [x, 0.7, z] as Vec, size: [0.3, 1.4, 0.3] as Vec }))),
    copies(new THREE.IcosahedronGeometry(1, 1), "#4f8f3f", trees.map(({ x, z }) => ({ at: [x, 2.2, z] as Vec, size: [1.2, 1.3, 1.2] as Vec }))),
    ...makePlatform("Harrow-on-the-Hill", LINE_LENGTH, 32),
    ...makeHarrowHill(),
    train
  );
  let head = HEAD_OUT;
  return {
    root,
    /** Moves the train, and returns where his feet are. */
    draw: (ride: Ride, time: number, dt: number) => {
      const at = rideAt(ride);
      const isMoving = ride.seconds > 0.4;
      const rattle = isMoving ? Math.sin(time * 23) * 0.03 : 0;
      train.position.set(-at, rattle, 0);
      head = THREE.MathUtils.damp(head, isInTunnel(at) ? HEAD_IN : HEAD_OUT, 16, dt);
      return { x: -at, y: head + rattle, z: 0 };
    },
  };
};
