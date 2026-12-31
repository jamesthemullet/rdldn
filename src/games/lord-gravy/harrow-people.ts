// Who is in Harrow on the Hill, not being in London. What they say is in HILL_LINES in dialogue.ts.
import type { Town } from "./crowd";
import type { HillLocal } from "./dialogue";
import { KENTISH_ROAD, NORTH_LOOKS } from "./kentish-town-people";
import { BLACK, DENIM, HAIR, type Person, passerBy, SKIN } from "./people";

type Local = Person & { kind?: HillLocal };
/** About half of Harrow is Indian, in real life and here. */
export const INDIAN_SKINS = [SKIN.brown, SKIN.olive];
const SKINS = Object.values(SKIN).filter((skin) => !INDIAN_SKINS.includes(skin));
const HAIRS = Object.values(HAIR);
const TWEEDS = ["#7a6a48", "#5a6a48", "#8a7a5a", "#6a5a4a", "#4f5f4a"];
const TOPS = ["#5a9ab0", "#d8a03a", "#b04a5a", "#e8dcc8", "#6a5a9a", "#3a7a6a", "#c97a4a"];
const STYLES = ["short", "bun", "bob", "long"] as const;
const EXTRAS: Partial<Person>[] = [
  { kit: ["backpack"] },
  { headwear: { style: "headscarf", colour: "#8a4a7a" }, skirt: "long" },
  { aid: "wheelchair" },
  { glasses: true, build: 1.12 },
  { old: true, aid: "stick" },
];
/** Mostly in what anybody else would wear on a Sunday. */
const INDIAN_EXTRAS: Partial<Person>[] = [
  { kit: ["backpack"] },
  // A sari.
  { top: "#c2307a", bottom: "#c2307a", skirt: "long", over: { style: "sash", colour: "#e8b83a" } },
  { glasses: true, holds: "phone" },
  { headwear: { style: "turban", colour: "#c9702a" }, beard: true },
  // A kurta.
  { top: "#e8dcc0", bottom: "#f4efe4", old: true, aid: "stick" },
  { top: "#1f7a6a", bottom: "#1f7a6a", skirt: "long", over: { style: "sash", colour: "#d8506a" } },
  { build: 1.12 },
];
const INDIAN_HAIRS = [HAIR.black, HAIR.black, HAIR.grey];
const isIndian = (i: number) => i % 2 === 0;
/** The lists are all different lengths, so that no two of them match. */
const makeLocal = (kind: HillLocal | null, i: number): Local => {
  const nth = Math.floor(i / 2);
  const skin = isIndian(i) ? INDIAN_SKINS[nth % INDIAN_SKINS.length] : SKINS[nth % SKINS.length];
  const hair = isIndian(i) ? INDIAN_HAIRS[nth % INDIAN_HAIRS.length] : HAIRS[(i * 3 + 2) % HAIRS.length];
  const height = 0.93 + ((i * 4) % 9) * 0.02;
  const style = STYLES[(i * 3 + 1) % STYLES.length];
  if (!kind) return passerBy(skin, [style, hair], TOPS[(i * 3) % TOPS.length], i % 2 === 0 ? DENIM : BLACK, { height, ...(isIndian(i) ? INDIAN_EXTRAS[nth % INDIAN_EXTRAS.length] : EXTRAS[nth % EXTRAS.length]) });
  return {
    ...passerBy(skin, [style, hair], TWEEDS[i % TWEEDS.length], i % 2 === 0 ? "#5a4a3a" : "#3a4a3a", {
      height,
      glasses: i % 3 === 0,
      headwear: i % 3 === 0 ? { style: "cap", colour: TWEEDS[(i + 2) % TWEEDS.length] } : undefined,
      holds: i % 4 === 1 ? "clipboard" : undefined,
    }),
    kind,
  };
};
const at = (x: number, z: number, i: number) => ({ x, z, ...makeLocal("villager", i) });

/** Up at the school, where the hats are straw and there's no asking why. */
const makePupil = (x: number, z: number, i: number): Local & { x: number; z: number } => ({
  x,
  z,
  ...passerBy([SKIN.brown, SKIN.pale][i], ["short", [HAIR.black, HAIR.ginger][i]], "#24344f", "#8a8d94", { height: 0.86 + i * 0.03, headwear: { style: "sunHat", colour: "#ecd9a0" } }),
  kind: "pupil",
});

/** On the border, which he drew himself. */
export const BORDER_LOOK: Person = passerBy(SKIN.pale, ["short", HAIR.grey], "#4f5f4a", "#5a4a3a", { old: true, glasses: true, headwear: { style: "cap", colour: "#7a6a48" }, holds: "clipboard", over: { style: "sash", colour: "#8c1c13" } });
/** In pairs, who are talking to each other. */
const HARROW_STANDING = [at(-430.6, -156, 40), at(-429.4, -156, 41), makePupil(-398.4, -147.4, 0), makePupil(-397.2, -147.4, 1)];
/** In the same order as the paths, so that the tweed is all in the village. */
const KINDS: (HillLocal | null)[] = [null, null, "villager", "villager"];
/** Up and down the road. */
export const HARROW_HIGH_STREET: Town = {
  // Both sides of the road from the station through the suburbs, then both sides of the village.
  paths: [[-292, -232], [-222, -116]].flatMap(([minZ, maxZ]) => ([1, -1] as const).map((side) => ({ middle: -406, side, nearest: 2.4, furthest: 4.2, minZ, maxZ }))),
  shareOut: [0, 1, 2, 3],
  people: Array.from({ length: 16 }, (_, i) => makeLocal(KINDS[i % KINDS.length], i)),
  standing: HARROW_STANDING,
  firstLook: KENTISH_ROAD.firstLook + NORTH_LOOKS.length,
};
/** In the order that their looks are counted. */
export const HILL_LOOKS: Person[] = [...(HARROW_HIGH_STREET.people as Local[]), ...HARROW_STANDING];
