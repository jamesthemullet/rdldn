// The rules of the game. No graphics, DOM or storage in here, so all of it can be tested.
import type { Block, Interactable, Point } from "./camden";
import { keepOnMap } from "./london";
import { type Mission, parseMission } from "./mission";

export const MAX_ENERGY = 6;
/** How many squashed peas make a mouthful. */
export const PEAS_PER_ENERGY = 3;
export const STARTING_MONEY = 10;
export const NIGHT_BUS_FARE = 3;
export const SWING_SECONDS = 0.3;
export const BIKE_PRICE = 1;
export const BIKE_SECONDS = 30;
const BIKE_BOOST = 1.9;
/** What jerk gravy does to him. */
export const FIERY_SECONDS = 30;
const FIERY_BOOST = 1.35;
const TAR_DRAG = 0.45;
/** Nobody can see a pea this far off, so it has a rest. */
const PEA_NAPS_BEYOND = 50;

export const PLAYER_SPEED = 6.5;
const PLAYER_RADIUS = 0.5;
const PEA_RADIUS = 0.45;
const PEA_WANDER_SPEED = 1.2;
const PEA_CHASE_SPEED = 3.4;
export const PEA_SIGHT = 7;
export const PEA_RESPAWN_SECONDS = 25;
const RESPAWN_CLEARANCE = 14;
const LADLE_REACH = 2.3;
const LADLE_HALF_ANGLE = 1.2;
const SAFE_SECONDS = 1.2;
const TALK_DISTANCE = 2.4;
const KNOCKBACK_SPEED = 11;
const PUDDLE_RADIUS = 0.7;
const PUDDLE_SPEED = 2.3;
const THICK_PUDDLE_SPEED = 0.7;
export const PUDDLE_SIGHT = 5.5;
/** Puddles give up the chase this far from home, so they stay near the pub. */
const PUDDLE_LEASH = 11;
const PUDDLE_RESPAWN_SECONDS = 30;
const THICK_SECONDS = 6;
const TIN_DISTANCE = 1;
const TIN_RESPAWN_SECONDS = 30;
export const HELPINGS_PER_TIN = 3;
export const MAX_GRANULES = 9;

