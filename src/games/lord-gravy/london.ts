// Where everything in the first release goes: one squashed London, in the same units as camden.ts and
// joined on to it. The areas are built from it one at a time: see OPEN_GROUND for how far that has got.
// london.test.ts checks it against the real coordinates.
import { BOUNDS, type Point, type Road } from "./camden";

export type Patch = typeof BOUNDS;
type AreaId = "camden" | "soho" | "kings-cross" | "shoreditch" | "london-bridge" | "westminster" | "notting-hill" | "kentish-town" | "harrow";
type Area = {
  id: AreaId;
  name: string;
  /** Some areas go round corners, so they are made of more than one. */
  patches: Patch[];
  /** Too far to walk, so there's only the train. */
  isTrainOnly?: boolean;
  /** The middle of each pub. Camden's are in camden.ts. */
  pubs: Record<string, Point>;
};

export const AREAS: Area[] = [
  { id: "camden", name: "Camden", patches: [BOUNDS], pubs: {} },
  {
    id: "soho",
    name: "Soho",
    patches: [{ minX: 45, maxX: 150, minZ: 205, maxZ: 314 }],
    pubs: {
      devonshire: { x: 95, z: 302 },
      "blacklock-soho": { x: 104, z: 284 },
      sussex: { x: 118, z: 232 },
      "ember-yard": { x: 82, z: 220 },
      lescargot: { x: 136, z: 246 },
      temper: { x: 88, z: 251 },
      "ganton-arms": { x: 58, z: 261 },
      "cafe-kitty": { x: 110, z: 267 },
    },
  },
  {
    id: "kings-cross",
    name: "King’s Cross and Islington",
    patches: [
      { minX: 140, maxX: 390, minZ: 5, maxZ: 92 },
      { minX: 140, maxX: 230, minZ: 92, maxZ: 135 },
    ],
    pubs: {
      baring: { x: 370, z: 21 },
      rotunda: { x: 189, z: 54 },
      "tamil-crown": { x: 280, z: 83 },
      harrison: { x: 204, z: 122 },
      "old-queens-head": { x: 290, z: 20 },
      "bar-and-block": { x: 183, z: 86 },
      "drake-and-morgan": { x: 155, z: 64 },
      "islington-town-house": { x: 256, z: 61 },
    },
  },
  {
    id: "shoreditch",
    name: "Shoreditch and the City",
    patches: [
      { minX: 385, maxX: 490, minZ: 92, maxZ: 225 },
      { minX: 285, maxX: 385, minZ: 165, maxZ: 225 },
    ],
    pubs: {
      "blacklock-shoreditch": { x: 412, z: 138 },
      "old-red-cow": { x: 298, z: 180 },
      "duck-and-waffle": { x: 419, z: 212 },
      clutch: { x: 476, z: 102 },
      "princess-of-shoreditch": { x: 394, z: 148 },
      "hawksmoor-spitalfields": { x: 446, z: 172 },
      "dirty-dicks": { x: 432, z: 192 },
    },
  },
  {
    id: "london-bridge",
    name: "London Bridge and Borough",
    patches: [{ minX: 255, maxX: 400, minZ: 322, maxZ: 425 }],
    pubs: {
      // These three are really within 40 metres of each other, so they have been moved apart.
      elliots: { x: 337, z: 358 },
      roast: { x: 356, z: 362 },
      "market-porter": { x: 344, z: 378 },
      "gladstone-arms": { x: 322, z: 410 },
      oblix: { x: 384, z: 378 },
      "laughing-gravy": { x: 268, z: 409 },
      "swan-at-the-globe": { x: 314, z: 331 },
    },
  },
  {
    id: "westminster",
    name: "Westminster and Mayfair",
    patches: [
      { minX: -55, maxX: 45, minZ: 295, maxZ: 360 },
      { minX: 45, maxX: 195, minZ: 314, maxZ: 372 },
      { minX: 150, maxX: 245, minZ: 245, maxZ: 314 },
      // Baker Street, on the far side of Regent's Park from everything else.
      { minX: -76, maxX: -38, minZ: 118, maxZ: 158 },
    ],
    pubs: {
      "george-strand": { x: 232, z: 257 },
      kerridges: { x: 160, z: 348 },
      connaught: { x: -8, z: 308 },
      footman: { x: 22, z: 326 },
      dorchester: { x: -40, z: 345 },
      // It's a boat, so it is right beside the river.
      "tattershall-castle": { x: 188, z: 361 },
      "london-business-school": { x: -58, z: 138 },
    },
  },
  {
    // Moved up from the expansions. The best of its pubs are here, and the rest come later.
    id: "notting-hill",
    name: "Notting Hill",
    patches: [{ minX: -248, maxX: -150, minZ: 194, maxZ: 338 }],
    pubs: {
      "duke-of-wellington": { x: -235, z: 228 },
      "cock-and-bottle": { x: -190, z: 222 },
      "prince-bonaparte": { x: -176, z: 204 },
      hillgate: { x: -184, z: 316 },
      "mall-tavern": { x: -164, z: 326 },
    },
  },
  {
    // Moved up from the expansions, like Notting Hill. Three of them are open.
    id: "kentish-town",
    name: "Kentish Town",
    patches: [{ minX: BOUNDS.maxX, maxX: 88, minZ: BOUNDS.minZ, maxZ: -12 }],
    pubs: {
      "junction-tavern": { x: 78, z: -54 },
      "bull-and-gate": { x: 55.5, z: -47 },
      // The Oxford, until it's The Parakeet.
      oxford: { x: 55.5, z: -30 },
      "lion-and-unicorn": { x: 78, z: -25 },
    },
  },
  {
    // Right out at the end of the Metropolitan line, and nowhere near as far off as it really is.
    id: "harrow",
    name: "Harrow on the Hill",
    isTrainOnly: true,
    patches: [{ minX: -450, maxX: -384, minZ: -295, maxZ: -218 }],
    pubs: {
      castle: { x: -394.5, z: -263 },
      "white-horse": { x: -417.5, z: -233 },
    },
  },
];

