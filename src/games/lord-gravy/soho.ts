// Hampstead Road, which goes from Camden down to Soho, and Soho itself. Some of the pubs
// are open, and there is a plain building standing wherever the others will go. Where it all is comes from london.ts.
import { type Block, type Building, HIGH_STREET, type Interactable, type Point } from "./camden";
import { DANCERS, type Dancer, talkTo } from "./flamenco";
import { BT_TOWER, HAMPSTEAD_SIGHTS, HAMPSTEAD_SOLIDS } from "./hampstead";
import { AREAS, HAMPSTEAD_ROAD, type Patch, SOHO_ROADS } from "./london";
import { ACTS } from "./loud-night";
import type { Person } from "./people";
import { SOHO_TOWN } from "./soho-people";
import { ANITA } from "./strut";
import { STATIONS, wayIn } from "./trains";
import { ROOFER } from "./yorkies";

/** A part of London that isn't built until he gets near it. */
/** What an old village has that the rest of London doesn't. See village-models.ts. */
export type Village = {
  lamps: Point[];
  benches: Point[];
  graves: Point[];
  hedges: { from: Point; to: Point }[];
  cobbles: Patch;
  letterbox: Point;
};
export type District = {
  id: string;
  /** Where he can walk. */
  patches: Patch[];
  /** What is drawn under it, which carries on past the edges. */
  ground: Patch;
  /** From north to south, then from west to east. Only for looking at. */
  roads: { down: Patch[]; across: Patch[] };
  /** Where the traffic goes through the roadworks. */
  gaps: Patch[];
  buildings: Building[];
  parks: Patch[];
  trees: Point[];
  signs: Interactable[];
  /** The way into each pub. */
  doors?: Interactable[];
  /** Anybody worth talking to, who gets an arrow but not a post. */
  people?: Interactable[];
  /** Market stalls, and the odd bit of water. */
  stalls?: Block[];
  /** Anybody he can talk to who isn't part of the crowd. */
  locals?: (Point & { look: Person })[];
  dancer?: Dancer;
  /** Where he can buy a hat. */
  beanieStall?: Point;
  /** Whether Speakers' Corner is in it. See debate.ts. */
  hasSpeakers?: boolean;
  ponds?: Patch[];
  /** The middle of Marble Arch. */
  arch?: Point;
  /** The middle of a church with a spire. */
  church?: Point;
  village?: Village;
  /** Pavement, where the ground is grass. */
  pavements?: Patch[];
  /** Not flat. Its height only changes from north to south. */
  isHilly?: boolean;
  /** Strings of little flags over the street. */
  bunting?: { minX: number; maxX: number; z: number }[];
};

const WALLS = ["#b5604a", "#d8cba0", "#8a6f9e", "#c98a6a", "#6a86a8", "#e3b7a0", "#7f9a6a", "#a5673d", "#e4ddcf", "#5f8f86"];
const ROOFS = ["#5b5d63", "#6b6e75", "#55575d"];
type Plot = Block & Partial<Building>;
/** Different colours and heights, so that a row of them looks like London and not a barracks. */
export const build = (plots: Plot[]): Building[] =>
  plots.map((plot, i) => ({ h: 4.5 + ((i * 7) % 4) * 0.5, wall: WALLS[(i * 3) % WALLS.length], roof: ROOFS[i % ROOFS.length], ...plot }));
export const TUBE = { h: 4, wall: "#8c1c13" };

