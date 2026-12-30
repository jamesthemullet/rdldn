// Who is in Regent's Park and on Baker Street. Nobody in particular: the locals come with the rest of Westminster.
import type { Town } from "./crowd";
import { HAMPSTEAD_BEND } from "./hampstead-people";
import { BLACK, DENIM, HAIR, type Person, passerBy, SKIN } from "./people";

const SKINS = Object.values(SKIN);
const HAIRS = Object.values(HAIR);
const TOPS = ["#e8c85a", "#5a8ab0", "#f4efe4", "#b0503a", "#6a9a5a", "#c87aa0", "#3a3a5a", "#d88a3a", "#7ab0a8", "#8a5a8a", "#a8a8b0", "#2f5a4a", "#e09a9a"];
const STYLES = ["bob", "short", "braids", "long", "bun"] as const;
const EXTRAS: Partial<Person>[] = [
  { kit: ["camera", "backpack"] },
  { headwear: { style: "sunHat", colour: "#e8d8a8" } },
  { holds: "map", kit: ["bumbag"] },
  { old: true, aid: "stick", glasses: true },
  { aid: "wheelchair" },
  { headwear: { style: "headscarf", colour: "#5a8ab0" }, skirt: "long" },
  { build: 1.15, beard: true },
];
/** The lists are all different lengths, so that no two of them match. */
const makeLocal = (i: number): Person =>
  passerBy(SKINS[(i * 5 + 3) % SKINS.length], [STYLES[(i * 3) % STYLES.length], HAIRS[(i + 2) % HAIRS.length]], TOPS[(i * 5) % TOPS.length], i % 3 === 1 ? BLACK : DENIM, {
    height: 0.92 + ((i * 5) % 9) * 0.02,
    ...EXTRAS[i % EXTRAS.length],
  });

export const PARK_TOWN: Town = {
  paths: [
    ...([1, -1] as const).map((side) => ({ middle: -58, side, nearest: 0.3, furthest: 1.8, minZ: 38, maxZ: 115 })),
    { middle: -43, side: -1, nearest: 2.4, furthest: 4, minZ: 123, maxZ: 156 },
    { middle: -43, side: 1, nearest: 2.4, furthest: 4, minZ: 123, maxZ: 156 },
  ],
  shareOut: [0, 1, 2, 1, 0, 3],
  people: Array.from({ length: 18 }, (_, i) => makeLocal(i)),
  standing: [],
  firstLook: HAMPSTEAD_BEND.firstLook + HAMPSTEAD_BEND.people.length,
};
export const PARK_LOOKS: Person[] = PARK_TOWN.people as Person[];
