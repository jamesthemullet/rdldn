// People with a lot of followers and nowhere to be, wherever there's something nice to stand in front of.
// What they say is in dialogue.ts, and influencer-models.ts draws them.
import type { Block, Interactable, Point } from "./camden";
import { BLACK, HAIR, type Person, passerBy, SKIN } from "./people";

export type InfluencerId = "influencer-doorstep" | "influencer-hill" | "influencer-lunch";
type Shoot = Point & { id: InfluencerId; label: string; look: Person; friend: Person; prop: "light" | "lunch" | null };

/** How far away whoever has to hold the phone stands. */
export const FRIEND_AWAY = 2.8;
export const SHOOTS: Shoot[] = [
  {
    // On the step of a pastel house in Notting Hill. It isn't theirs.
    id: "influencer-doorstep",
    x: -224,
    z: 268.8,
    label: "Somebody on a stranger’s doorstep",
    look: passerBy(SKIN.olive, ["long", HAIR.blonde], "#f7c9d8", "#f4efe4", { skirt: "long", headwear: { style: "sunHat", colour: "#f2dfa8" } }),
    friend: passerBy(SKIN.brown, ["short", HAIR.black], "#8a8a92", BLACK, { holds: "phone", kit: ["backpack"] }),
    prop: "light",
  },
  {
    // In the way of the view from Primrose Hill.
    id: "influencer-hill",
    x: -66,
    z: -17,
    label: "Somebody in front of the view",
    look: passerBy(SKIN.deep, ["braids", HAIR.black], "#e8743a", "#e8743a", { glasses: true, height: 1.03 }),
    friend: passerBy(SKIN.pale, ["bun", HAIR.ginger], "#4a5a8a", BLACK, { holds: "phone", old: true }),
    prop: null,
  },
  {
    // In Soho, with a dinner that nobody is allowed to eat.
    id: "influencer-lunch",
    x: 84,
    z: 288.4,
    label: "Somebody filming their lunch",
    look: passerBy(SKIN.light, ["short", "#e08ab0"], "#26262c", "#c9b48a", { beard: true, over: { style: "boa", colour: "#8ad0c0" } }),
    friend: passerBy(SKIN.dark, ["bob", HAIR.brown], "#d8c23a", BLACK, { holds: "phone", glasses: true }),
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
