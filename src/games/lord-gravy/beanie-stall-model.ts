// The stall outside Oxford Circus, and the man who runs it.
import * as THREE from "three";
import { makeBeanie } from "./beanie-model";
import type { Point } from "./camden";
import { box, makeSign, type Vec } from "./models";
import { HAT_SELLER_LOOK } from "./people";
import { makeMesh, makePerson, merge } from "./person-model";

export const makeBeanieStall = ({ x, z }: Point) => {
  const stall = new THREE.Group();
  stall.position.set(x, 0, z);
  const hats: Vec[] = [
    ...[-1.2, -0.4, 0.4, 1.2].map((along): Vec => [along, 1.12, 0.25]),
    ...[-0.8, 0, 0.8].map((along): Vec => [along, 1.62, -0.3]),
  ];
  const sign = makeSign("PROPER BRITISH HATS £5", 3.3);
  // On the front of the table, because the shop behind has a bigger one.
  sign.position.set(0, 0.5, 0.8);
  const { root: seller } = makePerson(HAT_SELLER_LOOK);
  seller.position.set(2.4, 0, 0.2);
  stall.add(
    merge([
      makeMesh(box, "#24408a", [0, 0.48, 0], [3.4, 0.96, 1.2]),
      ...[-1.2, 0, 1.2].map((along) => makeMesh(box, "#d0202a", [along, 0.48, 0.61], [0.3, 0.96, 0.02])),
      makeMesh(box, "#f7f5ee", [0, 0.98, 0], [3.5, 0.06, 1.3]),
      makeMesh(box, "#8a5a30", [0, 1.22, -0.3], [3, 0.46, 0.5]),
      ...[-1.6, 1.6].map((side) => makeMesh(box, "#5a3a20", [side, 1.3, -0.5], [0.1, 2.6, 0.1])),
      ...hats.flatMap((at) => makeBeanie(at, 0.32)),
    ]),
    sign,
    seller
  );
  return stall;
};
