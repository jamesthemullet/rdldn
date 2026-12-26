// What goes along the road, and the lights that stop it.
import * as THREE from "three";
import { HIGH_STREET, type Point, type Road } from "./camden";
import { ball, box, copies, makeSign, paint, part, shadow, type Vec } from "./models";
import { merge, type Piece } from "./person-model";
import { canWalk, type Kind, placeOf, SIZES, type Traffic, type Vehicle } from "./traffic";

const tyre = new THREE.CylinderGeometry(0.34, 0.34, 0.22, 10).rotateX(Math.PI / 2);
const barrel = new THREE.CylinderGeometry(1, 1, 1, 12).rotateZ(Math.PI / 2);
const wheel = new THREE.TorusGeometry(0.34, 0.05, 5, 12);
const RUBBER = paint("#1f1f24");
const GLASS = paint("#a9c8d6");
const CAR_COLOURS = ["#b5342c", "#2f5a9a", "#d8d8d2", "#3f4248", "#d9a441", "#3f7a55"];

// Everything is built pointing east, along x.
const wheels = (kind: Kind) => {
  const { length, width } = SIZES[kind];
  const at = length / 2 - 0.75;
  return [-at, at].flatMap((x) => [-1, 1].map((side) => part(tyre, RUBBER, [x, 0.34, (side * width) / 2 - side * 0.08])));
};
const lamps = (kind: Kind) => {
  const { length, width } = SIZES[kind];
  return [-1, 1].flatMap((side) => [
    part(box, paint("#fff3b0"), [length / 2, 0.7, side * (width / 2 - 0.25)], [0.08, 0.2, 0.3]),
    part(box, paint("#c0281f"), [-length / 2, 0.7, side * (width / 2 - 0.25)], [0.08, 0.2, 0.3]),
  ]);
};
const saloon = (kind: Kind, colour: string, roof: number) => {
  const { length, width } = SIZES[kind];
  return [
    part(box, paint(colour), [0, 0.7, 0], [length, 0.6, width]),
    part(box, GLASS, [-0.2, 1.2, 0], [length * 0.55, roof, width - 0.14]),
    part(box, paint(colour), [-0.2, 1.24 + roof / 2, 0], [length * 0.5, 0.1, width - 0.1]),
    ...wheels(kind),
    ...lamps(kind),
  ];
};

const BUILD: Record<Kind, (id: number) => Piece[]> = {
  car: (id) => saloon("car", CAR_COLOURS[id % CAR_COLOURS.length], 0.5),
  cab: () => [...saloon("cab", "#18181c", 0.65), part(box, paint("#f0b13e"), [0.1, 1.72, 0], [0.3, 0.14, 0.6])],
  van: () => [
    part(box, paint("#f1f1ec"), [-0.5, 1.2, 0], [3.4, 1.6, 1.6]),
    part(box, paint("#f1f1ec"), [1.7, 0.85, 0], [1, 0.9, 1.6]),
    part(box, GLASS, [1.45, 1.5, 0], [0.6, 0.5, 1.4]),
    ...wheels("van"),
    ...lamps("van"),
  ],
  lorry: () => [
    part(box, paint("#7a8f5a"), [-0.9, 1.6, 0], [4.8, 2.2, 1.6]),
    part(box, paint("#d9772b"), [2.45, 1.2, 0], [1.5, 1.6, 1.6]),
    part(box, GLASS, [3.2, 1.55, 0], [0.06, 0.6, 1.3]),
    ...wheels("lorry"),
    ...lamps("lorry"),
  ],
  bus: () => {
    const { length, width } = SIZES.bus;
    const red = paint("#c8201c");
    return [
      part(box, red, [0, 1.75, 0], [length, 2.9, width]),
      ...[1.35, 2.6].map((y) => part(box, GLASS, [0, y, 0], [length - 0.5, 0.6, width + 0.06])),
      part(box, GLASS, [length / 2, 1.5, 0], [0.06, 0.8, width - 0.3]),
      ...wheels("bus"),
      ...lamps("bus"),
    ];
  },
  cyclist: () => {
    const skin = paint("#c98d62");
    const lycra = paint("#e0e62a");
    return [
      part(wheel, RUBBER, [-0.5, 0.38, 0]),
      part(wheel, RUBBER, [0.5, 0.38, 0]),
      part(box, paint("#3a7ad0"), [0, 0.65, 0], [0.95, 0.1, 0.08]),
      part(box, paint("#26262c"), [-0.1, 0.85, 0], [0.24, 0.6, 0.34]),
      part(box, lycra, [0.05, 1.35, 0], [0.4, 0.7, 0.44]),
      part(box, lycra, [0.35, 1.3, 0], [0.5, 0.12, 0.5]),
      part(ball, skin, [0.2, 1.9, 0], [0.25, 0.27, 0.25]),
      part(ball, paint("#f4efe4"), [0.17, 2.04, 0], [0.3, 0.18, 0.27]),
    ];
  },
  tanker: () => [
    part(barrel, paint("#7a3e1d"), [-0.8, 1.5, 0], [4.9, 0.85, 0.8]),
    part(box, paint("#f0b13e"), [2.5, 1.2, 0], [1.4, 1.6, 1.6]),
    part(box, GLASS, [3.2, 1.55, 0], [0.06, 0.6, 1.3]),
    ...wheels("tanker"),
    ...lamps("tanker"),
  ],
};

