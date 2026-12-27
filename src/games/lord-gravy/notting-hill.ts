// The way from Soho to Notting Hill, and Notting Hill itself: along Oxford Street, through Marble Arch and down
// beside Hyde Park. Where it all is comes from london.ts.
import { BEANIE_SELLER, BEANIE_STALL } from "./beanie";
import type { Block, Building, Interactable, Point } from "./camden";
import { HIS_CRATE, RIVAL_CRATE } from "./debate";
import { DANCERS, talkTo } from "./flamenco";
import { AREAS, BAYSWATER_ROAD, OXFORD_STREET_ENDS, WEST_ROADS } from "./london";
import { WEST_STANDING } from "./notting-hill-people";
import { CANE_LOOK } from "./people";
import { build, type District, type OpenPub, TUBE } from "./soho";
import { STATIONS, type StationId } from "./trains";

const area = AREAS.find(({ id }) => id === "notting-hill");
if (!area) throw new Error("Notting Hill is missing from london.ts");
const [hill] = area.patches;

/** The middle of it. He walks underneath. */
const MARBLE_ARCH: Point = { x: -70, z: 221 };
/** How far each of its legs is from the middle. */
export const ARCH_LEGS = [-5.6, -2.2, 2.2, 5.6];
const POND = { minX: -125, maxX: -100, minZ: 318, maxZ: 328 };
const TREES: Point[] = [
  [-144, 309], [-136, 316], [-130, 308], [-139, 328], [-131, 333], [-117, 311], [-104, 309], [-96, 318], [-92, 330], [-84, 314], [-78, 326], [-70, 332], [-73, 317],
  // Over the fence, so that it doesn't look like the end of the world.
  [-140, 341], [-122, 342], [-108, 340], [-94, 342], [-80, 341],
].map(([x, z]) => ({ x, z }));

const eastwards = (from: number, to: number, step: number) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);
type Shop = Pick<Building, "sign" | "shop">;
/** All made up, more or less. By where they are, from west to east. */
const NORTH_SHOPS: Record<number, Shop> = {
  [-92]: { sign: "Candy Candy Candy", shop: { colour: "#e95fa8", goods: "sweets" } },
  [-81]: { sign: "Vape Expectations", shop: { colour: "#5a3a9a", goods: "phones" } },
  [-70]: { sign: "Closing Down Since 1994", shop: { colour: "#f0d03e", ink: "#d0202a", goods: "sale" } },
  [-59]: { sign: "Primarni", shop: { colour: "#3aa0d0", goods: "clothes" } },
  [-48]: { sign: "Sparks & Mencers", shop: { colour: "#1f3a2c", goods: "clothes" } },
  [-37]: { sign: "We Sell Fridges", shop: { colour: "#f2d23a", ink: "#1c1a1c", goods: "fridges" } },
  [-26]: { sign: "Debt & Hams", shop: { colour: "#7a2f4a", goods: "sale" } },
  [-15]: { sign: "House of Phraser", shop: { colour: "#1c1a1c", goods: "bags" } },
  [-4]: { sign: "Jon Loose", shop: { colour: "#2f5a4a", goods: "clothes" } },
  7: { sign: "Shoots the Chemist", shop: { colour: "#2a4a9a", goods: "sale" } },
  18: { sign: "American Sweets", shop: { colour: "#d0202a", goods: "sweets" } },
  29: { sign: "TopFlop", shop: { colour: "#26262c", goods: "clothes" } },
};
/** These have their backs to him, so their signs are on the roof. */
const SOUTH_SHOPS: Record<number, Shop> = {
  38: { sign: "Nikey", shop: { colour: "#e0702a", goods: "shoes", isOnRoof: true } },
  27: { sign: "More Sweets", shop: { colour: "#5ad0e8", ink: "#24408a", goods: "sweets", isOnRoof: true } },
  16: { sign: "Hamless Toys", shop: { colour: "#d0202a", goods: "toys", isOnRoof: true } },
  5: { sign: "Phone Cases & Sweets", shop: { colour: "#8a6ad0", goods: "phones", isOnRoof: true } },
  [-6]: { sign: "Uni-Clueless", shop: { colour: "#d0202a", goods: "clothes", isOnRoof: true } },
  [-17]: { sign: "Closed Down Since 1995", shop: { colour: "#f0d03e", ink: "#d0202a", goods: "sale", isOnRoof: true } },
  [-28]: { sign: "Even More Sweets", shop: { colour: "#e95fa8", goods: "sweets", isOnRoof: true } },
  [-39]: { sign: "Luggage, Mostly", shop: { colour: "#3a8a6a", goods: "bags", isOnRoof: true } },
  [-50]: { sign: "H&Um", shop: { colour: "#f4efe4", ink: "#d0202a", goods: "clothes", isOnRoof: true } },
};
const CANE_LADY: Point = { x: 22, z: 205.6 };
const [oxfordStreet, bayswaterRoad] = WEST_ROADS;

