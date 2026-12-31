// Cars, buses and the rest, on the roads across Camden. No graphics in here, so all of it can be tested.
import { ALL_ROADS, type Block, BOUNDS, type Point, ROADS, type Road } from "./camden";
import { createGame, type Game, type GameEvent, hurtPlayer, PEA_RESPAWN_SECONDS, resolveCollisions, type World } from "./sim";

export type Kind = "car" | "cab" | "van" | "lorry" | "bus" | "cyclist" | "tanker";
export const SIZES: Record<Kind, { length: number; width: number; speed: number }> = {
  car: { length: 3.4, width: 1.5, speed: 7.5 },
  cab: { length: 3.6, width: 1.5, speed: 7 },
  van: { length: 4.4, width: 1.6, speed: 7 },
  lorry: { length: 6.6, width: 1.6, speed: 6 },
  bus: { length: 7.6, width: 1.6, speed: 6 },
  cyclist: { length: 1.6, width: 0.6, speed: 5 },
  tanker: { length: 6.6, width: 1.6, speed: 5.5 },
};
/** How likely each one is. Buses keep to their own idea of a timetable. */
const MIX: [Kind, number][] = [["car", 45], ["cab", 18], ["van", 14], ["cyclist", 14], ["lorry", 7], ["tanker", 2]];
/** Mostly buses, on top of these. */
const HIGH_STREET_MIX: [Kind, number][] = [["car", 25], ["cab", 30], ["van", 15], ["cyclist", 30]];

/** Everyone drives on the left, except on the High Street, where they all go the same way. */
const lanesOf = ({ minZ, maxZ, isNorthbound }: Road) =>
  [
    { z: minZ + 1, direction: isNorthbound ? -1 : 1 },
    { z: maxZ - 0.9, direction: -1 },
  ] as const;
/** Between the bend in Hampstead Road and Oxford Street, so that he can't see where they start from either. */
const FAR_SOUTH = 180;
/** Where they come from and go to, well out of sight. */
export const endsOf = ({ isNorthbound, flow, ends }: Road): [number, number] =>
  flow?.ends ??
  ends ??
  (isNorthbound ? [BOUNDS.minZ - 24, FAR_SOUTH] : [BOUNDS.minX - 24, BOUNDS.maxX + 24]);
/** From the map to the road, or back again. */
const turned = <P extends Point>({ isNorthbound }: Road, { x, z }: P): Point => (isNorthbound ? { x: z, z: x } : { x, z });
const BUSES_AT_ONCE = 3;

const BRAKES = 7;
const HARDEST_BRAKES = 14;
const PULL_AWAY = 3;
const LOOKS_AHEAD = 11;
const BUMPER_GAP = 1.3;
const LOOKS_BOTH_WAYS = 16;
/** They slow down for Lord Gravy, but they've got places to be. */
const CRAWL = 3;
/** Any slower than this and it's him who has walked into them. */
const HARMLESS = 1.5;
const PLAYER_RADIUS = 0.5;
const TANKER_SIGHTING = 16;

/** Slower than people like to walk, past a queue of buses. */
const CYCLIST_AT_RED = 2.5;

/**
 * The lights: each road goes in turn, then neither does, so that people can go any way they like. After
 * each road the drivers wait for the last few to clear. Nothing ever turns, so people can walk
 * alongside whichever traffic is moving.
 */
const LIGHTS = [
  ["cars", 14],
  ["wait", 4],
  ["highStreet", 10],
  ["clear", 4],
  ["walk", 9],
  ["wait", 4],
] as const;
const CYCLE = LIGHTS.reduce((total, [, seconds]) => total + seconds, 0);
const phaseOf = ({ clock }: Pick<Traffic, "clock">) => {
  let left = clock;
  for (const [phase, seconds] of LIGHTS) {
    left -= seconds;
    if (left < 0) return phase;
  }
  return "wait";
};

/** Where it is on its own road. See placeOf. */
export type Vehicle = Point & {
  id: number;
  kind: Kind;
  lane: 0 | 1;
  direction: 1 | -1;
  speed: number;
  hasBeeped: boolean;
};
/** What is on one road. */
export type Traffic = {
  road: Road;
  vehicles: Vehicle[];
  /** Seconds through the lights. */
  clock: number;
  nextIn: [number, number];
  busesIn: number;
  /** Buses still to come, nose to tail. */
  busesDue: number;
  busLane: 0 | 1;
  nextId: number;
  hasSeenTanker: boolean;
  /** Nothing is allowed along it. Nothing ever turns, either, so closing part of a road empties all of it. */
  isClosed: boolean;
};
export type TrafficEvent =
  | GameEvent
  | { type: "beep" }
  | { type: "tanker" }
  | { type: "peaRunOver"; at: Point };

