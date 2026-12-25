// Halloween costumes, made to fit over anybody in people.ts. Each one is a single shape.
import * as THREE from "three";
import { ball, box, type Vec } from "./models";
import type { Person } from "./people";
import { makeMesh, merge, type Piece, tube } from "./person-model";

export type Costume = "ghost" | "witch" | "skeleton" | "devil" | "pumpkin" | "vampire" | "fairy";

const FULL: Costume[] = ["ghost", "witch", "skeleton", "devil", "pumpkin", "ghost", "vampire", "fairy"];
/** For anyone with something on their head already, or too much hair to cover. */
const BODY_ONLY: Costume[] = ["fairy", "vampire", "skeleton"];
/** Just the hat or the horns, which is all that fits over a wheelchair. */
const HEAD_ONLY: Costume[] = ["witch", "devil"];

/** What somebody has come as. The old folk haven't bothered. */
export const costumeFor = ({ old, aid, headwear, hair }: Person, i: number): Costume | null => {
  if (old) return null;
  const pick = (from: Costume[]) => from[i % from.length];
  if (aid === "wheelchair") return pick(HEAD_ONLY);
  if (headwear || ["afro", "bun", "mohawk"].includes(hair.style)) return pick(BODY_ONLY);
  return pick(FULL);
};

const BLACK = "#1d1b22";
const RED = "#c4202b";
const ORANGE = "#e8761e";
const BONE = "#f4f0e2";
const SHEETS = ["#f4f2ec", "#cfdcec", "#f0d3d6", "#f1e7bf"];
/** Both sides show, because sheets and capes are thin. */
const cloth = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide });
const cone = new THREE.ConeGeometry(1, 1, 8);

/** A sheet hangs in folds that get deeper towards an uneven hem, and rucks up on top. */
const makeSheet = () => {
  const outline = [[0.86, 0.1], [0.8, 0.45], [0.74, 0.85], [0.7, 1.2], [0.64, 1.5], [0.58, 1.8], [0.46, 2.1], [0.24, 2.3], [0, 2.36]];
  const sheet = new THREE.LatheGeometry(outline.map(([radius, height]) => new THREE.Vector2(radius, height)), 40);
  const at = sheet.getAttribute("position");
  for (let i = 0; i < at.count; i += 1) {
    const [x, y, z] = [at.getX(i), at.getY(i), at.getZ(i)];
    const angle = Math.atan2(x, z);
    const drop = Math.max(0, 1 - y / 1.7);
    const out = 1 + drop * (0.13 * Math.sin(angle * 9) + 0.06 * Math.sin(angle * 4 + 1));
    const hem = y < 0.2 ? Math.sin(angle * 5) * 0.07 + Math.sin(angle * 3 + 2) * 0.05 : 0;
    const ruck = y > 2 ? Math.sin(angle * 5) * 0.03 : 0;
    at.setXYZ(i, x * out, y + hem + ruck, z * out);
  }
  return sheet;
};
const sheet = makeSheet();

const makeCape = (build: number, colour: string, collar: string): Piece[] => {
  const round = (top: number, bottom: number) =>
    new THREE.CylinderGeometry(top, bottom, 1, 10, 1, true, Math.PI / 2 - 0.1, Math.PI + 0.2);
  return [
    makeMesh(round(0.44, 0.8), colour, [0, 0.8, -0.06], [build, 1.25, 1]),
    makeMesh(round(0.56, 0.42), collar, [0, 1.53, -0.04], [1, 0.32, 1]),
  ];
};

const makePieces = (costume: Costume, { build = 1 }: Person, i: number): { head: Piece[]; body: Piece[] } => {
  switch (costume) {
    case "ghost":
      return {
        head: [-0.19, 0.19].map((x) => makeMesh(ball, BLACK, [x, 1.78, 0.56], [0.11, 0.15, 0.08])),
        body: [makeMesh(sheet, SHEETS[i % SHEETS.length], [0, 0, 0])],
      };
    case "witch": {
      const tip = makeMesh(cone, BLACK, [0.08, 2.72, -0.06], [0.2, 0.5, 0.2]);
      tip.rotation.z = -0.35;
      return {
        head: [
          makeMesh(tube(0.72, 0.72), BLACK, [0, 2.08, -0.04], [1, 0.06, 1]),
          makeMesh(tube(0.45, 0.46), "#7a3fb0", [0, 2.17, -0.04], [1, 0.14, 1]),
          makeMesh(tube(0.18, 0.44), BLACK, [0, 2.4, -0.04], [1, 0.34, 1]),
          tip,
        ],
        body: makeCape(build, BLACK, "#7a3fb0"),
      };
    }
    case "devil":
      return {
        head: [-1, 1].map((side) => {
          const horn = makeMesh(cone, RED, [side * 0.24, 2.24, 0.02], [0.11, 0.38, 0.11]);
          horn.rotation.z = side * -0.3;
          return horn;
        }),
        body: makeCape(build, RED, BLACK),
      };
    case "skeleton":
      return {
        head: [],
        body: [
          makeMesh(tube(0.35, 0.44), BLACK, [0, 0.99, 0], [build, 0.88, 1.02]),
          makeMesh(box, BONE, [0, 1.08, 0.4], [0.07, 0.62, 0.08]),
          ...[1.3, 1.16, 1.02, 0.88].map((y, rib) =>
            makeMesh(box, BONE, [0, y, 0.39], [(0.34 + rib * 0.04) * build, 0.06, 0.08])
          ),
        ],
      };
    case "pumpkin":
      return {
        head: [
          makeMesh(tube(0.3, 0.45), "#4f6b2a", [0, 2.12, -0.04], [1, 0.2, 1]),
          makeMesh(tube(0.05, 0.08), "#4f6b2a", [0, 2.32, -0.04], [1, 0.24, 1]),
        ],
        body: [
          makeMesh(ball, ORANGE, [0, 0.95, 0], [0.74 * build, 0.56, 0.68]),
          ...[-0.22, 0.22].map((x) => makeMesh(box, BLACK, [x, 1.12, 0.6], [0.16, 0.14, 0.14])),
          makeMesh(box, BLACK, [0, 0.84, 0.65], [0.5, 0.1, 0.12]),
        ],
      };
    case "vampire":
      return { head: [], body: makeCape(build, BLACK, RED) };
    case "fairy": {
      const wings = [-1, 1].flatMap((side) =>
        [
          { x: 0.55, y: 1.5, size: [0.48, 0.3, 0.04] as Vec, tilt: 0.6 },
          { x: 0.45, y: 1.02, size: [0.34, 0.22, 0.04] as Vec, tilt: -0.5 },
        ].map(({ x, y, size, tilt }) => {
          const wing = makeMesh(ball, "#bfe6f5", [side * x, y, -0.42], size);
          wing.rotation.z = side * tilt;
          return wing;
        })
      );
      return { head: [], body: wings };
    }
  }
};

export const makeCostume = (costume: Costume, person: Person, i: number) => {
  const { head, body } = makePieces(costume, person, i);
  const isSeated = person.aid === "wheelchair";
  const mesh = merge(isSeated ? head : [...head, ...body], cloth);
  // They sit a little lower and further back.
  if (isSeated) mesh.geometry.translate(0, -0.12, -0.08);
  mesh.scale.setScalar(person.height ?? 1);
  mesh.visible = false;
  return mesh;
};
