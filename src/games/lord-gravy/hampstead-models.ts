// The black cats, the hole, the sofa, the BT Tower and the roast potato, on the way from Camden to Soho.
import * as THREE from "three";
import type { Point } from "./camden";
import { BT_TOWER, CATS, HOLE, SALESMAN, SOFA, SWIPE_SECONDS, THEFT_SECONDS, TWIST_SECONDS, WATCHERS, type Walk } from "./hampstead";
import { ball, box, flat, HEIGHTS, makeSign, paint, part } from "./models";
import { BLACK, DENIM, HAIR, type Person, passerBy, SKIN } from "./people";
import { makePerson } from "./person-model";

const drum = new THREE.CylinderGeometry(1, 1, 1, 14);
const ear = new THREE.ConeGeometry(0.24, 0.5, 4);

const makeCat = ({ x, z }: Point) => {
  const root = new THREE.Group();
  root.position.set(x, 0, z);
  const fur = paint("#1c1a20");
  const gold = paint("#e8b93a");
  const head = new THREE.Group();
  head.position.set(0, 2.75, 0.1);
  head.add(
    part(ball, fur, [0, 0, 0], [0.62, 0.56, 0.56]),
    ...[-1, 1].flatMap((side) => [
      part(ear, fur, [side * 0.36, 0.56, 0]),
      part(ball, gold, [side * 0.24, 0.12, 0.46], [0.16, 0.19, 0.1]),
      part(box, paint("#000000"), [side * 0.24, 0.12, 0.56], [0.05, 0.28, 0.04]),
    ]),
    part(ball, paint("#d98a9a"), [0, -0.1, 0.56], [0.08, 0.06, 0.06])
  );
  // Turns at the shoulder.
  const paw = new THREE.Group();
  paw.position.set(0.45, 1.6, 0.35);
  paw.add(part(ball, fur, [0, -0.5, 0.1], [0.2, 0.65, 0.22]), part(ball, fur, [0, -1.05, 0.25], [0.25, 0.18, 0.3]));
  root.add(
    part(box, paint("#e4ddcf"), [0, 0.2, 0], [1.6, 0.4, 1.6]),
    part(ball, fur, [0, 1.2, -0.1], [0.68, 0.95, 0.68]),
    part(ball, fur, [0, 1.9, 0], [0.5, 0.6, 0.45]),
    part(ball, fur, [-0.45, 0.75, 0.45], [0.22, 0.5, 0.25]),
    part(drum, gold, [0, 2.25, 0.05], [0.46, 0.14, 0.42]),
    head,
    paw
  );
  return { root, head, paw };
};

/** All of them are very experienced. */
const WATCHER_LOOKS: Person[] = [
  passerBy(SKIN.pale, ["bald", HAIR.grey], "#3a4a5a", DENIM, { build: 1.25, over: { style: "hiVis", colour: "#ff8a1a" }, headwear: { style: "cap", colour: "#f2d23a" }, drink: undefined }),
  passerBy(SKIN.brown, ["short", HAIR.black], "#5a6a4a", BLACK, { over: { style: "hiVis", colour: "#d8f03a" }, headwear: { style: "cap", colour: "#ffffff" }, holds: "phone" }),
  passerBy(SKIN.light, ["bun", HAIR.ginger], "#24344f", DENIM, { over: { style: "hiVis", colour: "#d8f03a" }, headwear: { style: "cap", colour: "#3a6ad0" } }),
  passerBy(SKIN.deep, ["short", HAIR.grey], "#8a5a3a", "#5a4a3a", { beard: true, over: { style: "hiVis", colour: "#ff8a1a" }, headwear: { style: "cap", colour: "#f2d23a" } }),
  passerBy(SKIN.olive, ["braids", HAIR.black], "#7a3a4a", BLACK, { glasses: true, over: { style: "hiVis", colour: "#ff8a1a" }, headwear: { style: "cap", colour: "#d2372f" }, holds: "map" }),
  // And whoever happened to be passing.
  passerBy(SKIN.pale, ["short", HAIR.white], "#c9b48a", "#6a6a72", { old: true, aid: "stick" }),
  passerBy(SKIN.dark, ["long", HAIR.brown], "#c86a80", DENIM, { kit: ["backpack"] }),
  passerBy(SKIN.light, ["bald", HAIR.brown], "#4a7a9a", "#c9b48a", { build: 1.15, beard: true }),
  passerBy(SKIN.brown, ["bob", HAIR.grey], "#8a4a8a", BLACK, { old: true, kit: ["suitcase"] }),
];

