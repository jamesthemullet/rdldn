// The glass collecting job: carry empties to the bar without bumping into anyone.
import type { Point } from "./camden";
import {
  BAR,
  ROOM_SOLIDS,
  ROOM_WALKER_RADIUS,
  type RoomWalker,
  TABLES,
  walkInRoom,
} from "./room";
import { type Input, resolveCollisions } from "./sim";

export const SHIFT_SECONDS = 45;
export const MAX_CARRIED = 6;
export type Level = {
  punters: number;
  /** From 0, sober, to 1, singing. */
  drunk: number;
  newGlassSeconds: number;
  /** Glasses to deliver for the full wage. */
  target: number;
};
/** The most a shift pays, however rowdy it gets. */
export const SHIFT_WAGE = 30;
/** Hitting the target makes the next shift busier and drunker, up to the last of these. */
export const LEVELS: Level[] = [
  { punters: 4, drunk: 0, newGlassSeconds: 1.3, target: 12 },
  { punters: 5, drunk: 0.2, newGlassSeconds: 1.2, target: 15 },
  { punters: 6, drunk: 0.4, newGlassSeconds: 1.1, target: 18 },
  { punters: 7, drunk: 0.6, newGlassSeconds: 1, target: 21 },
  { punters: 8, drunk: 0.8, newGlassSeconds: 0.9, target: 24 },
  { punters: 9, drunk: 1, newGlassSeconds: 0.8, target: 27 },
];
export const levelFor = (shiftsWorked: number): Level => LEVELS[Math.min(shiftsWorked, LEVELS.length - 1)];

const GLASSES_PER_TABLE = 2;
const SPEED = 6;
const SLOWER_PER_GLASS = 0.4;
const PUNTER_SPEED = 2.1;
const DRUNK_EXTRA_SPEED = 0.9;
const PICK_UP_DISTANCE = 1.7;
const SAFE_SECONDS = 1.2;

const PUNTER_STARTS: Point[] = [
  { x: -7, z: 1.4 },
  { x: 7, z: 1.4 },
  { x: -2.5, z: 4.6 },
  { x: 2.5, z: 4.6 },
  { x: -2.5, z: 1.8 },
  { x: 2.5, z: 1.8 },
  { x: -7, z: 4.6 },
  { x: 7, z: 4.6 },
  { x: 7, z: -2.6 },
];

export type Punter = Point & {
  heading: number;
  turnIn: number;
  /** How far off course the drink is taking them, in radians. */
  sway: number;
};
export type Shift = {
  level: Level;
  player: RoomWalker;
  punters: Punter[];
  /** Empties waiting on each table, in the same order as TABLES. */
  empties: number[];
  carried: number;
  delivered: number;
  left: number;
  nextGlass: number;
};
export type ShiftEvent = "pickedUp" | "delivered" | "smashed" | "finished";

export const startShift = (shiftsWorked = 0): Shift => ({
  level: levelFor(shiftsWorked),
  player: { x: 0, z: -2.6, facing: 0, moving: false, safe: 0 },
  punters: PUNTER_STARTS.slice(0, levelFor(shiftsWorked).punters).map((at) => ({
    ...at,
    heading: 0,
    turnIn: 0,
    sway: 0,
  })),
  empties: TABLES.map((_, i) => (i % 2 === 0 ? 1 : 0)),
  carried: 0,
  delivered: 0,
  left: SHIFT_SECONDS,
  nextGlass: levelFor(shiftsWorked).newGlassSeconds,
});

export const hitTarget = ({ delivered, level }: Shift) => delivered >= level.target;

/** The full wage for hitting the target, or a share of it for getting part of the way. */
export const wageFor = ({ delivered, level }: Shift) =>
  Math.floor(SHIFT_WAGE * Math.min(1, delivered / level.target));

const addGlass = (shift: Shift, random: () => number) => {
  const free = shift.empties.flatMap((count, i) => (count < GLASSES_PER_TABLE ? [i] : []));
  if (free.length > 0) shift.empties[free[Math.floor(random() * free.length)]] += 1;
};

export const stepShift = (
  shift: Shift,
  input: Input,
  dt: number,
  random: () => number = Math.random
): ShiftEvent[] => {
  if (shift.left === 0) return [];
  const events: ShiftEvent[] = [];
  const { player, level } = shift;
  shift.left = Math.max(0, shift.left - dt);
  if (shift.left === 0) return ["finished"];

  walkInRoom(player, input, SPEED - shift.carried * SLOWER_PER_GLASS, dt);
  player.safe = Math.max(0, player.safe - dt);

  shift.nextGlass -= dt;
  if (shift.nextGlass <= 0) {
    shift.nextGlass = level.newGlassSeconds;
    addGlass(shift, random);
  }

  TABLES.forEach((table, i) => {
    if (Math.hypot(table.x - player.x, table.z - player.z) > PICK_UP_DISTANCE) return;
    const taken = Math.min(shift.empties[i], MAX_CARRIED - shift.carried);
    if (taken === 0) return;
    shift.empties[i] -= taken;
    shift.carried += taken;
    events.push("pickedUp");
  });

  const atBar = Math.abs(player.x - BAR.x) < BAR.w / 2 && player.z < BAR.z + BAR.d / 2 + 1.1;
  if (atBar && shift.carried > 0) {
    shift.delivered += shift.carried;
    shift.carried = 0;
    events.push("delivered");
    if (hitTarget(shift)) {
      shift.left = 0;
      return [...events, "finished"];
    }
  }

  const speed = PUNTER_SPEED + DRUNK_EXTRA_SPEED * level.drunk;
  for (const [i, punter] of shift.punters.entries()) {
    punter.turnIn -= dt;
    if (punter.turnIn <= 0) {
      punter.turnIn = 1 + random() * 2.5;
      punter.heading = random() * Math.PI * 2;
    }
    punter.sway = Math.sin(shift.left * 2.5 + i * 1.7) * level.drunk;
    const course = punter.heading + punter.sway;
    const next = {
      x: punter.x + Math.sin(course) * speed * dt,
      z: punter.z + Math.cos(course) * speed * dt,
    };
    const moved = resolveCollisions(next, ROOM_WALKER_RADIUS, ROOM_SOLIDS);
    if (Math.hypot(moved.x - next.x, moved.z - next.z) > 0.001) punter.turnIn = Math.min(punter.turnIn, 0.2);
    Object.assign(punter, moved);
    const bumped = Math.hypot(punter.x - player.x, punter.z - player.z) < ROOM_WALKER_RADIUS * 2;
    if (bumped && player.safe === 0 && shift.carried > 0) {
      shift.carried = 0;
      player.safe = SAFE_SECONDS;
      events.push("smashed");
    }
  }
  return events;
};
