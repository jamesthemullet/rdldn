// Builds anybody described in people.ts. Each person is squashed into a single shape, so a whole
// crowd costs the graphics card very little.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ball, box, paint, part, shadow, type Vec } from "./models";
import type { Person } from "./people";

const DARK = "#2a1508";
const STEEL = "#8a8d94";
export const tube = (top: number, bottom: number) => new THREE.CylinderGeometry(top, bottom, 1, 8);
const wheel = new THREE.CylinderGeometry(1, 1, 1, 12).rotateZ(Math.PI / 2);
const lens = new THREE.TorusGeometry(0.1, 0.025, 4, 8);
const painted = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });

export const makeMesh = (geometry: THREE.BufferGeometry, colour: string, at: Vec, size?: Vec) =>
  part(geometry, paint(colour), at, size);
export type Piece = ReturnType<typeof makeMesh>;

/** Bakes each piece's place and colour into one shape, so that it takes one draw call. */
export const merge = (pieces: Piece[], material: THREE.Material = painted) =>
  new THREE.Mesh(
    mergeGeometries(
      pieces.map((piece) => {
        piece.updateMatrix();
        const { geometry, material, matrix } = piece;
        const baked = (geometry.index ? geometry.toNonIndexed() : geometry.clone()).applyMatrix4(matrix);
        const { r, g, b } = material.color;
        const { count } = baked.getAttribute("position");
        const colours = Array.from({ length: count }, () => [r, g, b]).flat();
        return baked.setAttribute("color", new THREE.Float32BufferAttribute(colours, 3));
      })
    ),
    material
  );

const makeHair = ({ hair: { style, colour } }: Person): Piece[] => {
  if (style === "bald") return [];
  if (style === "afro") return [makeMesh(ball, colour, [0, 2.06, -0.16], [0.6, 0.5, 0.56])];
  if (style === "mohawk") {
    // Taller in the middle, front to back.
    return [
      [0.24, 0.3],
      [0.08, 0.42],
      [-0.1, 0.44],
      [-0.27, 0.34],
    ].map(([z, tall]) => makeMesh(box, colour, [0, 2.02 + tall / 2, z], [0.09, tall, 0.16]));
  }
  const crown = makeMesh(ball, colour, [0, 1.88, -0.08], [0.42, 0.34, 0.4]);
  if (style === "bob") return [crown, makeMesh(ball, colour, [0, 1.7, -0.14], [0.5, 0.42, 0.38])];
  if (style === "long") return [crown, makeMesh(box, colour, [0, 1.5, -0.3], [0.62, 0.8, 0.2])];
  if (style === "bun") return [crown, makeMesh(ball, colour, [0, 2.24, -0.2], [0.2, 0.2, 0.2])];
  if (style === "braids") {
    return [crown, ...[-0.3, -0.1, 0.1, 0.3].map((x) => makeMesh(box, colour, [x, 1.48, -0.36], [0.1, 0.8, 0.1]))];
  }
  return [crown];
};

const makeHeadwear = ({ headwear }: Person): Piece[] => {
  if (!headwear) return [];
  const { style, colour } = headwear;
  if (style === "headscarf") {
    return [
      makeMesh(ball, colour, [0, 1.82, -0.1], [0.5, 0.5, 0.45]),
      makeMesh(tube(0.3, 0.46), colour, [0, 1.36, 0], [1, 0.36, 1]),
    ];
  }
  if (style === "turban") {
    const wrap = makeMesh(ball, colour, [0, 2.04, -0.06], [0.52, 0.28, 0.5]);
    const fold = makeMesh(ball, colour, [0, 2.16, -0.06], [0.42, 0.26, 0.4]);
    wrap.rotation.z = 0.15;
    fold.rotation.z = -0.2;
    return [wrap, fold];
  }
  return [
    makeMesh(ball, colour, [0, 2.06, -0.02], [0.46, 0.2, 0.46]),
    makeMesh(box, colour, [0, 2.02, 0.42], [0.5, 0.06, 0.28]),
  ];
};

const makeHead = (person: Person): Piece[] => {
  const { skin, hair, beard, glasses, headwear } = person;
  return [
    makeMesh(ball, skin, [0, 1.75, 0], [0.4, 0.42, 0.4]),
    ...[-0.14, 0.14].flatMap((x) => [
      makeMesh(ball, DARK, [x, 1.78, 0.37], [0.05, 0.07, 0.05]),
      ...(glasses ? [makeMesh(lens, DARK, [x, 1.78, 0.43])] : []),
    ]),
    ...(beard ? [makeMesh(ball, hair.colour, [0, 1.55, 0.14], [0.3, 0.2, 0.28])] : []),
    // Neither of these leaves any hair showing.
    ...(headwear && headwear.style !== "cap" ? [] : makeHair(person)),
    ...makeHeadwear(person),
  ];
};

/** Hands are where they need to be to hold things: the drink on one side, a stick or lead on the other. */
const makeArm = ({ skin, top, sleeves = top, build = 1 }: Person, side: 1 | -1, isHolding: boolean): Piece[] => {
  const x = side * (0.36 * build + 0.1);
  if (isHolding) {
    return [
      makeMesh(box, sleeves, [x, 1.12, 0.14], [0.18, 0.2, 0.5]),
      makeMesh(ball, skin, [x, 1.12, 0.45], [0.11, 0.11, 0.11]),
    ];
  }
  return [
    makeMesh(box, sleeves, [x, 1.04, 0.02], [0.18, 0.56, 0.22]),
    makeMesh(ball, skin, [x, 0.72, 0.04], [0.11, 0.11, 0.11]),
  ];
};

