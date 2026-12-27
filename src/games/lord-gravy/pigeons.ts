// Pigeons. They potter about, fly off when he gets too close, and come running for crumbs.
// No graphics in here, so all of it can be tested.
import type { Block, Point } from "./camden";
import { resolveCollisions } from "./sim";

export type Crumb = Point & { left: number };
const CRUMB_SECONDS = 40;
const MOST_CRUMBS = 40;
export const dropCrumbs = (crumbs: Crumb[], { x, z }: Point, howMany: number, random: () => number) => {
  for (let i = 0; i < howMany; i += 1) {
    const spread = howMany > 1 ? 1.6 : 0.5;
    crumbs.push({ x: x + (random() - 0.5) * 2 * spread, z: z + (random() - 0.5) * 2 * spread, left: CRUMB_SECONDS });
  }
  crumbs.splice(0, crumbs.length - MOST_CRUMBS);
};

/** Wherever there's a chance of a chip. */
export const FLOCKS: (Point & { birds: number })[] = [
  // Camden: by the start, up the High Street, and by the canal.
  { x: 4.5, z: 14, birds: 8 },
  { x: -4.5, z: -8.5, birds: 6 },
  { x: -30, z: 22.5, birds: 6 },
  // Oxford Street, waiting for somebody to drop a pretzel.
  { x: 30, z: 206.6, birds: 6 },
  // Soho Square.
  { x: 143, z: 231, birds: 9 },
  { x: 136.5, z: 220, birds: 6 },
  // Next to each of the burnt Yorkshire puddings, for the crumbs.
  { x: 57, z: 306.5, birds: 7 },
  { x: 131, z: 307, birds: 7 },
  { x: 71.5, z: 243, birds: 7 },
  // Hyde Park, heckling at Speakers' Corner.
  { x: -76, z: 304, birds: 9 },
  { x: -112, z: 306, birds: 7 },
  // By the canal, outside King's Cross, and round the fountains.
  { x: 92, z: 7.4, birds: 6 },
  { x: 64, z: 7.6, birds: 5 },
  { x: 160, z: 92.4, birds: 7 },
  { x: 156, z: 22.5, birds: 8 },
  { x: 161, z: 117, birds: 6 },
  // Notting Hill.
  { x: -201, z: 242, birds: 6 },
  { x: -166, z: 303.5, birds: 6 },
];

export type Bird = Point & {
  home: Point;
  heading: number;
  /** Where it's off to, and where it took off from. */
  to: Point;
  from: Point;
  /** Seconds left in the air, out of how many. */
  flying: number;
  flight: number;
  /** Seconds before it moves again. It pecks at the ground until then. */
  pause: number;
};
const WANDER = 2.8;
const WALK_SPEED = 1.1;
const RUN_SPEED = 3;
/** How close he can get, and how close with a ladle going. */
export const NERVOUS = 1.9;
const VERY_NERVOUS = 3.4;
const SMELLS_CRUMBS = 13;
const FLIES_BEYOND = 5;
const FLY_SPEED = 8;
const NAPS_BEYOND = 45;
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);

export const createPigeons = (flocks = FLOCKS, random: () => number = Math.random): Bird[] =>
  flocks.flatMap(({ x, z, birds }) =>
    Array.from({ length: birds }, () => {
      const at = { x: x + (random() - 0.5) * 3, z: z + (random() - 0.5) * 2 };
      return { ...at, home: { x, z }, heading: random() * Math.PI * 2, to: at, from: at, flying: 0, flight: 1, pause: random() * 3 };
    })
  );

const takeOff = (bird: Bird, to: Point, solids: Block[]) => {
  bird.from = { x: bird.x, z: bird.z };
  bird.to = resolveCollisions(to, 0.4, solids);
  bird.flight = Math.max(0.6, distance(bird.from, bird.to) / FLY_SPEED);
  bird.flying = bird.flight;
  bird.heading = Math.atan2(bird.to.x - bird.x, bird.to.z - bird.z);
};
/** How high up it is, from 0 to 1 and back. */
export const heightOf = ({ flying, flight }: Bird) => (flying > 0 ? Math.sin((1 - flying / flight) * Math.PI) : 0);

/** Returns how many of them he has just sent up. */
export const stepPigeons = (birds: Bird[], crumbs: Crumb[], player: Point & { swing: number }, dt: number, solids: Block[], random: () => number = Math.random): number => {
  for (const crumb of crumbs) crumb.left -= dt;
  for (let i = crumbs.length - 1; i >= 0; i -= 1) if (crumbs[i].left <= 0) crumbs.splice(i, 1);
  let scattered = 0;
  for (const bird of birds) {
    const away = distance(bird, player);
    if (away > NAPS_BEYOND) continue;
    if (bird.flying > 0) {
      bird.flying = Math.max(0, bird.flying - dt);
      const done = 1 - bird.flying / bird.flight;
      bird.x = bird.from.x + (bird.to.x - bird.from.x) * done;
      bird.z = bird.from.z + (bird.to.z - bird.from.z) * done;
      bird.pause = 0.3 + random();
      continue;
    }
    if (away < (player.swing > 0 ? VERY_NERVOUS : NERVOUS)) {
      // Roughly away from him, but never far from home.
      const turn = Math.atan2(bird.x - player.x, bird.z - player.z) + (random() - 0.5) * 1.6;
      const far = 5 + random() * 3;
      const to = { x: bird.x + Math.sin(turn) * far, z: bird.z + Math.cos(turn) * far };
      const isLost = distance(to, bird.home) > 11;
      takeOff(bird, isLost && distance(bird.home, player) > 4 ? { x: bird.home.x + random() - 0.5, z: bird.home.z + random() - 0.5 } : to, solids);
      scattered += 1;
      continue;
    }
    let nearest: Crumb | null = null;
    for (const crumb of crumbs) {
      const gap = distance(crumb, bird);
      if (gap < SMELLS_CRUMBS && distance(crumb, player) > NERVOUS && (!nearest || gap < distance(nearest, bird))) nearest = crumb;
    }
    if (nearest) {
      const gap = distance(nearest, bird);
      if (gap < 0.3) {
        crumbs.splice(crumbs.indexOf(nearest), 1);
        bird.pause = 0.5;
        bird.to = { x: bird.x, z: bird.z };
        continue;
      }
      if (gap > FLIES_BEYOND) {
        takeOff(bird, nearest, solids);
        continue;
      }
      bird.to = nearest;
    } else if (bird.pause > 0) {
      bird.pause = Math.max(0, bird.pause - dt);
      continue;
    } else if (distance(bird, bird.to) < 0.1) {
      bird.to = resolveCollisions({ x: bird.home.x + (random() - 0.5) * 2 * WANDER, z: bird.home.z + (random() - 0.5) * 2 * WANDER }, 0.3, solids);
      bird.pause = 1 + random() * 3;
      if (distance(bird, bird.to) > 2 * FLIES_BEYOND) takeOff(bird, bird.to, solids);
      continue;
    }
    const gap = distance(bird, bird.to);
    if (gap < 0.02) continue;
    const far = Math.min(gap, (nearest ? RUN_SPEED : WALK_SPEED) * dt);
    bird.heading = Math.atan2(bird.to.x - bird.x, bird.to.z - bird.z);
    bird.x += Math.sin(bird.heading) * far;
    bird.z += Math.cos(bird.heading) * far;
  }
  return scattered;
};
