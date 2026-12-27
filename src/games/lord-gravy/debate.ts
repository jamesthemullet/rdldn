// The shouting match at Speakers' Corner. Gravy goes on top, and Sir Justin Jugg thinks it goes on the side.
// No graphics in here, so all of it can be tested. The arguments themselves are in dialogue.ts.
import type { Point } from "./camden";
import type { Game } from "./sim";

export const LISTENERS = 10;
export const ROUNDS = 5;
export const DEBATE_PAY = 8;
/** Sir Justin got there first, so he starts with more of them. */
const FANS_TO_START = 4;
/** How many people each kind of comeback wins over. */
const SWAY = { good: 2, weak: -1, bad: -3 };
export type Comeback = keyof typeof SWAY;

/** Where each of them stands, on a milk crate. */
export const RIVAL_CRATE: Point = { x: -66, z: 307 };
export const HIS_CRATE: Point = { x: -74, z: 307 };
/** Where he gets down. */
export const OFF_THE_CRATE: Point = { x: -74, z: 308.6 };

export type Debate = {
  /** Which arguments Sir Justin will use, as places in ARGUMENTS. */
  arguments: number[];
  round: number;
  /** How many of the crowd are on Lord Gravy's side. */
  fans: number;
};

/** Once each Sunday. Sir Justin has to rest his voice. */
export const canDebate = ({ sundays, debateSunday }: Pick<Game, "sundays" | "debateSunday">) => debateSunday !== sundays;

export const shuffle = <T>(things: T[], random: () => number): T[] =>
  things.map((thing) => ({ thing, order: random() })).sort((a, b) => a.order - b.order).map(({ thing }) => thing);

/** Out of however many arguments there are. The ones from last time only come up again if he runs out. */
export const startDebate = (count: number, lastTime: number[] = [], random: () => number = Math.random): Debate => {
  const all = shuffle(Array.from({ length: count }, (_, i) => i), random);
  const fresh = all.filter((i) => !lastTime.includes(i));
  return { arguments: [...fresh, ...all.filter((i) => lastTime.includes(i))].slice(0, ROUNDS), round: 0, fans: FANS_TO_START };
};

/** In a different order each time, so that the best one isn't always at the top. */
export const comebackOrder = (random: () => number = Math.random): Comeback[] => shuffle(["good", "weak", "bad"], random);

/** Returns who won, once it's over. He needs more than half of them: a draw goes to the jug. */
export const answer = (debate: Debate, comeback: Comeback): "won" | "lost" | null => {
  debate.fans = Math.min(LISTENERS, Math.max(0, debate.fans + SWAY[comeback]));
  debate.round += 1;
  if (debate.fans > 0 && debate.fans < LISTENERS && debate.round < ROUNDS) return null;
  return debate.fans > LISTENERS / 2 ? "won" : "lost";
};

const ROW = 3;
/** Where one of the crowd stands, close to whoever they agree with. */
export const listenerSpot = (i: number, fans: number): Point & { isFan: boolean } => {
  const isFan = i < fans;
  const inwards = 1.6 + (i % ROW) * 0.85;
  return { x: isFan ? HIS_CRATE.x + inwards : RIVAL_CRATE.x - inwards, z: RIVAL_CRATE.z + 1 + Math.floor(i / ROW) * 0.9, isFan };
};
