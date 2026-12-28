// Roast Reputation: how well known he is. Worked out from what he has already done, so it is never saved.
import { EVERY_ROAST, guessBonus, type Pub } from "./pubs";
import type { Quest } from "./quest";
import type { Game } from "./sim";

const PER_ROAST = 10;
/** On top of that, for knowing a good one when he eats it. */
const PER_GUESS: Record<number, number> = { 8: 5, 4: 3, 2: 1 };
const FOR_ELON = 10;
const FOR_POTATO = 10;
const FOR_TAR = 10;
const PER_DEBATE = 5;
/** After that, everybody has heard the speech. */
const MOST_DEBATES = 3;

type Deeds = Pick<Game, "eatenAt" | "stamps" | "debatesWon"> & Partial<Pick<Game, "tar">>;
export const reputationOf = ({ eatenAt, stamps, debatesWon, tar }: Deeds, { stage, hasPotato, hunt }: Pick<Quest, "stage" | "hasPotato"> & Partial<Pick<Quest, "hunt">>) => {
  const roasts = EVERY_ROAST.reduce((total, { id, roast }) => {
    if (!eatenAt.includes(id)) return total;
    const guess = stamps[id]?.guess;
    return total + PER_ROAST + (guess === undefined ? 0 : (PER_GUESS[guessBonus(guess, roast.score)] ?? 0));
  }, 0);
  return roasts + (stage === "clue" ? FOR_ELON : 0) + (hasPotato ? FOR_POTATO : 0) + (hunt?.isFound ? FOR_POTATO : 0) + (tar?.stage === "set" ? FOR_TAR : 0) + Math.min(MOST_DEBATES, debatesWon) * PER_DEBATE;
};

/** Whether a pub has heard of him. Most don't care. */
export const isLetIn = ({ needs = 0 }: Pub, reputation: number) => reputation >= needs;
