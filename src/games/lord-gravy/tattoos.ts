// Ink from a made-up shop. It does nothing at all except show.
import { type Game, pay } from "./sim";

export const TATTOOS = [
  { id: "chicken", price: 8 },
  { id: "gravy-boat", price: 12 },
];

/** Returns false if he already has it, or can't afford it. */
export const getTattoo = (game: Game, id: string): boolean => {
  const tattoo = TATTOOS.find((design) => design.id === id);
  if (!tattoo || game.tattoos.includes(id) || !pay(game, tattoo.price)) return false;
  game.tattoos.push(id);
  return true;
};
