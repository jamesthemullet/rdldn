// The ones who ride on the pavement. No graphics in here, so all of it can be tested.
import type { Point } from "./camden";
import { type Crowd, PATHS, PERSONAL_SPACE, roadAhead } from "./crowd";
import { type Game, type GameEvent, hurtPlayer, type World } from "./sim";

const SPEED = 4.2;
/** Stuck behind somebody with shopping. */
const CRAWL = 1.2;
const STEER = 2.6;
const LOOKS_AHEAD = 5;
/** Far enough off that he has time to get out of the way. */
const BELL_DISTANCE = 8;
const HIT_DISTANCE = 0.9;
/** Any slower than this and it's him who has walked into them. */
const HARMLESS = 1.5;
const SORRY_SECONDS = 1.5;

export type PavementCyclist = Point & {
  /** Which side of the High Street, out of the first two PATHS. */
  path: 0 | 1;
  direction: 1 | -1;
  speed: number;
  hasRung: boolean;
  /** Seconds left of stopping to blame him for it. */
  stoppedFor: number;
};
export type CyclistEvent = GameEvent | { type: "bell" };

/** One each side, and neither of them near where he starts. */
export const createPavementCyclists = (): PavementCyclist[] => [
  { path: 0, x: 3.4, z: -20, direction: 1, speed: SPEED, hasRung: false, stoppedFor: 0 },
  { path: 1, x: -3.4, z: -50, direction: -1, speed: SPEED, hasRung: false, stoppedFor: 0 },
];

const stayOnPavement = (at: Point, { side, nearest, furthest }: (typeof PATHS)[number]) => {
  at.x = side * Math.min(furthest, Math.max(nearest, at.x * side));
};

/** Whether it's safe to cross a road, by its place in ROADS, at this far along it. */
type IsClear = (road: number, x: number) => boolean;

const ride = (cyclist: PavementCyclist, people: Point[], dt: number, isClear: IsClear) => {
  const path = PATHS[cyclist.path];
  const { side, nearest, furthest, minZ, maxZ } = path;
  if (cyclist.stoppedFor > 0) {
    cyclist.stoppedFor = Math.max(0, cyclist.stoppedFor - dt);
    cyclist.speed = 0;
    return;
  }
  if (cyclist.direction === 1 ? cyclist.z > maxZ : cyclist.z < minZ) cyclist.direction = cyclist.direction === 1 ? -1 : 1;
  // Red lights mean nothing to them, but buses do.
  const road = roadAhead(cyclist);
  if (road >= 0 && !isClear(road, cyclist.x)) {
    cyclist.speed = 0;
    return;
  }
  const aheadOf = ({ z }: Point) => (z - cyclist.z) * cyclist.direction;
  const [inTheWay] = people
    .filter((person) => aheadOf(person) > 0 && aheadOf(person) < LOOKS_AHEAD && Math.abs(person.x - cyclist.x) < PERSONAL_SPACE)
    .sort((a, b) => aheadOf(a) - aheadOf(b));
  if (inTheWay) {
    // Round whichever side of them has more pavement.
    const way = inTheWay.x * side > (nearest + furthest) / 2 ? -side : side;
    cyclist.x += way * STEER * dt;
  }
  const wanted = inTheWay && aheadOf(inTheWay) < 1.4 ? CRAWL : SPEED;
  cyclist.speed += Math.min(4 * dt, Math.max(-14 * dt, wanted - cyclist.speed));
  cyclist.z += cyclist.speed * cyclist.direction * dt;
  stayOnPavement(cyclist, path);
};

/** Runs after step and stepCrowd. They go round everybody except him. */
export const stepPavementCyclists = (
  cyclists: PavementCyclist[],
  game: Game,
  crowd: Crowd,
  world: World,
  dt: number,
  isClear: IsClear = () => true,
  random: () => number = Math.random
): CyclistEvent[] => {
  const { player } = game;
  const events: CyclistEvent[] = [];
  for (const cyclist of cyclists) {
    ride(cyclist, crowd, dt, isClear);
    for (const walker of crowd) {
      const gap = walker.x - cyclist.x;
      if (Math.abs(walker.z - cyclist.z) > PERSONAL_SPACE || Math.abs(gap) > 0.7) continue;
      // They hop out of the way. They're used to it.
      walker.x += (gap < 0 ? -1 : 1) * STEER * dt;
      stayOnPavement(walker, PATHS[cyclist.path]);
    }
    const ahead = (player.z - cyclist.z) * cyclist.direction;
    const isComing = ahead > 0 && ahead < BELL_DISTANCE && Math.abs(player.x - cyclist.x) < 1.5;
    if (isComing && !cyclist.hasRung && cyclist.speed > HARMLESS) events.push({ type: "bell" });
    if (isComing) cyclist.hasRung = true;
    else if (Math.abs(ahead) > BELL_DISTANCE) cyclist.hasRung = false;

    const isTouching = Math.hypot(player.x - cyclist.x, player.z - cyclist.z) < HIT_DISTANCE;
    if (!isTouching || cyclist.speed < HARMLESS || player.safe > 0) continue;
    cyclist.stoppedFor = SORRY_SECONDS;
    events.push(hurtPlayer(game, cyclist, "cyclist", world, random));
  }
  return events;
};
