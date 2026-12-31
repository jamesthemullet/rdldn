// Camden, squashed to fit. Units are roughly metres: x runs east, z runs south. The High Street has
// been straightened out, but everything is on the right side of it, and of the canal, in the right
// order. map.test.ts checks the pubs against their real coordinates.
import type { Kind } from "./traffic";

/** A solid rectangle on the ground, given by its centre and full size. */
export type Block = { x: number; z: number; w: number; d: number };
export type FrontFeature =
  | "hangingSign"
  | "baskets"
  | "terrace"
  | "blackboard"
  | "porch"
  | "bigWindows"
  | "awning"
  | "drum"
  | "plants";
/** Camden's shops like you to know what they sell. */
export type StuckOn = "boot" | "jeans" | "dragon";
/** What's in the window. */
export type Goods = "sweets" | "clothes" | "fridges" | "phones" | "bags" | "toys" | "shoes" | "sale";
export type Building = Block & {
  h: number;
  wall: string;
  roof: string;
  sign?: string;
  /** Something enormous on the front. */
  stuckOn?: StuckOn;
  /** Shops only. The ones with their backs to the street have their sign on the roof, or nobody would ever see it. */
  shop?: { colour: string; ink?: string; goods: Goods; isOnRoof?: boolean };
  /** Tall, thin houses with sash windows and railings, a few to a building. */
  isTerrace?: boolean;
  /** An old one, with a pitched roof and flowers in the windows, and beams if it's timber. */
  cottage?: "timber" | "plain";
  /** Pubs only. The accent goes on the door and the hanging sign. */
  front?: { trim: string; accent: string; features: FrontFeature[] };
};
/** Anything the Talk button works on. The verb is what the button says. */
export type Interactable = { id: string; x: number; z: number; label: string; verb: string };
export type Point = { x: number; z: number };

export const BOUNDS = { minX: -76, maxX: 44, minZ: -70, maxZ: 36 };
/** On the pavement, because the High Street has buses on it. */
export const START: Point = { x: 3.5, z: 23 };
export const CANAL = { minZ: -3, maxZ: 3 };
/** From west to east: the parks, a back street, the High Street, a back street. */
export const BRIDGES = [
  { minX: -60, maxX: -56 },
  { minX: -35, maxX: -31 },
  { minX: -5, maxX: 5 },
  { minX: 31, maxX: 35 },
];

/** One with traffic on it, running right across Camden from west to east, unless it says otherwise. */
export type Road = {
  minZ: number;
  maxZ: number;
  /** Where the streets people walk along meet it. The cars stop here when the lights change. */
  crossings: { x: number; halfWidth: number; junctionWith?: Road }[];
  /**
   * One way, going north. Everything about it is turned on its side, so that the same rules work: its
   * z is how far across the map it is, and its x is how far down.
   */
  isNorthbound?: boolean;
  /** Where its traffic comes from and goes to, if that isn't just past the edge of Camden. */
  ends?: [number, number];
  /** For roads outside Camden: what uses it, how many seconds apart in each lane, and between where. */
  flow?: { mix: [Kind, number][]; every: [number, number]; ends: [number, number] };
};
const HIGH_STREET_CROSSING = { x: 0, halfWidth: 5 };
const BACK_STREET_CROSSINGS = [-33, 33].map((x) => ({ x, halfWidth: 2.4 }));
/** From south to north. */
export const ROADS: Road[] = [
  { minZ: 17, maxZ: 20.6, crossings: [{ x: -58, halfWidth: 2.4 }, HIGH_STREET_CROSSING, ...BACK_STREET_CROSSINGS] },
  // All the way through Kentish Town, and out of the other side.
  { minZ: -41.2, maxZ: -37.6, crossings: [HIGH_STREET_CROSSING, ...BACK_STREET_CROSSINGS, { x: 67, halfWidth: 5 }], ends: [-100, 112] },
];

/** One way, and full of buses. It takes turns with the roads it crosses. */
export const HIGH_STREET: Road = {
  minZ: -1.8,
  maxZ: 1.8,
  crossings: ROADS.map((road) => ({ x: (road.minZ + road.maxZ) / 2, halfWidth: 2.4, junctionWith: road })),
  isNorthbound: true,
};
/** ROADS come first, so that each has the same place in both lists. */
export const ALL_ROADS = [...ROADS, HIGH_STREET];

