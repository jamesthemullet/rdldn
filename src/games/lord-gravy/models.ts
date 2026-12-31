// Everything on screen is built from simple shapes, so there are no models or images to download.
import * as THREE from "three";
import { makeBeanie } from "./beanie-model";
import {
  BENCH,
  BIKE_PILES,
  BIKE_PLACES,
  BOUNDS,
  BRIDGES,
  BUILDINGS,
  BURRITO_BENCH,
  BURRITO_BIN,
  BURRITO_STALL,
  type Building,
  CANAL,
  HIGH_STREET,
  HILLS,
  heightAt,
  INTERACTABLES,
  PARKS,
  type Point,
  ROADS,
  ROUNDHOUSE,
  STALLS,
  TREES,
} from "./camden";
import { makeFrontage } from "./frontage-models";
import { isInside, OPEN_GROUND, type Patch } from "./london";
import { merge } from "./person-model";
import { makeRailway } from "./railway-models";
import type { Season } from "./seasons";
import { makeStuckOn } from "./shop-models";

// Flat things on the ground each need their own height. Two at the same height flicker as the
// camera moves, because the graphics card can't tell which is on top.
const CROSS_ROAD = 0.01;
const ROAD = 0.02;
export const HEIGHTS = { crossRoad: CROSS_ROAD, road: ROAD };
const BRIDGE_DECK = 0.05;
const SHADOW = 0.07;
export const SPLAT = 0.09;

const GOLD = "#f0b13e";
const DARK = "#2a1508";
export const box = new THREE.BoxGeometry(1, 1, 1);
export const ball = new THREE.IcosahedronGeometry(1, 1);
const disc = new THREE.CircleGeometry(1, 16).rotateX(-Math.PI / 2);

export const paint = (color: string) => new THREE.MeshLambertMaterial({ color, flatShading: true });
const shadowPaint = new THREE.MeshBasicMaterial({ color: "#000", transparent: true, opacity: 0.22 });

export type Vec = [number, number, number];
export const part = <M extends THREE.Material>(
  geometry: THREE.BufferGeometry,
  material: M,
  at: Vec,
  size: Vec = [1, 1, 1]
) => {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...at);
  mesh.scale.set(...size);
  return mesh;
};
/** A nose that has been out in the sun. Goes on the front of a face. */
export const makeSunburn = (y: number, z: number) => {
  const nose = part(ball, paint("#e2402f"), [0, y, z], [0.12, 0.1, 0.1]);
  nose.visible = false;
  return nose;
};
export const shadow = (radius: number) => part(disc, shadowPaint, [0, SHADOW, 0], [radius, 1, radius]);

/** One draw call for many copies of a shape. */
export const copies = (geometry: THREE.BufferGeometry, color: string, places: { at: Vec; size: Vec }[]) => {
  const mesh = new THREE.InstancedMesh(geometry, paint(color), places.length);
  const matrix = new THREE.Matrix4();
  places.forEach(({ at, size }, i) => {
    matrix.makeScale(...size).setPosition(...at);
    mesh.setMatrixAt(i, matrix);
  });
  mesh.computeBoundingSphere();
  return mesh;
};

type SignLook = { board: string; ink: string; font: string };
const PAINTED: SignLook = { board: DARK, ink: GOLD, font: "bold 44px Georgia, serif" };
const signTexture = (text: string, { board, ink, font } = PAINTED) => {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 80;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = board;
    context.fillRect(0, 0, 512, 80);
    context.strokeStyle = ink;
    context.lineWidth = 6;
    if (board === DARK) context.strokeRect(5, 5, 502, 70);
    context.fillStyle = ink;
    context.font = font;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(text, 256, 43, 470);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
};

/** A board tipped back towards the camera, so that it can be read from above. */
export const makeSign = (text: string, width: number) => {
  const board = part(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: signTexture(text) }),
    [0, 0, 0],
    [width, width * 0.156, 1]
  );
  board.rotation.x = -0.5;
  return board;
};

/** A bobbing gold arrow over something that has something to say. */
export const makeMarker = (id: string, x: number, z: number) => {
  const marker = part(new THREE.ConeGeometry(0.28, 0.6, 4).rotateX(Math.PI), paint(GOLD), [x, 2.2, z]);
  marker.name = id;
  return marker;
};

export type BuildingModel = {
  building: Building;
  group: THREE.Group;
  materials: THREE.Material[];
  roof: THREE.MeshLambertMaterial;
};

/** A pitched roof, one unit each way, with its ridge running from west to east. */
const pitched = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-0.5, 0), new THREE.Vector2(0.5, 0), new THREE.Vector2(0, 1)]), { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5).rotateY(Math.PI / 2);
/** Beams that nobody has straightened since 1600, and window boxes. */
const makeCottage = ({ w, d, h, cottage }: Building) => {
  const beam = paint("#3a2417");
  const leaf = paint("#4f8f3f");
  const petal = paint("#e95fa8");
  const front = d / 2;
  const count = Math.floor(w / 2.2);
  const posts = Array.from({ length: count + 1 }, (_, i) => (i - count / 2) * 2.1);
  const windows = posts.slice(1).map((x) => x - 1.05);
  const pieces = [
    ...windows.flatMap((x) => [part(box, leaf, [x, h - 1.5, front + 0.16], [1, 0.18, 0.24]), part(box, petal, [x, h - 1.38, front + 0.18], [0.86, 0.12, 0.18])]),
    ...(cottage === "timber"
      ? [
          part(box, beam, [0, h - 0.12, front + 0.04], [w, 0.24, 0.14]),
          part(box, beam, [0, 2.45, front + 0.04], [w, 0.2, 0.14]),
          ...posts.map((x) => part(box, beam, [x, (h + 2.45) / 2, front + 0.04], [0.18, h - 2.45, 0.14])),
        ]
      : []),
  ];
  return { pieces, materials: [beam, leaf, petal] };
};

