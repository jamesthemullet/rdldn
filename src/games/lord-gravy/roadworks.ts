// One man digging a hole, and nine watching him. Lord Gravy can be the tenth, until somebody asks him a question.
// No graphics in here, so all of it can be tested. What they ask him is in dialogue.ts.
import { shuffle } from "./debate";
import type { Game } from "./sim";

export const MINUTES = 6;
export const PAY_A_MINUTE = 2;
export type Watching = {
  minute: number;
  earned: number;
  /** Which question gets asked in which minute, as places in HOLE_QUESTIONS. */
  questions: Map<number, number>;
};

/** Once each Sunday. It's only a small hole. */
export const canWatch = ({ sundays, roadworksSunday }: Pick<Game, "sundays" | "roadworksSunday">) => roadworksSunday !== sundays;

/** Two questions out of however many there are, and never in the first minute. */
export const startWatching = (count: number, random: () => number = Math.random): Watching => {
  const [first, second] = shuffle(Array.from({ length: count }, (_, i) => i), random);
  return { minute: 0, earned: 0, questions: new Map([[random() < 0.5 ? 2 : 3, first], [random() < 0.5 ? 4 : 5, second]]) };
};

/** Another minute goes by. Returns the question, if there is one. */
export const watchOn = (watching: Watching): { type: "quiet" } | { type: "question"; question: number } | { type: "knockingOff" } => {
  watching.minute += 1;
  watching.earned += PAY_A_MINUTE;
  if (watching.minute >= MINUTES) return { type: "knockingOff" };
  const question = watching.questions.get(watching.minute);
  return question === undefined ? { type: "quiet" } : { type: "question", question };
};
