// Harrow on the Hill, at the far end of the Metropolitan line. It's too far to walk, so the only way in or out is
// the train: see ride.ts. Where it all is comes from london.ts.
import { type Block, HARROW_SLOPES, HARROW_VIEW, type Interactable, type Point } from "./camden";
import { BORDER_LOOK, HARROW_HIGH_STREET } from "./harrow-people";
import { AREAS, HARROW } from "./london";
import { build, type District, type OpenPub, TUBE, type Village } from "./soho";
import { STATIONS, wayIn } from "./trains";

const area = AREAS.find(({ id }) => id === "harrow");
if (!area) throw new Error("Harrow is missing from london.ts");

const { foot } = HARROW_SLOPES;
const OPEN: Record<string, OpenPub> = {
  castle: { wall: "#a8583f", roof: "#6b3a2a", cottage: "plain", sign: "The Castle", front: { trim: "#2a1a14", accent: "#d8b45f", features: ["hangingSign", "baskets", "porch"] } },
  "white-horse": { wall: "#f4f0e6", roof: "#5a5d63", cottage: "plain", sign: "The White Horse", front: { trim: "#2f4238", accent: "#c9a05a", features: ["bigWindows", "plants", "blackboard"] } },
};
/** He's checking passports, where the village starts. Nobody asked him to. */
const BORDER: Interactable = { id: "harrow-border", x: -414.5, z: -189, label: "A man guarding the border", verb: "Talk" };
/** St Mary's, at the very top, with a spire that you can see from the train. */
const CHURCH: Point = { x: -425, z: -177 };
/** Everybody in the suburbs has got one, and everybody has got a hedge. */
const FRONT_GARDENS = [
  { minX: -424, maxX: -411, minZ: -254, maxZ: foot },
  { minX: -401, maxX: -388, minZ: -242, maxZ: foot },
];
const TREES: Point[] = [
  // In the suburbs.
  { x: -412, z: -243 }, { x: -400, z: -242 }, { x: -432, z: -244 }, { x: -441, z: -237 },
  // The Grove, which is most of the way up.
  { x: -416, z: -222 }, { x: -429, z: -217 }, { x: -441, z: -222 }, { x: -444, z: -207 }, { x: -420, z: -207 }, { x: -432, z: -201 }, { x: -396, z: -220 }, { x: -390, z: -209 }, { x: -397, z: -199 }, { x: -387, z: -192 },
  // The village, and down the far side.
  { x: -446, z: -188 }, { x: -446, z: -170 }, { x: -444, z: -150 }, { x: -428, z: -140 }, { x: -441, z: -131 }, { x: -416, z: -123 }, { x: -397, z: -121 }, { x: -388, z: -127 }, { x: -426, z: -115 },
];
const VILLAGE: Village = {
  lamps: [-196, -170, -148, -130, -113].flatMap((z, i) => ({ x: i % 2 === 0 ? -400.7 : -411.3, z })),
  benches: [{ x: -441.5, z: -181 }, { x: -434, z: -150 }, { x: -416, z: -198 }],
  graves: [-179, -175.5, -172].flatMap((z, row) => [-443, -440.5, -438, -435.5, -433].map((x) => ({ x: x + row * 0.4, z }))),
  hedges: [
    { from: { x: HARROW.minX, z: foot }, to: { x: HARROW.minX, z: HARROW.maxZ } },
    { from: { x: HARROW.maxX, z: foot }, to: { x: HARROW.maxX, z: HARROW.maxZ } },
    { from: { x: HARROW.minX, z: HARROW.maxZ }, to: { x: -409.5, z: HARROW.maxZ } },
    { from: { x: -402.5, z: HARROW.maxZ }, to: { x: HARROW.maxX, z: HARROW.maxZ } },
  ],
  cobbles: { minX: -408, maxX: -404, minZ: -186, maxZ: -130 },
  letterbox: { x: -400.6, z: -164 },
};
const COTTAGE = { w: 10, d: 8, h: 4.9 };
const NORTH_ROW = HARROW.minZ - 5.4;
const WEST_ROW = HARROW.minX - 5.5;
const EAST_ROW = HARROW.maxX + 5.5;
const BEYOND = 50;

