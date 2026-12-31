// The aggressive joggers on the canal towpath, who were in his very first review of King's Cross.
// They don't go round him. No graphics in here, so all of it can be tested.
import { type Game, type GameEvent, isInLadleArc, PLAYER_SPEED, type World } from "./sim";
import { createWeaver, isBesideWater, knockIn, type SplashEvent, TOWPATH_LENGTH, type Weaver, weave } from "./towpath";

/** The slowest of them. He's in a cape, and full of roast, so he can't outrun any of them on foot. */
const SPEED = PLAYER_SPEED + 1.1;
/** A lot more of them in January, when it's their New Year's resolution. */
export const joggersOut = (isJanuary: boolean) => (isJanuary ? 12 : 5);
/** How fast they go from one side of the path to the other. */
const SWERVE = 2.2;
const HIT_DISTANCE = 0.95;
const SHOUT_DISTANCE = 12;
const SHOVE = 9;
const SHOVED_SECONDS = 1.4;
const SULK_SECONDS = 3.5;

export type Jogger = Weaver & {
  speed: number;
  /** Seconds left of standing about being furious, with their watch paused. */
  pauseFor: number;
  hasShouted: boolean;
};
export type JoggerEvent = GameEvent | { type: "behindYou" } | { type: "shoved" } | SplashEvent | { type: "watchPaused" };

export const createJoggers = (howMany: number): Jogger[] =>
  Array.from({ length: howMany }, (_, i) => ({
    ...createWeaver(((i + 0.5) / howMany) * TOWPATH_LENGTH, i % 2 === 0 ? 1 : -1, i),
    speed: SPEED + (i % 3) * 0.4,
    pauseFor: 0,
    hasShouted: false,
  }));

/** Runs after step. */
export const stepJoggers = (joggers: Jogger[], game: Game, world: World, dt: number, random: () => number = Math.random): JoggerEvent[] => {
  const { player } = game;
  const events: JoggerEvent[] = [];
  for (const jogger of joggers) {
    if (jogger.pauseFor > 0) {
      jogger.pauseFor = Math.max(0, jogger.pauseFor - dt);
      continue;
    }
    if (player.swing > 0 && isInLadleArc(player, jogger)) {
      jogger.pauseFor = SULK_SECONDS;
      events.push({ type: "watchPaused" });
      continue;
    }
    if (jogger.glare) continue;
    weave(jogger, jogger.speed, SWERVE, player, dt, random);
    const { x, z } = jogger;

    const ahead = (player.x - x) * Math.sin(jogger.facing) + (player.z - z) * Math.cos(jogger.facing);
    const aside = Math.abs((player.x - x) * Math.cos(jogger.facing) - (player.z - z) * Math.sin(jogger.facing));
    if (ahead < 0 || ahead > SHOUT_DISTANCE) jogger.hasShouted = false;
    else if (!jogger.hasShouted && aside < 1.5) {
      jogger.hasShouted = true;
      events.push({ type: "behindYou" });
    }
    if (player.safe > 0 || Math.hypot(player.x - x, player.z - z) > HIT_DISTANCE) continue;
    if (isBesideWater(player)) {
      events.push(...knockIn(game, jogger, "canal", world, random));
      continue;
    }
    // Along the path, the way they're going.
    player.safe = SHOVED_SECONDS;
    player.push = { x: Math.sin(jogger.facing) * SHOVE, z: Math.cos(jogger.facing) * SHOVE };
    game.bikeFor = 0;
    events.push({ type: "shoved" });
  }
  return events;
};
