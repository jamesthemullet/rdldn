// The canal from Camden to King's Cross and whatever is in it, and the odd bits of King's Cross that aren't just buildings.
import * as THREE from "three";
import type { Block, Point } from "./camden";
import { TUNNEL_EXIT } from "./islington";
import { BOAT_MAN, CAR_PARK, FOUNTAINS, MICROPHONE, PLATFORM, TUNNEL_MOUTH } from "./kings-cross";
import { CANAL_BRIDGES, CANAL_WATER, TOWPATH } from "./london";
import { ball, box, flat, HEIGHTS, makeSign, paint, part, type Vec } from "./models";
import { HAIR, passerBy, SKIN } from "./people";
import { makePerson } from "./person-model";

const WATER = "#2f7f8c";
const SURFACE = HEIGHTS.road + 0.03;
/** Camden's stretch of it, as far as the lock, is further down. */
export const waterHeight = ({ x }: Point) => (x < 84 ? -0.6 : SURFACE);
const cone = new THREE.ConeGeometry(1, 1, 4).rotateY(Math.PI / 4);
const drum = new THREE.CylinderGeometry(1, 1, 1, 12);

const BOATS: (Point & { name: string; colour: string; isTurned?: boolean })[] = [
  { x: 74, z: -0.9, name: "Unsinkable II", colour: "#b5342c" },
  { x: 101, z: -0.6, name: "The Gravy Boat", colour: "#6b431f" },
  { x: 117, z: -0.9, name: "Dun Commutin’", colour: "#2f6b45" },
  { x: 137.4, z: 20, name: "", colour: "#3a5a9a", isTurned: true },
  { x: 163, z: 33, name: "Ship Happens", colour: "#8a4a8a" },
  { x: 196, z: 33, name: "Second Mortgage", colour: "#c9a23a" },
  { x: 341, z: 46, name: "Sir Sails-a-Lot", colour: "#2f6b7a" },
  { x: 372, z: 46, name: "No Fixed Aboat", colour: "#a8433f" },
];
const makeBoat = ({ x, z, name, colour, isTurned }: (typeof BOATS)[number], i: number) => {
  const root = new THREE.Group();
  root.position.set(x, SURFACE, z);
  if (isTurned) root.rotation.y = Math.PI / 2;
  root.add(
    part(box, paint("#26201c"), [0, 0.3, 0], [10, 0.6, 2.2]),
    part(box, paint(colour), [0.6, 0.95, 0], [7, 0.9, 1.7]),
    part(box, paint("#e8dcc0"), [0.6, 1.45, 0], [7.2, 0.12, 1.9]),
    ...[-1.6, 0.6, 2.8].map((along) => part(drum, paint("#f4d98a"), [along, 1, 0.86], [0.28, 0.05, 0.28])).map((window) => {
      window.rotation.x = Math.PI / 2;
      return window;
    }),
    part(drum, paint("#26262c"), [-1.8, 1.9, 0], [0.14, 0.9, 0.14]),
    // Everybody who lives on a boat has these.
    ...[1.6, 2.4, 3.2].map((along, j) => part(ball, paint(["#d2372f", "#e8c84a", "#e95fa8"][(i + j) % 3]), [along, 1.68, 0], [0.24, 0.24, 0.24]))
  );
  if (name) {
    const sign = makeSign(name, 5);
    sign.position.set(0.6, 1.9, 0.9);
    root.add(sign);
  }
  return root;
};

const makeDuck = (isBrown: boolean) => {
  const duck = new THREE.Group();
  const body = paint(isBrown ? "#8a6a48" : "#b8bcc0");
  duck.add(
    part(ball, body, [0, 0.16, 0], [0.24, 0.17, 0.38]),
    part(ball, paint(isBrown ? "#7a5a3a" : "#1f6a4a"), [0, 0.42, 0.28], [0.14, 0.15, 0.15]),
    part(box, paint("#e8a02a"), [0, 0.4, 0.48], [0.12, 0.05, 0.16])
  );
  return duck;
};
/** Where each family swims, up and down. */
const DUCKS = [
  { x: 56, z: 1.2, far: 6, along: "x" },
  { x: 88, z: 1.4, far: 5, along: "x" },
  { x: 126, z: 0.6, far: 6, along: "x" },
  { x: 136, z: 30, far: 3, along: "z" },
  { x: 184, z: 35.4, far: 5, along: "x" },
  { x: 211, z: 34.6, far: 6, along: "x" },
  { x: 356, z: 47.6, far: 6, along: "x" },
] as const;
const FAMILY = 4;

/** Where the level changes, and somebody is always taking a photo of somebody else working. */
const makeLock = () => {
  const lock = new THREE.Group();
  lock.position.set(84, 0, 0);
  const wood = paint("#26262c");
  const white = paint("#f4efe4");
  lock.add(
    part(box, wood, [0, 0.1, 0], [0.5, 1.5, 6]),
    ...[-1, 1].flatMap((side) => [part(box, wood, [side * 0.9, 1, side * 1.9], [0.3, 0.3, 3.6]), part(box, white, [side * 0.9, 1, side * 3.3], [0.34, 0.34, 0.9])])
  );
  return lock;
};