export const PRIMROSE_HILL = { x: -64, z: -20, r: 12, h: 3 };
const PARLIAMENT_HILL = { x: -30, z: -56, r: 13, h: 3 };
/** The only places that aren't flat. */
export const HILLS = [PRIMROSE_HILL, PARLIAMENT_HILL];
/** Harrow is on a hill that he has to walk up, from the station in the north to the village on the top, then down a bit on the far side. */
export const HARROW_SLOPES = { foot: -228, top: -186, over: -130, bottom: -108, high: 8, low: 3 };
/** Anything this far west is Harrow. */
const HARROW_STARTS = -300;
const smooth = (from: number, to: number, at: number) => {
  const along = Math.min(1, Math.max(0, (at - from) / (to - from)));
  return along * along * (3 - 2 * along);
};
const harrowHeight = (z: number) => {
  const { foot, top, over, bottom, high, low } = HARROW_SLOPES;
  return high * smooth(foot, top, z) - (high - low) * smooth(over, bottom, z);
};
/** In the churchyard, where you can see the whole town. */
export const HARROW_VIEW = { x: -436, z: -184, r: 7 };
/** How far he has got up something with a view, for how far back the camera goes. */
export const viewAt = ({ x, z }: Point) => {
  const out = Math.hypot(x - HARROW_VIEW.x, z - HARROW_VIEW.z) / HARROW_VIEW.r;
  return x < HARROW_STARTS ? (out < 1 ? 3 * (1 - smooth(0, 1, out)) : 0) : hillAt({ x, z });
};
/** How high the ground is. The rules are flat, so only the drawing needs to know. */
export const heightAt = ({ x, z }: Point) => (x < HARROW_STARTS ? harrowHeight(z) : hillAt({ x, z }));
const hillAt = ({ x, z }: Point) =>
  HILLS.reduce((height, hill) => {
    const out = Math.hypot(x - hill.x, z - hill.z) / hill.r;
    return out >= 1 ? height : height + (hill.h * (Math.cos(out * Math.PI) + 1)) / 2;
  }, 0);

/** Grass, from corner to corner. */
export const PARKS = [
  { minX: -30, maxX: -18, minZ: -36, maxZ: -6 },
  // Primrose Hill, with Regent's Park either side of the road to the south of it.
  { minX: -76, maxX: -46, minZ: -36, maxZ: -4.5 },
  { minX: -76, maxX: -46, minZ: 4.5, maxZ: 16 },
  { minX: -76, maxX: -46, minZ: 21.6, maxZ: 36 },
  // Hampstead Heath.
  { minX: -76, maxX: -17, minZ: -70, maxZ: -43 },
  { minX: 5, maxX: 30.5, minZ: -70, maxZ: -65.7 },
  { minX: 35.5, maxX: 44, minZ: -70, maxZ: -64.2 },
];