const wayIn = (id: StationId): Interactable => ({ id, x: STATIONS[id].x, z: STATIONS[id].z, label: `${STATIONS[id].name} station`, verb: "Go in" });
/** The building behind the way in, given how deep it is. */
const stationAt = (id: StationId, z: number) => ({ x: STATIONS[id].x, z, d: 8, ...TUBE, sign: STATIONS[id].name });

const theWayThere: District = {
  id: "marble-arch",
  patches: BAYSWATER_ROAD,
  ground: { minX: -150, maxX: 5, minZ: 180, maxZ: 372 },
  roads: {
    down: [{ minX: -72, maxX: -68, minZ: oxfordStreet.maxZ, maxZ: bayswaterRoad.minZ }],
    across: [
      { minX: OXFORD_STREET_ENDS[0] - 4, maxX: 5, minZ: oxfordStreet.minZ, maxZ: oxfordStreet.maxZ },
      { minX: -150, maxX: 5, minZ: bayswaterRoad.minZ, maxZ: bayswaterRoad.maxZ },
    ],
  },
  gaps: [
    { minX: -79, maxX: -77, minZ: oxfordStreet.minZ, maxZ: oxfordStreet.maxZ },
    { minX: -63, maxX: -61, minZ: bayswaterRoad.minZ, maxZ: bayswaterRoad.maxZ },
  ],
  buildings: build([
    // Both sides of Oxford Street.
    ...eastwards(-103, 29, 11).map((x) => ({ x, z: 200, w: 10, d: 8, ...NORTH_SHOPS[x] })),
    { ...stationAt("oxford-circus", 200), w: 10 },
    ...eastwards(-50, 38, 11).map((x) => ({ x, z: 222.5, w: 10, d: 8, ...SOUTH_SHOPS[x] })),
    { x: -84, z: 222.5, w: 10, d: 8 },
    { x: -95, z: 222.5, w: 10, d: 8 },
    // Where Oxford Street stops, and the east side of Notting Hill's last street, so that they never look joined up.
    { x: OXFORD_STREET_ENDS[0] - 9, z: 211.5, w: 8, d: 8 },
    ...[200, 211, 222, 233, 244, 255, 266, 277].map((z) => ({ x: -144.8, z, w: 10, d: 10 })),
    // Down either side of the bend.
    ...[233, 244, 255, 266, 277].flatMap((z) => [{ x: -83, z, w: 9, d: 9 }, { x: -57, z, w: 9, d: 9 }]),
    // Looking at the park.
    ...[-145, -134, -123, -112, -101, -90].map((x) => ({ x, z: 286.4, w: 10, d: 8 })),
    { x: -81.6, z: 286.4, w: 6, d: 8 },
    ...[-56, -45, -34].flatMap((x) => [{ x, z: 286.4, w: 10, d: 8 }, { x, z: 308, w: 10, d: 8 }]),
  ]),
  parks: [{ minX: -149.5, maxX: -62.5, minZ: 304, maxZ: 350 }],
  ponds: [POND],
  trees: TREES,
  arch: MARBLE_ARCH,
  signs: [
    { id: "to-notting-hill", x: 40, z: 216.6, label: "Which way to Notting Hill", verb: "Read" },
    { id: "marble-arch", x: -64.4, z: 224.4, label: "Marble Arch", verb: "Read" },
    { id: "hyde-park", x: -86, z: 306, label: "Hyde Park", verb: "Read" },
  ],
  beanieStall: BEANIE_STALL,
  hasSpeakers: true,
  locals: [{ ...CANE_LADY, look: CANE_LOOK }],
  people: [wayIn("oxford-circus"), BEANIE_SELLER, { id: "cane-lady", x: CANE_LADY.x, z: 206.6, label: "A woman with a white cane", verb: "Talk" }, { id: "speakers-corner", ...RIVAL_CRATE, label: "Speakers’ Corner", verb: "Listen" }],
};

