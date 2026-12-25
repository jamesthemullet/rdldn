// The railway over the High Street: brick arches, a steel bridge, a tunnel and a train.
import * as THREE from "three";
import { type Building, RAILWAY, RAILWAY_PIERS, RAILWAY_TUNNEL } from "./camden";
import { type BuildingModel, box, makeSign, paint, part } from "./models";
import { merge } from "./person-model";
import { CARRIAGE, CARRIAGES, carriagesAt } from "./railway";

const { z, d, h, maxX } = RAILWAY;
const BRICK = "#8a5a44";
const STEEL = "#2f7a8c";
const GRAVEL = "#55575d";
const ARCH_TOP = 4.2;
const TUNNEL = { ...RAILWAY_TUNNEL, h: 8 };
/** The line in stretches, so that only the ones near him are drawn and only the one in his way goes see-through. */
const JOINS = [-42, -24.3, -6.2, 6.2, 24.3, 42.5, maxX];

const makeTrack = (w: number, steel: THREE.Material, gravel: THREE.Material) => [
  part(box, gravel, [0, h, 0], [w, 0.12, d]),
  ...[-0.35, 0.35].map((side) => part(box, steel, [0, h + 0.1, side], [w, 0.08, 0.08])),
];
const stretch = (from: number, to: number) => {
  const building: Building = { x: (from + to) / 2, z, w: to - from, d, h, wall: BRICK, roof: GRAVEL };
  const group = new THREE.Group();
  group.position.set(building.x, 0, z);
  return { building, group };
};

const makeArches = (from: number, to: number): BuildingModel => {
  const { building, group } = stretch(from, to);
  const piers = RAILWAY_PIERS.filter(({ x }) => x >= from && x <= to).sort((a, b) => a.x - b.x);
  const wall = new THREE.Shape();
  const at = (x: number) => x - building.x;
  wall.moveTo(at(from), 0);
  // Along the ground, going up and over at every gap between two piers.
  const gaps = [{ x: from, w: 0 }, ...piers.filter(({ x }) => x > from && x < to), { x: to, w: 0 }];
  gaps.slice(1).forEach((pier, i) => {
    const start = at(gaps[i].x + (gaps[i].w || 1) / 2);
    const end = at(pier.x - (pier.w || 1) / 2);
    const r = (end - start) / 2;
    wall.lineTo(start, 0);
    wall.lineTo(start, ARCH_TOP - r);
    wall.absarc(start + r, ARCH_TOP - r, r, Math.PI, 0, true);
    wall.lineTo(end, 0);
  });
  wall.lineTo(at(to), 0);
  wall.lineTo(at(to), h - 0.06);
  wall.lineTo(at(from), h - 0.06);
  const brick = paint(BRICK);
  const steel = paint("#c9ccd2");
  const roof = paint(GRAVEL);
  // The walls stick up a bit either side of the track.
  const front = new THREE.ExtrudeGeometry(wall, { depth: d - 0.3, bevelEnabled: false, curveSegments: 6 });
  const arches = part(front, brick, [0, 0, -d / 2 + 0.15]);
  const sides = [-1, 1].map((side) => part(box, brick, [0, h + 0.1, (side * (d - 0.15)) / 2], [building.w, 0.7, 0.15]));
  group.add(arches, ...sides, ...makeTrack(building.w, steel, roof));
  return { building, group, materials: [brick, steel, roof], roof };
};

const makeBridge = (from: number, to: number): BuildingModel => {
  const { building, group } = stretch(from, to);
  const steel = paint(STEEL);
  const rail = paint("#c9ccd2");
  const roof = paint(GRAVEL);
  const brick = paint(BRICK);
  const sign = makeSign("CAMDEN LOCK", 8);
  sign.position.set(0, h - 0.15, d / 2 + 0.4);
  const legs = [from, to].map((x) => part(box, brick, [x - building.x, (h + 0.5) / 2, 0], [0.8, h + 0.5, d + 0.1]));
  // Girders, with ribs, like something that has been painted forty times.
  const girders = [-1, 1].map((side) => part(box, steel, [0, h - 0.1, (side * d) / 2], [building.w, 1.4, 0.16]));
  const ribs = [-1, 1].flatMap((side) =>
    [-5, -4.2, 4.2, 5].map((x) => part(box, steel, [x, h - 0.1, (side * (d + 0.2)) / 2], [0.14, 1.5, 0.12]))
  );
  group.add(...legs, ...girders, ...ribs, ...makeTrack(building.w, rail, roof), sign);
  return { building, group, materials: [steel, rail, roof, brick, sign.material], roof };
};

/** Under Primrose Hill, where the line really does go. */
const makeTunnel = (): BuildingModel => {
  const building: Building = { ...TUNNEL, wall: BRICK, roof: "#5f8f4a" };
  const group = new THREE.Group();
  group.position.set(building.x, 0, z);
  const brick = paint(BRICK);
  const dark = paint("#17120f");
  const roof = paint(building.roof);
  const mouth = TUNNEL.w / 2;
  group.add(
    part(box, brick, [0, TUNNEL.h / 2, 0], [TUNNEL.w, TUNNEL.h, TUNNEL.d]),
    part(box, roof, [0, TUNNEL.h + 0.2, 0], [TUNNEL.w + 0.3, 0.5, TUNNEL.d + 0.3]),
    part(box, dark, [mouth, h + 1.1, 0], [0.06, 2.2, 1.7])
  );
  return { building, group, materials: [brick, dark, roof], roof };
};

export const makeRailway = (): BuildingModel[] => [
  makeTunnel(),
  ...JOINS.slice(1).map((to, i) => (to === 6.2 ? makeBridge(JOINS[i], to) : makeArches(JOINS[i], to))),
];

/** Orange and white, like the Overground. */
export const makeTrain = () => {
  const root = new THREE.Group();
  const orange = paint("#ee7b22");
  const black = paint("#26262c");
  const pieces = [
    part(box, paint("#f4f1ea"), [0, 0.95, 0], [CARRIAGE - 0.2, 1.3, 1.2]),
    part(box, orange, [0, 0.5, 0], [CARRIAGE - 0.18, 0.3, 1.24]),
    part(box, black, [0, 1.15, 0], [CARRIAGE - 0.8, 0.45, 1.26]),
    part(box, paint("#8a8d94"), [0, 1.65, 0], [CARRIAGE - 0.4, 0.12, 1.1]),
    part(box, black, [0, 0.22, 0], [CARRIAGE - 1.2, 0.3, 0.9]),
    ...[-1.9, 0, 1.9].map((x) => part(box, orange, [x, 0.95, 0], [0.7, 1.05, 1.28])),
  ];
  const carriages = Array.from({ length: CARRIAGES }, () => {
    const carriage = merge(pieces);
    root.add(carriage);
    return carriage;
  });
  root.position.set(0, h + 0.1, z);
  return {
    root,
    draw: (seconds: number) => {
      const at = carriagesAt(seconds);
      carriages.forEach((carriage, i) => {
        carriage.visible = i < at.length;
        carriage.position.x = at[i] ?? 0;
      });
    },
  };
};
