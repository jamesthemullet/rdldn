// Burnt Yorkshire puddings, which charge like bulls. They're too hard for the ladle until they've been through some gravy.
// No graphics in here, so all of it can be tested.
import type { Block, Interactable, Point } from "./camden";
import { type Crumb, dropCrumbs } from "./pigeons";
import { type Game, type GameEvent, hurtPlayer, isInLadleArc, resolveCollisions, type World } from "./sim";

/** The quiet ends of Soho, then the canal and the back of King's Cross. All of them are away from anywhere he has to stop. */
export const YORKIE_HOMES: Point[] = [
  { x: 60, z: 310.5 },
  { x: 134, z: 310.5 },
  { x: 68, z: 240 },
  { x: 66, z: 6 },
  { x: 158, z: 114 },
];
/** Somebody's dropped their gravy. Two by each of them, so there's always one to stand behind. */
export const SPILLS: Point[] = [
  { x: 65, z: 308.5 },
  { x: 54.5, z: 311 },
  { x: 128.5, z: 310.5 },
  { x: 139.5, z: 309 },
  { x: 65.5, z: 245 },
  { x: 70.5, z: 235 },
  { x: 60.5, z: 5.5 },
  { x: 71.5, z: 6.5 },
  { x: 152.5, z: 114.5 },
  { x: 163.5, z: 113.5 },
];
export const SPILL_RADIUS = 1.3;
export const YORKIE_SIGHT = 9;
/** How far from home it will bother going after him. */
const LEASH = 14;
const RADIUS = 0.8;
const TOUCHING = RADIUS + 0.4;
/** Quicker than he is, so running away doesn't work. Stepping aside does. */
const CHARGE_SPEED = 9.5;
const ROLL_HOME_SPEED = 2;
const AIM_SECONDS = 0.9;
const REST_SECONDS = 1.5;
/** It can't stop on time, which is how he gets it into the gravy. */
const OVERSHOOT = 4.5;
const SOGGY_SECONDS = 7;
const GONE_SECONDS = 60;
const RESPAWN_CLEARANCE = 14;
const CRUMB_EVERY = 1.6;
const NAPS_BEYOND = 50;

export type Yorkie = Point & {
  home: Point;
  heading: number;
  mode: "resting" | "aiming" | "charging";
  /** Seconds left of resting or aiming, or how far there is still to go when charging. */
  left: number;
  /** Seconds left of being soft enough to flatten. */
  soggyFor: number;
  goneFor: number;
  hitBySwing: number;
};
export type YorkieEvent = GameEvent | { type: "yorkieCharge" } | { type: "yorkieClonk" } | { type: "yorkieSoggy" } | { type: "yorkieFlattened"; at: Point };

export const createYorkies = (homes: Point[] = YORKIE_HOMES): Yorkie[] =>
  homes.map((home) => ({ ...home, home, heading: 0, mode: "resting", left: 0, soggyFor: 0, goneFor: 0, hitBySwing: 0 }));

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
const towards = (from: Point, to: Point) => Math.atan2(to.x - from.x, to.z - from.z);

/** Returns whether something solid stopped it. */
const roll = (yorkie: Yorkie, far: number, solids: Block[]) => {
  const next = { x: yorkie.x + Math.sin(yorkie.heading) * far, z: yorkie.z + Math.cos(yorkie.heading) * far };
  const free = resolveCollisions(next, RADIUS, solids);
  Object.assign(yorkie, free);
  return distance(free, next) > far / 2;
};

