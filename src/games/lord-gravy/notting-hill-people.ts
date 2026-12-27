// Who is on Oxford Street, in Hyde Park and in Notting Hill. What they say is in WEST_LINES in dialogue.ts.
import type { Town } from "./crowd";
import type { WestLocal } from "./dialogue";
import { BLACK, DENIM, HAIR, type Person, passerBy, SKIN } from "./people";
import { FIRST_MARCHER, MARCHER_LOOKS } from "./soho-people";

type Local = Person & { kind?: WestLocal };
const SKINS = Object.values(SKIN);
const HAIRS = Object.values(HAIR);
const TOPS = ["#d8604a", "#3a8a9a", "#e8c85a", "#6a4ab0", "#f4efe4", "#4a8a4a", "#c84a80", "#33507a", "#e89a5a", "#8a8a92", "#2a2a30"];
const BOTTOMS = [DENIM, "#c9b48a", BLACK, "#5a5a6a", "#7a5a40"];
const STYLES = ["long", "short", "bob", "bun", "braids"] as const;
const EXTRAS: Partial<Person>[] = [
  { glasses: true },
  { aid: "wheelchair" },
  { headwear: { style: "headscarf", colour: "#3a8a9a" }, skirt: "long" },
  { build: 1.15 },
  { old: true, aid: "stick" },
  { aid: "whiteCane" },
  { skirt: "short" },
  { headwear: { style: "turban", colour: "#c84a80" }, beard: true },
];

/** The lists are all different lengths, so that no two of them match. */
const makeLocal = (kind: WestLocal | null, i: number): Local => {
  const skin = SKINS[(i * 5 + 2) % SKINS.length];
  const hair = HAIRS[(i * 2 + 1) % HAIRS.length];
  const top = TOPS[(i * 4) % TOPS.length];
  const bottom = BOTTOMS[(i * 3) % BOTTOMS.length];
  const height = 0.93 + ((i * 3) % 8) * 0.02;
  const style = STYLES[i % STYLES.length];
  if (kind === "tourist") {
    return { ...passerBy(skin, [style, hair], top, bottom, { headwear: { style: "cap", colour: TOPS[(i + 3) % TOPS.length] }, holds: "phone", glasses: i % 2 === 0, height }), kind };
  }
  if (kind === "vintage") {
    return { ...passerBy(skin, [style, hair], top, "#7a5a40", { headwear: { style: "beret", colour: TOPS[(i + 5) % TOPS.length] }, glasses: true, skirt: i % 2 === 0 ? "long" : undefined, height }), kind };
  }
  if (kind === "barnaby") {
    return { ...passerBy(skin, ["long", hair], top, "#c9b48a", { over: { style: "boa", colour: TOPS[(i + 6) % TOPS.length] }, beard: i % 3 > 0, holds: i % 2 === 0 ? "cocktail" : undefined, height: height + 0.05 }), kind };
  }
  return passerBy(skin, [style, hair], top, bottom, { height, ...EXTRAS[i % EXTRAS.length] });
};
const cast = (kinds: (WestLocal | null)[], from: number, count: number) => Array.from({ length: count }, (_, i) => makeLocal(kinds[i % kinds.length], from + i));

const at = (x: number, z: number, kind: WestLocal | null, i: number) => ({ x, z, ...makeLocal(kind, i) });
/** In pairs, who are talking to each other. */
export const WEST_STANDING = [
  // At Speakers' Corner: somebody with a lot to say, and somebody who came for the pigeons.
  { ...at(-66, 307, null, 70), holds: "placard" as const },
  at(-67.4, 307, null, 71),
  // The man with the broken lamp, and somebody who is actually thinking about it.
  at(-200.2, 254.4, "vintage", 73),
  at(-200.2, 255.6, "vintage", 74),
  at(-216.4, 270.6, "tourist", 75),
  at(-217.6, 270.6, "tourist", 76),
  at(-192, 294.4, "barnaby", 77),
  at(-190.8, 294.4, "barnaby", 78),
  at(-108, 314.4, null, 79),
  at(-106.8, 314.4, null, 80),
];

export const PORTOBELLO: Town = {
  paths: ([1, -1] as const).map((side) => ({ middle: -204, side, nearest: 0.4, furthest: 2.2, minZ: 213, maxZ: 293 })),
  shareOut: [0, 1],
  people: cast(["tourist", null, "vintage", "barnaby", "tourist", null], 0, 28),
  standing: WEST_STANDING,
  firstLook: FIRST_MARCHER + MARCHER_LOOKS.length,
};
/** Both pavements, clear of the buses. See createAcross. */
export const OXFORD_STREET: Town = {
  paths: ([1, -1] as const).map((side) => ({ middle: 211.5, side, nearest: 2.7, furthest: 4.5, minZ: -58, maxZ: 36 })),
  shareOut: [0, 1, 0],
  people: cast([null, "tourist", null, null], 28, 20),
  standing: [],
  firstLook: PORTOBELLO.firstLook + PORTOBELLO.people.length + WEST_STANDING.length,
};
/** In the order that their looks are counted. */
export const WEST_LOOKS: Person[] = [...(PORTOBELLO.people as Local[]), ...WEST_STANDING, ...(OXFORD_STREET.people as Local[])];