const makeHole = () => {
  const root = new THREE.Group();
  const { x, z, w, d } = HOLE;
  const mud = paint("#6a4a30");
  root.add(flat("#2a1d14", x - w / 2 + 0.2, x + w / 2 - 0.2, z - d / 2 + 0.2, z + d / 2 - 0.2, HEIGHTS.crossRoad + 0.05));
  root.add(part(ball, mud, [x - 0.6, 0.2, z - 0.9], [0.55, 0.5, 0.4]), part(ball, mud, [x + 0.1, 0.12, z - 1], [0.45, 0.35, 0.3]));
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i += 1) root.add(part(box, paint(i % 2 === 0 ? "#d2372f" : "#f7f3ea"), [x + side * (w / 2), 0.7, z - d / 2 + (i + 0.5) * (d / 4)], [0.1, 0.3, d / 4]));
  }
  for (let i = 0; i < 4; i += 1) root.add(part(box, paint(i % 2 === 0 ? "#d2372f" : "#f7f3ea"), [x - w / 2 + (i + 0.5) * (w / 4), 0.45, z + d / 2], [w / 4, 0.3, 0.1]));
  const digger = makePerson(passerBy(SKIN.light, ["short", HAIR.brown], "#e8e2d4", DENIM, { over: { style: "hiVis", colour: "#ff8a1a" }, headwear: { style: "cap", colour: "#f2d23a" } })).root;
  digger.position.set(x + 0.2, -0.35, z);
  digger.add(part(box, paint("#8a5a30"), [0.1, 1, 0.65], [0.08, 1.4, 0.08]), part(box, paint("#8a9098"), [0.1, 0.35, 0.68], [0.34, 0.45, 0.08]));
  const watchers = WATCHERS.map((at, i) => {
    const { root: watcher } = makePerson(WATCHER_LOOKS[i]);
    watcher.position.set(at.x, 0, at.z);
    watcher.rotation.y = Math.atan2(x - at.x, z - at.z);
    return watcher;
  });
  root.add(digger, ...watchers);
  return { root, digger, watchers };
};

const makeSofa = () => {
  const root = new THREE.Group();
  root.position.set(SOFA.x, 0, SOFA.z);
  const cloth = paint("#2f7a6a");
  const seat = paint("#3f9482");
  root.add(
    part(box, cloth, [0, 0.4, 0], [1.7, 0.5, 3.3]),
    part(box, cloth, [0.65, 0.95, 0], [0.4, 1, 3.3]),
    ...[-1, 1].map((side) => part(box, cloth, [0, 0.75, side * 1.5], [1.7, 0.6, 0.35])),
    ...[-1, 1].map((side) => part(box, seat, [-0.2, 0.72, side * 0.66], [1.2, 0.2, 1.24])),
    part(box, paint("#e8c84a"), [0.3, 1.02, -0.9], [0.2, 0.55, 0.55])
  );
  const sale = makeSign("SALE ENDS MONDAY", 4);
  sale.position.set(0, 2.5, -1.5);
  const salesman = makePerson(passerBy(SKIN.pale, ["short", HAIR.black], "#7a3a8a", BLACK, { glasses: true })).root;
  salesman.position.set(SALESMAN.x - SOFA.x, 0, SALESMAN.z - SOFA.z);
  salesman.rotation.y = -0.7;
  root.add(sale, ...[-1.7, 1.7].map((x) => part(box, paint("#5a3a20"), [x, 1.2, -1.6], [0.1, 2.4, 0.1])), salesman);
  return root;
};

const PEPPER = 14;
/** The top half turns. It doesn't in real life any more, but nobody has asked it nicely. */
const makeTower = () => {
  const root = new THREE.Group();
  root.position.set(BT_TOWER.x, 0, BT_TOWER.z);
  root.scale.setScalar(0.52);
  const steel = paint("#a9b6bf");
  const glass = paint("#5f7f92");
  const top = new THREE.Group();
  top.position.y = 4.4;
  top.add(
    ...[0, 1, 2].flatMap((i) => [part(drum, i % 2 === 0 ? glass : steel, [0, 0.4 + i * 0.8, 0], [1.9, 0.66, 1.9]), part(drum, steel, [0, 0.8 + i * 0.8, 0], [2, 0.12, 2])]),
    // Something to see going round.
    ...[0, 1, 2, 3].map((i) => part(ball, paint("#f4efe4"), [Math.sin((i * Math.PI) / 2) * 1.5, 3, Math.cos((i * Math.PI) / 2) * 1.5], [0.5, 0.5, 0.5])),
    part(drum, steel, [0, 3.4, 0], [1.1, 1.8, 1.1]),
    part(drum, glass, [0, 4.6, 0], [1.4, 0.7, 1.4]),
    part(ball, steel, [0, 5.3, 0], [0.6, 0.6, 0.6]),
    part(box, paint("#d2372f"), [0, 6.6, 0], [0.12, 2, 0.12])
  );
  const grain = paint("#2a2420");
  const pepper = Array.from({ length: PEPPER }, () => part(box, grain, [0, 0, 0], [0.16, 0.16, 0.16]));
  root.add(part(drum, steel, [0, 2.2, 0], [1.3, 4.4, 1.3]), ...[0.8, 1.8, 2.8, 3.8].map((y) => part(drum, glass, [0, y, 0], [1.34, 0.3, 1.34])), top, ...pepper);
  return { root, top, pepper };
};

