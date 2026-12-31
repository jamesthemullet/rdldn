// Kentish Town, just east of Camden, on the far side of the canal from King's Cross. There is a plain building
// standing wherever a pub hasn't opened yet. Where it all is comes from london.ts.
import { type Block, type Interactable, type Point, ROADS } from "./camden";
import { KENTISH_STANDING, NO_EDGE_LOOK, STANDARDS_LOOKS } from "./kentish-town-people";
import { AREAS, KENTISH_TOWN } from "./london";
import { build, type District, type OpenPub, TUBE } from "./soho";
import { STATIONS, wayIn } from "./trains";

const area = AREAS.find(({ id }) => id === "kentish-town");
if (!area) throw new Error("Kentish Town is missing from london.ts");
const [, topRoad] = ROADS;

/** The ones he can go in. The rest of area.pubs are plain buildings until they open. */
const OPEN: Record<string, OpenPub> = {
  "lion-and-unicorn": { wall: "#7a3038", sign: "The Lion & Unicorn", front: { trim: "#2a1a14", accent: "#d8b45f", features: ["hangingSign", "plants", "blackboard"] } },
  // Until it's The Parakeet. See the revisit in pubs.ts.
  oxford: { wall: "#a8583f", sign: "The Oxford", front: { trim: "#2c3d4f", accent: "#e8dcc0", features: ["bigWindows", "baskets"] } },
  "junction-tavern": { wall: "#a8744a", sign: "Junction Tavern", front: { trim: "#24343c", accent: "#5f9aa8", features: ["terrace", "bigWindows"] } },
};
/** He moved here for the edge. */
export const NO_EDGE: Interactable = { id: "no-edge", x: 75, z: -45, label: "A man with no edge", verb: "Talk" };
/** Outside The Oxford, about the gravy. The other one stands beside them. */
export const STANDARDS: Interactable = { id: "trading-standards", x: 51.8, z: -23.6, label: "Two from Trading Standards", verb: "Talk" };
const OFFICERS: Point[] = [STANDARDS, { x: STANDARDS.x - 1.3, z: STANDARDS.z }];
/** There's a real one, a bit further north. */
const FARM = { minX: 46, maxX: 60, minZ: -21, maxZ: -12.5 };
const FARM_TREES: Point[] = [{ x: 47.5, z: -19.5 }, { x: 58.5, z: -14 }];

const kentishTown: District = {
  id: "kentish-town",
  patches: [KENTISH_TOWN],
  // Camden draws the first bit.
  ground: { minX: 84, maxX: 150, minZ: -110, maxZ: -40 },
  roads: {
    down: [{ minX: 65, maxX: 69, minZ: -108, maxZ: KENTISH_TOWN.maxZ }],
    across: [{ minX: 84, maxX: 150, minZ: topRoad.minZ, maxZ: topRoad.maxZ }],
  },
  gaps: [{ minX: KENTISH_TOWN.maxX - 1, maxX: KENTISH_TOWN.maxX + 1, minZ: topRoad.minZ, maxZ: topRoad.maxZ }],
  buildings: build([
    ...Object.entries(area.pubs).map(([id, { x, z }]) => ({ x, z, w: 10, d: 8, ...OPEN[id] })),
    { x: 55.5, z: -61, w: 10, d: 8, h: 6.5, wall: "#4a4650", sign: "The Boredum", shop: { colour: "#8a2f3a", goods: "sale" } },
    { x: STATIONS["kentish-town"].x, z: -66, w: 10, d: 7, ...TUBE, sign: STATIONS["kentish-town"].name },
    // The farm's shed.
    { x: 53, z: -16.5, w: 5, d: 3.4, h: 2.4, wall: "#7a4a2c" },
    // All round the edge.
    { x: 49.5, z: -75.4, w: 10, d: 10 },
    { x: 59.8, z: -75.4, w: 10, d: 10, sign: "Flat White Lies", shop: { colour: "#5a4030", goods: "sale" } },
    { x: 74.5, z: -75.4, w: 10, d: 10, sign: "Mildly Distressed Denim", shop: { colour: "#34496b", goods: "clothes" } },
    { x: 85.5, z: -75.4, w: 10, d: 10 },
    { x: 93.5, z: -64, w: 10, d: 10 },
    { x: 93.5, z: -53.3, w: 10, d: 10 },
    { x: 93.5, z: -45, w: 10, d: 6 },
    { x: 93.5, z: -32.5, w: 10, d: 9 },
    { x: 93.5, z: -22, w: 10, d: 10 },
  ]),
  parks: [FARM],
  trees: FARM_TREES,
  signs: [
    { id: "to-kentish-town", x: 46.8, z: -36, label: "Which way to Kentish Town", verb: "Read" },
    { id: "welcome-to-kentish-town", x: 61.4, z: -36, label: "Welcome to Kentish Town", verb: "Read" },
  ],
  doors: Object.entries(OPEN).map(([id, { sign = id }]) => ({ id, x: area.pubs[id].x, z: area.pubs[id].z + 5, label: sign, verb: "Go in" })),
  people: [
    wayIn("kentish-town"),
    NO_EDGE,
    STANDARDS,
    { id: "boredum", x: 55.5, z: -56, label: "The Boredum", verb: "Look" },
    { id: "city-farm", x: 53, z: -13.4, label: "A city farm", verb: "Look" },
  ],
  locals: [{ ...NO_EDGE, look: NO_EDGE_LOOK }, ...OFFICERS.map((at, i) => ({ ...at, look: STANDARDS_LOOKS[i] }))],
};

export const NORTH_DISTRICTS: District[] = [kentishTown];
export const NORTH_SOLIDS: Block[] = [
  ...kentishTown.buildings,
  ...[...FARM_TREES, NO_EDGE, ...OFFICERS, ...KENTISH_STANDING].map(({ x, z }) => ({ x, z, w: 0.8, d: 0.8 })),
];
export const NORTH_INTERACTABLES: Interactable[] = NORTH_DISTRICTS.flatMap(({ signs, people = [] }) => [...signs, ...people]);
export const NORTH_DOORS: Interactable[] = NORTH_DISTRICTS.flatMap(({ doors = [] }) => doors);
export const NORTH_BUS_STOPS: Point[] = [
  { x: 48, z: -30 },
  { x: 85.5, z: -50 },
];
export const NORTH_PEA_HOMES: Point[] = [
  { x: 86, z: -31 },
  { x: 63, z: -22 },
];