const DOOR_HEIGHT = 2.2;
const BOARD = "board";
export const makeBuilding = (building: Building): BuildingModel => {
  const { x, z, w, d, h, sign, stuckOn, shop, isTerrace, cottage } = building;
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  const wall = paint(building.wall);
  const roof = paint(building.roof);
  const window = new THREE.MeshLambertMaterial({ color: "#ffe9a8", emissive: "#6b4a10" });
  const wood = paint(DARK);
  const materials: THREE.Material[] = [wall, roof, window, wood];
  const front = d / 2;
  group.add(
    part(box, wall, [0, h / 2, 0], [w, h, d]),
    cottage ? part(pitched, roof, [0, h, 0], [w + 0.7, 2.7, d + 1]) : part(box, roof, [0, h + 0.15, 0], [w + 0.4, 0.3, d + 0.4]),
    part(box, wall, [w / 2 - 1.2, h + (cottage ? 1.7 : 0.8), -d / 4], [0.9, cottage ? 2.6 : 1.4, 0.9])
  );
  if (cottage) {
    const { pieces, materials: theirs } = makeCottage(building);
    materials.push(...theirs);
    group.add(...pieces);
  }
  // A shop has a front of its own, or has its back to him. So does a terrace.
  if (!shop && !isTerrace) group.add(part(box, wood, [0, DOOR_HEIGHT / 2, front + 0.03], [1.5, DOOR_HEIGHT, 0.1]));
  const frontage = makeFrontage(building);
  if (frontage) {
    materials.push(frontage.material);
    group.add(frontage);
  }
  // Anything lower would put the windows on top of the door, where the two of them flicker.
  const hasUpstairs = h - 1.35 > DOOR_HEIGHT;
  const windowCount = isTerrace ? 0 : Math.floor(w / 2.2);
  for (let i = 0; i < windowCount; i += 1) {
    const at = (i - (windowCount - 1) / 2) * 2.1;
    if (!shop && Math.abs(at) > 1.2) group.add(part(box, window, [at, 1.4, front + 0.03], [1.1, 1.2, 0.1]));
    if (hasUpstairs && !shop?.isOnRoof) group.add(part(box, window, [at, h - 0.9, front + 0.03], [0.9, 0.9, 0.1]));
  }
  if (sign) {
    const board = new THREE.MeshBasicMaterial({ map: signTexture(sign, shop && { board: shop.colour, ink: shop.ink ?? "#ffffff", font: "bold 52px Arial, sans-serif" }) });
    materials.push(board);
    const width = Math.min(w - 0.5, 8);
    const mesh = part(new THREE.PlaneGeometry(1, 1), board, shop?.isOnRoof ? [0, h + 1, 0] : [0, 2.95, front + (shop ? 0.6 : 0.35)], [width, width * 0.156, 1]);
    // Tipped back towards the camera so that it can be read from above.
    mesh.rotation.x = -0.5;
    mesh.name = BOARD;
    group.add(mesh);
  }
  if (stuckOn) {
    const thing = makeStuckOn(stuckOn, [0, h - 0.9, front + 0.4]);
    materials.push(...thing.materials);
    group.add(thing.root);
  }
  return { building, group, materials, roof };
};

/** Under new management. */
export const repaint = ({ group, materials: [wall] }: BuildingModel, front: { sign: string; wall: string }) => {
  if (wall instanceof THREE.MeshLambertMaterial) wall.color.set(front.wall);
  const board = group.getObjectByName(BOARD);
  if (!(board instanceof THREE.Mesh) || !(board.material instanceof THREE.MeshBasicMaterial)) return;
  board.material.map?.dispose();
  board.material.map = signTexture(front.sign);
};

/** How far the scenery carries on past the roadworks, so the edge of the world stays out of sight. */
const BEYOND = 40;

export const flat = (color: string, minX: number, maxX: number, minZ: number, maxZ: number, y: number, depth = 0.1) =>
  part(
    box,
    paint(color),
    [(minX + maxX) / 2, y - depth / 2, (minZ + maxZ) / 2],
    [maxX - minX, depth, maxZ - minZ]
  );