const makeBridges = () =>
  CANAL_BRIDGES.flatMap(({ minX, maxX, minZ, maxZ, isRoad }) => {
    const middle = (minX + maxX) / 2;
    const deck = flat(isRoad ? "#cfc3aa" : "#b8925e", minX, maxX, minZ - 0.3, maxZ + 0.3, SURFACE + 0.04);
    const rails = [minX, maxX].map((x) => part(box, paint(isRoad ? "#8a5a44" : "#3a3a42"), [x, 0.5, (minZ + maxZ) / 2], [0.3, 1, maxZ - minZ + 0.6]));
    return [deck, ...(isRoad ? [flat("#5a5a62", middle - 2, middle + 2, minZ - 0.3, maxZ + 0.3, SURFACE + 0.06)] : []), ...rails];
  });

/** The way is which side the water is on. */
const makeTunnel = ({ x, z, w, d }: Block, way: 1 | -1) => {
  const tunnel = new THREE.Group();
  tunnel.position.set(x, 0, z);
  const mouth = part(drum, paint("#17120f"), [way * (w / 2 + 0.02), 0.2, 0], [2.6, 0.1, 2.6]);
  mouth.rotation.z = Math.PI / 2;
  tunnel.add(part(box, paint("#8a5a44"), [0, 2, 0], [w, 4, d]), part(box, paint("#5f8f4a"), [0, 4.2, 0], [w + 0.4, 0.5, d + 0.4]), mouth);
  return tunnel;
};

/** On top of St Pancras, and on the front of King's Cross. */
const makeStations = () => {
  const root = new THREE.Group();
  const slate = paint("#4a5560");
  const brick = paint("#b5502f");
  const face = paint("#f7f3ea");
  const hand = paint("#26262c");
  const clock = ([x, y, z]: Vec, size: number) => {
    const dial = part(drum, face, [x, y, z], [size, 0.1, size]);
    dial.rotation.x = Math.PI / 2;
    return [dial, part(box, hand, [x, y + size * 0.3, z + 0.08], [0.08, size * 0.6, 0.04]), part(box, hand, [x + size * 0.2, y, z + 0.08], [size * 0.4, 0.08, 0.04])];
  };
  for (const [x, z, high] of [[142.3, 88.6, 3.5], [149.7, 88.6, 5], [142.3, 75.4, 2.5], [149.7, 75.4, 2.5]]) {
    root.add(part(box, brick, [x, 9 + high / 2, z], [2, high, 2]), part(cone, slate, [x, 9 + high + 1.4, z], [1.6, 2.8, 1.6]));
  }
  root.add(...clock([149.7, 12.6, 89.66], 0.8));
  // Two big arches of glass, with the clock in the middle.
  const glass = paint("#6a8a9a");
  for (const x of [163.1, 167.5]) {
    const arch = part(drum, glass, [x, 3.8, 90.04], [1.8, 0.1, 1.8]);
    arch.rotation.x = Math.PI / 2;
    root.add(arch);
  }
  root.add(part(box, paint("#d8bf8a"), [165.3, 7.2, 89], [2, 2.6, 1.8]), ...clock([165.3, 7.5, 89.96], 0.7));
  return root;
};

/** Half a trolley. The other half is on a train to Scotland. */
const makeTrolley = () => {
  const trolley = new THREE.Group();
  trolley.position.set(PLATFORM.x + 0.9, 0, PLATFORM.z - 0.8);
  const steel = paint("#9aa0a8");
  trolley.add(
    part(box, steel, [0, 0.4, 0], [1, 0.08, 0.8]),
    part(box, steel, [-0.5, 0.8, 0], [0.08, 0.9, 0.8]),
    part(box, paint("#7a4a2a"), [0.05, 0.7, 0], [0.8, 0.5, 0.7]),
    part(box, paint("#8a2f2a"), [0.1, 1.1, 0], [0.6, 0.3, 0.5]),
    part(ball, paint("#f4efe4"), [0.1, 1.45, 0], [0.18, 0.24, 0.18])
  );
  return trolley;
};

/** The departures board that the announcer reads from, and what he should be reading it into. */
const makeDepartures = () => {
  const board = new THREE.Group();
  board.position.set(MICROPHONE.x, 0, MICROPHONE.z - 1.4);
  const steel = paint("#5a5e66");
  const screen = part(box, paint("#14110c"), [0, 2.5, 0], [1.9, 1.3, 0.14]);
  const letters = paint("#ffb52e");
  board.add(
    ...[-0.8, 0.8].map((x) => part(box, steel, [x, 1, 0], [0.1, 2, 0.1])),
    screen,
    ...[0.42, 0.14, -0.14, -0.42].flatMap((y, i) => [
      part(box, letters, [-0.3, 2.5 + y, 0.08], [0.7 + (i % 2) * 0.25, 0.12, 0.02]),
      part(box, letters, [0.7, 2.5 + y, 0.08], [0.12, 0.12, 0.02]),
    ]),
    part(box, steel, [0, 0.6, 0.5], [0.05, 1.2, 0.05]),
    part(ball, paint("#26262c"), [0, 1.25, 0.5], [0.11, 0.14, 0.11])
  );
  return board;
};

