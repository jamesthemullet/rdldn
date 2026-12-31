// Builds anybody described in people.ts. Each person is squashed into a single shape, so a whole
// crowd costs the graphics card very little.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { makeBeanie } from "./beanie-model";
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

const SLOGAN = [
  "#...#..#...##..#.",
  "##.##.#.#.#...#.#",
  "#.#.#.###.#.#.###",
  "#...#.#.#.#.#.#.#",
  "#...#.#.#..##.#.#",
];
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
  if (style === "wig") {
    // The higher the hair, the closer to Old Compton Street.
    return [
      makeMesh(ball, colour, [0, 1.84, -0.14], [0.52, 0.5, 0.44]),
      makeMesh(ball, colour, [0, 2.12, -0.08], [0.4, 0.27, 0.38]),
      ...[-0.4, 0.4].map((x) => makeMesh(ball, colour, [x, 1.5, -0.02], [0.16, 0.26, 0.18])),
      ...[-0.14, 0.14].map((x) => makeMesh(box, "#5ad0e8", [x, 1.88, 0.37], [0.15, 0.06, 0.05])),
      makeMesh(ball, "#d0203a", [0, 1.59, 0.36], [0.1, 0.04, 0.05]),
    ];
  }
  if (style === "beret") {
    const beret = makeMesh(ball, colour, [0.08, 2.1, -0.04], [0.5, 0.15, 0.48]);
    beret.rotation.z = -0.2;
    return [beret];
  }
  if (style === "rose") return [[0, 0], [0.12, 0.08], [-0.12, 0.08]].map(([x, y]) => makeMesh(ball, colour, [0.32 + x, 1.98 + y, 0.12], [0.13, 0.12, 0.12]));
  if (style === "veil") {
    return [
      makeMesh(tube(0.3, 0.32), "#f2d25a", [0, 2.18, -0.04], [1, 0.1, 1]),
      makeMesh(box, colour, [0, 1.62, -0.44], [0.8, 1.1, 0.05]),
    ];
  }
  if (style === "woolly") {
    return [makeMesh(ball, colour, [0, 2.06, -0.03], [0.48, 0.36, 0.48]), makeMesh(tube(0.47, 0.48), colour, [0, 1.98, -0.03], [1, 0.14, 1])];
  }
  if (style === "beanie") return makeBeanie([0, 2, -0.02], 0.48);
  if (style === "sunHat") {
    return [makeMesh(tube(0.72, 0.76), colour, [0, 2.02, -0.02], [1, 0.05, 1]), makeMesh(ball, colour, [0, 2.08, -0.02], [0.42, 0.26, 0.42])];
  }
  if (style === "flagHat") {
    // Sold by every shop on Oxford Street, and worn by nobody who lives here.
    const brim = 2.06;
    return [
      makeMesh(tube(0.6, 0.6), colour, [0, brim, -0.02], [1, 0.06, 1]),
      makeMesh(tube(0.42, 0.38), colour, [0, brim + 0.3, -0.02], [1, 0.6, 1]),
      makeMesh(tube(0.41, 0.4), "#f7f5ee", [0, brim + 0.3, -0.02], [1.05, 0.22, 1.05]),
      makeMesh(tube(0.41, 0.4), "#d0202a", [0, brim + 0.3, -0.02], [1.08, 0.12, 1.08]),
      makeMesh(box, "#f7f5ee", [0, brim + 0.61, -0.02], [0.8, 0.02, 0.24]),
      makeMesh(box, "#d0202a", [0, brim + 0.62, -0.02], [0.8, 0.03, 0.12]),
      makeMesh(box, "#d0202a", [0, brim + 0.62, -0.02], [0.12, 0.03, 0.8]),
    ];
  }
  if (style === "slogan") {
    // Tipped back, so that it can be read from above. He'd want that.
    const pixel = 0.05;
    const words = SLOGAN.flatMap((row, y) => [...row].flatMap((dot, x) => (dot === "#" ? [{ x: (x - (row.length - 1) / 2) * pixel, y: (2 - y) * pixel * 1.2 }] : [])));
    const tilt = new THREE.Matrix4().makeRotationX(-0.75).setPosition(0, 2.2, 0.3);
    const front = [makeMesh(box, colour, [0, 0, 0], [0.98, 0.42, 0.1]), ...words.map(({ x, y }) => makeMesh(box, "#ffffff", [x, y, 0.06], [pixel, pixel * 1.2, 0.03]))];
    for (const piece of front) {
      piece.updateMatrix();
      piece.applyMatrix4(tilt);
    }
    return [makeMesh(ball, colour, [0, 2.08, -0.04], [0.48, 0.28, 0.48]), makeMesh(box, colour, [0, 2, 0.55], [0.62, 0.06, 0.34]), ...front];
  }
  return [
    makeMesh(ball, colour, [0, 2.06, -0.02], [0.46, 0.2, 0.46]),
    makeMesh(box, colour, [0, 2.02, 0.42], [0.5, 0.06, 0.28]),
  ];
};

