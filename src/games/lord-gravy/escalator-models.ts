// The escalator, and everybody on it. The rules are in escalator.ts.
import * as THREE from "three";
import { BOTTOM, type Duty, type Rider, SIDE, TOP, UP_SPEED } from "./escalator";
import { box, copies, makeMarker, makeSign, paint, part, type Vec } from "./models";
import { COMMUTER_LOOKS, STUBBORN_LOOK, TOURIST_LOOKS } from "./people";
import { makePerson, type PersonModel } from "./person-model";

const STEEPNESS = 0.32;
const MIDDLE = (BOTTOM + TOP) / 2;
const LENGTH = BOTTOM - TOP;
const STEP = 0.75;
const HALF_WIDTH = SIDE + 0.75;
/** How high the steps are, so that the middle of the escalator is level with everything else in the game. */
export const escalatorHeight = (z: number) => (MIDDLE - z) * STEEPNESS;
const LOOKS = { tourist: TOURIST_LOOKS, commuter: COMMUTER_LOOKS, stubborn: [STUBBORN_LOOK] };
/** Nobody's, with an arrow over it. */
const makeBag = () => {
  const root = new THREE.Group();
  root.add(
    part(box, paint("#26262c"), [0, 0.6, 0], [0.95, 1.05, 0.55]),
    ...[0.35, 0.85].map((y) => part(box, paint("#f0a030"), [0, y, 0], [0.98, 0.08, 0.58])),
    part(box, paint("#8a8d94"), [0, 1.3, -0.1], [0.5, 0.4, 0.06]),
    makeMarker("bag", 0, 0)
  );
  return root;
};
const POSTERS = ["#e95fa8", "#f0d03e", "#5ad0e8", "#7fae55", "#e0702a", "#8a6ad0"];

export const makeEscalator = () => {
  const root = new THREE.Group();
  const slope = Math.atan(STEEPNESS);
  const sloped = (colour: string, x: number, y: number, size: Vec) => {
    const plank = part(box, paint(colour), [x, y, MIDDLE], size);
    plank.rotation.x = slope;
    return plank;
  };
  const long = LENGTH / Math.cos(slope);
  const count = Math.ceil(LENGTH / STEP);
  const places = Array.from({ length: count }, (_, i) => BOTTOM - (i + 0.5) * STEP);
  const steps = new THREE.Group();
  steps.add(
    copies(box, "#6d7078", places.map((z) => ({ at: [0, escalatorHeight(z) - 0.3, z] as Vec, size: [HALF_WIDTH * 2, 0.6, STEP] as Vec }))),
    // The yellow edges, which are the only way to tell that it's moving.
    copies(box, "#f0c93e", places.map((z) => ({ at: [0, escalatorHeight(z) + 0.005, z + STEP / 2 - 0.05] as Vec, size: [HALF_WIDTH * 2, 0.03, 0.1] as Vec })))
  );
  const landing = (z: number, y: number) => part(box, paint("#b9b3a6"), [0, y - 0.35, z], [16, 0.7, 7]);
  const sign = makeSign("Stand on the right", 2.7);
  // On the wall, because the stats would cover it at the top.
  sign.position.set(-HALF_WIDTH - 1.95, escalatorHeight(-2) + 1, -2);
  root.add(
    steps,
    landing(BOTTOM + 3.6, escalatorHeight(BOTTOM)),
    landing(TOP - 3.6, escalatorHeight(TOP) + 0.02),
    sign,
    ...[-1, 1].flatMap((side) => [
      sloped("#a9adb5", side * (HALF_WIDTH + 0.25), 0.25, [0.4, 0.9, long]),
      sloped("#1c1c20", side * (HALF_WIDTH + 0.25), 0.8, [0.46, 0.16, long]),
      sloped("#efe9dc", side * (HALF_WIDTH + 3), 0.1, [5.1, 0.5, long]),
      ...POSTERS.map((_, i) => {
        const z = BOTTOM - 1.8 - i * 2.9;
        const poster = part(box, paint(POSTERS[(i + (side + 1)) % POSTERS.length]), [side * (HALF_WIDTH + 1.7), escalatorHeight(z) + 0.42, z], [1.5, 0.08, 1.9]);
        poster.rotation.x = slope;
        return poster;
      }),
    ])
  );

  const models = new Map<string, Pick<PersonModel, "root">>();
  /** Made the first time they turn up, and kept for the next one. */
  const modelOf = ({ kind, slot }: Rider) => {
    const id = `${kind}-${slot}`;
    const model = models.get(id) ?? (kind === "bag" ? { root: makeBag() } : makePerson(LOOKS[kind][slot]));
    if (!models.has(id)) {
      models.set(id, model);
      root.add(model.root);
    }
    return model.root;
  };
  const draw = ({ riders }: Duty, time: number, calm: boolean) => {
    const moved = calm ? 0 : (time * UP_SPEED) % STEP;
    steps.position.set(0, moved * STEEPNESS, -moved);
    for (const { root: person } of models.values()) person.visible = false;
    for (const rider of riders) {
      const person = modelOf(rider);
      const hurry = rider.kind === "commuter" && rider.stuckFor === 0 && !calm ? Math.abs(Math.sin(time * 12)) * 0.12 : 0;
      person.visible = true;
      // Shaking with rage.
      person.rotation.z = rider.kind === "commuter" && rider.stuckFor > 0 && !calm ? Math.sin(time * 40) * 0.07 : 0;
      person.position.set(rider.x, escalatorHeight(rider.z) + hurry, rider.z);
      // Facing up, except that nobody on the wrong side has noticed anything.
      // The one in the hat is facing the wrong way altogether.
      if (rider.kind === "stubborn" || rider.kind === "bag") person.rotation.y = 0;
      else person.rotation.y = rider.kind === "tourist" && rider.side === -1 ? Math.PI * 0.72 : Math.PI;
    }
  };
  return { root, draw };
};