export const BUILDINGS: Building[] = [
  { x: -12, z: 11, w: 10, d: 8, h: 5, wall: "#8a2f2a", roof: "#55575d", sign: "The Spread Eagle", front: { trim: "#3d1814", accent: "#f0b13e", features: ["hangingSign","baskets","blackboard"] } },
  { x: 11, z: 11, w: 10, d: 8, h: 5, wall: "#b98a6a", roof: "#5b5d63", sign: "Big Boot Energy", stuckOn: "boot" },
  // Where the overflow from the market used to be.
  { x: 24.5, z: 10.5, w: 9, d: 7, h: 5, wall: "#5f8f86", roof: "#62646b" },
  { x: 40, z: 10.5, w: 9, d: 7, h: 4.5, wall: "#c98a9a", roof: "#5b5d63" },
  { x: 11, z: -28, w: 10, d: 8, h: 5, wall: "#a5673d", roof: "#5b5d63", sign: "The Enterprise", front: { trim: "#4a2a16", accent: "#2f6a5a", features: ["hangingSign","baskets"] } },
  { x: 12, z: -13, w: 11, d: 8, h: 5, wall: "#2b2b33", roof: "#3c3d42", sign: "The Lock Tavern", front: { trim: "#121216", accent: "#e95fa8", features: ["terrace","hangingSign"] } },
  { x: 12, z: 28, w: 12, d: 7, h: 4, wall: "#8c1c13", roof: "#6b6e75", sign: "Camden Town" },
  { x: -11, z: -33, w: 10, d: 6, h: 4, wall: "#8c1c13", roof: "#6b6e75", sign: "Chalk Farm" },
  { x: -24, z: 11, w: 9, d: 8, h: 4.5, wall: "#d9a08a", roof: "#6b6e75", sign: "Regrettable Ink", stuckOn: "dragon" },
  { x: 24.5, z: -13, w: 9, d: 8, h: 4.5, wall: "#6a86a8", roof: "#6b6e75" },
  { x: -12, z: 28, w: 10, d: 7, h: 4.5, wall: "#d8b45f", roof: "#62646b", sign: "Massive Trousers", stuckOn: "jeans" },
  { x: -24, z: 28, w: 9, d: 7, h: 7, wall: "#f1e8d2", roof: "#6b6e75", sign: "York & Albany", front: { trim: "#ffffff", accent: "#26262c", features: ["porch"] } },
  { x: 25, z: 28, w: 9, d: 7, h: 5, wall: "#7a5a9a", roof: "#5b5d63" },
  // The back streets. The ones on the east edge poke through the roadworks, so nobody can squeeze round.
  { x: -40, z: 28, w: 9, d: 7, h: 5, wall: "#c96f5a", roof: "#62646b" },
  { x: -40, z: 11, w: 9, d: 8, h: 5.5, wall: "#6fa3a0", roof: "#5b5d63" },
  { x: -40, z: -13, w: 9, d: 8, h: 5, wall: "#e4ddcf", roof: "#5b5d63", sign: "Michael Nadra", front: { trim: "#3a3040", accent: "#8a2f4a", features: ["bigWindows"] } },
  { x: -40, z: -29, w: 9, d: 7, h: 5, wall: "#8a6f9e", roof: "#6b6e75" },
  { x: 40, z: -29, w: 9, d: 7, h: 5.5, wall: "#d98f6a", roof: "#5b5d63" },
  // The way up to Dartmouth Park.
  { x: 11, z: -47, w: 10, d: 8, h: 5, wall: "#5f86a8", roof: "#62646b" },
  { x: 24, z: -47, w: 9, d: 8, h: 4.5, wall: "#e3b7a0", roof: "#6b6e75" },
  { x: 40, z: -47, w: 9, d: 8, h: 5, wall: "#7f9a6a", roof: "#5b5d63" },
  { x: 11, z: -62, w: 10, d: 7, h: 5.5, wall: "#b5604a", roof: "#6b6e75" },
  { x: 24, z: -60, w: 9, d: 8, h: 5, wall: "#d8cba0", roof: "#62646b" },
  { x: 40, z: -60, w: 9, d: 8, h: 6, wall: "#2c3d4f", roof: "#55575d", sign: "The Bull & Last", front: { trim: "#16222e", accent: "#b5342c", features: ["hangingSign","blackboard"] } },
  { x: -11, z: -47, w: 10, d: 8, h: 5, wall: "#20503a", roof: "#4e5057", sign: "The Lord Southampton", front: { trim: "#0f3323", accent: "#c9a23a", features: ["hangingSign","baskets"] } },
  { x: -11, z: -62, w: 10, d: 8, h: 5.5, wall: "#c9b48a", roof: "#6b6e75" },
  { x: 40, z: -13, w: 9, d: 8, h: 4.5, wall: "#f0ae3a", roof: "#2a8a7a", sign: "Guanabana", front: { trim: "#2a8a7a", accent: "#d2372f", features: ["awning","plants"] } },
];

export const BURRITO_STALL: Block = { x: 40, z: 27, w: 3.4, d: 1.6 };
export const BURRITO_BENCH: Block = { x: 37, z: 29.4, w: 2.2, d: 1.2 };
export const BURRITO_BIN: Block = { x: 43, z: 27, w: 0.8, d: 0.8 };

export const ROUNDHOUSE = { x: -13, z: -20.5, r: 5 };