export type World = {
  start: Point;
  solids: Block[];
  peaHomes: Point[];
  puddleHomes: Point[];
  tins: Point[];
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
/** A puddle of watery gravy. The ladle goes straight through it until granules thicken it. */
export type Puddle = Point & {
  home: Point;
  /** Seconds left of being thick enough to hit, or 0 when it is watery. */
  thickFor: number;
  goneFor: number;
  /** The swing that last touched it, so that one swing can't thicken and finish it. */
  hitBySwing: number;
};
export type Tin = Point & { goneFor: number };
export type Culprit = "peas" | "gravy" | "elon" | "traffic" | "cyclist" | "towpathCyclist" | "yorkie" | "canal";
/** When he ate a roast, and what he scored it. */
/** Only The Tamil Crown asks whether it was a roast dinner. */
export type Stamp = { sundays: number; guess?: number; isRoast?: boolean };
export type Game = {
  player: Point & {
    /** Radians: 0 faces south (+z), a quarter turn faces east (+x). */
    facing: number;
    moving: boolean;
    swing: number;
    swingCount: number;
    safe: number;
    push: Point;
  };
  energy: number;
  money: number;
  peasSquashed: number;
  peas: Pea[];
  puddles: Puddle[];
  tins: Tin[];
  /** Helpings of gravy granules in his pocket. */
  granules: number;
  /** Ids of the pubs where he has had the roast. */
  eatenAt: string[];
  /** How rowdy the next glass collecting shift is: up after a good one, down after a poor one. */
  shiftsWorked: number;
  /** How many Sundays have gone by since the game began. */
  sundays: number;
  /** For his Roast Passport, by pub. */
  stamps: Record<string, Stamp>;
  /** Ids of his tattoos. */
  tattoos: string[];
  /** How many things Anita Basting has taught him. */
  lessons: number;
  /** The hat from the stall outside Oxford Circus, if he has bought one. */
  beanie: "on" | "off" | null;
  /** The Sunday he last worked on the escalators, counted like sundays. */
  announcerSunday: number | null;
  /** The more he does, the harder it gets. */
  announcerShifts: number;
  escalatorSunday: number | null;
  /** The Sunday he last got on the crate at Speakers' Corner, counted like sundays. */
  debateSunday: number | null;
  debatesWon: number;
  /** The Sundays he last watched the hole on Hampstead Road, and sat on the sofa. See hampstead.ts. */
  roadworksSunday: number | null;
  sofaSunday: number | null;
  /** How many times he has made a fool of himself in front of Inés, and the Sunday he last did it. See flamenco.ts. */
  inesMet: number;
  inesSunday: number | null;
  /** Whether he has flogged the boa she gave him. */
  hasSoldBoa: boolean;
  /** Flattened Yorkshire puddings in his pocket, and how many are already on somebody's roof. See yorkies.ts. */
  yorkies: number;
  tilesSold: number;
  /** Ids of whoever he has rounded up for the Loud Night. */
  acts: string[];
  /** Which Sunday each of his tables is booked for, by pub. */
  bookings: Record<string, number>;
  /** Whether his phone will wake him on Thursday, to try for a table at The Devonshire. */
  hasAlarm: boolean;
  /** Easter eggs he has already found, by index. Emptied when time moves on. */
  eggs: number[];
  /** The London Business School job, once he has answered the phone. */
  mission: Mission | null;
  /** Seconds until the falafel stops. Not saved: he has suffered enough. */
  queasyFor: number;
  /** Up to his ankles in a road. Not saved. */
  isStuckInTar: boolean;
  /** Where he is in the canal, and seconds until he climbs out where he went in. Not saved. See towpath.ts. */
  swim: { at: Point; left: number } | null;
  /** Seconds left on a hired bike. Not saved. */
  bikeFor: number;
  /** Seconds until his mouth stops burning. Not saved. */
  fieryFor: number;
  nearby: Interactable | null;
};
export type Input = { x: number; z: number; use: boolean; ladle: boolean };
export type GameEvent =
  | { type: "talk"; id: string }
  | { type: "swing" }
  /** Fed means that it topped up his energy. */
  | { type: "peaSquashed"; at: Point; fed: boolean }
  | { type: "hurt" }
  | { type: "tin" }
  | { type: "bikeDumped" }
  | { type: "tooWatery" }
  | { type: "thickened" }
  | { type: "gravyBeaten"; at: Point }
  | { type: "nightBus"; fare: number; by: Culprit };
export type Save = {
  x: number;
  z: number;
  energy: number;
  money: number;
  peasSquashed: number;
  granules: number;
  eatenAt: string[];
  shiftsWorked: number;
  sundays: number;
  stamps: Record<string, Stamp>;
  tattoos: string[];
  lessons: number;
  /** The hat from the stall outside Oxford Circus, if he has bought one. */
  beanie: "on" | "off" | null;
  /** The Sunday he last worked on the escalators, counted like sundays. */
  announcerSunday: number | null;
  /** The more he does, the harder it gets. */
  announcerShifts: number;
  escalatorSunday: number | null;
  debateSunday: number | null;
  debatesWon: number;
  roadworksSunday: number | null;
  sofaSunday: number | null;
  inesMet: number;
  inesSunday: number | null;
  hasSoldBoa: boolean;
  yorkies: number;
  tilesSold: number;
  acts: string[];
  bookings: Record<string, number>;
  hasAlarm: boolean;
  eggs: number[];
  mission: Mission | null;
};

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);