const makeThief = () => {
  const pigeon = new THREE.Group();
  const wings = [-1, 1].map((side) => part(box, paint("#b4bac4"), [side * 0.45, 0.1, 0], [0.7, 0.06, 0.4]));
  pigeon.add(part(ball, paint("#8d95a1"), [0, 0, 0], [0.28, 0.25, 0.42]), part(ball, paint("#5c6470"), [0, 0.3, 0.36], [0.17, 0.17, 0.17]), part(box, paint("#e0a030"), [0, 0.28, 0.56], [0.08, 0.06, 0.16]), ...wings);
  return { pigeon, wings };
};

export const makeHampstead = () => {
  const root = new THREE.Group();
  const cats = CATS.map(makeCat);
  const hole = makeHole();
  const sofa = makeSofa();
  const tower = makeTower();
  const potato = new THREE.Group();
  potato.add(part(ball, paint("#d99a35"), [0, 0, 0], [0.42, 0.42, 0.56]), part(ball, paint("#a8641c"), [0.2, 0.18, 0.2], [0.26, 0.26, 0.28]), part(ball, paint("#f0c266"), [-0.18, -0.12, -0.2], [0.28, 0.32, 0.3]));
  const { pigeon, wings } = makeThief();
  root.add(...cats.map((cat) => cat.root), hole.root, sofa, tower.root, potato, pigeon);
  let turned = 0;

  const draw = (walk: Walk, player: Point, time: number, dt: number, calm: boolean, isInView: (at: Point) => boolean) => {
    cats.forEach(({ root: cat, head, paw }, i) => {
      cat.visible = isInView(cat.position);
      // As far round as a neck goes.
      const turn = Math.atan2(player.x - cat.position.x, player.z - cat.position.z);
      head.rotation.y = Math.min(1.7, Math.max(-1.7, turn));
      const isSwiping = walk.swipe?.cat === i;
      const swiped = isSwiping && walk.swipe ? Math.sin((1 - walk.swipe.left / SWIPE_SECONDS) * Math.PI) : 0;
      paw.rotation.set(-2.2 * swiped, 0, 0.8 * swiped);
    });
    hole.root.visible = isInView(HOLE);
    hole.digger.rotation.x = calm ? 0.2 : 0.2 + Math.sin(time * 2.2) * 0.25;
    // Now and then one of them nods.
    hole.watchers.forEach((watcher, i) => {
      watcher.rotation.x = calm ? 0 : Math.max(0, Math.sin(time * 1.7 + i * 2.4) - 0.8) * 0.8;
    });
    sofa.visible = isInView(SOFA);

    tower.root.visible = isInView(BT_TOWER);
    const isTwisting = walk.twistFor > 0;
    if (isTwisting) turned += dt * 3;
    tower.top.rotation.y = turned;
    tower.pepper.forEach((grain, i) => {
      grain.visible = isTwisting;
      const fallen = ((TWIST_SECONDS - walk.twistFor) * 1.3 + i / PEPPER) % 1;
      const out = 1.6 + ((i * 7) % 5) * 0.5;
      grain.position.set(Math.sin(i * 2.4) * out, 4.2 - fallen * 4.2, Math.cos(i * 2.4) * out);
    });

    const { potato: loose, theft } = walk;
    potato.visible = loose !== null || theft !== null;
    pigeon.visible = theft !== null;
    if (loose) {
      potato.position.set(loose.x, 0.45 + (calm ? 0 : Math.abs(Math.sin(time * 7)) * 0.3), loose.z);
      potato.rotation.set(loose.along * 2.2, 0, loose.along * 0.4);
    } else if (theft) {
      const gone = 1 - theft.left / THEFT_SECONDS;
      potato.position.set(theft.x + gone * 5, 0.5 + gone * 9, theft.z - gone * 3);
      pigeon.position.copy(potato.position).add(new THREE.Vector3(0, 0.6, 0));
      pigeon.rotation.y = 2;
      wings.forEach((wing, i) => {
        wing.rotation.z = (i === 0 ? -1 : 1) * Math.sin(time * 26) * 0.7;
      });
    }
  };
  return { root, draw };
};