/** The second number is for Array.map, so that the lights and buses aren't in step on every road. */
export const createTraffic = (road: Road = ROADS[0], i = 0): Traffic => ({
  road,
  vehicles: [],
  clock: (i * 11) % CYCLE,
  nextIn: road.flow ? [road.flow.every[0] / 4, road.flow.every[0]] : [0.5, 1.5],
  busesIn: road.isNorthbound ? 8 : 25 + i * 30,
  busesDue: 0,
  busLane: 0,
  nextId: 0,
  hasSeenTanker: false,
  isClosed: false,
});

export const setClosed = (traffic: Traffic, isClosed: boolean) => {
  traffic.isClosed = isClosed;
  if (isClosed) traffic.vehicles = [];
};

/** Some cyclists do. The others are very disappointed in them. */
export const jumpsLights = ({ kind, id }: Pick<Vehicle, "kind" | "id">) => kind === "cyclist" && id % 2 === 0;
/** The ones who jump the lights ride up between the lanes, past everybody waiting. */
export const isInSameLane = (a: Vehicle, b: Vehicle) => a.lane === b.lane && !jumpsLights(a) && !jumpsLights(b);
/** Whether the green man is showing, for people going the same way as the High Street. */
export const canWalk = (traffic: Traffic) => ["highStreet", "clear", "walk"].includes(phaseOf(traffic));
/** The same, but they look first, and wait for anything that's still clearing the crossing. */
export const isSafeToWalk = (traffic: Traffic) =>
  (canWalk(traffic) &&
    !traffic.vehicles.some(({ x, kind }) =>
      traffic.road.crossings.some((crossing) => Math.abs(x - crossing.x) < crossing.halfWidth + SIZES[kind].length / 2)
    ));
/** How much of the cars' turn is still long enough to get over in, at the speed of the slowest. */
const LONG_ENOUGH = 9;
/** Whether people can set off over the High Street here, because the traffic is going the same way as them. */
export const canCrossHighStreet = (traffic: Traffic, all: Traffic[]) =>
  phaseOf(traffic) === "cars" &&
  traffic.clock < LONG_ENOUGH &&
  // The last bus through might still be on its way out.
  !all.some(({ road, vehicles }) =>
    road.crossings.some(
      ({ x, halfWidth, junctionWith }) =>
        junctionWith === traffic.road &&
        vehicles.some((vehicle) => Math.abs(vehicle.x - x) < halfWidth + SIZES[vehicle.kind].length / 2 + 0.5)
    )
  );
const canCarsGo = (traffic: Traffic, junctionWith: Road | undefined, all: Traffic[]) => {
  if (!junctionWith) return phaseOf(traffic) === "cars";
  const other = all.find(({ road }) => road === junctionWith);
  return !other || phaseOf(other) === "highStreet";
};

/** Where it is on the map. */
export const placeOf = ({ road }: Traffic, vehicle: Vehicle): Point => turned(road, vehicle);
/** What it takes up on the map. */
export const blockOf = (traffic: Traffic, vehicle: Vehicle): Block => {
  const { length, width } = SIZES[vehicle.kind];
  const [w, d] = traffic.road.isNorthbound ? [width, length] : [length, width];
  return { ...placeOf(traffic, vehicle), w, d };
};

/** How long it takes to get across on a bike, and how far something pulling away gets in that time. */
const DASH_SECONDS = 2;
const DASH_PULL_AWAY = 4;
/** Whether somebody could cross here without being flattened, whatever the lights say. */
export const isClearAt = (traffic: Traffic, x: number) =>
  (traffic.road.crossings.length > 0 && canWalk(traffic)) ||
  traffic.vehicles.every(({ kind, x: at, direction, speed }) => {
    const ahead = (x - at) * direction;
    const half = SIZES[kind].length / 2 + 0.8;
    return ahead < -half || ahead > half + speed * DASH_SECONDS + DASH_PULL_AWAY;
  });

