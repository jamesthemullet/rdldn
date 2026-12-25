// Snatches of conversation from the people he passes. No graphics in here, so all of it can be tested.
import type { Point } from "./camden";
import type { Crowd, Walker } from "./crowd";
import { CHATS, MUTTERINGS } from "./dialogue";

const EARSHOT = 5;
/** Once somebody is talking he can hear them from a little further off. */
const OUT_OF_EARSHOT = 8;
const LINE_SECONDS = 3.2;
const FESTIVE_CHANCE = 0.6;

type Bubble = { speaker: Walker; line: string; left: number };
export type Overheard = {
  now: Bubble | null;
  /** What the other one says back. */
  reply: { speaker: Walker; line: string } | null;
  /** Seconds of peace before the next one. */
  quietFor: number;
  /** Lines still to come, so that nothing repeats until everything has been said. */
  mutterings: string[];
  festive: string[];
  /** Which event's lines those are. */
  festiveFrom: string[] | null;
  chats: [string, string][];
};

export const createOverheard = (): Overheard => ({ now: null, reply: null, quietFor: 3, mutterings: [], festive: [], festiveFrom: null, chats: [] });

const draw = <T>(left: T[], all: T[], random: () => number): T => {
  if (left.length === 0) left.push(...all);
  return left.splice(Math.floor(random() * left.length), 1)[0];
};

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);

export const stepOverheard = (
  heard: Overheard,
  crowd: Crowd,
  player: Point,
  dt: number,
  /** What people are saying about today's event, if there is one. */
  eventLines: string[] | null,
  random: () => number = Math.random
) => {
  if (heard.now) {
    heard.now.left -= dt;
    const isTooFar = distance(heard.now.speaker, player) > OUT_OF_EARSHOT;
    if (heard.now.left > 0 && !isTooFar) return;
    heard.now = heard.reply && !isTooFar ? { ...heard.reply, left: LINE_SECONDS } : null;
    heard.reply = null;
    if (!heard.now) heard.quietFor = 4 + random() * 4;
    return;
  }
  heard.quietFor = Math.max(0, heard.quietFor - dt);
  if (heard.quietFor > 0) return;

  const [speaker] = crowd
    .filter((walker) => distance(walker, player) < EARSHOT)
    .sort((a, b) => distance(a, player) - distance(b, player));
  if (!speaker) return;
  if (speaker.friend) {
    const [line, answer] = draw(heard.chats, CHATS, random);
    heard.now = { speaker, line, left: LINE_SECONDS };
    heard.reply = { speaker: speaker.friend, line: answer };
    return;
  }
  if (heard.festiveFrom !== eventLines) Object.assign(heard, { festive: [], festiveFrom: eventLines });
  const line =
    eventLines && random() < FESTIVE_CHANCE
      ? draw(heard.festive, eventLines, random)
      : draw(heard.mutterings, MUTTERINGS, random);
  heard.now = { speaker, line, left: LINE_SECONDS };
};