const makeOver = ({ over, build = 1 }: Person): Piece[] => {
  if (!over) return [];
  const { style, colour } = over;
  if (style === "hiVis") {
    return [
      makeMesh(tube(0.35, 0.43), colour, [0, 1.02, 0], [build, 0.66, 1.02]),
      ...[0.86, 1.12].map((y) => makeMesh(tube(0.4, 0.42), "#e8ecee", [0, y, 0], [build, 0.07, 1.04])),
    ];
  }
  if (style === "sash") {
    return [0.4, -0.4].map((z) => {
      const sash = makeMesh(box, colour, [0, 1.04, z], [0.16, 0.86, 0.05]);
      sash.rotation.z = z > 0 ? 0.6 : -0.6;
      return sash;
    });
  }
  // Feathers, all the way round and down both sides.
  const round = Array.from({ length: 10 }, (_, i): Vec => {
    const angle = (i / 10) * Math.PI * 2;
    return [Math.sin(angle) * 0.38 * build, 1.4, Math.cos(angle) * 0.36];
  });
  const ends = [-0.24, 0.24].flatMap((x) => [1.2, 1, 0.8].map((y): Vec => [x, y, 0.4]));
  return [...round, ...ends].map((at) => makeMesh(ball, colour, at, [0.14, 0.13, 0.14]));
};

const makeHeart = (z: number): Piece[] => {
  const point = makeMesh(box, "#d0202a", [0, 1.08, z], [0.2, 0.2, 0.05]);
  point.rotation.z = Math.PI / 4;
  return [point, ...[-0.08, 0.08].map((x) => makeMesh(ball, "#d0202a", [x, 1.17, z], [0.11, 0.11, 0.04]))];
};
const KIT: Record<NonNullable<Person["kit"]>[number], (build: number) => Piece[]> = {
  backpack: (build) => [
    makeMesh(box, "#2f7a5a", [0, 1.12, -0.5], [0.62, 0.72, 0.34]),
    makeMesh(box, "#f0a030", [0, 0.98, -0.69], [0.42, 0.3, 0.1]),
    // Rolled up on top, in case the hotel hasn't got one.
    makeMesh(box, "#e0508a", [0, 1.56, -0.5], [0.7, 0.18, 0.22]),
    ...[-0.24, 0.24].map((x) => makeMesh(box, "#2f7a5a", [x * build, 1.16, 0.36], [0.09, 0.6, 0.08])),
  ],
  camera: () => [
    ...[-0.17, 0.17].map((x) => makeMesh(box, DARK, [x, 1.3, 0.37], [0.04, 0.36, 0.04])),
    makeMesh(box, DARK, [0, 1.08, 0.46], [0.4, 0.26, 0.16]),
    makeMesh(ball, STEEL, [0, 1.08, 0.58], [0.1, 0.1, 0.1]),
  ],
  bumbag: (build) => [makeMesh(tube(0.41, 0.41), DARK, [0, 0.72, 0], [build, 0.07, 1]), makeMesh(box, "#f05aa8", [0, 0.72, 0.45], [0.46, 0.22, 0.16])],
  suitcase: (build) => [
    makeMesh(box, "#f06a3a", [-0.36 * build - 0.12, 0.46, -0.5], [0.5, 0.76, 0.34]),
    ...[0.3, 0.62].map((y) => makeMesh(box, "#f7f5ee", [-0.36 * build - 0.12, y, -0.5], [0.52, 0.05, 0.36])),
    makeMesh(box, STEEL, [-0.36 * build - 0.12, 0.96, -0.4], [0.28, 0.34, 0.04]),
  ],
  heart: () => [0.4, -0.4].flatMap(makeHeart),
};
const makeKit = ({ kit = [], build = 1 }: Person): Piece[] => kit.flatMap((each) => KIT[each](build));

