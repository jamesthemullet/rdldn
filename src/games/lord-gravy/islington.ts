// Islington, over the top of the canal tunnel: Upper Street, Essex Road, a market in an alley, and the canal again
// where it comes out the other side. Where it all is comes from london.ts.
import type { Block, Building, Interactable } from "./camden";
import { AREAS, ISLINGTON, KINGS_CROSS } from "./london";
import { HAIR, type Person, passerBy, SKIN } from "./people";
import { build, type District, type OpenPub } from "./soho";
import { FOREMAN } from "./tar";

const area = AREAS.find(({ id }) => id === "kings-cross");
if (!area) throw new Error("Islington is missing from london.ts");

const eastwards = (xs: number[], z: number, w: number, d: number) => xs.map((x) => ({ x, z, w, d }));
const BRICK = "#9a5a3e";
/** Low ones, so that he isn't behind them. */
const LOW = 2.6;

/** Where the traffic on the Euston Road goes, so that nobody sees it vanish. */
export const EAST_CAR_PARK = { x: 247, z: 97, w: 12, d: 10, h: 3.8, wall: "#8a8a8a", sign: "Full" };
/** Where the canal comes out again. */
export const TUNNEL_EXIT = { x: 316, z: 47, w: 8, d: 9 };
/** For sale. She's in his review of The Old Queen's Head. */
const MANNEQUIN: Interactable = { id: "mannequin", x: 290, z: 45.6, label: "A mannequin", verb: "Haggle" };
/** Outside his own front door, on Essex Road. */
export const CORNCOBYN: Interactable = { id: "corncobyn", x: 337.6, z: 25.4, label: "Jeremy Corncobyn", verb: "Talk" };
// No cap. From up here its peak hides his face, and he looks as if he has his back to everybody.
const CORNCOBYN_LOOK: Person = passerBy(SKIN.pale, ["short", HAIR.grey], "#b8a684", "#5a5046", { beard: true });
const MANNEQUIN_LOOK: Person = passerBy("#efe4d6", ["bald", HAIR.black], "#b8a0c8", "#b8a0c8", { skirt: "long", height: 1.04, build: 0.86 });
const STALLS: Block[] = [279, 284.5, 295.5, 301].map((x) => ({ x, z: 45.6, w: 1.4, d: 2.2 }));

const BRICKS = ["#b89c6c", "#a5865c", "#c2a878", "#94785a", "#ddd5c4", "#ad8f64"];
/** Anything tall enough that isn't a pub or a shop is a row of houses that nobody can afford. */
const gentrify = (buildings: Building[]) =>
  buildings.map((building, i) => (building.sign || building.h < 4 ? building : { ...building, h: 6.2, wall: BRICKS[i % BRICKS.length], roof: "#474b54", isTerrace: true }));
const ESTATE_AGENT = { colour: "#1f3f36", goods: "sale" } as const;

/** Down the side of his house, with whatever he has grown. */
const JAM_STALL: Block = { x: 339.5, z: 23.4, w: 1.4, d: 2.2 };
const PUB_FRONTS: Record<string, OpenPub> = {
  "islington-town-house": { wall: "#6a6f7a", sign: "The Islington Town House", front: { trim: "#26262c", accent: "#d8b45f", features: ["bigWindows", "hangingSign"] } },
  "tamil-crown": { wall: "#8a4632", sign: "The Tamil Crown", front: { trim: "#7a2f1a", accent: "#e8a23a", features: ["hangingSign", "plants", "blackboard"] } },
  "old-queens-head": { wall: "#e4ddcf", sign: "The Old Queen’s Head", front: { trim: "#3a2a3a", accent: "#c03a5a", features: ["porch", "baskets", "hangingSign"] } },
  baring: { wall: "#dfe3dc", sign: "The Baring", front: { trim: "#2f4a44", accent: "#e8e2d4", features: ["bigWindows", "plants"] } },
};

