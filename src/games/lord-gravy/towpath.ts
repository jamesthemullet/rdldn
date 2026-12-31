// How everybody gets about on the canal towpath, which is like the dodgems: nobody has a lane, and they all swerve
// about over the whole width of it. Also what happens to him when they hit him. No graphics in here.
import type { Point } from "./camden";
import { makeLine } from "./line";
import { CANAL_BRIDGES, CANAL_WATER, isInside } from "./london";
import { type Culprit, type Game, type GameEvent, hurtPlayer, type World } from "./sim";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/** How far either side of the middle they go. Minus is towards the water. Any further and they'd be in it, or a wall. */
export const EDGE = 2.3;
/** From Camden to the tunnel, this far over from the middle. It's the same length whichever side they're on. */
const lineAt = (aside: number) =>
  makeLine([
    { x: 47, z: 6 + aside },
    { x: 131 - aside, z: 6 + aside },
    { x: 131 - aside, z: 40 + aside },
    { x: 220, z: 40 + aside },
  ]);
const middle = lineAt(0);
export const TOWPATH_LENGTH = middle.length;
export const towpathAt = (along: number, aside: number) => lineAt(aside).at(along);
export const alongTowpath = middle.nearest;

/** Seconds between swerves. */
const SHORTEST = 0.5;
const LONGEST = 1.8;
/** Once they're this close they're committed, so that he has a chance of getting out of the way. */
const COMMITTED = 5;

export type Weaver = Point & {
  /** How far along the towpath they are. */
  along: number;
  direction: 1 | -1;
  facing: number;
  /** How far over they are, and where they're heading for. */
  aside: number;
  aim: number;
  swerveIn: number;
  /** What is left of the last bounce, along the path and across it. */
  knock: { along: number; aside: number };
  /** Who they have stopped to stare at, and seconds left of doing it. */
  glare: { at: Point; left: number } | null;
};

export const createWeaver = (along: number, direction: 1 | -1, i: number): Weaver => {
  // Spread out, so that they don't set off in a line.
  const aside = (((i * 2) % 5) / 2 - 1) * EDGE;
  const { x, z, heading } = towpathAt(along, aside);
  return { x, z, along, direction, facing: direction === 1 ? heading : heading + Math.PI, aside, aim: aside, swerveIn: 0, knock: { along: 0, aside: 0 }, glare: null };
};

/** Along a bit, and over a bit. */
export const weave = (who: Weaver, speed: number, swerve: number, player: Point, dt: number, random: () => number) => {
  who.swerveIn -= dt;
  if (who.swerveIn <= 0 && Math.hypot(player.x - who.x, player.z - who.z) > COMMITTED) {
    who.swerveIn = SHORTEST + random() * (LONGEST - SHORTEST);
    who.aim = (random() * 2 - 1) * EDGE;
  }
  const over = who.aim - who.aside;
  who.aside += Math.sign(over) * Math.min(Math.abs(over), swerve * dt);
  who.along = clamp(who.along + who.direction * speed * dt, 0, TOWPATH_LENGTH);
  if (who.along === 0 || who.along === TOWPATH_LENGTH) who.direction = who.along === 0 ? 1 : -1;
  const { x, z } = towpathAt(who.along, who.aside);
  if (x !== who.x || z !== who.z) who.facing = Math.atan2(x - who.x, z - who.z);
  Object.assign(who, { x, z });
};

/** Any closer together than this and they bounce. */
const BUMP = 1.1;
const BACK = 11;
const SIDEWAYS = 7;
/** Seconds of keeping away from whoever it was. */
const WARY_SECONDS = 0.8;
/** How often they stop to stare at each other afterwards. */
const GLARE_CHANCE = 0.3;
export const GLARE_SECONDS = 1.6;
const isStillBouncing = ({ knock }: Weaver) => Math.abs(knock.along) > 1;