/** London is ringed by roadworks. Nobody is working on them. */
export const makeRoadworks = (patches: Patch[], isOpen: (at: Point) => boolean) => {
  const all: { x: number; z: number; alongX: boolean }[] = [];
  for (const { minX, maxX, minZ, maxZ } of patches) {
    for (let x = minX + 1; x < maxX; x += 2) {
      all.push({ x, z: minZ, alongX: true }, { x, z: maxZ, alongX: true });
    }
    for (let z = minZ + 1; z < maxZ; z += 2) {
      all.push({ x: minX, z, alongX: false }, { x: maxX, z, alongX: false });
    }
  }
  const spots = all.filter((spot) => !isOpen(spot));
  const barriers = (color: string, keep: (i: number) => boolean) =>
    copies(
      box,
      color,
      spots
        .filter((_, i) => keep(Math.floor(i / 2)))
        .map(({ x, z, alongX }) => ({ at: [x, heightAt({ x, z }) + 0.5, z], size: alongX ? [1.9, 1, 0.25] : [0.25, 1, 1.9] }))
    );
  return [barriers("#d2372f", (i) => i % 2 === 0), barriers("#f4efe4", (i) => i % 2 === 1)];
};

/** Something to read, on a post. */
export const makeSignpost = ({ x, z }: Point) => {
  const post = new THREE.Group();
  post.position.set(x, heightAt({ x, z }), z - 0.6);
  post.add(
    part(box, paint("#5a3016"), [0, 0.6, 0], [0.15, 1.2, 0.15]),
    part(box, paint("#f4efe4"), [0, 1.2, 0], [1.4, 0.8, 0.12])
  );
  return post;
};

type Colours = { ground: string; road: string; park: string; leaves: string; litter: string; roof?: string };
export const SEASONS: Record<Season, Colours> = {
  snow: {
    ground: "#e9eef2",
    road: "#7d828c",
    park: "#f4f7f9",
    leaves: "#ffffff",
    litter: "#ffffff",
    roof: "#f4f7f9",
  },
  // Grey, wet and in no hurry to stop.
  winter: { ground: "#b3aea2", road: "#4b4d55", park: "#768a5c", leaves: "#ffffff", litter: "#ffffff" },
  spring: { ground: "#cfc3aa", road: "#5a5a62", park: "#6fbf4f", leaves: "#f3a9c8", litter: "#f7c6da" },
  // The grass never copes.
  summer: { ground: "#dccfa8", road: "#5f5f66", park: "#b9ae55", leaves: "#3d7a32", litter: "#ffffff" },
  autumn: { ground: "#c4b79c", road: "#55555c", park: "#8a9a4a", leaves: "#d9772b", litter: "#c9612a" },
};

/** Petals or dead leaves, lying under the trees they came from. */
const makeLitter = (trees: Point[]) =>
  copies(
    box,
    "#ffffff",
    trees.flatMap(({ x, z }) =>
      Array.from({ length: 18 }, (_, i) => {
        // Turning by this much each time spreads them evenly, without any rows.
        const angle = i * 2.4;
        const out = 0.7 + Math.sqrt(i / 18) * 2.1;
        const spot = { x: x + Math.sin(angle) * out, z: z + Math.cos(angle) * out };
        const at: Vec = [spot.x, heightAt(spot) + 0.05, spot.z];
        return { at, size: [0.24, 0.02, 0.18] as Vec };
      })
    )
  );

export const makeTrees = (trees: Point[]) => {
  const root = new THREE.Group();
  const litter = makeLitter(trees);
  const leaves = copies(ball, "#3d7a32", trees.map(({ x, z }) => ({ at: [x, heightAt({ x, z }) + 2.7, z], size: [1.6, 1.7, 1.6] })));
  const branches = new THREE.Group();
  for (const { x, z } of trees) {
    for (const lean of [-0.6, 0, 0.6]) {
      const branch = part(box, paint("#6b4526"), [x - lean * 0.9, heightAt({ x, z }) + 2.2, z], [0.14, 1.6, 0.14]);
      branch.rotation.z = lean;
      branches.add(branch);
    }
  }
  const trunk = new THREE.CylinderGeometry(0.25, 0.35, 1, 6);
  root.add(litter, leaves, branches, copies(trunk, "#6b4526", trees.map(({ x, z }) => ({ at: [x, heightAt({ x, z }) + 0.8, z], size: [1, 1.6, 1] }))));
  const setSeason = (season: Season) => {
    const colours = SEASONS[season];
    leaves.material.color.set(colours.leaves);
    const isBare = season === "winter" || season === "snow";
    leaves.visible = !isBare;
    branches.visible = isBare;
    litter.material.color.set(colours.litter);
    litter.visible = season === "spring" || season === "autumn";
  };
  return { root, setSeason };
};

const makeHill = (hill: (typeof HILLS)[number]) => {
  const slope = new THREE.RingGeometry(0.01, hill.r, 40, 14).rotateX(-Math.PI / 2);
  const spots = slope.getAttribute("position");
  for (let i = 0; i < spots.count; i += 1) {
    const at = { x: hill.x + spots.getX(i), z: hill.z + spots.getZ(i) };
    spots.setY(i, heightAt(at));
  }
  // Just above the grass it stands on.
  return part(slope, paint("#6aa84f"), [hill.x, 0.025, hill.z]);
};

const LIME = paint("#7be01f");
const RUBBER = paint("#26262c");
const wheel = new THREE.TorusGeometry(0.34, 0.06, 5, 12).rotateY(Math.PI / 2);

