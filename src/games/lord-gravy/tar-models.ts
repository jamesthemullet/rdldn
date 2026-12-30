// The road outside The Islington Town House, the people who've run out of tar, and his footprints.
import * as THREE from "three";
import { ball, box, copies, flat, paint, part, type Vec } from "./models";
import { BLACK, DENIM, HAIR, type Person, passerBy, SKIN } from "./people";
import { makePerson } from "./person-model";
import { FOREMAN, MOST_PRINTS, type Print, type RoadState, type Roller, rollerBlock, TAR_GANG, TAR_ROAD } from "./tar";

/** Above the road, and below his shadow. */
const SURFACE = 0.045;
const PRINT = 0.08;
const HI_VIS = { style: "hiVis", colour: "#ff8a1a" } as const;
// No cap. From up here its peak would hide his face.
const BOSS: Person = passerBy(SKIN.brown, ["short", HAIR.grey], "#3a4a5a", DENIM, { build: 1.2, beard: true, over: HI_VIS });
const GANG: Person[] = [
  passerBy(SKIN.light, ["bun", HAIR.ginger], "#5a6a4a", DENIM, { over: HI_VIS, headwear: { style: "cap", colour: "#f2d23a" } }),
  passerBy(SKIN.deep, ["short", HAIR.black], "#7a3a4a", BLACK, { height: 1.08, over: HI_VIS, headwear: { style: "cap", colour: "#f2d23a" }, holds: "phone" }),
  passerBy(SKIN.pale, ["bald", HAIR.grey], "#24344f", DENIM, { build: 1.2, old: true, over: HI_VIS, headwear: { style: "cap", colour: "#3a6ad0" } }),
];

const DRUM_RADIUS = 0.62;
const GARY: Person = passerBy(SKIN.pale, ["short", HAIR.ginger], "#4a5a6a", DENIM, { over: HI_VIS });

const makeRoller = () => {
  const root = new THREE.Group();
  const yellow = paint("#f2b81a");
  const steel = paint("#8a9098");
  const dark = paint("#26262c");
  const cylinder = new THREE.CylinderGeometry(DRUM_RADIUS, DRUM_RADIUS, 1.6, 16).rotateX(Math.PI / 2);
  // Something on each drum, or nobody could see it going round.
  const drums = [
    { x: -0.8, colour: steel, stripe: dark },
    { x: 0.85, colour: dark, stripe: steel },
  ].map(({ x, colour, stripe }) => {
    const drum = new THREE.Group();
    drum.position.set(x, DRUM_RADIUS, 0);
    drum.add(part(cylinder, colour, [0, 0, 0]), ...[0, 1, 2, 3].map((i) => {
      const at = (i * Math.PI) / 2;
      const bar = part(box, stripe, [Math.cos(at) * DRUM_RADIUS, Math.sin(at) * DRUM_RADIUS, 0], [0.05, 0.16, 1.62]);
      bar.rotation.z = at;
      return bar;
    }));
    return drum;
  });
  const cab = new THREE.Group();
  const gary = makePerson(GARY).root;
  gary.position.set(0.35, 0.55, 0);
  gary.rotation.y = -Math.PI / 2;
  cab.add(
    part(box, yellow, [-0.35, 1.15, 0], [1.1, 0.55, 1.1]),
    part(box, yellow, [0.85, 1.15, 0], [0.6, 0.55, 1.1]),
    part(box, dark, [-0.7, 1.75, 0.3], [0.12, 0.7, 0.12]),
    gary
  );
  root.add(...drums, cab);
  return { root, drums, cab };
};

