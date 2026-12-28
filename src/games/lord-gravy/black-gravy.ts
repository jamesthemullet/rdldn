// The Black Gravy, out on the streets of Islington: the bits of it that creep after him in the dark, and the ten-foot
// one that he has to fight. No graphics in here, so all of it can be tested.
import type { Interactable, Point } from "./camden";
import { JUGS_NEEDED, type Tar } from "./gravy-jugs";
import { type Game, type GameEvent, hurtPlayer, isInLadleArc, resolveCollisions, type World } from "./sim";

/** From Highways. Standing by the pub, looking at the best road he has ever seen. */
export const TERRY: Interactable = { id: "terry", x: 250, z: 67.8, label: "Terry Macadam", verb: "Talk" };
const ISLINGTON = { minX: 238, maxX: 392, minZ: 0, maxZ: 95 };
export const isInIslington = ({ x, z }: Point) => x > ISLINGTON.minX && x < ISLINGTON.maxX && z > ISLINGTON.minZ && z < ISLINGTON.maxZ;
/** It's always night there, until he has dealt with it. */
export const isDark = ({ stage }: Tar, player: Point) => stage === "loose" && isInIslington(player);

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
/** How long tar holds on to his boots. */
const STUCK_SECONDS = 2.5;

export type Creeper = Point & { home: Point; hitBySwing: number };
/** Up Upper Street, along Essex Road, and one by the pub. */
export const CREEPER_HOMES: Point[] = [
  { x: 262, z: 76 },
  { x: 270, z: 52 },
  { x: 270, z: 26 },
  { x: 300, z: 34 },
  { x: 348, z: 34 },
];
export const createCreepers = (): Creeper[] => CREEPER_HOMES.map((home) => ({ ...home, home, hitBySwing: 0 }));
const CREEPER_SPEED = 2.5;
const CREEPER_SIGHT = 10;
const CREEPER_LEASH = 16;
const CREEPER_RADIUS = 1;
/** Nowhere near Terry, or he'd never get a word out. */
const TERRY_SPACE = 6;

export type CreeperEvent = GameEvent | { type: "tarStuck" } | { type: "tarThrough" };
/** Runs after step. The ladle goes straight through them, so all he can do is leg it. */
export const stepCreepers = (creepers: Creeper[], game: Game, world: World, dt: number, random: () => number = Math.random): CreeperEvent[] => {
  const events: CreeperEvent[] = [];
  const { player } = game;
  for (const creeper of creepers) {
    const isAfterHim = distance(creeper, player) < CREEPER_SIGHT && distance(player, creeper.home) < CREEPER_LEASH && distance(player, TERRY) > TERRY_SPACE;
    const to = isAfterHim ? player : creeper.home;
    const away = distance(creeper, to);
    if (away > 0.2) {
      const next = { x: creeper.x + ((to.x - creeper.x) / away) * CREEPER_SPEED * dt, z: creeper.z + ((to.z - creeper.z) / away) * CREEPER_SPEED * dt };
      Object.assign(creeper, resolveCollisions(next, 0.7, world.solids));
    }
    if (player.swing > 0 && creeper.hitBySwing !== player.swingCount && isInLadleArc(player, creeper)) {
      creeper.hitBySwing = player.swingCount;
      events.push({ type: "tarThrough" });
    }
    if (player.safe > 0 || distance(creeper, player) > CREEPER_RADIUS) continue;
    const hurt = hurtPlayer(game, creeper, "tar", world, random);
    events.push(hurt);
    // The bus has already taken him away.
    if (hurt.type === "nightBus") return events;
    game.stuckFor = STUCK_SECONDS;
    events.push({ type: "tarStuck" });
  }
  return events;
};

/** The road outside the pub. It never leaves it: it's very proud of it. */
export const ARENA = { minX: 243, maxX: 285, minZ: 68, maxZ: 77.5 };
const START: Point = { x: 266, z: 72 };
/** Further off than this and he has run away. */
const GIVEN_UP = 36;
const KETCHUP_SPOTS: Point[] = [
  { x: 246, z: 76.5 },
  { x: 275, z: 76.5 },
  { x: 283, z: 69 },
];
const STUNNED_SECONDS = 2.2;
const LAND_SECONDS = 1.1;
const BLOB_RADIUS = 1.4;
const PATCH_SECONDS = 7;
/** Seconds between the lumps that it throws, at the start and once it's on its last legs. */
const [SLOWEST, FASTEST] = [2.6, 1.5];
const [HEAVY, RUNNY] = [1.7, 3];