/** A hire bike, pointing south like everything else. */
export const makeBike = () => {
  const bike = new THREE.Group();
  const post = part(box, LIME, [0, 0.72, -0.25], [0.1, 0.6, 0.1]);
  const stem = part(box, LIME, [0, 0.75, 0.5], [0.1, 0.8, 0.1]);
  stem.rotation.x = -0.25;
  bike.add(
    part(wheel, RUBBER, [0, 0.38, -0.58]),
    part(wheel, RUBBER, [0, 0.38, 0.62]),
    part(box, LIME, [0, 0.5, 0.05], [0.14, 0.16, 0.9]),
    post,
    stem,
    part(box, RUBBER, [0, 1.03, -0.27], [0.22, 0.08, 0.34]),
    part(box, RUBBER, [0, 1.14, 0.42], [0.7, 0.07, 0.07]),
    part(box, RUBBER, [0, 0.95, 0.72], [0.42, 0.26, 0.32])
  );
  return bike;
};

/** Three bikes that have all fallen over. */
const makeBikePile = ({ x, z }: Point) => {
  const pile = new THREE.Group();
  pile.position.set(x, heightAt({ x, z }), z);
  [0.5, 1.9, -0.9].forEach((turn, i) => {
    const bike = makeBike();
    bike.rotation.set(0, turn, 1.35 - i * 0.12, "YXZ");
    bike.position.set((i - 1) * 0.3 + 0.4, 0.08 + i * 0.16, (i - 1) * 0.25);
    pile.add(bike);
  });
  return pile;
};

const makeBurritoStall = () => {
  const root = new THREE.Group();
  const { x, z, w, d } = BURRITO_STALL;
  root.position.set(x, 0, z);
  const awning = part(box, paint("#f4efe4"), [0, 2.4, -0.1], [w + 0.4, 0.12, d + 0.5]);
  awning.rotation.x = 0.2;
  const board = makeSign("Yorkshire Burrito", 3.6);
  board.position.set(0, 2.9, d / 2);
  // Rolled up in foil, with a bit of Yorkshire pudding poking out of the end.
  const burritos = [-0.9, 0, 0.9].flatMap((dx) => [
    part(box, paint("#cfd4da"), [dx, 1.1, 0.35], [0.5, 0.2, 0.22]),
    part(box, paint("#d99a3a"), [dx + 0.3, 1.1, 0.35], [0.14, 0.18, 0.2]),
  ]);
  const benchAt = { x: BURRITO_BENCH.x - x, z: BURRITO_BENCH.z - z };
  const wood = paint("#8a5a30");
  root.add(
    part(box, paint("#3a5a9a"), [0, 0.5, 0], [w, 1, d]),
    awning,
    board,
    ...burritos,
    ...[-1, 1].map((side) => part(box, paint("#3a3a42"), [side * (w / 2 - 0.1), 1.6, -0.5], [0.1, 1.5, 0.1])),
    part(box, wood, [benchAt.x, 0.8, benchAt.z], [BURRITO_BENCH.w, 0.1, 0.6]),
    ...[-0.5, 0.5].map((dz) => part(box, wood, [benchAt.x, 0.45, benchAt.z + dz], [BURRITO_BENCH.w, 0.08, 0.25])),
    ...[-0.8, 0.8].map((dx) => part(box, wood, [benchAt.x + dx, 0.4, benchAt.z], [0.1, 0.8, 1])),
    part(new THREE.CylinderGeometry(0.4, 0.34, 1.1, 10), paint("#2f3a34"), [BURRITO_BIN.x - x, 0.55, BURRITO_BIN.z - z])
  );
  return root;
};

export type GhostKind = "potato" | "piano" | "airCon" | "gravy";
/** Planks over the door and windows of a pub that has closed, and whatever won't leave. */
export const makeHaunting = ({ x, z, w, d, h }: Building, kind: GhostKind = "potato") => {
  const root = new THREE.Group();
  root.position.set(x, 0, z + d / 2 + 0.14);
  const plank = paint("#9a7a50");
  const planks = [-w / 3, 0, w / 3].flatMap((dx) =>
    [0.9, 1.6].map((y, i) => {
      const board = part(box, plank, [dx, y, 0], [2.2, 0.28, 0.1]);
      board.rotation.z = i === 0 ? 0.18 : -0.14;
      return board;
    })
  );
  const upstairs = [-w / 4, w / 4].map((dx) => part(box, plank, [dx, h - 0.9, 0], [w / 2.4, 0.3, 0.1]));
  const ghost = new THREE.Group();
  const mist = new THREE.MeshLambertMaterial({ color: "#e9f2f5", transparent: true, opacity: 0.6 });
  if (kind === "airCon") {
    ghost.add(
      part(box, mist, [0, 0.1, 0], [1.7, 0.7, 0.4]),
      ...[-0.02, -0.14].map((y) => part(box, paint("#26262c"), [0, y, 0.21], [1.4, 0.04, 0.02])),
      ...[-0.3, 0.3].map((dx) => part(ball, paint("#26262c"), [dx, 0.24, 0.21], [0.07, 0.12, 0.05]))
    );
  } else if (kind === "piano") {
    ghost.add(
      part(box, mist, [0, 0.1, -0.1], [1.4, 0.9, 0.35]),
      part(box, mist, [0, -0.1, 0.22], [1.4, 0.14, 0.4]),
      ...[-0.5, -0.32, -0.08, 0.1, 0.28, 0.52].map((dx) => part(box, paint("#26262c"), [dx, -0.02, 0.24], [0.08, 0.04, 0.26])),
      ...[-0.3, 0.3].map((dx) => part(ball, paint("#26262c"), [dx, 0.28, 0.1], [0.07, 0.12, 0.05]))
    );
  } else if (kind === "gravy") {
    // Even for a ghost, you can see straight through it.
    mist.opacity = 0.35;
    ghost.add(
      part(ball, mist, [0, 0, 0], [0.75, 0.36, 0.42]),
      part(ball, mist, [-0.72, 0.18, 0], [0.32, 0.14, 0.2]),
      part(new THREE.TorusGeometry(0.24, 0.06, 8, 14), mist, [0.78, 0.08, 0]),
      ...[-0.42, -0.72, -1.02].map((y, i) => part(ball, mist, [-0.95, y + 0.3, 0], [0.07 - i * 0.01, 0.12, 0.07])),
      ...[-0.18, 0.2].map((dx) => part(ball, paint("#26262c"), [dx, 0.06, 0.4], [0.07, 0.12, 0.05]))
    );
  } else ghost.add(
    part(ball, mist, [0, 0, 0], [0.7, 0.5, 0.45]),
    // A baked potato, so it has a cross cut in the top.
    part(box, paint("#f0dfa0"), [0, 0.46, 0], [0.5, 0.05, 0.08]),
    part(box, paint("#f0dfa0"), [0, 0.46, 0], [0.08, 0.05, 0.4]),
    ...[-0.2, 0.2].map((dx) => part(ball, paint("#26262c"), [dx, 0.08, 0.4], [0.07, 0.12, 0.05]))
  );
  root.add(...planks, ...upstairs, ghost);
  root.visible = false;
  return { root, ghost };
};

