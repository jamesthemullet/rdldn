// The people going up and down the High Street and the back streets. No graphics in here, so all of it can be tested.
import { type Point, PUNKS, ROADS, STANDERS } from "./camden";
import type { LocalKind } from "./dialogue";
import { SOHO_ROADS } from "./london";
import { PASSERS_BY } from "./people";
import type { Game } from "./sim";


type Path = {
  /** The line down the middle of the street, which they keep to one side of. */
  middle: number;
  side: 1 | -1;
  /** How close to that line they get, and how far from it. */
  nearest: number;
  furthest: number;
  /** Where they turn round, having seen enough roadworks. */
  minZ: number;
  maxZ: number;
};
/** On the pavement, clear of the buses. */
const HIGH_STREET = { middle: 0, nearest: 2.4, furthest: 4.4, minZ: -67, maxZ: 33 };
const BACK_STREET = { nearest: 0.95, furthest: 4.4 };
/** Both sides of the High Street, a back street each side of it, then the parks. All but the first are only wide enough for one path. */
export const PATHS: Path[] = [
  { ...HIGH_STREET, side: 1 },
  { ...HIGH_STREET, side: -1 },
  { ...BACK_STREET, middle: -30.32, side: -1, minZ: -36, maxZ: 33 },
  { ...BACK_STREET, middle: 30.32, side: 1, minZ: -67, maxZ: 33 },
  { ...BACK_STREET, middle: -55.32, side: -1, minZ: -33, maxZ: 33 },
];
/** Which path each person takes, over and over. Most of them are on the High Street. */
const SHARE_OUT = [0, 1, 2, 0, 1, 3, 0, 4];

/** Every road that somebody walks over, with Camden's first so that each has the same place in both lists. */
const WALKED_OVER = [...ROADS, SOHO_ROADS[1]];

type Resident = { old?: boolean; kind?: LocalKind };
/** Everything that makes one area's crowd different from another's. */
export type Town = {
  paths: Path[];
  /** Which path each person takes, over and over. */
  shareOut: number[];
  people: Resident[];
  /** The ones who never go anywhere, in pairs who are talking to each other. */
  standing: (Resident & Point)[];
  /** Where these people start in the renderer's list of what everybody looks like. */
  firstLook: number;
};
const CAMDEN_TOWN: Town = { paths: PATHS, shareOut: SHARE_OUT, people: PASSERS_BY, standing: STANDERS, firstLook: 0 };

/** How close two people can get, middle to middle. */
export const PERSONAL_SPACE = 0.9;

const LOOKS_AHEAD = 1.8;
/** Anyone further up or down the street than this can be ignored. */
const NEARBY = 2.5;
const SIDESTEP_SPEED = 1.6;
const DRIFT_SPEED = 0.5;
const CHAT_DISTANCE = 1.6;
const CHAT_CHANCE = 0.35;
const CHAT_AGAIN_SECONDS = 20;
const PASSED_SECONDS = 3;

export type Walker = Point & {
  /** Which of PASSERS_BY this is, or which of STANDER_PEOPLE once those run out. */
  look: number;
  /** What sort of local they are, if they aren't just anybody. */
  kind?: LocalKind;
  /** They never leave it, apart from the odd one who crosses the High Street. */
  path: Path;
  /** Stopped at the kerb, until the lights change. */
  isWaiting?: boolean;
  /** On the way over the High Street, to a path on the far side. */
  isCrossing: boolean;
  direction: 1 | -1;
  /** Where across the street they would like to be walking. */
  lane: number;
  speed: number;
  facing: number;
  /** Seconds left of standing still, or 0 when walking. */
  pauseFor: number;
  nextStop: number;
  /** Who they have stopped to talk to. */
  friend: Walker | null;
  /** Seconds until they would stop for another chat. */
  chatIn: number;
};
export type Crowd = Walker[];

const facingTowards = (from: Point, to: Point) => Math.atan2(to.x - from.x, to.z - from.z);
const between = (min: number, max: number, random: () => number) => min + random() * (max - min);
const pickLane = ({ middle, side, nearest, furthest }: Path, random: () => number) =>
  middle + side * between(nearest + 0.2, furthest, random);

