import * as THREE from "three";
import { ball, box, paint, part, shadow } from "./models";
import { CUSTOMER_PEOPLE, DAVE_LOOK, OFFICER_LOOK } from "./people";
import { makePerson } from "./person-model";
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
  const { root } = makePerson(DAVE_LOOK);
  root.add(
    part(new THREE.CylinderGeometry(0.5, 0.7, 1.35, 8, 1, true, 0.5, Math.PI * 2 - 1), paint("#4a3b2a"), [0, 0.75, 0]),
    part(new THREE.CylinderGeometry(0.44, 0.44, 0.14, 8), paint("#7a7466"), [0, 2.12, 0]),
    part(box, paint("#7a7466"), [0, 2.07, 0.42], [0.55, 0.06, 0.35])
  );
  return root;
};

const makeOfficer = () => {
  const { root } = makePerson(OFFICER_LOOK);
  const sight = new THREE.MeshBasicMaterial({ color: "#ff3b2f", transparent: true, opacity: 0.28, depthWrite: false });
  // A big exclamation mark, for when she is after him.
  const alarm = new THREE.Group();
  alarm.add(
    part(box, paint("#ff3b2f"), [0, 3.7, 0], [0.24, 0.8, 0.24]),
    part(box, paint("#ff3b2f"), [0, 3.05, 0], [0.24, 0.24, 0.24])
  );
  const cone = part(
    new THREE.CircleGeometry(OFFICER_SIGHT, 24, -Math.PI / 2 - OFFICER_HALF_ANGLE, OFFICER_HALF_ANGLE * 2).rotateX(
      -Math.PI / 2
    ),
    sight,
    [0, SIGHT_HEIGHT, 0]
  );
  root.add(
    cone,
    alarm,
    part(new THREE.CylinderGeometry(0.49, 0.5, 0.16, 8), paint("#f4efe4"), [0, 0.8, 0]),
    part(new THREE.CylinderGeometry(0.4, 0.46, 0.35, 8), paint("#22262e"), [0, 2.2, 0]),
    part(box, paint("#f4efe4"), [-0.4, 1.15, 0.45], [0.4, 0.55, 0.06])
  );
  const show = (isChasing: boolean) => {
    alarm.visible = isChasing;
    sight.opacity = isChasing ? 0.5 : 0.28;
  };
  return { root, show };
};

/** A slab with this side-on outline, given as [forwards, up] points. */
const slab = (outline: [number, number][], width: number) => {
  const shape = new THREE.Shape(outline.map(([forwards, up]) => new THREE.Vector2(forwards, up)));
  return new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: false })
    .translate(0, 0, -width / 2)
    .rotateY(-Math.PI / 2);
};

/** All flat steel and one big triangle, with a window that didn't survive its own launch. */
const makeTruck = () => {
  const root = new THREE.Group();
  const steel = paint("#c9ced6");
  const trim = paint("#3b3f47");
  const dark = paint("#17181c");
  const glass = paint("#2b3440");
  const white = new THREE.MeshBasicMaterial({ color: "#ffffff" });
  const red = new THREE.MeshBasicMaterial({ color: "#ff3020" });
  const tyre = new THREE.CylinderGeometry(0.44, 0.44, 0.34, 12).rotateZ(Math.PI / 2);
  const hub = new THREE.CylinderGeometry(0.22, 0.22, 0.36, 6).rotateZ(Math.PI / 2);
  const body = slab([[-1.9, 0.6], [-1.9, 1.35], [0, 2], [1.9, 1.2], [1.8, 0.6]], 1.8);
  const windows = slab([[-1, 1.42], [0, 1.8], [1.1, 1.36]], 1.84);
  const windscreen = part(box, glass, [0, 1.66, 0.85], [1.5, 0.05, 1.1]);
  windscreen.rotation.x = Math.atan2(0.8, 1.9);
  root.add(
    shadow(1.7),
    part(body, steel, [0, 0, 0]),
    part(windows, glass, [0, 0, 0]),
    windscreen,
    part(box, trim, [0, 0.55, 0], [1.86, 0.22, 3.6]),
    part(box, white, [0, 1.12, 1.9], [1.7, 0.07, 0.06]),
    part(box, red, [0, 1.25, -1.91], [1.7, 0.07, 0.06]),
    // Panel gaps. They're meant to be there, apparently.
    ...[-0.75, 0.6].map((z) => part(box, trim, [0, 0.98, z], [1.83, 0.65, 0.04])),
    ...[-0.8, 0.8].flatMap((x) =>
      [-1.2, 1.2].flatMap((z) => [
        part(box, dark, [x, 0.72, z], [0.24, 0.62, 1.1]),
        part(tyre, dark, [x * 1.08, 0.44, z]),
        part(hub, steel, [x * 1.1, 0.44, z]),
      ])
    )
  );
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i += 1) {
      const crack = part(box, white, [side * 0.93, 1.52, 0.1], [0.02, 0.4, 0.025]);
      crack.rotation.x = (i / 4) * Math.PI + 0.3;
      root.add(crack);
    }
  }
  return root;
};

/** King Elon: a crown, a black T-shirt and far too much confidence in his truck. */
export const makeDriver = () => {
  const dark = paint("#17181c");
  const gold = paint(GOLD);
  const skin = paint("#f0cdb0");
  const driver = new THREE.Group();
  driver.add(
    part(new THREE.CylinderGeometry(0.36, 0.5, 0.7, 8), dark, [0, 0.3, 0]),
    part(ball, skin, [0, 1, 0], [0.5, 0.48, 0.46]),
    part(ball, paint("#4a3626"), [0, 1.2, -0.1], [0.5, 0.32, 0.42]),
    part(ball, dark, [-0.17, 1.04, 0.42], [0.06, 0.08, 0.05]),
    part(ball, dark, [0.17, 1.04, 0.42], [0.06, 0.08, 0.05]),
    part(box, dark, [0.05, 0.8, 0.43], [0.28, 0.05, 0.06]),
    part(new THREE.CylinderGeometry(0.44, 0.38, 0.22, 8), gold, [0, 1.5, 0])
  );
  return driver;
};

const makeElon = () => {
  const root = makeTruck();
  const gold = paint(GOLD);
  const driver = makeDriver();
  driver.position.set(0, 1.7, -0.2);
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
    const person = makePerson(CUSTOMER_PEOPLE[i]);
    person.root.position.set(x, 0, z);
    person.root.rotation.y = x > 0 ? -Math.PI / 2 : Math.PI / 2;
    person.root.add(makeMarker());
    return person;
  });
  const officer = makeOfficer();
  const elon = makeElon();
  root.add(dave, ...customers.map((person) => person.root), officer.root, elon.root);

  const draw = (quest: Quest, time: number, calm: boolean) => {
    const { stage } = quest;
    dave.rotation.y = calm ? 0.3 : 0.3 + Math.sin(time * 0.8) * 0.5;
    // Only when he has something new to say.
    daveMarker.visible = stage === "new" || (stage === "dealing" && salesMade(quest) >= SALES_NEEDED);
    customers.forEach(({ root: person, canHop }, i) => {
      person.visible = isWaiting(quest, i);
      person.position.y = calm || !canHop ? 0 : Math.abs(Math.sin(time * 4 + i)) * 0.08;
    });
    officer.root.visible = isOnBeat(quest);
    officer.root.position.set(quest.officer.x, 0, quest.officer.z);
    officer.root.rotation.y = quest.officer.facing;
    officer.show(quest.officer.chaseFor > 0);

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
