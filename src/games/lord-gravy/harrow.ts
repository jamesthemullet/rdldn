// Harrow on the Hill, at the far end of the Metropolitan line. It's too far to walk, so the only way in or out is
// the train: see ride.ts. Where it all is comes from london.ts.
import { type Block, HARROW_HILL, type Interactable, type Point } from "./camden";
import { BORDER_LOOK, HARROW_HIGH_STREET } from "./harrow-people";
import { AREAS, HARROW } from "./london";
import { build, type District, type OpenPub, TUBE } from "./soho";
import { STATIONS, wayIn } from "./trains";

const area = AREAS.find(({ id }) => id === "harrow");
if (!area) throw new Error("Harrow is missing from london.ts");

const OPEN: Record<string, OpenPub> = {
  castle: { wall: "#8a4a38", sign: "The Castle", front: { trim: "#2a1a14", accent: "#d8b45f", features: ["hangingSign", "baskets", "porch"] } },
  "white-horse": { wall: "#eee8da", sign: "The White Horse", front: { trim: "#2f4238", accent: "#c9a05a", features: ["bigWindows", "plants", "blackboard"] } },
};
/** He's checking passports, where the village starts. Nobody asked him to. */
const BORDER: Interactable = { id: "harrow-border", x: -414.5, z: -223.5, label: "A man guarding the border", verb: "Talk" };
/** Next to the hill, with a spire that you can see from the train. */
const CHURCH: Point = { x: -438, z: -210 };
const GREEN = { minX: -449.5, maxX: -424, minZ: -217, maxZ: -176 };
/** Everybody in the suburbs has got one, and everybody has got a hedge. */
const FRONT_GARDENS = [
  { minX: -424, maxX: -411, minZ: -250, maxZ: -227 },
  { minX: -401, maxX: -388, minZ: -250, maxZ: -227 },
];
const TREES: Point[] = [
  { x: -427, z: -213 }, { x: -447, z: -204 }, { x: -426, z: -177.5 }, { x: -447, z: -178 },
  { x: -412, z: -239 }, { x: -412, z: -251 }, { x: -400, z: -239 }, { x: -400, z: -251 }, { x: -432, z: -240 }, { x: -441, z: -250 },
];
const SEMI = { w: 10, d: 6, h: 3.2 };
/** Built in the 1930s, and polished every Sunday since. */
const SEMIS = [-245, -232].flatMap((z, i) => [-417.5, -394.5].map((x, side) => ({ x, z, ...SEMI, wall: (i + side) % 2 === 0 ? "#efe9dc" : "#b5604a", roof: "#8a4a38" })));
const NORTH_ROW = HARROW.minZ - 5.4;
const SOUTH_ROW = HARROW.maxZ + 5.4;
const WEST_ROW = HARROW.minX - 5.5;
const EAST_ROW = HARROW.maxX + 5.5;
const EDGE = [-444.5, -434, -423.6, -413.2, -398.8, -388.7];

