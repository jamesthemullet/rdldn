// The hat stall outside Oxford Circus. It does nothing at all except show.
import type { Interactable, Point } from "./camden";
import { type Game, pay } from "./sim";

export const BEANIE_PRICE = 5;
/** Against the shops, out of the way of anybody walking past. */
export const BEANIE_STALL: Point = { x: 33.2, z: 204.9 };
export const BEANIE_SELLER: Interactable = { id: "beanies", x: BEANIE_STALL.x, z: 206.4, label: "A man selling hats", verb: "Browse" };

/** Returns false if he already has one, or can't afford it. */
export const buyBeanie = (game: Game): boolean => {
  if (game.beanie || !pay(game, BEANIE_PRICE)) return false;
  game.beanie = "on";
  return true;
};
/** Only if he has bought one. */
export const swapBeanie = (game: Pick<Game, "beanie">) => {
  if (game.beanie) game.beanie = game.beanie === "on" ? "off" : "on";
};