const [upper, corner, lower] = HAMPSTEAD_ROAD;
/** Either side of where Hampstead Road comes out on Oxford Street. */
const CORNER_SHOPS: Partial<Building>[] = [
  { sign: "Pret a Mangle", shop: { colour: "#7a2a3a", goods: "sale" } },
  { sign: "Clarks Can’t", shop: { colour: "#2f4a3a", goods: "shoes" } },
];
/** Tottenham Court Road is nothing but these. */
const SOFA_SHOPS: Partial<Building>[] = [
  { sign: "Sit Happens", shop: { colour: "#2f7a6a", goods: "sale" } },
  { sign: "Sofa, So What", shop: { colour: "#7a3a8a", goods: "sale" } },
  { sign: "Pouffe! It’s Gone", shop: { colour: "#24344f", goods: "sale" } },
];
const DOWN_THE_SIDES = [54, 66, 78, 90, 102, 114, 126];
const hampsteadRoad: District = {
  id: "hampstead-road",
  patches: HAMPSTEAD_ROAD,
  ground: { minX: -70, maxX: 130, minZ: 76, maxZ: 200 },
  roads: {
    // Camden draws the first bit of this one.
    down: [
      { minX: HIGH_STREET.minZ, maxX: HIGH_STREET.maxZ, minZ: 76, maxZ: 188 },
      { minX: 73, maxX: 77, minZ: 148, maxZ: lower.maxZ },
    ],
    across: [{ minX: 0, maxX: 77, minZ: 148, maxZ: 152 }],
  },
  gaps: [{ minX: HIGH_STREET.minZ - 0.6, maxX: HIGH_STREET.maxZ + 0.6, minZ: corner.maxZ - 1, maxZ: 200 }],
  buildings: build([
    { x: 12.5, z: 43, w: 10, d: 8, ...TUBE, sign: "Mornington Crescent" },
    { x: -12.5, z: 43, w: 10, d: 8 },
    ...DOWN_THE_SIDES.flatMap((z) => [
      { x: upper.minX - 5.5, z, w: 10, d: 9, ...(z === 54 ? { wall: "#efe6d0", sign: "The Black Cat Factory" } : {}) },
      { x: upper.maxX + 5.5, z, w: 10, d: 9 },
    ]),
    { x: -12.5, z: 138, w: 10, d: 9 },
    { x: -12.5, z: 150, w: 10, d: 9 },
    // Either side of the bit that goes east. The first is the end of the row above.
    ...[13, 25, 37, 49, 61, 73].map((x) => ({ x, z: 138, w: 10.5, d: 8 })),
    ...[13, 25, 37, 49, 61].map((x) => ({ x, z: 162, w: 10.5, d: 8 })),
    { x: -12.5, z: 164, w: 10, d: 9 },
    { x: 88, z: 138, w: 10, d: 8 },
    // Where the road stops, behind the shops on Oxford Street.
    { x: 0, z: 192, w: 12, d: 7.5 },
    // And down to Oxford Street.
    { x: 88, z: 151, w: 10, d: 9, ...TUBE, sign: STATIONS["warren-street"].name },
    ...[163, 175, 187, 199.5].map((z, i) => ({ x: 88, z, w: 10, d: 9, ...[...SOFA_SHOPS, CORNER_SHOPS[1]][i] })),
    ...[174, 199.5].map((z) => ({ x: 62, z, w: 10, d: 9, ...(z === 199.5 ? CORNER_SHOPS[0] : {}) })),
    // What the tower stands on. The rest of it is in hampstead-models.ts.
    { x: BT_TOWER.x, z: BT_TOWER.z, w: 10, d: 9, sign: "BT Tower" },
  ]),
  parks: [],
  trees: [],
  signs: [{ id: "to-soho", x: 4.6, z: 39.5, label: "Which way to Soho", verb: "Read" }],
  people: [...HAMPSTEAD_SIGHTS, wayIn("warren-street")],
};

