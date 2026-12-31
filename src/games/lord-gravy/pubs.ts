// Facts from the reviews: price paid, score out of 10 and where to read it.
import { sundayAfter } from "./calendar";

export type Roast = { price: number; score: number };
/** A second review, for anywhere he can go back to once it's that year. It has its own room, stamp and score. */
export type Revisit = { id: string; slug: string; roast: Roast; year: number; /** If it has changed hands since: what it says over the door, and what they painted it. */ front?: { sign: string; wall: string } };
export type Pub = {
  id: string;
  slug: string;
  roast?: Roast;
  /** Ordered and eaten on the street, so there is no inside. */
  isStall?: boolean;
  revisit?: Revisit;
  /** Gone in real life. Once he has had every roast it did, it's boarded up and haunted. If it was taken over, that's only until the new one opens. */
  hasClosed?: boolean;
  /** How many Sundays ahead he has to book. */
  booksAhead?: number;
  /** Where it is, if it isn't Camden. */
  area?: "soho" | "notting-hill" | "kings-cross" | "baker-street" | "kentish-town" | "harrow";
  /** Only lets him in while he's undercover. See mission.ts. */
  isUndercover?: boolean;
  /** The Roast Reputation it takes to get a table. Made up for the game, unlike the rest of these. */
  needs?: number;
};

export const PUBS: Pub[] = [
  { id: "spread-eagle", slug: "the-spread-eagle-camden", roast: { price: 16, score: 7.19 } },
  { id: "lock-tavern", slug: "the-lock-tavern-camden", roast: { price: 23, score: 3.5 } },
  // The review says it stopped doing roasts in 2018, so this is where he works instead.
  { id: "enterprise", slug: "enterprise-public-house-camden" },
  { id: "lord-southampton", slug: "the-lord-southampton-kentish-town", roast: { price: 24, score: 8.36 } },
  { id: "bull-and-last", slug: "the-bull-last-dartmouth-park", roast: { price: 20, score: 8.14 } },
  { id: "michael-nadra", slug: "michael-nadra-primrose-hill", roast: { price: 25, score: 7.74 }, needs: 30 },
  { id: "guanabana", slug: "guanabana-camden", roast: { price: 20, score: 7.22 } },
  // It was in Soho when it was reviewed, and has moved to Camden since.
  { id: "yorkshire-burrito", slug: "yorkshire-burrito-soho", roast: { price: 8.5, score: 7.15 }, isStall: true },
  { id: "york-albany", slug: "york-albany-camden", roast: { price: 25, score: 7.03 }, hasClosed: true },
  { id: "devonshire", slug: "the-devonshire-soho", roast: { price: 29.5, score: 8.64 }, booksAhead: 3, area: "soho" },
  { id: "blacklock-soho", slug: "blacklock-soho", roast: { price: 18, score: 8.48 }, booksAhead: 6, area: "soho" },
  { id: "sussex", slug: "sussex-bar-restaurant-soho", roast: { price: 26, score: 8.86 }, needs: 60, area: "soho" },
  { id: "ember-yard", slug: "ember-yard-soho", roast: { price: 35, score: 8.4 }, area: "soho" },
  { id: "lescargot", slug: "lescargot-soho", roast: { price: 35, score: 8.27 }, needs: 40, area: "soho" },
  // As it was in 2017, before it had roast potatoes. He went back in 2026: see temper-soho-2026-re-visit.
  { id: "temper", slug: "temper-soho", roast: { price: 17, score: 8.21 }, area: "soho" },
  { id: "ganton-arms", slug: "the-ganton-arms-soho", roast: { price: 23, score: 5.51 }, area: "soho" },
  { id: "cafe-kitty", slug: "cafe-kitty-soho", roast: { price: 30, score: 6.25 }, hasClosed: true, area: "soho" },
  // The first review of all, from the day the game starts. He went back in 2025: see the-duke-of-wellington-notting-hill.
  { id: "duke-of-wellington", slug: "duke-wellington-notting-hill", roast: { price: 14.5, score: 8.4 }, area: "notting-hill" },
  { id: "mall-tavern", slug: "the-mall-tavern-notting-hill", roast: { price: 18, score: 7.99 }, area: "notting-hill" },
  { id: "cock-and-bottle", slug: "the-cock-bottle-notting-hill", roast: { price: 19, score: 7.11 }, area: "notting-hill" },
  { id: "prince-bonaparte", slug: "prince-bonaparte-notting-hill", roast: { price: 17.5, score: 7.09 }, area: "notting-hill" },
  { id: "hillgate", slug: "the-hillgate-notting-hill", roast: { price: 19, score: 7.06 }, area: "notting-hill" },
  { id: "lion-and-unicorn", slug: "the-lion-and-unicorn-kentish-town", roast: { price: 17.5, score: 7.81 }, area: "kentish-town" },
  {
    id: "oxford",
    slug: "oxford-kentish-town",
    roast: { price: 16, score: 7.2 },
    revisit: { id: "parakeet", slug: "the-parakeet-kentish-town", roast: { price: 26.5, score: 7 }, year: 2024, front: { sign: "The Parakeet", wall: "#3f7a5a" } },
    hasClosed: true,
    area: "kentish-town",
  },
  { id: "junction-tavern", slug: "junction-tavern-kentish-town", roast: { price: 16, score: 5.11 }, area: "kentish-town" },
  // The second review of all, and his local at the time.
  { id: "castle", slug: "the-castle-harrow", roast: { price: 16, score: 6.8 }, area: "harrow" },
  { id: "white-horse", slug: "the-white-horse-harrow", roast: { price: 18.95, score: 8.23 }, area: "harrow" },
  { id: "rotunda", slug: "rotunda-kings-cross", roast: { price: 20, score: 8.25 }, area: "kings-cross" },
  { id: "harrison", slug: "harrison-kings-cross", roast: { price: 13.95, score: 7.99 }, area: "kings-cross" },
  { id: "drake-and-morgan", slug: "drake-morgan-kings-cross", roast: { price: 20, score: 3.82 }, area: "kings-cross" },
  {
    id: "bar-and-block",
    slug: "bar-block-kings-cross",
    roast: { price: 13.5, score: 8.34 },
    revisit: { id: "bar-and-block-2025", slug: "bar-block-kings-cross-2025-re-visit", roast: { price: 17.5, score: 3.9 }, year: 2025 },
    hasClosed: true,
    area: "kings-cross",
  },
  { id: "old-queens-head", slug: "old-queens-head-angel", roast: { price: 13.5, score: 7.07 }, area: "kings-cross" },
  { id: "islington-town-house", slug: "the-islington-town-house", roast: { price: 14.5, score: 1.6 }, area: "kings-cross" },
  { id: "baring", slug: "the-baring-islington", roast: { price: 27, score: 8.42 }, needs: 90, area: "kings-cross" },
  { id: "tamil-crown", slug: "the-tamil-crown-islington", roast: { price: 32, score: 8.11 }, area: "kings-cross" },
  // Not a pub. The second roast of all, on a mystery shop.
  { id: "london-business-school", slug: "london-business-school-baker-street", roast: { price: 5.85, score: 2.3 }, isUndercover: true, area: "baker-street" },
];