/** The line along the canal, up on arches. It goes into a tunnel at the west end, and off the map at the other. */
export const RAILWAY = { z: -4.9, d: 1.6, h: 4.9, minX: -46, maxX: 62 };
export const RAILWAY_TUNNEL: Block = { x: RAILWAY.minX, z: RAILWAY.z, w: 8, d: 3.8 };
/** What holds it up, with room between for the streets. The two in the middle are either side of the High Street. */
export const RAILWAY_PIERS: Block[] = [
  ...[-6.2, 6.2].map((x) => ({ x, w: 0.8 })),
  ...[-36, -30, -24.3, -18.6, -12.8, 12.8, 18.6, 24.3, 30, 36, 42.5, 49, 55.5].map((x) => ({ x, w: 1 })),
].map(({ x, w }) => ({ x, w, z: RAILWAY.z, d: RAILWAY.d }));

/** The market, just over the canal. Stalls with a sign sell something. */
export const STALLS: (Point & { sign?: string })[] = [
  { x: -7.5, z: -7 },
  { x: -11.5, z: -7 },
  { x: -15.5, z: -7 },
  { x: -7.5, z: -12, sign: "Chips & Gravy" },
  { x: -11.5, z: -12, sign: "Yorkshire Wraps" },
  { x: -15.5, z: -12, sign: "Falafel £2" },
];

export const TREES: Point[] = [
  { x: -28, z: -33 },
  { x: -22, z: -31 },
  { x: -26, z: -26 },
  { x: -20, z: -23 },
  { x: -28, z: -19 },
  { x: -23, z: -15 },
  { x: -28, z: -10 },
  { x: -20, z: -9 },
  { x: -42, z: -44.5 },
  { x: -18.5, z: -44.5 },
  { x: -42, z: -68 },
  { x: -18.5, z: -68 },
  { x: 8, z: -68.5 },
  { x: 13, z: -68 },
  { x: 21, z: -68.5 },
  { x: 29.5, z: -67.5 },
  { x: 38, z: -67.5 },
  { x: 42, z: -67 },
  // Primrose Hill
  { x: -74, z: -34 },
  { x: -66, z: -34.5 },
  { x: -52, z: -34 },
  { x: -48, z: -29 },
  { x: -74.5, z: -9 },
  { x: -67, z: -6.5 },
  { x: -48, z: -19 },
  { x: -49, z: -8 },
  // Regent's Park
  { x: -74, z: 7 },
  { x: -66, z: 9 },
  { x: -49, z: 7 },
  { x: -72, z: 14.5 },
  { x: -51, z: 14 },
  { x: -74, z: 25 },
  { x: -65, z: 24 },
  { x: -48, z: 24 },
  { x: -72, z: 33 },
  { x: -63, z: 32 },
  { x: -51, z: 33 },
  // Hampstead Heath
  { x: -74, z: -67 },
  { x: -64, z: -65 },
  { x: -52, z: -68 },
  { x: -73, z: -54 },
  { x: -60, z: -53 },
  { x: -49, z: -52 },
  { x: -67, z: -45.5 },
  { x: -54, z: -45 },
];

/** None of them can see the snack stalls or the tattoo shop from home, so nobody gets mugged while shopping. */
export const PEA_HOMES: Point[] = [
  { x: 22, z: 5 },
  { x: 26, z: 5 },
  { x: 20, z: 23 },
  { x: -24, z: -22 },
  { x: -25, z: -13 },
  { x: -18, z: 24 },
  { x: 3, z: -22 },
  { x: 24, z: -21 },
  { x: 40, z: -21.5 },
  { x: -40, z: -21 },
  { x: 12, z: -54.5 },
  { x: 33, z: -66 },
  { x: -36, z: -63 },
  { x: -22, z: -67 },
  { x: -71, z: -30 },
  { x: -51, z: -25 },
  { x: -70, z: 29 },
  { x: -56, z: -61 },
];

/** Watery gravy hangs around The Lock Tavern, because of what the review said about it.
 *  The homes are out of sight of its door, so nobody gets mugged while ordering. */
export const PUDDLE_HOMES: Point[] = [
  { x: 18.6, z: -7 },
  { x: 19.2, z: -18.6 },
  { x: 19.5, z: -26 },
];

