// Everything that comes out of the loft in December.
import * as THREE from "three";
import { BUILDINGS } from "./camden";
import { CHRISTMAS_TREE, WINE_STALL } from "./events";
import { ball, box, copies, makeSign, paint, part, shadow, type Vec } from "./models";

const LIGHTS = ["#ff3b2f", "#ffd23f", "#3fa7ff", "#4fd15a"];
const glow = (color: string) => new THREE.MeshBasicMaterial({ color });

const makeTree = () => {
  const root = new THREE.Group();
  root.position.set(CHRISTMAS_TREE.x, 0, CHRISTMAS_TREE.z);
  const green = paint("#1f5f35");
  const layers = [
    { y: 1.3, r: 1.3, h: 1.6 },
    { y: 2.3, r: 1, h: 1.5 },
    { y: 3.2, r: 0.7, h: 1.3 },
  ];
  root.add(
    shadow(1.3),
    part(box, paint("#5a3016"), [0, 0.3, 0], [0.3, 0.6, 0.3]),
    ...layers.map(({ y, r, h }) => part(new THREE.ConeGeometry(r, h, 9), green, [0, y, 0])),
    // The council's budget ran to a kebab.
    part(new THREE.CylinderGeometry(0.2, 0.12, 0.55, 8), paint("#8a4a24"), [0, 4.1, 0]),
    part(box, paint("#c9ced6"), [0, 4.1, 0], [0.05, 0.9, 0.05])
  );
  layers.forEach(({ y, r, h }, layer) => {
    for (let i = 0; i < 7; i += 1) {
      const angle = (i / 7) * Math.PI * 2 + layer;
      root.add(
        part(ball, glow(LIGHTS[(i + layer) % LIGHTS.length]), [Math.sin(angle) * r * 0.8, y - h * 0.3, Math.cos(angle) * r * 0.8], [
          0.1, 0.1, 0.1,
        ])
      );
    }
  });
  return root;
};

const makeWineStall = () => {
  const { x, z, w, d } = WINE_STALL;
  const root = new THREE.Group();
  root.position.set(x, 0, z);
  const awning = part(box, paint("#7a1f2b"), [0, 2.1, -0.3], [2.6, 0.12, 1.5]);
  awning.rotation.x = 0.25;
  const sign = makeSign("Mulled Wine", 2.6);
  sign.position.set(0, 2.5, 0.5);
  root.add(
    part(box, paint("#8a5a30"), [0, 0.45, 0], [w, 0.9, d]),
    part(new THREE.CylinderGeometry(0.4, 0.32, 0.5, 10), paint("#8a8d94"), [-0.5, 1.15, 0.1]),
    part(new THREE.CylinderGeometry(0.35, 0.35, 0.04, 10), paint("#6a1230"), [-0.5, 1.41, 0.1]),
    awning,
    sign
  );
  return root;
};

/** A string of lights along the front of every building with a sign. */
const makeLights = () =>
  LIGHTS.map((color, c) => {
    const bulbs = BUILDINGS.filter(({ sign }) => sign).flatMap(({ x, z, w, d, h }) =>
      Array.from({ length: Math.floor(w / 0.6) + 1 }, (_, i) => i)
        .filter((i) => i % LIGHTS.length === c)
        .map((i) => ({
          at: [x - w / 2 + i * 0.6, h - 0.15 - Math.abs(Math.sin(i * 0.8)) * 0.25, z + d / 2 + 0.2] as Vec,
          size: [0.12, 0.12, 0.12] as Vec,
        }))
    );
    const lights = copies(ball, color, bulbs);
    // Lit up, instead of waiting for the sun.
    lights.material.emissive.set(color);
    return lights;
  });

/** Sits on a head, with its brim this high up. */
export const makeSantaHat = (y: number) => {
  const hat = new THREE.Group();
  const cone = part(new THREE.ConeGeometry(0.36, 0.6, 8), paint("#d2272f"), [0, 0.3, 0]);
  hat.add(
    part(new THREE.CylinderGeometry(0.42, 0.42, 0.14, 8), paint("#f7f3ea"), [0, 0, 0]),
    cone,
    part(ball, paint("#f7f3ea"), [0, 0.62, 0], [0.12, 0.12, 0.12])
  );
  hat.position.y = y;
  hat.rotation.z = 0.15;
  hat.visible = false;
  return hat;
};

export const makeChristmas = () => {
  const root = new THREE.Group();
  root.add(makeTree(), makeWineStall(), ...makeLights());
  root.visible = false;
  return root;
};