export const makeTarRoad = () => {
  const root = new THREE.Group();
  const { minX, maxX, minZ, maxZ } = TAR_ROAD;
  const middle = (minZ + maxZ) / 2;
  const unlaid = new THREE.Group();
  const cones = Array.from({ length: 6 }, (_, i) => minX + 0.6 + i * 2.2).flatMap((x) => [minZ + 0.2, maxZ - 0.2].map((z) => ({ x, z })));
  const stones = Array.from({ length: 50 }, (_, i) => ({
    at: [minX + 0.4 + ((i * 7.3) % (maxX - minX - 0.8)), SURFACE + 0.02, minZ + 0.4 + ((i * 1.7) % (maxZ - minZ - 0.8))] as Vec,
    size: [0.12, 0.08, 0.1] as Vec,
  }));
  unlaid.add(
    flat("#9a8a74", minX, maxX, minZ, maxZ, SURFACE),
    copies(ball, "#7a6c5a", stones),
    copies(new THREE.ConeGeometry(0.24, 0.7, 8), "#ff7a1a", cones.map(({ x, z }) => ({ at: [x, 0.38, z] as Vec, size: [1, 1, 1] as Vec }))),
    copies(box, "#ff7a1a", cones.map(({ x, z }) => ({ at: [x, 0.07, z] as Vec, size: [0.55, 0.06, 0.55] as Vec })))
  );
  const shine = new THREE.MeshPhongMaterial({ color: "#0c0908", specular: "#9aa4b4", shininess: 70 });
  const laid = part(box, shine, [(minX + maxX) / 2, SURFACE - 0.05, middle], [maxX - minX, 0.1, maxZ - minZ]);
  // Where the light catches it.
  const gloss = new THREE.MeshBasicMaterial({ color: "#8a94a6", transparent: true, opacity: 0.35, depthWrite: false });
  const streaks = [1.4, 4.6, 5.3, 8.9].map((along, i) => {
    const streak = part(box, gloss, [minX + along, SURFACE + 0.005, middle + (i % 2 ? 0.5 : -0.4)], [i % 2 ? 0.12 : 0.3, 0.005, 1.7]);
    streak.rotation.y = -0.7;
    return streak;
  });
  const roller = makeRoller();
  const steam = Array.from({ length: 7 }, (_, i) => {
    const puff = part(ball, new THREE.MeshBasicMaterial({ color: "#e8e4dc", transparent: true, opacity: 0.2, depthWrite: false }), [minX + 1 + i * 1.7, 0.6, middle + ((i % 3) - 1)], [0.4, 0.3, 0.4]);
    return puff;
  });
  const boss = makePerson(BOSS).root;
  boss.position.set(FOREMAN.x, 0, FOREMAN.z);
  const gang = TAR_GANG.map(({ x, z }, i) => {
    const { root: person } = makePerson(GANG[i]);
    person.position.set(x, 0, z);
    person.rotation.y = Math.atan2((minX + maxX) / 2 - x, middle - z);
    return person;
  });
  root.add(unlaid, laid, ...streaks, ...steam, boss, ...gang, roller.root);

  const draw = (state: RoadState, driven: Roller, time: number, calm: boolean) => {
    const { x, z } = rollerBlock(driven);
    roller.root.position.set(x, 0, z);
    for (const drum of roller.drums) drum.rotation.z = -x / DRUM_RADIUS;
    // It isn't a smooth ride.
    roller.cab.position.y = calm || state === "unlaid" ? 0 : Math.abs(Math.sin(time * 18)) * 0.03;
    for (const streak of streaks) streak.visible = state !== "unlaid";
    unlaid.visible = state === "unlaid";
    laid.visible = state !== "unlaid";
    steam.forEach((puff, i) => {
      puff.visible = state === "wet";
      const rise = calm ? 0.4 : (time * 0.25 + i * 0.37) % 1;
      puff.position.y = 0.3 + rise * 1.8;
      puff.material.opacity = (1 - rise) * 0.3;
    });
  };
  return { root, draw };
};

/** One draw call for all of them. */
export const makeFootprints = () => {
  const mesh = new THREE.InstancedMesh(ball, new THREE.MeshBasicMaterial({ color: "#0c0908" }), MOST_PRINTS);
  // They follow him about, so where the first one was says nothing about where they are now.
  mesh.frustumCulled = false;
  mesh.count = 0;
  const place = new THREE.Object3D();
  const draw = (prints: Print[]) => {
    mesh.count = prints.length;
    prints.forEach(({ x, z, facing }, i) => {
      place.position.set(x, PRINT, z);
      place.rotation.y = facing;
      place.scale.set(0.13, 0.015, 0.24);
      place.updateMatrix();
      mesh.setMatrixAt(i, place.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  };
  return { mesh, draw };
};
