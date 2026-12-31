// The London Business School job: a phone box rings after his first roast, and he goes mystery shopping, dressed as a student.
// No graphics in here, so all of it can be tested. The words are in dialogue.ts.
import type { Point } from "./camden";
import { PHONE_BOXES } from "./phone-boxes";
import type { Game } from "./sim";

export const SCHOOL = "london-business-school";
/** The canteen is SCHOOL itself, because that's where the roast is. */
export const GYM = "lbs-gym";
export const SHOP = "lbs-shop";

/** What he has to do next. */
const STAGES = ["gym", "shop", "canteen", "report", "done"] as const;
export type Stage = (typeof STAGES)[number];
/** What there is to notice. Different each game, so nobody can look the answers up. Each is a place in a list of three. */
export type Facts = { poster: number; colour: number; total: number };
export type Mission = { stage: Stage; facts: Facts; hasRightPen: boolean };

/** Enough for the train, the shop, the roast and one lapse. */
export const EXPENSES = 15;
export const RECEIPTS = [3.2, 3.45, 3.7];
export const TUB_PRICE = 1.5;
export const PAY_PER_ANSWER = 4;

export const createMission = (random = Math.random): Mission => {
  const pick = () => Math.floor(random() * 3);
  return { stage: "gym", facts: { poster: pick(), colour: pick(), total: pick() }, hasRightPen: false };
};

/** Anything damaged is ignored, and the phone rings again. */
export const parseMission = (data: unknown): Mission | null => {
  if (typeof data !== "object" || data === null) return null;
  const { stage, facts, hasRightPen } = data as Partial<Record<keyof Mission, unknown>>;
  const found = STAGES.find((name) => name === stage);
  if (!found || typeof facts !== "object" || facts === null) return null;
  const { poster, colour, total } = facts as Partial<Record<keyof Facts, unknown>>;
  const isPlace = (n: unknown): n is number => n === 0 || n === 1 || n === 2;
  if (!isPlace(poster) || !isPlace(colour) || !isPlace(total)) return null;
  return { stage: found, facts: { poster, colour, total }, hasRightPen: hasRightPen === true };
};

type OnIt = Partial<Pick<Game, "mission">>;
/** In disguise, from the call until he has handed in his report. */
export const isUndercover = ({ mission }: OnIt) => Boolean(mission && mission.stage !== "done");

/** Which room the next part of the job is in. They won't let him in at all without one. */
export const roomFor = (mission: Mission | null) => {
  if (mission?.stage === "gym") return GYM;
  if (mission?.stage === "shop") return SHOP;
  return mission?.stage === "canteen" ? SCHOOL : null;
};

const EARSHOT = 30;
/** Whichever box is nearest, wherever he had his first roast, until he picks one up. Null if he can't hear it. */
export const ringingBox = ({ mission, eatenAt, player }: Pick<Game, "mission" | "eatenAt"> & { player: Point }): Point | null => {
  if (mission || eatenAt.length === 0) return null;
  const howFar = ({ x, z }: Point) => Math.hypot(x - player.x, z - player.z);
  const nearest = PHONE_BOXES.reduce((best, box) => (howFar(box) < howFar(best) ? box : best));
  return howFar(nearest) < EARSHOT ? nearest : null;
};

/** The right answers, in the order of REPORT_QUESTIONS. */
export const answersTo = ({ poster, total }: Facts) => [poster, total, 1, 2];
/** One for each thing he remembered, and one for buying the right pen. */
export const MOST_RIGHT = 5;
const markReport = ({ facts, hasRightPen }: Mission, answers: number[]) =>
  answersTo(facts).filter((right, i) => answers[i] === right).length + Number(hasRightPen);

/** Pays him, and gives him his own clothes back. */
export const finishMission = (game: Pick<Game, "mission" | "money">, answers: number[]) => {
  const { mission } = game;
  if (mission?.stage !== "report") return null;
  const right = markReport(mission, answers);
  const paid = right * PAY_PER_ANSWER;
  game.money += paid;
  mission.stage = "done";
  return { right, paid };
};