export const createCrowd = (random: () => number = Math.random, { paths, shareOut, people, firstLook }: Town = CAMDEN_TOWN): Crowd => {
  const pathOf = (i: number) => paths[shareOut[i % shareOut.length]];
  return people.map(({ old, kind }, i) => {
    const path = pathOf(i);
    const sharing = people.map((_, other) => other).filter((other) => pathOf(other) === path);
    const place = sharing.indexOf(i);
    const direction = place % 2 === 0 ? 1 : -1;
    const lane = pickLane(path, random);
    // Spread out evenly to start with, but with nobody already standing in a road.
    const spread = path.minZ + ((place + 0.5) / sharing.length) * (path.maxZ - path.minZ);
    const road = WALKED_OVER.find(({ minZ, maxZ }) => spread > minZ - KERB && spread < maxZ + KERB);
    const kerb = road && (direction === 1 ? road.minZ - KERB : road.maxZ + KERB);
    return {
      look: firstLook + i,
      kind,
      x: lane,
      z: kerb ?? spread,
      path,
      isCrossing: false,
      direction,
      lane,
      // Their train is always leaving.
      speed: old ? 1.1 : between(1.5, 2.3, random) * (kind === "commuter" ? 1.7 : 1),
      facing: direction === 1 ? 0 : Math.PI,
      pauseFor: 0,
      nextStop: between(3, 20, random),
      friend: null,
      chatIn: 0,
    };
  });
};

/** The ones who never go anywhere. They're drawn and overheard like the rest, but not moved. */
export const createStanders = ({ paths, people, standing, firstLook }: Town = CAMDEN_TOWN): Crowd => {
  const standers = standing.map(
    ({ x, z, kind }, i): Walker => ({
      look: firstLook + people.length + i,
      kind,
      x,
      z,
      path: paths[0],
      isCrossing: false,
      direction: 1,
      lane: x,
      speed: 0,
      facing: 0,
      pauseFor: Number.POSITIVE_INFINITY,
      nextStop: 0,
      friend: null,
      chatIn: 0,
    })
  );
  standers.forEach((stander, i) => {
    // Next to each other in the list, so 0 talks to 1 and 2 talks to 3.
    const friend = standers[i % 2 === 0 ? i + 1 : i - 1];
    Object.assign(stander, { friend, facing: facingTowards(stander, friend) });
  });
  return standers;
};

const stayOnSide = (walker: Walker) => {
  if (walker.isCrossing) return;
  const { middle, side, nearest, furthest } = walker.path;
  walker.x = middle + side * Math.min(furthest, Math.max(nearest, (walker.x - middle) * side));
};

/** How far back from the road they wait. */
const KERB = 0.7;
const SHUFFLE_SPEED = 0.8;
const QUEUE_GAP = 1.1;
const isInRoad = ({ z }: Point) => WALKED_OVER.some(({ minZ, maxZ }) => z > minZ - KERB && z < maxZ + KERB);
const pastKerb = ({ z, direction }: Pick<Walker, "z" | "direction">, road: number) => {
  const { minZ, maxZ } = WALKED_OVER[road];
  return direction === 1 ? z - (minZ - KERB) : maxZ + KERB - z;
};
/** The road that the next step would take them into, or -1 if they aren't at a kerb. */
export const roadAhead = ({ z, direction }: Pick<Walker, "z" | "direction">) =>
  WALKED_OVER.findIndex((_, road) => {
    const past = pastKerb({ z, direction }, road);
    return past > -0.05 && past < KERB;
  });

const isInTheWay = (walker: Walker, other: Point) => {
  const ahead = (other.z - walker.z) * walker.direction;
  return ahead > 0 && ahead < LOOKS_AHEAD && Math.abs(other.x - walker.x) < PERSONAL_SPACE;
};

/** Chance a second, while waiting to go straight on, of crossing the High Street instead. */
const CROSS_CHANCE = 0.12;
/** How far from the middle of the other road they do it: clear of its traffic, and in front of the buses. */
const CROSS_AT = 2.3;
/** How much they can be shoved off that line, either way. */
const CROSS_WOBBLE = 0.15;
const nearestLine = ({ z }: Point) => {
  const [road] = ROADS.map(({ minZ, maxZ }) => (minZ + maxZ) / 2).sort((a, b) => Math.abs(a - z) - Math.abs(b - z));
  return road + Math.sign(z - road) * CROSS_AT;
};

const crossHighStreet = (walker: Walker, dt: number) => {
  const { middle, side, nearest } = walker.path;
  const way = Math.sign(walker.lane - walker.x);
  walker.x += way * walker.speed * dt;
  walker.facing = (way * Math.PI) / 2;
  if ((walker.x - middle) * side >= nearest) walker.isCrossing = false;
};