export const createGame = (world: World, save?: Save): Game => ({
  player: {
    x: save?.x ?? world.start.x,
    z: save?.z ?? world.start.z,
    facing: Math.PI,
    moving: false,
    swing: 0,
    swingCount: 0,
    safe: 0,
    push: { x: 0, z: 0 },
  },
  energy: save?.energy ?? MAX_ENERGY,
  money: save?.money ?? STARTING_MONEY,
  peasSquashed: save?.peasSquashed ?? 0,
  peas: world.peaHomes.map((home) => ({ ...home, home, heading: 0, turnIn: 0, squashedFor: 0 })),
  puddles: world.puddleHomes.map((home) => ({ ...home, home, thickFor: 0, goneFor: 0, hitBySwing: 0 })),
  tins: world.tins.map((at) => ({ ...at, goneFor: 0 })),
  granules: save?.granules ?? 0,
  eatenAt: save?.eatenAt ?? [],
  shiftsWorked: save?.shiftsWorked ?? 0,
  sundays: save?.sundays ?? 0,
  stamps: save?.stamps ?? {},
  tattoos: save?.tattoos ?? [],
  lessons: save?.lessons ?? 0,
  beanie: save?.beanie ?? null,
  announcerSunday: save?.announcerSunday ?? null,
  announcerShifts: save?.announcerShifts ?? 0,
  escalatorSunday: save?.escalatorSunday ?? null,
  debateSunday: save?.debateSunday ?? null,
  debatesWon: save?.debatesWon ?? 0,
  roadworksSunday: save?.roadworksSunday ?? null,
  sofaSunday: save?.sofaSunday ?? null,
  inesMet: save?.inesMet ?? 0,
  inesSunday: save?.inesSunday ?? null,
  hasSoldBoa: save?.hasSoldBoa ?? false,
  yorkies: save?.yorkies ?? 0,
  tilesSold: save?.tilesSold ?? 0,
  acts: save?.acts ?? [],
  bookings: save?.bookings ?? {},
  hasAlarm: save?.hasAlarm ?? false,
  eggs: save?.eggs ?? [],
  mission: save?.mission ?? null,
  isStuckInTar: false,
  swim: null,
  queasyFor: 0,
  bikeFor: 0,
  fieryFor: 0,
  nearby: null,
});

/** Hands over every helping in his pocket. Returns what he was paid. */
export const sellGranules = (game: Game, price: number) => {
  const paid = game.granules * price;
  game.money += paid;
  game.granules = 0;
  return paid;
};

export const toSave = ({ player, energy, money, peasSquashed, granules, eatenAt, shiftsWorked, sundays, stamps, tattoos, lessons, beanie, announcerSunday, announcerShifts, escalatorSunday, debateSunday, debatesWon, roadworksSunday, sofaSunday, inesMet, inesSunday, hasSoldBoa, yorkies, tilesSold, acts, bookings, hasAlarm, eggs, mission }: Game): Save => ({
  x: player.x,
  z: player.z,
  energy,
  money,
  peasSquashed,
  granules,
  eatenAt,
  shiftsWorked,
  sundays,
  stamps,
  tattoos,
  lessons,
  beanie,
  announcerSunday,
  announcerShifts,
  escalatorSunday,
  debateSunday,
  debatesWon,
  roadworksSunday,
  sofaSunday,
  inesMet,
  inesSunday,
  hasSoldBoa,
  yorkies,
  tilesSold,
  acts,
  bookings,
  hasAlarm,
  eggs,
  mission,
});

const parseStamps = (data: unknown): Record<string, Stamp> => {
  const stamps: Record<string, Stamp> = {};
  if (typeof data !== "object" || data === null) return stamps;
  for (const [id, stamp] of Object.entries(data)) {
    if (!Number.isFinite(stamp?.sundays)) continue;
    stamps[id] = { sundays: stamp.sundays, ...(Number.isFinite(stamp.guess) ? { guess: stamp.guess } : {}), ...(typeof stamp.isRoast === "boolean" ? { isRoast: stamp.isRoast } : {}) };
  }
  return stamps;
};

