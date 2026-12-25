// The Easter egg hunt. One of the eggs is a pea in disguise.
import type { Point } from "./camden";
import { type Game, type GameEvent, hurtPlayer, isInLadleArc, MAX_ENERGY, type World } from "./sim";

export const EGGS: Point[] = [
  { x: -18.2, z: 11 },
  { x: 29, z: 23.4 },
  { x: -3.6, z: -33 },
  { x: -26, z: -30 },
  { x: 18.75, z: -13 },
  { x: -12, z: 33.5 },
];
export const REAL_EGGS = EGGS.length - 1;
export const HUNT_PRIZE = 10;
const REACH = 1;

export type EggEvent = GameEvent | { type: "egg"; found: number } | { type: "allEggs" } | { type: "peaEgg" };

/** Which egg is the pea. It changes from one Easter to the next. */
export const disguisedEgg = ({ sundays }: Pick<Game, "sundays">) => sundays % EGGS.length;

const eggsFound = (game: Game) => game.eggs.filter((egg) => egg !== disguisedEgg(game)).length;

/** Runs after step, on Easter Sunday only. */
export const stepEggs = (game: Game, world: World, random: () => number = Math.random): EggEvent[] => {
  const { player } = game;
  for (const [i, egg] of EGGS.entries()) {
    if (game.eggs.includes(i)) continue;
    const isTouching = Math.hypot(egg.x - player.x, egg.z - player.z) <= REACH;
    if (i === disguisedEgg(game)) {
      // Anyone suspicious enough to hit it first gets the credit.
      if (player.swing > 0 && isInLadleArc(player, egg)) {
        game.eggs.push(i);
        game.peasSquashed += 1;
        return [{ type: "peaSquashed", at: egg }];
      }
      if (!isTouching || player.safe > 0) continue;
      game.eggs.push(i);
      return [{ type: "peaEgg" }, hurtPlayer(game, egg, "peas", world, random)];
    }
    if (!isTouching) continue;
    game.eggs.push(i);
    game.energy = Math.min(MAX_ENERGY, game.energy + 1);
    const found = eggsFound(game);
    if (found < REAL_EGGS) return [{ type: "egg", found }];
    game.money += HUNT_PRIZE;
    return [{ type: "allEggs" }];
  }
  return [];
};
