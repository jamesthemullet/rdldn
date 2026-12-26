// Who is in Soho, where they walk and where they stand about. What they say is in SOHO_LINES in dialogue.ts.
import type { Town } from "./crowd";
import type { SohoLocal } from "./dialogue";
import { BLACK, DENIM, HAIR, PASSERS_BY, type Person, passerBy, SKIN, STANDER_PEOPLE } from "./people";

type Local = Person & { kind?: SohoLocal };
const as = (kind: SohoLocal, ...details: Parameters<typeof passerBy>): Local => ({ ...passerBy(...details), kind });
const PINK = "#f05aa8";
const HIGH_VIS = { over: { style: "hiVis", colour: "#d9f02a" }, holds: "clipboard" } as const;
const hen = (colour = PINK) => ({ over: { style: "sash", colour }, skirt: "short" }) as const;

const PEOPLE: Local[] = [
  as("drag", SKIN.dark, ["bald", HAIR.black], "#d92f8a", "#d92f8a", {
    headwear: { style: "wig", colour: "#f2d25a" },
    over: { style: "boa", colour: "#f7f2ff" },
    skirt: "long",
    height: 1.08,
  }),
  as("gay", SKIN.olive, ["short", HAIR.black], "#f4efe4", DENIM, { beard: true, build: 1.1, height: 1.04 }),
  as("theatre", SKIN.light, ["bob", HAIR.grey], "#3a2a4a", BLACK, { over: { style: "boa", colour: "#7a2f5a" }, glasses: true }),
  as("media", SKIN.pale, ["short", HAIR.brown], "#2f3a3a", "#c9b48a", { glasses: true, beard: true, holds: "phone" }),
  as("society", SKIN.pale, ["short", HAIR.white], "#5a6a5a", "#7a7466", { ...HIGH_VIS, old: true, glasses: true }),
  passerBy(SKIN.brown, ["long", HAIR.black], "#3f8a8a", BLACK, { height: 0.97 }),
  as("gay", SKIN.deep, ["short", "#f2d25a"], "#6a3ab0", BLACK, { height: 1.06, holds: "cocktail" }),
  as("hen", SKIN.light, ["long", HAIR.blonde], "#f7d0e4", PINK, hen("#ffffff")),
  passerBy(SKIN.dark, ["short", HAIR.black], "#c9a23a", DENIM, { glasses: true, build: 1.14 }),
  as("media", SKIN.brown, ["bun", HAIR.black], "#f4efe4", BLACK, { holds: "phone", height: 1.02 }),
  as("theatre", SKIN.dark, ["short", HAIR.grey], "#7a1f2b", BLACK, { headwear: { style: "beret", colour: "#26262c" }, height: 1.05 }),
  passerBy(SKIN.olive, ["bob", HAIR.brown], "#e07a4a", "#4a4a5a", { aid: "wheelchair" }),
  as("drag", SKIN.pale, ["bald", HAIR.black], "#2a6ad2", "#2a6ad2", {
    headwear: { style: "wig", colour: "#e0522f" },
    skirt: "short",
    height: 1.07,
    build: 1.15,
    holds: "fan",
  }),
  passerBy(SKIN.brown, ["short", HAIR.black], "#7a8a9a", "#3a3a42", { headwear: { style: "turban", colour: "#c23a5a" }, beard: true }),
  as("gay", SKIN.light, ["short", HAIR.ginger], "#2fb0a0", "#e8e2d4", { beard: true, height: 0.96 }),
  as("society", SKIN.light, ["bob", HAIR.white], "#8a7a9a", "#5a5a6a", { ...HIGH_VIS, skirt: "long", old: true }),
  passerBy(SKIN.deep, ["braids", HAIR.black], "#f08a5a", DENIM, { height: 1.03 }),
  as("media", SKIN.dark, ["bald", HAIR.black], "#26262c", "#5a5a5a", { glasses: true, holds: "phone", height: 1.08 }),
  as("theatre", SKIN.olive, ["long", HAIR.black], "#c23a3a", "#26262c", { over: { style: "boa", colour: "#26262c" }, skirt: "long" }),
  passerBy(SKIN.pale, ["bun", HAIR.brown], "#6ab0d8", BLACK, { build: 1.12 }),
  as("gay", SKIN.brown, ["short", HAIR.black], "#f05a7a", DENIM, { glasses: true, holds: "cocktail" }),
  passerBy(SKIN.dark, ["short", HAIR.grey], "#4a5a3a", "#5a4a3a", { old: true, aid: "stick" }),
  as("hen", SKIN.brown, ["bun", HAIR.black], "#f7d0e4", "#c23a8a", hen("#ffffff")),
  as("theatre", SKIN.pale, ["short", HAIR.blonde], "#e8c84a", "#5a2f5a", { headwear: { style: "beret", colour: "#c23a3a" }, height: 1.07, build: 0.9 }),
  passerBy(SKIN.brown, ["short", HAIR.black], "#8a9a5a", "#3a4a5a", { headwear: { style: "headscarf", colour: "#d8a03a" }, skirt: "long" }),
  as("media", SKIN.light, ["short", "#9ad0c0"], "#e8e2d4", "#6a7a4a", { holds: "phone", build: 0.9 }),
  as("gay", SKIN.dark, ["short", HAIR.black], "#f4efe4", "#e05a9a", { build: 1.2, height: 1.05 }),
  passerBy(SKIN.olive, ["short", HAIR.brown], "#4a6a9a", "#2f3a2f", { aid: "guideDog" }),
  as("society", SKIN.pale, ["bald", HAIR.grey], "#6a5a4a", "#4a4a4a", { ...HIGH_VIS, build: 1.2, height: 0.95 }),
  passerBy(SKIN.light, ["long", HAIR.ginger], "#8a4ab0", DENIM, { glasses: true }),
];