/** Both run from west to east, and are the same width all the way along. */
export const THAMES = {
  width: 16,
  line: [
    { x: 184, z: 430 },
    { x: 190, z: 411 },
    { x: 206, z: 356 },
    { x: 219, z: 329 },
    { x: 268, z: 312 },
    { x: 302, z: 310 },
    { x: 330, z: 322 },
    { x: 376, z: 334 },
    { x: 458, z: 363 },
    { x: 496, z: 383 },
  ],
};
/** Carries on from the one in Camden. */
export const REGENTS_CANAL = {
  width: 6,
  line: [
    // It bends more gently than this in real life, and the far side of Islington is straighter.
    { x: BOUNDS.maxX, z: 0 },
    { x: 137, z: 0 },
    { x: 137, z: 34 },
    { x: 223, z: 34 },
    { x: 312, z: 47 },
    { x: 392, z: 47 },
    { x: 447, z: 17 },
  ],
  /** Under Islington, where there is no towpath and he can walk over the top. */
  tunnel: { minX: 223, maxX: 320 },
};
/** Down from Camden, east for a bit, and down again. They overlap, so that he can get from one to the next. */
export const HAMPSTEAD_ROAD: Patch[] = [
  { minX: -7, maxX: 7, minZ: 34, maxZ: 157 },
  { minX: -7, maxX: 82, minZ: 143, maxZ: 157 },
  { minX: 68, maxX: 82, minZ: 143, maxZ: 210 },
];

/** Down from Camden's corner of it to the far side. */
export const REGENTS_PARK: Patch = { minX: -76, maxX: -38, minZ: 34, maxZ: 120 };
/** The bit of Westminster that has been built. The rest of it is a long way south. */
export const BAKER_STREET: Patch = { minX: -76, maxX: -38, minZ: 118, maxZ: 158 };

/** Along Oxford Street, down past Marble Arch, then west again beside Hyde Park. It bends more than the real one. */
export const BAYSWATER_ROAD: Patch[] = [
  { minX: -78, maxX: 46, minZ: 205, maxZ: 218 },
  { minX: -78, maxX: -62, minZ: 205, maxZ: 307 },
  { minX: -152, maxX: -62, minZ: 291, maxZ: 336 },
];