const PASTELS = ["#f4b8c4", "#a8d8e8", "#f7e39a", "#b8e0b0", "#d8b8e8", "#f7c9a0", "#f4efe4", "#8ac8c0"];
const terrace = (columns: number[], rows: { z: number; d: number }[]) => rows.flatMap(({ z, d }) => columns.map((x) => ({ x, z, w: 8, d })));
const BLUE_DOOR = { x: -213, z: 261.5, w: 8, d: 12 };
const isBlueDoor = ({ x, z }: Point) => x === BLUE_DOOR.x && z === BLUE_DOOR.z;
const isStationSite = ({ x, z }: Point) => x === STATIONS["notting-hill-gate"].x && z === 287;
/** Either side of the Portobello Road, with a gap for the man with the lamps. */
const STALLS = [219, 225, 231, 246, 251, 259, 264, 277, 283, 289].flatMap((z) => [-208, -200].map((x) => ({ x, z, w: 1.6, d: 2.6 })));

const PUB_FRONTS: Record<string, OpenPub> = {
  "duke-of-wellington": { wall: "#f1ead8", sign: "The Duke of Wellington", front: { trim: "#22344f", accent: "#d8b45f", features: ["bigWindows", "baskets"] } },
  "mall-tavern": { wall: "#a5553a", sign: "The Mall Tavern", front: { trim: "#2b2530", accent: "#e95fa8", features: ["hangingSign", "bigWindows"] } },
  "cock-and-bottle": { wall: "#e4d3a8", sign: "The Cock & Bottle", front: { trim: "#7a2a24", accent: "#2a4a8a", features: ["porch", "baskets", "plants"] } },
  "prince-bonaparte": { wall: "#8a8f98", sign: "The Prince Bonaparte", front: { trim: "#26262c", accent: "#7a3a8a", features: ["bigWindows", "blackboard"] } },
  hillgate: { wall: "#f4f1ea", sign: "The Hillgate", front: { trim: "#2f5a6a", accent: "#e08a2a", features: ["hangingSign", "plants"] } },
};