export const makeCamden = () => {
  const town = new THREE.Group();
  const { minX, maxX, minZ, maxZ } = BOUNDS;
  const grounds = [
    flat("#cfc3aa", minX - BEYOND, maxX + BEYOND, CANAL.maxZ, maxZ + BEYOND, 0, 1),
    flat("#cfc3aa", minX - BEYOND, maxX + BEYOND, minZ - BEYOND, CANAL.minZ, 0, 1),
  ];
  const roads = [
    // The High Street, then the bit that goes over the bridge.
    flat("#5a5a62", HIGH_STREET.minZ, HIGH_STREET.maxZ, CANAL.maxZ, maxZ + BEYOND, ROAD),
    flat("#5a5a62", HIGH_STREET.minZ, HIGH_STREET.maxZ, minZ - BEYOND, CANAL.minZ, ROAD),
    flat("#5a5a62", HIGH_STREET.minZ, HIGH_STREET.maxZ, CANAL.minZ - 0.3, CANAL.maxZ + 0.3, BRIDGE_DECK + 0.01),
    ...ROADS.map((road) => flat("#5a5a62", minX - BEYOND, maxX + BEYOND, road.minZ, road.maxZ, CROSS_ROAD)),
    // The back streets. The west one stops at the edge of the Heath.
    flat("#5a5a62", -35, -31, CANAL.maxZ, maxZ + BEYOND, ROAD),
    flat("#5a5a62", -35, -31, -42, CANAL.minZ, ROAD),
    flat("#5a5a62", 31, 35, CANAL.maxZ, maxZ + BEYOND, ROAD),
    flat("#5a5a62", 31, 35, minZ - BEYOND, CANAL.minZ, ROAD),
  ];
  const grass = [
    ...PARKS.map((park) => flat("#6aa84f", park.minX, park.maxX, park.minZ, park.maxZ, 0.02)),
    ...HILLS.map(makeHill),
  ];
  const trees = makeTrees(TREES);
  const isWater = ({ x, z }: Point) => (x === minX || x === maxX) && z > CANAL.minZ - 1 && z < CANAL.maxZ + 1;
  town.add(
    ...grounds,
    ...roads,
    ...grass,
    trees.root,
    // The path through the parks, from Primrose Hill over the canal.
    ...[[-9, CANAL.minZ], [CANAL.maxZ, 17], [20.6, maxZ]].map(([from, to]) => flat("#d8c49a", -60, -56, from, to, 0.03)),
    flat("#2f7f8c", minX - BEYOND, maxX + BEYOND, CANAL.minZ, CANAL.maxZ, -0.6),
    ...BRIDGES.flatMap((bridge) => [
      flat("#b8925e", bridge.minX, bridge.maxX, CANAL.minZ - 0.3, CANAL.maxZ + 0.3, BRIDGE_DECK),
      ...[bridge.minX, bridge.maxX].map((x) => part(box, paint("#3a3a42"), [x, 0.5, 0], [0.3, 1, 6.6])),
    ]),
    ...makeRoadworks([BOUNDS], (at) => isWater(at) || OPEN_GROUND.some((patch) => isInside(at, patch)))
  );
  const dashes = [];
  for (let z = minZ + 1; z < maxZ; z += 3) {
    const isOnCrossing = ROADS.some((road) => z > road.minZ - 1 && z < road.maxZ + 1);
    if (Math.abs(z) > 4 && !isOnCrossing) dashes.push({ at: [0, 0.03, z] as Vec, size: [0.2, 0.02, 1.4] as Vec });
  }
  town.add(copies(box, "#e9d26a", dashes));

  const boats = [
    { x: -17, color: "#b5342c" },
    { x: 18, color: "#2f6b45" },
    { x: -41, color: "#3a5a9a" },
    { x: 41, color: "#8a4a8a" },
    { x: -69, color: "#c9a23a" },
  ];
  for (const { x, color } of boats) {
    town.add(
      part(box, paint("#33251c"), [x, -0.35, -0.8], [9, 0.7, 2]),
      part(box, paint(color), [x + 0.6, 0.35, -0.8], [6.5, 0.8, 1.5])
    );
  }

  town.add(
    copies(box, "#8a5a30", STALLS.map(({ x, z }) => ({ at: [x, 0.45, z], size: [2.4, 0.9, 1.4] }))),
    copies(ball, "#78c544", STALLS.flatMap(({ x, z }) =>
      [-0.7, 0, 0.7].map((dx) => ({ at: [x + dx, 1, z + 0.3] as Vec, size: [0.28, 0.28, 0.28] as Vec }))
    ))
  );
  // Facing the shops, with its back to the water. Nobody knows why.
  town.add(
    part(box, paint("#6b4526"), [BENCH.x, 0.5, BENCH.z + 0.05], [BENCH.w, 0.1, 0.6]),
    part(box, paint("#6b4526"), [BENCH.x, 0.95, BENCH.z - 0.28], [BENCH.w, 0.5, 0.08]),
    ...[-0.9, 0.9].map((dx) => part(box, paint("#3a3a42"), [BENCH.x + dx, 0.45, BENCH.z - 0.05], [0.12, 0.9, 0.5]))
  );
  const awnings = ["#d2372f", "#2a6ad2", GOLD];
  STALLS.forEach(({ x, z, sign }, i) => {
    const awning = part(box, paint(awnings[i % awnings.length]), [x, 2.1, z - 0.3], [2.6, 0.12, 1.5]);
    awning.rotation.x = 0.25;
    town.add(awning);
    if (!sign) return;
    const board = makeSign(sign, 2.6);
    board.position.set(x, 2.5, z + 0.5);
    town.add(board);
  });

  const round = new THREE.Group();
  round.position.set(ROUNDHOUSE.x, 0, ROUNDHOUSE.z);
  round.add(
    part(new THREE.CylinderGeometry(ROUNDHOUSE.r, ROUNDHOUSE.r, 3, 20), paint("#9a7252"), [0, 1.5, 0]),
    part(new THREE.ConeGeometry(ROUNDHOUSE.r + 0.4, 2.4, 20), paint("#8a8d94"), [0, 4.2, 0])
  );

  const markers = [...INTERACTABLES, ...BIKE_PLACES.interactables].map(({ id, x, z }) => makeMarker(id, x, z));
  for (const { id, x, z } of INTERACTABLES) {
    if (["canal", "hill", "parliament-hill", "regents-park", "heath"].includes(id)) town.add(makeSignpost({ x, z }));
  }

  const buildings: BuildingModel[] = [...BUILDINGS.map(makeBuilding), ...makeRailway()];
  /** Everything big enough to be worth not drawing when he is nowhere near it. */
  const scenery = [...buildings.map(({ group }) => group), makeBurritoStall(), round];
  const bikePiles = BIKE_PILES.map(makeBikePile);
  town.add(...scenery, ...bikePiles);
  // None of it ever moves, so work out where it all goes once and not for every frame.
  town.updateMatrixWorld(true);
  town.traverse((thing) => {
    thing.matrixAutoUpdate = false;
  });
  town.add(...markers);
  const setSeason = (season: Season) => {
    const colours = SEASONS[season];
    for (const ground of grounds) ground.material.color.set(colours.ground);
    for (const road of roads) road.material.color.set(colours.road);
    for (const patch of grass) patch.material.color.set(colours.park);
    trees.setSeason(season);
    for (const { building, roof } of buildings) roof.color.set(colours.roof ?? building.roof);
  };
  return { town, scenery, bikePiles, buildings, markers, setSeason };
};

