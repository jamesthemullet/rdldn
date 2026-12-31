// The zoo, the boating lake and the boot camp in Regent's Park, and every phone box in London.
import * as THREE from "three";
import { type Block, heightAt, type Point } from "./camden";
import { ball, box, copies, flat, HEIGHTS, makeSign, paint, part, type Vec } from "./models";
import { BLACK, HAIR, type Person, passerBy, SKIN } from "./people";
import { makePerson } from "./person-model";
import { PHONE_BOXES } from "./phone-boxes";
import { BOOT_CAMP, BROAD_WALK, INSTRUCTOR, LAKE, ROSE_BEDS, ZOO_GATE } from "./regents-park";
import { COPY_SECONDS, createZoo, LICK_SECONDS, PENS, type Zoo } from "./zoo";

const drum = new THREE.CylinderGeometry(1, 1, 1, 12);
const ON_GRASS = HEIGHTS.road + 0.02;

/** All of them at once, because there are only ever a few shapes to draw. */
/** Goes over whichever box is ringing. */
export const makeRinging = () => {
  const root = new THREE.Group();
  const yellow = paint("#ffd23e");
  root.add(
    part(box, yellow, [0, 0.3, 0], [0.9, 0.16, 0.2]),
    ...[-0.38, 0.38].map((x) => part(box, yellow, [x, 0.14, 0], [0.24, 0.24, 0.24])),
    ...[-1, 1].flatMap((side) => [0.75, 1].map((x) => part(box, yellow, [side * x, 0.3, 0], [0.07, x * 0.6, 0.07])))
  );
  return root;
};

export const makePhoneBoxes = () => {
  const root = new THREE.Group();
  const each = (geometry: THREE.BufferGeometry, color: string, parts: { at: Vec; size: Vec }[]) =>
    copies(geometry, color, PHONE_BOXES.flatMap(({ x, z }) => parts.map(({ at: [dx, y, dz], size }) => ({ at: [x + dx, heightAt({ x, z }) + y, z + dz] as Vec, size }))));
  const bars = [0.75, 1.15, 1.55, 1.95];
  root.add(
    each(box, "#c8171e", [
      { at: [0, 0.12, 0], size: [1.04, 0.24, 1.04] },
      ...[-0.44, 0.44].flatMap((dx) => [-0.44, 0.44].map((dz) => ({ at: [dx, 1.25, dz] as Vec, size: [0.14, 2.3, 0.14] as Vec }))),
      { at: [0, 2.45, 0], size: [1.06, 0.34, 1.06] },
      ...bars.map((y): { at: Vec; size: Vec } => ({ at: [0, y, 0], size: [0.9, 0.05, 0.9] })),
    ]),
    each(ball, "#c8171e", [{ at: [0, 2.6, 0], size: [0.56, 0.24, 0.56] }]),
    each(box, "#dcebee", [{ at: [0, 1.28, 0], size: [0.82, 2.1, 0.82] }]),
    each(box, "#fff6dc", [{ at: [0, 2.45, 0.54], size: [0.8, 0.18, 0.02] }]),
    each(box, "#26262c", [{ at: [0, 2.45, 0.555], size: [0.6, 0.06, 0.01] }])
  );
  root.updateMatrixWorld(true);
  root.traverse((thing) => {
    thing.matrixAutoUpdate = false;
  });
  return root;
};