const harrow: District = {
  id: "harrow",
  patches: [HARROW],
  isHilly: true,
  ground: { minX: HARROW.minX - BEYOND, maxX: HARROW.maxX + BEYOND, minZ: HARROW.minZ - BEYOND, maxZ: HARROW.maxZ + BEYOND },
  roads: {
    down: [{ minX: -408, maxX: -404, minZ: HARROW.minZ - BEYOND, maxZ: HARROW.maxZ + BEYOND }],
    // To The White Horse, which is off to the west.
    across: [{ minX: HARROW.minX - BEYOND, maxX: -404, minZ: -97.5, maxZ: -94.5 }],
  },
  // Hedges, once he's out of the town.
  gaps: [
    ...[HARROW.minX, HARROW.maxX].map((x) => ({ minX: x - 1, maxX: x + 1, minZ: foot - 1, maxZ: HARROW.maxZ + 1 })),
    { minX: HARROW.minX - 1, maxX: -408, minZ: HARROW.maxZ - 1, maxZ: HARROW.maxZ + 1 },
    { minX: -404, maxX: HARROW.maxX + 1, minZ: HARROW.maxZ - 1, maxZ: HARROW.maxZ + 1 },
  ],
  // From north to south, as they really are.
  buildings: build([
    // The town centre, on the far side of the station from the hill.
    { x: -394.5, z: -288, w: 10, d: 8, h: 7, wall: "#c8bfb0", sign: "Vapes of Wrath", shop: { colour: "#4a2f7a", goods: "sale" } },
    { x: -394.5, z: -275, w: 10, d: 8, sign: "Chicken Bungalow", shop: { colour: "#c8302a", goods: "sale" } },
    { x: -394.5, z: -262, w: 10, d: 8, h: 7.5, wall: "#a8b4bc", sign: "St Nan’s Centre", shop: { colour: "#3a5a8a", goods: "phones" } },
    { x: -417.5, z: -288, w: 10, d: 8, h: 11, wall: "#9aa8b4" },
    { x: -417.5, z: -275, w: 10, d: 8, h: 6.5, sign: "Sari Not Sari", shop: { colour: "#a82a6a", goods: "clothes" } },
    { x: -417.5, z: -262, w: 10, d: 8, sign: "Naan the Wiser", shop: { colour: "#c9702a", goods: "sale" } },
    { x: STATIONS.harrow.x, z: -250, w: 10, d: 7, ...TUBE, sign: STATIONS.harrow.name },
    // The suburbs.
    ...[{ x: -417.5, z: -249, wall: "#efe9dc" }, { x: -417.5, z: -236, wall: "#b5604a" }, { x: -394.5, z: -236, wall: "#efe9dc" }].map((semi) => ({ ...semi, w: 10, d: 6, h: 3.2, roof: "#8a4a38" })),
    // The village, on the top.
    ...Object.entries(area.pubs).map(([id, { x, z }]) => ({ x, z, ...COTTAGE, ...OPEN[id] })),
    { x: -394.5, z: -177, ...COTTAGE, wall: "#f4f0e6", roof: "#7a4a34", cottage: "timber", sign: "Scone With the Wind", shop: { colour: "#a86a8a", goods: "sweets" } },
    { x: -392.5, z: -156, w: 14, d: 10, h: 7.5, wall: "#a84a38", roof: "#4a4a52", cottage: "plain", sign: "Harrow School" },
    { x: -394.5, z: -138, ...COTTAGE, wall: "#f0e4c8", roof: "#6b3a2a", cottage: "timber", sign: "Tweed All About It", shop: { colour: "#5a6a48", goods: "clothes" } },
    { x: -417.5, z: -142, ...COTTAGE, wall: "#f7d9d0", roof: "#7a4a34", cottage: "timber" },
    // And at the bottom of the far side.
    { x: -394.5, z: -103, ...COTTAGE, wall: "#dfe8dc", roof: "#7a4a34", cottage: "timber" },
    { x: -417.5, z: -104, ...COTTAGE, wall: "#f4e8c0", roof: "#6b3a2a", cottage: "plain" },
    // All round the edge of the town.
    ...[-444.5, -434, -423.6, -413.2, -398.8, -388.7].map((x) => ({ x, z: NORTH_ROW, w: 10, d: 10, h: 8 })),
    ...Array.from({ length: 6 }, (_, i) => -289 + i * 10.7).flatMap((z) => [WEST_ROW, EAST_ROW].map((x) => ({ x, z, w: 10, d: 10, h: z < -255 ? 7 : 3.6 }))),
  ]),
  // It's all grass from the bottom of the hill onwards.
  parks: [{ minX: HARROW.minX - BEYOND, maxX: HARROW.maxX + BEYOND, minZ: foot, maxZ: HARROW.maxZ + BEYOND }, ...FRONT_GARDENS],
  pavements: [
    { minX: -412.5, maxX: -399.5, minZ: foot, maxZ: HARROW.maxZ + BEYOND },
    // Through the churchyard, to the view.
    { minX: -438, maxX: -412.5, minZ: -186, maxZ: -183.5 },
    { minX: -426, maxX: -412.5, minZ: -172.2, maxZ: -169.8 },
    { minX: -443, maxX: -412.5, minZ: -100, maxZ: -97.5 },
  ],
  trees: TREES,
  church: CHURCH,
  village: VILLAGE,
  signs: [
    { id: "harrow-town", x: -400.6, z: -256.5, label: "Harrow town centre", verb: "Read" },
    { id: "the-grove", x: -400.6, z: -226, label: "The way up", verb: "Read" },
    { id: "welcome-to-harrow", x: -400.6, z: -188, label: "Welcome to Harrow on the Hill", verb: "Read" },
  ],
  doors: Object.entries(OPEN).map(([id, { sign = id }]) => ({ id, x: area.pubs[id].x, z: area.pubs[id].z + 5, label: sign, verb: "Go in" })),
  people: [
    wayIn("harrow"),
    BORDER,
    { id: "chicken-bungalow", x: -394.5, z: -270, label: "Chicken Bungalow", verb: "Sniff" },
    { id: "naan-the-wiser", x: -417.5, z: -257, label: "Naan the Wiser", verb: "Sniff" },
    { id: "harrow-semi", x: -394.5, z: -231.6, label: "A very nice driveway", verb: "Look" },
    { id: "harrow-school", x: -392.5, z: -149.8, label: "Harrow School", verb: "Look" },
    { id: "harrow-church", x: CHURCH.x, z: CHURCH.z + 5.8, label: "The church", verb: "Look" },
    { id: "harrow-hill", x: HARROW_VIEW.x, z: HARROW_VIEW.z, label: "The view from the churchyard", verb: "Look" },
  ],
  locals: [{ ...BORDER, look: BORDER_LOOK }],
};

export const HILL_DISTRICTS: District[] = [harrow];
export const HILL_SOLIDS: Block[] = [
  ...harrow.buildings,
  { ...CHURCH, w: 7, d: 9 },
  ...[...VILLAGE.lamps, ...VILLAGE.graves, VILLAGE.letterbox].map(({ x, z }) => ({ x, z, w: 0.4, d: 0.4 })),
  ...VILLAGE.benches.map(({ x, z }) => ({ x, z, w: 1.8, d: 0.6 })),
  ...[...TREES, BORDER, ...HARROW_HIGH_STREET.standing].map(({ x, z }) => ({ x, z, w: 0.8, d: 0.8 })),
];
export const HILL_INTERACTABLES: Interactable[] = HILL_DISTRICTS.flatMap(({ signs, people = [] }) => [...signs, ...people]);
export const HILL_DOORS: Interactable[] = HILL_DISTRICTS.flatMap(({ doors = [] }) => doors);
export const HILL_BUS_STOPS: Point[] = [{ x: -401.5, z: -96 }];
export const HILL_PEA_HOMES: Point[] = [
  { x: -444, z: -248 },
  { x: -388, z: -215 },
];
