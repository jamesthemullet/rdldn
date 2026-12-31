// The Camden story: deal granules for Dave, beat King Elon, then find the golden potato.
// No graphics, DOM or storage in here, so all of it can be tested.
import type { Block, Interactable, Point } from "./camden";
import { type Hunt, mayGoBack, parseHunt } from "./potato-puzzle";
import { POTATO_PUBS, PUBS } from "./pubs";
import {
  type Game,
  type GameEvent,
  HELPINGS_PER_TIN,
  hurtPlayer,
  type Input,
  isInLadleArc,
  nearestInReach,
  resolveCollisions,
  type World,
} from "./sim";

export const SALES_NEEDED = 5;
export const SALE_PRICE = 3;
export const ELON_HITS_NEEDED = 3;
/** Always fully booked until Dave has had a word. */
export const BOOKED_PUB = "lord-southampton";

export const DAVE: Point = { x: -5.6, z: 5.2 };
export const CUSTOMERS: Point[] = [
  { x: 5.4, z: 15.8 },
  { x: -5.5, z: 15.8 },
  { x: 5.3, z: -5.8 },
  { x: -5.3, z: -6 },
  { x: 5.3, z: -20.5 },
  { x: -5.3, z: -20.5 },
];
export const ELON_HOME: Point = { x: -24, z: -19 };

/** The officer walks up and down one side of the High Street, looking from side to side. */
const BEAT = { x: 3.2, minZ: -27, maxZ: 27 };
const OFFICER_SPEED = 2.6;
export const OFFICER_SIGHT = 11;
export const OFFICER_HALF_ANGLE = 0.8;
/** How long she has to see him with granules on him before she goes after him. */
const OFFICER_NOTICE_SECONDS = 0.5;
/** Just slower than him, so he can get away if he doesn't hang about. */
const OFFICER_CHASE_SPEED = 5.8;
const OFFICER_GIVES_UP_SECONDS = 3;
const OFFICER_REACH = 1.2;
const OFFICER_RADIUS = 0.5;
/** She won't leave the High Street, so the back streets are safe. */
const OFFICER_PATCH = 9;

const ELON_RADIUS = 1.1;
const ELON_NOTICES = 12;
const ELON_AIM_SECONDS = 1.1;
const ELON_CHARGE_SPEED = 12;
const ELON_CHARGE_SECONDS = 1.6;
const ELON_STUNNED_SECONDS = 2.8;
const ELON_HOMING_SPEED = 4;

const STAGES = ["new", "dealing", "elon", "clue"] as const;
export type Stage = (typeof STAGES)[number];
export type Officer = Point & { facing: number; direction: 1 | -1;
  clock: number;
  /** Seconds she has been looking at him and his pockets. */
  suspicion: number;
  /** Seconds until she gives up. She is after him if there are any left. */
  chaseFor: number;
};
export type Elon = Point & {
  facing: number;
  state: "aiming" | "charging" | "stunned";
  /** Seconds left in this state. */
  left: number;
  hitBySwing: number;
};
export type Quest = {
  stage: Stage;
  /** Which customers have bought theirs, in the order of CUSTOMERS. */
  served: boolean[];
  officer: Officer;
  elon: Elon;
  elonHits: number;
  /** The pub hiding Camden's golden potato in this game. */
  potatoAt: string;
  hasPotato: boolean;
  /** The search for the second one, once somebody has told him about it. See potato-puzzle.ts. */
  hunt: Hunt | null;
};
export type QuestSave = Pick<Quest, "stage" | "served" | "elonHits" | "potatoAt" | "hasPotato" | "hunt">;
export type QuestEvent =
  | GameEvent
  | { type: "dave" }
  | { type: "sold" }
  | { type: "noGranules" }
  | { type: "spotted" }
  | { type: "gotAway" }
  | { type: "caught" }
  | { type: "elonCrashed" }
  | { type: "elonShrugged" }
  | { type: "elonHit"; at: Point }
  | { type: "elonBeaten"; at: Point };