const area = AREAS.find(({ id }) => id === "soho");
if (!area) throw new Error("Soho is missing from london.ts");
const [patch] = area.patches;
export const SOHO_SQUARE: Patch = { minX: 132, maxX: 148, minZ: 215.5, maxZ: 238 };
/** The little timbered one in the middle of the square. */
export const SQUARE_HUT = { x: 140, z: 226.5, w: 3, d: 3 };
/** The hen party, who will buy anything pink. */
const HENS: Interactable = { id: "hens", x: 113, z: 254.8, label: "A hen party", verb: "Talk" };
export type OpenPub = Pick<Building, "wall" | "sign" | "front"> & Partial<Pick<Building, "roof" | "cottage">>;
/** The ones he can go in. The rest of area.pubs are plain buildings until they open. */
const OPEN: Record<string, OpenPub> = {
  devonshire: { wall: "#7a3a2e", sign: "The Devonshire", front: { trim: "#1c2a24", accent: "#c9a23a", features: ["hangingSign", "baskets", "blackboard"] } },
  "blacklock-soho": { wall: "#8f8a84", sign: "Blacklock", front: { trim: "#26262c", accent: "#f4efe4", features: ["blackboard"] } },
  sussex: { wall: "#e4ddcf", sign: "Sussex Bar & Restaurant", front: { trim: "#2f4a3a", accent: "#d8b45f", features: ["bigWindows", "plants"] } },
  "ember-yard": { wall: "#4a4650", sign: "Ember Yard", front: { trim: "#2b2530", accent: "#d9652f", features: ["awning"] } },
  lescargot: { wall: "#d9b64a", sign: "L’Escargot", front: { trim: "#1f4a38", accent: "#8a2f3a", features: ["awning", "porch"] } },
  temper: { wall: "#3a3438", sign: "Temper", front: { trim: "#1c1a1c", accent: "#e0702a", features: ["bigWindows", "blackboard"] } },
  "ganton-arms": { wall: "#a5553a", sign: "The Ganton Arms", front: { trim: "#24405a", accent: "#e8c95a", features: ["hangingSign", "baskets"] } },
  "cafe-kitty": { wall: "#d8c0c4", sign: "Café Kitty", front: { trim: "#7a2f4a", accent: "#f4d9a0", features: ["porch"] } },
};
const soho: District = {
  id: "soho",
  patches: [patch],
  ground: { minX: 5, maxX: 190, minZ: 194, maxZ: 354 },
  roads: {
    down: [
      { minX: 66, maxX: 70, minZ: 211, maxZ: 311 },
      { minX: 94.5, maxX: 98, minZ: 211, maxZ: 292 },
      { minX: 125, maxX: 129, minZ: 211, maxZ: 311 },
      // The end of the way in.
      { minX: 73, maxX: 77, minZ: 200, maxZ: 211 },
    ],
    across: [
      { minX: 5, maxX: 190, minZ: 209.5, maxZ: 213.5 },
      { minX: 66, maxX: 190, minZ: 257, maxZ: 261 },
      { minX: 5, maxX: 190, minZ: 290, maxZ: 294 },
      { minX: 5, maxX: 190, minZ: 308.5, maxZ: 312.5 },
    ],
  },
  gaps: [
    ...SOHO_ROADS.map(({ minZ, maxZ }) => ({ minX: patch.minX - 1, maxX: patch.maxX + 1, minZ, maxZ })),
    // Either side of the way in, where Hampstead Road's shops are enough to stop anybody.
    { minX: 57, maxX: 94, minZ: patch.minZ - 1, maxZ: patch.minZ + 1 },
  ],
  buildings: build([
    ...Object.entries(area.pubs).map(([id, { x, z }]) => ({ x, z, w: 10, d: 8, ...OPEN[id] })),
    // The rest of Oxford Street. No gaps, or there would be roadworks in them.
    { x: 51, z: 200, w: 10, d: 8, sign: "Vape Expectations", shop: { colour: "#4a2f7a", goods: "sale" } },
    { x: 99.5, z: 200, w: 10, d: 8, sign: "Foot Looker", shop: { colour: "#1c1a1c", goods: "shoes" } },
    { x: 110.5, z: 200, w: 10, d: 8, sign: "Poundlandish", shop: { colour: "#2a6ab0", goods: "sale" } },
    { x: 121.5, z: 200, w: 10, d: 8, sign: "Urban Outfritters", shop: { colour: "#8a6a4a", goods: "clothes" } },
    { x: 132.5, z: 200, w: 10, d: 8, sign: "Sports Defect", shop: { colour: "#24408a", goods: "shoes" } },
    { x: 143.5, z: 200, w: 10, d: 8, sign: "Phones 4 Me", shop: { colour: "#d0202a", goods: "phones" } },
    { x: 154.5, z: 200, w: 10, d: 8, sign: "Books, Allegedly", shop: { colour: "#2f5a4a", goods: "sale" } },
    { x: 55, z: 220, w: 14, d: 8 },
    { x: 55, z: 234, w: 14, d: 8 },
    { x: 55, z: 247, w: 14, d: 8 },
    { x: 55, z: 279, w: 14, d: 8 },
    { x: 55, z: 301, w: 14, d: 8 },
    { x: 82, z: 235, w: 16, d: 8 },
    { x: 82, z: 269, w: 16, d: 8 },
    { x: 82, z: 282, w: 16, d: 8 },
    { x: 79, z: 301, w: 12, d: 8 },
    { x: 111, z: 219, w: 18, d: 7 },
    { x: 105, z: 232, w: 8, d: 8 },
    { x: 111, z: 247, w: 20, d: 8 },
    { x: 118, z: 284, w: 10, d: 8 },
    { x: 111, z: 301, w: 16, d: 8 },
    { x: 140, z: 269, w: 16, d: 8 },
    { x: 140, z: 282, w: 16, d: 8 },
    { x: 140, z: 301, w: 16, d: 8 },
  ]),
  parks: [SOHO_SQUARE],
  trees: [
    { x: 134.5, z: 218.5 },
    { x: 145.5, z: 218.5 },
    { x: 134.5, z: 234.5 },
    { x: 145.5, z: 234.5 },
  ],
  signs: [
    { id: "soho", x: 72.6, z: 215.6, label: "Welcome to Soho", verb: "Read" },
    { id: "soho-square", x: 140, z: 239.6, label: "Soho Square", verb: "Read" },
  ],
  doors: Object.entries(OPEN).map(([id, { sign = id }]) => ({ id, x: area.pubs[id].x, z: area.pubs[id].z + 5, label: sign, verb: "Go in" })),
  people: [ANITA, HENS, ROOFER, ...ACTS, talkTo(DANCERS["flamenco-soho"])],
  dancer: DANCERS["flamenco-soho"],
  // Along Old Compton Street, as if it needed telling.
  bunting: [
    { minX: 72, maxX: 124, z: 256.4 },
    { minX: 72, maxX: 124, z: 261.6 },
  ],
};

