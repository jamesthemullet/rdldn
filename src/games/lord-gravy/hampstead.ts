// What there is to see on the walk from Camden to Soho, and the roast potato that rolls away from him.
// No graphics in here, so all of it can be tested.
import type { Block, Interactable, Point } from "./camden";
import { makeLine } from "./line";
import { HAMPSTEAD_ROAD, isInside } from "./london";
import { type Game, MAX_ENERGY } from "./sim";

/** Outside the old cigarette factory, as they are in real life, but these ones are watching him. */
export const CATS: Point[] = [
  { x: -5.6, z: 50.6 },
  { x: -5.6, z: 58.4 },
];
/** On the pavement, because the buses won't go round it. */
export const HOLE: Block = { x: -5.9, z: 100, w: 2.2, d: 2.8 };
/** All nine of them. The gap in the middle is his. */
export const WATCHERS: Point[] = [
  ...[-6.4, -5.2, -4].map((x) => ({ x, z: 97.8 })),
  ...[-5.8, -4.6, -3.5].map((x) => ({ x, z: 96.6 })),
  { x: -3.7, z: 98.8 },
  { x: -3.7, z: 101.2 },
  { x: -6.4, z: 102.3 },
];
export const SOFA: Block = { x: 80.8, z: 171, w: 1.8, d: 3.4 };
export const SALESMAN: Point = { x: 80.8, z: 174 };
/** Smaller than the real one, or he'd only see the bottom of it. */
export const BT_TOWER: Block = { x: 69.6, z: 186, w: 2, d: 2 };

export const HAMPSTEAD_SIGHTS: Interactable[] = [
  { id: "black-cats", x: -4.4, z: 54.5, label: "Two enormous black cats", verb: "Stroke" },
  { id: "roadworks", x: -3.6, z: 100, label: "A hole", verb: "Look" },
  { id: "sofa", x: 79, z: 171, label: "A sofa", verb: "Sit" },
  { id: "bt-tower", x: 69.8, z: 188, label: "The BT Tower", verb: "Look up" },
];
export const HAMPSTEAD_SOLIDS: Block[] = [
  ...CATS.map((at) => ({ ...at, w: 1.6, d: 1.6 })),
  HOLE,
  SOFA,
  BT_TOWER,
  ...[...WATCHERS, SALESMAN].map((at) => ({ ...at, w: 0.8, d: 0.8 })),
];

/** Once a week, or he'd never leave. Returns whether it did him any good. */
export const SOFA_REST = 2;
export const sitOnSofa = (game: Game) => {
  if (game.sofaSunday === game.sundays || game.energy >= MAX_ENERGY) return false;
  game.sofaSunday = game.sundays;
  game.energy = Math.min(MAX_ENERGY, game.energy + SOFA_REST);
  return true;
};

/** Down the east pavement to Soho, missing the traffic and the hole. */
export const POTATO_LINE = makeLine([
  { x: 3.8, z: 45 },
  { x: 3.8, z: 150 },
  { x: 75, z: 150 },
  { x: 75, z: 204 },
]);
/** Only just slower than he is. */
export const POTATO_SPEED = 5.8;
/** Any further and it's off the bottom of a phone. */
const HEAD_START = 4.5;
/** Then a pigeon gets it. */
const POTATO_SECONDS = 11;
const REACH = 1.1;
const CLOSE_ENOUGH_TO_CARE = 16;
export const THEFT_SECONDS = 2;
const SWIPE_DISTANCE = 2.2;
export const SWIPE_SECONDS = 0.6;
const CAT_SULKS = 25;
export const TWIST_SECONDS = 2.5;

export type Walk = {
  potato: (Point & { along: number; direction: 1 | -1; left: number }) | null;
  /** The last anybody saw of it. */
  theft: (Point & { left: number }) | null;
  /** Seconds on this road before the next one gets away. */
  waitFor: number;
  swipe: { cat: number; left: number } | null;
  catsWaitFor: number;
  /** Seconds left of grinding pepper over Fitzrovia. */
  twistFor: number;
};
export type WalkEvent = { type: "potatoLoose" } | { type: "potatoCaught" } | { type: "potatoStolen" } | { type: "catSwipe" };

export const createWalk = (random: () => number = Math.random): Walk => ({ potato: null, theft: null, waitFor: 4 + random() * 8, swipe: null, catsWaitFor: 0, twistFor: 0 });

const gapTo = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
const less = (seconds: number, dt: number) => Math.max(0, seconds - dt);

const stepPotato = (walk: Walk, game: Game, dt: number, random: () => number): WalkEvent[] => {
  const { player } = game;
  if (!walk.potato) {
    if (!player.moving || !HAMPSTEAD_ROAD.some((patch) => isInside(player, patch))) return [];
    walk.waitFor = less(walk.waitFor, dt);
    if (walk.waitFor > 0) return [];
    const from = POTATO_LINE.nearest(player);
    const { heading } = POTATO_LINE.at(from);
    // The same way that he's going, and only if there's enough road left for a chase.
    const direction = Math.cos(player.facing - heading) >= 0 ? 1 : -1;
    const along = from + direction * HEAD_START;
    const end = along + direction * POTATO_SPEED * POTATO_SECONDS;
    if (end < 0 || end > POTATO_LINE.length) return [];
    walk.potato = { ...POTATO_LINE.at(along), along, direction, left: POTATO_SECONDS };
    return [{ type: "potatoLoose" }];
  }
  const { potato } = walk;
  potato.along += potato.direction * POTATO_SPEED * dt;
  potato.left = less(potato.left, dt);
  const { x, z } = POTATO_LINE.at(potato.along);
  Object.assign(potato, { x, z });
  const isCaught = gapTo(player, potato) < REACH;
  if (!isCaught && potato.left > 0) return [];
  walk.potato = null;
  walk.waitFor = 90 + random() * 60;
  if (isCaught) {
    game.energy = Math.min(MAX_ENERGY, game.energy + 1);
    return [{ type: "potatoCaught" }];
  }
  walk.theft = { x, z, left: THEFT_SECONDS };
  return gapTo(player, potato) < CLOSE_ENOUGH_TO_CARE ? [{ type: "potatoStolen" }] : [];
};

/** Runs after step. */
export const stepWalk = (walk: Walk, game: Game, dt: number, random: () => number = Math.random): WalkEvent[] => {
  const events = stepPotato(walk, game, dt, random);
  walk.twistFor = less(walk.twistFor, dt);
  walk.catsWaitFor = less(walk.catsWaitFor, dt);
  for (const passing of ["theft", "swipe"] as const) {
    const thing = walk[passing];
    if (!thing) continue;
    thing.left = less(thing.left, dt);
    if (thing.left === 0) walk[passing] = null;
  }
  const cat = CATS.findIndex((at) => gapTo(at, game.player) < SWIPE_DISTANCE);
  if (cat >= 0 && walk.catsWaitFor === 0) {
    walk.swipe = { cat, left: SWIPE_SECONDS };
    walk.catsWaitFor = CAT_SULKS;
    events.push({ type: "catSwipe" });
  }
  return events;
};
