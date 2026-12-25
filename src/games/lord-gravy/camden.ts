// Camden, squashed to fit. Units are roughly metres: x runs east, z runs south.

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
  | "plants";
export type Building = Block & {
  h: number;
  wall: string;
  roof: string;
  sign?: string;
  /** Pubs only. The accent goes on the door and the hanging sign. */
  front?: { trim: string; accent: string; features: FrontFeature[] };
};
/** Anything the Talk button works on. The verb is what the button says. */
export type Interactable = { id: string; x: number; z: number; label: string; verb: string };
export type Point = { x: number; z: number };

export const BOUNDS = { minX: -44, maxX: 44, minZ: -70, maxZ: 36 };
export const START: Point = { x: 0, z: 22 };
export const CANAL = { minZ: -3, maxZ: 3 };
/** From west to east. The High Street goes over the middle one. */
export const BRIDGES = [
  { minX: -35, maxX: -31 },
  { minX: -5, maxX: 5 },
  { minX: 31, maxX: 35 },
];

/** The one with traffic on it, running right across Camden. */
export const MAIN_ROAD = { minZ: 17, maxZ: 20.6 };
/** Where the streets people walk along meet it. The cars stop here when the lights change. */
export const CROSSINGS = [
  { x: -33, halfWidth: 2.4 },
  { x: 0, halfWidth: 5 },
  { x: 33, halfWidth: 2.4 },
];

/** Primrose Hill. The only place in Camden that isn't flat. */
export const HILL = { x: -30, z: -56, r: 13, h: 3 };
/** How high the ground is. The rules are flat, so only the drawing needs to know. */
export const heightAt = ({ x, z }: Point) => {
  const out = Math.hypot(x - HILL.x, z - HILL.z) / HILL.r;
  return out >= 1 ? 0 : (HILL.h * (Math.cos(out * Math.PI) + 1)) / 2;
};

/** Grass, from corner to corner. */
export const PARKS = [
  { minX: -30, maxX: -18, minZ: -36, maxZ: -6 },
  { minX: -44, maxX: -17, minZ: -70, maxZ: -43 },
  { minX: 5, maxX: 30.5, minZ: -70, maxZ: -65.7 },
  { minX: 35.5, maxX: 44, minZ: -70, maxZ: -64.2 },
];

