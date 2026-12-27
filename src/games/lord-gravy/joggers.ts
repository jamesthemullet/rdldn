// The aggressive joggers on the canal towpath, who were in his very first review of King's Cross.
// They don't go round him. No graphics in here, so all of it can be tested.
import type { Point } from "./camden";
import { CANAL_WATER } from "./london";
import { type Game, type GameEvent, hurtPlayer, isInLadleArc, type World } from "./sim";

/** Beside the water, all the way from Camden to the tunnel. Anybody walking on the far side is safe. */
export const JOGGING_LINE: Point[] = [
  { x: 47, z: 4.9 },
  { x: 132.1, z: 4.9 },
  { x: 132.1, z: 38.9 },
  { x: 220, z: 38.9 },
];
const LEGS = JOGGING_LINE.slice(1).map((to, i) => {
  const from = JOGGING_LINE[i];
  return { from, to, length: Math.hypot(to.x - from.x, to.z - from.z) };
});
export const LINE_LENGTH = LEGS.reduce((total, { length }) => total + length, 0);
const SPEED = 5;
const HIT_DISTANCE = 0.95;
const SHOUT_DISTANCE = 9;
/** Any closer to the water than this and he goes in. */
export const TOO_CLOSE = 2.3;
const SHOVE = 9;
const SHOVED_SECONDS = 1.4;
const SULK_SECONDS = 3.5;

export type Jogger = Point & {
  /** How far along the line they are. */
  along: number;
  direction: 1 | -1;
  speed: number;
  facing: number;
  /** Seconds left of standing about being furious, with their watch paused. */
  pauseFor: number;
  hasShouted: boolean;
};
export type JoggerEvent = GameEvent | { type: "behindYou" } | { type: "shoved" } | { type: "splash"; at: Point } | { type: "watchPaused" };

export const pointAlong = (along: number): Point & { heading: number } => {
  let left = Math.min(LINE_LENGTH, Math.max(0, along));
  const leg = LEGS.find(({ length }, i) => {
    if (left <= length || i === LEGS.length - 1) return true;
    left -= length;
    return false;
  }) ?? LEGS[0];
  const share = left / leg.length;
  return {
    x: leg.from.x + (leg.to.x - leg.from.x) * share,
    z: leg.from.z + (leg.to.z - leg.from.z) * share,
    heading: Math.atan2(leg.to.x - leg.from.x, leg.to.z - leg.from.z),
  };
};

export const createJoggers = (howMany: number): Jogger[] =>
  Array.from({ length: howMany }, (_, i) => {
    const along = ((i + 0.5) / howMany) * LINE_LENGTH;
    const { x, z, heading } = pointAlong(along);
    const direction = i % 2 === 0 ? 1 : -1;
    return { x, z, along, direction, speed: SPEED + (i % 3) * 0.4, facing: direction === 1 ? heading : heading + Math.PI, pauseFor: 0, hasShouted: false };
  });

const toWater = ({ x, z }: Point) =>
  Math.min(...CANAL_WATER.map(({ minX, maxX, minZ, maxZ }) => Math.hypot(Math.max(minX - x, 0, x - maxX), Math.max(minZ - z, 0, z - maxZ))));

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
    jogger.along += jogger.direction * jogger.speed * dt;
    if (jogger.along <= 0 || jogger.along >= LINE_LENGTH) jogger.direction = jogger.along <= 0 ? 1 : -1;
    const { x, z, heading } = pointAlong(jogger.along);
    Object.assign(jogger, { x, z, facing: jogger.direction === 1 ? heading : heading + Math.PI });

    const ahead = (player.x - x) * Math.sin(jogger.facing) + (player.z - z) * Math.cos(jogger.facing);
    const aside = Math.abs((player.x - x) * Math.cos(jogger.facing) - (player.z - z) * Math.sin(jogger.facing));
    if (ahead < 0 || ahead > SHOUT_DISTANCE) jogger.hasShouted = false;
    else if (!jogger.hasShouted && aside < 1.5) {
      jogger.hasShouted = true;
      events.push({ type: "behindYou" });
    }
    if (player.safe > 0 || Math.hypot(player.x - x, player.z - z) > HIT_DISTANCE) continue;
    if (toWater(player) < TOO_CLOSE) {
      const at = { x: player.x, z: player.z };
      const hurt = hurtPlayer(game, jogger, "canal", world, random);
      // He climbs out by himself, so there's no need to throw him anywhere.
      player.push = { x: 0, z: 0 };
      events.push({ type: "splash", at }, hurt);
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
