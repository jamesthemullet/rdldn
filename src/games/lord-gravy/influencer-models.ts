// The influencers, whoever is stuck holding the phone, and what they've dragged along with them.
import * as THREE from "three";
import { heightAt, type Point } from "./camden";
import { FRIEND_AWAY, SHOOTS } from "./influencers";
import { ball, box, makeMarker, paint, part } from "./models";
import { makePerson } from "./person-model";

const FLASH_EVERY = 5;
const FLASH_SECONDS = 0.12;

const makeRingLight = () => [
  part(new THREE.TorusGeometry(0.42, 0.07, 8, 20), new THREE.MeshBasicMaterial({ color: "#fff6dc" }), [1.2, 2, FRIEND_AWAY - 0.2]),
  part(box, paint("#26262c"), [1.2, 0.8, FRIEND_AWAY - 0.2], [0.07, 1.6, 0.07]),
  part(box, paint("#26262c"), [1.2, 0.04, FRIEND_AWAY - 0.2], [0.7, 0.07, 0.5]),
];
/** It was hot on Thursday. */
const makeLunch = () => [
  part(box, paint("#f4efe4"), [0, 0.4, 1.3], [1, 0.8, 0.8]),
  part(new THREE.CylinderGeometry(0.34, 0.28, 0.05, 14), paint("#ffffff"), [0, 0.83, 1.3]),
  part(box, paint("#8b4a3a"), [0.1, 0.9, 1.36], [0.24, 0.07, 0.16]),
  ...[[-0.14, 1.24], [-0.16, 1.38], [0.02, 1.18]].map(([x, z]) => part(ball, paint("#e8a83a"), [x, 0.91, z], [0.08, 0.07, 0.08])),
];

export const makeInfluencers = () => {
  const shoots = SHOOTS.map(({ id, x, z, look, friend, prop }) => {
    const root = new THREE.Group();
    root.position.set(x, heightAt({ x, z }), z);
    const helper = makePerson(friend).root;
    helper.position.set(0, heightAt({ x, z: z + FRIEND_AWAY }) - root.position.y, FRIEND_AWAY);
    helper.rotation.y = Math.PI;
    const flash = part(ball, new THREE.MeshBasicMaterial({ color: "#ffffff" }), [-0.46, 1.4 + helper.position.y, FRIEND_AWAY - 0.6], [0.2, 0.2, 0.2]);
    flash.visible = false;
    root.add(makePerson(look).root, helper, flash, ...(prop === "light" ? makeRingLight() : []), ...(prop === "lunch" ? makeLunch() : []));
    return { root, flash, marker: makeMarker(id, x, z) };
  });
  return {
    roots: shoots.map(({ root }) => root),
    markers: shoots.map(({ marker }) => marker),
    draw: (time: number, isInView: (at: Point) => boolean, calm: boolean) => {
      shoots.forEach(({ root, flash }, i) => {
        root.visible = isInView(root.position);
        flash.visible = !calm && (time + i * 1.7) % FLASH_EVERY < FLASH_SECONDS;
      });
    },
  };
};
