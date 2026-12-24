import * as THREE from "three";
import { MAX_CARRIED } from "./glasses";
import { ball, box, copies, paint, part, shadow, type Vec } from "./models";
import { BAR, DOORMAT, ROOM, TABLES } from "./room";
import { DINNER_TABLE, PEOPLE_SPOTS, WALL_SPOT } from "./visit";

const glassShape = new THREE.CylinderGeometry(0.16, 0.12, 0.42, 8);
const glassPaint = new THREE.MeshLambertMaterial({ color: "#f3c65a", emissive: "#4a3208" });
const PUNTER_COLOURS = ["#3f6fa8", "#a8433f", "#5a8a4a", "#7a5a9a", "#d08a2f", "#2f8a8a", "#c05a8a", "#8a8d94", "#c6d02a"];

type Look = {
  wall: string;
  panel: string;
  floor: string;
  /** Shirts of the people standing about, in the order of PEOPLE_SPOTS. */
  shirts: string[];
  sleeves?: string;
  picture: string;
  gravy: string;
  /** The Lock Tavern served wedges. */
  wedges?: boolean;
};
const LOOKS: Record<string, Look> = {
  "spread-eagle": {
    wall: "#7a3a34",
    panel: "#5a2a20",
    floor: "#9c6b3e",
    shirts: ["#5a8a4a", "#3f6fa8"],
    picture: "#d2372f",
    gravy: "#8a3f1c",
  },
  "lock-tavern": {
    wall: "#3a3a46",
    panel: "#24242c",
    floor: "#6b5240",
    shirts: ["#d2272f", "#d2272f"],
    sleeves: "#f4efe4",
    picture: "#e95fa8",
    gravy: "#b9a58a",
    wedges: true,
  },
  enterprise: {
    wall: "#b58a4a",
    panel: "#6b3e1f",
    floor: "#a8784a",
    shirts: ["#7a5a9a", "#3f6fa8"],
    picture: "#f4efe4",
    gravy: "#5b2c12",
  },
  "lord-southampton": {
    wall: "#1f5a40",
    panel: "#6b3e1f",
    floor: "#8a5c33",
    shirts: ["#3f6fa8", "#a8433f"],
    picture: "#8a5530",
    gravy: "#5b2c12",
  },
};

export const makePunter = (color: string, sleeves?: string) => {
  const root = new THREE.Group();
  root.add(
    shadow(0.6),
    part(new THREE.CylinderGeometry(0.36, 0.48, 1.3, 8), paint(color), [0, 0.75, 0]),
    part(ball, paint("#d9a37a"), [0, 1.75, 0], [0.4, 0.42, 0.4]),
    part(ball, paint("#3a2a1a"), [0, 1.88, -0.08], [0.42, 0.34, 0.4]),
    part(ball, paint("#2a1508"), [-0.14, 1.78, 0.37], [0.05, 0.07, 0.05]),
    part(ball, paint("#2a1508"), [0.14, 1.78, 0.37], [0.05, 0.07, 0.05]),
    part(glassShape, glassPaint, [0.4, 1.15, 0.4])
  );
  if (sleeves) {
    root.add(
      part(box, paint(sleeves), [-0.45, 1, 0.1], [0.2, 0.6, 0.25]),
      part(box, paint(sleeves), [0.45, 1, 0.1], [0.2, 0.6, 0.25])
    );
  }
  return root;
};

/** A plate that hints at the score: proper roasties or sad wedges, thick gravy or thin. */
const makeRoast = ({ gravy, wedges }: Look) => {
  const root = new THREE.Group();
  root.position.set(DINNER_TABLE.x, 0.84, DINNER_TABLE.z);
  root.add(
    part(new THREE.CylinderGeometry(0.72, 0.6, 0.08, 16), paint("#f7f3ea"), [0, 0.04, 0]),
    part(new THREE.CylinderGeometry(0.55, 0.55, 0.03, 16), paint(gravy), [0, 0.09, 0]),
    part(box, paint(wedges ? "#7a6458" : "#8b4a3a"), [0.2, 0.15, 0.2], [0.5, 0.1, 0.3]),
    part(new THREE.CylinderGeometry(0.26, 0.17, 0.22, 9), paint(wedges ? "#4a3018" : "#d99a3a"), [0.22, 0.24, -0.22]),
    part(box, paint("#f08a2c"), [-0.05, 0.14, 0.38], [0.4, 0.08, 0.09])
  );
  const wedge = new THREE.ConeGeometry(0.14, 0.4, 3).rotateZ(Math.PI / 2);
  for (const [x, z] of [[-0.35, 0], [-0.25, -0.3], [-0.3, 0.25]]) {
    root.add(
      wedges
        ? part(wedge, paint("#e9dcb0"), [x, 0.18, z])
        : part(ball, paint("#e8a83a"), [x, 0.2, z], [0.16, 0.13, 0.14])
    );
  }
  return root;
};

