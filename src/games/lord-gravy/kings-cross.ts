// The way from Camden to King's Cross along the canal, and the streets when he gets there. The real canal wiggles,
// and this one turns corners. Where it all is comes from london.ts.
import type { Block, Interactable, Point } from "./camden";
import { islington, TUNNEL_EXIT } from "./islington";
import { ISLINGTON_STANDING, KINGS_CROSS_STANDING } from "./kings-cross-people";
import { AREAS, CANAL_BRIDGES, CANAL_WATER, EAST_ROADS, KINGS_CROSS, TOWPATH } from "./london";
import { build, type District, type OpenPub, TUBE } from "./soho";
import { FOREMAN, TAR_SOLIDS } from "./tar";
import { STATIONS, wayIn } from "./trains";

const area = AREAS.find(({ id }) => id === "kings-cross");
if (!area) throw new Error("King's Cross is missing from london.ts");

const eastwards = (xs: number[], z: number, w: number, d: number) => xs.map((x) => ({ x, z, w, d }));
const [eustonRoad] = EAST_ROADS;

/** Where the cars go at the end of Camden's road, so that nobody sees them vanish. */
export const CAR_PARK = { x: 70, z: 17.5, w: 12, d: 14, h: 3.6, wall: "#8a8a8a", sign: "Car Park" };
const BRICK = "#9a5a3e";
/** The same, for the train. */
const WAREHOUSE = { x: 65, z: -7, w: 12, d: 7, h: 7.6, wall: BRICK, sign: "Storage, Mostly" };
export const BOAT_MAN: Interactable = { id: "narrowboat", x: 101, z: 4.4, label: "A man on a boat", verb: "Talk" };
export const PLATFORM: Interactable = { id: "platform", x: 159.6, z: 80, label: "Platform 9¾", verb: "Run at it" };
/** On the pavement beside King's Cross station, facing the Euston Road, where he can't miss it. */
export const MICROPHONE: Interactable = { id: "microphone", x: 159.2, z: 91.9, label: "An unattended microphone", verb: "Tap it" };
export const FOUNTAINS = { minX: 153, maxX: 167, minZ: 11, maxZ: 20 };

const towpath: District = {
  id: "towpath",
  patches: TOWPATH,
  ground: { minX: 84, maxX: 130, minZ: -40, maxZ: 76 },
  roads: { down: [], across: [] },
  // Nothing between him and the water. Nobody has thought this through.
  gaps: [
    { minX: 42, maxX: 135, minZ: 2, maxZ: 4 },
    { minX: 133, maxX: 135, minZ: 2, maxZ: 38 },
    { minX: 133, maxX: 143, minZ: 36, maxZ: 38 },
  ],
  buildings: build([
    // Over the water.
    WAREHOUSE,
    ...eastwards([78, 90, 102, 114, 126], -7, 10.5, 7).map((plot) => ({ ...plot, wall: BRICK })),
    // Along the towpath, with their backs to it. Low ones, or he'd be behind them the whole way.
    { x: 51, z: 13.5, w: 10, d: 7, h: 2.6 },
    { x: 60, z: 13.5, w: 6.5, d: 7, h: 3 },
    CAR_PARK,
    ...eastwards([84, 95, 106], 13.5, 10, 7).map((plot, i) => ({ ...plot, h: 2.6 + (i % 2) * 0.4 })),
    { x: 118.5, z: 13.5, w: 14, d: 7, h: 2.6 },
    ...[24, 35, 46].map((z) => ({ x: 122.5, z, w: 10, d: 9 })),
  ]),
  parks: [],
  trees: [],
  signs: [{ id: "to-kings-cross", x: 48, z: 8.4, label: "Which way to King’s Cross", verb: "Read" }],
  people: [BOAT_MAN],
};

