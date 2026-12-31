// People with a lot of followers and nowhere to be, wherever there's something nice to stand in front of.
// What they say is in dialogue.ts, and influencer-models.ts draws them.
import type { Block, Interactable, Point } from "./camden";
import { type Person, passerBy, SKIN } from "./people";

export type InfluencerId = "influencer-doorstep" | "influencer-hill" | "influencer-lunch";
type Shoot = Point & { id: InfluencerId; label: string; look: Person; friend: Person; prop: "light" | "lunch" | null };

const SKINS = [SKIN.light, SKIN.pale, SKIN.olive, SKIN.light, SKIN.brown];
const BLONDES = ["#f0d678", "#e8c85a", "#f7e6a8", "#d9b25c"];
const TOPS = ["#f79ac0", "#f4efe4", "#e95fa8", "#d8b8e8", "#f7c9d8", "#a8d8e8", "#ff7ab0"];
const SKIRTS = ["#f4efe4", "#e95fa8", "#f7b8d0", "#c9a0e0", "#26262c", "#f7e39a"];
/** They all follow each other, and it shows. The lists are different lengths, so that no two are quite the same. */
export const makeInfluencer = (i: number, extras: Partial<Person> = {}): Person =>
  passerBy(SKINS[i % SKINS.length], ["long", BLONDES[i % BLONDES.length]], TOPS[i % TOPS.length], SKIRTS[i % SKIRTS.length], { skirt: "short", build: 0.94, height: 0.97 + (i % 4) * 0.02, ...extras });
/** How far away whoever has to hold the phone stands. */
export const FRIEND_AWAY = 2.8;
export const SHOOTS: Shoot[] = [
  {
    // On the step of a pastel house in Notting Hill. It isn't theirs.
    id: "influencer-doorstep",
    x: -224,
    z: 268.8,
    label: "Somebody on a stranger’s doorstep",
    look: makeInfluencer(0, { headwear: { style: "sunHat", colour: "#f2dfa8" } }),
    friend: makeInfluencer(1, { holds: "phone" }),
    prop: "light",
  },
  {
    // In the way of the view from Primrose Hill.
    id: "influencer-hill",
    x: -66,
    z: -17,
    label: "Somebody in front of the view",
    look: makeInfluencer(2, { glasses: true }),
    friend: makeInfluencer(3, { holds: "phone" }),
    prop: null,
  },
  {
    // In Soho, with a dinner that nobody is allowed to eat.
    id: "influencer-lunch",
    x: 84,
    z: 288.4,
    label: "Somebody filming their lunch",
    look: makeInfluencer(4, { over: { style: "boa", colour: "#f79ac0" } }),
    friend: makeInfluencer(5, { holds: "phone", glasses: true }),
    prop: "lunch",
  },
];
export const isInfluencer = (id: string): id is InfluencerId => SHOOTS.some((shoot) => shoot.id === id);
export const INFLUENCERS: Interactable[] = SHOOTS.map(({ id, x, z, label }) => ({ id, x, z, label, verb: "Talk" }));
export const INFLUENCER_SOLIDS: Block[] = SHOOTS.flatMap(({ x, z, prop }) => [
  { x, z, w: 0.8, d: 0.8 },
  { x, z: z + FRIEND_AWAY, w: 0.8, d: 0.8 },
  ...(prop === "lunch" ? [{ x, z: z + 1.3, w: 1, d: 0.8 }] : []),
]);

/** Gets his crown in the back of it. Returns whether that's all of them, for the first time. */
export const photobomb = (bombed: Set<InfluencerId>, id: InfluencerId) => {
  if (bombed.has(id)) return false;
  bombed.add(id);
  return bombed.size === SHOOTS.length;
};
