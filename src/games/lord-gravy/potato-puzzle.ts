// The second golden potato. Five people saw where it went, and one of them is lying.
// What they say is in dialogue.ts. No graphics in here, so all of it can be tested.
import { PUBS, type Pub } from "./pubs";

/** Golden potatoes only come from some of the best roasts, and this one isn't in Camden. */
const GOOD_ENOUGH = 8.4;
const PLACES = PUBS.filter(({ roast, hasClosed, area }) => area && !hasClosed && roast && roast.score >= GOOD_ENOUGH);
export const SUSPECTS = PLACES.map(({ id }) => id);

const DEAR = 20;
/** What each of them noticed about the pub. */
const NOTICED = {
  anita: ({ area }: Pub) => area === "soho",
  beanies: ({ roast }: Pub) => (roast?.price ?? 0) > DEAR,
  "flamenco-soho": ({ booksAhead }: Pub) => booksAhead !== undefined,
  "flamenco-notting-hill": ({ id }: Pub) => id === "ember-yard",
  "speakers-corner": ({ area }: Pub) => area === "soho",
};
/** Their ids are the same as wherever he talks to them. */
export type Witness = keyof typeof NOTICED;
export const WITNESSES = Object.keys(NOTICED) as Witness[];
export const isWitness = (id: string): id is Witness => id in NOTICED;
/** Sir Justin, who has never enjoyed a potato. He says the opposite of whatever he saw. */
export const LIAR: Witness = "speakers-corner";

export type Hunt = { at: string; heard: Witness[]; isFound: boolean };

/** Somewhere he hasn't been yet, if there is anywhere, because he never has the same roast twice. */
export const startHunt = (eatenAt: string[], random: () => number = Math.random): Hunt => {
  const fresh = SUSPECTS.filter((id) => !eatenAt.includes(id));
  const places = fresh.length > 0 ? fresh : SUSPECTS;
  return { at: places[Math.floor(random() * places.length)], heard: [], isFound: false };
};

/** Whether this witness says yes: that it's in Soho, for example. */
export const says = ({ at }: Pick<Hunt, "at">, witness: Witness): boolean => {
  const pub = PLACES.find(({ id }) => id === at);
  const truth = pub !== undefined && NOTICED[witness](pub);
  return witness === LIAR ? !truth : truth;
};
/** Returns false if he has already heard it, or isn't looking. */
export const hear = (hunt: Hunt | null, witness: Witness): boolean => {
  if (!hunt || hunt.isFound || hunt.heard.includes(witness)) return false;
  hunt.heard.push(witness);
  return true;
};
export const stillToAsk = ({ heard }: Hunt) => WITNESSES.filter((witness) => !heard.includes(witness));

/** Eating at the right pub finds it, even if he only guessed. */
export const findHidden = (hunt: Hunt | null, pubId: string): boolean => {
  if (!hunt || hunt.isFound || hunt.at !== pubId) return false;
  hunt.isFound = true;
  return true;
};
/** Whether he'd be let back in for it. If he has already been everywhere, any of them would, or it would give the answer away. */
export const mayGoBack = (hunt: Hunt | null, eatenAt: string[], pubId: string) =>
  hunt !== null && !hunt.isFound && SUSPECTS.includes(pubId) && (hunt.at === pubId || SUSPECTS.every((id) => eatenAt.includes(id)));

/** Anything damaged is ignored, so he'd only have to ask them all again. */
export const parseHunt = (data: unknown): Hunt | null => {
  if (typeof data !== "object" || data === null) return null;
  const { at, heard, isFound } = data as Partial<Record<keyof Hunt, unknown>>;
  if (typeof at !== "string" || !SUSPECTS.includes(at) || !Array.isArray(heard)) return null;
  return { at, heard: WITNESSES.filter((witness) => heard.includes(witness)), isFound: isFound === true };
};