export const BUILDINGS: Building[] = [
  { x: -12, z: 11, w: 10, d: 8, h: 5, wall: "#8a2f2a", roof: "#55575d", sign: "The Spread Eagle", front: { trim: "#3d1814", accent: "#f0b13e", features: ["hangingSign","baskets","blackboard"] } },
  { x: 11, z: 11, w: 10, d: 8, h: 5, wall: "#2b2b33", roof: "#3c3d42", sign: "The Lock Tavern", front: { trim: "#121216", accent: "#e95fa8", features: ["terrace","hangingSign"] } },
  { x: -11, z: -13, w: 10, d: 8, h: 5, wall: "#a5673d", roof: "#5b5d63", sign: "The Enterprise", front: { trim: "#4a2a16", accent: "#2f6a5a", features: ["hangingSign","baskets"] } },
  { x: 12, z: -13, w: 11, d: 8, h: 5, wall: "#20503a", roof: "#4e5057", sign: "The Lord Southampton", front: { trim: "#0f3323", accent: "#c9a23a", features: ["hangingSign","baskets"] } },
  { x: 12, z: 28, w: 12, d: 7, h: 4, wall: "#8c1c13", roof: "#6b6e75", sign: "Camden Town" },
  { x: -11, z: -28, w: 10, d: 7, h: 4, wall: "#8c1c13", roof: "#6b6e75", sign: "Chalk Farm" },
  { x: -24, z: 11, w: 9, d: 8, h: 4.5, wall: "#d9a08a", roof: "#6b6e75", sign: "Regrettable Ink" },
  { x: 24.5, z: -13, w: 9, d: 8, h: 4.5, wall: "#6a86a8", roof: "#6b6e75" },
  { x: -12, z: 28, w: 10, d: 7, h: 4.5, wall: "#d8b45f", roof: "#62646b" },
  { x: -24, z: 28, w: 9, d: 7, h: 5.5, wall: "#7f9a6a", roof: "#62646b" },
  { x: 25, z: 28, w: 9, d: 7, h: 5, wall: "#7a5a9a", roof: "#5b5d63" },
  // The back streets. The ones at the edges poke through the roadworks, so nobody can squeeze round.
  { x: -40, z: 28, w: 9, d: 7, h: 5, wall: "#c96f5a", roof: "#62646b" },
  { x: -40, z: 11, w: 9, d: 8, h: 5.5, wall: "#6fa3a0", roof: "#5b5d63" },
  { x: -40, z: -13, w: 9, d: 8, h: 4.5, wall: "#e0c27a", roof: "#62646b" },
  { x: -40, z: -29, w: 9, d: 7, h: 5, wall: "#8a6f9e", roof: "#6b6e75" },
  { x: 40, z: -29, w: 9, d: 7, h: 5.5, wall: "#d98f6a", roof: "#5b5d63" },
  // The way up to Dartmouth Park.
  { x: 11, z: -47, w: 10, d: 8, h: 5, wall: "#5f86a8", roof: "#62646b" },
  { x: 24, z: -47, w: 9, d: 8, h: 4.5, wall: "#e3b7a0", roof: "#6b6e75" },
  { x: 40, z: -47, w: 9, d: 8, h: 5, wall: "#7f9a6a", roof: "#5b5d63" },
  { x: 11, z: -62, w: 10, d: 7, h: 5.5, wall: "#b5604a", roof: "#6b6e75" },
  { x: 24, z: -60, w: 9, d: 8, h: 5, wall: "#d8cba0", roof: "#62646b" },
  { x: 40, z: -60, w: 9, d: 8, h: 6, wall: "#2c3d4f", roof: "#55575d", sign: "The Bull & Last", front: { trim: "#16222e", accent: "#b5342c", features: ["hangingSign","blackboard"] } },
  { x: -11, z: -47, w: 10, d: 8, h: 5, wall: "#e4ddcf", roof: "#5b5d63", sign: "Michael Nadra", front: { trim: "#3a3040", accent: "#8a2f4a", features: ["bigWindows"] } },
  { x: -11, z: -62, w: 10, d: 8, h: 7, wall: "#f1e8d2", roof: "#6b6e75", sign: "York & Albany", front: { trim: "#ffffff", accent: "#26262c", features: ["porch"] } },
  { x: 40, z: -13, w: 9, d: 8, h: 4.5, wall: "#f0ae3a", roof: "#2a8a7a", sign: "Guanabana", front: { trim: "#2a8a7a", accent: "#d2372f", features: ["awning","plants"] } },
];

export const BURRITO_STALL: Block = { x: 40, z: 27, w: 3.4, d: 1.6 };
export const BURRITO_BENCH: Block = { x: 37, z: 29.4, w: 2.2, d: 1.2 };
export const BURRITO_BIN: Block = { x: 43, z: 27, w: 0.8, d: 0.8 };

export const ROUNDHOUSE = { x: 14, z: -28, r: 6 };

/** Stalls with a sign sell something. */
export const STALLS: (Point & { sign?: string })[] = [
  { x: 20, z: 8 },
  { x: 24, z: 8 },
  { x: 28, z: 8 },
  { x: 20, z: 13, sign: "Chips & Gravy" },
  { x: 24, z: 13, sign: "Yorkshire Wraps" },
  { x: 28, z: 13, sign: "Falafel £2" },
  { x: 37, z: 8 },
  { x: 41, z: 8 },
  { x: 37, z: 13 },
  { x: 41, z: 13 },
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
];

/** Watery gravy hangs around The Lock Tavern, because of what the review said about it.
 *  The homes are out of sight of its door, so nobody gets mugged while ordering. */
export const PUDDLE_HOMES: Point[] = [
  { x: 17.5, z: 22.6 },
  { x: 17.5, z: 6 },
  { x: 13, z: 5.2 },
];