export const GRANULE_TINS: Point[] = [
  { x: -9.5, z: -4.7 },
  { x: 5.3, z: 28 },
  { x: -8, z: 6 },
  { x: 4.5, z: -10 },
  { x: -39.5, z: 22.4 },
  { x: 40, z: -36.5 },
  { x: 17.7, z: -54 },
  { x: -30, z: -66 },
  { x: -72, z: -14 },
  { x: -54, z: 30 },
];

export const NIGHT_BUS_STOPS: Point[] = [
  { x: 27, z: -33 },
  { x: -27, z: 22.4 },
  { x: 27, z: 22.4 },
  { x: 37, z: -36.4 },
  { x: -39, z: -36.4 },
  { x: -53, z: 11 },
];

export const BENCH: Block = { x: -12, z: 3.9, w: 2.4, d: 0.7 };

/** Hands out the gravy, down by Camden Town station. */
export const COOK: Block = { x: -5.9, z: 32.6, w: 0.8, d: 0.8 };
/** Who the gravy is for, as far from the cook as Camden goes. */
export const PICNICS: (Block & { id: string; label: string })[] = [
  { id: "picnic-hill", x: -34, z: -46, w: 2.6, d: 1.8, label: "A picnic below Parliament Hill" },
  { id: "picnic-park", x: 20, z: -67.4, w: 2.6, d: 1.8, label: "A picnic by Dartmouth Park" },
];

/** Two punks sitting on the wall of the bridge, one either side of the spot where he talks to them. */
export const PUNKS: Point[] = [
  { x: 4.75, z: -0.6 },
  { x: 4.75, z: 0.6 },
];

/** Hire bikes, dumped all over the pavement once they reach London. */
export const BIKE_PILES: (Block & { id: string })[] = [
  { id: "bikes-high-street", x: -5.7, z: 26.5, w: 1.6, d: 1.2 },
  { id: "bikes-north", x: 5.9, z: -35.6, w: 1.6, d: 1.2 },
  { id: "bikes-market", x: 38.5, z: 15, w: 1.6, d: 1.2 },
  { id: "bikes-hill", x: -24.6, z: -59, w: 1.6, d: 1.2 },
];

/** People stood about chatting in pairs, away from the High Street. */
export const STANDERS: Point[] = [
  { x: 21.4, z: 16.3 },
  { x: 22.6, z: 16.3 },
  { x: -20, z: 5 },
  { x: -18.8, z: 5 },
  { x: 9.8, z: -5 },
  { x: 8.6, z: -5 },
  { x: -16.6, z: -28 },
  { x: -15.4, z: -28 },
  { x: -32, z: -59.4 },
  { x: -30.8, z: -59.4 },
  { x: 16.4, z: -67 },
  { x: 17.6, z: -67 },
  { x: 38, z: -5 },
  { x: 39.2, z: -5 },
  { x: -39.2, z: 5 },
  { x: -38, z: 5 },
];

