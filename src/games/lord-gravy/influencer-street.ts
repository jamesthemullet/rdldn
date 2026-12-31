// The prettiest street in Notting Hill, which has somebody posing on every doorstep. There's no way down it without
// walking through all of their photos. What it says is in dialogue.ts, and influencer-models.ts draws them.
import type { Block, Interactable, Point } from "./camden";
import { BLACK, DENIM, HAIR, type Person, passerBy, SKIN } from "./people";

type Poser = Point & { look: Person; prop?: "light" | "bicycle" | "balloons" | "flowers" };
/** From the wall to whoever has the phone. It leaves no room to go round the back. */
export const STREET_FRIEND_AWAY = 3.1;
const STEP = 268.8;

/** One to a house, from west to east. Each has somebody taking the photo. */
export const POSERS: (Poser & { friend: Person })[] = [
  {
    x: -244,
    z: STEP,
    look: passerBy(SKIN.pale, ["long", HAIR.ginger], "#f4efe4", "#8ab0d0", { skirt: "long", headwear: { style: "beret", colour: "#d8604a" } }),
    friend: passerBy(SKIN.dark, ["short", HAIR.black], "#5a7a5a", DENIM, { holds: "phone", beard: true }),
    prop: "bicycle",
  },
  {
    x: -234,
    z: STEP,
    look: passerBy(SKIN.brown, ["bun", HAIR.black], "#e8c85a", "#f4efe4", { glasses: true, aid: "wheelchair" }),
    friend: passerBy(SKIN.light, ["bob", HAIR.blonde], "#33507a", BLACK, { holds: "phone" }),
    prop: "balloons",
  },
  {
    x: -195,
    z: STEP,
    look: passerBy(SKIN.dark, ["short", HAIR.black], "#c84a80", "#c84a80", { beard: true, glasses: true, height: 1.04 }),
    friend: passerBy(SKIN.olive, ["long", HAIR.brown], "#d8d0c0", DENIM, { holds: "phone", kit: ["backpack"] }),
    prop: "light",
  },
  {
    x: -185,
    z: STEP,
    look: passerBy(SKIN.light, ["bob", "#8ad0e0"], "#26262c", "#d8b8e8", { skirt: "short", holds: "cocktail" }),
    friend: passerBy(SKIN.brown, ["bald", HAIR.black], "#8a8a92", BLACK, { holds: "phone", old: true }),
    prop: "flowers",
  },
  {
    x: -174,
    z: STEP,
    look: passerBy(SKIN.olive, ["braids", HAIR.brown], "#3a8a9a", "#f4efe4", { headwear: { style: "sunHat", colour: "#f7c9d8" }, build: 1.12 }),
    friend: passerBy(SKIN.pale, ["short", HAIR.brown], "#e89a5a", DENIM, { holds: "phone", glasses: true }),
    prop: "bicycle",
  },
  {
    x: -164,
    z: STEP,
    look: passerBy(SKIN.deep, ["long", HAIR.black], "#f4efe4", "#f4efe4", { headwear: { style: "headscarf", colour: "#e8c85a" }, skirt: "long" }),
    friend: passerBy(SKIN.light, ["bun", HAIR.grey], "#6a4ab0", BLACK, { holds: "phone" }),
    prop: "light",
  },
];
/** Between the houses, with nobody to do it for them. */
export const SOLO_POSERS: Poser[] = [
  { x: -239, z: 268.3, look: passerBy(SKIN.deep, ["short", HAIR.blonde], "#8a4a8a", BLACK, { holds: "selfieStick" }) },
  { x: -229, z: 268.3, look: passerBy(SKIN.pale, ["braids", "#e08ab0"], "#5f9a4a", DENIM, { holds: "selfieStick", kit: ["camera"] }) },
  { x: -169, z: 268.3, look: passerBy(SKIN.brown, ["long", HAIR.brown], "#d8604a", "#c9b48a", { holds: "selfieStick", glasses: true }) },
];
/** He only popped out for some milk. */
export const RESIDENT: Interactable = { id: "pastel-resident", x: -190, z: 268.6, label: "A man who lives here", verb: "Talk" };
export const RESIDENT_LOOK: Person = passerBy(SKIN.pale, ["bald", HAIR.grey], "#7a3a4a", "#7a3a4a", { skirt: "long", beard: true, old: true });

/** Right back to the wall on both sides, or he could squeeze round behind them. */
export const POSER_SOLIDS: Block[] = [
  ...POSERS.flatMap(({ x, z }) => [
    { x, z: z - 0.5, w: 0.8, d: 1.8 },
    { x, z: z + STREET_FRIEND_AWAY + 0.5, w: 0.8, d: 1.8 },
  ]),
  ...[...SOLO_POSERS, RESIDENT].map(({ x, z }) => ({ x, z, w: 0.8, d: 0.8 })),
];

/** Which photo he has just walked into, if it's one he isn't in already. */
export const walkIntoShot = (ruined: Set<number>, { x, z }: Point): number | null => {
  const at = POSERS.findIndex((poser) => Math.abs(x - poser.x) < 0.6 && z > poser.z && z < poser.z + STREET_FRIEND_AWAY);
  if (at < 0 || ruined.has(at)) return null;
  ruined.add(at);
  return at;
};