const makePubDressing = (look: Look) => {
  const root = new THREE.Group();
  const wall = paint(look.wall);
  const panel = paint(look.panel);
  root.add(
    part(box, paint(look.floor), [0, -0.05, 0], [ROOM.w, 0.1, ROOM.d]),
    part(box, wall, [0, 1.6, -ROOM.d / 2 - 0.15], [ROOM.w + 0.6, 3.2, 0.3]),
    part(box, panel, [0, 0.7, -ROOM.d / 2 + 0.02], [ROOM.w, 1.4, 0.06]),
    part(box, panel, [-ROOM.w / 2 - 0.15, 0.6, 0], [0.3, 1.2, ROOM.d]),
    part(box, panel, [ROOM.w / 2 + 0.15, 0.6, 0], [0.3, 1.2, ROOM.d]),
    // Taller here, so there is something to hang the picture on.
    part(box, wall, [-ROOM.w / 2 - 0.15, 1.4, WALL_SPOT.z], [0.3, 2.8, 2.4]),
    part(box, paint("#f0b13e"), [-ROOM.w / 2 + 0.03, 1.7, WALL_SPOT.z], [0.08, 1.5, 1.3]),
    part(box, paint(look.picture), [-ROOM.w / 2 + 0.08, 1.7, WALL_SPOT.z], [0.08, 1.3, 1.1])
  );
  const people = PEOPLE_SPOTS.map(({ x, z }, i) => {
    const person = makePunter(look.shirts[i], look.sleeves);
    person.position.set(x, 0, z);
    root.add(person);
    return person;
  });
  const roast = makeRoast(look);
  root.add(roast);
  return { root, people, roast };
};

export const makePubInterior = () => {
  const root = new THREE.Group();
  const wood = "#6b3e1f";
  const boards = Array.from({ length: ROOM.d }, (_, i) => ({
    at: [0, 0.01, i - ROOM.d / 2 + 0.5] as Vec,
    size: [ROOM.w, 0.01, 0.04] as Vec,
  }));
  const bottles = Array.from({ length: 12 }, (_, i) => ({
    at: [i * 0.7 - 3.85, 2.3, -ROOM.d / 2 + 0.15] as Vec,
    size: [0.16, 0.5, 0.16] as Vec,
  }));
  root.add(
    part(box, paint(wood), [BAR.x, 0.6, BAR.z], [BAR.w, 1.2, BAR.d]),
    part(box, paint("#f0b13e"), [BAR.x, 1.23, BAR.z], [BAR.w + 0.2, 0.08, BAR.d + 0.2]),
    part(box, paint("#a8433f"), [DOORMAT.x, 0.03, DOORMAT.z], [2, 0.05, 0.8]),
    copies(box, "#4a2a12", boards),
    copies(box, "#c9552f", bottles),
    copies(box, wood, TABLES.map(({ x, z, w, d }) => ({ at: [x, 0.75, z], size: [w, 0.12, d] }))),
    copies(box, "#4a2a12", TABLES.map(({ x, z }) => ({ at: [x, 0.36, z], size: [0.3, 0.72, 0.3] })))
  );

  const empties = TABLES.map(({ x, z }) =>
    [-0.3, 0.3].map((dx) => {
      const glass = part(glassShape, glassPaint, [x + dx, 1.02, z]);
      root.add(glass);
      return glass;
    })
  );
  const punters = PUNTER_COLOURS.map((color) => makePunter(color));
  // Points at whatever he should go to next: the bar, or his dinner.
  const pointer = part(new THREE.ConeGeometry(0.28, 0.6, 4).rotateX(Math.PI), paint("#f0b13e"), [0, 2.4, 0]);
  root.add(...punters, pointer);

  const pubs = Object.entries(LOOKS).map(([id, look]) => ({ id, ...makePubDressing(look) }));
  root.add(...pubs.map((pub) => pub.root));
  /** Shows one pub's decor and hides the rest. */
  const dress = (id: string) => {
    for (const pub of pubs) pub.root.visible = pub.id === id;
    return pubs.find((pub) => pub.id === id) ?? pubs[0];
  };
  return { root, empties, punters, pointer, dress };
};

/** The wobbling tower of empties in Lord Gravy's arms. */
export const makeStack = () => {
  const root = new THREE.Group();
  const glasses = Array.from({ length: MAX_CARRIED }, (_, i) =>
    part(glassShape, glassPaint, [0, 1.1 + i * 0.36, 0.7])
  );
  root.add(...glasses);
  return { root, glasses };
};