/** Everything he can get a stamp for. */
export const EVERY_ROAST: { id: string; slug: string; roast: Roast; needs?: number; year?: number }[] = PUBS.flatMap(({ id, slug, roast, needs, revisit }) => [
  ...(roast ? [{ id, slug, roast, needs }] : []),
  ...(revisit ? [revisit] : []),
]);

/** Whether it's time to go back somewhere that he has already been. */
export const canRevisit = ({ id, revisit }: Pub, { eatenAt, sundays }: { eatenAt: string[]; sundays: number }) =>
  revisit !== undefined && eatenAt.includes(id) && !eatenAt.includes(revisit.id) && sundayAfter(sundays).getUTCFullYear() >= revisit.year;

/** Whether it's the later version of itself for good, or about to be. */
export const hasMovedOn = (pub: Pub, game: { eatenAt: string[]; sundays: number }) => canRevisit(pub, game) || (pub.revisit !== undefined && game.eatenAt.includes(pub.revisit.id));
/** Its new name and colour, once it has them. */
export const newFront = (id: string, game: { eatenAt: string[]; sundays: number }) => {
  const pub = PUBS.find((each) => each.id === id);
  return pub?.revisit?.front && hasMovedOn(pub, game) ? pub.revisit.front : undefined;
};

export const isBoardedUp = (pub: Pub, game: { eatenAt: string[]; sundays: number }) => {
  const { id, hasClosed, revisit } = pub;
  if (!hasClosed) return false;
  return revisit?.front ? game.eatenAt.includes(id) && !hasMovedOn(pub, game) : game.eatenAt.includes(revisit?.id ?? id);
};

/** Only highly rated pubs with a roast can hide the first golden potato, and never one that has closed. It's always in Camden. */
export const POTATO_PUBS = PUBS.flatMap(({ id, roast, hasClosed, area }) => (roast && roast.score >= 7 && !hasClosed && !area ? [id] : []));

const BONUSES = [
  { within: 0.5, bonus: 8 },
  { within: 1, bonus: 4 },
  { within: 2, bonus: 2 },
];

/** What a guess earns. The closer to the review's score, the better. */
export const guessBonus = (guess: number, score: number): number => {
  // Rounded so that a gap of exactly 0.5 isn't lost to floating point.
  const gap = Math.round(Math.abs(guess - score) * 100) / 100;
  return BONUSES.find(({ within }) => gap <= within)?.bonus ?? 0;
};
