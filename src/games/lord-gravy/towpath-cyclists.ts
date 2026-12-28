// Cyclists on the canal towpath, who think it's a velodrome. They have the lane next to the joggers', so the only
// safe place is right beside the wall. Get the ladle in first and it's them who goes in the canal.
// No graphics in here, so all of it can be tested.
import type { Point } from "./camden";
import { makeLine } from "./line";
import { CANAL_WATER } from "./london";
import { type Game, type GameEvent, hurtPlayer, isInLadleArc, PLAYER_SPEED, type World } from "./sim";

/** Further from the water than the joggers, all the way along. */
const CYCLING_LINE: Point[] = [
  { x: 47, z: 6.7 },
  { x: 130.3, z: 6.7 },
  { x: 130.3, z: 40.7 },
  { x: 220, z: 40.7 },
];
const line = makeLine(CYCLING_LINE);
export const CYCLING_LENGTH = line.length;
export const cyclingAlong = line.at;
/** Everybody got a bike for Christmas. */
export const JANUARY_CYCLISTS = 7;
export const cyclistsOut = (isJanuary: boolean) => (isJanuary ? JANUARY_CYCLISTS : 3);
const SPEED = PLAYER_SPEED + 3;
const HIT_DISTANCE = 0.9;
/** Far enough off that he has about a second, even when they're coming straight at him. */
const BELL_DISTANCE = 16;
/** Seconds of stopping to blame him for it. */
const BLAME_SECONDS = 1.8;
/** Seconds in the canal, and then getting the weed out of the gears. */
export const SUNK_SECONDS = 12;

export type TowpathCyclist = Point & {
  /** How far along the line they are. */
  along: number;
  direction: 1 | -1;
  facing: number;
  hasRung: boolean;
  stoppedFor: number;
  sunkFor: number;
};
export type TowpathCyclistEvent = GameEvent | { type: "bell" } | { type: "sunk"; at: Point };

const place = (cyclist: TowpathCyclist) => {
  const { x, z, heading } = cyclingAlong(cyclist.along);
  Object.assign(cyclist, { x, z, facing: cyclist.direction === 1 ? heading : heading + Math.PI });
};

export const createTowpathCyclists = (howMany: number): TowpathCyclist[] =>
  Array.from({ length: howMany }, (_, i) => {
    const cyclist: TowpathCyclist = { x: 0, z: 0, along: ((i + 0.8) / howMany) * CYCLING_LENGTH, direction: i % 2 === 0 ? -1 : 1, facing: 0, hasRung: false, stoppedFor: 0, sunkFor: 0 };
    place(cyclist);
    return cyclist;
  });

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
/** The nearest bit of canal, a little way out from the edge. */
const nearestWater = ({ x, z }: Point): Point => {
  const spots = CANAL_WATER.map(({ minX, maxX, minZ, maxZ }) => ({ x: clamp(x, minX + 1, maxX - 1), z: clamp(z, minZ + 1, maxZ - 1) }));
  const away = (at: Point) => Math.hypot(at.x - x, at.z - z);
  return spots.reduce((best, spot) => (away(spot) < away(best) ? spot : best));
};

/** Runs after step. */
export const stepTowpathCyclists = (cyclists: TowpathCyclist[], game: Game, world: World, dt: number, random: () => number = Math.random): TowpathCyclistEvent[] => {
  const { player } = game;
  const events: TowpathCyclistEvent[] = [];
  for (const cyclist of cyclists) {
    if (cyclist.sunkFor > 0) {
      cyclist.sunkFor = Math.max(0, cyclist.sunkFor - dt);
      if (cyclist.sunkFor > 0) continue;
      // Climbs out at whichever end he's nowhere near.
      const isNearStart = line.nearest(player) < CYCLING_LENGTH / 2;
      Object.assign(cyclist, { along: isNearStart ? CYCLING_LENGTH : 0, direction: isNearStart ? -1 : 1, hasRung: false });
      place(cyclist);
    }
    if (cyclist.stoppedFor > 0) {
      cyclist.stoppedFor = Math.max(0, cyclist.stoppedFor - dt);
      continue;
    }
    if (player.swing > 0 && isInLadleArc(player, cyclist)) {
      cyclist.sunkFor = SUNK_SECONDS;
      events.push({ type: "sunk", at: nearestWater(cyclist) });
      continue;
    }
    cyclist.along += cyclist.direction * SPEED * dt;
    if (cyclist.along <= 0 || cyclist.along >= CYCLING_LENGTH) cyclist.direction = cyclist.along <= 0 ? 1 : -1;
    place(cyclist);

    const { x, z, facing } = cyclist;
    const ahead = (player.x - x) * Math.sin(facing) + (player.z - z) * Math.cos(facing);
    const aside = Math.abs((player.x - x) * Math.cos(facing) - (player.z - z) * Math.sin(facing));
    if (ahead < 0 || ahead > BELL_DISTANCE) cyclist.hasRung = false;
    else if (!cyclist.hasRung && aside < 1.5) {
      cyclist.hasRung = true;
      events.push({ type: "bell" });
    }
    if (player.safe > 0 || Math.hypot(player.x - x, player.z - z) > HIT_DISTANCE) continue;
    cyclist.stoppedFor = BLAME_SECONDS;
    events.push(hurtPlayer(game, cyclist, "towpathCyclist", world, random));
  }
  return events;
};
