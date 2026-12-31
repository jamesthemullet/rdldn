// Snatches of conversation from the people he passes. No graphics in here, so all of it can be tested.
import { type Block, CANAL, type Point } from "./camden";
import type { Crowd, Walker } from "./crowd";
import { CHATS, LOCAL_LINES, LOCAL_MUTTERINGS, type Locality, MUTTERINGS } from "./dialogue";

const EARSHOT = 5;
/** Once somebody is talking he can hear them from a little further off. */
const OUT_OF_EARSHOT = 8;
const LINE_SECONDS = 3.2;
const FESTIVE_CHANCE = 0.6;
const LOCAL_CHANCE = 0.55;
/** Anybody with a kind mostly talks like one. */
const IN_CHARACTER_CHANCE = 0.85;

/** The first one he is in counts, so the small ones come before the High Street that runs past them. */
const LOCALITIES: (Block & { id: Locality })[] = [
  { id: "canal", x: -16, z: 1, w: 120, d: CANAL.maxZ - CANAL.minZ + 4 },
  { id: "market", x: -12, z: -10, w: 13, d: 14 },
  { id: "primrose-hill", x: -61, z: -20, w: 30, d: 32 },
  { id: "regents-park", x: -61, z: 20, w: 30, d: 32 },
  { id: "zoo", x: -57, z: 56, w: 38, d: 36 },
  { id: "regents-park", x: -57, z: 96, w: 38, d: 44 },
  { id: "baker-street", x: -57, z: 138, w: 38, d: 40 },
  { id: "heath", x: -46.5, z: -56, w: 59, d: 28 },
  { id: "kentish-town", x: 66.5, z: -41, w: 43, d: 58 },
  { id: "harrow", x: -417, z: -192.5, w: 66, d: 205 },
  { id: "soho", x: 97.5, z: 261, w: 105, d: 106 },
  { id: "high-street", x: 0, z: -17, w: 16, d: 106 },
];
/** What people round here talk about, or null on the back streets. */
export const localityOf = (at: Point): Locality | null =>
  LOCALITIES.find(({ x, z, w, d }) => Math.abs(at.x - x) <= w / 2 && Math.abs(at.z - z) <= d / 2)?.id ?? null;

type Bubble = { speaker: Walker; line: string; left: number };
export type Overheard = {
  now: Bubble | null;
  /** What the other one says back. */
  reply: { speaker: Walker; line: string } | null;
  /** Seconds of peace before the next one. */
  quietFor: number;
  /** Every line he has heard, oldest first. Saved, so that he doesn't hear them all again next time. */
  said: string[];
};

export const createOverheard = (said: string[] = []): Overheard => ({ now: null, reply: null, quietFor: 3, said: [...said] });

/** Ignores anything that isn't a list of lines. */
export const parseSaid = (saved: string | null): string[] => {
  try {
    const said: unknown = JSON.parse(saved ?? "[]");
    return Array.isArray(said) ? said.filter((line) => typeof line === "string") : [];
  } catch {
    return [];
  }
};

/** Something he hasn't heard. Once he has heard them all, one of the ones he heard longest ago. */
const pickNew = (heard: Overheard, lines: string[], random: () => number): string => {
  let fresh = lines.filter((line) => !heard.said.includes(line));
  if (fresh.length === 0) {
    fresh = heard.said.filter((line) => lines.includes(line)).slice(0, Math.ceil(lines.length / 2));
  }
  const line = fresh[Math.floor(random() * fresh.length)];
  heard.said = [...heard.said.filter((other) => other !== line), line];
  return line;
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
    // Two of a kind have plenty to say to each other.
    const chats = speaker.kind && speaker.kind === speaker.friend.kind ? LOCAL_LINES[speaker.kind].chats : CHATS;
    const line = pickNew(heard, chats.map(([opener]) => opener), random);
    const answer = chats.find(([opener]) => opener === line)?.[1] ?? "";
    heard.now = { speaker, line, left: LINE_SECONDS };
    heard.reply = { speaker: speaker.friend, line: answer };
    return;
  }
  const place = localityOf(speaker);
  const pickLine = () => {
    if (speaker.kind && random() < IN_CHARACTER_CHANCE) return pickNew(heard, LOCAL_LINES[speaker.kind].mutterings, random);
    if (eventLines && random() < FESTIVE_CHANCE) return pickNew(heard, eventLines, random);
    if (place && random() < LOCAL_CHANCE) return pickNew(heard, LOCAL_MUTTERINGS[place], random);
    return pickNew(heard, MUTTERINGS, random);
  };
  heard.now = { speaker, line: pickLine(), left: LINE_SECONDS };
};
