// The cook, the two picnics and the gravy boat.
import * as THREE from "three";
import { COOK, heightAt, PICNICS } from "./camden";
import { ball, box, copies, paint, part, type Vec } from "./models";
import { COOK_LOOK, PICNIC_PEOPLE } from "./people";
import { makePerson } from "./person-model";

const PLATES = [-0.8, 0, 0.8];

const makePicnic = ({ x, z, w }: (typeof PICNICS)[number], i: number) => {
  const picnic = new THREE.Group();
  picnic.position.set(x, heightAt({ x, z }), z);
  picnic.add(
    part(box, paint("#8a5a30"), [0, 0.4, 0.3], [w - 0.2, 0.8, 0.9]),
    part(box, paint("#d2372f"), [0, 0.83, 0.3], [w, 0.08, 1.1]),
    copies(ball, "#ffffff", PLATES.map((dx) => ({ at: [dx, 0.9, 0.35] as Vec, size: [0.3, 0.04, 0.3] as Vec }))),
    // A very dry roast.
    copies(ball, "#b98a4a", PLATES.map((dx) => ({ at: [dx, 0.98, 0.35] as Vec, size: [0.17, 0.12, 0.17] as Vec })))
  );
  PICNIC_PEOPLE.slice(i * 2, i * 2 + 2).forEach((person, seat) => {
    const { root } = makePerson(person);
    root.position.set(seat - 0.5, 0, -0.55);
    picnic.add(root);
  });
  return picnic;
};

export const makeGravyRun = () => {
  const cook = makePerson(COOK_LOOK).root;
  cook.position.set(COOK.x, 0, COOK.z);
  const root = new THREE.Group();
  root.add(cook, ...PICNICS.map(makePicnic));
  return root;
};

/** Goes in his spare hand. */
export const makeGravyBoat = () => {
  const root = new THREE.Group();
  root.position.set(0.52, 1.42, 0.62);
  const white = paint("#ffffff");
  const gravy = part(ball, paint("#5b2c12"), [0, 0.12, 0], [0.24, 0.05, 0.36]);
  root.add(
    part(ball, white, [0, 0, 0], [0.3, 0.17, 0.44]),
    part(ball, white, [0, 0.1, 0.42], [0.12, 0.08, 0.16]),
    part(box, white, [0, 0.08, -0.48], [0.07, 0.22, 0.18]),
    part(box, white, [0, -0.17, 0], [0.26, 0.06, 0.3]),
    gravy
  );
  return { root, gravy };
};