/** Whether everybody near a road without any lights can set off over it. */
export const isStreetClear = (traffic: Traffic, people: Point[]) => {
  const { minZ, maxZ } = traffic.road;
  return people.every(({ x, z }) => z < minZ - 2 || z > maxZ + 2 || isClearAt(traffic, x));
};

const pickKind = (mix: [Kind, number][], random: () => number): Kind => {
  let left = random() * mix.reduce((total, [, share]) => total + share, 0);
  for (const [kind, share] of mix) {
    left -= share;
    if (left < 0) return kind;
  }
  return "car";
};

const arrive = (traffic: Traffic, dt: number, random: () => number) => {
  const { isNorthbound, flow } = traffic.road;
  const [low, high] = endsOf(traffic.road);
  // The last three have to be out of the way first, or there would be six.
  const isWaiting = isNorthbound || !traffic.vehicles.some(({ kind }) => kind === "bus");
  if (isWaiting && !flow) traffic.busesIn -= dt;
  if (traffic.busesIn <= 0) {
    // Nothing for ages, and then.
    traffic.busesIn = isNorthbound ? 30 + random() * 15 : 60 + random() * 40;
    traffic.busesDue = BUSES_AT_ONCE;
    traffic.busLane = random() < 0.5 ? 0 : 1;
  }
  for (const lane of [0, 1] as const) {
    const isBusLane = traffic.busesDue > 0 && traffic.busLane === lane;
    traffic.nextIn[lane] -= dt;
    if (traffic.nextIn[lane] > 0 && !isBusLane) continue;
    const { z, direction } = lanesOf(traffic.road)[lane];
    const start = direction === 1 ? low : high;
    const kind = isBusLane ? "bus" : pickKind(flow?.mix ?? (isNorthbound ? HIGH_STREET_MIX : MIX), random);
    const hasRoom = traffic.vehicles.every(
      (other) =>
        other.lane !== lane ||
        Math.abs(other.x - start) > (SIZES[other.kind].length + SIZES[kind].length) / 2 + BUMPER_GAP * 2
    );
    if (!hasRoom) continue;
    if (isBusLane) traffic.busesDue -= 1;
    else if (flow) traffic.nextIn[lane] = flow.every[0] + random() * (flow.every[1] - flow.every[0]);
    else traffic.nextIn[lane] = isNorthbound ? 7 + random() * 8 : 4 + random() * 6;
    traffic.vehicles.push({
      id: traffic.nextId,
      kind,
      lane,
      direction,
      x: start,
      z: jumpsLights({ kind, id: traffic.nextId }) ? (traffic.road.minZ + traffic.road.maxZ) / 2 + (lane === 0 ? -0.2 : 0.2) : z,
      speed: SIZES[kind].speed,
      hasBeeped: false,
    });
    traffic.nextId += 1;
  }
};

/** The fastest it can be going and still stop within this distance. */
const speedToStopIn = (distance: number) => Math.sqrt(2 * BRAKES * Math.max(0, distance));

/** How far in front of the bumper this is, or null if it isn't in the way. */
const distanceAhead = ({ x, z, kind, direction }: Vehicle, at: Point, room: number) => {
  const { length, width } = SIZES[kind];
  const ahead = (at.x - x) * direction - length / 2;
  return ahead > -0.3 && ahead < LOOKS_AHEAD && Math.abs(at.z - z) < width / 2 + room ? ahead : null;
};

/** Whether it would have to stop halfway over, because of a queue on the far side. */
const isExitBlocked = ({ vehicles }: Traffic, vehicle: Vehicle, exit: number) =>
  vehicles.some((other) => {
    if (other === vehicle || !isInSameLane(other, vehicle) || other.speed > 1.5) return false;
    if ((other.x - vehicle.x) * vehicle.direction <= 0) return false;
    const room = (other.x - exit) * vehicle.direction - SIZES[other.kind].length / 2;
    return room > -SIZES[other.kind].length && room < SIZES[vehicle.kind].length + BUMPER_GAP;
  });

/** Whether everything between here and the next lights could stop there, and still leave room for it to get right over. */
const hasRoomBeyond = ({ vehicles, road }: Traffic, vehicle: Vehicle, exit: number) => {
  const { direction, kind } = vehicle;
  const lines = road.crossings.map(({ x, halfWidth }) => (x - direction * (halfWidth + 0.8) - exit) * direction).filter((line) => line > 0);
  if (lines.length === 0) return true;
  const line = Math.min(...lines);
  const queue = vehicles.filter((other) => {
    if (other === vehicle || !isInSameLane(other, vehicle) || (other.x - vehicle.x) * direction <= 0) return false;
    // Anything that's over the line already is somebody else's problem.
    return (other.x - exit) * direction + SIZES[other.kind].length / 2 < line + 0.7;
  });
  return queue.reduce((room, other) => room - SIZES[other.kind].length - BUMPER_GAP, line) > SIZES[kind].length;
};