const walk = (walker: Walker, others: Point[], queue: Crowd, dt: number, random: () => number, greens: boolean[], sideGreens: boolean[]) => {
  const { middle, side, nearest, furthest, minZ, maxZ } = walker.path;
  walker.chatIn = Math.max(0, walker.chatIn - dt);
  walker.isWaiting = false;
  if (walker.pauseFor > 0) {
    walker.pauseFor = Math.max(0, walker.pauseFor - dt);
    if (walker.pauseFor === 0) walker.friend = null;
    return;
  }
  if (walker.isCrossing) {
    crossHighStreet(walker, dt);
    return;
  }
  const road = roadAhead(walker);
  if (greens[road] === false) {
    walker.isWaiting = true;
    // Somebody has shoved them forward, so they shuffle back off the edge.
    if (pastKerb(walker, road) > KERB / 2) walker.z -= walker.direction * SHUFFLE_SPEED * dt;
    const farSide = PATHS.slice(0, 2).find((path) => path !== walker.path);
    if (!sideGreens[road] || !farSide || !PATHS.slice(0, 2).includes(walker.path) || random() > CROSS_CHANCE * dt) return;
    walker.path = farSide;
    walker.lane = pickLane(farSide, random);
    walker.isCrossing = true;
    walker.isWaiting = false;
    return;
  }
  // There's a queue for the kerb, so they stand in it.
  if (road < 0 && queue.some((other) => other.isWaiting && other.direction === walker.direction && isInTheWay(walker, other) && Math.abs(other.z - walker.z) < QUEUE_GAP)) {
    walker.isWaiting = true;
    return;
  }
  walker.nextStop -= dt;
  // Nobody stops to look in a window halfway over the road.
  if (walker.nextStop <= 0 && !isInRoad(walker)) {
    walker.nextStop = between(10, 30, random);
    walker.pauseFor = between(2, 5, random);
    // Something in a window has caught their eye.
    walker.facing = (side * Math.PI) / 2;
    return;
  }
  if (walker.direction === 1 ? walker.z > maxZ : walker.z < minZ) {
    walker.direction = walker.direction === 1 ? -1 : 1;
    walker.lane = pickLane(walker.path, random);
  }

  const obstacle = others.find((other) => isInTheWay(walker, other));
  let across = 0;
  if (obstacle) {
    // Round whichever side they are already on, unless there isn't room to squeeze past on it.
    const out = (obstacle.x - middle) * side;
    let way = walker.x >= obstacle.x ? 1 : -1;
    if (out > furthest - PERSONAL_SPACE) way = -side;
    if (out < nearest + PERSONAL_SPACE) way = side;
    across = way * SIDESTEP_SPEED;
  } else if (Math.abs(walker.lane - walker.x) > 0.1) across = Math.sign(walker.lane - walker.x) * DRIFT_SPEED;

  const along = walker.direction * walker.speed * (obstacle ? 0.5 : 1);
  walker.x += across * dt;
  walker.z += along * dt;
  walker.facing = Math.atan2(across, along);
  stayOnSide(walker);
};

/** The ones on the kerb let people off the road before they get on it. It's not the Northern line. */
const isLettingPast = (a: Walker, b: Walker) => a.direction !== b.direction && Boolean(a.isWaiting || b.isWaiting);

/** Two people who pass each other may stop for a natter. */
const maybeChat = (a: Walker, b: Walker, random: () => number) => {
  if (a.path !== b.path || a.direction === b.direction) return;
  if (isInRoad(a) || isInRoad(b)) return;
  if (a.pauseFor > 0 || b.pauseFor > 0 || a.chatIn > 0 || b.chatIn > 0) return;
  const gap = Math.hypot(a.x - b.x, a.z - b.z);
  if (gap > CHAT_DISTANCE || gap < PERSONAL_SPACE) return;
  const isChatting = random() < CHAT_CHANCE;
  const seconds = isChatting ? between(4, 8, random) : 0;
  for (const [walker, friend] of [[a, b], [b, a]]) {
    walker.chatIn = isChatting ? CHAT_AGAIN_SECONDS : PASSED_SECONDS;
    walker.pauseFor = seconds;
    if (!isChatting) continue;
    walker.friend = friend;
    walker.facing = facingTowards(walker, friend);
  }
};