const makePens = () => {
  const root = new THREE.Group();
  const floors: Record<keyof typeof PENS, string> = { giraffe: "#d8bd84", penguins: "#5ab4d0", lion: "#cfa862", gorilla: "#4f8f45" };
  for (const [id, { x, z, w, d }] of Object.entries(PENS)) root.add(flat(floors[id as keyof typeof PENS], x - w / 2, x + w / 2, z - d / 2, z + d / 2, ON_GRASS));
  const pens: Block[] = Object.values(PENS);
  const post = (x: number, z: number) => ({ at: [x, 0.5, z] as Vec, size: [0.1, 1, 0.1] as Vec });
  root.add(
    copies(box, "#3a4a3a", pens.flatMap(({ x, z, w, d }) => [
      ...Array.from({ length: 9 }, (_, i) => x - w / 2 + (i * w) / 8).flatMap((at) => [post(at, z - d / 2), post(at, z + d / 2)]),
      ...Array.from({ length: 6 }, (_, i) => z - d / 2 + ((i + 1) * d) / 7).flatMap((at) => [post(x - w / 2, at), post(x + w / 2, at)]),
    ])),
    copies(box, "#3a4a3a", pens.flatMap(({ x, z, w, d }) =>
      [0.45, 0.95].flatMap((y) => [
        ...[-1, 1].map((side) => ({ at: [x, y, z + (side * d) / 2] as Vec, size: [w, 0.07, 0.07] as Vec })),
        ...[-1, 1].map((side) => ({ at: [x + (side * w) / 2, y, z] as Vec, size: [0.07, 0.07, d] as Vec })),
      ])
    ))
  );
  // The way in, over the path.
  const [west, east] = ZOO_GATE.posts;
  const sign = makeSign("London Zoo", 6.4);
  sign.position.set((west + east) / 2, 3.7, ZOO_GATE.z + 0.2);
  root.add(...ZOO_GATE.posts.map((x) => part(box, paint("#2f5a3a"), [x, 1.9, ZOO_GATE.z], [0.5, 3.8, 0.5])), part(box, paint("#2f5a3a"), [(west + east) / 2, 3.7, ZOO_GATE.z - 0.15], [8.4, 0.9, 0.2]), sign);
  return root;
};

const makeGiraffe = () => {
  const root = new THREE.Group();
  const { x, z } = PENS.giraffe;
  root.position.set(x + 2.6, 0, z);
  const coat = paint("#e2b04e");
  const patch = paint("#8a5426");
  const neck = new THREE.Group();
  neck.position.set(1, 2.7, 0);
  const head = new THREE.Group();
  head.position.set(0, 3, 0);
  const tongue = part(box, paint("#5a4a78"), [1.15, -0.25, 0], [0.7, 0.08, 0.18]);
  head.add(
    part(ball, coat, [0.35, 0, 0], [0.7, 0.34, 0.32]),
    part(ball, paint("#c98f4a"), [0.85, -0.08, 0], [0.32, 0.24, 0.26]),
    ...[-1, 1].flatMap((side) => [
      part(box, patch, [-0.05, 0.5, side * 0.14], [0.08, 0.45, 0.08]),
      part(ball, patch, [-0.05, 0.76, side * 0.14], [0.1, 0.1, 0.1]),
      part(ball, paint("#1c1512"), [0.4, 0.14, side * 0.28], [0.09, 0.1, 0.07]),
      part(ball, coat, [-0.15, 0.2, side * 0.42], [0.12, 0.1, 0.26]),
    ]),
    tongue
  );
  neck.add(
    part(box, coat, [0, 1.4, 0], [0.5, 3.2, 0.46]),
    ...[0.4, 1.1, 1.8, 2.5].flatMap((y, i) => [part(box, patch, [i % 2 ? 0.1 : -0.1, y, 0.22], [0.28, 0.36, 0.06]), part(box, patch, [0.24, y + 0.3, i % 2 ? 0.08 : -0.08], [0.06, 0.34, 0.24])]),
    head
  );
  root.add(
    part(ball, coat, [0, 2.4, 0], [1.4, 0.75, 0.66]),
    ...[[-0.9, 0.35], [0.9, 0.35], [-0.9, -0.35], [0.9, -0.35]].map(([dx, dz]) => part(box, coat, [dx, 1, dz], [0.22, 2, 0.22])),
    ...[[-0.8, 2.6], [-0.2, 2.75], [0.45, 2.55], [-0.45, 2.15], [0.2, 2.2]].map(([dx, y]) => part(ball, patch, [dx, y, 0.5], [0.26, 0.2, 0.16])),
    neck
  );
  return { root, neck, head, tongue };
};

