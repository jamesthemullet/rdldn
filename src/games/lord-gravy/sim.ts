// The rules of the game. No graphics, DOM or storage in here, so all of it can be tested.
import { type Block, BOUNDS, type Interactable, type Point } from "./camden";

export const MAX_ENERGY = 6;
export const STARTING_MONEY = 10;
export const NIGHT_BUS_FARE = 3;
export const SWING_SECONDS = 0.3;

const PLAYER_SPEED = 6.5;
const PLAYER_RADIUS = 0.5;
const PEA_RADIUS = 0.45;
const PEA_WANDER_SPEED = 1.2;
const PEA_CHASE_SPEED = 3.4;
const PEA_SIGHT = 7;
const PEA_RESPAWN_SECONDS = 25;
const RESPAWN_CLEARANCE = 14;
const LADLE_REACH = 2.3;
const LADLE_HALF_ANGLE = 1.2;
const SAFE_SECONDS = 1.2;
const TALK_DISTANCE = 2.4;
const KNOCKBACK_SPEED = 11;

export type World = {
  start: Point;
  solids: Block[];
  peaHomes: Point[];
  busStops: Point[];
  interactables: Interactable[];
};
export type Pea = Point & {
  home: Point;
  heading: number;
  turnIn: number;
  /** Seconds until it comes back, or 0 when it is alive. */
  squashedFor: number;
};
export type Game = {
  player: Point & {
    /** Radians: 0 faces south (+z), a quarter turn faces east (+x). */
    facing: number;
    moving: boolean;
    swing: number;
    safe: number;
    push: Point;
  };
  energy: number;
  money: number;
  peasSquashed: number;
  peas: Pea[];
  nearby: Interactable | null;
};
export type Input = { x: number; z: number; use: boolean; ladle: boolean };
export type GameEvent =
  | { type: "talk"; id: string }
  | { type: "swing" }
  | { type: "peaSquashed"; at: Point }
  | { type: "hurt" }
  | { type: "nightBus"; fare: number };
export type Save = { x: number; z: number; energy: number; money: number; peasSquashed: number };

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);

export const createGame = (world: World, save?: Save): Game => ({
  player: {
    x: save?.x ?? world.start.x,
    z: save?.z ?? world.start.z,
    facing: Math.PI,
    moving: false,
    swing: 0,
    safe: 0,
    push: { x: 0, z: 0 },
  },
  energy: save?.energy ?? MAX_ENERGY,
  money: save?.money ?? STARTING_MONEY,
  peasSquashed: save?.peasSquashed ?? 0,
  peas: world.peaHomes.map((home) => ({ ...home, home, heading: 0, turnIn: 0, squashedFor: 0 })),
  nearby: null,
});

export const toSave = ({ player, energy, money, peasSquashed }: Game): Save => ({
  x: player.x,
  z: player.z,
  energy,
  money,
  peasSquashed,
});

/** Reads a save made by toSave. Anything damaged is ignored, so the player gets a new game. */
export const parseSave = (raw: string | null): Save | undefined => {
  if (!raw) return undefined;
  try {
    const data = JSON.parse(raw) as Partial<Record<keyof Save, unknown>> | null;
    if (!data) return undefined;
    const { x, z, energy, money, peasSquashed } = data;
    const isNumber = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n);
    if (!isNumber(x) || !isNumber(z) || !isNumber(energy) || !isNumber(money) || !isNumber(peasSquashed)) {
      return undefined;
    }
    return {
      x: clamp(x, BOUNDS.minX, BOUNDS.maxX),
      z: clamp(z, BOUNDS.minZ, BOUNDS.maxZ),
      energy: clamp(Math.round(energy), 1, MAX_ENERGY),
      money: Math.max(0, money),
      peasSquashed: Math.max(0, Math.round(peasSquashed)),
    };
  } catch {
    return undefined;
  }
};

/** Moves a circle out of anything solid and keeps it on the map. */
export const resolveCollisions = (at: Point, radius: number, solids: Block[]): Point => {
  let { x, z } = at;
  for (const block of solids) {
    const halfW = block.w / 2;
    const halfD = block.d / 2;
    const nearestX = clamp(x, block.x - halfW, block.x + halfW);
    const nearestZ = clamp(z, block.z - halfD, block.z + halfD);
    const dx = x - nearestX;
    const dz = z - nearestZ;
    const gap = Math.hypot(dx, dz);
    if (gap >= radius) continue;
    if (gap > 0) {
      x = nearestX + (dx / gap) * radius;
      z = nearestZ + (dz / gap) * radius;
      continue;
    }
    // The centre is inside the block, so leave by the closest side.
    const outX = halfW + radius - Math.abs(x - block.x);
    const outZ = halfD + radius - Math.abs(z - block.z);
    if (outX < outZ) x += x < block.x ? -outX : outX;
    else z += z < block.z ? -outZ : outZ;
  }
  return {
    x: clamp(x, BOUNDS.minX + radius, BOUNDS.maxX - radius),
    z: clamp(z, BOUNDS.minZ + radius, BOUNDS.maxZ - radius),
  };
};

