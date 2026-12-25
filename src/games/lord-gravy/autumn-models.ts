// Pumpkins, ghosts, goths, a bonfire and a Guy.
import * as THREE from "three";
import { BUILDINGS, type Point } from "./camden";
import { costumeFor, makeCostume } from "./costumes";
import { BIG_PUMPKIN, BONFIRE, GOTHS, GUY, KIDS } from "./events";
import { ball, box, copies, makeSign, paint, part, shadow, type Vec } from "./models";
import { GOTH_LOOKS, KID_LOOKS } from "./people";
import { makePerson } from "./person-model";
import { makeDriver } from "./quest-models";

const ORANGE = "#e8761e";
const lit = (color: string) => new THREE.MeshBasicMaterial({ color });

const makePumpkins = (places: (Point & { size: number })[]) => {
  const root = new THREE.Group();
  const glow = copies(
    box,
    "#ffd23f",
    places.flatMap(({ x, z, size }) =>
      [
        { x: -0.4, y: 0.95, w: 0.28 },
        { x: 0.4, y: 0.95, w: 0.28 },
        { x: 0, y: 0.5, w: 0.9 },
      ].map(({ x: across, y, w }) => ({
        at: [x + across * size, y * size, z + 0.93 * size] as Vec,
        size: [w * size, 0.2 * size, 0.2 * size] as Vec,
      }))
    )
  );
  glow.material.emissive.set("#ffb020");
  root.add(
    copies(
      ball,
      ORANGE,
      places.map(({ x, z, size }) => ({ at: [x, 0.75 * size, z], size: [size, 0.78 * size, size] }))
    ),
    copies(
      box,
      "#4f6b2a",
      places.map(({ x, z, size }) => ({ at: [x, 1.6 * size, z], size: [0.18 * size, 0.35 * size, 0.18 * size] }))
    ),
    glow
  );
  return root;
};

export const makeHalloween = () => {
  const root = new THREE.Group();
  const doorsteps = BUILDINGS.filter(({ sign }) => sign).flatMap(({ x, z, d }) =>
    [-1.7, 1.7].map((side) => ({ x: x + side, z: z + d / 2 + 0.45, size: 0.36 }))
  );
  const goths = GOTH_LOOKS.map((look, i) => {
    const { root: goth } = makePerson(look);
    goth.position.set(GOTHS.x + (i === 0 ? -0.55 : 0.55), 0, GOTHS.z);
    goth.rotation.y = i === 0 ? 0.3 : -0.3;
    return goth;
  });
  const kids = KID_LOOKS.map((look, i) => {
    const { root: kid } = makePerson(look);
    const costume = costumeFor(look, i);
    if (costume) {
      const outfit = makeCostume(costume, look, i);
      outfit.visible = true;
      kid.add(outfit);
    }
    const group = KIDS[Math.floor(i / 3)];
    const place = i % 3;
    kid.position.set(group.x + (place - 1) * 0.7, 0, group.z + (place === 1 ? 0.25 : 0));
    kid.rotation.y = (1 - place) * 0.4;
    return kid;
  });
  root.add(makePumpkins([...doorsteps, { ...BIG_PUMPKIN, size: 1.05 }]), ...goths, ...kids);
  /** Full of sugar. */
  const draw = (time: number, calm: boolean) => {
    kids.forEach((kid, i) => {
      kid.position.y = calm ? 0 : Math.abs(Math.sin(time * 5 + i * 1.7)) * 0.16;
    });
  };
  return { root, draw };
};

const makeFire = () => {
  const root = new THREE.Group();
  root.position.set(BONFIRE.x, 0, BONFIRE.z);
  const wood = paint("#5a3016");
  for (let i = 0; i < 7; i += 1) {
    const angle = (i / 7) * Math.PI * 2;
    const log = part(box, wood, [Math.sin(angle) * 0.5, 0.6, Math.cos(angle) * 0.5], [0.2, 1.5, 0.2]);
    log.rotation.set(-Math.cos(angle) * 0.6, 0, Math.sin(angle) * 0.6);
    root.add(log);
  }
  const flames = [
    { color: "#e8441e", r: 0.75, h: 2.3 },
    { color: "#ff8a1e", r: 0.52, h: 1.8 },
    { color: "#ffd23f", r: 0.3, h: 1.2 },
  ].map(({ color, r, h }, i) => part(new THREE.ConeGeometry(r, h, 7), lit(color), [0, 0.3 + h / 2, i * 0.22]));
  root.add(shadow(1.2), ...flames);
  return { root, flames };
};

/** Sat in a cardboard box, which is still better built than the truck. */
const makeGuy = () => {
  const root = new THREE.Group();
  root.position.set(GUY.x, 0, GUY.z);
  const guy = makeDriver();
  guy.position.set(0, 0.75, 0);
  guy.rotation.z = 0.12;
  const card = paint("#b98a55");
  const straw = paint("#e3c65a");
  const sign = makeSign("Penny for the Guy", 2.4);
  sign.position.set(0, 0.55, 0.62);
  root.add(
    shadow(1.1),
    part(box, card, [0, 0.45, 0], [2, 0.8, 1.1]),
    guy,
    ...[-0.5, 0.5].map((side) => part(box, straw, [side, 1.15, 0.1], [0.4, 0.12, 0.14])),
    sign
  );
  return root;
};

const SPARKS = 48;
const BURST_SECONDS = 2.6;
const COLOURS = ["#ff5a4f", "#ffd23f", "#6fc3ff", "#8fe07a"];

const makeFireworks = () => {
  // Spread evenly over a ball, all of them flying outwards.
  const ways = new Float32Array(
    Array.from({ length: SPARKS }, (_, i) => {
      const y = 1 - ((i + 0.5) / SPARKS) * 2;
      const out = Math.sqrt(1 - y * y);
      return [Math.sin(i * 2.4) * out, y, Math.cos(i * 2.4) * out];
    }).flat()
  );
  const shape = new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(ways, 3));
  return COLOURS.map((color) => {
    const material = new THREE.PointsMaterial({ color, size: 0.32, transparent: true, depthWrite: false, fog: false });
    return { points: new THREE.Points(shape, material), round: -1 };
  });
};

export const makeBonfireNight = () => {
  const root = new THREE.Group();
  const fire = makeFire();
  const fireworks = makeFireworks();
  root.add(fire.root, makeGuy(), ...fireworks.map(({ points }) => points));

  /** Low over the rooftops near him, because the camera never looks up. */
  const draw = (time: number, near: Point, calm: boolean) => {
    fire.flames.forEach((flame, i) => {
      flame.scale.y = calm ? 1 : 1 + Math.sin(time * (7 + i * 2) + i) * 0.12;
    });
    fireworks.forEach((firework, i) => {
      const { points } = firework;
      points.visible = !calm;
      const clock = time / BURST_SECONDS + i / fireworks.length;
      const round = Math.floor(clock);
      const age = clock - round;
      if (round !== firework.round) {
        firework.round = round;
        points.position.set(near.x + (Math.random() - 0.5) * 22, 0, near.z - 5 - Math.random() * 9);
      }
      points.position.y = 7 - age * age * 1.5;
      points.scale.setScalar(0.2 + (1 - (1 - age) ** 3) * 3);
      points.material.opacity = 1 - age * age;
    });
  };
  return { root, draw };
};