const makePenguin = () => {
  const root = new THREE.Group();
  const black = paint("#1f2026");
  const orange = paint("#f0982a");
  root.add(
    part(ball, black, [0, 0.45, 0], [0.27, 0.45, 0.25]),
    part(ball, paint("#f7f5ee"), [0, 0.42, 0.08], [0.21, 0.37, 0.2]),
    part(ball, black, [0, 0.94, 0], [0.19, 0.19, 0.19]),
    part(box, orange, [0, 0.92, 0.23], [0.08, 0.06, 0.18]),
    ...[-1, 1].flatMap((side) => [part(box, black, [side * 0.27, 0.5, 0], [0.06, 0.42, 0.18]), part(box, orange, [side * 0.12, 0.03, 0.12], [0.14, 0.05, 0.24])])
  );
  return root;
};

const makeLion = () => {
  const root = new THREE.Group();
  const { x, z } = PENS.lion;
  root.position.set(x + 2.4, 0, z);
  const coat = paint("#d9a24a");
  const mane = paint("#8a4a1e");
  const body = part(ball, coat, [-0.7, 0.6, 0], [1.35, 0.6, 0.62]);
  root.add(
    part(box, paint("#9a9488"), [-0.4, 0.08, 0], [4, 0.24, 2.6]),
    body,
    part(ball, mane, [0.75, 0.85, 0], [0.62, 0.72, 0.72]),
    part(ball, coat, [1.1, 0.8, 0], [0.42, 0.42, 0.42]),
    part(ball, paint("#efd6a0"), [1.42, 0.68, 0], [0.2, 0.18, 0.24]),
    part(ball, paint("#26181a"), [1.58, 0.76, 0], [0.07, 0.06, 0.09]),
    ...[-1, 1].flatMap((side) => [
      part(ball, mane, [0.75, 1.5, side * 0.42], [0.16, 0.18, 0.16]),
      part(box, paint("#26181a"), [1.42, 0.92, side * 0.18], [0.04, 0.04, 0.14]),
      part(ball, coat, [1.2, 0.26, side * 0.36], [0.6, 0.16, 0.18]),
    ]),
    part(box, coat, [-2.2, 0.35, 0.3], [1.1, 0.1, 0.1]),
    part(ball, mane, [-2.8, 0.36, 0.3], [0.2, 0.15, 0.15])
  );
  return { root, body };
};

const makeGorilla = () => {
  const root = new THREE.Group();
  const { x, z } = PENS.gorilla;
  root.position.set(x - 2.8, 0, z);
  const fur = paint("#2b2a30");
  const skin = paint("#4a464c");
  const arm = new THREE.Group();
  arm.position.set(-0.7, 1.7, 0);
  arm.add(part(ball, fur, [0, -0.6, 0.2], [0.26, 0.8, 0.28]), part(ball, skin, [0, -1.25, 0.35], [0.2, 0.18, 0.22]), part(box, paint("#8a5a30"), [0, -1.25, 1], [0.12, 0.12, 1.4]));
  root.add(
    part(ball, fur, [0, 1.15, 0], [0.85, 0.95, 0.65]),
    part(ball, skin, [0, 1.25, 0.45], [0.5, 0.5, 0.25]),
    part(ball, fur, [0, 2.15, 0.1], [0.46, 0.5, 0.46]),
    part(ball, skin, [0, 2.06, 0.42], [0.32, 0.3, 0.2]),
    part(box, fur, [0, 2.3, 0.48], [0.6, 0.12, 0.2]),
    ...[-1, 1].flatMap((side) => [part(ball, paint("#f4efe4"), [side * 0.13, 2.18, 0.58], [0.06, 0.06, 0.04]), part(ball, fur, [side * 0.45, 0.35, 0.35], [0.32, 0.32, 0.55])]),
    part(ball, fur, [0.75, 1.1, 0.2], [0.26, 0.8, 0.28]),
    arm
  );
  return { root, arm };
};

