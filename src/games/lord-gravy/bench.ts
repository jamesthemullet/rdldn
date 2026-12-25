// A nap by the canal. It gets a skint, battered player going again, and no further: anything more
// would beat working for a living.
import { type Game, MAX_ENERGY } from "./sim";
import { SNACKS } from "./snacks";

const RESTED = MAX_ENERGY / 2;
/** Enough for some chips. */
const LOOSE_CHANGE = Math.min(...SNACKS.flatMap(({ price, energy }) => (energy > 0 ? [price] : [])));

/** It's still the same Sunday when he wakes: only a roast moves time on. Returns what people threw at him, in pounds. */
export const napOnBench = (game: Game): number => {
  const thrown = Math.max(0, LOOSE_CHANGE - game.money);
  game.money += thrown;
  game.energy = Math.max(game.energy, RESTED);
  game.queasyFor = 0;
  return thrown;
};