/** On its way down until lands gets to 0, and then a sticky patch. */
export type Blob = Point & { lands: number; left: number };
export type Fight = Point & {
  /** How many jugs he has got into it. Each one makes it smaller, faster and crosser. */
  poured: number;
  stunnedFor: number;
  throwIn: number;
  blobs: Blob[];
  ketchup: Point | null;
  hasKetchup: boolean;
  hitBySwing: number;
};
export type FightEvent = CreeperEvent | { type: "poured"; at: Point; left: number } | { type: "tarLands"; at: Point } | { type: "ketchupLanded" } | { type: "ketchup" } | { type: "ranAway" } | { type: "beaten"; at: Point };

export const startFight = (): Fight => ({ ...START, poured: 0, stunnedFor: 1.5, throwIn: 2, blobs: [], ketchup: null, hasKetchup: false, hitBySwing: -1 });
/** 1 when it's ten feet tall, and about a third of that by the time it's thin enough for ketchup. */
export const sizeOf = ({ poured }: Pick<Fight, "poured">) => 1 - (poured / JUGS_NEEDED) * 0.62;
const crossness = ({ poured }: Fight) => poured / JUGS_NEEDED;
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/** What happens when the ladle reaches it. */
const hitIt = (fight: Fight, player: Point): FightEvent[] => {
  if (fight.poured < JUGS_NEEDED) {
    fight.poured += 1;
    fight.stunnedFor = STUNNED_SECONDS;
    const events: FightEvent[] = [{ type: "poured", at: { x: fight.x, z: fight.z }, left: JUGS_NEEDED - fight.poured }];
    if (fight.poured === JUGS_NEEDED) {
      [fight.ketchup] = [...KETCHUP_SPOTS].sort((a, b) => distance(b, player) - distance(a, player));
      events.push({ type: "ketchupLanded" });
    }
    return events;
  }
  return [fight.hasKetchup ? { type: "beaten", at: { x: fight.x, z: fight.z } } : { type: "tarThrough" }];
};

/** Runs after step. */
export const stepFight = (fight: Fight, game: Game, world: World, dt: number, random: () => number = Math.random): FightEvent[] => {
  const { player } = game;
  if (distance(player, START) > GIVEN_UP) return [{ type: "ranAway" }];
  const events: FightEvent[] = [];
  const size = sizeOf(fight);
  const away = Math.max(0.01, distance(fight, player));
  const [dx, dz] = [(player.x - fight.x) / away, (player.z - fight.z) / away];
  fight.stunnedFor = Math.max(0, fight.stunnedFor - dt);
  if (fight.stunnedFor === 0) {
    const speed = HEAVY + (RUNNY - HEAVY) * crossness(fight);
    fight.x = clamp(fight.x + dx * speed * dt, ARENA.minX, ARENA.maxX);
    fight.z = clamp(fight.z + dz * speed * dt, ARENA.minZ, ARENA.maxZ);
    fight.throwIn -= dt;
    if (fight.throwIn <= 0) {
      fight.throwIn = SLOWEST + (FASTEST - SLOWEST) * crossness(fight);
      fight.blobs.push({ x: player.x, z: player.z, lands: LAND_SECONDS, left: PATCH_SECONDS });
    }
  }

  // It's wide, so he can reach the edge of it from further off than the middle.
  const edge = { x: fight.x + dx * Math.min(away, size * 1.4), z: fight.z + dz * Math.min(away, size * 1.4) };
  if (fight.stunnedFor === 0 && player.swing > 0 && fight.hitBySwing !== player.swingCount && isInLadleArc(player, edge)) {
    fight.hitBySwing = player.swingCount;
    const hits = hitIt(fight, player);
    events.push(...hits);
    if (hits.some(({ type }) => type === "beaten")) return events;
  }
  if (fight.ketchup && !fight.hasKetchup && distance(fight.ketchup, player) < 1.4) {
    fight.hasKetchup = true;
    events.push({ type: "ketchup" });
  }

  const hurt = (from: Point) => {
    const event = hurtPlayer(game, from, "tar", world, random);
    events.push(event);
    if (event.type === "hurt") game.stuckFor = STUCK_SECONDS;
    return event.type === "nightBus";
  };
  for (const blob of fight.blobs) {
    if (blob.lands === 0) {
      blob.left -= dt;
      if (distance(blob, player) < BLOB_RADIUS) game.stuckFor = Math.max(game.stuckFor, 0.25);
      continue;
    }
    blob.lands = Math.max(0, blob.lands - dt);
    if (blob.lands > 0) continue;
    events.push({ type: "tarLands", at: { x: blob.x, z: blob.z } });
    if (player.safe === 0 && distance(blob, player) < BLOB_RADIUS && hurt(blob)) return events;
  }
  fight.blobs = fight.blobs.filter(({ left }) => left > 0);
  if (fight.stunnedFor === 0 && player.safe === 0 && distance(fight, player) < 0.7 + size) hurt(fight);
  return events;
};