export type LordGravyModel = {
  root: THREE.Group;
  body: THREE.Group;
  arm: THREE.Group;
  legs: THREE.Mesh[];
  /** Unless a pigeon has it. */
  crown: THREE.Object3D;
  /** By id, all hidden until he gets them. */
  tattoos: Record<string, THREE.Mesh>;
  sunburn: THREE.Mesh;
  /** A present from Anita Basting. */
  beanie: THREE.Object3D;
  boa: THREE.Object3D;
  /** Gravy, from The Islington Town House. */
  stain: THREE.Object3D;
  /** Dressed as a student, for the business school. */
  disguise: THREE.Object3D;
};

const makeTattoo = (draw: (context: CanvasRenderingContext2D) => void, at: Vec) => {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const context = canvas.getContext("2d");
  if (context) {
    context.strokeStyle = DARK;
    context.lineWidth = 4;
    draw(context);
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const ink = part(
    new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map, transparent: true }),
    at,
    [0.4, 1, 0.4]
  );
  ink.visible = false;
  return ink;
};

const blob = (context: CanvasRenderingContext2D, color: string, x: number, y: number, w: number, h: number) => {
  context.fillStyle = color;
  context.beginPath();
  context.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  context.fill();
  context.stroke();
};

/** Meant to be a chicken. */
const drawChicken = (context: CanvasRenderingContext2D) => {
  blob(context, "#d2372f", 44, 10, 7, 6);
  blob(context, "#f0b13e", 57, 20, 5, 4);
  blob(context, "#ffffff", 26, 38, 21, 16);
  blob(context, "#ffffff", 45, 21, 10, 10);
  context.fillStyle = DARK;
  context.fillRect(45, 18, 5, 5);
  context.fillRect(20, 53, 4, 10);
  context.fillRect(31, 53, 4, 10);
};

