// Facts from the reviews: price paid, score out of 10 and where to read it.
export type Roast = { price: number; score: number };
export type Pub = { id: string; slug: string; roast?: Roast };

export const PUBS: Pub[] = [
  { id: "spread-eagle", slug: "the-spread-eagle-camden", roast: { price: 16, score: 7.19 } },
  { id: "lock-tavern", slug: "the-lock-tavern-camden", roast: { price: 23, score: 3.5 } },
  // The review says it stopped doing roasts in 2018, so this is where he works instead.
  { id: "enterprise", slug: "enterprise-public-house-camden" },
  { id: "lord-southampton", slug: "the-lord-southampton-kentish-town", roast: { price: 24, score: 8.36 } },
  { id: "bull-and-last", slug: "the-bull-last-dartmouth-park", roast: { price: 20, score: 8.14 } },
];

/** Only highly rated pubs with a roast can hide a golden potato. */
export const POTATO_PUBS = PUBS.flatMap(({ id, roast }) => (roast && roast.score >= 7 ? [id] : []));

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
