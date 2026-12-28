// Who is in King's Cross and Islington, and who is running at him along the canal. What they say is in EAST_LINES in dialogue.ts.
import type { Town } from "./crowd";
import type { EastLocal } from "./dialogue";
import { OXFORD_STREET } from "./notting-hill-people";
import { BLACK, DENIM, HAIR, type Person, passerBy, SKIN } from "./people";

type Local = Person & { kind?: EastLocal };
const SKINS = Object.values(SKIN);
const HAIRS = Object.values(HAIR);
const SHIRTS = ["#dfe6ee", "#aac4de", "#f4efe4", "#c9b0d8", "#8aa0b8", "#e8c8c8", "#3f4a5a"];
const SUITS = ["#26262c", "#3a4358", "#5a5a62", "#4a3a32"];
const TOPS = ["#7a8a4a", "#c98a5a", "#e8dcc0", "#5a7a8a", "#a85a4a", "#d8b45f", "#6a5a7a", "#8ab0a0", "#c86a80", "#3a5a4a", "#e0a0a0"];
/** Whatever is easiest to find again after four of them. */
const BRUNCH = ["#ff5aa0", "#e8c23a", "#3ab0a0", "#d84a3a", "#a05ad0"];
const STYLES = ["short", "bob", "long", "bun", "braids"] as const;
const EXTRAS: Partial<Person>[] = [
  { glasses: true },
  { aid: "wheelchair" },
  { headwear: { style: "headscarf", colour: "#5a7a8a" }, skirt: "long" },
  { old: true, aid: "stick" },
  { build: 1.15 },
  { aid: "whiteCane" },
  { headwear: { style: "turban", colour: "#a85a4a" }, beard: true },
];

/** The lists are all different lengths, so that no two of them match. */
const makeLocal = (kind: EastLocal | null, i: number): Local => {
  const skin = SKINS[(i * 5 + 1) % SKINS.length];
  const hair = HAIRS[(i * 2 + 3) % HAIRS.length];
  const style = STYLES[(i * 3) % STYLES.length];
  const height = 0.92 + ((i * 5) % 9) * 0.02;
  if (kind === "commuter") {
    return { ...passerBy(skin, [style, hair], SHIRTS[i % SHIRTS.length], SUITS[(i * 3) % SUITS.length], { kit: [i % 2 === 0 ? "suitcase" : "backpack"], holds: "phone", height }), kind };
  }
  if (kind === "sourdough") {
    return { ...passerBy(skin, [style, hair], TOPS[(i * 4) % TOPS.length], "#c9b48a", { glasses: i % 2 === 0, beard: i % 3 === 0, headwear: i % 2 === 0 ? { style: "beret", colour: TOPS[(i + 5) % TOPS.length] } : undefined, height }), kind };
  }
  if (kind === "brunch") {
    return { ...passerBy(skin, [style, hair], BRUNCH[i % BRUNCH.length], BLACK, { holds: "cocktail", skirt: i % 2 === 0 ? "short" : undefined, height }), kind };
  }
  return passerBy(skin, [style, hair], TOPS[(i * 3 + 1) % TOPS.length], i % 2 === 0 ? DENIM : BLACK, { height, ...EXTRAS[i % EXTRAS.length] });
};
const cast = (kinds: (EastLocal | null)[], from: number, count: number) => Array.from({ length: count }, (_, i) => makeLocal(kinds[i % kinds.length], from + i));
const at = (x: number, z: number, kind: EastLocal | null, i: number) => ({ x, z, ...makeLocal(kind, i) });

