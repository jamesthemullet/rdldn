// The gravy at The Islington Town House: getting his money back, and what it does to the road and his boots.
// No graphics in here, so all of it can be tested. The words are in dialogue.ts.
import type { Block, Interactable, Point } from "./camden";
import { isInside, type Patch } from "./london";
import { EVERY_ROAST } from "./pubs";
import type { Game } from "./sim";

export const TAR_PUB = "islington-town-house";

/** To the penny, because he's going to check. */
export const percentOff = (price: number, percent: number) => Math.round(price * percent) / 100;

/** Outside the pub, where there's no traffic. */
export const TAR_ROAD: Patch = { minX: 247, maxX: 259.4, minZ: 70.1, maxZ: 73.4 };
export const FOREMAN: Interactable = { id: "tar-gang", x: 260.8, z: 69.2, label: "Barry Cade, resurfacing", verb: "Talk" };
/** Where the steamroller waits until there's something to roll. */
const PARKED = 261.6;
const ROLLER_SIZE = { z: 71.8, w: 2.8, d: 1.8 };
const ROLLER_SPEED = 1.7;
/** How close he can be to the front of it before it stops. */
const BRAKES = 1.2;
/** Not saved. */
export type Roller = { x: number; direction: 1 | -1; isBlocked: boolean };
export const createRoller = (): Roller => ({ x: PARKED, direction: -1, isBlocked: false });
export const rollerBlock = ({ x }: Roller): Block => ({ x, ...ROLLER_SIZE });
/** Hard at it, watching. */
export const TAR_GANG: Point[] = [
  { x: 249, z: 74.6 },
  { x: 251.2, z: 74.8 },
  { x: 257.6, z: 74.7 },
];
export const TAR_SOLIDS: Block[] = TAR_GANG.map((at) => ({ ...at, w: 0.8, d: 0.8 }));

type Eaten = Pick<Game, "eatenAt" | "stamps">;
const roastsSince = ({ stamps }: Eaten) => {
  const tarred = stamps[TAR_PUB];
  return tarred ? EVERY_ROAST.filter(({ id }) => id !== TAR_PUB && stamps[id]?.sundays > tarred.sundays) : null;
};

/** They've run out of tar until he eats there. Then it's wet until his next roast. */
export type RoadState = "unlaid" | "wet" | "set";
export const roadState = (game: Eaten): RoadState => {
  if (!game.eatenAt.includes(TAR_PUB)) return "unlaid";
  return roastsSince(game)?.length === 0 ? "wet" : "set";
};

/** Up and down the new road for ever. It stops for him, and returns true when it does. */
export const stepRoller = (roller: Roller, game: Game, dt: number): boolean => {
  if (roadState(game) === "unlaid") return false;
  const { w, d, z } = ROLLER_SIZE;
  const ahead = (game.player.x - roller.x) * roller.direction;
  const wasBlocked = roller.isBlocked;
  roller.isBlocked = ahead > 0 && ahead < w / 2 + BRAKES && Math.abs(game.player.z - z) < d / 2 + 0.6;
  if (roller.isBlocked) return !wasBlocked;
  roller.x += roller.direction * ROLLER_SPEED * dt;
  if (roller.x < TAR_ROAD.minX + w / 2) roller.direction = 1;
  if (roller.x > TAR_ROAD.maxX - w / 2) roller.direction = -1;
  return false;
};

const GOOD_ROAST = 8;
/** It's all down his front, and only a really good roast will shift it. */
export const isStained = (game: Eaten) => roastsSince(game)?.every(({ roast }) => roast.score < GOOD_ROAST) ?? false;

export const MOST_PRINTS = 60;
/** How far it takes to walk it off, in footprints. */
const PRINTS_EACH = 45;
const STRIDE = 0.8;
export type Print = Point & { facing: number };
/** Not saved. */
export type Boots = { prints: Print[]; stickyFor: number; last: Point | null; isOnTar: boolean };
export const createBoots = (): Boots => ({ prints: [], stickyFor: 0, last: null, isOnTar: false });

/** Slows him down on the wet bit, and leaves footprints after it. Returns true as he steps on. */
export const stepBoots = (boots: Boots, game: Game): boolean => {
  const { player } = game;
  const isOnTar = roadState(game) === "wet" && isInside(player, TAR_ROAD);
  const hasSteppedOn = isOnTar && !boots.isOnTar;
  boots.isOnTar = isOnTar;
  game.isStuckInTar = isOnTar;
  if (isOnTar) {
    boots.stickyFor = PRINTS_EACH;
    boots.last = { x: player.x, z: player.z };
    return hasSteppedOn;
  }
  if (boots.stickyFor === 0 || !boots.last) return false;
  const gone = Math.hypot(player.x - boots.last.x, player.z - boots.last.z);
  if (gone < STRIDE) return false;
  boots.last = { x: player.x, z: player.z };
  // The Tube, a night bus or a pub.
  if (gone > STRIDE * 4) return false;
  boots.stickyFor -= 1;
  const side = boots.stickyFor % 2 === 0 ? 0.2 : -0.2;
  boots.prints.push({ x: player.x + Math.cos(player.facing) * side, z: player.z - Math.sin(player.facing) * side, facing: player.facing });
  if (boots.prints.length > MOST_PRINTS) boots.prints.shift();
  return false;
};