type Around = { player: Point; people: Point[]; crossing: (Block & { speed: number })[]; all: Traffic[] };
const drive = (traffic: Traffic, vehicle: Vehicle, { player, people, crossing, all }: Around, dt: number): TrafficEvent[] => {
  const { kind, direction } = vehicle;
  const { length, speed: usual } = SIZES[kind];
  const events: TrafficEvent[] = [];
  const isJumper = jumpsLights(vehicle);
  let wanted = usual;

  const { minZ, maxZ, crossings } = traffic.road;
  for (const { x, halfWidth, junctionWith } of crossings) {
    // Some people take their time, so a green light isn't enough.
    const isBusy = people.some((person) => Math.abs(person.x - x) < halfWidth && person.z > minZ - 0.3 && person.z < maxZ + 0.3);
    // Green or not, it can't go while something on the other road is still clearing the junction.
    const isRed = !canCarsGo(traffic, junctionWith, all);
    const isTaken = crossing.some((block) => {
      // Anyone jumping the lights has a good look for something coming first.
      const margin = isRed && isJumper && block.speed > 0.5 ? LOOKS_BOTH_WAYS : 0.3;
      return (
        Math.abs(block.x - x) < halfWidth + block.w / 2 &&
        block.z + block.d / 2 > minZ - margin &&
        block.z - block.d / 2 < maxZ + margin
      );
    });
    // Red lights are for other people, but it does slow down for them.
    if (isRed && isJumper && Math.abs(vehicle.x - x) < halfWidth + 3) wanted = Math.min(wanted, CYCLIST_AT_RED);
    if (isBusy || isTaken || (isRed && !isJumper) || isExitBlocked(traffic, vehicle, x + direction * halfWidth) || (!isJumper && !hasRoomBeyond(traffic, vehicle, x + direction * halfWidth))) {
      const toLine = (x - direction * (halfWidth + 0.8) - vehicle.x) * direction - length / 2;
      // Too late to stop, so it carries on. That's what amber is for.
      const canStop = toLine > -0.7 && speedToStopIn(toLine + 0.4) >= vehicle.speed - 0.5;
      if (canStop && toLine < LOOKS_AHEAD) wanted = Math.min(wanted, speedToStopIn(toLine - 0.1));
    }
  }
  for (const other of traffic.vehicles) {
    if (other === vehicle || !isInSameLane(other, vehicle)) continue;
    const between = (other.x - vehicle.x) * direction;
    if (between <= 0) continue;
    wanted = Math.min(wanted, speedToStopIn(between - (length + SIZES[other.kind].length) / 2 - BUMPER_GAP));
  }
  for (const block of crossing) {
    const ahead = (block.x - vehicle.x) * direction - (block.w + length) / 2;
    const isInPath = Math.abs(block.z - vehicle.z) < (block.d + SIZES[kind].width) / 2 + 0.15;
    if (isInPath && ahead > -0.3 && ahead < LOOKS_AHEAD) wanted = Math.min(wanted, speedToStopIn(ahead - 0.5));
  }
  // Anyone jumping the lights has to give people a lot more room.
  for (const person of people) {
    const ahead = distanceAhead(vehicle, person, isJumper ? 1.6 : 0.5);
    if (ahead !== null) wanted = Math.min(wanted, speedToStopIn(ahead - 0.8));
  }
  const toPlayer = distanceAhead(vehicle, player, PLAYER_RADIUS + 0.1);
  if (toPlayer !== null) {
    if (!vehicle.hasBeeped) events.push({ type: "beep" });
    vehicle.hasBeeped = true;
    // One that has already stopped won't set off into him.
    const isWaiting = vehicle.speed < 1 && toPlayer < 1.5;
    wanted = Math.min(wanted, isWaiting ? 0 : Math.max(CRAWL, speedToStopIn(toPlayer - 0.8)));
  }

  const change = wanted - vehicle.speed;
  vehicle.speed = Math.max(0, vehicle.speed + Math.min(PULL_AWAY * dt, Math.max(-HARDEST_BRAKES * dt, change)));
  vehicle.x += vehicle.speed * direction * dt;
  return events;
};

