// Going into a pub: talk to people, order at the bar, sit down and eat.
import type { Block, Interactable, Point } from "./camden";
import { GYM, SHOP } from "./mission";
import { PUBS } from "./pubs";
import { BAR, DOORMAT, ROOM_SOLIDS, type RoomWalker, TABLES, walkInRoom } from "./room";
import { type Input, nearestInReach } from "./sim";

/** Where people stand. Each pub decides who is there and what they say. */
export const PEOPLE_SPOTS: Point[] = [
  { x: 6.6, z: -1 },
  { x: -2.4, z: 1.2 },
];
/** Something worth reading on the left-hand wall. */
export const WALL_SPOT: Point = { x: -7.2, z: -2.4 };
export const DINNER_TABLE = TABLES[3];
/** The nearest edge of the table, so he can reach his roast from either aisle. */
const dinnerSpot = ({ x }: Point): Point => ({
  x: Math.min(DINNER_TABLE.x + DINNER_TABLE.w / 2, Math.max(DINNER_TABLE.x - DINNER_TABLE.w / 2, x)),
  z: DINNER_TABLE.z,
});

/** York & Albany after it closes, when it has different people, words and decor. */
export const SQUAT = "york-albany-squat";

/** Something on a table that no other pub has. The words are in PUB_WORDS. */
export const EXTRAS: Record<string, { label: string; verb: string }> = {
  "spread-eagle": { label: "A blackboard", verb: "Read" },
  "lock-tavern": { label: "Some old decks", verb: "Look" },
  enterprise: { label: "Somebody else’s fish and chips", verb: "Look" },
  "lord-southampton": { label: "The visitors’ book", verb: "Read" },
  "bull-and-last": { label: "A forking long fork", verb: "Look" },
  "michael-nadra": { label: "Extra gravy", verb: "Look" },
  guanabana: { label: "Some books", verb: "Read" },
  "york-albany": { label: "The VAR screen", verb: "Check" },
  devonshire: { label: "A bread roll", verb: "Look" },
  "blacklock-soho": { label: "The cheesecake", verb: "Flirt" },
  sussex: { label: "A fancy Yorkshire", verb: "Look" },
  "ember-yard": { label: "A can of beer", verb: "Look" },
  lescargot: { label: "The snails", verb: "Look" },
  temper: { label: "A potato dauphinoise", verb: "Complain" },
  "ganton-arms": { label: "A large Malbec", verb: "Sniff" },
  "cafe-kitty": { label: "A very small piano", verb: "Play" },
  "duke-of-wellington": { label: "A wonky table", verb: "Fix" },
  "mall-tavern": { label: "The receipt", verb: "Read" },
  "cock-and-bottle": { label: "Some very short notes", verb: "Read" },
  "prince-bonaparte": { label: "A review he hasn’t saved", verb: "Save" },
  hillgate: { label: "The squash", verb: "Sniff" },
  rotunda: { label: "The last toilet rolls", verb: "Guard" },
  harrison: { label: "A microwave", verb: "Press" },
  "drake-and-morgan": { label: "A blanket", verb: "Snuggle" },
  "bar-and-block": { label: "A pot of peas", verb: "Arrest" },
  "bar-and-block-2025": { label: "A wet knife", verb: "Dry" },
  "old-queens-head": { label: "One pea", verb: "Confront" },
  "islington-town-house": { label: "A bottle of ketchup", verb: "Worship" },
  baring: { label: "A moving box", verb: "Unpack" },
  "tamil-crown": { label: "A ballot box", verb: "Vote" },
  "london-business-school": { label: "The menu", verb: "Read" },
  "lbs-gym": { label: "A treadmill", verb: "Get on" },
  "lbs-shop": { label: "A tub of gravy granules", verb: "Resist" },
  [SQUAT]: { label: "The washing-up rota", verb: "Read" },
};
export const EXTRA_TABLE = TABLES[5];

const SPEED = 6;
const SOLIDS: Block[] = [...ROOM_SOLIDS, ...PEOPLE_SPOTS.map((at) => ({ ...at, w: 0.7, d: 0.7 }))];

export type Visit = {
  pubId: string;
  /** Whose people, words and decor to use. The same as the pub, unless it has changed since he was last there. */
  room: string;
  player: RoomWalker;
  /** True from paying for a roast until it has been eaten. */
  hasOrdered: boolean;
  /** Holding the golden potato aloft, having just found it here. */
  isTriumphant: boolean;
  /** Seconds of dancing left, once somebody has got the decks going. */
  partyFor: number;
  nearby: Interactable | null;
};
export type VisitEvent = { type: "use"; id: string } | { type: "leave" } | { type: "forgotDinner" };

export const startVisit = (pubId: string, room = pubId): Visit => ({
  pubId,
  room,
  player: { x: DOORMAT.x, z: DOORMAT.z - 1.8, facing: Math.PI, moving: false, safe: 0 },
  hasOrdered: false,
  isTriumphant: false,
  partyFor: 0,
  nearby: null,
});

const barVerb = ({ pubId, room }: Visit) => {
  if (room === SQUAT) return "Deal";
  if (room === GYM) return "Enquire";
  if (room === SHOP) return "Shop";
  return PUBS.find(({ id }) => id === pubId)?.roast ? "Order" : "Work";
};

const spotsIn = (visit: Visit): Interactable[] => {
  const { hasOrdered, player } = visit;
  const extra = EXTRAS[visit.room];
  return [
  // He can order from anywhere along the bar.
  { id: "bar", x: Math.min(BAR.w / 2 - 1, Math.max(1 - BAR.w / 2, player.x)), z: BAR.z + 1.2, label: "The bar", verb: barVerb(visit) },
  { id: "wall", ...WALL_SPOT, label: "Something on the wall", verb: "Look" },
  ...PEOPLE_SPOTS.map((at, i) => ({ id: `person-${i}`, ...at, label: "A punter", verb: "Talk" })),
  ...(extra ? [{ id: "extra", x: EXTRA_TABLE.x, z: EXTRA_TABLE.z, ...extra }] : []),
  ...(hasOrdered
    ? [{ id: "dinner", ...dinnerSpot(player), label: "Your roast", verb: "Eat" }]
    : []),
  ];
};

export const stepVisit = (visit: Visit, input: Input, dt: number): VisitEvent[] => {
  const { player } = visit;
  visit.partyFor = Math.max(0, visit.partyFor - dt);
  walkInRoom(player, input, SPEED, dt, SOLIDS);
  visit.nearby = nearestInReach(spotsIn(visit), player);
  if (input.use && visit.nearby) return [{ type: "use", id: visit.nearby.id }];

  const onMat = Math.abs(player.x - DOORMAT.x) < 1 && player.z > DOORMAT.z - 0.4;
  if (!onMat || input.z < 0.3) return [];
  // Nobody walks out on a roast they have paid for.
  return [{ type: visit.hasOrdered ? "forgotDinner" : "leave" }];
};
