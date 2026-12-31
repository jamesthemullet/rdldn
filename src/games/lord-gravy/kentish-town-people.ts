// Who is in Kentish Town, trying to have an edge. What they say is in NORTH_LINES in dialogue.ts.
import type { Town } from "./crowd";
import type { NorthLocal } from "./dialogue";
import { PARK_LOOKS, PARK_TOWN } from "./park-people";
import { BLACK, DENIM, HAIR, type Person, passerBy, SKIN } from "./people";

type Local = Person & { kind?: NorthLocal };
const SKINS = Object.values(SKIN);
const HAIRS = Object.values(HAIR);
const TOPS = ["#6a8a7a", "#c9a05a", "#e8dcc8", "#8a4a5a", "#4a5a8a", "#d87a5a", "#9a8ab0", "#3a6a5a", "#c8c0b0", "#b04a3a", "#5a9ab0"];
/** Dark, but ironed. */
const NEARLY_BLACK = ["#26262c", "#2f2f3a", "#3a3a42", "#2a3036", "#3a2f36"];
const BEANIES = ["#d8a03a", "#c0503a", "#5a8a7a", "#e8e0d0"];
const STYLES = ["short", "bob", "long", "bun", "braids"] as const;
const EXTRAS: Partial<Person>[] = [
  { kit: ["backpack"] },
  { old: true, aid: "stick" },
  { headwear: { style: "headscarf", colour: "#6a8a7a" }, skirt: "long" },
  { aid: "wheelchair" },
  { glasses: true, build: 1.12 },
  { headwear: { style: "turban", colour: "#4a5a8a" }, beard: true },
  { aid: "whiteCane" },
];
/** The lists are all different lengths, so that no two of them match. */
const makeLocal = (kind: NorthLocal | null, i: number): Local => {
  const skin = SKINS[(i * 5 + 4) % SKINS.length];
  const hair = HAIRS[(i * 3 + 1) % HAIRS.length];
  const height = 0.92 + ((i * 4) % 9) * 0.02;
  const style = STYLES[(i * 2 + 1) % STYLES.length];
  if (!kind) return passerBy(skin, [style, hair], TOPS[(i * 3) % TOPS.length], i % 2 === 0 ? DENIM : BLACK, { height, ...EXTRAS[i % EXTRAS.length] });
  return {
    ...passerBy(skin, [style, hair], NEARLY_BLACK[i % NEARLY_BLACK.length], BLACK, {
      height,
      glasses: i % 2 === 0,
      beard: i % 3 === 0,
      headwear: { style: "woolly", colour: BEANIES[i % BEANIES.length] },
      holds: i % 3 === 1 ? "phone" : undefined,
    }),
    kind,
  };
};
const at = (x: number, z: number, i: number) => ({ x, z, ...makeLocal("edgeless", i) });

/** From Trading Standards. */
export const STANDARDS_LOOKS: Person[] = [
  passerBy(SKIN.dark, ["bun", HAIR.black], "#3a4a5a", BLACK, { holds: "clipboard", glasses: true, over: { style: "hiVis", colour: "#d8e83a" } }),
  passerBy(SKIN.pale, ["bald", HAIR.grey], "#5a5a62", "#3a3a46", { holds: "clipboard", over: { style: "hiVis", colour: "#d8e83a" }, height: 1.06 }),
];
export const NO_EDGE_LOOK: Person = passerBy(SKIN.pale, ["short", HAIR.brown], "#26262c", "#c9b48a", { glasses: true, headwear: { style: "woolly", colour: "#d8a03a" }, kit: ["bumbag"] });
/** In pairs, who are talking to each other. */
export const KENTISH_STANDING = [at(47, -47, 40), at(48.2, -47, 41), at(84.4, -57, 42), at(85.6, -57, 43)];
const KINDS: (NorthLocal | null)[] = ["edgeless", null, "edgeless", "edgeless", null];
/** Up and down Kentish Town Road. */
export const KENTISH_ROAD: Town = {
  paths: ([1, -1] as const).map((side) => ({ middle: 67, side, nearest: 2.4, furthest: 4.2, minZ: -67, maxZ: -15 })),
  shareOut: [0, 1],
  people: Array.from({ length: 14 }, (_, i) => makeLocal(KINDS[i % KINDS.length], i)),
  standing: KENTISH_STANDING,
  firstLook: PARK_TOWN.firstLook + PARK_LOOKS.length,
};
/** In the order that their looks are counted. */
export const NORTH_LOOKS: Person[] = [...(KENTISH_ROAD.people as Local[]), ...KENTISH_STANDING];