const makeLegs = ({ bottom, skirt, build = 1 }: Person): Piece[] => {
  const legs = [-0.17, 0.17].flatMap((x) => [
    makeMesh(box, skirt ? "#3a2f35" : bottom, [x * build, 0.34, 0], [0.22 * build, 0.6, 0.26]),
    makeMesh(box, DARK, [x * build, 0.06, 0.06], [0.22, 0.12, 0.38]),
  ]);
  if (!skirt) return legs;
  const length = skirt === "long" ? 0.6 : 0.35;
  return [...legs, makeMesh(tube(0.38, 0.56), bottom, [0, 0.76 - length / 2, 0], [build, length, 1])];
};

const makeWheelchair = ({ bottom, build = 1 }: Person): Piece[] => [
  makeMesh(box, bottom, [0, 0.52, 0.24], [0.5 * build, 0.22, 0.6]),
  ...[-0.15, 0.15].flatMap((x) => [
    makeMesh(box, bottom, [x, 0.33, 0.52], [0.18, 0.4, 0.2]),
    makeMesh(box, DARK, [x, 0.12, 0.58], [0.2, 0.1, 0.32]),
  ]),
  makeMesh(box, "#22262e", [0, 0.38, 0.05], [0.72 * build, 0.08, 0.7]),
  makeMesh(box, "#22262e", [0, 0.8, -0.42], [0.72 * build, 0.7, 0.07]),
  ...[-1, 1].flatMap((side) => [
    makeMesh(wheel, DARK, [side * 0.52 * build, 0.42, -0.1], [0.08, 0.42, 0.42]),
    makeMesh(wheel, STEEL, [side * 0.52 * build, 0.42, -0.1], [0.1, 0.32, 0.32]),
    makeMesh(wheel, DARK, [side * 0.36 * build, 0.1, 0.48], [0.06, 0.1, 0.1]),
    makeMesh(box, STEEL, [side * 0.36 * build, 1.16, -0.52], [0.07, 0.07, 0.22]),
  ]),
];

const makeStick = ({ build = 1 }: Person): Piece[] => {
  const x = -(0.36 * build + 0.1);
  return [
    makeMesh(box, "#6b3e1f", [x, 0.56, 0.5], [0.07, 1.12, 0.07]),
    makeMesh(box, "#6b3e1f", [x, 1.14, 0.45], [0.08, 0.08, 0.26]),
  ];
};

const makeGuideDog = (): Piece[] => {
  const coat = "#e3c17e";
  const x = -0.85;
  const handle = makeMesh(box, "#f4efe4", [x + 0.17, 0.9, 0.38], [0.05, 0.62, 0.05]);
  handle.rotation.z = -0.55;
  return [
    makeMesh(box, coat, [x, 0.5, 0.15], [0.32, 0.34, 0.85]),
    makeMesh(box, "#f4e02e", [x, 0.52, 0.32], [0.36, 0.38, 0.22]),
    makeMesh(ball, coat, [x, 0.85, 0.68], [0.22, 0.22, 0.24]),
    makeMesh(box, coat, [x, 0.79, 0.92], [0.17, 0.14, 0.22]),
    makeMesh(ball, DARK, [x, 0.84, 1.04], [0.05, 0.05, 0.05]),
    makeMesh(box, coat, [x, 0.66, -0.36], [0.08, 0.34, 0.08]),
    ...[-1, 1].flatMap((side) => [
      makeMesh(ball, DARK, [x + side * 0.1, 0.92, 0.87], [0.03, 0.04, 0.03]),
      makeMesh(box, "#c99f58", [x + side * 0.22, 0.84, 0.64], [0.06, 0.24, 0.14]),
      ...[-0.18, 0.48].map((z) => makeMesh(box, coat, [x + side * 0.1, 0.18, z], [0.1, 0.36, 0.1])),
    ]),
    handle,
  ];
};

export type PersonModel = {
  root: THREE.Group;
  /** Anyone in a wheelchair stays on the ground. */
  canHop: boolean;
};

export const makePerson = (person: Person): PersonModel => {
  const { top, build = 1, height = 1, old, aid, drink } = person;
  const isSeated = aid === "wheelchair";
  const glassAt: Vec = [0.36 * build + 0.1, 1.26, 0.5];
  const upper = [
    makeMesh(tube(0.32, 0.4), top, [0, 0.99, 0], [build, 0.86, 1]),
    ...makeHead(person),
    ...makeArm(person, 1, Boolean(drink)),
    ...makeArm(person, -1, aid === "stick" || aid === "guideDog"),
    ...(drink ? [makeMesh(tube(0.15, 0.12), drink === "pint" ? "#f3c65a" : "#c9e07a", glassAt, [1, 0.4, 1])] : []),
  ];
  const lean = new THREE.Matrix4().makeRotationX(old ? 0.1 : 0);
  if (isSeated) lean.setPosition(0, -0.12, -0.08);
  const torso = merge(upper);
  torso.geometry.applyMatrix4(lean);

  const lower = merge([
    ...(isSeated ? makeWheelchair(person) : makeLegs(person)),
    ...(aid === "stick" ? makeStick(person) : []),
    ...(aid === "guideDog" ? makeGuideDog() : []),
  ]);
  const root = new THREE.Group();
  const body = new THREE.Mesh(mergeGeometries([torso.geometry, lower.geometry]), painted);
  body.scale.setScalar(height);
  root.add(shadow(isSeated ? 0.8 : 0.6 * build), body);
  return { root, canHop: !isSeated };
};