/** Swaps along for across, or back again. */
const turn = (walker: Walker) => {
  Object.assign(walker, { x: walker.z, z: walker.x, facing: Math.PI / 2 - walker.facing });
};
/**
 * A crowd on a street that runs from west to east. The paths of its town are turned on their side, so
 * that the same rules work: their middle is how far down the map they are.
 */
export const createAcross = (random: () => number, town: Town): Crowd => {
  const crowd = createCrowd(random, town);
  crowd.forEach(turn);
  return crowd;
};

/** Far enough away that nobody sees them go, even zoomed out. */
const OUT_OF_SIGHT = 45;

/** Sends people home until there are this many, but only while he can't see them leave. */
export const thinOut = (crowd: Crowd, size: number, player: Point) => {
  for (let i = crowd.length - 1; i >= 0 && crowd.length > size; i -= 1) {
    const away = Math.hypot(crowd[i].x - player.x, crowd[i].z - player.z);
    if (away > OUT_OF_SIGHT && !crowd[i].friend) crowd.splice(i, 1);
  }
};

/** Moves both of them apart, by the share of the overlap given to the first. */
const separate = (a: Point, b: Point, share: number) => {
  const gap = Math.hypot(a.x - b.x, a.z - b.z);
  if (gap >= PERSONAL_SPACE) return;
  const away = gap > 0 ? { x: (a.x - b.x) / gap, z: (a.z - b.z) / gap } : { x: 1, z: 0 };
  const overlap = PERSONAL_SPACE - gap;
  a.x += away.x * overlap * share;
  a.z += away.z * overlap * share;
  b.x -= away.x * overlap * (1 - share);
  b.z -= away.z * overlap * (1 - share);
};

/**
 * Runs straight after step, which has already moved the player. They get in his way and slow him
 * down, but he can always shove through, and nobody can move him while he is standing still.
 */
export const stepCrowd = (
  crowd: Crowd,
  { player }: Pick<Game, "player">,
  dt: number,
  random: () => number = Math.random,
  /** Whether it's safe to go over each of WALKED_OVER. */
  greens: boolean[] = [],
  /** Whether it's safe to cross the High Street beside each of ROADS. */
  sideGreens: boolean[] = []
) => {
  const before = crowd.map(({ z }) => z);
  const kerbs = crowd.map((walker) => roadAhead(walker));
  crowd.forEach((walker, i) => {
    const others = crowd.filter((other) => other !== walker && Math.abs(other.z - walker.z) < NEARBY);
    walk(walker, [player, ...PUNKS, ...others], others, dt, random, greens, sideGreens);
    for (const other of others) {
      // The ones before this in the list have already had a look at each other.
      if (crowd.indexOf(other) < i) continue;
      maybeChat(walker, other, random);
      // Nobody stands on ceremony in the middle of the High Street, or they'd be stuck there.
      if (!walker.isCrossing && !other.isCrossing && !isLettingPast(walker, other)) separate(walker, other, 0.5);
    }
  });
  for (const [i, walker] of crowd.entries()) {
    // A copy, because nobody shifts a punk.
    for (const punk of PUNKS) separate(walker, { ...punk }, 1);
    separate(walker, player, player.moving ? 0.5 : 1);
    stayOnSide(walker);
    // However hard they're pushed from behind, nobody goes under a bus.
    if (walker.isWaiting && kerbs[i] >= 0) walker.z -= walker.direction * Math.max(0, pastKerb(walker, kerbs[i]) - KERB + 0.1);
    if (!walker.isCrossing) continue;
    const line = nearestLine(walker);
    walker.z = Math.min(line + CROSS_WOBBLE, Math.max(line - CROSS_WOBBLE, walker.z));
  }
  // Nobody gets shoved off the kerb by the queue behind them.
  WALKED_OVER.forEach(({ minZ, maxZ }, road) => {
    if (greens[road] !== false) return;
    crowd.forEach((walker, i) => {
      if (before[i] < minZ) walker.z = Math.min(walker.z, minZ - 0.01);
      else if (before[i] > maxZ) walker.z = Math.max(walker.z, maxZ + 0.01);
    });
  });
};

/** stepCrowd, for a crowd made by createAcross. */
export const stepAcross = (crowd: Crowd, game: Pick<Game, "player">, dt: number, random: () => number = Math.random) => {
  crowd.forEach(turn);
  const player = { ...game.player, x: game.player.z, z: game.player.x };
  stepCrowd(crowd, { player }, dt, random);
  Object.assign(game.player, { x: player.z, z: player.x });
  crowd.forEach(turn);
};