const harrow: District = {
  id: "harrow",
  patches: [HARROW],
  ground: { minX: HARROW.minX - 60, maxX: HARROW.maxX + 60, minZ: HARROW.minZ - 50, maxZ: HARROW.maxZ + 50 },
  roads: { down: [{ minX: -408, maxX: -404, minZ: HARROW.minZ - 50, maxZ: HARROW.maxZ + 50 }], across: [] },
  gaps: [],
  // From north to south: the town centre, the suburbs, then the old village.
  buildings: build([
    { x: STATIONS.harrow.x, z: -291, w: 10, d: 7, ...TUBE, sign: STATIONS.harrow.name },
    { x: -394.5, z: -277, w: 10, d: 8, sign: "Chicken Bungalow", shop: { colour: "#c8302a", goods: "sale" } },
    { x: -394.5, z: -261, w: 10, d: 8, h: 7.5, wall: "#a8b4bc", sign: "St Nan’s Centre", shop: { colour: "#3a5a8a", goods: "phones" } },
    { x: -417.5, z: -289, w: 10, d: 8, h: 11, wall: "#9aa8b4" },
    { x: -417.5, z: -276, w: 10, d: 8, h: 6.5, sign: "Sari Not Sari", shop: { colour: "#a82a6a", goods: "clothes" } },
    { x: -417.5, z: -262, w: 10, d: 8, sign: "Naan the Wiser", shop: { colour: "#c9702a", goods: "sale" } },
    ...SEMIS,
    ...Object.entries(area.pubs).map(([id, { x, z }]) => ({ x, z, w: 10, d: 8, ...OPEN[id] })),
    { x: -394.5, z: -198, w: 10, d: 8, sign: "Tweed All About It", shop: { colour: "#5a6a48", goods: "clothes" } },
    { x: -392.5, z: -178, w: 14, d: 10, h: 7.5, wall: "#9a4a38", roof: "#4a4a52", sign: "Harrow School" },
    { x: -394.5, z: -160, w: 10, d: 8, isTerrace: true },
    { x: -417.5, z: -215, w: 10, d: 8, sign: "Scone With the Wind", shop: { colour: "#a86a8a", goods: "sweets" } },
    { x: -417.5, z: -199, w: 10, d: 8, isTerrace: true },
    { x: -417.5, z: -164, w: 10, d: 8, isTerrace: true },
    // All round the edge.
    ...EDGE.map((x) => ({ x, z: NORTH_ROW, w: 10, d: 10, h: 8 })),
    ...EDGE.map((x) => ({ x, z: SOUTH_ROW, w: 10, d: 10, h: 4 })),
    ...Array.from({ length: 13 }, (_, i) => -289 + i * 10.7).flatMap((z) => [WEST_ROW, EAST_ROW].map((x) => ({ x, z, w: 10, d: 10, h: z < -255 ? 7 : 3.6 }))),
  ]),
  parks: [GREEN, ...FRONT_GARDENS],
  trees: TREES,
  church: CHURCH,
  signs: [
    { id: "harrow-town", x: -400.6, z: -284.5, label: "Harrow town centre", verb: "Read" },
    { id: "welcome-to-harrow", x: -400.6, z: -223, label: "Welcome to Harrow on the Hill", verb: "Read" },
  ],
  doors: Object.entries(OPEN).map(([id, { sign = id }]) => ({ id, x: area.pubs[id].x, z: area.pubs[id].z + 5, label: sign, verb: "Go in" })),
  people: [
    wayIn("harrow"),
    BORDER,
    { id: "chicken-bungalow", x: -394.5, z: -272, label: "Chicken Bungalow", verb: "Sniff" },
    { id: "naan-the-wiser", x: -417.5, z: -257, label: "Naan the Wiser", verb: "Sniff" },
    { id: "harrow-semi", x: -394.5, z: -227.6, label: "A very nice driveway", verb: "Look" },
    { id: "harrow-school", x: -392.5, z: -171.8, label: "Harrow School", verb: "Look" },
    { id: "harrow-church", x: CHURCH.x, z: CHURCH.z + 5.8, label: "The church", verb: "Look" },
    { id: "harrow-hill", x: HARROW_HILL.x, z: HARROW_HILL.z, label: "The top of the Hill", verb: "Look" },
  ],
  locals: [{ ...BORDER, look: BORDER_LOOK }],
};

export const HILL_DISTRICTS: District[] = [harrow];
export const HILL_SOLIDS: Block[] = [
  ...harrow.buildings,
  { ...CHURCH, w: 7, d: 9 },
  ...[...TREES, BORDER, ...HARROW_HIGH_STREET.standing].map(({ x, z }) => ({ x, z, w: 0.8, d: 0.8 })),
];
export const HILL_INTERACTABLES: Interactable[] = HILL_DISTRICTS.flatMap(({ signs, people = [] }) => [...signs, ...people]);
export const HILL_DOORS: Interactable[] = HILL_DISTRICTS.flatMap(({ doors = [] }) => doors);
export const HILL_BUS_STOPS: Point[] = [{ x: -401.5, z: -155 }];
export const HILL_PEA_HOMES: Point[] = [
  { x: -443, z: -232 },
  { x: -387, z: -192 },
];