export const createQuest = (save?: QuestSave, random: () => number = Math.random): Quest => ({
  stage: save?.stage ?? "new",
  served: save?.served ?? CUSTOMERS.map(() => false),
  officer: { x: BEAT.x, z: -10, facing: 0, direction: 1, clock: 0, suspicion: 0, chaseFor: 0 },
  elon: { ...ELON_HOME, facing: Math.PI / 2, state: "aiming", left: ELON_AIM_SECONDS, hitBySwing: 0 },
  elonHits: save?.elonHits ?? 0,
  potatoAt: save?.potatoAt ?? POTATO_PUBS[Math.floor(random() * POTATO_PUBS.length)],
  hasPotato: save?.hasPotato ?? false,
  hunt: save?.hunt ?? null,
});

export const toQuestSave = ({ stage, served, elonHits, potatoAt, hasPotato, hunt }: Quest): QuestSave => ({
  stage,
  served,
  elonHits,
  potatoAt,
  hasPotato,
  hunt,
});

/** Reads a save made by toQuestSave. Anything damaged is ignored, so the story starts again. */
export const parseQuestSave = (raw: string | null): QuestSave | undefined => {
  if (!raw) return undefined;
  try {
    const data = JSON.parse(raw) as Partial<Record<keyof QuestSave, unknown>> | null;
    const stage = STAGES.find((name) => name === data?.stage);
    if (!data || !stage || !Array.isArray(data.served) || typeof data.elonHits !== "number") return undefined;
    const { served, potatoAt, elonHits } = data;
    if (typeof potatoAt !== "string" || !POTATO_PUBS.includes(potatoAt)) return undefined;
    return {
      stage,
      served: CUSTOMERS.map((_, i) => served[i] === true),
      elonHits: Math.min(ELON_HITS_NEEDED - 1, Math.max(0, Math.round(elonHits) || 0)),
      potatoAt,
      hasPotato: data.hasPotato === true,
      hunt: parseHunt(data.hunt),
    };
  } catch {
    return undefined;
  }
};

export const salesMade = ({ served }: Quest) => served.filter(Boolean).length;
const isDealing = (quest: Quest) => quest.stage === "dealing" && salesMade(quest) < SALES_NEEDED;
export const isOnBeat = isDealing;
/** The customers still waiting, by index. */
export const isWaiting = (quest: Quest, customer: number) => isDealing(quest) && !quest.served[customer];
export const isBookedUp = ({ stage }: Quest, pubId: string) => pubId === BOOKED_PUB && stage !== "clue";

/**
 * Never the same roast twice. The exception is a pub still hiding a potato, which only happens in
 * saves from before the potato existed, if the game was closed halfway through the meal, or if he had
 * already been everywhere that the second one could be.
 */
export const hasHadRoast = ({ potatoAt, hasPotato, hunt }: Quest, eatenAt: string[], pubId: string) =>
  eatenAt.includes(pubId) && (hasPotato || pubId !== potatoAt) && !mayGoBack(hunt, eatenAt, pubId);

/** The one pub with a table on Mother's Day: the first he could still have a roast at, so he's never stuck. Anywhere that takes bookings weeks ahead went weeks ago, stalls don't have tables to run out of, and the business school only wants students. */
export const mothersDayTable = (quest: Quest, eatenAt: string[]) =>
  PUBS.find(({ id, roast, isStall, isUndercover, booksAhead }) => roast && !isStall && !isUndercover && !booksAhead && !isBookedUp(quest, id) && !hasHadRoast(quest, eatenAt, id))?.id;

export const startDealing = (quest: Quest, game: Game) => {
  quest.stage = "dealing";
  game.granules = Math.max(game.granules, HELPINGS_PER_TIN);
};
export const startElon = (quest: Quest) => {
  quest.stage = "elon";
};
/** Eating at the right pub wins the potato, even if he got there by luck. */
export const findPotato = (quest: Quest, pubId: string): boolean => {
  if (quest.hasPotato || pubId !== quest.potatoAt) return false;
  quest.hasPotato = true;
  return true;
};

