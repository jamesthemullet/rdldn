// Speakers' Corner: the crates, Sir Justin Jugg, and whoever is listening. The rules are in debate.ts.
import * as THREE from "three";
import { type Debate, HIS_CRATE, LISTENERS, listenerSpot, RIVAL_CRATE } from "./debate";
import { box, type Vec } from "./models";
import { LISTENER_LOOKS, RIVAL_LOOK } from "./people";
import { makeMesh, makePerson, merge } from "./person-model";

export const CRATE_HEIGHT = 0.5;
const WALK_SPEED = 3;

const crate = ({ x, z }: { x: number; z: number }) => [
  makeMesh(box, "#2f5fa8", [x, CRATE_HEIGHT / 2, z], [1, CRATE_HEIGHT, 1]),
  ...[-0.25, 0.25].map((along) => makeMesh(box, "#1c3a6a", [x + along, CRATE_HEIGHT / 2, z + 0.5], [0.3, 0.22, 0.03])),
];

/** The part that's always there. */
export const makeSpeakersCorner = () => {
  const corner = new THREE.Group();
  corner.position.set(RIVAL_CRATE.x, 0, RIVAL_CRATE.z);
  const { root: rival } = makePerson(RIVAL_LOOK);
  rival.position.y = CRATE_HEIGHT;
  // His very small jug, held up for everybody to see.
  const at: Vec = [-0.62, CRATE_HEIGHT + 1.55, 0.35];
  corner.add(
    merge([
      ...crate({ x: 0, z: 0 }),
      ...crate({ x: HIS_CRATE.x - RIVAL_CRATE.x, z: HIS_CRATE.z - RIVAL_CRATE.z }),
      makeMesh(box, "#f7f5ee", at, [0.24, 0.26, 0.2]),
      makeMesh(box, "#6b3a1a", [at[0], at[1] + 0.13, at[2]], [0.18, 0.03, 0.14]),
    ]),
    rival
  );
  return corner;
};

/** Made the first time he gets on the crate. They wander over, then shuffle about as they change their minds. */
export const makeListeners = () => {
  const root = new THREE.Group();
  const people = LISTENER_LOOKS.slice(0, LISTENERS).map((look) => makePerson(look).root);
  root.add(...people);
  root.visible = false;
  const draw = (debate: Debate | null, dt: number, time: number, calm: boolean) => {
    const hasJustStarted = debate !== null && !root.visible;
    root.visible = debate !== null;
    if (!debate) return;
    people.forEach((person, i) => {
      const { x, z, isFan } = listenerSpot(i, debate.fans);
      if (hasJustStarted) person.position.set(x, 0, calm ? z : z + 5);
      const away = Math.hypot(x - person.position.x, z - person.position.z);
      const step = calm || away === 0 ? 1 : Math.min(1, (WALK_SPEED * dt) / away);
      person.position.x += (x - person.position.x) * step;
      person.position.z += (z - person.position.z) * step;
      person.position.y = step < 1 ? Math.abs(Math.sin(time * 12 + i)) * 0.1 : 0;
      const speaker = isFan ? HIS_CRATE : RIVAL_CRATE;
      person.rotation.y = Math.atan2(speaker.x - person.position.x, speaker.z - person.position.z);
    });
  };
  return { root, draw };
};
