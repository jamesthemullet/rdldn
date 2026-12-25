// Camden, squashed to fit. Units are roughly metres: x runs east, z runs south.

/** A solid rectangle on the ground, given by its centre and full size. */
export type Block = { x: number; z: number; w: number; d: number };
export type Building = Block & { h: number; wall: string; roof: string; sign?: string };
/** Anything the Talk button works on. The verb is what the button says. */
export type Interactable = { id: string; x: number; z: number; label: string; verb: string };
export type Point = { x: number; z: number };

export const BOUNDS = { minX: -30, maxX: 30, minZ: -36, maxZ: 36 };
export const START: Point = { x: 0, z: 22 };
export const CANAL = { minZ: -3, maxZ: 3 };
export const BRIDGE = { minX: -5, maxX: 5 };

export const BUILDINGS: Building[] = [
  { x: -12, z: 11, w: 10, d: 8, h: 5, wall: "#8a2f2a", roof: "#55575d", sign: "The Spread Eagle" },
  { x: 11, z: 11, w: 10, d: 8, h: 5, wall: "#2b2b33", roof: "#3c3d42", sign: "The Lock Tavern" },
  { x: -11, z: -13, w: 10, d: 8, h: 5, wall: "#a5673d", roof: "#5b5d63", sign: "The Enterprise" },
  { x: 12, z: -13, w: 11, d: 8, h: 5, wall: "#20503a", roof: "#4e5057", sign: "The Lord Southampton" },
  { x: 12, z: 28, w: 12, d: 7, h: 4, wall: "#8c1c13", roof: "#6b6e75", sign: "Camden Town" },
  { x: -11, z: -28, w: 10, d: 7, h: 4, wall: "#8c1c13", roof: "#6b6e75", sign: "Chalk Farm" },
  { x: -24, z: 11, w: 9, d: 8, h: 4.5, wall: "#d9a08a", roof: "#6b6e75", sign: "Regrettable Ink" },
  { x: 24.5, z: -13, w: 9, d: 8, h: 4.5, wall: "#6a86a8", roof: "#6b6e75", sign: "The Wrong Order" },
  { x: -12, z: 28, w: 10, d: 7, h: 4.5, wall: "#d8b45f", roof: "#62646b" },
  { x: -24, z: 28, w: 9, d: 7, h: 5.5, wall: "#7f9a6a", roof: "#62646b" },
  { x: 25, z: 28, w: 9, d: 7, h: 5, wall: "#7a5a9a", roof: "#5b5d63" },
];

export const ROUNDHOUSE = { x: 14, z: -28, r: 6 };

/** Stalls with a sign sell something. */
export const STALLS: (Point & { sign?: string })[] = [
  { x: 20, z: 8 },
  { x: 24, z: 8 },
  { x: 28, z: 8 },
  { x: 20, z: 13, sign: "Chips & Gravy" },
  { x: 24, z: 13, sign: "Yorkshire Wraps" },
  { x: 28, z: 13, sign: "Falafel £2" },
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
];

/** Watery gravy hangs around The Lock Tavern, because of what the review said about it.
 *  The homes are out of sight of its door, so nobody gets mugged while ordering. */
export const PUDDLE_HOMES: Point[] = [
  { x: 17.5, z: 20.5 },
  { x: 17.5, z: 6 },
  { x: 13, z: 5.2 },
];

export const GRANULE_TINS: Point[] = [
  { x: 22, z: 10.5 },
  { x: 5, z: 24 },
  { x: -8, z: 6 },
  { x: 4.5, z: -10 },
];

export const NIGHT_BUS_STOPS: Point[] = [
  { x: 27, z: -33 },
  { x: -27, z: 21 },
  { x: 27, z: 21 },
];

export const BENCH: Block = { x: -12, z: 3.9, w: 2.4, d: 0.7 };

/** Two punks on the bridge, one either side of the spot where he talks to them. */
export const PUNKS: Point[] = [
  { x: 4.3, z: -0.6 },
  { x: 4.3, z: 0.6 },
];

