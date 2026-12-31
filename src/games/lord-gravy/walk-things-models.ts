// The pigeon with his crown, and the marathon. See walk-things.ts.
import * as THREE from "three";
import type { Point } from "./camden";
import { makeThief } from "./hampstead-models";
import { JOGGER_LOOKS } from "./kings-cross-people";
import { ball, makeCrown, paint, part } from "./models";
import { makePerson, type PersonModel } from "./person-model";
import { pigeonHeight, pigeonPlace, RUNNERS, runnersOf, type WalkThings } from "./walk-things";

export const makeWalkThings = () => {
  const root = new THREE.Group();
  const { pigeon, wings } = makeThief();
  const crown = makeCrown();
  // Much too big for it.
  crown.scale.setScalar(0.7);
  crown.position.set(0, -1.15, 0.25);
  pigeon.add(crown);
  // A big one, so that it can be seen on a phone.
  pigeon.scale.setScalar(1.5);
  pigeon.visible = false;
  root.add(pigeon);
  const runners: PersonModel[] = [];
  const makeRunner = () => {
    const model = makePerson(JOGGER_LOOKS[runners.length]);
    if (runners.length === RUNNERS - 1) {
      model.root.add(part(ball, paint("#d99a35"), [0, 1.1, 0], [0.68, 0.85, 0.55]), part(ball, paint("#a8641c"), [0.3, 1.45, 0.3], [0.28, 0.26, 0.28]));
    }
    model.root.visible = false;
    runners.push(model);
    root.add(model.root);
  };

  const draw = (things: WalkThings, time: number, calm: boolean, heightAt: (at: Point) => number) => {
    const { now } = things;
    pigeon.visible = now?.kind === "pigeon";
    if (now?.kind === "pigeon") {
      const at = pigeonPlace(now);
      const high = pigeonHeight(now);
      pigeon.position.set(at.x, 0.9 + heightAt(at) + high * 2, at.z);
      pigeon.rotation.y = at.heading + (now.direction === 1 ? Math.PI : 0);
      wings.forEach((wing, i) => {
        wing.rotation.z = (i === 0 ? -1 : 1) * (high > 0 && !calm ? Math.sin(time * 26) * 0.7 : 0.1);
      });
    }
    for (const model of runners) model.root.visible = false;
    if (now?.kind !== "marathon") return;
    // One at a time, so the game never stutters. They're a long way off when they set out.
    if (runners.length < RUNNERS) makeRunner();
    for (const { runner, x, z, facing } of runnersOf(now)) {
      const model = runners[runner];
      if (!model) continue;
      const stride = calm ? 0 : Math.sin(time * 14 + runner);
      model.root.visible = true;
      model.root.position.set(x, heightAt({ x, z }) + Math.abs(stride) * 0.1, z);
      model.root.rotation.set(0, facing, stride * 0.05);
    }
  };
  return { root, draw };
};