export const makeCanal = () => {
  const root = new THREE.Group();
  const still = new THREE.Group();
  still.add(
    ...TOWPATH.map(({ minX, maxX, minZ, maxZ }) => flat("#b39c74", Math.max(44, minX), Math.min(140, maxX), minZ, maxZ, HEIGHTS.crossRoad)),
    flat("#b39c74", 140, 223, 37, 43, HEIGHTS.crossRoad),
    flat("#b39c74", 320, 385, 38, 44, HEIGHTS.crossRoad),
    // Camden has already done it as far as the lock.
    ...CANAL_WATER.map(({ minX, maxX, minZ, maxZ }) => flat(WATER, Math.max(84, minX), maxX, minZ, maxZ, SURFACE)),
    // The edge, painted white by somebody who has seen what happens.
    ...[[44, 134, 3.1, 3.4], [134, 134.3, 3.1, 36.9], [134, 223, 36.9, 37.2], [320, 400, 43.8, 44.1]].map(([minX, maxX, minZ, maxZ]) => flat("#e8e2d4", minX, maxX, minZ, maxZ, SURFACE + 0.02)),
    flat("#c9c2b4", FOUNTAINS.minX, FOUNTAINS.maxX, FOUNTAINS.minZ, FOUNTAINS.maxZ, HEIGHTS.road),
    // The way into the car park.
    part(box, paint("#17120f"), [CAR_PARK.x - CAR_PARK.w / 2 - 0.02, 1.6, 18.8], [0.1, 3.2, 3.8]),
    ...makeBridges(),
    makeLock(),
    makeTunnel(TUNNEL_MOUTH, -1),
    makeTunnel(TUNNEL_EXIT, 1),
    makeStations(),
    makeTrolley(),
    makeDepartures()
  );
  still.updateMatrixWorld(true);
  still.traverse((thing) => {
    thing.matrixAutoUpdate = false;
  });
  const boats = BOATS.map(makeBoat);
  const captain = makePerson(passerBy(SKIN.pale, ["long", HAIR.grey], "#3a5a4a", "#5a4a3a", { beard: true, headwear: { style: "cap", colour: "#24344f" } })).root;
  captain.position.set(BOAT_MAN.x - 4.2, 0.6, -0.6);
  const ducks = DUCKS.map(() => Array.from({ length: FAMILY }, (_, i) => makeDuck(i > 0)));
  const jet = new THREE.MeshLambertMaterial({ color: "#dff2f7", transparent: true, opacity: 0.75 });
  const jets = Array.from({ length: 24 }, (_, i) => part(drum, jet, [FOUNTAINS.minX + 1.5 + (i % 6) * 2.2, 0, FOUNTAINS.minZ + 1.4 + Math.floor(i / 6) * 2], [0.2, 1, 0.2]));
  root.add(still, ...boats, captain, ...ducks.flat(), ...jets);

  const draw = (time: number, calm: boolean, isInView: (at: Point) => boolean) => {
    const now = calm ? 0 : time;
    boats.forEach((boat, i) => {
      boat.visible = isInView(boat.position);
      boat.rotation.x = Math.sin(now * 0.9 + i) * 0.02;
      boat.position.y = SURFACE + Math.sin(now * 1.1 + i * 2) * 0.04;
    });
    captain.visible = isInView(captain.position);
    DUCKS.forEach(({ x, z, far, along }, family) => {
      const isSeen = isInView({ x, z });
      ducks[family].forEach((duck, i) => {
        duck.visible = isSeen;
        if (!isSeen) return;
        // Each of them does what the one in front did a moment ago.
        const when = now * 0.25 + family - i * 0.16;
        const at = Math.sin(when) * far;
        const way = Math.cos(when) >= 0 ? 1 : -1;
        duck.position.set(x + (along === "x" ? at : 0), SURFACE + Math.sin(now * 3 + i) * 0.02, z + (along === "z" ? at : 0));
        duck.rotation.y = along === "x" ? (way * Math.PI) / 2 : way === 1 ? 0 : Math.PI;
        duck.scale.setScalar(i === 0 ? 1.4 : 0.8);
      });
    });
    const isSplashing = isInView({ x: 160, z: 15 });
    jets.forEach((each, i) => {
      each.visible = isSplashing;
      const high = calm ? 1 : 0.2 + 2.2 * Math.max(0, Math.sin(time * 1.4 + (i % 6) * 0.7 + Math.floor(i / 6) * 0.9));
      each.scale.y = high;
      each.position.y = high / 2;
    });
  };
  return { root, draw };
};
