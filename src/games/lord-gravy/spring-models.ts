// What Mother's Day and Easter put on the street.
import * as THREE from "three";
import { disguisedEgg, EGGS } from "./eggs";
import { EGG_SIGN, FLOWER_STALL } from "./events";
import { ball, box, copies, makeSign, paint, part, shadow, type Vec } from "./models";
import type { Game } from "./sim";

export const makeMothersDay = () => {
  const { x, z, w, d } = FLOWER_STALL;
  const root = new THREE.Group();
  root.position.set(x, 0, z);
  const sign = makeSign("Flowers", 2.6);
  sign.position.set(0, 2.5, 0.5);
  const bunches = ["#e2405f", "#ffd23f", "#f3a9c8", "#ffffff"].map((color, c) =>
    copies(
      ball,
      color,
      Array.from({ length: 6 }, (_, i) => ({
        at: [-0.9 + c * 0.6 + (i % 3) * 0.13, 1.15 + (i % 2) * 0.14, -0.3 + Math.floor(i / 2) * 0.3] as Vec,
        size: [0.13, 0.13, 0.13] as Vec,
      }))
    )
  );
  root.add(
    part(box, paint("#4f7a4a"), [0, 0.45, 0], [w, 0.9, d]),
    part(box, paint("#2f6b34"), [0, 0.97, 0], [w - 0.2, 0.16, d - 0.2]),
    ...[-1.1, 1.1].map((side) => part(box, paint("#5a3016"), [side, 1.2, 0.4], [0.08, 2.4, 0.08])),
    ...bunches,
    sign
  );
  return root;
};

const makeEgg = (i: number) => {
  const root = new THREE.Group();
  root.position.set(EGGS[i].x, 0, EGGS[i].z);
  const shell = part(ball, paint("#8a4fc0"), [0, 0.5, 0], [0.38, 0.5, 0.38]);
  const ribbon = part(new THREE.CylinderGeometry(0.39, 0.39, 0.12, 10), paint("#ffd23f"), [0, 0.5, 0]);
  // The only giveaway: it looks cross.
  const brows = new THREE.Group();
  for (const side of [-1, 1]) {
    const brow = part(box, paint("#1f3d12"), [side * 0.13, 0.76, 0.33], [0.2, 0.06, 0.08]);
    brow.rotation.z = side * 0.5;
    brows.add(brow);
  }
  root.add(shadow(0.45), shell, ribbon, brows);
  return { root, brows };
};

export const makeEaster = () => {
  const root = new THREE.Group();
  const sign = makeSign("Easter Egg Hunt", 2.6);
  sign.position.set(EGG_SIGN.x, 1.5, EGG_SIGN.z + 0.2);
  const eggs = EGGS.map((_, i) => makeEgg(i));
  root.add(
    sign,
    ...[-0.7, 0.7].map((side) => part(box, paint("#5a3016"), [EGG_SIGN.x + side, 0.7, EGG_SIGN.z], [0.1, 1.4, 0.1])),
    ...eggs.map((egg) => egg.root)
  );
  const draw = (game: Game) => {
    eggs.forEach((egg, i) => {
      egg.root.visible = !game.eggs.includes(i);
      egg.brows.visible = i === disguisedEgg(game);
    });
  };
  return { root, draw };
};
