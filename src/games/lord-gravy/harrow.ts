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
/** He's checking passports. Nobody asked him to. */
const BORDER: Interactable = { id: "harrow-border", x: -414.5, z: -270, label: "A man guarding the border", verb: "Talk" };
/** On the hill, with a spire that you can see from the train. */
const CHURCH: Point = { x: -438, z: -270 };
const GREEN = { minX: -449.5, maxX: -424, minZ: -277, maxZ: -236 };
const TREES: Point[] = [{ x: -427, z: -273 }, { x: -447, z: -264 }, { x: -426, z: -237.5 }, { x: -447, z: -238 }];
const NORTH_ROW = HARROW.minZ - 5.4;
const SOUTH_ROW = HARROW.maxZ + 5.4;
const WEST_ROW = HARROW.minX - 5.5;
const EAST_ROW = HARROW.maxX + 5.5;

const harrow: District = {
  id: "harrow",
  patches: [HARROW],
  ground: { minX: HARROW.minX - 60, maxX: HARROW.maxX + 60, minZ: HARROW.minZ - 50, maxZ: HARROW.maxZ + 50 },
  roads: { down: [{ minX: -408, maxX: -404, minZ: HARROW.minZ - 50, maxZ: HARROW.maxZ + 50 }], across: [] },
  gaps: [],
  buildings: build([
    ...Object.entries(area.pubs).map(([id, { x, z }]) => ({ x, z, w: 10, d: 8, ...OPEN[id] })),
    // East of the High Street, from north to south.
    { x: STATIONS.harrow.x, z: -291, w: 10, d: 7, ...TUBE, sign: STATIONS.harrow.name },
    { x: -394.5, z: -277, w: 10, d: 8, sign: "Chicken Bungalow", shop: { colour: "#c8302a", goods: "sale" } },
    { x: -394.5, z: -248, w: 10, d: 8, isTerrace: true },
    { x: -394.5, z: -232, w: 10, d: 8, sign: "Foxtrots", shop: { colour: "#1f5a3a", goods: "sale" } },
    // And west of it.
    { x: -417.5, z: -289, w: 10, d: 8, isTerrace: true },
    { x: -417.5, z: -277, w: 10, d: 8, sign: "Scone With the Wind", shop: { colour: "#a86a8a", goods: "sweets" } },
    { x: -417.5, z: -262, w: 10, d: 8, isTerrace: true },
    { x: -417.5, z: -249, w: 10, d: 8, sign: "Tweed All About It", shop: { colour: "#5a6a48", goods: "clothes" } },
    // All round the edge.
    ...[-444.5, -434, -423.6, -413.2, -398.8, -388.7].map((x) => ({ x, z: NORTH_ROW, w: 10, d: 10 })),
    ...[-444.5, -434, -423.6, -413.2, -398.8, -388.7].map((x) => ({ x, z: SOUTH_ROW, w: 10, d: 10, h: 4 })),
    ...[-289, -278.3, -267.6, -256.9, -246.2, -235.5, -224.8].flatMap((z) => [WEST_ROW, EAST_ROW].map((x) => ({ x, z, w: 10, d: 10 }))),
  ]),
  parks: [GREEN],
  trees: TREES,
  church: CHURCH,
  signs: [{ id: "welcome-to-harrow", x: -400.6, z: -284.5, label: "Welcome to Harrow on the Hill", verb: "Read" }],
  doors: Object.entries(OPEN).map(([id, { sign = id }]) => ({ id, x: area.pubs[id].x, z: area.pubs[id].z + 5, label: sign, verb: "Go in" })),
  people: [
    wayIn("harrow"),
    BORDER,
    { id: "chicken-bungalow", x: -394.5, z: -272, label: "Chicken Bungalow", verb: "Sniff" },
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
export const HILL_BUS_STOPS: Point[] = [{ x: -401.5, z: -222 }];
export const HILL_PEA_HOMES: Point[] = [
  { x: -445, z: -226 },
  { x: -387, z: -240 },
];