/** Reads a save made by toSave. Anything damaged is ignored, so the player gets a new game. */
export const parseSave = (raw: string | null): Save | undefined => {
  if (!raw) return undefined;
  try {
    const data = JSON.parse(raw) as Partial<Record<keyof Save, unknown>> | null;
    if (!data) return undefined;
    // Granules, roasts and shifts came later, so older saves don't have them.
    const { x, z, energy, money, peasSquashed, granules = 0, eatenAt = [], shiftsWorked = 0 } = data;
    const isNumber = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n);
    if (!isNumber(x) || !isNumber(z) || !isNumber(energy) || !isNumber(money) || !isNumber(peasSquashed)) {
      return undefined;
    }
    if (!isNumber(granules) || !isNumber(shiftsWorked) || !Array.isArray(eatenAt)) return undefined;
    // The calendar came later still, so give older saves a Sunday for each roast.
    const { sundays = eatenAt.length, tattoos = [], eggs = [] } = data;
    if (!isNumber(sundays) || !Array.isArray(tattoos) || !Array.isArray(eggs)) return undefined;
    return {
      ...keepOnMap({ x, z }),
      energy: clamp(Math.round(energy), 1, MAX_ENERGY),
      money: Math.max(0, money),
      peasSquashed: Math.max(0, Math.round(peasSquashed)),
      granules: clamp(Math.round(granules), 0, MAX_GRANULES),
      shiftsWorked: Math.max(0, Math.round(shiftsWorked)),
      sundays: Math.max(0, Math.round(sundays)),
      eatenAt: eatenAt.filter((id): id is string => typeof id === "string"),
      stamps: parseStamps(data.stamps),
      tattoos: tattoos.filter((id): id is string => typeof id === "string"),
      lessons: isNumber(data.lessons) ? Math.max(0, Math.round(data.lessons)) : 0,
      beanie: data.beanie === "on" || data.beanie === "off" ? data.beanie : null,
      announcerSunday: isNumber(data.announcerSunday) ? data.announcerSunday : null,
      announcerShifts: isNumber(data.announcerShifts) ? data.announcerShifts : 0,
      escalatorSunday: isNumber(data.escalatorSunday) ? data.escalatorSunday : null,
      debateSunday: isNumber(data.debateSunday) ? data.debateSunday : null,
      roadworksSunday: isNumber(data.roadworksSunday) ? data.roadworksSunday : null,
      sofaSunday: isNumber(data.sofaSunday) ? data.sofaSunday : null,
      debatesWon: isNumber(data.debatesWon) ? Math.max(0, Math.round(data.debatesWon)) : 0,
      inesMet: isNumber(data.inesMet) ? Math.max(0, Math.round(data.inesMet)) : 0,
      inesSunday: isNumber(data.inesSunday) ? data.inesSunday : null,
      hasSoldBoa: data.hasSoldBoa === true,
      yorkies: isNumber(data.yorkies) ? Math.max(0, Math.round(data.yorkies)) : 0,
      tilesSold: isNumber(data.tilesSold) ? Math.max(0, Math.round(data.tilesSold)) : 0,
      acts: Array.isArray(data.acts) ? data.acts.filter((id): id is string => typeof id === "string") : [],
      bookings: Object.fromEntries(Object.entries(data.bookings ?? {}).filter(([, sunday]) => isNumber(sunday))),
      hasAlarm: data.hasAlarm === true,
      eggs: eggs.filter(isNumber),
      mission: parseMission(data.mission),
    };
  } catch {
    return undefined;
  }
};

/** Anita would never forgive him before he has finished her lessons. */
export const canSellBoa = ({ lessons, hasSoldBoa }: Pick<Game, "lessons" | "hasSoldBoa">) => lessons > 1 && !hasSoldBoa;
export const sellBoa = (game: Game, price: number) => {
  if (!canSellBoa(game)) return;
  game.hasSoldBoa = true;
  game.money += price;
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
  return keepOnMap({ x, z }, radius);
};

const angleBetween = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

export const isInLadleArc = (player: Game["player"], target: Point) => {
  const gap = distance(player, target);
  if (gap > LADLE_REACH) return false;
  // Something right on top of him always counts, whichever way he faces.
  if (gap < 0.9) return true;
  const direction = Math.atan2(target.x - player.x, target.z - player.z);
  return angleBetween(direction, player.facing) <= LADLE_HALF_ANGLE;
};

/** Bends the way he is going from side to side, while he is queasy. */
const swayed = ({ x, z }: Input, queasyFor: number): Point => {
  const bend = queasyFor > 0 ? Math.sin(queasyFor * 3) * 0.7 : 0;
  return { x: x * Math.cos(bend) - z * Math.sin(bend), z: x * Math.sin(bend) + z * Math.cos(bend) };
};