/** Meant to be a gravy boat. */
const drawGravyBoat = (context: CanvasRenderingContext2D) => {
  context.beginPath();
  context.arc(11, 30, 8, 0, Math.PI * 2);
  context.stroke();
  blob(context, "#ffffff", 34, 34, 21, 15);
  blob(context, "#ffffff", 56, 24, 6, 5);
  blob(context, "#7a3e1d", 36, 25, 18, 6);
  blob(context, "#ffffff", 34, 54, 12, 5);
};

/** What he thinks a student looks like. The crown stays on. */
const makeDisguise = () => {
  const hoodie = paint("#5a6fa8");
  const dark = paint("#3f4f80");
  const string = paint("#f4f4f4");
  const pack = paint("#c8402f");
  const cone = paint("#f0702a");
  const root = new THREE.Group();
  root.add(
    part(new THREE.CylinderGeometry(0.45, 0.62, 0.95, 8), hoodie, [0, 1.05, 0]),
    part(new THREE.TorusGeometry(0.4, 0.13, 6, 12).rotateX(Math.PI / 2), dark, [0, 1.5, -0.06]),
    part(box, dark, [0, 0.86, 0.56], [0.5, 0.26, 0.06]),
    ...[-0.12, 0.12].map((x) => part(box, string, [x, 1.25, 0.52], [0.03, 0.34, 0.03])),
    // The backpack, with the cone strapped on top.
    part(box, pack, [0, 1.12, -0.8], [0.72, 0.8, 0.36]),
    part(box, paint("#8f2a20"), [0, 0.95, -1], [0.5, 0.34, 0.08]),
    ...[-0.3, 0.3].map((x) => part(box, pack, [x, 1.2, 0.46], [0.1, 0.5, 0.06])),
    part(box, cone, [0, 1.55, -0.8], [0.62, 0.06, 0.62]),
    part(new THREE.CylinderGeometry(0.05, 0.24, 0.8, 10), cone, [0, 1.95, -0.8]),
    part(new THREE.CylinderGeometry(0.115, 0.165, 0.2, 10), string, [0, 2, -0.8])
  );
  return root;
};

export const makeCrown = () => {
  const gold = paint(GOLD);
  const crown = new THREE.Group();
  crown.add(part(new THREE.CylinderGeometry(0.42, 0.36, 0.2, 8), gold, [0, 2.3, 0]));
  const spike = new THREE.ConeGeometry(0.11, 0.3, 4);
  for (let i = 0; i < 6; i += 1) {
    const angle = (i / 6) * Math.PI * 2;
    crown.add(part(spike, gold, [Math.sin(angle) * 0.34, 2.5, Math.cos(angle) * 0.34]));
  }
  return crown;
};