/** Beside the canal from Camden, down, and along to King's Cross. */
export const TOWPATH: Patch[] = [
  { minX: 42, maxX: 134, minZ: 3, maxZ: 9 },
  { minX: 128, maxX: 134, minZ: 3, maxZ: 43 },
  { minX: 128, maxX: 142, minZ: 37, maxZ: 43 },
];
/** All of it that has been built, and a bit of Camden, so that he can get from one to the other. */
export const KENTISH_TOWN: Patch = { minX: 42, maxX: 88, minZ: BOUNDS.minZ, maxZ: -12 };
/** All of it. Nothing joins it to anywhere else. */
export const HARROW: Patch = { minX: -450, maxX: -384, minZ: -295, maxZ: -218 };
/** As far east as York Way and the Caledonian Road. */
export const KINGS_CROSS: Patch = { minX: 140, maxX: 230, minZ: 5, maxZ: 135 };
/** Over the top of the tunnel, then along Essex Road to where the canal comes out. They overlap, so that he can get from one to the next. */
export const ISLINGTON: Patch[] = [
  { minX: 228, maxX: 312, minZ: 5, maxZ: 92 },
  { minX: 310, maxX: 385, minZ: 5, maxZ: 44 },
];
/** The canal that has been built, from the edge of Camden to the tunnel, and a bit on the far side of it. */
export const CANAL_WATER: Patch[] = [
  { minX: BOUNDS.maxX, maxX: 140, minZ: -3, maxZ: 3 },
  { minX: 134, maxX: 140, minZ: 3, maxZ: 31 },
  { minX: 134, maxX: 223, minZ: 31, maxZ: 37 },
  { minX: 320, maxX: 400, minZ: 44, maxZ: 50 },
];
/** A footbridge, and York Way. */
export const CANAL_BRIDGES: (Patch & { isRoad: boolean })[] = [
  { minX: 152, maxX: 158, minZ: 31, maxZ: 37, isRoad: false },
  { minX: 169.7, maxX: 177.3, minZ: 31, maxZ: 37, isRoad: true },
];

/** Everywhere that has been built so far. */
export const OPEN_GROUND: Patch[] = [
  BOUNDS,
  ...HAMPSTEAD_ROAD,
  REGENTS_PARK,
  BAKER_STREET,
  ...BAYSWATER_ROAD,
  ...TOWPATH,
  KENTISH_TOWN,
  HARROW,
  KINGS_CROSS,
  ...ISLINGTON,
  ...AREAS.filter(({ id }) => id === "soho" || id === "notting-hill").flatMap(({ patches }) => patches),
];

/** Well past the edges of the map, so that nothing is seen turning up. */
const SOHO_ENDS: [number, number] = [6, 189];
/**
 * Oxford Street goes on past Marble Arch, to somewhere that he can't. It stops about halfway to Notting Hill, so
 * that nobody sees the buses turning up from either side.
 */
export const OXFORD_STREET_ENDS: [number, number] = [-116, 189];
/**
 * Oxford Street, which is mostly buses, with a crossing on the way in and another at the far end. Then the one
 * back street that anybody still drives down, now and then. The rest of Soho belongs to its people.
 */
export const SOHO_ROADS: Road[] = [
  {
    minZ: 209.5,
    maxZ: 213.5,
    crossings: [75, 127].map((x) => ({ x, halfWidth: 2.4 })),
    flow: { mix: [["bus", 60], ["cab", 25], ["cyclist", 10], ["van", 5]], every: [3.5, 7], ends: OXFORD_STREET_ENDS },
  },
  { minZ: 290, maxZ: 294, crossings: [], flow: { mix: [["car", 55], ["cab", 45]], every: [45, 100], ends: SOHO_ENDS } },
];
/** Oxford Street again, which Soho looks after, and Bayswater Road, which turns into Notting Hill Gate. */
export const WEST_ROADS: Road[] = [
  SOHO_ROADS[0],
  {
    minZ: 297,
    maxZ: 301,
    crossings: [-204, -161, -70].map((x) => ({ x, halfWidth: 2.4 })),
    flow: { mix: [["car", 35], ["bus", 30], ["cab", 20], ["cyclist", 10], ["van", 5]], every: [6, 12], ends: [-292, -8] },
  },
];