export const islington: District = {
  id: "islington",
  patches: ISLINGTON,
  ground: { minX: 240, maxX: 440, minZ: -40, maxZ: 190 },
  roads: {
    down: [{ minX: 268, maxX: 272, minZ: 5, maxZ: 92 }],
    across: [
      { minX: 230, maxX: 312, minZ: 70, maxZ: 73.5 },
      { minX: 272, maxX: 385, minZ: 28.5, maxZ: 32 },
    ],
  },
  // Nothing between him and the water on this side, either.
  gaps: [{ minX: 320, maxX: 386, minZ: 43, maxZ: 45 }],
  buildings: gentrify(build([
    ...Object.entries(PUB_FRONTS).map(([id, front]) => ({ ...area.pubs[id], w: 10, d: 8, ...front })),
    // Between here and King's Cross, with a way through at the bottom and another over the tunnel.
    ...[12, 23, 50, 61, 83].map((z) => ({ x: 235.6, z, w: 10, d: 10 })),
    // West of Upper Street, which is mostly estate agents.
    { x: 248, z: 21, w: 10, d: 8, sign: "Foxed Ones", shop: ESTATE_AGENT },
    { x: 260, z: 21, w: 10, d: 8, sign: "Bijou & Sons", shop: { ...ESTATE_AGENT, colour: "#7a2a4a" } },
    { x: 256, z: 50, w: 10, d: 7 },
    { x: 247.5, z: 83, w: 10, d: 8 },
    { x: 259, z: 83, w: 10, d: 8, sign: "Yeast of Eden", shop: { colour: "#c98a5a", goods: "bags" } },
    // East of it, either side of the market.
    { x: 279, z: 20, w: 8, d: 8 },
    { x: 301, z: 20, w: 9, d: 8 },
    ...eastwards([280, 291, 302], 40, 10, 8),
    ...eastwards([280, 291, 302], 57, 10, 12),
    { x: 291, z: 83, w: 8, d: 8 },
    { x: 302, z: 83, w: 10, d: 8 },
    // Along Essex Road.
    ...eastwards([323, 334, 345, 356], 20, 9, 8),
    { x: 381, z: 20, w: 8, d: 8 },
    // Over the water.
    ...eastwards([328, 339, 350, 361, 372, 383, 394], 55, 10, 7).map((plot, i) => ({ ...plot, h: LOW + (i % 2) * 0.4, wall: BRICK })),
    // All round the edge.
    ...eastwards([236, 247, 258, 269, 280, 291, 302, 313, 324, 335, 346, 357, 368, 379, 390], 0.5, 10, 8),
    ...[10, 21, 39].map((z) => ({ x: 390.6, z, w: 10, d: 10 })),
    ...[57.5, 68.5, 79.5, 90.5].map((z) => ({ x: 317.6, z, w: 10, d: 10 })),
    EAST_CAR_PARK,
    ...eastwards([259, 270, 281, 292, 303], 97, 10, 10).map((plot) => ({ ...plot, h: LOW })),
  ])),
  parks: [{ minX: KINGS_CROSS.maxX + 1, maxX: 266, minZ: 29, maxZ: 44 }],
  trees: [[241, 33], [249, 41], [257, 33], [263, 41], [327, 37], [351, 37], [364, 37]].map(([x, z]) => ({ x, z })),
  signs: [
    { id: "islington", x: 244, z: 67.6, label: "Welcome to Islington", verb: "Read" },
    { id: "tunnel-top", x: 236, z: 42, label: "The top of the tunnel", verb: "Read" },
    { id: "camden-passage", x: 276.8, z: 49.4, label: "Camden Passage", verb: "Read" },
    { id: "to-hackney", x: 381, z: 37, label: "Which way to Hackney", verb: "Read" },
  ],
  doors: Object.entries(PUB_FRONTS).map(([id, { sign = id }]) => ({ id, x: area.pubs[id].x, z: area.pubs[id].z + 5, label: sign, verb: "Go in" })),
  people: [MANNEQUIN, CORNCOBYN, FOREMAN],
  locals: [
    { ...MANNEQUIN, look: MANNEQUIN_LOOK },
    { ...CORNCOBYN, look: CORNCOBYN_LOOK },
  ],
  stalls: [...STALLS, JAM_STALL],
};
