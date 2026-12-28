// The Black Gravy, Terry Macadam, and what's left of Islington's street lamps.
import * as THREE from "three";
import { ARENA, type Creeper, type Fight, sizeOf, TERRY } from "./black-gravy";
import type { Point } from "./camden";
import type { Tar } from "./gravy-jugs";
import { ball, box, makeMarker, makeSign, paint, part } from "./models";
import { DENIM, HAIR, passerBy, SKIN } from "./people";
import { makePerson } from "./person-model";

const TAR = new THREE.MeshPhongMaterial({ color: "#2a1a12", emissive: "#150a05", shininess: 70, specular: "#a8764a", flatShading: true });
const EYE = new THREE.MeshBasicMaterial({ color: "#ffb52e" });
const PUPIL = new THREE.MeshBasicMaterial({ color: "#1a0800" });
const disc = new THREE.CylinderGeometry(1, 1, 0.06, 18);
const cone = new THREE.ConeGeometry(0.34, 0.9, 10);
const band = new THREE.CylinderGeometry(0.2, 0.26, 0.18, 10);
const LAMPS: Point[] = [248, 260, 276, 290].map((x) => ({ x, z: 69.2 })).concat([24, 36, 50, 62].map((z) => ({ x: 266.6, z })), [290, 312, 332, 354].map((x) => ({ x, z: 33.4 })));
/** How close anything has to get to put one out. */
const PUTS_OUT = 8;
const STAYS_OUT = 9;

const makeCone = ({ x, z }: Point, y = 0) => {
  const root = new THREE.Group();
  root.position.set(x, y, z);
  root.add(part(box, paint("#ff6a1a"), [0, 0.04, 0], [0.75, 0.08, 0.75]), part(cone, paint("#ff6a1a"), [0, 0.5, 0]), part(band, paint("#ffffff"), [0, 0.45, 0]));
  return root;
};
/** Cross, and getting crosser. */
const makeEyes = (size: number, y: number, z: number) =>
  [-1, 1].flatMap((side) => {
    const brow = part(box, TAR, [side * size * 1.3, y + size * 1.05, z + size * 0.55], [size * 2, size * 0.5, size * 0.5]);
    brow.rotation.z = side * 0.45;
    return [part(ball, EYE, [side * size * 1.3, y, z], [size, size, size * 0.7]), part(ball, PUPIL, [side * size * 1.15, y, z + size * 0.6], [size * 0.4, size * 0.5, size * 0.3]), brow];
  });

const makeCreeper = () => {
  const root = new THREE.Group();
  const body = part(ball, TAR, [0, 0.15, 0], [1.05, 0.5, 0.9]);
  // It found this, and it's very pleased with it.
  const hat = makeCone({ x: 0, z: -0.1 }, 0.5);
  hat.scale.setScalar(0.7);
  root.add(part(disc, TAR, [0, 0.09, 0], [1.3, 1, 1.1]), body, ...makeEyes(0.24, 0.55, 0.68), hat);
  return { root, body };
};

/** Ten feet of it, with a mouth full of road. */
const makeMonster = () => {
  const root = new THREE.Group();
  const lumps = [
    part(ball, TAR, [0, 0.5, 0], [2, 0.9, 1.7]),
    part(ball, TAR, [0.1, 1.5, 0], [1.45, 1, 1.25]),
    part(ball, TAR, [-0.05, 2.5, 0], [1.05, 0.9, 0.95]),
  ];
  const arms = [-1, 1].map((side) => {
    const arm = new THREE.Group();
    arm.position.set(side * 1.2, 1.9, 0.2);
    arm.add(part(ball, TAR, [side * 0.5, -0.1, 0.3], [0.75, 0.32, 0.35]), part(ball, TAR, [side * 1, 0.1, 0.6], [0.42, 0.42, 0.42]));
    return arm;
  });
  const mouth = part(ball, PUPIL, [0, 2.1, 0.86], [0.5, 0.24, 0.2]);
  const teeth = [-0.26, 0, 0.26].map((x) => part(box, paint("#f4efe4"), [x, 2.22, 1], [0.12, 0.14, 0.08]));
  // Further back, so that it doesn't cover its face from up here.
  const hat = makeCone({ x: 0, z: -0.45 }, 3.1);
  hat.scale.setScalar(1.2);
  root.add(part(disc, TAR, [0, 0.09, 0], [2.6, 1, 2.2]), ...lumps, ...arms, mouth, ...teeth, ...makeEyes(0.36, 2.7, 0.8), hat);
  return { root, lumps, arms };
};

const makeBottle = () => {
  const root = new THREE.Group();
  const red = paint("#d8261c");
  root.add(
    part(new THREE.CylinderGeometry(0.34, 0.38, 1, 12), red, [0, 0.6, 0]),
    part(new THREE.CylinderGeometry(0.13, 0.32, 0.35, 12), red, [0, 1.27, 0]),
    part(new THREE.CylinderGeometry(0.15, 0.15, 0.2, 12), paint("#ffffff"), [0, 1.5, 0]),
    part(new THREE.CylinderGeometry(0.39, 0.39, 0.42, 12), paint("#fff6e0"), [0, 0.62, 0])
  );
  return root;
};

const makeLamp = ({ x, z }: Point) => {
  const root = new THREE.Group();
  root.position.set(x, 0, z);
  const light = new THREE.Group();
  const glow = new THREE.MeshBasicMaterial({ color: "#ffcf70", transparent: true, opacity: 0.2, depthWrite: false });
  light.add(part(ball, new THREE.MeshBasicMaterial({ color: "#ffe2a0" }), [0, 3.5, 0], [0.24, 0.3, 0.24]), part(disc, glow, [0, 0.07, 0], [2.8, 1, 2.8]));
  root.add(part(box, paint("#1c1f26"), [0, 1.65, 0], [0.12, 3.3, 0.12]), part(box, paint("#1c1f26"), [0, 3.85, 0], [0.42, 0.1, 0.42]), light);
  return { root, light, at: { x, z }, out: 0 };
};