export const canSee = (officer: Pick<Officer, "x" | "z" | "facing">, at: Point): boolean => {
  const gap = Math.hypot(at.x - officer.x, at.z - officer.z);
  if (gap > OFFICER_SIGHT) return false;
  const off = Math.atan2(at.x - officer.x, at.z - officer.z) - officer.facing;
  return Math.abs(Math.atan2(Math.sin(off), Math.cos(off))) <= OFFICER_HALF_ANGLE;
};

const walkTheBeat = (officer: Officer, dt: number) => {
  // Back to her side of the road first, if she has been after somebody.
  const step = OFFICER_SPEED * dt;
  const off = officer.x - BEAT.x;
  if (Math.abs(off) > step) {
    officer.x -= Math.sign(off) * step;
    officer.facing = off > 0 ? -Math.PI / 2 : Math.PI / 2;
    return;
  }
  officer.x = BEAT.x;
  officer.clock += dt;
  officer.z += officer.direction * OFFICER_SPEED * dt;
  if (officer.z > BEAT.maxZ) officer.direction = -1;
  if (officer.z < BEAT.minZ) officer.direction = 1;
  officer.facing = (officer.direction === 1 ? 0 : Math.PI) + Math.sin(officer.clock * 1.1) * 0.6;
};

const confiscate = (officer: Officer, game: Game): QuestEvent => {
  game.granules = 0;
  Object.assign(officer, { suspicion: 0, chaseFor: 0 });
  return { type: "caught" };
};

/** She goes after anybody she sees carrying granules, and takes the lot if she gets to him. */
const stepOfficer = ({ officer }: Quest, game: Game, dt: number, world: World): QuestEvent[] => {
  const { player } = game;
  const isSeen =
    game.granules > 0 && player.safe === 0 && Math.abs(player.x) < OFFICER_PATCH && canSee(officer, player);
  if (officer.chaseFor === 0) {
    walkTheBeat(officer, dt);
    officer.suspicion = isSeen ? officer.suspicion + dt : 0;
    if (officer.suspicion < OFFICER_NOTICE_SECONDS) return [];
    officer.chaseFor = OFFICER_GIVES_UP_SECONDS;
    return [{ type: "spotted" }];
  }
  officer.chaseFor = isSeen ? OFFICER_GIVES_UP_SECONDS : Math.max(0, officer.chaseFor - dt);
  if (game.granules === 0 || officer.chaseFor === 0) {
    const gotAway = game.granules > 0;
    Object.assign(officer, { suspicion: 0, chaseFor: 0 });
    return gotAway ? [{ type: "gotAway" }] : [];
  }
  const gap = Math.hypot(player.x - officer.x, player.z - officer.z);
  if (gap < OFFICER_REACH) return player.safe === 0 ? [confiscate(officer, game)] : [];
  officer.facing = Math.atan2(player.x - officer.x, player.z - officer.z);
  const next = {
    x: officer.x + Math.sin(officer.facing) * OFFICER_CHASE_SPEED * dt,
    z: officer.z + Math.cos(officer.facing) * OFFICER_CHASE_SPEED * dt,
  };
  next.x = Math.min(OFFICER_PATCH, Math.max(-OFFICER_PATCH, next.x));
  next.z = Math.min(BEAT.maxZ, Math.max(BEAT.minZ, next.z));
  Object.assign(officer, resolveCollisions(next, OFFICER_RADIUS, world.solids));
  return [];
};

const sell = (quest: Quest, game: Game, customer: number): QuestEvent => {
  if (game.granules === 0) return { type: "noGranules" };
  if (canSee(quest.officer, game.player)) return confiscate(quest.officer, game);
  game.granules -= 1;
  game.money += SALE_PRICE;
  quest.served[customer] = true;
  return { type: "sold" };
};

const setElon = (elon: Elon, state: Elon["state"], left: number) => Object.assign(elon, { state, left });