/** The four that are this side of the tunnel. The rest are in islington.ts. */
const PUB_FRONTS: Record<string, OpenPub> = {
  "drake-and-morgan": { wall: "#c9c4ba", sign: "Drake & Morgan", front: { trim: "#2a3a3a", accent: "#c98a4a", features: ["bigWindows", "awning", "plants"] } },
  rotunda: { wall: "#cfd6d4", sign: "Rotunda", front: { trim: "#3a5a66", accent: "#e0b050", features: ["drum", "bigWindows"] } },
  "bar-and-block": { wall: "#4a4a50", sign: "Bar & Block", front: { trim: "#7a2420", accent: "#e8d8b0", features: ["bigWindows", "hangingSign"] } },
  harrison: { wall: "#8a4632", sign: "The Harrison", front: { trim: "#1f3a30", accent: "#d8b45f", features: ["hangingSign", "baskets", "blackboard"] } },
};

const kingsCross: District = {
  id: "kings-cross",
  patches: [KINGS_CROSS],
  ground: { minX: 130, maxX: 240, minZ: -40, maxZ: 190 },
  roads: {
    down: [
      { minX: 171.5, maxX: 175.5, minZ: 5, maxZ: eustonRoad.minZ },
      { minX: 153, maxX: 157, minZ: 69, maxZ: eustonRoad.minZ },
      { minX: 206, maxX: 210, minZ: 44, maxZ: eustonRoad.minZ },
      { minX: 190, maxX: 194, minZ: eustonRoad.maxZ, maxZ: 142 },
      // Round the corner to Islington.
      { minX: 226, maxX: 230, minZ: 60, maxZ: 73.5 },
    ],
    across: [
      { minX: 96, maxX: 241, minZ: eustonRoad.minZ, maxZ: eustonRoad.maxZ },
      { minX: 178, maxX: 230, minZ: 60, maxZ: 63.5 },
      { minX: 140, maxX: 230, minZ: 112, maxZ: 116 },
      { minX: 140, maxX: 230, minZ: 128.5, maxZ: 132.5 },
    ],
  },
  gaps: [
    { minX: 139, maxX: 141, minZ: 5, maxZ: 38 },
    ...[KINGS_CROSS.minX, KINGS_CROSS.maxX].map((x) => ({ minX: x - 1, maxX: x + 1, minZ: eustonRoad.minZ, maxZ: eustonRoad.maxZ })),
  ],
  buildings: build([
    // The two stations. The first is the pretty one.
    { x: 146, z: 82, w: 10, d: 16, h: 9, wall: "#b5502f", roof: "#4a5560", sign: "St Pancras" },
    { x: 165.3, z: 72, w: 9, d: 36, h: 6, wall: "#d8bf8a", sign: "King’s Cross" },
    ...Object.entries(PUB_FRONTS).map(([id, front]) => ({ ...area.pubs[id], w: 10, d: 8, ...front })),
    // Between the canal and the stations.
    { x: 146, z: 50, w: 10, d: 7 },
    { x: 156, z: 50, w: 8, d: 7 },
    { x: 145, z: 64, w: 8, d: 8 },
    // East of York Way.
    { x: 199, z: 54, w: 8, d: 8 },
    { x: 189, z: 72, w: 10, d: 12 },
    { x: 199, z: 72, w: 8, d: 12 },
    { x: 198, z: 86, w: 11, d: 8 },
    ...[54, 72, 86].map((z) => ({ x: 218, z, w: 12, d: z === 72 ? 12 : 8 })),
    // South of the Euston Road.
    ...eastwards([146, 158, 170, 182], 107, 10, 7).map((plot) => (plot.x === STATIONS["st-pancras"].x ? { ...plot, ...TUBE, sign: STATIONS["st-pancras"].name } : plot)),
    { x: 204, z: 107, w: 10, d: 7 },
    { x: 218, z: 107, w: 12, d: 7 },
    ...eastwards([146, 158, 170, 182], 122, 10, 8),
    { x: 218, z: 122, w: 12, d: 8 },
    // Over the canal, where they used to keep the coal and now keep the candles.
    { x: 196, z: 13, w: 18, d: 9, wall: BRICK, sign: "Forty Quid Candles" },
    { x: 218, z: 13, w: 16, d: 9, wall: BRICK, sign: "Coal, But Nice" },
    // All round the edge.
    ...eastwards([146, 157, 181, 192, 203, 214, 225], 0.5, 10, 8),
    { x: 166.4, z: 0.5, w: 8, d: 8 },
    ...[50, 61, 72, 83].map((z) => ({ x: 134.4, z, w: 10, d: 10 })),
    ...[104, 115, 126].map((z) => ({ x: 134.4, z, w: 10, d: 10 })),
    ...[104, 115, 126].map((z) => ({ x: 235.6, z, w: 10, d: 10 })),
    ...eastwards([146, 157, 168, 179, 205, 216, 227], 139.6, 10, 8),
  ]),
  parks: [],
  trees: [[147, 11], [147, 21], [182, 26], [226, 26], [205, 26]].map(([x, z]) => ({ x, z })),
  signs: [
    { id: "kings-cross", x: 144, z: 44.8, label: "Welcome to King’s Cross", verb: "Read" },
    { id: "granary-square", x: 163, z: 25.4, label: "Granary Square", verb: "Read" },
    { id: "canal-tunnel", x: 218, z: 41.6, label: "The Islington Tunnel", verb: "Read" },
  ],
  doors: Object.entries(PUB_FRONTS).map(([id, { sign = id }]) => ({ id, x: area.pubs[id].x, z: area.pubs[id].z + 5, label: sign, verb: "Go in" })),
  people: [PLATFORM, wayIn("st-pancras"), MICROPHONE],
};

