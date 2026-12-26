// One loud, glorious night: he keeps the Soho Silence Society away from the plug until it's over.
// No graphics in here, so all of it can be tested.
import type { Interactable, Point } from "./camden";
import { type Game, isInLadleArc } from "./sim";
import { ANITA } from "./strut";

/** Who Anita needs. They're all in STANDING too, so that there is somebody there. */
export const ACTS: Interactable[] = [
  { id: "act-voice", x: 110.6, z: 308.2, label: "A resting actor", verb: "Talk" },
  { id: "act-speaker", x: 135.8, z: 227.4, label: "Two media people", verb: "Talk" },
  { id: "act-girls", x: 102.2, z: 255, label: "Two big girls", verb: "Talk" },
];
/** What the speakers are plugged into. */
export const PLUG: Point = { x: ANITA.x - 2, z: 256.4 };
const LOUD_SECONDS = 45;
export const LOUD_PAY = 25;
/** Each time after the first, for as long as he likes. */
export const ENCORE_PAY = 10;
/** How much quieter it gets each time one of them reaches the plug. */
const TURNED_DOWN = 25;
/** There are only this many of them. Most of the members have a train to catch. */
export const MOST_MARCHERS = 8;
const MARCH_SPEED = 2.4;
const FLEE_SPEED = 5;
/** Seconds between them, at the start and by the end. */
const [SLOWEST, FASTEST] = [3.2, 1.9];
/** Along Old Compton Street, and from both ends of the street that crosses it. */
const COME_FROM: Point[] = [
  { x: 104, z: 258.6 },
  { x: 67, z: 286 },
  { x: 68, z: 229 },
];

export type Marcher = Point & { slot: number; from: Point; facing: number; speed: number; isFleeing: boolean };
export type Loud = { left: number; volume: number; marchers: Marcher[]; nextIn: number; last: number };
export type LoudEvent = { type: "gravied"; at: Point } | { type: "turnedDown" } | { type: "lost" } | { type: "won" };

export const startLoud = (): Loud => ({ left: LOUD_SECONDS, volume: 100, marchers: [], nextIn: 1.5, last: -1 });

const send = (loud: Loud, random: () => number) => {
  const slot = Array.from({ length: MOST_MARCHERS }, (_, i) => i).find((i) => !loud.marchers.some((marcher) => marcher.slot === i));
  if (slot === undefined) return;
  // Never the same way twice running, so he can't just stand in one street.
  const ways = COME_FROM.map((_, i) => i).filter((i) => i !== loud.last);
  loud.last = ways[Math.min(ways.length - 1, Math.floor(random() * ways.length))];
  const from = COME_FROM[loud.last];
  loud.marchers.push({ ...from, slot, from, facing: 0, speed: MARCH_SPEED, isFleeing: false });
};

/** Runs after step. */
export const stepLoud = (loud: Loud, { player }: Pick<Game, "player">, dt: number, random: () => number = Math.random): LoudEvent[] => {
  const events: LoudEvent[] = [];
  loud.left = Math.max(0, loud.left - dt);
  loud.nextIn -= dt;
  if (loud.nextIn <= 0) {
    send(loud, random);
    loud.nextIn = FASTEST + (SLOWEST - FASTEST) * (loud.left / LOUD_SECONDS);
  }
  const hasGone = new Set<Marcher>();
  for (const marcher of loud.marchers) {
    if (!marcher.isFleeing && player.swing > 0 && isInLadleArc(player, marcher)) {
      Object.assign(marcher, { isFleeing: true, speed: FLEE_SPEED });
      events.push({ type: "gravied", at: { x: marcher.x, z: marcher.z } });
    }
    const to = marcher.isFleeing ? marcher.from : PLUG;
    const [dx, dz] = [to.x - marcher.x, to.z - marcher.z];
    const away = Math.hypot(dx, dz);
    if (away < 0.6) {
      hasGone.add(marcher);
      if (marcher.isFleeing) continue;
      loud.volume = Math.max(0, loud.volume - TURNED_DOWN);
      events.push({ type: "turnedDown" });
      continue;
    }
    marcher.facing = Math.atan2(dx, dz);
    marcher.x += (dx / away) * marcher.speed * dt;
    marcher.z += (dz / away) * marcher.speed * dt;
  }
  loud.marchers = loud.marchers.filter((marcher) => !hasGone.has(marcher));
  if (loud.volume === 0) events.push({ type: "lost" });
  else if (loud.left === 0) events.push({ type: "won" });
  return events;
};
