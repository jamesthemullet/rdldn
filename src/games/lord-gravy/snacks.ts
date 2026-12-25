// Food from the market. It keeps him going between roasts, but never as well as a roast does.
// The stalls are made up, so they can be as bad as they like.
import { type Game, MAX_ENERGY, pay } from "./sim";

export type Snack = {
  id: string;
  price: number;
  energy: number;
  /** Seconds of regret. */
  queasy?: number;
};
export const SNACKS: Snack[] = [
  { id: "chips", price: 3, energy: 1 },
  { id: "wrap", price: 6, energy: 3 },
  { id: "wine", price: 5, energy: 1, queasy: 5 },
  { id: "falafel", price: 2, energy: -1, queasy: 8 },
];

/** There's no point paying for energy he hasn't got room for. The falafel is always pointless. */
export const isTooFullFor = (game: Game, { energy }: Snack) => energy > 0 && game.energy === MAX_ENERGY;

/** Returns false if he can't afford it, or has no room. */
export const buySnack = (game: Game, snack: Snack): boolean => {
  if (isTooFullFor(game, snack) || !pay(game, snack.price)) return false;
  // Even the falafel leaves him a little.
  game.energy = Math.min(MAX_ENERGY, Math.max(1, game.energy + snack.energy));
  game.queasyFor = snack.queasy ?? game.queasyFor;
  return true;
};
