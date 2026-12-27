// The escalator job: stand on the right, walk on the left, and £1 for everybody he gets to do it.
// Up is north, so the right is east. No graphics in here, so all of it can be tested.
import type { Point } from "./camden";
import { type Input, SWING_SECONDS } from "./sim";

const DUTY_SECONDS = 45;
export const PAY_PER_TOURIST = 1;
/** What it costs him each time somebody has to barge past. */
export const TUT_FINE = 1;
export const GOOD_DUTY = 10;
export const BOTTOM = 7;
export const TOP = -11;
/** How far each side of the escalator is from the middle. */
export const SIDE = 0.95;
export const UP_SPEED = 1.4;
const WALK_SPEED = 5;
const COMMUTER_SPEED = 4.2;
const SHUFFLE_SPEED = 3.2;
const LADLE_REACH = 2.3;
/** One step each. */
const ROOM_EACH = 1.1;
/** Seconds behind somebody before a commuter snaps. */
const PATIENCE = 1.8;
const SAFE_SECONDS = 1.2;
const ON_THE_LEFT = 0.6;
const WRONG_SIDE = 0.65;
/** Seconds between tourists, at the start and by the end. */
const TOURISTS_EVERY = [2, 1.2];
const COMMUTERS_EVERY = [7, 4];
/** There is one look for each of them, and nobody is ever on there twice. */
export const MOST = { tourist: 14, commuter: 5 };

export type Rider = Point & {
  kind: keyof typeof MOST;
  slot: number;
  /** Which side they're on, or on their way to: -1 for the left. */
  side: 1 | -1;
  /** Whether he'd be paid for moving them. Only once, and never for anybody that he put there. */
  pays: boolean;
  stuckFor: number;
};
export type Duty = {
  player: Point & { facing: number; moving: boolean; safe: number; swing: number };
  riders: Rider[];
  left: number;
  earned: number;
  nextIn: Record<Rider["kind"], number>;
};
export type DutyEvent = "told" | "confused" | "tut" | "barged" | "finished";

export const startDuty = (): Duty => ({
  player: { x: 0, z: 1, facing: 0, moving: false, safe: 0, swing: 0 },
  riders: [],
  left: DUTY_SECONDS,
  earned: 0,
  nextIn: { tourist: 0.5, commuter: 6 },
});

const getOn = ({ riders }: Duty, kind: Rider["kind"], random: () => number) => {
  const slot = Array.from({ length: MOST[kind] }, (_, i) => i).find((i) => !riders.some((rider) => rider.kind === kind && rider.slot === i));
  if (slot === undefined) return;
  const side = kind === "commuter" || random() < WRONG_SIDE ? -1 : 1;
  riders.push({ kind, slot, side, x: side * SIDE, z: BOTTOM, pays: kind === "tourist" && side === -1, stuckFor: 0 });
};

/** Whoever is next to him gets told, whichever side they're on. */
const pointLadle = ({ player, riders }: Duty): Rider | undefined => {
  const away = ({ x, z }: Point) => Math.hypot(x - player.x, z - player.z);
  const [nearest] = riders.filter((rider) => rider.kind === "tourist" && away(rider) < LADLE_REACH).sort((a, b) => away(a) - away(b));
  if (nearest) player.facing = Math.atan2(nearest.x - player.x, nearest.z - player.z);
  return nearest;
};

const stepCommuter = (duty: Duty, commuter: Rider, dt: number): DutyEvent | null => {
  const { player, riders } = duty;
  const isInWay = ({ x, z }: Point) => x < -SIDE + ON_THE_LEFT && commuter.z - z > 0 && commuter.z - z < ROOM_EACH;
  const others = riders.filter((rider) => rider !== commuter && isInWay(rider));
  const isHim = player.safe === 0 && isInWay(player);
  if (others.length === 0 && !isHim) {
    commuter.stuckFor = 0;
    commuter.z -= COMMUTER_SPEED * dt;
    return null;
  }
  commuter.z -= UP_SPEED * dt;
  const dawdlers = others.filter(({ kind }) => kind === "tourist");
  // It's rude to barge past another commuter.
  if (dawdlers.length === 0 && !isHim) return null;
  commuter.stuckFor += dt;
  if (commuter.stuckFor < PATIENCE) return null;
  commuter.stuckFor = 0;
  duty.earned = Math.max(0, duty.earned - TUT_FINE);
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
    if (tourist?.side === -1) {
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
  for (const [kind, [slow, fast]] of [["tourist", TOURISTS_EVERY], ["commuter", COMMUTERS_EVERY]] as const) {
    duty.nextIn[kind] -= dt;
    if (duty.nextIn[kind] > 0) continue;
    duty.nextIn[kind] = (slow + (fast - slow) * soFar) * (0.8 + random() * 0.4);
    getOn(duty, kind, random);
  }

  for (const rider of duty.riders) {
    if (rider.kind === "commuter") {
      const event = stepCommuter(duty, rider, dt);
      if (event) events.push(event);
      continue;
    }
    const to = rider.side * SIDE - rider.x;
    rider.x += Math.sign(to) * Math.min(Math.abs(to), SHUFFLE_SPEED * dt);
    // Waits for a step of their own, if there's already somebody on this one.
    const isCrowded = duty.riders.some(
      (other) => other !== rider && other.kind === "tourist" && other.side === rider.side && rider.z - other.z >= 0 && rider.z - other.z < ROOM_EACH && (rider.z > other.z || rider.slot > other.slot)
    );
    if (!isCrowded || rider.z >= BOTTOM) rider.z -= UP_SPEED * dt;
  }
  duty.riders = duty.riders.filter(({ z }) => z > TOP);
  return events;
};