/** In pairs, who are arguing with each other. */
export const KINGS_CROSS_STANDING = [
  at(150.4, 23, "sourdough", 60),
  at(151.6, 23, "sourdough", 61),
  at(213.4, 47.4, "sourdough", 62),
  at(214.6, 47.4, "sourdough", 63),
  at(182.4, 114.4, "commuter", 64),
  at(183.6, 114.4, "commuter", 65),
];
/** Up and down York Way, over the canal. */
export const YORK_WAY: Town = {
  paths: ([1, -1] as const).map((side) => ({ middle: 173.5, side, nearest: 0.4, furthest: 2.9, minZ: 9, maxZ: 90 })),
  shareOut: [0, 1],
  people: cast(["sourdough", null, "commuter", null, "sourdough"], 0, 18),
  standing: KINGS_CROSS_STANDING,
  firstLook: OXFORD_STREET.firstLook + OXFORD_STREET.people.length,
};
/** Both pavements outside the stations. See createAcross. */
export const EUSTON_ROAD: Town = {
  paths: ([1, -1] as const).map((side) => ({ middle: 96, side, nearest: 2.7, furthest: 4.4, minZ: 143, maxZ: 227 })),
  shareOut: [1, 0, 1],
  people: cast(["commuter", "commuter", null], 18, 20),
  standing: [],
  firstLook: YORK_WAY.firstLook + YORK_WAY.people.length + KINGS_CROSS_STANDING.length,
};
/** The same, in Islington. */
export const ISLINGTON_STANDING = [
  at(249.4, 36.6, "sourdough", 70),
  at(250.6, 36.6, "sourdough", 71),
  at(304.6, 47.6, "brunch", 72),
  at(305.8, 47.6, "brunch", 73),
  at(334.4, 41.4, "sourdough", 74),
  at(335.6, 41.4, "sourdough", 75),
];
/** Up and down it, past the estate agents. */
export const UPPER_STREET: Town = {
  paths: ([1, -1] as const).map((side) => ({ middle: 270, side, nearest: 2.1, furthest: 3.6, minZ: 9, maxZ: 88 })),
  shareOut: [0, 1],
  people: cast(["sourdough", "brunch", null, "sourdough", null], 38, 16),
  standing: ISLINGTON_STANDING,
  firstLook: EUSTON_ROAD.firstLook + EUSTON_ROAD.people.length,
};
/** Out to The Baring. See createAcross. */
export const ESSEX_ROAD: Town = {
  paths: ([1, -1] as const).map((side) => ({ middle: 30.25, side, nearest: 2.1, furthest: 3.4, minZ: 278, maxZ: 382 })),
  shareOut: [1, 0, 1],
  people: cast([null, "sourdough", "brunch", null], 80, 16),
  standing: [],
  firstLook: UPPER_STREET.firstLook + UPPER_STREET.people.length + ISLINGTON_STANDING.length,
};
/** Everything new, and all of it bought on the second of January. */
const NEW_KIT = ["#4affea", "#ffd02a", "#b06aff", "#ff6a6a", "#6aff7a", "#ff9ad0", "#5aa0ff"];
const RESOLUTIONS = NEW_KIT.map((top, i) =>
  passerBy(SKINS[(i * 3) % SKINS.length], [STYLES[i % STYLES.length], HAIRS[(i * 2) % HAIRS.length]], top, NEW_KIT[(i + 3) % NEW_KIT.length], { build: 1.05 + (i % 3) * 0.08, height: 0.95 + (i % 4) * 0.03, holds: i % 2 === 0 ? "phone" : undefined })
);
/** Dressed to be seen, and to be heard about. The last few only come out in January. */
export const JOGGER_LOOKS: Person[] = [
  passerBy(SKIN.pale, ["short", HAIR.brown], "#d8ff3a", "#26262c", { build: 0.9, height: 1.05, glasses: true }),
  passerBy(SKIN.brown, ["bun", HAIR.black], "#ff4a9a", "#3a2a6a", { build: 0.9 }),
  passerBy(SKIN.deep, ["bald", HAIR.black], "#ff7a2a", "#26262c", { build: 0.95, height: 1.08 }),
  passerBy(SKIN.light, ["long", HAIR.blonde], "#3affd0", "#26262c", { build: 0.88, headwear: { style: "cap", colour: "#ffffff" } }),
  passerBy(SKIN.olive, ["short", HAIR.grey], "#ff3a3a", "#5a5a62", { build: 0.92, old: true, beard: true }),
  ...RESOLUTIONS,
];
export const FIRST_JOGGER = ESSEX_ROAD.firstLook + ESSEX_ROAD.people.length;
/** In the order that their looks are counted. */
export const EAST_LOOKS: Person[] = [...(YORK_WAY.people as Local[]), ...KINGS_CROSS_STANDING, ...(EUSTON_ROAD.people as Local[]), ...(UPPER_STREET.people as Local[]), ...ISLINGTON_STANDING, ...(ESSEX_ROAD.people as Local[]), ...JOGGER_LOOKS];