export const DISTRICTS = [hampsteadRoad, soho];

/** The buildings along Hampstead Road are off the edge of the map, so only Soho's get in his way. */
export const SOHO_SOLIDS: Block[] = [...HAMPSTEAD_SOLIDS, ...soho.buildings, SQUARE_HUT, ...[...soho.trees, ...SOHO_TOWN.standing, DANCERS["flamenco-soho"], ROOFER].map(({ x, z }) => ({ x, z, w: 0.8, d: 0.8 }))];
export const SOHO_INTERACTABLES = DISTRICTS.flatMap(({ signs }) => signs);
export const SOHO_DOORS = DISTRICTS.flatMap(({ doors = [] }) => doors);
export const SOHO_CHARACTERS = DISTRICTS.flatMap(({ people = [] }) => people);
/** Where the night bus dumps him, if this is where he came a cropper. */
export const SOHO_BUS_STOPS: Point[] = [
  { x: 91, z: 216 },
  { x: 72, z: 286 },
  { x: 100.5, z: 298 },
  { x: 131, z: 297 },
  { x: 64, z: 253 },
];
/** Peas get everywhere. */
export const SOHO_PEA_HOMES: Point[] = [
  { x: 40, z: 154 },
  { x: 67, z: 275 },
  { x: 122, z: 275 },
  { x: 145, z: 253 },
];