/** Two seats, and nobody steering. */
const makePedalo = (colour: string) => {
  const root = new THREE.Group();
  root.add(
    ...[-0.55, 0.55].map((x) => part(box, paint(colour), [x, 0.18, 0], [0.4, 0.4, 2.4])),
    part(box, paint("#f4efe4"), [0, 0.42, 0], [1.5, 0.12, 1.7]),
    part(box, paint(colour), [0, 0.75, -0.6], [1.4, 0.6, 0.12])
  );
  const crew = [passerBy(SKIN.brown, ["short", HAIR.black], "#d8604a", BLACK, { beard: true }), passerBy(SKIN.pale, ["long", HAIR.ginger], "#5a8ab0", BLACK, {})].map((look, i) => {
    const person = makePerson(look).root;
    person.position.set(i ? 0.38 : -0.38, -0.25, -0.1);
    person.scale.setScalar(0.85);
    return person;
  });
  root.add(...crew);
  return root;
};
const PEDALOS = [
  { colour: "#d2372f", far: { x: 3.6, z: 6 }, speed: 0.22, from: 0 },
  { colour: "#e8c84a", far: { x: 3.6, z: 6 }, speed: 0.22, from: Math.PI },
];

const CAMPERS: Person[] = [
  passerBy(SKIN.light, ["bald", HAIR.brown], "#4affea", BLACK, { build: 1.2 }),
  passerBy(SKIN.dark, ["bun", HAIR.black], "#ff9ad0", BLACK, {}),
  passerBy(SKIN.pale, ["short", HAIR.grey], "#ffd02a", BLACK, { old: true, glasses: true }),
  passerBy(SKIN.olive, ["long", HAIR.brown], "#b06aff", BLACK, { build: 1.1 }),
  passerBy(SKIN.brown, ["short", HAIR.black], "#6aff7a", BLACK, { beard: true, height: 1.06 }),
  passerBy(SKIN.pale, ["bob", HAIR.blonde], "#ff6a6a", BLACK, { height: 0.93 }),
];

const makeStill = () => {
  const still = new THREE.Group();
  const { minX, maxX, minZ, maxZ } = BROAD_WALK;
  const roses = ROSE_BEDS.flatMap(({ x, z, w, d }) => Array.from({ length: 15 }, (_, i) => ({ x: x - w / 2 + 0.4 + (i % 5) * 0.65, z: z - d / 2 + 0.45 + Math.floor(i / 5) * 0.75 })));
  still.add(
    flat("#d8c49a", minX, maxX, minZ, maxZ, ON_GRASS),
    copies(box, "#5a4030", ROSE_BEDS.map(({ x, z, w, d }) => ({ at: [x, 0.12, z] as Vec, size: [w, 0.24, d] as Vec }))),
    copies(ball, "#3f7a3a", roses.map(({ x, z }) => ({ at: [x, 0.42, z] as Vec, size: [0.32, 0.3, 0.32] as Vec }))),
    ...["#d2273f", "#f4a8c0", "#f7efe0"].map((colour, i) => copies(ball, colour, roses.filter((_, n) => n % 3 === i).map(({ x, z }) => ({ at: [x, 0.74, z + 0.08] as Vec, size: [0.17, 0.15, 0.17] as Vec })))),
    ...[[LAKE.minX - 0.3, LAKE.maxX + 0.3, LAKE.minZ - 0.3, LAKE.minZ], [LAKE.minX - 0.3, LAKE.maxX + 0.3, LAKE.maxZ, LAKE.maxZ + 0.3], [LAKE.maxX, LAKE.maxX + 0.3, LAKE.minZ, LAKE.maxZ], [LAKE.minX - 0.3, LAKE.minX, LAKE.minZ, LAKE.maxZ]].map(([x1, x2, z1, z2]) => flat("#b9b2a2", x1, x2, z1, z2, HEIGHTS.road + 0.05)),
    makePens(),
    // For the penguins to not use.
    part(drum, paint("#f4f7f9"), [PENS.penguins.x + 3.6, 0.3, PENS.penguins.z - 3], [1.4, 0.6, 1.2])
  );
  still.updateMatrixWorld(true);
  still.traverse((thing) => {
    thing.matrixAutoUpdate = false;
  });
  return still;
};