const makeHeld = ({ holds, build = 1 }: Person): Piece[] => {
  const x = 0.36 * build + 0.1;
  if (holds === "phone") return [makeMesh(box, DARK, [x, 1.28, 0.5], [0.16, 0.28, 0.04]), makeMesh(box, "#a8e0f0", [x, 1.28, 0.475], [0.13, 0.23, 0.02])];
  if (holds === "map") {
    // Upside down.
    return [
      makeMesh(box, "#f7f5ee", [x - 0.3, 1.26, 0.56], [0.86, 0.56, 0.03]),
      makeMesh(box, "#7fc0e8", [x - 0.3, 1.2, 0.56], [0.8, 0.08, 0.05]),
      makeMesh(box, "#e0503a", [x - 0.48, 1.36, 0.56], [0.24, 0.12, 0.05]),
      makeMesh(box, "#7fae55", [x - 0.08, 1.38, 0.56], [0.26, 0.16, 0.05]),
    ];
  }
  if (holds === "selfieStick") {
    return [
      makeMesh(box, STEEL, [x, 1.72, 0.5], [0.05, 1.2, 0.05]),
      makeMesh(box, DARK, [x, 2.4, 0.5], [0.44, 0.26, 0.05]),
      makeMesh(box, "#a8e0f0", [x, 2.4, 0.47], [0.38, 0.2, 0.02]),
    ];
  }
  if (holds === "clipboard") {
    return [
      makeMesh(box, "#7a4a24", [x - 0.08, 1.24, 0.52], [0.42, 0.54, 0.04]),
      makeMesh(box, "#f7f5ee", [x - 0.08, 1.22, 0.55], [0.34, 0.44, 0.02]),
      makeMesh(box, STEEL, [x - 0.08, 1.49, 0.54], [0.18, 0.06, 0.06]),
    ];
  }
  if (holds === "placard") {
    // Held up high, so that he can pick them out of a crowd.
    return [
      makeMesh(box, "#7a4a24", [x, 1.5, 0.5], [0.06, 1, 0.06]),
      makeMesh(box, "#f7f5ee", [x, 2.16, 0.5], [0.78, 0.56, 0.05]),
      makeMesh(box, "#d0203a", [x, 2.16, 0.53], [0.6, 0.12, 0.03]),
      makeMesh(box, "#d0203a", [x, 2.16, 0.47], [0.6, 0.12, 0.03]),
    ];
  }
  if (holds === "fan") {
    return [-0.8, -0.4, 0, 0.4, 0.8].map((lean, i) => {
      const blade = makeMesh(box, i % 2 === 0 ? "#f05aa8" : "#f2d25a", [x + Math.sin(lean) * 0.2, 1.2 + Math.cos(lean) * 0.2, 0.5], [0.13, 0.4, 0.02]);
      blade.rotation.z = -lean;
      return blade;
    });
  }
  if (holds === "cocktail") {
    return [
      makeMesh(tube(0.17, 0.02), "#f07a9a", [x, 1.36, 0.48], [1, 0.18, 1]),
      makeMesh(box, "#e8f4f6", [x, 1.2, 0.48], [0.03, 0.18, 0.03]),
      makeMesh(ball, "#7ac04a", [x, 1.47, 0.48], [0.05, 0.05, 0.05]),
    ];
  }
  return [];
};