export const makeLordGravy = (): LordGravyModel => {
  const root = new THREE.Group();
  const body = new THREE.Group();
  const coat = paint("#d9a441");
  const gravy = paint("#7a3e1d");
  const skin = paint("#ecc095");
  const hair = paint("#4a2a12");
  const dark = paint(DARK);
  const steel = paint("#dfe3ea");

  const legs = [-0.22, 0.22].map((x) => part(box, dark, [x, 0.28, 0], [0.24, 0.56, 0.28]));
  const cape = part(new THREE.CylinderGeometry(0.4, 0.75, 1.15, 6, 1, true, Math.PI / 2, Math.PI), gravy, [0, 1, -0.12]);
  (cape.material as THREE.Material).side = THREE.DoubleSide;
  body.add(
    part(new THREE.CylinderGeometry(0.38, 0.55, 1, 8), coat, [0, 1, 0]),
    part(new THREE.CylinderGeometry(0.52, 0.54, 0.15, 8), gravy, [0, 0.85, 0]),
    cape,
    part(ball, skin, [0, 1.85, 0], [0.45, 0.45, 0.43]),
    part(ball, hair, [0, 1.98, -0.12], [0.46, 0.38, 0.42]),
    part(ball, dark, [-0.16, 1.88, 0.4], [0.06, 0.08, 0.05]),
    part(ball, dark, [0.16, 1.88, 0.4], [0.06, 0.08, 0.05]),
    part(ball, skin, [0, 1.78, 0.44], [0.09, 0.08, 0.1]),
    part(box, hair, [0, 1.66, 0.42], [0.36, 0.08, 0.08])
  );
  const crown = makeCrown();
  body.add(crown);

  const tattoos = {
    chicken: makeTattoo(drawChicken, [0.52, 1.27, 0.32]),
    "gravy-boat": makeTattoo(drawGravyBoat, [-0.5, 0.12, 0.32]),
  };
  body.add(
    part(box, coat, [0.52, 1.15, 0], [0.24, 0.24, 0.3]),
    part(box, skin, [0.52, 1.15, 0.32], [0.34, 0.2, 0.42]),
    tattoos.chicken
  );
  const arm = new THREE.Group();
  arm.position.set(0, 1.15, 0);
  arm.add(
    // Sleeves rolled up, so the ink shows.
    part(box, coat, [-0.5, 0, 0], [0.24, 0.24, 0.3]),
    part(box, skin, [-0.5, 0, 0.32], [0.34, 0.2, 0.42]),
    tattoos["gravy-boat"],
    part(box, steel, [-0.5, 0, 0.95], [0.09, 0.09, 1.1]),
    part(ball, steel, [-0.5, -0.03, 1.6], [0.3, 0.22, 0.3]),
    part(ball, gravy, [-0.5, 0.08, 1.6], [0.22, 0.14, 0.22])
  );
  body.add(arm);
  const sunburn = makeSunburn(1.79, 0.47);
  // All the way round his neck, and down both sides at the front.
  const feathers = [
    ...Array.from({ length: 12 }, (_, i): Vec => {
      const angle = (i / 12) * Math.PI * 2;
      return [Math.sin(angle) * 0.47, 1.46, Math.cos(angle) * 0.45];
    }),
    ...[-0.28, 0.28].flatMap((x) => [1.28, 1.08, 0.88, 0.68].map((y): Vec => [x, y, 0.56])),
  ];
  const boa = copies(ball, "#f05aa8", feathers.map((at) => ({ at, size: [0.18, 0.16, 0.18] as Vec })));
  boa.visible = false;
  // Over the crown, which has gone straight through it.
  const beanie = merge(makeBeanie([0, 2.32, 0]));
  beanie.visible = false;
  const spills: { at: Vec; size: Vec }[] = [
    { at: [0.04, 1.24, 0.41], size: [0.24, 0.19, 0.07] },
    { at: [0.17, 1.02, 0.47], size: [0.09, 0.2, 0.06] },
    { at: [-0.12, 1.06, 0.47], size: [0.07, 0.13, 0.05] },
    { at: [-0.2, 0.72, 0.49], size: [0.1, 0.08, 0.05] },
  ];
  const stain = copies(ball, "#0c0908", spills);
  stain.visible = false;
  const disguise = makeDisguise();
  disguise.visible = false;
  body.add(sunburn, boa, beanie, stain, disguise);
  root.add(shadow(0.7), body, ...legs);
  return { root, body, arm, legs, crown, tattoos, sunburn, boa, beanie, stain, disguise };
};

const peaSkin = paint("#78c544");
const peaWhite = paint("#ffffff");
const peaDark = paint("#1c330c");

export const makePea = () => {
  const root = new THREE.Group();
  const bouncer = new THREE.Group();
  const brows = [-1, 1].map((side) => {
    const brow = part(box, peaDark, [side * 0.18, 0.75, 0.42], [0.28, 0.07, 0.08]);
    brow.rotation.z = side * 0.5;
    return brow;
  });
  bouncer.add(
    part(ball, peaSkin, [0, 0.5, 0], [0.5, 0.5, 0.5]),
    ...[-1, 1].flatMap((side) => [
      part(ball, peaWhite, [side * 0.18, 0.58, 0.4], [0.12, 0.14, 0.08]),
      part(ball, peaDark, [side * 0.16, 0.56, 0.47], [0.06, 0.08, 0.05]),
    ]),
    ...brows,
    part(box, peaDark, [0, 0.32, 0.45], [0.26, 0.06, 0.06])
  );
  root.add(shadow(0.5), bouncer);
  return { root, bouncer };
};

/** Watery gravy: a flat, see-through puddle with a face, which turns brown and lumpy when thickened. */
export const makePuddle = () => {
  const root = new THREE.Group();
  const watery = new THREE.MeshLambertMaterial({ color: "#a9977c", transparent: true, opacity: 0.75 });
  const body = part(ball, watery, [0, 0.1, 0], [1, 0.25, 0.8]);
  const face = new THREE.Group();
  for (const side of [-1, 1]) {
    const brow = part(box, peaDark, [side * 0.26, 0.62, 0.34], [0.34, 0.08, 0.08]);
    brow.rotation.z = side * 0.45;
    face.add(
      part(ball, peaWhite, [side * 0.26, 0.4, 0.3], [0.18, 0.2, 0.14]),
      part(ball, peaDark, [side * 0.24, 0.4, 0.42], [0.08, 0.1, 0.06]),
      brow
    );
  }
  root.add(body, face);
  return { root, body, face, watery };
};

export const makeTin = ({ x, z }: { x: number; z: number }) => {
  const root = new THREE.Group();
  root.position.set(x, 0, z);
  const tin = new THREE.CylinderGeometry(0.32, 0.32, 0.8, 10);
  root.add(
    shadow(0.45),
    part(tin, paint("#d2372f"), [0, 0.6, 0]),
    part(new THREE.CylinderGeometry(0.33, 0.33, 0.25, 10), paint("#f4efe4"), [0, 0.6, 0]),
    part(new THREE.CylinderGeometry(0.34, 0.34, 0.1, 10), paint(GOLD), [0, 1.03, 0])
  );
  return root;
};

export const makeSplat = () =>
  part(
    disc,
    new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }),
    [0, SPLAT, 0]
  );