export const GRANULE_TINS: Point[] = [
  { x: 22, z: 10.5 },
  { x: 5, z: 24 },
  { x: -8, z: 6 },
  { x: 4.5, z: -10 },
  { x: -39.5, z: 22.4 },
  { x: 40, z: -36.5 },
  { x: 17.7, z: -54 },
  { x: -30, z: -66 },
];

export const NIGHT_BUS_STOPS: Point[] = [
  { x: 27, z: -33 },
  { x: -27, z: 22.4 },
  { x: 27, z: 22.4 },
  { x: 39, z: -39 },
  { x: -39, z: -39 },
];

export const BENCH: Block = { x: -12, z: 3.9, w: 2.4, d: 0.7 };

/** Hands out the gravy, down by Camden Town station. */
export const COOK: Block = { x: -5.9, z: 32.6, w: 0.8, d: 0.8 };
/** Who the gravy is for, as far from the cook as Camden goes. */
export const PICNICS: (Block & { id: string; label: string })[] = [
  { id: "picnic-hill", x: -34, z: -46, w: 2.6, d: 1.8, label: "A picnic below Primrose Hill" },
  { id: "picnic-park", x: 20, z: -67.4, w: 2.6, d: 1.8, label: "A picnic by Dartmouth Park" },
];

/** Two punks on the bridge, one either side of the spot where he talks to them. */
export const PUNKS: Point[] = [
  { x: 4.3, z: -0.6 },
  { x: 4.3, z: 0.6 },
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
  { x: -9, z: -20.6 },
  { x: -7.8, z: -20.6 },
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
  { id: "lock-tavern", x: 11, z: 16, label: "The Lock Tavern", verb: "Go in" },
  { id: "enterprise", x: -11, z: -8, label: "The Enterprise", verb: "Go in" },
  { id: "lord-southampton", x: 12, z: -8, label: "The Lord Southampton", verb: "Go in" },
  { id: "bull-and-last", x: 40, z: -55, label: "The Bull & Last", verb: "Go in" },
  { id: "michael-nadra", x: -11, z: -42, label: "Michael Nadra", verb: "Go in" },
  { id: "york-albany", x: -11, z: -57, label: "York & Albany", verb: "Go in" },
  { id: "guanabana", x: 40, z: -8, label: "Guanabana", verb: "Go in" },
  { id: "yorkshire-burrito", x: BURRITO_STALL.x, z: BURRITO_STALL.z + 2, label: "Yorkshire Burrito", verb: "Order" },
  { id: "burrito-bench", x: BURRITO_BENCH.x, z: BURRITO_BENCH.z + 1.6, label: "A picnic bench", verb: "Look" },
  { id: "burrito-bin", x: 42.8, z: BURRITO_BIN.z + 1.4, label: "A bin", verb: "Look" },
  { id: "camden-town", x: 12, z: 32.5, label: "Camden Town station", verb: "Read" },
  { id: "chalk-farm", x: -11, z: -23.5, label: "Chalk Farm station", verb: "Read" },
  { id: "canal", x: 6.5, z: 5, label: "Canal sign", verb: "Read" },
  { id: "punks", x: 4.3, z: 0, label: "Two punks", verb: "Talk" },
  { id: "bench", x: BENCH.x, z: BENCH.z + 1, label: "A bench by the canal", verb: "Sit" },
  { id: "tattoo", x: -24, z: 16, label: "Regrettable Ink", verb: "Look" },
  { id: "chips", x: 20, z: 14.6, label: "Chips and gravy", verb: "Look" },
  { id: "wrap", x: 24, z: 14.6, label: "Yorkshire wraps", verb: "Look" },
  { id: "falafel", x: 28, z: 14.6, label: "Falafel", verb: "Look" },
  { id: "hill", x: HILL.x, z: HILL.z, label: "The top of Primrose Hill", verb: "Look" },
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

/** The water either side of each bridge. */
const WATER: Block[] = [...BRIDGES.map(({ minX }) => minX), BOUNDS.maxX].map((end, i) => {
  const from = i === 0 ? BOUNDS.minX : BRIDGES[i - 1].maxX;
  return { x: (from + end) / 2, z: 0, w: end - from, d: CANAL.maxZ - CANAL.minZ };
});

export const SOLIDS: Block[] = [
  ...BUILDINGS,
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
