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

const EGG_COLOURS = ["#f27fb2", "#ffd23f", "#4fa8f0", "#ff8a3d", "#9a5fd6", "#e8453c"];
/** Only the pea is green. */
const PEA_COLOUR = "#5da02f";
const EGG = { halfHeight: 0.65, radius: 0.46 };

/** The outline of an egg from one height to another, where 0 is the fat end and 1 is the pointy one. */
const eggShape = (from: number, to: number, grow = 0) =>
  new THREE.LatheGeometry(
    Array.from({ length: 13 }, (_, i) => {
      const turn = Math.PI * (from + ((to - from) * i) / 12);
      const radius = EGG.radius * Math.sin(turn) * (1 + 0.22 * Math.cos(turn));
      return new THREE.Vector2(Math.max(0, radius) + grow, -EGG.halfHeight * Math.cos(turn));
    }),
    18
  );

const makeEgg = (i: number) => {
  const root = new THREE.Group();
  root.position.set(EGGS[i].x, 0, EGGS[i].z);
  // Smooth, unlike nearly everything else here.
  const shell = part(eggShape(0, 1), new THREE.MeshLambertMaterial({ color: EGG_COLOURS[i] }), [0, 0, 0]);
  const icing = new THREE.MeshLambertMaterial({ color: "#fff6e0", side: THREE.DoubleSide });
  const stripes = [0.34, 0.5, 0.66].map((at) => part(eggShape(at - 0.025, at + 0.025, 0.012), icing, [0, 0, 0]));
  // The other giveaway: it looks cross.
  const brows = new THREE.Group();
  for (const side of [-1, 1]) {
    const brow = part(box, paint("#1f3d12"), [side * 0.15, 0.2, 0.39], [0.24, 0.08, 0.08]);
    brow.rotation.z = side * 0.5;
    brows.add(brow);
  }
  const egg = new THREE.Group();
  egg.add(shell, ...stripes, brows);
  egg.position.y = 0.66;
  // Tipped back, so that the camera sees an egg and not just the top of one.
  egg.rotation.x = -0.6;
  root.add(shadow(0.55), egg);
  return { root, shell, brows };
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
      const isPea = i === disguisedEgg(game);
      egg.shell.material.color.set(isPea ? PEA_COLOUR : EGG_COLOURS[i]);
      egg.brows.visible = isPea;
    });
  };
  return { root, draw };
};
