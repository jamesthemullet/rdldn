// Small things that happen now and then on the walks, taking it in turns. None of them stops him getting where
// he's going. No graphics in here, so all of it can be tested. What gets said is in dialogue.ts.
import type { Point } from "./camden";
import { POTATO_LINE } from "./hampstead";
import { makeLine } from "./line";
import { BAYSWATER_ROAD, HAMPSTEAD_ROAD, isInside, type Patch, REGENTS_PARK } from "./london";
import type { Game } from "./sim";

/** The bits of the walks with room for something to happen. */
export const STRETCHES: { name: string; patches: Patch[]; line: ReturnType<typeof makeLine> }[] = [
  { name: "Hampstead Road", patches: HAMPSTEAD_ROAD, line: POTATO_LINE },
  { name: "Regent’s Park", patches: [REGENTS_PARK], line: makeLine([{ x: -58, z: 38 }, { x: -58, z: 114 }]) },
  { name: "Bayswater Road", patches: [BAYSWATER_ROAD[2]], line: makeLine([{ x: -72, z: 302.2 }, { x: -148, z: 302.2 }]) },
];
/** Any further from the middle of it than this and he wouldn't see. */
const NEAR = 8;

export const KINDS = ["pigeon", "marathon"] as const;
export type Kind = (typeof KINDS)[number];

/** Where the pigeon first lands, and how much further it goes each time he gets close. */
const LANDS = 5;
const HOP = 6;
export const HOPS = 2;
const HOP_SECONDS = 0.6;
const TOO_CLOSE = 2.2;
const LADLE_CLOSE = 3;
/** Then it gets bored, and drops it on his head. */
export const BORED_SECONDS = 20;
/** Further than this and he has left it behind: a train, or a night bus. */
const FORGOTTEN = 30;

export const RUNNERS = 9;
const RUNNER_SPEED = 5;
/** How far off the front one is when they set out, and how far past him they carry on. */
export const AHEAD = 20;
const PAST = 20;
const BETWEEN = 1.5;
const BUMP = 0.9;

type Pigeon = {
  kind: "pigeon";
  along: number;
  /** Where it has just hopped from. */
  from: number;
  /** Seconds left in the air. */
  flying: number;
  hops: number;
  left: number;
};
type Marathon = { kind: "marathon"; start: number; travelled: number; hasJostled: boolean; hasMetPotato: boolean };
type Thing = (Pigeon | Marathon) & {
  stretch: number;
  /** Which way along the line he was going when it started. */
  direction: 1 | -1;
};
export type WalkThings = {
  now: Thing | null;
  last: Kind | null;
  /** Seconds of walking before the next. */
  waitFor: number;
};
export type WalkThingEvent = { type: "crownPinched" | "crownHopped" | "crownBack" | "crownDropped" | "marathon" | "marathonJostle" | "marathonPotato" };

export const createWalkThings = (random: () => number = Math.random): WalkThings => ({ now: null, last: null, waitFor: 6 + random() * 8 });

/** Any of them but the last one. */
export const pickKind = (last: Kind | null, random: () => number): Kind => {
  const others = KINDS.filter((kind) => kind !== last);
  return others[Math.floor(random() * others.length)];
};

const gapTo = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);

export const pigeonPlace = (thing: Pigeon & Thing) => {
  const done = 1 - thing.flying / HOP_SECONDS;
  return STRETCHES[thing.stretch].line.at(thing.from + (thing.along - thing.from) * done);
};
/** How high it is mid-hop, from 0 to 1 and back. */
export const pigeonHeight = ({ flying }: Pigeon) => Math.sin((flying / HOP_SECONDS) * Math.PI);
export const hasHisCrown = ({ now }: WalkThings) => now?.kind !== "pigeon";

/** Those of them who are on the road, each a step to one side. The last is the one dressed as a potato. */
export const runnersOf = (thing: Marathon & Thing) => {
  const { line } = STRETCHES[thing.stretch];
  return Array.from({ length: RUNNERS }, (_, runner) => {
    const along = thing.start + thing.direction * (runner * BETWEEN - thing.travelled);
    const { x, z, heading } = line.at(along);
    const aside = ((runner % 3) - 1) * 0.9;
    return {
      runner,
      isOnRoad: along > 0 && along < line.length,
      x: x + Math.cos(heading) * aside,
      z: z - Math.sin(heading) * aside,
      facing: thing.direction === 1 ? heading + Math.PI : heading,
    };
  }).filter(({ isOnRoad }) => isOnRoad);
};