export const INTERACTABLES: Interactable[] = [
  { id: "spread-eagle", x: -12, z: 16, label: "The Spread Eagle", verb: "Go in" },
  { id: "lock-tavern", x: 12, z: -8, label: "The Lock Tavern", verb: "Go in" },
  { id: "enterprise", x: 11, z: -23, label: "The Enterprise", verb: "Go in" },
  { id: "lord-southampton", x: -11, z: -42, label: "The Lord Southampton", verb: "Go in" },
  { id: "bull-and-last", x: 40, z: -55, label: "The Bull & Last", verb: "Go in" },
  { id: "michael-nadra", x: -40, z: -8, label: "Michael Nadra", verb: "Go in" },
  { id: "york-albany", x: -24, z: 32.5, label: "York & Albany", verb: "Go in" },
  { id: "guanabana", x: 40, z: -8, label: "Guanabana", verb: "Go in" },
  { id: "yorkshire-burrito", x: BURRITO_STALL.x, z: BURRITO_STALL.z + 2, label: "Yorkshire Burrito", verb: "Order" },
  { id: "burrito-bench", x: BURRITO_BENCH.x, z: BURRITO_BENCH.z + 1.6, label: "A picnic bench", verb: "Look" },
  { id: "burrito-bin", x: 42.8, z: BURRITO_BIN.z + 1.4, label: "A bin", verb: "Look" },
  { id: "camden-town", x: 12, z: 32.5, label: "Camden Town station", verb: "Go in" },
  { id: "chalk-farm", x: -11, z: -28.5, label: "Chalk Farm station", verb: "Read" },
  { id: "canal", x: 6.5, z: 5, label: "Canal sign", verb: "Read" },
  { id: "punks", x: 4.3, z: 0, label: "Two punks", verb: "Talk" },
  { id: "bench", x: BENCH.x, z: BENCH.z + 1, label: "A bench by the canal", verb: "Sit" },
  { id: "tattoo", x: -24, z: 16, label: "Regrettable Ink", verb: "Look" },
  { id: "chips", x: -7.5, z: -10.4, label: "Chips and gravy", verb: "Look" },
  { id: "wrap", x: -11.5, z: -10.4, label: "Yorkshire wraps", verb: "Look" },
  { id: "falafel", x: -15.5, z: -10.4, label: "Falafel", verb: "Look" },
  { id: "hill", x: PRIMROSE_HILL.x, z: PRIMROSE_HILL.z, label: "The top of Primrose Hill", verb: "Look" },
  { id: "parliament-hill", x: PARLIAMENT_HILL.x, z: PARLIAMENT_HILL.z, label: "The top of Parliament Hill", verb: "Look" },
  { id: "regents-park", x: -61.5, z: 9, label: "Regent’s Park", verb: "Read" },
  { id: "gravy-cook", x: COOK.x, z: COOK.z + 1.3, label: "A cook in a panic", verb: "Talk" },
  ...PICNICS.map(({ id, label, x, z }) => ({ id, x, z: z + 1.6, label, verb: "Talk" })),
  { id: "heath", x: 25.5, z: -66.2, label: "Dartmouth Park", verb: "Read" },
];

/** Extra things to bump into and talk to, which aren't always there. */
export type Places = { solids: Block[]; interactables: Interactable[] };
export const BIKE_PLACES: Places = {
  solids: BIKE_PILES,
  interactables: BIKE_PILES.map(({ id, x, z }) => ({ id, x, z: z + 1.4, label: "A heap of Lime bikes", verb: "Look" })),
};

/**
 * What is in the road once the High Street is closed, from the first junction up to the canal. The real
 * one is closed from Camden Town station to Hawley Crescent.
 */
export const CLOSURE = {
  /** From south to north. */
  barriers: [
    { x: 0, z: 15, w: 3.4, d: 0.5 },
    { x: 0, z: 4.6, w: 3.4, d: 0.5 },
  ],
  planters: [
    { x: 0, z: 12.6, w: 1.8, d: 0.9 },
    { x: 0, z: 7, w: 1.8, d: 0.9 },
  ],
  table: { x: 0, z: 9.8, w: 2.2, d: 1.5 },
} satisfies Record<string, Block | Block[]>;
export const CLOSURE_PLACES: Places = {
  solids: [...CLOSURE.barriers, ...CLOSURE.planters, CLOSURE.table],
  interactables: [{ id: "road-closed", x: 0, z: 16.3, label: "Road closed", verb: "Read" }],
};

/** The water either side of each bridge. */
const WATER: Block[] = [...BRIDGES.map(({ minX }) => minX), BOUNDS.maxX].map((end, i) => {
  const from = i === 0 ? BOUNDS.minX : BRIDGES[i - 1].maxX;
  return { x: (from + end) / 2, z: 0, w: end - from, d: CANAL.maxZ - CANAL.minZ };
});

export const SOLIDS: Block[] = [
  ...BUILDINGS,
  ...RAILWAY_PIERS,
  RAILWAY_TUNNEL,
  BURRITO_STALL,
  BURRITO_BENCH,
  BURRITO_BIN,
  BENCH,
  COOK,
  ...PICNICS,
  ...STANDERS.map(({ x, z }) => ({ x, z, w: 0.8, d: 0.8 })),
  { x: ROUNDHOUSE.x, z: ROUNDHOUSE.z, w: ROUNDHOUSE.r * 1.8, d: ROUNDHOUSE.r * 1.8 },
  ...STALLS.map(({ x, z }) => ({ x, z, w: 2.4, d: 1.4 })),
  ...TREES.map(({ x, z }) => ({ x, z, w: 0.8, d: 0.8 })),
  ...WATER,
];
