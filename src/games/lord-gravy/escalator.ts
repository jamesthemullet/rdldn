// The escalator job: stand on the right, walk on the left, and £1 for everybody he gets to do it.
// Up is north, so the right is east. No graphics in here, so all of it can be tested.
import type { Point } from "./camden";
import { type Game, type Input, SWING_SECONDS } from "./sim";

const DUTY_SECONDS = 45;
export const PAY_PER_TOURIST = 1;
/** One each time a commuter has to barge past somebody. This many and he's sacked, on half pay. */
export const MOST_TUTS = 3;
export const GOOD_DUTY = 10;
export const BOTTOM = 7;
export const TOP = -11;
/** How far each side of the escalator is from the middle. */
export const SIDE = 0.95;
export const UP_SPEED = 1.4;
const WALK_SPEED = 5;
const COMMUTER_SPEED = 5;
const SHUFFLE_SPEED = 3.2;
const LADLE_REACH = 2.3;
/** One step each. */
const ROOM_EACH = 1.1;
/** Seconds behind somebody before a commuter snaps. */
const PATIENCE = 2.1;
const SAFE_SECONDS = 1.2;
const ON_THE_LEFT = 0.6;
const WRONG_SIDE = 0.65;
/** Seconds between tourists, at the start and by the end. */
const TOURISTS_EVERY = [2, 1.2];
const COMMUTERS_EVERY = [4.5, 2.6];
/** Only one of these a shift. That's plenty. */
const STUBBORN_EVERY = [99, 99];
const BAGS_EVERY = [15, 15];
/** For all three goes with the ladle. */
export const PAY_PER_BAG = 3;
/** What he shouts, one for each go. */
const SLOGAN = ["seeIt", "sayIt", "sorted"] as const;
/** There is one look for each of them, and nobody is ever on there twice. */
export const MOST = { tourist: 14, commuter: 8, stubborn: 1, bag: 1 };

/** Once each Sunday. The rest of the week he's asleep. */
export const canWorkEscalator = ({ sundays, escalatorSunday }: Pick<Game, "sundays" | "escalatorSunday">) => escalatorSunday !== sundays;

export type Rider = Point & {
  kind: keyof typeof MOST;
  slot: number;
  /** Which side they're on, or on their way to: -1 for the left. */
  side: 1 | -1;
  /** Whether he'd be paid for moving them. Only once, and never for anybody that he put there. */
  pays: boolean;
  stuckFor: number;
  /** A commuter who has given up on something that won't move, and is squeezing round it. */
  isSqueezing: boolean;
  /** How much of the slogan a bag has had. */
  heard: number;
};
export type Duty = {
  player: Point & { facing: number; moving: boolean; safe: number; swing: number };
  riders: Rider[];
  left: number;
  earned: number;
  tuts: number;
  nextIn: Record<Rider["kind"], number>;
};
export type DutyEvent = "told" | "confused" | "tut" | "barged" | "stubborn" | "squeezed" | "bag" | (typeof SLOGAN)[number] | "bagMissed" | "sacked" | "finished";

export const startDuty = (): Duty => ({
  player: { x: 0, z: 1, facing: 0, moving: false, safe: 0, swing: 0 },
  riders: [],
  left: DUTY_SECONDS,
  earned: 0,
  tuts: 0,
  nextIn: { tourist: 0.5, commuter: 5, stubborn: 7, bag: 15 },
});

const getOn = ({ riders }: Duty, kind: Rider["kind"], random: () => number) => {
  const slot = Array.from({ length: MOST[kind] }, (_, i) => i).find((i) => !riders.some((rider) => rider.kind === kind && rider.slot === i));
  if (slot === undefined) return;
  const side = kind !== "tourist" || random() < WRONG_SIDE ? -1 : 1;
  riders.push({ kind, slot, side, x: side * SIDE, z: BOTTOM, pays: kind === "tourist" && side === -1, stuckFor: 0, isSqueezing: false, heard: 0 });
};

const isImmovable = ({ kind }: Rider) => kind === "stubborn" || kind === "bag";

/** Whoever is next to him gets told, whichever side they're on. */
const pointLadle = ({ player, riders }: Duty): Rider | undefined => {
  const away = ({ x, z }: Point) => Math.hypot(x - player.x, z - player.z);
  const [nearest] = riders.filter((rider) => rider.kind !== "commuter" && away(rider) < LADLE_REACH).sort((a, b) => away(a) - away(b));
  if (nearest) player.facing = Math.atan2(nearest.x - player.x, nearest.z - player.z);
  return nearest;
};

/** Where a commuter wants to be: on the left, except while going round something. */
const riderCentre = ({ riders }: Duty, { isSqueezing, z }: Rider) =>
  isSqueezing && riders.some((rider) => isImmovable(rider) && Math.abs(rider.z - z) < ROOM_EACH) ? 0 : -SIDE;