const angleBetween = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

const isInLadleArc = (player: Game["player"], target: Point) => {
  const gap = distance(player, target);
  if (gap > LADLE_REACH) return false;
  // Something right on top of him always counts, whichever way he faces.
  if (gap < 0.9) return true;
  const direction = Math.atan2(target.x - player.x, target.z - player.z);
  return angleBetween(direction, player.facing) <= LADLE_HALF_ANGLE;
};

const movePlayer = (game: Game, input: Input, dt: number, solids: Block[]) => {
  const { player } = game;
  const push = Math.hypot(input.x, input.z);
  const scale = push > 1 ? 1 / push : 1;
  player.moving = push > 0.1;
  if (player.moving) player.facing = Math.atan2(input.x, input.z);
  const next = {
    x: player.x + (player.moving ? input.x * scale * PLAYER_SPEED * dt : 0) + player.push.x * dt,
    z: player.z + (player.moving ? input.z * scale * PLAYER_SPEED * dt : 0) + player.push.z * dt,
  };
  Object.assign(player, resolveCollisions(next, PLAYER_RADIUS, solids));
  const fade = Math.exp(-8 * dt);
  player.push = { x: player.push.x * fade, z: player.push.z * fade };
  player.swing = Math.max(0, player.swing - dt);
  player.safe = Math.max(0, player.safe - dt);
};

const movePea = (pea: Pea, player: Point, dt: number, solids: Block[], random: () => number) => {
  const gap = distance(pea, player);
  const chasing = gap < PEA_SIGHT;
  if (chasing) {
    pea.heading = Math.atan2(player.x - pea.x, player.z - pea.z);
    pea.turnIn = 0;
  } else {
    pea.turnIn -= dt;
    if (pea.turnIn <= 0) {
      pea.turnIn = 1 + random() * 2;
      const wandered = distance(pea, pea.home) > 5;
      pea.heading = wandered
        ? Math.atan2(pea.home.x - pea.x, pea.home.z - pea.z)
        : random() * Math.PI * 2;
    }
  }
  const speed = chasing ? PEA_CHASE_SPEED : PEA_WANDER_SPEED;
  const next = {
    x: pea.x + Math.sin(pea.heading) * speed * dt,
    z: pea.z + Math.cos(pea.heading) * speed * dt,
  };
  Object.assign(pea, resolveCollisions(next, PEA_RADIUS, solids));
};

const catchNightBus = (game: Game, world: World, random: () => number): GameEvent => {
  const stop = world.busStops[Math.floor(random() * world.busStops.length)] ?? world.start;
  const fare = Math.min(NIGHT_BUS_FARE, game.money);
  game.money -= fare;
  game.energy = MAX_ENERGY;
  Object.assign(game.player, { x: stop.x, z: stop.z, push: { x: 0, z: 0 }, safe: SAFE_SECONDS * 2 });
  return { type: "nightBus", fare };
};

/** Moves the game on by dt seconds and reports what happened. */
export const step = (
  game: Game,
  input: Input,
  dt: number,
  world: World,
  random: () => number = Math.random
): GameEvent[] => {
  const events: GameEvent[] = [];
  const { player } = game;
  movePlayer(game, input, dt, world.solids);

  if (input.ladle && player.swing === 0) {
    player.swing = SWING_SECONDS;
    events.push({ type: "swing" });
  }

  for (const pea of game.peas) {
    if (pea.squashedFor > 0) {
      pea.squashedFor = Math.max(0, pea.squashedFor - dt);
      if (pea.squashedFor > 0) continue;
      // Don't let one appear in front of the player: try again in a moment.
      if (distance(pea.home, player) < RESPAWN_CLEARANCE) {
        pea.squashedFor = 1;
        continue;
      }
      Object.assign(pea, { x: pea.home.x, z: pea.home.z });
    }
    movePea(pea, player, dt, world.solids, random);

    if (player.swing > 0 && isInLadleArc(player, pea)) {
      pea.squashedFor = PEA_RESPAWN_SECONDS;
      game.peasSquashed += 1;
      events.push({ type: "peaSquashed", at: { x: pea.x, z: pea.z } });
      continue;
    }
    const gap = distance(pea, player);
    if (player.safe > 0 || gap > PLAYER_RADIUS + PEA_RADIUS) continue;
    game.energy -= 1;
    if (game.energy <= 0) {
      events.push(catchNightBus(game, world, random));
      break;
    }
    player.safe = SAFE_SECONDS;
    const away = gap > 0 ? { x: (player.x - pea.x) / gap, z: (player.z - pea.z) / gap } : { x: 0, z: 1 };
    player.push = { x: away.x * KNOCKBACK_SPEED, z: away.z * KNOCKBACK_SPEED };
    events.push({ type: "hurt" });
  }

  game.nearby =
    world.interactables
      .filter((thing) => distance(thing, player) <= TALK_DISTANCE)
      .sort((a, b) => distance(a, player) - distance(b, player))[0] ?? null;
  if (input.use && game.nearby) events.push({ type: "talk", id: game.nearby.id });
  return events;
};