/** People stood about chatting in pairs, away from the High Street. */
export const STANDERS: Point[] = [
  { x: 23.4, z: 17.4 },
  { x: 24.6, z: 17.4 },
  { x: -20, z: 5 },
  { x: -18.8, z: 5 },
  { x: 9.8, z: -5 },
  { x: 8.6, z: -5 },
  { x: -9, z: -20.6 },
  { x: -7.8, z: -20.6 },
];

/** A made-up pop-up with one long table. The block covers the table and everybody sat behind it. */
export const DINING_TABLE: Block = { x: 24.7, z: -7.2, w: 8.4, d: 2 };
export const WAITER: Point = { x: 18.9, z: -6.6 };
/** Where he stands to talk to each customer, from the left. */
export const DINERS: (Point & { name: string })[] = [
  { name: "Marjorie", x: 21.4, z: -5.3 },
  { name: "Femi", x: 23.6, z: -5.3 },
  { name: "Priya", x: 25.8, z: -5.3 },
  { name: "Keith", x: 28, z: -5.3 },
];

export const INTERACTABLES: Interactable[] = [
  { id: "spread-eagle", x: -12, z: 16, label: "The Spread Eagle", verb: "Go in" },
  { id: "lock-tavern", x: 11, z: 16, label: "The Lock Tavern", verb: "Go in" },
  { id: "enterprise", x: -11, z: -8, label: "The Enterprise", verb: "Go in" },
  { id: "lord-southampton", x: 12, z: -8, label: "The Lord Southampton", verb: "Go in" },
  { id: "camden-town", x: 12, z: 32.5, label: "Camden Town station", verb: "Read" },
  { id: "chalk-farm", x: -11, z: -23.5, label: "Chalk Farm station", verb: "Read" },
  { id: "canal", x: 6.5, z: 5, label: "Canal sign", verb: "Read" },
  { id: "punks", x: 4.3, z: 0, label: "Two punks", verb: "Talk" },
  { id: "waiter", x: WAITER.x, z: WAITER.z + 1.2, label: "A waiter in trouble", verb: "Talk" },
  ...DINERS.map(({ name, x, z }, seat) => ({ id: `seat-${seat}`, x, z, label: name, verb: "Talk" })),
  { id: "bench", x: BENCH.x, z: BENCH.z + 1, label: "A bench by the canal", verb: "Sit" },
  { id: "tattoo", x: -24, z: 16, label: "Regrettable Ink", verb: "Look" },
  { id: "chips", x: 20, z: 14.6, label: "Chips and gravy", verb: "Look" },
  { id: "wrap", x: 24, z: 14.6, label: "Yorkshire wraps", verb: "Look" },
  { id: "falafel", x: 28, z: 14.6, label: "Falafel", verb: "Look" },
];

const canalWidth = (edge: number, bridge: number) => Math.abs(edge - bridge);

export const SOLIDS: Block[] = [
  ...BUILDINGS,
  BENCH,
  DINING_TABLE,
  { ...WAITER, w: 0.8, d: 0.8 },
  ...STANDERS.map(({ x, z }) => ({ x, z, w: 0.8, d: 0.8 })),
  { x: ROUNDHOUSE.x, z: ROUNDHOUSE.z, w: ROUNDHOUSE.r * 1.8, d: ROUNDHOUSE.r * 1.8 },
  ...STALLS.map(({ x, z }) => ({ x, z, w: 2.4, d: 1.4 })),
  ...TREES.map(({ x, z }) => ({ x, z, w: 0.8, d: 0.8 })),
  {
    x: (BOUNDS.minX + BRIDGE.minX) / 2,
    z: 0,
    w: canalWidth(BOUNDS.minX, BRIDGE.minX),
    d: CANAL.maxZ - CANAL.minZ,
  },
  {
    x: (BOUNDS.maxX + BRIDGE.maxX) / 2,
    z: 0,
    w: canalWidth(BOUNDS.maxX, BRIDGE.maxX),
    d: CANAL.maxZ - CANAL.minZ,
  },
];