export const EAST_DISTRICTS: District[] = [towpath, kingsCross, islington];
const isOverWater = ({ minZ, maxZ }: (typeof CANAL_WATER)[number]) => CANAL_BRIDGES.filter((bridge) => bridge.minZ < maxZ && bridge.maxZ > minZ);
/** The water, with gaps where he can get over it. */
const WATER: Block[] = CANAL_WATER.flatMap((water) => {
  const { minX, maxX, minZ, maxZ } = water;
  const bridges = isOverWater(water);
  const starts = [minX, ...bridges.map((bridge) => bridge.maxX)];
  const ends = [...bridges.map((bridge) => bridge.minX), maxX];
  return starts.map((from, i) => ({ x: (from + ends[i]) / 2, z: (minZ + maxZ) / 2, w: ends[i] - from, d: maxZ - minZ }));
});
/** Where the canal goes under Islington, and he doesn't. */
export const TUNNEL_MOUTH = { x: 227, z: 34, w: 8, d: 9 };
export const EAST_SOLIDS: Block[] = [
  ...EAST_DISTRICTS.flatMap(({ buildings }) => buildings),
  ...WATER,
  TUNNEL_MOUTH,
  TUNNEL_EXIT,
  ...EAST_DISTRICTS.flatMap(({ stalls = [] }) => stalls),
  ...[...EAST_DISTRICTS.flatMap(({ trees, locals = [] }) => [...trees, ...locals]), ...KINGS_CROSS_STANDING, ...ISLINGTON_STANDING, FOREMAN].map(({ x, z }) => ({ x, z, w: 0.8, d: 0.8 })),
  ...TAR_SOLIDS,
];
export const EAST_INTERACTABLES: Interactable[] = EAST_DISTRICTS.flatMap(({ signs, people = [] }) => [...signs, ...people]);
export const EAST_DOORS: Interactable[] = EAST_DISTRICTS.flatMap(({ doors = [] }) => doors);
export const EAST_BUS_STOPS: Point[] = [
  { x: 114, z: 8 },
  { x: 149, z: 28 },
  { x: 201, z: 114 },
  { x: 225, z: 62 },
  { x: 265.4, z: 57 },
  { x: 342, z: 35 },
];
export const EAST_PEA_HOMES: Point[] = [
  { x: 130, z: 22 },
  { x: 186, z: 27 },
  { x: 213, z: 28 },
  { x: 182, z: 66 },
  { x: 196, z: 131 },
  { x: 225, z: 114 },
  { x: 246, z: 11 },
  { x: 309, z: 12 },
  { x: 309, z: 67 },
  { x: 341, z: 11 },
  { x: 362, z: 41 },
];
