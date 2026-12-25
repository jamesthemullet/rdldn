// Cars, buses and the rest, on the roads across Camden. No graphics in here, so all of it can be tested.
import { type Block, BOUNDS, type Point, ROADS, type Road } from "./camden";
import { type Game, type GameEvent, hurtPlayer, PEA_RESPAWN_SECONDS, resolveCollisions, type World } from "./sim";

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

/** Everyone drives on the left. */
const lanesOf = ({ minZ, maxZ }: Road) =>
  [
    { z: minZ + 1, direction: 1 },
    { z: maxZ - 0.9, direction: -1 },
  ] as const;
/** Where they come from and go to, well out of sight. */
const WEST = BOUNDS.minX - 24;
const EAST = BOUNDS.maxX + 24;
const BUSES_AT_ONCE = 3;

const BRAKES = 7;
const HARDEST_BRAKES = 14;
const PULL_AWAY = 3;
const LOOKS_AHEAD = 11;
const BUMPER_GAP = 1.3;
/** They slow down for Lord Gravy, but they've got places to be. */
const CRAWL = 3;
/** Any slower than this and it's him who has walked into them. */
const HARMLESS = 1.5;
const PLAYER_RADIUS = 0.5;
const TANKER_SIGHTING = 16;

/** The lights: cars go, everyone waits for the last few cars, people go, then the last few people. */
const LIGHTS = { cars: 15, amber: 4, walk: 9, clear: 4 };
const CYCLE = LIGHTS.cars + LIGHTS.amber + LIGHTS.walk + LIGHTS.clear;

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
  nextIn: [0.5, 1.5],
  busesIn: 25 + i * 30,
  busesDue: 0,
  busLane: 0,
  nextId: 0,
  hasSeenTanker: false,
});

const canCarsGo = ({ clock }: Traffic) => clock < LIGHTS.cars;
/** Whether the green man is showing. */
export const canWalk = ({ clock }: Traffic) =>
  clock >= LIGHTS.cars + LIGHTS.amber && clock < LIGHTS.cars + LIGHTS.amber + LIGHTS.walk;

export const blockOf = ({ x, z, kind }: Vehicle): Block => ({ x, z, w: SIZES[kind].length, d: SIZES[kind].width });

const pickKind = (random: () => number): Kind => {
  let left = random() * MIX.reduce((total, [, share]) => total + share, 0);
  for (const [kind, share] of MIX) {
    left -= share;
    if (left < 0) return kind;
  }
  return "car";
};

const arrive = (traffic: Traffic, dt: number, random: () => number) => {
  traffic.busesIn -= dt;
  if (traffic.busesIn <= 0) {
    // Nothing for ages, and then.
    traffic.busesIn = 60 + random() * 40;
    traffic.busesDue = BUSES_AT_ONCE;
    traffic.busLane = random() < 0.5 ? 0 : 1;
  }
  for (const lane of [0, 1] as const) {
    const isBusLane = traffic.busesDue > 0 && traffic.busLane === lane;
    traffic.nextIn[lane] -= dt;
    if (traffic.nextIn[lane] > 0 && !isBusLane) continue;
    const { z, direction } = lanesOf(traffic.road)[lane];
    const start = direction === 1 ? WEST : EAST;
    const kind = isBusLane ? "bus" : pickKind(random);
    const hasRoom = traffic.vehicles.every(
      (other) =>
        other.lane !== lane ||
        Math.abs(other.x - start) > (SIZES[other.kind].length + SIZES[kind].length) / 2 + BUMPER_GAP * 2
    );
    if (!hasRoom) continue;
    if (isBusLane) traffic.busesDue -= 1;
    else traffic.nextIn[lane] = 2.5 + random() * 5;
    traffic.vehicles.push({
      id: traffic.nextId,
      kind,
      lane,
      direction,
      x: start,
      z,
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

const drive = (traffic: Traffic, vehicle: Vehicle, player: Point, people: Point[], dt: number): TrafficEvent[] => {
  const { kind, direction, lane } = vehicle;
  const { length, speed: usual } = SIZES[kind];
  const events: TrafficEvent[] = [];
  let wanted = usual;

  const { minZ, maxZ, crossings } = traffic.road;
  for (const { x, halfWidth } of crossings) {
    // Some people take their time, so a green light isn't enough.
    const isBusy = people.some((person) => Math.abs(person.x - x) < halfWidth && person.z > minZ - 0.3 && person.z < maxZ + 0.3);
    // Caught in the middle, so it waits there until everybody is over.
    const isInMiddle = Math.abs(vehicle.x - x) < halfWidth + length / 2;
    if (isInMiddle && vehicle.speed < 0.5 && (isBusy || canWalk(traffic))) wanted = 0;
    if (isBusy || !canCarsGo(traffic)) {
      const toLine = (x - direction * (halfWidth + 0.8) - vehicle.x) * direction - length / 2;
      // Too late to stop, so it carries on. That's what amber is for.
      const canStop = toLine > -0.2 && speedToStopIn(toLine + 0.4) >= vehicle.speed - 0.5;
      if (canStop && toLine < LOOKS_AHEAD) wanted = Math.min(wanted, speedToStopIn(toLine - 0.1));
    }
  }
  for (const other of traffic.vehicles) {
    if (other === vehicle || other.lane !== lane) continue;
    const between = (other.x - vehicle.x) * direction;
    if (between <= 0) continue;
    wanted = Math.min(wanted, speedToStopIn(between - (length + SIZES[other.kind].length) / 2 - BUMPER_GAP));
  }
  for (const person of people) {
    const ahead = distanceAhead(vehicle, person, 0.5);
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
  people: Point[],
  world: World,
  dt: number,
  random: () => number = Math.random
): TrafficEvent[] => {
  const { player } = game;
  const events: TrafficEvent[] = [];
  traffic.clock = (traffic.clock + dt) % CYCLE;
  arrive(traffic, dt, random);
  const inRoad = people.filter(({ z }) => z > traffic.road.minZ - 1 && z < traffic.road.maxZ + 1);

  for (const vehicle of traffic.vehicles) {
    events.push(...drive(traffic, vehicle, player, inRoad, dt));
    for (const pea of game.peas) {
      if (pea.squashedFor > 0 || vehicle.speed < HARMLESS || !isTouching(vehicle, pea, 0.4)) continue;
      pea.squashedFor = PEA_RESPAWN_SECONDS;
      events.push({ type: "peaRunOver", at: { x: pea.x, z: pea.z } });
    }
    if (vehicle.kind === "tanker" && !traffic.hasSeenTanker && Math.abs(vehicle.x - player.x) < TANKER_SIGHTING && Math.abs(vehicle.z - player.z) < TANKER_SIGHTING) {
      traffic.hasSeenTanker = true;
      events.push({ type: "tanker" });
    }
    if (!isTouching(vehicle, player, PLAYER_RADIUS)) continue;
    if (vehicle.speed > HARMLESS && player.safe === 0) {
      // Knocked out of the road, and not along it.
      const event = hurtPlayer(game, { x: player.x, z: vehicle.z }, "traffic", world, random);
      events.push(event);
      // The night bus has already taken him somewhere else.
      if (event.type === "nightBus") continue;
    }
    Object.assign(player, resolveCollisions(player, PLAYER_RADIUS, [blockOf(vehicle), ...world.solids]));
  }
  traffic.vehicles = traffic.vehicles.filter(({ x, direction }) => (direction === 1 ? x < EAST + 1 : x > WEST - 1));
  if (traffic.hasSeenTanker && !traffic.vehicles.some(({ kind }) => kind === "tanker")) traffic.hasSeenTanker = false;
  return events;
};
