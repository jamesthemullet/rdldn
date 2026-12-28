// The few people on the way from Camden to Soho. There are fewer than in either, because there's nothing to queue for.
import type { Town } from "./crowd";
import { FIRST_JOGGER, JOGGER_LOOKS } from "./kings-cross-people";
import { BLACK, DENIM, HAIR, type Person, passerBy, SKIN } from "./people";

const SKINS = Object.values(SKIN);
const HAIRS = Object.values(HAIR);
const TOPS = ["#4a6a8a", "#c9863a", "#7a4a6a", "#e0d6c0", "#4f7a5a", "#a83a3a", "#8a8a92", "#d8b84a", "#3a4a7a", "#c98aa0", "#5a4a3a"];
const STYLES = ["short", "long", "bob", "bun", "braids"] as const;
const EXTRAS: Partial<Person>[] = [
  { kit: ["backpack"] },
  { holds: "phone" },
  { old: true, aid: "stick" },
  { glasses: true, build: 1.12 },
  { headwear: { style: "headscarf", colour: "#7a4a6a" }, skirt: "long" },
  { beard: true, headwear: { style: "beanie", colour: "#a83a3a" } },
  { aid: "wheelchair" },
];
/** The lists are all different lengths, so that no two of them match. */
const makeLocal = (i: number): Person =>
  passerBy(SKINS[(i * 5 + 2) % SKINS.length], [STYLES[(i * 2) % STYLES.length], HAIRS[(i + 1) % HAIRS.length]], TOPS[(i * 4) % TOPS.length], i % 3 === 0 ? BLACK : DENIM, {
    height: 0.93 + ((i * 4) % 9) * 0.02,
    ...EXTRAS[i % EXTRAS.length],
  });
const makeLocals = (from: number, count: number) => Array.from({ length: count }, (_, i) => makeLocal(from + i));

const UPPER = { middle: 0, nearest: 2.4, furthest: 5 };
const LOWER = { middle: 75, nearest: 2.6, minZ: 160, maxZ: 200 };
/** Down from Camden, and down Tottenham Court Road. The west side goes round the cats and the hole. */
export const HAMPSTEAD_TOWN: Town = {
  paths: [
    { ...UPPER, side: 1, minZ: 43, maxZ: 141 },
    { ...UPPER, side: -1, minZ: 62, maxZ: 93 },
    { ...UPPER, side: -1, minZ: 106, maxZ: 141 },
    { ...LOWER, side: -1, furthest: 5 },
    { ...LOWER, side: 1, furthest: 4 },
  ],
  shareOut: [0, 3, 1, 0, 4, 2, 0],
  people: makeLocals(0, 14),
  standing: [],
  firstLook: FIRST_JOGGER + JOGGER_LOOKS.length,
};
/** The bit in between, which goes east. See createAcross. */
export const HAMPSTEAD_BEND: Town = {
  paths: ([1, -1] as const).map((side) => ({ middle: 150, side, nearest: 2.6, furthest: 5, minZ: 10, maxZ: 68 })),
  shareOut: [0, 1],
  people: makeLocals(14, 5),
  standing: [],
  firstLook: HAMPSTEAD_TOWN.firstLook + HAMPSTEAD_TOWN.people.length,
};
/** In the order that their looks are counted. */
export const HAMPSTEAD_LOOKS: Person[] = makeLocals(0, HAMPSTEAD_TOWN.people.length + HAMPSTEAD_BEND.people.length);