export type TarScene = { stage: Tar["stage"]; isDark: boolean; creepers: Creeper[]; fight: Fight | null };

export const makeBlackGravy = () => {
  const root = new THREE.Group();
  // Everything that's only there while it's on the loose.
  const trouble = new THREE.Group();
  const creepers = Array.from({ length: 5 }, makeCreeper);
  const monster = makeMonster();
  const bottle = makeBottle();
  const lamps = LAMPS.map(makeLamp);
  const { root: terry } = makePerson(passerBy(SKIN.light, ["bald", HAIR.grey], "#3a4a5a", DENIM, { build: 1.2, beard: true, over: { style: "hiVis", colour: "#ff8a1a" }, holds: "clipboard" }));
  terry.position.set(TERRY.x, 0, TERRY.z);
  const arrow = makeMarker(TERRY.id, TERRY.x, TERRY.z);
  // Its best work. Not one pothole.
  const road = part(box, paint("#34313a"), [(ARENA.minX + 267) / 2, 0.045, 71.75], [267 - ARENA.minX, 0.03, 3.5]);
  const sign = makeSign("ROAD BY GRAVY", 4.6);
  sign.position.set(246.5, 1.3, 79);
  const ring = new THREE.MeshBasicMaterial({ color: "#ff5a1a", transparent: true, opacity: 0.55, depthWrite: false });
  const blobs = Array.from({ length: 6 }, () => ({
    target: part(new THREE.RingGeometry(1.05, 1.4, 24).rotateX(-Math.PI / 2), ring, [0, 0.13, 0]),
    lump: part(ball, TAR, [0, 0, 0], [0.6, 0.6, 0.6]),
    patch: part(disc, TAR, [0, 0.09, 0], [1.4, 1, 1.4]),
  }));
  trouble.add(...lamps.map((lamp) => lamp.root), ...[242.6, 252.5, 262].map((x) => makeCone({ x, z: 78.2 })), sign);
  root.add(trouble, road, terry, arrow, ...creepers.map((creeper) => creeper.root), monster.root, bottle, ...blobs.flatMap(({ target, lump, patch }) => [target, lump, patch]));

  const drawFight = (fight: Fight | null, player: Point, time: number, calm: boolean) => {
    monster.root.visible = fight !== null;
    bottle.visible = Boolean(fight?.ketchup) && !fight?.hasKetchup;
    blobs.forEach(({ target, lump, patch }, i) => {
      const blob = fight?.blobs[i];
      target.visible = lump.visible = blob !== undefined && blob.lands > 0;
      patch.visible = blob !== undefined && blob.lands === 0;
      if (!blob) return;
      for (const thing of [target, lump, patch]) Object.assign(thing.position, { x: blob.x, z: blob.z });
      lump.position.y = 0.4 + blob.lands * 8;
    });
    if (!fight) return;
    const size = sizeOf(fight);
    const wobble = calm ? 0 : Math.sin(time * (fight.stunnedFor > 0 ? 22 : 5)) * 0.06;
    monster.root.position.set(fight.x, 0, fight.z);
    monster.root.scale.set(size * (1.05 + wobble), size * (1.05 - wobble), size * (1.05 + wobble));
    monster.root.rotation.y = Math.atan2(player.x - fight.x, player.z - fight.z);
    monster.arms.forEach((arm, i) => {
      arm.rotation.z = (i === 0 ? -1 : 1) * (calm ? 0.4 : 0.4 + Math.sin(time * 4 + i * 2) * 0.35);
    });
    if (!fight.ketchup) return;
    bottle.position.set(fight.ketchup.x, calm ? 0.2 : 0.3 + Math.sin(time * 4) * 0.15, fight.ketchup.z);
    if (!calm) bottle.rotation.y = time * 2;
  };

  const draw = ({ stage, creepers: about, fight, isDark }: TarScene, player: Point, nearbyId: string | undefined, dt: number, time: number, calm: boolean) => {
    root.visible = stage !== "asleep";
    if (!root.visible) return;
    trouble.visible = isDark;
    arrow.visible = nearbyId !== TERRY.id && !fight;
    arrow.position.y = 2.9 + (calm ? 0 : Math.sin(time * 3) * 0.15);
    creepers.forEach(({ root: creeper, body }, i) => {
      const at = about[i];
      // They've all gone back into the big one.
      creeper.visible = isDark && !fight && at !== undefined;
      if (!at) return;
      creeper.position.set(at.x, 0, at.z);
      creeper.rotation.y = Math.atan2(player.x - at.x, player.z - at.z);
      const ooze = calm ? 0 : Math.sin(time * 4 + i * 2) * 0.1;
      body.scale.set(1.05 + ooze, 0.5 - ooze * 0.6, 0.9 + ooze);
    });
    const culprits: Point[] = fight ? [fight] : about;
    for (const lamp of lamps) {
      const isNear = culprits.some(({ x, z }) => Math.hypot(x - lamp.at.x, z - lamp.at.z) < PUTS_OUT);
      lamp.out = isNear ? STAYS_OUT : Math.max(0, lamp.out - dt);
      lamp.light.visible = lamp.out === 0;
    }
    drawFight(fight, player, time, calm);
  };
  return { root, draw };
};