const movePlayer = (game: Game, wanted: Input, dt: number, solids: Block[]) => {
  const { player } = game;
  const input = swayed(wanted, game.queasyFor);
  game.queasyFor = Math.max(0, game.queasyFor - dt);
  const push = Math.hypot(input.x, input.z);
  const scale = push > 1 ? 1 / push : 1;
  player.moving = push > 0.1;
  if (player.moving) player.facing = Math.atan2(input.x, input.z);
  const speed = PLAYER_SPEED * (game.bikeFor > 0 ? BIKE_BOOST : 1) * (game.fieryFor > 0 ? FIERY_BOOST : 1) * (game.isStuckInTar ? TAR_DRAG : 1);
  game.fieryFor = Math.max(0, game.fieryFor - dt);
  const next = {
    x: player.x + (player.moving ? input.x * scale * speed * dt : 0) + player.push.x * dt,
    z: player.z + (player.moving ? input.z * scale * speed * dt : 0) + player.push.z * dt,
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

/** It never drops him anywhere as handy as this. */
const TOO_HANDY = 50;
const catchNightBus = (game: Game, world: World, random: () => number, by: Culprit): GameEvent => {
  // Anywhere in London, as long as it's annoying.
  const stops = world.busStops.filter((at) => distance(at, game.player) > TOO_HANDY);
  const stop = stops[Math.floor(random() * stops.length)] ?? world.busStops[0] ?? world.start;
  const fare = Math.min(NIGHT_BUS_FARE, game.money);
  game.money -= fare;
  game.energy = MAX_ENERGY;
  Object.assign(game.player, { x: stop.x, z: stop.z, push: { x: 0, z: 0 }, safe: SAFE_SECONDS * 2 });
  return { type: "nightBus", fare, by };
};

/** Counts one, and gives him a little energy for every few. */
export const squashPea = (game: Game, { x, z }: Point): GameEvent => {
  game.peasSquashed += 1;
  const fed = game.peasSquashed % PEAS_PER_ENERGY === 0 && game.energy < MAX_ENERGY;
  if (fed) game.energy += 1;
  return { type: "peaSquashed", at: { x, z }, fed };
};

/** Costs him some energy and knocks him back, or puts him on the night bus if that was the last of it. */
export const hurtPlayer = (game: Game, from: Point, by: Culprit, world: World, random: () => number): GameEvent => {
  const { player } = game;
  // Whatever got him, it got him off the bike.
  game.bikeFor = 0;
  game.energy -= 1;
  if (game.energy <= 0) return catchNightBus(game, world, random, by);
  const gap = distance(from, player);
  const away = gap > 0 ? { x: (player.x - from.x) / gap, z: (player.z - from.z) / gap } : { x: 0, z: 1 };
  player.safe = SAFE_SECONDS;
  player.push = { x: away.x * KNOCKBACK_SPEED, z: away.z * KNOCKBACK_SPEED };
  return { type: "hurt" };
};

const stepPuddle = (
  game: Game,
  puddle: Puddle,
  dt: number,
  world: World,
  random: () => number
): GameEvent[] => {
  const { player } = game;
  if (puddle.goneFor > 0) {
    puddle.goneFor = Math.max(0, puddle.goneFor - dt);
    if (puddle.goneFor > 0) return [];
    if (distance(puddle.home, player) < RESPAWN_CLEARANCE) {
      puddle.goneFor = 1;
      return [];
    }
    Object.assign(puddle, { x: puddle.home.x, z: puddle.home.z, thickFor: 0 });
  }
  puddle.thickFor = Math.max(0, puddle.thickFor - dt);

  const chasing = distance(puddle, player) < PUDDLE_SIGHT && distance(player, puddle.home) < PUDDLE_LEASH;
  const target = chasing ? player : puddle.home;
  const gapToTarget = distance(puddle, target);
  if (gapToTarget > 0.1) {
    const speed = Math.min(puddle.thickFor > 0 ? THICK_PUDDLE_SPEED : PUDDLE_SPEED, gapToTarget / dt);
    const next = {
      x: puddle.x + ((target.x - puddle.x) / gapToTarget) * speed * dt,
      z: puddle.z + ((target.z - puddle.z) / gapToTarget) * speed * dt,
    };
    Object.assign(puddle, resolveCollisions(next, PUDDLE_RADIUS, world.solids));
  }

  if (player.swing > 0 && puddle.hitBySwing !== player.swingCount && isInLadleArc(player, puddle)) {
    puddle.hitBySwing = player.swingCount;
    if (puddle.thickFor > 0) {
      puddle.goneFor = PUDDLE_RESPAWN_SECONDS;
      return [{ type: "gravyBeaten", at: { x: puddle.x, z: puddle.z } }];
    }
    if (game.granules === 0) return [{ type: "tooWatery" }];
    game.granules -= 1;
    puddle.thickFor = THICK_SECONDS;
    return [{ type: "thickened" }];
  }
  // Once it's thick it is too busy setting to hurt anyone.
  const touching = distance(puddle, player) <= PLAYER_RADIUS + PUDDLE_RADIUS;
  if (!touching || player.safe > 0 || puddle.thickFor > 0) return [];
  return [hurtPlayer(game, puddle, "gravy", world, random)];
};

const stepTin = (game: Game, tin: Tin, dt: number): GameEvent[] => {
  tin.goneFor = Math.max(0, tin.goneFor - dt);
  if (tin.goneFor > 0 || game.granules >= MAX_GRANULES) return [];
  if (distance(tin, game.player) > TIN_DISTANCE) return [];
  tin.goneFor = TIN_RESPAWN_SECONDS;
  game.granules = Math.min(MAX_GRANULES, game.granules + HELPINGS_PER_TIN);
  return [{ type: "tin" }];
};

/** Hires a bike, or gets him a longer go on the one he's on. Returns false if he can't afford it. */
export const hireBike = (game: Game): boolean => {
  if (!pay(game, BIKE_PRICE)) return false;
  game.bikeFor = BIKE_SECONDS;
  return true;
};

/** Takes the money if he has it. Returns false if he can't afford it. */
export const pay = (game: Game, price: number): boolean => {
  if (game.money < price) return false;
  game.money -= price;
  return true;
};

export const nearestInReach = (things: Interactable[], from: Point): Interactable | null =>
  things
    .filter((thing) => distance(thing, from) <= TALK_DISTANCE)
    .sort((a, b) => distance(a, from) - distance(b, from))[0] ?? null;

/** True when he walks up against a pub door, which is always on the south side. */
const isWalkingIn = ({ player, nearby }: Game, input: Input) =>
  nearby?.verb === "Go in" &&
  input.z < -0.3 &&
  Math.abs(player.x - nearby.x) < 0.8 &&
  player.z < nearby.z - 0.4;

const TREADING_WATER: Input = { x: 0, z: 0, use: false, ladle: false };
const stepSwim = (game: Game, dt: number) => {
  if (!game.swim) return;
  game.swim.left -= dt;
  if (game.swim.left <= 0) game.swim = null;
};

/** Moves the game on by dt seconds and reports what happened. */
export const step = (
  game: Game,
  wanted: Input,
  dt: number,
  world: World,
  random: () => number = Math.random
): GameEvent[] => {
  const events: GameEvent[] = [];
  const { player } = game;
  stepSwim(game, dt);
  const input = game.swim ? TREADING_WATER : wanted;
  movePlayer(game, input, dt, world.solids);
  if (game.bikeFor > 0) {
    game.bikeFor = Math.max(0, game.bikeFor - dt);
    if (game.bikeFor === 0) events.push({ type: "bikeDumped" });
  }

  if (input.ladle && player.swing === 0) {
    player.swing = SWING_SECONDS;
    player.swingCount += 1;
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
    if (distance(pea, player) > PEA_NAPS_BEYOND) continue;
    movePea(pea, player, dt, world.solids, random);

    if (player.swing > 0 && isInLadleArc(player, pea)) {
      pea.squashedFor = PEA_RESPAWN_SECONDS;
      events.push(squashPea(game, pea));
      continue;
    }
    const gap = distance(pea, player);
    if (player.safe > 0 || gap > PLAYER_RADIUS + PEA_RADIUS) continue;
    events.push(hurtPlayer(game, pea, "peas", world, random));
  }
  for (const puddle of game.puddles) events.push(...stepPuddle(game, puddle, dt, world, random));
  for (const tin of game.tins) events.push(...stepTin(game, tin, dt));

  game.nearby = nearestInReach(world.interactables, player);
  if (game.nearby && (input.use || isWalkingIn(game, input))) events.push({ type: "talk", id: game.nearby.id });
  return events;
};
