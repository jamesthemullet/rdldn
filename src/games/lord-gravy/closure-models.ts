// What the council puts in the High Street once it is closed to traffic.
import * as THREE from "three";
import { CLOSURE, CLOSURE_PLACES } from "./camden";
import { ball, box, makeMarker, makeSign, paint, part } from "./models";
import { merge } from "./person-model";

const makeBarrier = ({ x, z, w }: (typeof CLOSURE.barriers)[number]) => {
  const stripes = 6;
  const width = w / stripes;
  return [
    ...[-1, 1].map((side) => part(box, paint("#3f4248"), [x + side * (w / 2 - 0.2), 0.5, z], [0.14, 1, 0.5])),
    ...Array.from({ length: stripes }, (_, i) =>
      part(box, paint(i % 2 === 0 ? "#d2372f" : "#f4f4f0"), [x - w / 2 + (i + 0.5) * width, 0.85, z], [width, 0.35, 0.12])
    ),
  ];
};

const makePlanter = ({ x, z, w, d }: (typeof CLOSURE.planters)[number]) => [
  part(box, paint("#8a5a34"), [x, 0.35, z], [w, 0.7, d]),
  ...[-0.5, 0, 0.5].map((dx, i) => part(ball, paint(i === 1 ? "#4f8f4a" : "#2f6f3a"), [x + dx, 0.95, z], [0.42, 0.45, 0.42])),
  ...[-0.55, -0.1, 0.4].map((dx, i) => part(ball, paint(i === 1 ? "#e95fa8" : "#f0b13e"), [x + dx, 1.25, z + 0.25], [0.12, 0.12, 0.12])),
];

const makeTable = () => {
  const { x, z, w, d } = CLOSURE.table;
  const wood = paint("#c99a5b");
  return [
    part(box, wood, [x, 0.8, z], [w, 0.1, d * 0.45]),
    part(box, wood, [x, 0.4, z], [0.2, 0.8, d * 0.3]),
    ...[-1, 1].map((side) => part(box, wood, [x, 0.45, z + side * (d / 2 - 0.15)], [w, 0.1, 0.3])),
  ];
};

export const makeClosure = () => {
  const root = new THREE.Group();
  const [south] = CLOSURE.barriers;
  const sign = makeSign("ROAD CLOSED", 2.6);
  sign.position.set(south.x, 1.35, south.z + 0.1);
  const markers = CLOSURE_PLACES.interactables.map(({ id, x, z }) => makeMarker(id, x, z));
  root.add(
    merge([...CLOSURE.barriers.flatMap(makeBarrier), ...CLOSURE.planters.flatMap(makePlanter), ...makeTable()]),
    sign,
    ...markers
  );
  root.visible = false;
  return { root, markers };
};