const stepYorkie = (yorkie: Yorkie, game: Game, crumbs: Crumb[], world: World, dt: number, random: () => number): YorkieEvent[] => {
  const { player } = game;
  if (yorkie.goneFor > 0) {
    yorkie.goneFor = Math.max(0, yorkie.goneFor - dt);
    if (yorkie.goneFor > 0) return [];
    if (distance(yorkie.home, player) < RESPAWN_CLEARANCE) {
      yorkie.goneFor = 1;
      return [];
    }
    Object.assign(yorkie, { ...yorkie.home, mode: "resting", left: 0, soggyFor: 0 });
  }
  if (distance(yorkie, player) > NAPS_BEYOND) return [];

  if (player.swing > 0 && yorkie.hitBySwing !== player.swingCount && isInLadleArc(player, yorkie)) {
    yorkie.hitBySwing = player.swingCount;
    if (yorkie.soggyFor === 0) return [{ type: "yorkieClonk" }];
    yorkie.goneFor = GONE_SECONDS;
    game.yorkies += 1;
    const at = { x: yorkie.x, z: yorkie.z };
    dropCrumbs(crumbs, at, 9, random);
    return [{ type: "yorkieFlattened", at }];
  }
  if (yorkie.soggyFor > 0) {
    yorkie.soggyFor = Math.max(0, yorkie.soggyFor - dt);
    return [];
  }

  if (yorkie.mode === "charging") {
    const far = Math.min(CHARGE_SPEED * dt, yorkie.left);
    const before = yorkie.left;
    const isStopped = roll(yorkie, far, world.solids);
    yorkie.left -= far;
    if (Math.floor(before / CRUMB_EVERY) !== Math.floor(yorkie.left / CRUMB_EVERY)) dropCrumbs(crumbs, yorkie, 1, random);
    if (yorkie.left <= 0 || isStopped) Object.assign(yorkie, { mode: "resting", left: REST_SECONDS });
    if (SPILLS.some((spill) => distance(spill, yorkie) < SPILL_RADIUS)) {
      Object.assign(yorkie, { mode: "resting", left: REST_SECONDS, soggyFor: SOGGY_SECONDS });
      return [{ type: "yorkieSoggy" }];
    }
    if (player.safe > 0 || distance(yorkie, player) > TOUCHING) return [];
    return [hurtPlayer(game, yorkie, "yorkie", world, random)];
  }

  const isAfterHim = distance(player, yorkie.home) < LEASH && distance(player, yorkie) < (yorkie.mode === "aiming" ? LEASH : YORKIE_SIGHT);
  yorkie.left = Math.max(0, yorkie.left - dt);
  if (yorkie.mode === "aiming") {
    if (!isAfterHim) {
      yorkie.mode = "resting";
      return [];
    }
    yorkie.heading = towards(yorkie, player);
    // From here on it only goes in a straight line.
    if (yorkie.left === 0) Object.assign(yorkie, { mode: "charging", left: distance(yorkie, player) + OVERSHOOT });
    return [];
  }
  if (yorkie.left > 0) return [];
  if (isAfterHim) {
    Object.assign(yorkie, { mode: "aiming", left: AIM_SECONDS, heading: towards(yorkie, player) });
    return [{ type: "yorkieCharge" }];
  }
  const gap = distance(yorkie, yorkie.home);
  if (gap > 0.1) {
    yorkie.heading = towards(yorkie, yorkie.home);
    roll(yorkie, Math.min(ROLL_HOME_SPEED * dt, gap), world.solids);
  }
  return [];
};
export const stepYorkies = (yorkies: Yorkie[], game: Game, crumbs: Crumb[], world: World, dt: number, random: () => number = Math.random): YorkieEvent[] =>
  yorkies.flatMap((yorkie) => stepYorkie(yorkie, game, crumbs, world, dt, random));

/** The man whose roof needs doing. A burnt Yorkshire pudding will outlast slate. */
export const ROOFER: Interactable = { id: "roofer", x: 48.8, z: 306.4, label: "A man fixing his roof", verb: "Talk" };
export const TILE_PRICE = 2;
export const TILES_NEEDED = 12;
export const tilesWanted = ({ yorkies, tilesSold }: Pick<Game, "yorkies" | "tilesSold">) => Math.min(yorkies, TILES_NEEDED - tilesSold);
/** Sells him as many as the roof still needs. Returns what he paid. */
export const sellTiles = (game: Game) => {
  const sold = tilesWanted(game);
  game.yorkies -= sold;
  game.tilesSold += sold;
  game.money += sold * TILE_PRICE;
  return sold * TILE_PRICE;
};