const STANDING: (Local & { x: number; z: number })[] = [
  // Welcoming everybody to Soho, by asking them to leave.
  { x: 89.4, z: 218, ...as("society", SKIN.pale, ["bun", HAIR.grey], "#7a8a7a", "#5a4a5a", { ...HIGH_VIS, skirt: "long", glasses: true }) },
  { x: 90.6, z: 218, ...as("society", SKIN.light, ["short", HAIR.grey], "#4a4a6a", "#6a6a5a", { ...HIGH_VIS, height: 1.05 }) },
  { x: 112, z: 253.4, ...as("hen", SKIN.pale, ["long", HAIR.brown], "#ffffff", "#ffffff", { ...hen(), headwear: { style: "veil", colour: "#ffffff" } }) },
  { x: 113.2, z: 253.4, ...as("hen", SKIN.deep, ["afro", HAIR.black], "#f7d0e4", PINK, { ...hen("#ffffff"), holds: "cocktail" }) },
  { x: 112.3, z: 255, ...as("hen", SKIN.olive, ["bob", HAIR.black], "#f7d0e4", "#d04a9a", { ...hen("#ffffff"), aid: "wheelchair" }) },
  { x: 113.8, z: 255, ...as("hen", SKIN.light, ["bun", HAIR.ginger], "#f7d0e4", "#e07ab8", { ...hen("#ffffff"), glasses: true, old: true }) },
  { x: 118.4, z: 254, ...as("society", SKIN.olive, ["short", HAIR.white], "#6a6a7a", "#5a4a3a", { ...HIGH_VIS, beard: true }) },
  { x: 119.6, z: 254, ...as("society", SKIN.pale, ["bob", HAIR.brown], "#9a8a6a", "#4a5a4a", { ...HIGH_VIS, height: 0.93 }) },
  {
    x: 101.6,
    z: 253.6,
    ...as("drag", SKIN.brown, ["bald", HAIR.black], "#8a3ad0", "#8a3ad0", {
      headwear: { style: "wig", colour: "#f05aa8" },
      over: { style: "boa", colour: "#f2d25a" },
      skirt: "long",
      height: 1.06,
      holds: "fan",
    }),
  },
  {
    x: 102.9,
    z: 253.6,
    ...as("drag", SKIN.olive, ["bald", HAIR.black], "#1fa87a", "#1fa87a", {
      headwear: { style: "wig", colour: "#26262c" },
      over: { style: "sash", colour: "#f2d25a" },
      skirt: "short",
      height: 1.08,
    }),
  },
  { x: 89.2, z: 255.6, ...as("gay", SKIN.pale, ["short", HAIR.grey], "#26262c", DENIM, { beard: true, build: 1.15, holds: "cocktail" }) },
  { x: 90.4, z: 255.6, ...as("gay", SKIN.brown, ["short", HAIR.black], "#f2b03a", "#f4efe4", { height: 1.02 }) },
  { x: 110, z: 306.8, ...as("theatre", SKIN.deep, ["bald", HAIR.black], "#4a2a6a", BLACK, { over: { style: "boa", colour: "#d8c23a" }, height: 1.07 }) },
  { x: 111.2, z: 306.8, ...as("theatre", SKIN.pale, ["long", HAIR.white], "#2f5a4a", "#3a2a3a", { skirt: "long", old: true }) },
  { x: 135.2, z: 226, ...as("media", SKIN.olive, ["bob", "#d05a4a"], "#5a5a62", BLACK, { holds: "phone", glasses: true }) },
  { x: 136.4, z: 226, ...as("media", SKIN.dark, ["short", HAIR.black], "#d8d0c0", "#3a4a6a", { holds: "phone", beard: true }) },
];

/** Nothing drives through here, so they have the whole street. */
const street = (middle: number, furthest: number, maxZ: number) =>
  ([1, -1] as const).map((side) => ({ middle, side, nearest: 0.6, furthest, minZ: 214, maxZ }));

export const SOHO_TOWN: Town = {
  // The narrow one in the middle is the busiest, as it should be.
  paths: [...street(68, 4, 306), ...street(96.25, 2.1, 288), ...street(127, 3.2, 306)],
  shareOut: [2, 0, 4, 3, 1, 5],
  people: PEOPLE,
  standing: STANDING,
  firstLook: PASSERS_BY.length + STANDER_PEOPLE.length,
};
/** In the order that their looks are counted. */
export const SOHO_LOOKS: Person[] = [...PEOPLE, ...STANDING];