/** The Euston Road, which nobody has ever enjoyed. */
export const EAST_ROADS: Road[] = [
  {
    minZ: 94,
    maxZ: 98,
    crossings: [155, 173.5, 208].map((x) => ({ x, halfWidth: 2.4 })),
    flow: { mix: [["car", 30], ["bus", 30], ["cab", 20], ["van", 12], ["cyclist", 8]], every: [4, 8], ends: [104, 247] },
  },
];

export const isInside = ({ x, z }: Point, { minX, maxX, minZ, maxZ }: Patch) => x > minX && x < maxX && z > minZ && z < maxZ;

/** The nearest place to this that has been built, and this far from the edge of it. */
export const keepOnMap = ({ x, z }: Point, margin = 0): Point => {
  let nearest = { x, z };
  let shortest = Number.POSITIVE_INFINITY;
  for (const { minX, maxX, minZ, maxZ } of OPEN_GROUND) {
    const at = {
      x: Math.min(maxX - margin, Math.max(minX + margin, x)),
      z: Math.min(maxZ - margin, Math.max(minZ + margin, z)),
    };
    const gap = Math.hypot(at.x - x, at.z - z);
    if (gap === 0) return at;
    if (gap >= shortest) continue;
    shortest = gap;
    nearest = at;
  }
  return nearest;
};

/** The ways over the Thames. */
export const RIVER_BRIDGES = [
  { name: "Waterloo Bridge", x: 219, z: 329 },
  { name: "London Bridge", x: 376, z: 334 },
];

/** The ways from one area to the next. He walks, until he has had a roast there and can take the train. */
export const WALKS: { name: string; from: AreaId; to: AreaId; path: Point[] }[] = [
  {
    name: "Hampstead Road",
    from: "camden",
    to: "soho",
    path: [{ x: 0, z: 36 }, { x: 0, z: 150 }, { x: 75, z: 150 }, { x: 75, z: 208 }],
  },
  { name: "The top road", from: "camden", to: "kentish-town", path: [{ x: 43, z: -36 }, { x: 60, z: -36 }] },
  { name: "The canal towpath", from: "camden", to: "kings-cross", path: [{ x: 43, z: 5 }, { x: 131, z: 5 }, { x: 131, z: 40 }, { x: 141, z: 40 }] },
  { name: "Regent’s Park", from: "camden", to: "westminster", path: [{ x: -58, z: 36 }, { x: -58, z: 118 }] },
  { name: "Bloomsbury", from: "soho", to: "kings-cross", path: [{ x: 120, z: 208 }, { x: 200, z: 135 }] },
  { name: "Piccadilly", from: "soho", to: "westminster", path: [{ x: 100, z: 308 }, { x: 100, z: 320 }] },
  {
    // Along Oxford Street to Marble Arch, then beside Hyde Park.
    name: "Oxford Street and Bayswater Road",
    from: "soho",
    to: "notting-hill",
    path: [{ x: 48, z: 211.5 }, { x: -70, z: 211.5 }, { x: -70, z: 300 }, { x: -152, z: 300 }],
  },
  { name: "Baker Street", from: "westminster", to: "westminster", path: [{ x: -50, z: 158 }, { x: -40, z: 295 }] },
  { name: "City Road", from: "kings-cross", to: "shoreditch", path: [{ x: 370, z: 92 }, { x: 390, z: 112 }] },
  { name: "Over London Bridge", from: "shoreditch", to: "london-bridge", path: [{ x: 376, z: 225 }, { x: 376, z: 348 }] },
  {
    name: "Over Waterloo Bridge",
    from: "westminster",
    to: "london-bridge",
    path: [{ x: 214, z: 312 }, { x: 224, z: 346 }, { x: 258, z: 372 }],
  },
];