/** Runs after everybody has moved. Anybody standing still gets shunted as well. Returns where any staring has started. */
export const bounce = (everyone: Weaver[], dt: number, random: () => number = Math.random): Point[] => {
  const glares: Point[] = [];
  everyone.forEach((one, i) => {
    for (const other of everyone.slice(i + 1)) {
      if (Math.hypot(one.x - other.x, one.z - other.z) > BUMP) continue;
      if (![one, other].some((who) => who.glare || isStillBouncing(who)) && random() < GLARE_CHANCE) {
        one.glare = { at: other, left: GLARE_SECONDS };
        other.glare = { at: one, left: GLARE_SECONDS };
        glares.push({ x: one.x, z: one.z });
      }
      const back = one.along < other.along ? -1 : 1;
      const side = one.aside < other.aside ? -1 : 1;
      for (const [who, way] of [[one, 1], [other, -1]] as const) {
        who.knock = { along: back * way * BACK, aside: side * way * SIDEWAYS };
        who.aim = side * way * EDGE;
        who.swerveIn = WARY_SECONDS;
      }
    }
  });
  const fade = Math.exp(-8 * dt);
  for (const who of everyone) {
    who.along = clamp(who.along + who.knock.along * dt, 0, TOWPATH_LENGTH);
    who.aside = clamp(who.aside + who.knock.aside * dt, -EDGE, EDGE);
    who.knock = { along: who.knock.along * fade, aside: who.knock.aside * fade };
    const { x, z } = towpathAt(who.along, who.aside);
    Object.assign(who, { x, z });
  }
  // Once they've all moved, so that they look each other in the eye.
  for (const who of everyone) {
    if (!who.glare) continue;
    who.facing = Math.atan2(who.glare.at.x - who.x, who.glare.at.z - who.z);
    who.glare.left -= dt;
    if (who.glare.left <= 0) who.glare = null;
  }
  return glares;
};

/** The nearest bit of canal, a little way out from the edge, and not under a bridge. */
export const nearestWater = ({ x, z }: Point): Point => {
  const spots = CANAL_WATER.map(({ minX, maxX, minZ, maxZ }) => ({ x: clamp(x, minX + 1, maxX - 1), z: clamp(z, minZ + 1, maxZ - 1) }));
  const away = (at: Point) => Math.hypot(at.x - x, at.z - z);
  const spot = spots.reduce((best, each) => (away(each) < away(best) ? each : best));
  const bridge = CANAL_BRIDGES.find((each) => isInside(spot, each));
  if (!bridge) return spot;
  return { x: spot.x < (bridge.minX + bridge.maxX) / 2 ? bridge.minX - 1 : bridge.maxX + 1, z: spot.z };
};

/** Any closer to the water than this and he goes in. */
export const TOO_CLOSE = 2.3;
export const isBesideWater = ({ x, z }: Point) =>
  CANAL_WATER.some(({ minX, maxX, minZ, maxZ }) => Math.hypot(Math.max(minX - x, 0, x - maxX), Math.max(minZ - z, 0, z - maxZ)) < TOO_CLOSE);

export const SWIM_SECONDS = 2;
/** Seconds of being left alone once he's out. */
const DRIPPING_SECONDS = 1.2;
export type SplashEvent = { type: "splash"; at: Point };

/** Into the canal. He climbs out by himself, where he went in. */
export const knockIn = (game: Game, from: Point, by: Culprit, world: World, random: () => number): (GameEvent | SplashEvent)[] => {
  const at = nearestWater(game.player);
  const hurt = hurtPlayer(game, from, by, world, random);
  // Unless that finished him off, and he's already on the night bus.
  if (hurt.type === "hurt") {
    game.swim = { at, left: SWIM_SECONDS };
    Object.assign(game.player, { push: { x: 0, z: 0 }, safe: SWIM_SECONDS + DRIPPING_SECONDS });
  }
  return [{ type: "splash", at }, hurt];
};
