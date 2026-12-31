// The influencers, whoever is stuck holding the phone, and what they've dragged along with them.
import * as THREE from "three";
import { heightAt, type Point } from "./camden";
import { POSERS, RESIDENT, RESIDENT_LOOK, SOLO_POSERS, STREET_FRIEND_AWAY } from "./influencer-street";
import { FRIEND_AWAY, SHOOTS } from "./influencers";
import { ball, box, makeMarker, paint, part, type Vec } from "./models";
import type { Person } from "./people";
import { makePerson } from "./person-model";

const FLASH_EVERY = 5;
const FLASH_SECONDS = 0.12;
/** One good side, one better side, and straight on. */
const POSES = [-0.6, 0, 0.5, 0.15];
const POSE_SECONDS = 1.3;

const PROPS = {
  light: () => [
    part(new THREE.TorusGeometry(0.42, 0.07, 8, 20), new THREE.MeshBasicMaterial({ color: "#fff6dc" }), [1.2, 2, FRIEND_AWAY - 0.2]),
    part(box, paint("#26262c"), [1.2, 0.8, FRIEND_AWAY - 0.2], [0.07, 1.6, 0.07]),
    part(box, paint("#26262c"), [1.2, 0.04, FRIEND_AWAY - 0.2], [0.7, 0.07, 0.5]),
  ],
  /** It was hot on Thursday. */
  lunch: () => [
    part(box, paint("#f4efe4"), [0, 0.4, 1.3], [1, 0.8, 0.8]),
    part(new THREE.CylinderGeometry(0.34, 0.28, 0.05, 14), paint("#ffffff"), [0, 0.83, 1.3]),
    part(box, paint("#8b4a3a"), [0.1, 0.9, 1.36], [0.24, 0.07, 0.16]),
    ...[[-0.14, 1.24], [-0.16, 1.38], [0.02, 1.18]].map(([x, z]) => part(ball, paint("#e8a83a"), [x, 0.91, z], [0.08, 0.07, 0.08])),
  ],
  /** Nobody has ever ridden it. The basket's full of bread. */
  bicycle: () => [
    ...[0.95, 1.95].map((x) => part(new THREE.TorusGeometry(0.36, 0.05, 8, 18), paint("#26262c"), [x, 0.4, -0.75])),
    part(box, paint("#f4b8c4"), [1.45, 0.72, -0.75], [0.9, 0.07, 0.07]),
    part(box, paint("#f4b8c4"), [1.95, 0.75, -0.75], [0.07, 0.75, 0.07]),
    part(box, paint("#8a5a30"), [1.05, 0.86, -0.75], [0.34, 0.08, 0.16]),
    part(box, paint("#c99a5a"), [2.12, 0.98, -0.75], [0.34, 0.26, 0.3]),
    part(ball, paint("#e8b86a"), [2.12, 1.16, -0.75], [0.1, 0.24, 0.1]),
  ],
  balloons: () =>
    ([[-0.95, 2.5, "#f4b8c4"], [-0.6, 2.8, "#f7e39a"], [-1.25, 2.85, "#a8d8e8"]] as const).flatMap(([x, y, colour]) => [
      part(ball, paint(colour), [x, y, -0.3], [0.24, 0.3, 0.24]),
      part(box, paint("#f4efe4"), [x, y - 0.95, -0.3], [0.02, 1.4, 0.02]),
    ]),
  flowers: () =>
    ([[0, 0], [0.16, 0.08], [-0.16, 0.08], [0.08, 0.2], [-0.08, 0.2]] as const).map(([x, y], i) =>
      part(ball, paint(["#e95f7a", "#f4efe4", "#f2b03a"][i % 3]), [-0.4 + x, 1.15 + y, 0.45], [0.12, 0.12, 0.12] as Vec)
    ),
};

type Shoot = Point & { look: Person; friend?: Person; prop?: keyof typeof PROPS | null };
const STREET: Shoot[] = [...POSERS, ...SOLO_POSERS];

const makeShoot = ({ x, z, look, friend, prop }: Shoot, away: number) => {
  const root = new THREE.Group();
  root.position.set(x, heightAt({ x, z }), z);
  const poser = makePerson(look).root;
  const flash = part(ball, new THREE.MeshBasicMaterial({ color: "#ffffff" }), [-0.46, 1.4, away - 0.6], [0.2, 0.2, 0.2]);
  root.add(poser, flash, ...(prop ? PROPS[prop]() : []));
  if (friend) {
    const helper = makePerson(friend).root;
    helper.position.set(0, heightAt({ x, z: z + away }) - root.position.y, away);
    helper.rotation.y = Math.PI;
    flash.position.y += helper.position.y;
    root.add(helper);
  }
  return { root, poser, flash, hasFlash: friend !== undefined };
};

export const makeInfluencers = () => {
  const root = new THREE.Group();
  const resident = makePerson(RESIDENT_LOOK).root;
  resident.position.set(RESIDENT.x, 0, RESIDENT.z);
  root.add(resident);
  const shoots = [...SHOOTS.map((shoot) => ({ shoot, away: FRIEND_AWAY })), ...STREET.map((shoot) => ({ shoot, away: STREET_FRIEND_AWAY }))].map(({ shoot, away }) => ({
    shoot,
    away,
    // Not made until he's near enough to see it, because there are a lot of them.
    model: null as ReturnType<typeof makeShoot> | null,
  }));
  return {
    root,
    markers: SHOOTS.map(({ id, x, z }) => makeMarker(id, x, z)),
    draw: (time: number, isInView: (at: Point) => boolean, calm: boolean) => {
      resident.visible = isInView(RESIDENT);
      shoots.forEach((each, i) => {
        const isNear = isInView(each.shoot);
        if (isNear && !each.model) {
          each.model = makeShoot(each.shoot, each.away);
          root.add(each.model.root);
        }
        if (!each.model) return;
        const { root: group, poser, flash, hasFlash } = each.model;
        group.visible = isNear;
        flash.visible = hasFlash && !calm && (time + i * 1.7) % FLASH_EVERY < FLASH_SECONDS;
        poser.rotation.y = calm ? 0 : POSES[Math.floor(time / POSE_SECONDS + i * 0.7) % POSES.length];
      });
    },
  };
};
