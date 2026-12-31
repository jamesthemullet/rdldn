// The way from Camden to Baker Street through Regent's Park, past the zoo and the boating lake, and the one block of
// Baker Street that has been built. He only gets into London Business School on a mission: see mission.ts. Where it all is comes from london.ts.
import type { Block, Interactable, Point } from "./camden";
import { AREAS, BAKER_STREET, REGENTS_PARK } from "./london";
import { HAIR, passerBy, SKIN } from "./people";
import { build, type District, TUBE } from "./soho";
import { wayIn } from "./trains";
import { ANIMALS, PENS } from "./zoo";

const school = AREAS.find(({ id }) => id === "westminster")?.pubs["london-business-school"];
if (!school) throw new Error("London Business School is missing from london.ts");

/** Down the middle, carrying on from the path in Camden. */
export const BROAD_WALK = { minX: -60, maxX: -56, minZ: 36, maxZ: 116.5 };
export const ZOO_GATE = { z: 41, posts: [-62, -54] };
export const LAKE = { minX: -75.5, maxX: -63, minZ: 79, maxZ: 97 };
/** The shouty one, and everybody who has paid to be shouted at. */
export const INSTRUCTOR: Point = { x: -53, z: 85 };
export const BOOT_CAMP: Point[] = [84, 87].flatMap((z) => [-49.5, -46.5, -43.5].map((x) => ({ x, z })));
export const ROSE_BEDS: Block[] = [102, 108].flatMap((z) => [-71.5, -66, -50.5, -45].map((x) => ({ x, z, w: 3.4, d: 2.4 })));
const DETECTIVE: Interactable = { id: "detective", x: -71, z: 131.4, label: "Sherlock Homes", verb: "Talk" };

const TREES: Point[] = [
  [-74, 39], [-66, 39], [-50, 39], [-42, 39], [-73, 58], [-66, 58], [-49, 58], [-42, 58], [-74, 75], [-66, 75], [-46, 75], [-40.5, 78], [-41, 92], [-49, 95], [-73, 113], [-64, 113], [-51, 113], [-42, 113],
  // Over the fence, so that it doesn't look like the end of the world.
  [-80, 44], [-86, 52], [-81, 61], [-88, 70], [-80, 80], [-87, 88], [-81, 97], [-86, 107], [-94, 60], [-95, 98],
  // Outside the school.
  [-63.5, 148], [-55, 152],
].map(([x, z]) => ({ x, z }));
const NASH = { wall: "#f1ead8", roof: "#6b6e75", isTerrace: true, h: 6 };

const regentsPark: District = {
  id: "regents-park-walk",
  patches: [REGENTS_PARK, BAKER_STREET],
  ground: { minX: -140, maxX: -18, minZ: 76, maxZ: 185 },
  roads: {
    down: [
      // Albany Street, which Camden draws the first bit of.
      { minX: -35, maxX: -31, minZ: 76, maxZ: 117 },
      { minX: -45, maxX: -41, minZ: 117, maxZ: 175 },
    ],
    across: [{ minX: -110, maxX: -31, minZ: 117, maxZ: 120.5 }],
  },
  gaps: [],
  buildings: build([
    { x: DETECTIVE.x, z: 126, w: 8, d: 7, sign: "Sherlock Homes, Lettings", shop: { colour: "#26262c", goods: "sale" } },
    { x: -56.5, z: 126, w: 11, d: 7, sign: "Madame Two Spuds", shop: { colour: "#7a2a4a", goods: "sale" } },
    { ...school, w: 18, d: 8, ...NASH, isTerrace: false, h: 6.5, sign: "London Business School", front: { trim: "#ffffff", accent: "#24344f", features: ["porch"] } },
    { x: -71, z: 151, w: 8, d: 7, ...TUBE, sign: "Baker Street" },
    // On the far side of Albany Street.
    ...[44, 55, 66, 77, 88, 99, 110].map((z) => ({ x: -25, z, w: 8, d: 10, ...NASH })),
    // All round the edge.
    ...[126, 137, 148, 159].flatMap((z) => [{ x: -81.6, z, w: 10, d: 10 }, { x: -32.4, z, w: 10, d: 10 }]),
    ...[-71, -60, -51].map((x) => ({ x, z: 163.6, w: x === -51 ? 7 : 10, d: 10 })),
  ]),
  parks: [
    { minX: -110, maxX: REGENTS_PARK.maxX + 1, minZ: 36, maxZ: 116.5 },
  ],
  ponds: [LAKE],
  trees: TREES,
  signs: [
    { id: "to-baker-street", x: -54, z: 36.6, label: "Which way to Baker Street", verb: "Read" },
    { id: "boating-lake", x: -62, z: 88, label: "The boating lake", verb: "Read" },
    { id: "london-business-school-sign", x: -53.5, z: 145.4, label: "London Business School", verb: "Read" },
  ],
  people: [
    { id: "zoo", x: -61.2, z: 42.2, label: "London Zoo", verb: "Read" },
    ...ANIMALS,
    { id: "boot-camp", x: INSTRUCTOR.x - 1.3, z: INSTRUCTOR.z, label: "A boot camp", verb: "Join in" },
    DETECTIVE,
    { id: "waxworks", x: -56.5, z: 131, label: "Madame Two Spuds", verb: "Look" },
    wayIn("baker-street"),
  ],
  doors: [{ id: "london-business-school", x: school.x, z: school.z + 5, label: "London Business School", verb: "Go in" }],
  locals: [{ ...DETECTIVE, look: passerBy(SKIN.pale, ["short", HAIR.brown], "#8a6a48", "#5a4a3a", { headwear: { style: "cap", colour: "#7a5a38" }, height: 1.08, build: 0.88, holds: "clipboard" }) }],
};

export const PARK_DISTRICTS: District[] = [regentsPark];
export const PARK_SOLIDS: Block[] = [
  ...regentsPark.buildings,
  ...Object.values(PENS),
  ...ZOO_GATE.posts.map((x) => ({ x, z: ZOO_GATE.z, w: 0.6, d: 0.6 })),
  { x: (LAKE.minX + LAKE.maxX) / 2, z: (LAKE.minZ + LAKE.maxZ) / 2, w: LAKE.maxX - LAKE.minX, d: LAKE.maxZ - LAKE.minZ },
  ...ROSE_BEDS,
  ...[...TREES, INSTRUCTOR, ...BOOT_CAMP, DETECTIVE].map(({ x, z }) => ({ x, z, w: 0.8, d: 0.8 })),
];
export const PARK_INTERACTABLES: Interactable[] = PARK_DISTRICTS.flatMap(({ signs, people = [] }) => [...signs, ...people]);
export const PARK_DOORS: Interactable[] = PARK_DISTRICTS.flatMap(({ doors = [] }) => doors);
export const PARK_BUS_STOPS: Point[] = [
  { x: -61.5, z: 76 },
  { x: -47, z: 121.5 },
];
export const PARK_PEA_HOMES: Point[] = [
  { x: -47, z: 104.5 },
  { x: -60, z: 156 },
];
