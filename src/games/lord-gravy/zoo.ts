// London Zoo, seen over the fence from the path through Regent's Park, because it costs more than a roast to get in.
// No graphics in here, so all of it can be tested. See park-models.ts for what it looks like.
import type { Block, Interactable, Point } from "./camden";
import type { Game } from "./sim";

/** Two either side of the path. */
export const PENS = {
  giraffe: { x: -69, z: 50, w: 12, d: 10 },
  penguins: { x: -46, z: 50, w: 12, d: 10 },
  lion: { x: -69, z: 66, w: 12, d: 10 },
  gorilla: { x: -46, z: 66, w: 12, d: 10 },
} satisfies Record<string, Block>;
/** Up against the fence. */
export const ANIMALS: Interactable[] = [
  { id: "giraffe", x: -62.2, z: 50, label: "A giraffe", verb: "Look up" },
  { id: "penguins", x: -52.8, z: 50, label: "Some penguins", verb: "Look" },
  { id: "lion", x: -62.2, z: 66, label: "A lion", verb: "Look" },
  { id: "gorilla", x: -52.8, z: 66, label: "A gorilla", verb: "Look" },
];

const FLOCK = 9;
/** Middle to middle. They don't mind a crush. */
const QUEUE_GAP = 0.85;
const WADDLE = 2.4;
const NOTICE = 16;
/** How far they keep from the fence. */
const MARGIN = 0.9;
const LICK_DISTANCE = 1.6;
const LICK_AGAIN = 30;
export const LICK_SECONDS = 1.2;
const COPY_DISTANCE = 7;
export const COPY_SECONDS = 0.5;

export type Penguin = Point & { facing: number };
/** Not saved. */
export type Zoo = {
  /** In the order that they queue. */
  penguins: Penguin[];
  /** Seconds since the first of them had somewhere to be. */
  time: number;
  /** Seconds left of having his crown licked. */
  lickFor: number;
  licksWaitFor: number;
  /** Seconds left of the gorilla doing whatever he just did. */
  copyFor: number;
};
export type ZooEvent = { type: "licked" } | { type: "copied" };

export const createZoo = (): Zoo => ({
  penguins: Array.from({ length: FLOCK }, (_, i) => ({ x: PENS.penguins.x + (i % 3) - 1, z: PENS.penguins.z + Math.floor(i / 3) - 1, facing: 0 })),
  time: 0,
  lickFor: 0,
  licksWaitFor: 0,
  copyFor: 0,
});

const gap = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const intoPen = ({ x, z }: Point): Point => {
  const pen = PENS.penguins;
  return {
    x: clamp(x, pen.x - pen.w / 2 + MARGIN, pen.x + pen.w / 2 - MARGIN),
    z: clamp(z, pen.z - pen.d / 2 + MARGIN, pen.z + pen.d / 2 - MARGIN),
  };
};

/** The first one follows him along the fence, sure that he's got fish. The rest follow the one in front. */
const stepPenguins = (zoo: Zoo, player: Point, dt: number) => {
  const { x, z } = PENS.penguins;
  const lap = { x: x + Math.cos(zoo.time * 0.3) * 4, z: z + Math.sin(zoo.time * 0.3) * 3 };
  const target = intoPen(gap(player, PENS.penguins) < NOTICE ? player : lap);
  zoo.penguins.forEach((penguin, i) => {
    const after = i === 0 ? target : zoo.penguins[i - 1];
    const away = gap(after, penguin);
    const near = i === 0 ? 0.1 : QUEUE_GAP;
    if (away > 0.01) penguin.facing = Math.atan2(after.x - penguin.x, after.z - penguin.z);
    if (away <= near) return;
    const step = Math.min(WADDLE * dt, away - near);
    penguin.x += ((after.x - penguin.x) / away) * step;
    penguin.z += ((after.z - penguin.z) / away) * step;
  });
};

const less = (seconds: number, dt: number) => Math.max(0, seconds - dt);

/** Runs after step. */
export const stepZoo = (zoo: Zoo, { player }: Pick<Game, "player">, dt: number): ZooEvent[] => {
  zoo.time += dt;
  zoo.lickFor = less(zoo.lickFor, dt);
  zoo.licksWaitFor = less(zoo.licksWaitFor, dt);
  zoo.copyFor = less(zoo.copyFor, dt);
  stepPenguins(zoo, player, dt);
  const [giraffe, , , gorilla] = ANIMALS;
  const events: ZooEvent[] = [];
  if (zoo.licksWaitFor === 0 && gap(player, giraffe) < LICK_DISTANCE) {
    zoo.lickFor = LICK_SECONDS;
    zoo.licksWaitFor = LICK_AGAIN;
    events.push({ type: "licked" });
  }
  if (zoo.copyFor === 0 && player.swing > 0 && gap(player, gorilla) < COPY_DISTANCE) {
    zoo.copyFor = COPY_SECONDS;
    events.push({ type: "copied" });
  }
  return events;
};
