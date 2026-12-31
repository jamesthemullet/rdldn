// Cyclists on the canal towpath, who think it's a velodrome. They use the whole width of it, like the joggers, so
// nowhere is safe for long. Get the ladle in first and it's them who goes in the canal.
// No graphics in here, so all of it can be tested.
import type { Point } from "./camden";
import { type Game, type GameEvent, hurtPlayer, isInLadleArc, PLAYER_SPEED, type World } from "./sim";
import { alongTowpath, createWeaver, isBesideWater, knockIn, nearestWater, type SplashEvent, TOWPATH_LENGTH, type Weaver, weave } from "./towpath";

/** Everybody got a bike for Christmas. */
export const JANUARY_CYCLISTS = 7;
export const cyclistsOut = (isJanuary: boolean) => (isJanuary ? JANUARY_CYCLISTS : 3);
const SPEED = PLAYER_SPEED + 3;
/** How fast they go from one side of the path to the other. */
const SWERVE = 3.2;
const HIT_DISTANCE = 0.9;
/** Far enough off that he has about a second, even when they're coming straight at him. */
const BELL_DISTANCE = 16;
/** Seconds of stopping to blame him for it. */
const BLAME_SECONDS = 1.8;
/** Seconds in the canal, and then getting the weed out of the gears. */
export const SUNK_SECONDS = 12;

export type TowpathCyclist = Weaver & {
  hasRung: boolean;
  stoppedFor: number;
  sunkFor: number;
};
export type TowpathCyclistEvent = GameEvent | SplashEvent | { type: "bell" } | { type: "sunk"; at: Point };

export const createTowpathCyclists = (howMany: number): TowpathCyclist[] =>
  Array.from({ length: howMany }, (_, i) => ({
    ...createWeaver(((i + 0.8) / howMany) * TOWPATH_LENGTH, i % 2 === 0 ? -1 : 1, i),
    hasRung: false,
    stoppedFor: 0,
    sunkFor: 0,
  }));

/** Runs after step. */
export const stepTowpathCyclists = (cyclists: TowpathCyclist[], game: Game, world: World, dt: number, random: () => number = Math.random): TowpathCyclistEvent[] => {
  const { player } = game;
  const events: TowpathCyclistEvent[] = [];
  for (const cyclist of cyclists) {
    if (cyclist.sunkFor > 0) {
      cyclist.sunkFor = Math.max(0, cyclist.sunkFor - dt);
      if (cyclist.sunkFor > 0) continue;
      // Climbs out at whichever end he's nowhere near.
      const isNearStart = alongTowpath(player) < TOWPATH_LENGTH / 2;
      Object.assign(cyclist, createWeaver(isNearStart ? TOWPATH_LENGTH : 0, isNearStart ? -1 : 1, 0), { hasRung: false });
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
    if (cyclist.glare) continue;
    weave(cyclist, SPEED, SWERVE, player, dt, random);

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
    if (isBesideWater(player)) events.push(...knockIn(game, cyclist, "towpathCyclist", world, random));
    else events.push(hurtPlayer(game, cyclist, "towpathCyclist", world, random));
  }
  return events;
};