const LETS_HAIR_SHOW = ["cap", "beret", "veil", "rose"];
const makeHead = (person: Person): Piece[] => {
  const { skin, hair, beard, glasses, headwear } = person;
  return [
    makeMesh(ball, skin, [0, 1.75, 0], [0.4, 0.42, 0.4]),
    ...[-0.14, 0.14].flatMap((x) => [
      makeMesh(ball, DARK, [x, 1.78, 0.37], [0.05, 0.07, 0.05]),
      ...(glasses ? [makeMesh(lens, DARK, [x, 1.78, 0.43])] : []),
    ]),
    ...(beard ? [makeMesh(ball, hair.colour, [0, 1.55, 0.14], [0.3, 0.2, 0.28])] : []),
    ...(headwear && !LETS_HAIR_SHOW.includes(headwear.style) ? [] : makeHair(person)),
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

/** Up over the head, with castanets. */
const makeRaisedArms = ({ skin, top, sleeves = top, build = 1 }: Person): Piece[] =>
  [-1, 1].flatMap((side) => {
    const shoulder = side * (0.36 * build + 0.1);
    const upper = makeMesh(box, sleeves, [shoulder + side * 0.12, 1.5, 0.02], [0.18, 0.56, 0.2]);
    const lower = makeMesh(box, sleeves, [shoulder + side * 0.08, 1.98, 0.04], [0.15, 0.56, 0.17]);
    upper.rotation.z = -side * 0.5;
    lower.rotation.z = side * 0.55;
    return [upper, lower, makeMesh(ball, skin, [shoulder - side * 0.08, 2.3, 0.05], [0.11, 0.11, 0.11]), makeMesh(ball, DARK, [shoulder - side * 0.08, 2.32, 0.16], [0.13, 0.13, 0.06])];
  });

const makeLegs = ({ bottom, skirt, build = 1 }: Person): Piece[] => {
  const legs = [-0.17, 0.17].flatMap((x) => [
    makeMesh(box, skirt ? "#3a2f35" : bottom, [x * build, 0.34, 0], [0.22 * build, 0.6, 0.26]),
    makeMesh(box, DARK, [x * build, 0.06, 0.06], [0.22, 0.12, 0.38]),
  ]);
  if (!skirt) return legs;
  if (skirt === "ruffled") {
    return [...legs, ...[0, 1, 2, 3].map((tier) => makeMesh(tube(0.38 + tier * 0.09, 0.52 + tier * 0.1), tier % 2 === 0 ? bottom : "#26262c", [0, 0.68 - tier * 0.15, 0], [build, 0.18, 1]))];
  }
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

/** Long, and out in front of the feet, which is what makes it a white cane and not a walking stick. */
const makeWhiteCane = ({ build = 1 }: Person): Piece[] => {
  const [top, bottom] = [new THREE.Vector3(-(0.36 * build + 0.1), 1.16, 0.45), new THREE.Vector3(-0.1, 0.06, 1.5)];
  const along = bottom.clone().sub(top);
  const length = along.length();
  const piece = (colour: string, from: number, to: number, thick: number) => {
    const { x, y, z } = top.clone().addScaledVector(along, (from + to) / 2);
    const part = makeMesh(box, colour, [x, y, z], [thick, length * (to - from), thick]);
    part.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), along.clone().normalize());
    return part;
  };
  return [piece(DARK, -0.06, 0.12, 0.1), piece("#ffffff", 0.12, 0.8, 0.08), piece("#d0202a", 0.8, 0.94, 0.085), piece("#ffffff", 0.94, 1, 0.13)];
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
  const { top, build = 1, height = 1, old, aid, drink, holds } = person;
  const isSeated = aid === "wheelchair";
  const glassAt: Vec = [0.36 * build + 0.1, 1.26, 0.5];
  const upper = [
    makeMesh(tube(0.32, 0.4), top, [0, 0.99, 0], [build, 0.86, 1]),
    ...makeHead(person),
    ...makeOver(person),
    ...makeKit(person),
    ...makeHeld(person),
    ...(holds === "castanets"
      ? makeRaisedArms(person)
      : [...makeArm(person, 1, Boolean(drink ?? holds)), ...makeArm(person, -1, aid !== undefined && aid !== "wheelchair")]),
    ...(drink ? [makeMesh(tube(0.15, 0.12), drink === "pint" ? "#f3c65a" : "#c9e07a", glassAt, [1, 0.4, 1])] : []),
  ];
  const lean = new THREE.Matrix4().makeRotationX(old ? 0.1 : 0);
  if (isSeated) lean.setPosition(0, -0.12, -0.08);
  const torso = merge(upper);
  torso.geometry.applyMatrix4(lean);

  const lower = merge([
    ...(isSeated ? makeWheelchair(person) : makeLegs(person)),
    ...(aid === "stick" ? makeStick(person) : []),
    ...(aid === "whiteCane" ? makeWhiteCane(person) : []),
    ...(aid === "guideDog" ? makeGuideDog() : []),
  ]);
  const root = new THREE.Group();
  const body = new THREE.Mesh(mergeGeometries([torso.geometry, lower.geometry]), painted);
  body.scale.setScalar(height);
  root.add(shadow(isSeated ? 0.8 : 0.6 * build), body);
  return { root, canHop: !isSeated };
};
