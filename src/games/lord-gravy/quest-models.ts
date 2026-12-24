import * as THREE from "three";
import { ball, box, paint, part, shadow } from "./models";
import { makePunter } from "./pub-interior";
import {
  CUSTOMERS,
  DAVE,
  isOnBeat,
  isWaiting,
  OFFICER_HALF_ANGLE,
  OFFICER_SIGHT,
  type Quest,
  SALES_NEEDED,
  salesMade,
} from "./quest";

const GOLD = "#f0b13e";
/** Just above the bridge and just below the shadows, so that nothing flickers. */
const SIGHT_HEIGHT = 0.06;

const makeMarker = () => part(new THREE.ConeGeometry(0.28, 0.6, 4).rotateX(Math.PI), paint(GOLD), [0, 2.9, 0]);

const makeDave = () => {
  const root = makePunter("#6b5b3a");
  root.add(
    part(new THREE.CylinderGeometry(0.5, 0.7, 1.35, 8, 1, true, 0.5, Math.PI * 2 - 1), paint("#4a3b2a"), [0, 0.75, 0]),
    part(new THREE.CylinderGeometry(0.44, 0.44, 0.14, 8), paint("#7a7466"), [0, 2.12, 0]),
    part(box, paint("#7a7466"), [0, 2.07, 0.42], [0.55, 0.06, 0.35])
  );
  return root;
};

const makeOfficer = () => {
  const root = makePunter("#d5f02e");
  const cone = part(
    new THREE.CircleGeometry(OFFICER_SIGHT, 24, -Math.PI / 2 - OFFICER_HALF_ANGLE, OFFICER_HALF_ANGLE * 2).rotateX(
      -Math.PI / 2
    ),
    new THREE.MeshBasicMaterial({ color: "#ff3b2f", transparent: true, opacity: 0.28, depthWrite: false }),
    [0, SIGHT_HEIGHT, 0]
  );
  root.add(
    cone,
    part(new THREE.CylinderGeometry(0.49, 0.5, 0.16, 8), paint("#f4efe4"), [0, 0.8, 0]),
    part(new THREE.CylinderGeometry(0.4, 0.46, 0.35, 8), paint("#22262e"), [0, 2.2, 0]),
    part(box, paint("#f4efe4"), [-0.4, 1.15, 0.45], [0.4, 0.55, 0.06])
  );
  return root;
};

/** King Elon: a crown, a black T-shirt and a truck that looks unfinished. */
const makeElon = () => {
  const root = new THREE.Group();
  const steel = paint("#b9bec6");
  const dark = paint("#17181c");
  const gold = paint(GOLD);
  const skin = paint("#f0cdb0");
  const nose = new THREE.CylinderGeometry(0.62, 1.15, 0.8, 4).rotateY(Math.PI / 4);
  const wheel = new THREE.CylinderGeometry(0.38, 0.38, 0.3, 10).rotateZ(Math.PI / 2);
  root.add(
    shadow(1.6),
    part(box, steel, [0, 0.75, 0], [1.7, 0.6, 3]),
    part(nose, steel, [0, 1.35, 0.1], [1, 1, 1.5]),
    part(box, paint("#fff6cf"), [0, 0.9, 1.52], [1.5, 0.08, 0.05]),
    ...[-0.85, 0.85].flatMap((x) => [-1, 1].map((z) => part(wheel, dark, [x, 0.38, z])))
  );
  const driver = new THREE.Group();
  driver.position.set(0, 1.6, 0);
  driver.add(
    part(new THREE.CylinderGeometry(0.36, 0.5, 0.7, 8), dark, [0, 0.3, 0]),
    part(ball, skin, [0, 1, 0], [0.5, 0.48, 0.46]),
    part(ball, paint("#4a3626"), [0, 1.2, -0.1], [0.5, 0.32, 0.42]),
    part(ball, dark, [-0.17, 1.04, 0.42], [0.06, 0.08, 0.05]),
    part(ball, dark, [0.17, 1.04, 0.42], [0.06, 0.08, 0.05]),
    part(box, dark, [0.05, 0.8, 0.43], [0.28, 0.05, 0.06]),
    part(new THREE.CylinderGeometry(0.44, 0.38, 0.22, 8), gold, [0, 1.5, 0])
  );
  const stars = new THREE.Group();
  stars.position.y = 3.6;
  for (let i = 0; i < 4; i += 1) {
    const angle = (i / 4) * Math.PI * 2;
    stars.add(part(ball, gold, [Math.sin(angle) * 0.8, 0, Math.cos(angle) * 0.8], [0.14, 0.14, 0.14]));
  }
  root.add(driver, stars);
  return { root, driver, stars };
};

/** The prize, held up over his head. */
export const makeGoldenPotato = () => {
  const root = new THREE.Group();
  const shine = new THREE.MeshLambertMaterial({ color: "#ffc93c", emissive: "#8a5a00", flatShading: true });
  root.position.y = 3.5;
  root.add(part(ball, shine, [0, 0, 0], [0.62, 0.45, 0.5]), part(ball, shine, [0.25, 0.12, 0.1], [0.4, 0.36, 0.4]));
  return root;
};

export const makeQuestPeople = () => {
  const root = new THREE.Group();
  const dave = makeDave();
  dave.position.set(DAVE.x, 0, DAVE.z);
  const daveMarker = makeMarker();
  dave.add(daveMarker);
  const customers = CUSTOMERS.map(({ x, z }, i) => {
    const person = makePunter(["#3f6fa8", "#a8433f", "#5a8a4a"][i % 3]);
    person.position.set(x, 0, z);
    person.rotation.y = x > 0 ? -Math.PI / 2 : Math.PI / 2;
    person.add(makeMarker());
    return person;
  });
  const officer = makeOfficer();
  const elon = makeElon();
  root.add(dave, ...customers, officer, elon.root);

  const draw = (quest: Quest, time: number, calm: boolean) => {
    const { stage } = quest;
    dave.rotation.y = calm ? 0.3 : 0.3 + Math.sin(time * 0.8) * 0.5;
    // Only when he has something new to say.
    daveMarker.visible = stage === "new" || (stage === "dealing" && salesMade(quest) >= SALES_NEEDED);
    customers.forEach((person, i) => {
      person.visible = isWaiting(quest, i);
      person.position.y = calm ? 0 : Math.abs(Math.sin(time * 4 + i)) * 0.08;
    });
    officer.visible = isOnBeat(quest);
    officer.position.set(quest.officer.x, 0, quest.officer.z);
    officer.rotation.y = quest.officer.facing;

    const { x, z, facing, state } = quest.elon;
    elon.root.visible = stage === "elon";
    // Shaking on the spot means he is about to go.
    const shake = state === "aiming" && !calm ? Math.sin(time * 45) * 0.05 : 0;
    elon.root.position.set(x + shake, 0, z);
    elon.root.rotation.y = facing;
    elon.driver.rotation.z = state === "stunned" && !calm ? Math.sin(time * 6) * 0.3 : 0;
    elon.stars.visible = state === "stunned";
    elon.stars.rotation.y = calm ? 0 : time * 4;
  };
  return { root, draw };
};