const begin = (things: WalkThings, { player }: Game, random: () => number): WalkThingEvent[] => {
  const stretch = STRETCHES.findIndex(({ patches, line }) => patches.some((patch) => isInside(player, patch)) && gapTo(line.at(line.nearest(player)), player) < NEAR);
  if (stretch < 0) return [];
  const { line } = STRETCHES[stretch];
  const from = line.nearest(player);
  const direction = Math.cos(player.facing - line.at(from).heading) >= 0 ? 1 : -1;
  const kind = pickKind(things.last, random);
  // Only if there's enough road left for it, going the way that he's going.
  const room = from + direction * (kind === "pigeon" ? LANDS + HOP * HOPS : AHEAD);
  if (room < 0 || room > line.length) return [];
  things.last = kind;
  if (kind === "marathon") {
    things.now = { kind, stretch, direction, start: from + direction * AHEAD, travelled: 0, hasJostled: false, hasMetPotato: false };
    return [{ type: "marathon" }];
  }
  const along = from + direction * LANDS;
  things.now = { kind, stretch, direction, along, from: from, flying: HOP_SECONDS, hops: 0, left: BORED_SECONDS };
  return [{ type: "crownPinched" }];
};

const stepPigeon = (pigeon: Pigeon & Thing, { player }: Game, dt: number): { isOver: boolean; events: WalkThingEvent[] } => {
  pigeon.left -= dt;
  const flying = Math.max(0, pigeon.flying - dt);
  pigeon.flying = flying;
  const at = pigeonPlace(pigeon);
  const gap = gapTo(player, at);
  if (gap > FORGOTTEN) return { isOver: true, events: [] };
  if (pigeon.left <= 0) return { isOver: true, events: [{ type: "crownDropped" }] };
  const isLadled = player.swing > 0 && gap < LADLE_CLOSE;
  if (!isLadled && (flying > 0 || gap > TOO_CLOSE)) return { isOver: false, events: [] };
  if (isLadled || pigeon.hops >= HOPS) return { isOver: true, events: [{ type: "crownBack" }] };
  pigeon.hops += 1;
  pigeon.from = pigeon.along;
  pigeon.along = Math.min(STRETCHES[pigeon.stretch].line.length, Math.max(0, pigeon.along + pigeon.direction * HOP));
  pigeon.flying = HOP_SECONDS;
  return { isOver: false, events: [{ type: "crownHopped" }] };
};

const stepMarathon = (marathon: Marathon & Thing, { player }: Game, dt: number): { isOver: boolean; events: WalkThingEvent[] } => {
  marathon.travelled += RUNNER_SPEED * dt;
  const events: WalkThingEvent[] = [];
  for (const runner of runnersOf(marathon)) {
    if (gapTo(player, runner) > BUMP) continue;
    if (runner.runner === RUNNERS - 1) {
      if (!marathon.hasMetPotato) events.push({ type: "marathonPotato" });
      marathon.hasMetPotato = true;
    } else if (!marathon.hasJostled) {
      events.push({ type: "marathonJostle" });
      marathon.hasJostled = true;
    }
  }
  return { isOver: marathon.travelled > AHEAD + RUNNERS * BETWEEN + PAST, events };
};

/** Runs after step. Nothing new starts while he's busy with something else. */
export const stepWalkThings = (things: WalkThings, game: Game, dt: number, isBusy: boolean, random: () => number = Math.random): WalkThingEvent[] => {
  const { now } = things;
  if (!now) {
    if (isBusy || !game.player.moving) return [];
    things.waitFor = Math.max(0, things.waitFor - dt);
    return things.waitFor > 0 ? [] : begin(things, game, random);
  }
  const { isOver, events } = now.kind === "pigeon" ? stepPigeon(now, game, dt) : stepMarathon(now, game, dt);
  if (isOver) {
    things.now = null;
    things.waitFor = 80 + random() * 60;
  }
  return events;
};