export const makePark = () => {
  const root = new THREE.Group();
  const giraffe = makeGiraffe();
  const lion = makeLion();
  const gorilla = makeGorilla();
  const penguins = createZoo().penguins.map(makePenguin);
  const pedalos = PEDALOS.map(({ colour }) => makePedalo(colour));
  const instructor = makePerson(passerBy(SKIN.deep, ["bun", HAIR.black], "#ff7a1a", BLACK, { height: 1.08, headwear: { style: "cap", colour: "#26262c" }, holds: "clipboard" })).root;
  instructor.position.set(INSTRUCTOR.x, 0, INSTRUCTOR.z);
  instructor.rotation.y = Math.PI / 2;
  const campers = BOOT_CAMP.map(({ x, z }, i) => {
    const camper = makePerson(CAMPERS[i]).root;
    camper.position.set(x, 0, z);
    camper.rotation.y = -Math.PI / 2;
    return camper;
  });
  const animals = [giraffe.root, lion.root, gorilla.root];
  root.add(makeStill(), ...animals, ...penguins, ...pedalos, instructor, ...campers);

  const draw = (zoo: Zoo, player: Point, time: number, calm: boolean, isInView: (at: Point) => boolean) => {
    const now = calm ? 0 : time;
    for (const thing of [...animals, instructor, ...campers]) thing.visible = isInView(thing.position);

    // Bends down over the fence, has a good lick, and goes back up.
    const lick = Math.sin((1 - zoo.lickFor / LICK_SECONDS) * Math.PI) * (zoo.lickFor > 0 ? 1 : 0);
    giraffe.neck.rotation.z = -0.15 - lick * 1.25 + Math.sin(now * 0.7) * 0.04;
    giraffe.head.rotation.z = 0.1 + lick * 0.8;
    giraffe.neck.rotation.y = THREE.MathUtils.clamp((giraffe.root.position.z - player.z) * 0.08, -0.6, 0.6);
    giraffe.tongue.visible = lick > 0.3;

    lion.body.scale.y = 0.6 + Math.sin(now * 1.3) * 0.03;
    gorilla.root.rotation.y = Math.atan2(player.x - gorilla.root.position.x, player.z - gorilla.root.position.z);
    const copied = zoo.copyFor > 0 ? 1 - zoo.copyFor / COPY_SECONDS : 0;
    gorilla.arm.rotation.set(-Math.sin(copied * Math.PI) * 1.2, 0, 0);

    zoo.penguins.forEach(({ x, z, facing }, i) => {
      penguins[i].visible = isInView({ x, z });
      penguins[i].position.set(x, ON_GRASS, z);
      penguins[i].rotation.set(0, facing, Math.sin(now * 9 + i) * 0.12);
    });
    PEDALOS.forEach(({ far, speed, from }, i) => {
      const angle = from + now * speed;
      const at = { x: (LAKE.minX + LAKE.maxX) / 2 + Math.cos(angle) * far.x, z: (LAKE.minZ + LAKE.maxZ) / 2 + Math.sin(angle) * far.z };
      pedalos[i].visible = isInView(at);
      pedalos[i].position.set(at.x, HEIGHTS.road + Math.sin(now * 1.6 + i) * 0.03, at.z);
      const way = Math.sign(speed);
      pedalos[i].rotation.y = Math.atan2(-Math.sin(angle) * far.x * way, Math.cos(angle) * far.z * way);
    });
    campers.forEach((camper, i) => {
      // One of them is always late.
      camper.position.y = calm ? 0 : Math.abs(Math.sin(time * 4 - (i === 2 ? 0.9 : 0))) * (i === 2 ? 0.14 : 0.35);
    });
  };
  return { root, draw };
};
