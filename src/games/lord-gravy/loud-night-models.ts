// The speakers and the lights for the Loud Night.
import * as THREE from "three";
import { box, paint, part } from "./models";
import { ANITA } from "./strut";

const COLOURS = ["#ff4fa3", "#ffb02e", "#4fd0ff", "#8dff5a", "#b36bff", "#ff5a4a"];
const cone = new THREE.CylinderGeometry(1, 0.6, 1, 14).rotateX(Math.PI / 2);

export const makeLoudNight = () => {
  const root = new THREE.Group();
  const black = paint("#1c1b22");
  const grey = paint("#5a5a66");
  for (const x of [ANITA.x + 1, ANITA.x + 2.6]) {
    root.add(part(box, black, [x, 1.5, 253.4], [1.3, 3, 1]));
    for (const [y, size] of [[0.75, 0.5], [1.8, 0.42], [2.55, 0.25]]) root.add(part(cone, grey, [x, y, 253.92], [size, size, 0.1]));
  }
  const glow = new THREE.CircleGeometry(2.2, 24).rotateX(-Math.PI / 2);
  const spots = COLOURS.map((color) => {
    const spot = new THREE.Mesh(glow, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.4, depthWrite: false }));
    root.add(spot);
    return spot;
  });
  root.visible = false;
  /** The lights wander, and never flash. */
  const draw = (time: number, calm: boolean) => {
    const at = calm ? 0 : time * 0.7;
    spots.forEach((spot, i) => {
      spot.position.set(ANITA.x + 5 + i * 3 + Math.sin(at + i * 2) * 5, 0.07 + i * 0.004, 258.5 + Math.cos(at * 1.3 + i) * 2.6);
    });
  };
  return { root, draw };
};
