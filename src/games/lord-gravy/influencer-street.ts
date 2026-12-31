// The prettiest street in Notting Hill, which has somebody posing on every doorstep. There's no way down it without
// walking through all of their photos. What it says is in dialogue.ts, and influencer-models.ts draws them.
import type { Block, Interactable, Point } from "./camden";
import { makeInfluencer } from "./influencers";
import { HAIR, type Person, passerBy, SKIN } from "./people";

type Poser = Point & { look: Person; prop?: "light" | "bicycle" | "balloons" | "flowers" };
/** From the wall to whoever has the phone. It leaves no room to go round the back. */
export const STREET_FRIEND_AWAY = 3.1;
const STEP = 268.8;

/** One to a house, from west to east. Each has somebody taking the photo. */
export const POSERS: (Poser & { friend: Person })[] = [
  {
    x: -244,
    z: STEP,
    look: makeInfluencer(6, { headwear: { style: "beret", colour: "#e95fa8" } }),
    friend: makeInfluencer(7, { holds: "phone" }),
    prop: "bicycle",
  },
  {
    x: -234,
    z: STEP,
    look: makeInfluencer(8, { glasses: true, aid: "wheelchair" }),
    friend: makeInfluencer(9, { holds: "phone" }),
    prop: "balloons",
  },
  {
    x: -195,
    z: STEP,
    look: makeInfluencer(10, { over: { style: "boa", colour: "#f4efe4" } }),
    friend: makeInfluencer(11, { holds: "phone", glasses: true }),
    prop: "light",
  },
  {
    x: -185,
    z: STEP,
    look: makeInfluencer(12, { holds: "cocktail" }),
    friend: makeInfluencer(13, { holds: "phone" }),
    prop: "flowers",
  },
  {
    x: -174,
    z: STEP,
    look: makeInfluencer(14, { headwear: { style: "sunHat", colour: "#f7c9d8" } }),
    friend: makeInfluencer(15, { holds: "phone" }),
    prop: "bicycle",
  },
  {
    x: -164,
    z: STEP,
    look: makeInfluencer(16, { over: { style: "sash", colour: "#f79ac0" } }),
    friend: makeInfluencer(17, { holds: "phone" }),
    prop: "light",
  },
];
/** Between the houses, with nobody to do it for them. */
export const SOLO_POSERS: Poser[] = [
  { x: -239, z: 268.3, look: makeInfluencer(18, { holds: "selfieStick" }) },
  { x: -229, z: 268.3, look: makeInfluencer(19, { holds: "selfieStick", glasses: true }) },
  { x: -169, z: 268.3, look: makeInfluencer(20, { holds: "selfieStick" }) },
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
