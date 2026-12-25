// Roast Reputation: how well known he is. Worked out from what he has already done, so it is never saved.
import { guessBonus, PUBS, type Pub } from "./pubs";
import type { Quest } from "./quest";
import type { Game } from "./sim";

const PER_ROAST = 10;
/** On top of that, for knowing a good one when he eats it. */
const PER_GUESS: Record<number, number> = { 8: 5, 4: 3, 2: 1 };
/** Squashing peas only gets a man so far. */
const MOST_FOR_PEAS = 15;
const FOR_ELON = 10;
const FOR_POTATO = 10;

type Deeds = Pick<Game, "eatenAt" | "stamps" | "peasSquashed">;
export const reputationOf = ({ eatenAt, stamps, peasSquashed }: Deeds, { stage, hasPotato }: Pick<Quest, "stage" | "hasPotato">) => {
  const roasts = PUBS.reduce((total, { id, roast }) => {
    if (!roast || !eatenAt.includes(id)) return total;
    const guess = stamps[id]?.guess;
    return total + PER_ROAST + (guess === undefined ? 0 : (PER_GUESS[guessBonus(guess, roast.score)] ?? 0));
  }, 0);
  return roasts + Math.min(MOST_FOR_PEAS, peasSquashed) + (stage === "clue" ? FOR_ELON : 0) + (hasPotato ? FOR_POTATO : 0);
};

/** Whether a pub has heard of him. Most don't care. */
export const isLetIn = ({ needs = 0 }: Pub, reputation: number) => reputation >= needs;