const nottingHill: District = {
  id: "notting-hill",
  patches: [hill],
  ground: { minX: -300, maxX: -150, minZ: 165, maxZ: 372 },
  roads: {
    down: [
      { minX: -206, maxX: -202, minZ: 211, maxZ: 297 },
      { minX: -157, maxX: -153, minZ: 211, maxZ: 297 },
      // South of Notting Hill Gate, round the block with The Mall Tavern in it.
      { minX: -157, maxX: -153, minZ: bayswaterRoad.maxZ, maxZ: 335.5 },
      { minX: -176, maxX: -172, minZ: bayswaterRoad.maxZ, maxZ: 335.5 },
    ],
    across: [
      { minX: -300, maxX: -153, minZ: 211, maxZ: 215 },
      { minX: -300, maxX: -153, minZ: 236, maxZ: 240 },
      { minX: -300, maxX: -153, minZ: 268, maxZ: 272 },
      { minX: -300, maxX: -150, minZ: bayswaterRoad.minZ, maxZ: bayswaterRoad.maxZ },
      // Past the door of The Hillgate, and of The Mall Tavern.
      { minX: -300, maxX: -172, minZ: 321, maxZ: 324.5 },
      { minX: -176, maxX: -153, minZ: 332, maxZ: 335.5 },
    ],
  },
  gaps: [{ minX: -249, maxX: -247, minZ: bayswaterRoad.minZ, maxZ: bayswaterRoad.maxZ }],
  buildings: build([
    ...Object.entries(area.pubs).map(([id, { x, z }]) => ({ x, z, w: 10, d: 8, ...PUB_FRONTS[id] })),
    ...terrace([-244, -234.5, -225, -213, -195, -186, -164], [{ z: 203, d: 8 }]),
    { x: -244.5, z: 228, w: 6, d: 8 },
    ...terrace([-224], [{ z: 228, d: 8 }]),
    ...terrace([-213, -174, -164], [{ z: 220, d: 7 }, { z: 230, d: 8 }]),
    ...terrace([-244, -234, -224, -213, -195, -185, -174, -164], [{ z: 246.5, d: 12 }, { z: 261.5, d: 12 }, { z: 277, d: 8 }, { z: 287, d: 8 }]).filter((at) => !isBlueDoor(at) && !isStationSite(at)),
    { ...stationAt("notting-hill-gate", 287), w: 8 },
    { ...BLUE_DOOR, h: 5.5, front: { trim: "#f4efe4", accent: "#1f5ad0", features: ["porch"] } },
    ...terrace([-241, -230, -219, -208, -197], [{ z: 312, d: 8 }, { z: 329, d: 8 }]),
    { x: -183, z: 330, w: 8, d: 7 },
    { x: -164, z: 309, w: 8, d: 7 },
  ]).map((house, i) => (house.sign ? house : { ...house, wall: PASTELS[(i * 3) % PASTELS.length] })),
  parks: [],
  stalls: STALLS,
  trees: [],
  signs: [
    { id: "notting-hill", x: -161, z: 294.6, label: "Welcome to Notting Hill", verb: "Read" },
    { id: "portobello", x: -198, z: 294.6, label: "Portobello Road", verb: "Read" },
    { id: "blue-door", x: BLUE_DOOR.x, z: 269, label: "A blue door", verb: "Knock" },
  ],
  doors: Object.entries(PUB_FRONTS).map(([id, { sign = id }]) => ({ id, x: area.pubs[id].x, z: area.pubs[id].z + 5, label: sign, verb: "Go in" })),
  people: [wayIn("notting-hill-gate"), { id: "lamps", x: -200.2, z: 254.4, label: "A man with a broken lamp", verb: "Browse" }, talkTo(DANCERS["flamenco-notting-hill"])],
  dancer: DANCERS["flamenco-notting-hill"],
  bunting: [217, 233, 243, 274].map((z) => ({ minX: -208.6, maxX: -199.4, z })),
};

export const WEST_DISTRICTS = [theWayThere, nottingHill];
export const WEST_SOLIDS: Block[] = [
  ...WEST_DISTRICTS.flatMap(({ buildings }) => buildings),
  ...STALLS,
  { ...BEANIE_STALL, w: 3.5, d: 1.3 },
  ...[HIS_CRATE, RIVAL_CRATE].map((at) => ({ ...at, w: 1, d: 1 })),
  // Him, and her.
  { ...CANE_LADY, w: 0.8, d: 0.8 },
  { x: BEANIE_STALL.x + 2.4, z: BEANIE_STALL.z + 0.2, w: 0.8, d: 0.8 },
  ...ARCH_LEGS.map((out) => ({ x: MARBLE_ARCH.x + out, z: MARBLE_ARCH.z, w: 1.4, d: 2.4 })),
  { x: (POND.minX + POND.maxX) / 2, z: (POND.minZ + POND.maxZ) / 2, w: POND.maxX - POND.minX, d: POND.maxZ - POND.minZ },
  ...[...TREES, ...WEST_STANDING, DANCERS["flamenco-notting-hill"]].map(({ x, z }) => ({ x, z, w: 0.8, d: 0.8 })),
];
export const WEST_INTERACTABLES: Interactable[] = WEST_DISTRICTS.flatMap(({ signs, people = [] }) => [...signs, ...people]);
export const WEST_DOORS: Interactable[] = WEST_DISTRICTS.flatMap(({ doors = [] }) => doors);
export const WEST_BUS_STOPS: Point[] = [
  { x: -20, z: 216 },
  { x: -70, z: 285 },
  { x: -120, z: 294 },
  { x: -179, z: 270 },
  { x: -225, z: 238 },
  { x: -212, z: 304 },
];
export const WEST_PEA_HOMES: Point[] = [
  { x: -70, z: 255 },
  { x: -138, z: 321 },
  { x: -95, z: 325 },
  { x: -176, z: 238 },
  { x: -155, z: 262 },
  { x: -238, z: 270 },
];