const stepCommuter = (duty: Duty, commuter: Rider, dt: number): DutyEvent | null => {
  const { player, riders } = duty;
  const isInWay = ({ x, z }: Point) => x < -SIDE + ON_THE_LEFT && commuter.z - z > 0 && commuter.z - z < ROOM_EACH;
  const others = riders.filter((rider) => rider !== commuter && isInWay(rider) && !(commuter.isSqueezing && isImmovable(rider)));
  const isHim = player.safe === 0 && isInWay(player);
  if (others.length === 0 && !isHim) {
    commuter.stuckFor = 0;
    commuter.z -= COMMUTER_SPEED * dt;
    return null;
  }
  commuter.z -= UP_SPEED * dt;
  const isBehindImmovable = others.some(isImmovable);
  const dawdlers = others.filter(({ kind }) => kind === "tourist");
  // It's rude to barge past another commuter.
  if (dawdlers.length === 0 && !isHim && !isBehindImmovable) return null;
  commuter.stuckFor += dt;
  if (commuter.stuckFor < PATIENCE) return null;
  commuter.stuckFor = 0;
  // Nobody could blame Lord Gravy for that one.
  if (isBehindImmovable) commuter.isSqueezing = true;
  if (dawdlers.length === 0 && !isHim) return "squeezed";
  duty.tuts += 1;
  for (const dawdler of dawdlers) Object.assign(dawdler, { side: 1, pays: false });
  if (!isHim) return "tut";
  Object.assign(player, { x: SIDE, safe: SAFE_SECONDS });
  return "barged";
};

export const stepDuty = (duty: Duty, input: Input, dt: number, random: () => number = Math.random): DutyEvent[] => {
  if (duty.left === 0) return [];
  duty.left = Math.max(0, duty.left - dt);
  if (duty.left === 0) return ["finished"];
  const events: DutyEvent[] = [];
  const { player } = duty;

  player.safe = Math.max(0, player.safe - dt);
  player.swing = Math.max(0, player.swing - dt);
  const push = Math.hypot(input.x, input.z);
  player.moving = push > 0.1;
  if (player.moving) {
    player.facing = Math.atan2(input.x, input.z);
    const stride = (WALK_SPEED * dt) / Math.max(1, push);
    player.x = Math.min(SIDE, Math.max(-SIDE, player.x + input.x * stride));
    player.z += input.z * stride;
  }
  player.z = Math.min(BOTTOM, Math.max(TOP, player.z - UP_SPEED * dt));

  if (input.ladle && player.swing === 0) {
    player.swing = SWING_SECONDS;
    const tourist = pointLadle(duty);
    if (tourist?.kind === "stubborn") events.push("stubborn");
    else if (tourist?.kind === "bag") {
      events.push(SLOGAN[tourist.heard]);
      tourist.heard += 1;
      if (tourist.heard === SLOGAN.length) {
        duty.earned += PAY_PER_BAG;
        duty.riders = duty.riders.filter((rider) => rider !== tourist);
      }
    }
    else if (tourist?.side === -1) {
      tourist.side = 1;
      if (tourist.pays) duty.earned += PAY_PER_TOURIST;
      tourist.pays = false;
      events.push("told");
    } else if (tourist) {
      tourist.side = -1;
      events.push("confused");
    }
  }

  const soFar = 1 - duty.left / DUTY_SECONDS;
  for (const [kind, [slow, fast]] of [["tourist", TOURISTS_EVERY], ["commuter", COMMUTERS_EVERY], ["stubborn", STUBBORN_EVERY], ["bag", BAGS_EVERY]] as const) {
    duty.nextIn[kind] -= dt;
    if (duty.nextIn[kind] > 0) continue;
    duty.nextIn[kind] = (slow + (fast - slow) * soFar) * (0.8 + random() * 0.4);
    getOn(duty, kind, random);
    if (kind === "bag") events.push("bag");
  }

  for (const rider of duty.riders) {
    if (rider.kind === "commuter") {
      const event = stepCommuter(duty, rider, dt);
      if (event) events.push(event);
      const middle = riderCentre(duty, rider) - rider.x;
      rider.x += Math.sign(middle) * Math.min(Math.abs(middle), SHUFFLE_SPEED * dt);
      continue;
    }
    const to = rider.side * SIDE - rider.x;
    rider.x += Math.sign(to) * Math.min(Math.abs(to), SHUFFLE_SPEED * dt);
    // Waits for a step of their own, if there's already somebody on this one.
    const isCrowded = duty.riders.some(
      (other) => other !== rider && other.kind !== "commuter" && other.side === rider.side && rider.z - other.z >= 0 && rider.z - other.z < ROOM_EACH && (rider.z > other.z || rider.slot > other.slot)
    );
    if (!isCrowded || rider.z >= BOTTOM) rider.z -= UP_SPEED * dt;
  }
  if (duty.riders.some(({ kind, z }) => kind === "bag" && z <= TOP)) {
    duty.tuts += 1;
    events.push("bagMissed");
  }
  duty.riders = duty.riders.filter(({ z }) => z > TOP);
  if (duty.tuts >= MOST_TUTS) {
    duty.left = 0;
    duty.earned = Math.floor(duty.earned / 2);
    events.push("sacked");
  }
  return events;
};