const isTouching = (vehicle: Vehicle, at: Point, radius: number) => {
  const { length, width } = SIZES[vehicle.kind];
  const dx = Math.max(0, Math.abs(at.x - vehicle.x) - length / 2);
  const dz = Math.max(0, Math.abs(at.z - vehicle.z) - width / 2);
  return Math.hypot(dx, dz) < radius;
};

/** Runs after step and stepCrowd. People is everyone the drivers have to stop for. */
export const stepTraffic = (
  traffic: Traffic,
  game: Game,
  people: (Point & { isWaiting?: boolean })[],
  world: World,
  dt: number,
  random: () => number = Math.random,
  /** Every road, so that it can give way to the others. */
  all: Traffic[] = [traffic]
): TrafficEvent[] => {
  if (traffic.isClosed) return [];
  const { road } = traffic;
  const { player } = game;
  const crossing = all
    .filter((other) => other.road.isNorthbound !== road.isNorthbound)
    .flatMap((other) => other.vehicles.map((vehicle) => ({ ...blockOf(other, vehicle), speed: vehicle.speed })))
    .map((block) => (road.isNorthbound ? { ...block, x: block.z, z: block.x, w: block.d, d: block.w } : block))
    // Only the ones that are anywhere near this road.
    .filter(({ z, d }) => z + d / 2 > road.minZ - LOOKS_BOTH_WAYS && z - d / 2 < road.maxZ + LOOKS_BOTH_WAYS);
  const events: TrafficEvent[] = [];
  traffic.clock = (traffic.clock + dt) % CYCLE;
  arrive(traffic, dt, random);
  // Nobody stops for the ones on the kerb, who are waiting for it to go.
  const inRoad = people.filter(({ isWaiting }) => !isWaiting).map((person) => turned(road, person)).filter(({ z }) => z > road.minZ - 1 && z < road.maxZ + 1);

  for (const vehicle of traffic.vehicles) {
    events.push(...drive(traffic, vehicle, { player: turned(road, player), people: inRoad, crossing, all }, dt));
    for (const pea of game.peas) {
      if (pea.squashedFor > 0 || vehicle.speed < HARMLESS || !isTouching(vehicle, turned(road, pea), 0.4)) continue;
      pea.squashedFor = PEA_RESPAWN_SECONDS;
      events.push({ type: "peaRunOver", at: { x: pea.x, z: pea.z } });
    }
    if (vehicle.kind === "tanker" && !traffic.hasSeenTanker && isTouching(vehicle, turned(road, player), TANKER_SIGHTING)) {
      traffic.hasSeenTanker = true;
      events.push({ type: "tanker" });
    }
    if (!isTouching(vehicle, turned(road, player), PLAYER_RADIUS)) continue;
    if (vehicle.speed > HARMLESS && player.safe === 0) {
      // Knocked out of the road, and not along it.
      const event = hurtPlayer(game, turned(road, { x: turned(road, player).x, z: vehicle.z - 0.01 }), "traffic", world, random);
      events.push(event);
      // The night bus has already taken him somewhere else.
      if (event.type === "nightBus") continue;
    }
    Object.assign(player, resolveCollisions(player, PLAYER_RADIUS, [blockOf(traffic, vehicle), ...world.solids]));
  }
  const [low, high] = endsOf(road);
  traffic.vehicles = traffic.vehicles.filter(({ x, direction }) => (direction === 1 ? x < high + 1 : x > low - 1));
  if (traffic.hasSeenTanker && !traffic.vehicles.some(({ kind }) => kind === "tanker")) traffic.hasSeenTanker = false;
  return events;
};

/** Every road, already busy, so that he doesn't turn up to an empty town. */
export const createAllTraffic = (world: World, random: () => number = Math.random, roads: Road[] = ALL_ROADS): Traffic[] => {
  const all = roads.map(createTraffic);
  const nobody = createGame({ ...world, start: { x: 0, z: 1000 }, peaHomes: [], puddleHomes: [] });
  // Once right through the lights, so that the queue on the first road is just about to move.
  for (let i = 0; i < CYCLE * 30; i += 1) {
    for (const traffic of all) stepTraffic(traffic, nobody, [], world, 1 / 30, random, all);
  }
  return all;
};