const makeVehicle = ({ kind, id, direction }: Vehicle, { isNorthbound }: Road) => {
  const root = new THREE.Group();
  // One shape each, because there can be a lot of them about.
  const body = merge(BUILD[kind](id));
  body.rotation.y = direction === 1 ? 0 : Math.PI;
  const { length, width } = SIZES[kind];
  const under = shadow(1);
  under.scale.set(length / 2 + 0.2, 1, width / 2 + 0.25);
  root.add(under, body);
  // Always going north, and nothing with a sign on it goes that way.
  if (isNorthbound) {
    body.rotation.y = Math.PI / 2;
    under.rotation.y = Math.PI / 2;
  }
  if (kind === "tanker") {
    // Always on the side that faces the camera.
    const sign = makeSign("GRAVY", 3.4);
    sign.position.set(-0.8 * direction, 1.8, 0.95);
    root.add(sign);
  }
  return { root, body };
};

/** Black and white, with a light at each end. */
const makeCrossings = ({ minZ, maxZ, crossings, isNorthbound, flow }: Road) => {
  const root = new THREE.Group();
  // The lights are already there, on the roads it crosses. Some roads don't have any.
  if (isNorthbound || crossings.length === 0) return { root, show: () => {} };
  const stripes = crossings.flatMap(({ x, halfWidth }) => {
    const across = halfWidth - 0.6;
    const count = Math.floor((across * 2) / 1);
    return Array.from({ length: count }, (_, i) => ({
      at: [x - across + (i + 0.5) * ((across * 2) / count), 0.042, (minZ + maxZ) / 2] as Vec,
      size: [0.5, 0.02, maxZ - minZ - 0.3] as Vec,
    }))
      // The buses go through the middle of the ones on the High Street.
      .filter(({ at }) => Math.abs(at[0]) > HIGH_STREET.maxZ + 0.3);
  });
  // And the ones for getting over the High Street, either side of this road.
  const middle = (minZ + maxZ) / 2;
  if (!flow) for (const z of [-2.6, -2.1, 2.1, 2.6]) stripes.push({ at: [0, 0.042, middle + z], size: [3.3, 0.02, 0.26] });
  const red = new THREE.MeshBasicMaterial({ color: "#ff3b2f" });
  const green = new THREE.MeshBasicMaterial({ color: "#35e06a" });
  root.add(copies(box, "#f4f4f0", stripes));
  for (const { x, halfWidth } of crossings) {
    for (const [dx, z] of [[-halfWidth, minZ - 0.35], [halfWidth, maxZ + 0.35]]) {
      root.add(
        part(box, RUBBER, [x + dx, 1.1, z], [0.12, 2.2, 0.12]),
        part(box, RUBBER, [x + dx, 2.4, z], [0.4, 0.95, 0.3]),
        part(box, red, [x + dx, 2.62, z + 0.12], [0.26, 0.3, 0.14]),
        part(box, green, [x + dx, 2.2, z + 0.12], [0.26, 0.3, 0.14])
      );
    }
  }
  const show = (isGreen: boolean) => {
    red.color.set(isGreen ? "#4a1512" : "#ff3b2f");
    green.color.set(isGreen ? "#35e06a" : "#123d20");
  };
  return { root, show };
};

/** One of the ones on the pavement, pointing south. */
export const makePavementCyclist = () => {
  const root = new THREE.Group();
  const body = merge(BUILD.cyclist(0));
  body.rotation.y = -Math.PI / 2;
  root.add(shadow(0.7), body);
  return root;
};

export const makeTraffic = (road: Road) => {
  const root = new THREE.Group();
  const crossings = makeCrossings(road);
  root.add(crossings.root);
  const models = new Map<number, ReturnType<typeof makeVehicle>>();
  const draw = (traffic: Traffic, isInView: (at: Point) => boolean) => {
    crossings.show(canWalk(traffic));
    const here = new Set(traffic.vehicles.map(({ id }) => id));
    for (const [id, model] of models) {
      if (here.has(id)) continue;
      root.remove(model.root);
      model.body.geometry.dispose();
      models.delete(id);
    }
    for (const vehicle of traffic.vehicles) {
      let model = models.get(vehicle.id);
      if (!model) {
        model = makeVehicle(vehicle, road);
        models.set(vehicle.id, model);
        root.add(model.root);
      }
      const at = placeOf(traffic, vehicle);
      model.root.visible = isInView(at);
      model.root.position.set(at.x, 0, at.z);
    }
  };
  return { root, draw };
};