const driveElon = (elon: Elon, speed: number, dt: number, solids: Block[]) => {
  const next = {
    x: elon.x + Math.sin(elon.facing) * speed * dt,
    z: elon.z + Math.cos(elon.facing) * speed * dt,
  };
  const moved = resolveCollisions(next, ELON_RADIUS, solids);
  Object.assign(elon, moved);
  return Math.hypot(moved.x - next.x, moved.z - next.z) > 0.01;
};

/** The truck drives itself in a straight line into the nearest tree. That's when to hit him. */
const stepElon = (
  quest: Quest,
  game: Game,
  dt: number,
  world: World,
  random: () => number
): QuestEvent[] => {
  const { elon } = quest;
  const { player } = game;
  const events: QuestEvent[] = [];
  const gap = Math.hypot(player.x - elon.x, player.z - elon.z);

  elon.left = Math.max(0, elon.left - dt);
  if (elon.state === "aiming" && gap > ELON_NOTICES) {
    elon.left = ELON_AIM_SECONDS;
    if (Math.hypot(ELON_HOME.x - elon.x, ELON_HOME.z - elon.z) > 0.5) {
      elon.facing = Math.atan2(ELON_HOME.x - elon.x, ELON_HOME.z - elon.z);
      driveElon(elon, ELON_HOMING_SPEED, dt, world.solids);
    }
  } else if (elon.state === "aiming") {
    // He stops turning just before he goes, which is the moment to dodge.
    if (elon.left > 0.3) elon.facing = Math.atan2(player.x - elon.x, player.z - elon.z);
    if (elon.left === 0) setElon(elon, "charging", ELON_CHARGE_SECONDS);
  } else if (elon.state === "charging") {
    if (driveElon(elon, ELON_CHARGE_SPEED, dt, world.solids)) {
      setElon(elon, "stunned", ELON_STUNNED_SECONDS);
      events.push({ type: "elonCrashed" });
    } else if (elon.left === 0) setElon(elon, "aiming", ELON_AIM_SECONDS);
  } else if (elon.left === 0) setElon(elon, "aiming", ELON_AIM_SECONDS);

  if (player.swing > 0 && elon.hitBySwing !== player.swingCount && isInLadleArc(player, elon)) {
    elon.hitBySwing = player.swingCount;
    const at = { x: elon.x, z: elon.z };
    if (elon.state !== "stunned") events.push({ type: "elonShrugged" });
    else {
      quest.elonHits += 1;
      setElon(elon, "aiming", ELON_AIM_SECONDS * 1.5);
      if (quest.elonHits < ELON_HITS_NEEDED) events.push({ type: "elonHit", at });
      else {
        quest.stage = "clue";
        return [...events, { type: "elonBeaten", at }];
      }
    }
  }
  const touching = Math.hypot(player.x - elon.x, player.z - elon.z) < ELON_RADIUS + 0.5;
  if (elon.state === "charging" && touching && player.safe === 0) {
    events.push(hurtPlayer(game, elon, "elon", world, random));
  }
  return events;
};

const peopleToMeet = (quest: Quest): Interactable[] => [
  { id: "dave", ...DAVE, label: quest.stage === "new" ? "A man with a big coat" : "Dripping Dave", verb: "Talk" },
  ...CUSTOMERS.flatMap((at, i) =>
    isWaiting(quest, i) ? [{ id: `customer-${i}`, ...at, label: "Somebody desperate for gravy", verb: "Sell" }] : []
  ),
];

/** Runs straight after step, which has already moved the player and found what is nearby. */
export const stepQuest = (
  quest: Quest,
  game: Game,
  input: Input,
  dt: number,
  world: World,
  random: () => number = Math.random
): QuestEvent[] => {
  const events: QuestEvent[] = [];
  if (isOnBeat(quest)) events.push(...stepOfficer(quest, game, dt, world));
  if (quest.stage === "elon") events.push(...stepElon(quest, game, dt, world, random));

  const person = nearestInReach(peopleToMeet(quest), game.player);
  if (!person || game.nearby) return events;
  game.nearby = person;
  if (!input.use) return events;
  if (person.id === "dave") events.push({ type: "dave" });
  else events.push(sell(quest, game, Number(person.id.replace("customer-", ""))));
  return events;
};
