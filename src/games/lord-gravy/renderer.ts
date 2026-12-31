import * as THREE from "three";
import { makeBonfireNight, makeHalloween } from "./autumn-models";
import { ALL_ROADS, BOUNDS, BUILDINGS, GRANULE_TINS, heightAt, INTERACTABLES, type Point, PRIMROSE_HILL, PUNKS, viewAt } from "./camden";
import { makeCanal, waterHeight } from "./canal-models";
import { makeChristmas, makeSantaHat } from "./christmas-models";
import { makeClosure } from "./closure-models";
import { costumeFor, makeCostume } from "./costumes";
import type { Walker } from "./crowd";
import { type Debate, HIS_CRATE, RIVAL_CRATE } from "./debate";
import { CRATE_HEIGHT, makeListeners } from "./debate-models";
import { type DistrictModel, makeDistrict } from "./district-models";
import { BOTTOM, type Duty, SIDE, TOP } from "./escalator";
import { escalatorHeight, makeEscalator } from "./escalator-models";
import { EVENT_PLACES, type EventId } from "./events";
import { danceAt, type Exit, INES, inesPlace } from "./flamenco";
import type { Shift } from "./glasses";
import type { Run } from "./gravy-run";
import { makeGravyBoat, makeGravyRun } from "./gravy-run-model";
import { BT_TOWER, type Walk } from "./hampstead";
import { makeHampstead } from "./hampstead-models";
import { HAMPSTEAD_LOOKS } from "./hampstead-people";
import { HILL_DISTRICTS } from "./harrow";
import { HILL_LOOKS } from "./harrow-people";
import { makeInfluencers } from "./influencer-models";
import { NORTH_DISTRICTS, NORTH_DOORS } from "./kentish-town";
import { NORTH_LOOKS } from "./kentish-town-people";
import { EAST_DISTRICTS, EAST_DOORS } from "./kings-cross";
import { EAST_LOOKS, FIRST_JOGGER, JOGGER_LOOKS } from "./kings-cross-people";
import { EAST_ROADS, isInside, OPEN_GROUND, SOHO_ROADS, WEST_ROADS } from "./london";
import { makeLoudNight } from "./loud-night-models";
import { GYM, isUndercover, roomFor, SCHOOL } from "./mission";
import { type GhostKind, makeBike, makeCamden, makeHaunting, makeLordGravy, makeMarker, makePea, makePuddle, makeSplat, makeSunburn, makeTin, repaint, SPLAT } from "./models";
import { WEST_DISTRICTS } from "./notting-hill";
import { WEST_LOOKS } from "./notting-hill-people";
import { makePark, makePhoneBoxes, makeRinging } from "./park-models";
import { PARK_LOOKS } from "./park-people";
import { createPavementCyclists, type PavementCyclist } from "./pavement-cyclists";
import { DANCER_LOOKS, isSunburnt, PASSERS_BY, PUNK_LOOKS, STANDER_PEOPLE } from "./people";
import { makePerson, type PersonModel } from "./person-model";
import { PHONE_BOX_DOORS } from "./phone-boxes";
import { FLOCKS } from "./pigeons";
import { makePubInterior, makeStack } from "./pub-interior";
import { isBoardedUp, newFront, PUBS } from "./pubs";
import type { Quest } from "./quest";
import { makeGoldenPotato, makeQuestPeople } from "./quest-models";
import { makeTrain } from "./railway-models";
import { TEENAGERS } from "./rally";
import { makeRally } from "./rally-models";
import { PARK_DISTRICTS } from "./regents-park";
import type { Ride } from "./ride";
import { makeRide } from "./ride-models";
import { BAR, DOORMAT, ROOM } from "./room";
import { NEXT_DOOR, roomMiddle } from "./school";
import { distanceFor, sharpness } from "./screen-size";
import type { Season } from "./seasons";
import { type Game, SWING_SECONDS } from "./sim";
import { DISTRICTS, SOHO_DOORS } from "./soho";
import { SOHO_LOOKS } from "./soho-people";
import { makeEaster, makeMothersDay } from "./spring-models";
import { type Boots, isStained, type Roller, roadState, TAR_ROAD } from "./tar";
import { makeFootprints, makeTarRoad } from "./tar-models";
import { createTowpathCyclists, JANUARY_CYCLISTS, type TowpathCyclist } from "./towpath-cyclists";
import type { Traffic } from "./traffic";
import { makePavementCyclist, makeTraffic } from "./traffic-models";
import { DINNER_TABLE, type Visit } from "./visit";
import { hasHisCrown, type WalkThings } from "./walk-things";
import { makeWalkThings } from "./walk-things-models";
import { makeStreetLife, type StreetLife } from "./yorkie-models";
import type { Zoo } from "./zoo";

/** From down on the pavement, where the BT Tower looks as big as it is. */
const LOOKING_UP = { from: new THREE.Vector3(72.5, 1.6, 201), at: new THREE.Vector3(BT_TOWER.x + 2, BT_TOWER.height * 0.5, BT_TOWER.z) };
const CAMERA_OFFSET = new THREE.Vector3(0, 17, 12.5);
/** Lower down, to see what's going past the train. */
const TRACKSIDE = new THREE.Vector3(0, 7, 20);
/** Everyone a Walker's look can point to. */
/** All it needs to know about somebody to draw them. */
type Seen = Pick<Walker, "look" | "x" | "z" | "facing" | "speed" | "pauseFor" | "isWaiting">;
const DAYLIGHT = 1.9;
const LOUD_WEATHER = { sky: "#2b2350", sun: "#c9a8ff", strength: 0.5 };
/** Who haunts each closed pub, where it isn't a potato. */
const GHOSTS: Record<string, GhostKind> = { "cafe-kitty": "piano", "bar-and-block": "airCon", oxford: "gravy" };
const CROWD_LOOKS = [...PASSERS_BY, ...STANDER_PEOPLE, ...SOHO_LOOKS, ...WEST_LOOKS, ...EAST_LOOKS, ...HAMPSTEAD_LOOKS, ...PARK_LOOKS, ...NORTH_LOOKS, ...HILL_LOOKS];
/** Nothing further off than this from the middle of the view can be seen, at the normal zoom. */
const FURTHEST_SEEN = 45;
/** Built when he is this close, which is before he could see it even from the top of a hill. */
const BUILD_WITHIN = 105;
/** How much further back the camera goes for the view from the top of a hill. */
const HILL_VIEW = 0.6;
const SPLAT_SECONDS = 6;
/** How far east he has to be before there's any of the canal past Camden. It's well before he could see it. */
const CANAL_WAKES = -10;
const SKY = new THREE.Color("#bcd9e4");
const WEATHER: Record<Season, { sky: string; sun: string; strength: number }> = {
  snow: { sky: "#cfd9e2", sun: "#e8efff", strength: 1.7 },
  winter: { sky: "#aeb6bd", sun: "#e3e6ea", strength: 1.6 },
  spring: { sky: "#bcd9e4", sun: "#fff1d6", strength: 2.4 },
  summer: { sky: "#93d0f0", sun: "#ffedb8", strength: 3 },
  autumn: { sky: "#c9cfd0", sun: "#ffd9a6", strength: 2 },
};
/** Some events bring their own light, whatever the season. It gets dark early in November. */
const EVENT_WEATHER: Partial<Record<EventId, (typeof WEATHER)[Season]>> = {
  halloween: { sky: "#6d5a78", sun: "#ffb27a", strength: 1.5 },
  "bonfire-night": { sky: "#2c3654", sun: "#aab8ff", strength: 1 },
};
/** Falling snow fills a box this big around him, and starts again at the top. */
const SNOW = { flakes: 220, across: 44, high: 15, speed: 2.2 };
const INDOORS = new THREE.Color("#1c0f07");

export type Renderer = {
  draw: (scene: { game: Game; quest: Quest; crowd: Seen[]; isLoud: boolean; traffic: Traffic[]; cyclists: PavementCyclist[]; towpathCyclists: TowpathCyclist[]; run: Run | null; debate: Debate | null; inesExit: Exit | null; life: StreetLife; walk: Walk; walkThings: WalkThings; boots: Boots; roller: Roller; zoo: Zoo; ringing: Point | null }, dt: number) => void;
  drawShift: (shift: Shift, pubId: string, dt: number) => void;
  drawVisit: (visit: Visit, game: Game, dt: number) => void;
  drawDuty: (duty: Duty, dt: number) => void;
  drawRide: (ride: Ride, dt: number) => void;
  splat: (at: Point, color: string) => void;
  /** Where a spot just above somebody's head is on the screen, in pixels. */
  toScreen: (at: Point) => { x: number; y: number };
  setSeason: (season: Season) => void;
  setEvent: (event: EventId | null) => void;
  /** Whether the Lime bikes have reached London yet. */
  setBikes: (haveArrived: boolean) => void;
  /** Whether the High Street is closed to traffic. */
  setClosure: (isClosed: boolean) => void;
  /** Whether there's an election on. */
  setRally: (isOn: boolean) => void;
  jumpToPlayer: () => void;
  setZoom: (zoom: number) => void;
  /** Looks around, by a distance in screen pixels. He gets the view back when he walks. */
  panBy: (dx: number, dy: number) => void;
  dispose: () => void;
};

/** Throws if the browser can't do 3D. */
export const createRenderer = (canvas: HTMLCanvasElement, calm: boolean): Renderer => {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  const scene = new THREE.Scene();
  scene.background = SKY;
  const fog = new THREE.Fog(SKY, 34, 62);
  scene.fog = fog;
  const camera = new THREE.PerspectiveCamera(42, 1, 4, 120);
  const sun = new THREE.DirectionalLight("#fff1d6", 2.4);
  sun.position.set(-8, 16, 10);
  const daylight = new THREE.HemisphereLight("#e8f4ff", "#8a7355", DAYLIGHT);
  scene.add(daylight, sun);

  const { town, scenery, bikePiles, buildings, markers, setSeason: dressTown } = makeCamden();
  const lord = makeLordGravy();
  const pub = makePubInterior();
  const stack = makeStack();
  const potato = makeGoldenPotato();
  const bike = makeBike();
  const hauntings = PUBS.filter(({ hasClosed }) => hasClosed).flatMap((closed) => {
    const spot = [...INTERACTABLES, ...SOHO_DOORS, ...EAST_DOORS, ...NORTH_DOORS].find(({ id }) => id === closed.id);
    const building = [...BUILDINGS, ...[...DISTRICTS, ...EAST_DISTRICTS, ...NORTH_DISTRICTS].flatMap(({ buildings: theirs }) => theirs)].find(({ sign }) => sign === spot?.label);
    return building ? [{ closed, ...makeHaunting(building, GHOSTS[closed.id]) }] : [];
  });
  const roads = [...ALL_ROADS, ...SOHO_ROADS, ...WEST_ROADS.slice(1), ...EAST_ROADS].map(makeTraffic);
  const closure = makeClosure();
  const train = makeTrain();
  const bicycles = createPavementCyclists().map(makePavementCyclist);
  const towpathBicycles = createTowpathCyclists(JANUARY_CYCLISTS).map(makePavementCyclist);
  const boat = makeGravyBoat();
  lord.body.add(boat.root);
  lord.root.add(stack.root, potato, bike);
  const people = makeQuestPeople();
  const tins = GRANULE_TINS.map((at) => {
    const tin = makeTin(at);
    tin.position.y = heightAt(at);
    return tin;
  });
  const street = new THREE.Group();
  /** In the order of CROWD_LOOKS, with a gap for anybody he hasn't been near yet. */
  const passersBy: (PersonModel | undefined)[] = CROWD_LOOKS.map(() => undefined);
  const sunburns = [lord.sunburn];
  const flakes = new Float32Array(SNOW.flakes * 3).map((_, i) => Math.random() * (i % 3 === 1 ? SNOW.high : SNOW.across));
  const flakePlaces = new THREE.BufferAttribute(new Float32Array(flakes.length), 3);
  const snow = new THREE.Points(
    new THREE.BufferGeometry().setAttribute("position", flakePlaces),
    new THREE.PointsMaterial({ color: "#ffffff", size: 0.16 })
  );
  // The flakes move about with him, so their first position says nothing about where they are now.
  snow.frustumCulled = false;
  snow.visible = false;
  const punks = PUNKS.map(({ x, z }, i) => {
    const { root } = makePerson(PUNK_LOOKS[i]);
    // Sitting on the wall, with their boots dangling.
    root.position.set(x, 0.42, z);
    root.children[0].position.y -= 0.42;
    root.rotation.y = -Math.PI / 2;
    return root;
  });
  const easter = makeEaster();
  const bonfireNight = makeBonfireNight();
  const halloween = makeHalloween();
  let eventNow: EventId | null = null;
  let hasBikes = false;
  let seasonNow: Season = "winter";
  const eventRoots: Record<EventId, THREE.Group> = {
    christmas: makeChristmas(),
    "mothers-day": makeMothersDay(),
    easter: easter.root,
    halloween: halloween.root,
    "bonfire-night": bonfireNight.root,
  };
  const hats = punks.map((punk) => {
    // Balanced on the mohawk.
    const hat = makeSantaHat(2.42);
    punk.add(hat);
    return hat;
  });
  const costumes: THREE.Object3D[] = [];
  const makePasserBy = (i: number) => {
    const person = CROWD_LOOKS[i];
    const { headwear, hair, aid, height = 1 } = person;
    const model = makePerson(person);
    const isSeated = aid === "wheelchair";
    if (isSunburnt(person)) {
      // Lower down and further back for anyone sitting in a wheelchair.
      const nose = makeSunburn((isSeated ? 1.56 : 1.68) * height, (isSeated ? 0.34 : 0.42) * height);
      nose.visible = seasonNow === "summer";
      model.root.add(nose);
      sunburns.push(nose);
    }
    // Nobody after a personal best is going to do it in a bobble hat.
    const isJogger = i >= FIRST_JOGGER && i < FIRST_JOGGER + JOGGER_LOOKS.length;
    if (i % 2 === 0 && !isJogger && !headwear && hair.style !== "afro" && !isSeated) {
      const hat = makeSantaHat(2.05 * height);
      hat.visible = eventNow === "christmas";
      model.root.add(hat);
      hats.push(hat);
    }
    const costume = costumeFor(person, i);
    if (costume) {
      const outfit = makeCostume(costume, person, i);
      outfit.visible = eventNow === "halloween";
      model.root.add(outfit);
      costumes.push(outfit);
    }
    passersBy[i] = model;
    street.add(model.root);
  };
  // The arrows over whatever an event brings with it.
  const eventSets = Object.entries(EVENT_PLACES).map(([event, { interactables }]) => {
    const dressing = eventRoots[event as EventId];
    // The arrows belong to the street, not to a stall that has been moved into place.
    const root = new THREE.Group();
    const arrows = interactables.map(({ id, x, z }) => makeMarker(id, x, z));
    root.add(dressing, ...arrows);
    root.visible = false;
    return { event, root, arrows };
  });
  const loudNight = makeLoudNight();
  const streetLife = makeStreetLife(FLOCKS.reduce((total, { birds }) => total + birds, 0));
  street.add(loudNight.root, streetLife.root);
  const eventMarkers = eventSets.flatMap(({ arrows }) => arrows);
  street.add(train.root, closure.root, ...roads.map(({ root }) => root), ...bicycles, ...towpathBicycles, ...hauntings.map(({ root }) => root), makeGravyRun(), ...eventSets.map(({ root }) => root), snow, town, people.root, ...tins, ...punks);
  scene.add(street, pub.root, lord.root);
  const puddles: ReturnType<typeof makePuddle>[] = [];
  const peas: ReturnType<typeof makePea>[] = [];
  const splats: { mesh: ReturnType<typeof makeSplat>; left: number }[] = [];

  let time = 0;
  let shouldJump = true;
  let zoom = 1;
  let zoomTarget = 1;
  /** The zoom, plus whatever the hill adds. */
  let reach = 1;
  const pan = { x: 0, z: 0 };
  const target = new THREE.Vector3();
  const lookAt = new THREE.Vector3();
  const centre = new THREE.Vector3();

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    renderer.setPixelRatio(sharpness({ width, height }, window.devicePixelRatio));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Portrait phones are narrow, so widen the view to keep the street visible.
    camera.fov = camera.aspect < 1 ? 56 : 42;
    camera.updateProjectionMatrix();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  const drawLord = (player: Point & { facing: number; moving: boolean; safe: number }, swing: number) => {
    lord.crown.visible = true;
    lord.root.position.set(player.x, 0, player.z);
    lord.root.rotation.y = player.facing;
    lord.root.visible = player.safe === 0 || calm || Math.floor(time * 12) % 2 === 0;
    const stride = player.moving ? Math.sin(time * 14) : 0;
    lord.legs[0].position.z = stride * 0.25;
    lord.legs[1].position.z = -stride * 0.25;
    lord.body.position.y = calm ? 0 : Math.abs(stride) * 0.08;
    const swung = swing > 0 ? 1 - swing / SWING_SECONDS : 0;
    lord.arm.rotation.y = swing > 0 ? -1.3 + swung * 2.8 : 0;
  };

  /** Up to his chest in it, facing the camera, so that everybody can see. */
  const drawSwim = ({ swim }: Game) => {
    lord.root.rotation.z = swim && !calm ? Math.sin(time * 9) * 0.15 : 0;
    if (!swim) return;
    lord.root.visible = true;
    lord.root.position.set(swim.at.x, waterHeight(swim.at) - 1.1 + (calm ? 0 : Math.sin(time * 5) * 0.12), swim.at.z);
    lord.root.rotation.y = 0;
  };

  /** Flakes stay put as he walks about: it's only the box they fall through that follows him. */
  const drawSnow = (at: Point) => {
    if (!snow.visible) return;
    const wrap = (n: number, size: number) => ((n % size) + size) % size;
    const half = SNOW.across / 2;
    for (let i = 0; i < flakes.length; i += 3) {
      flakePlaces.setXYZ(
        i / 3,
        at.x - half + wrap(flakes[i] - at.x + half, SNOW.across),
        wrap(flakes[i + 1] - time * SNOW.speed, SNOW.high),
        at.z - half + wrap(flakes[i + 2] - at.z + half, SNOW.across)
      );
    }
    flakePlaces.needsUpdate = true;
  };

  let wasLoud = false;
  const setLight = () => {
    const { sky, sun: sunlight, strength } = wasLoud ? LOUD_WEATHER : (eventNow && EVENT_WEATHER[eventNow]) ?? WEATHER[seasonNow];
    SKY.set(sky);
    fog.color.set(sky);
    sun.color.set(sunlight);
    sun.intensity = strength;
    daylight.intensity = wasLoud ? DAYLIGHT / 2 : DAYLIGHT;
  };

  /** Whether it could be in view, going by where the camera was looking a moment ago. */
  const isInView = ({ x, z }: Point) =>
    shouldJump || Math.hypot(x - centre.x, z - centre.z) < FURTHEST_SEEN * Math.max(1, reach);

  const districts = new Map<string, DistrictModel>();
  /** Builds whatever he is getting close to. Once it's there, it stays. */
  const buildNearby = ({ x, z }: Point) => {
    for (const district of [...DISTRICTS, ...WEST_DISTRICTS, ...EAST_DISTRICTS, ...PARK_DISTRICTS, ...NORTH_DISTRICTS, ...HILL_DISTRICTS]) {
      if (districts.has(district.id)) continue;
      const { minX, maxX, minZ, maxZ } = district.ground;
      const away = Math.hypot(Math.max(minX - x, 0, x - maxX), Math.max(minZ - z, 0, z - maxZ));
      if (away > BUILD_WITHIN) continue;
      const model = makeDistrict(district);
      model.setSeason(seasonNow);
      districts.set(district.id, model);
      street.add(model.root);
      scenery.push(...model.scenery);
      buildings.push(...model.buildings);
      markers.push(...model.markers);
    }
  };

  const mightChange = new Set(NORTH_DOORS.filter(({ id }) => PUBS.some((pub) => pub.id === id && pub.revisit?.front)));
  /** Does up any pub that has changed hands, the first time it's near enough to have been built. */
  const repaintPubs = (game: Game) => {
    for (const door of mightChange) {
      const front = newFront(door.id, game);
      const model = front && buildings.find(({ building }) => building.sign === door.label);
      if (!model) continue;
      repaint(model, front);
      mightChange.delete(door);
    }
  };

  let hasRally = false;
  let rally: ReturnType<typeof makeRally> | null = null;
  /** Not built unless there's an election, and he goes to look. */
  const drawRally = () => {
    const isAbout = hasRally && isInView(TEENAGERS[0]);
    if (isAbout && !rally) {
      rally = makeRally();
      street.add(rally.root);
    }
    if (!rally) return;
    rally.root.visible = isAbout;
    if (isAbout) rally.draw(time, calm);
  };

  /** Not built until he goes to look at it. */
  let tarRoad: ReturnType<typeof makeTarRoad> | null = null;
  const footprints = makeFootprints();
  street.add(footprints.mesh);
  const drawTar = (game: Game, { prints }: Boots, roller: Roller) => {
    footprints.draw(prints);
    const isAbout = isInView({ x: TAR_ROAD.minX, z: TAR_ROAD.minZ }) || isInView({ x: TAR_ROAD.maxX, z: TAR_ROAD.maxZ });
    if (isAbout && !tarRoad) {
      tarRoad = makeTarRoad();
      street.add(tarRoad.root);
    }
    if (!tarRoad) return;
    tarRoad.root.visible = isAbout;
    if (isAbout) tarRoad.draw(roadState(game), roller, time, calm);
  };

  /** Not built until he is on his way there. */
  let canal: ReturnType<typeof makeCanal> | null = null;
  const drawCanal = ({ x, z }: Point) => {
    if (!canal && x > CANAL_WAKES && z < 200) {
      canal = makeCanal();
      street.add(canal.root);
    }
    canal?.draw(time, calm, isInView);
  };

  const phoneBoxArrows = PHONE_BOX_DOORS.map(({ id, x, z }) => makeMarker(id, x, z));
  markers.push(...phoneBoxArrows);
  const influencers = makeInfluencers();
  street.add(influencers.root, ...influencers.markers);
  markers.push(...influencers.markers);
  const ringer = makeRinging();
  street.add(makePhoneBoxes(), ringer, ...phoneBoxArrows);
  const drawRinging = (at: Point | null) => {
    ringer.visible = at !== null && isInView(at);
    if (!at) return;
    ringer.position.set(at.x, 3.1 + heightAt(at), at.z);
    // It shakes for as long as it rings.
    ringer.rotation.z = calm || time % 1.6 > 1 ? 0 : Math.sin(time * 40) * 0.12;
  };

  /** Not built until he's in the west of Camden, on his way there. */
  let park: ReturnType<typeof makePark> | null = null;
  const drawPark = (zoo: Zoo, player: Point) => {
    if (!park && player.x < 20 && player.z > -30 && player.z < 230) {
      park = makePark();
      street.add(park.root);
    }
    park?.draw(zoo, player, time, calm, isInView);
  };

  /** From 0 to 1, as he tips his head back. */
  let lookedUp = 0;
  /** Not built until he's near the way to Soho, which he nearly always is. */
  let hampstead: ReturnType<typeof makeHampstead> | null = null;
  const drawHampstead = (walk: Walk, player: Point) => {
    if (!hampstead && player.x > -60 && player.x < 140 && player.z > -20 && player.z < 270) {
      hampstead = makeHampstead();
      street.add(hampstead.root);
    }
    hampstead?.draw(walk, player, time, calm, isInView);
  };

  /** Not built until something happens. */
  let happenings: ReturnType<typeof makeWalkThings> | null = null;
  const drawWalkThings = (things: WalkThings) => {
    if (!happenings && things.now) {
      happenings = makeWalkThings();
      street.add(happenings.root);
    }
    happenings?.draw(things, time, calm, heightAt);
  };

  const drawCrowd = (crowd: Seen[], player: Point, isLoud: boolean) => {
    for (const { look, x, z } of crowd) {
      if (passersBy[look] || Math.hypot(x - player.x, z - player.z) > BUILD_WITHIN) continue;
      makePasserBy(look);
      // One at a time, so the game never stutters, unless he has only just appeared.
      if (!shouldJump) break;
    }
    for (const model of passersBy) if (model) model.root.visible = false;
    for (const { look, x, z, facing, speed, pauseFor, isWaiting } of crowd) {
      const model = passersBy[look];
      if (!model || !isInView({ x, z })) continue;
      const { root, canHop } = model;
      root.visible = true;
      const stride = pauseFor > 0 || isWaiting || calm || !canHop ? 0 : Math.sin(time * speed * 4 + look);
      const dance = isLoud && canHop && !calm ? Math.abs(Math.sin(time * 6 + look)) * 0.28 : 0;
      root.position.set(x, heightAt({ x, z }) + Math.abs(stride) * 0.07 + dance, z);
      // Turning takes a moment, the short way round.
      const turn = Math.atan2(Math.sin(facing - root.rotation.y), Math.cos(facing - root.rotation.y));
      root.rotation.y += turn * 0.15;
      root.rotation.z = stride * 0.04;
    }
  };

  const drawBaddies = (game: Game) => {
    game.peas.forEach((pea, i) => {
      if (!peas[i]) {
        peas[i] = makePea();
        street.add(peas[i].root);
      }
      const { root, bouncer } = peas[i];
      root.visible = pea.squashedFor === 0 && isInView(pea);
      root.position.set(pea.x, heightAt(pea), pea.z);
      root.rotation.y = pea.heading;
      bouncer.position.y = Math.abs(Math.sin(time * 7 + i)) * 0.35;
    });

    game.puddles.forEach((puddle, i) => {
      if (!puddles[i]) {
        puddles[i] = makePuddle();
        street.add(puddles[i].root);
      }
      const { root, body, face, watery } = puddles[i];
      const thick = puddle.thickFor > 0;
      const wobble = calm ? 0 : Math.sin(time * 5 + i) * 0.08;
      root.visible = puddle.goneFor === 0;
      root.position.set(puddle.x, 0, puddle.z);
      body.scale.set(1 + wobble, thick ? 0.7 : 0.25, 0.8 - wobble);
      face.position.y = thick ? 0.35 : 0;
      watery.color.set(thick ? "#5b2c12" : "#a9977c");
      watery.opacity = thick ? 1 : 0.75;
    });

    game.tins.forEach((tin, i) => {
      tins[i].visible = tin.goneFor === 0;
      if (!calm) tins[i].rotation.y = time * 1.5;
    });
  };

  // A building between the camera and Lord Gravy goes see-through.
  const fadeBuildings = ({ player }: Game, dt: number) => {
    for (const { building, materials } of buildings) {
      const { x, z, w, d, h } = building;
      const behind = z - d / 2 - player.z;
      const hidden =
        Math.abs(player.x - x) < w / 2 + 0.8 &&
        behind > -0.5 &&
        behind < ((h + 1.5) * CAMERA_OFFSET.z) / CAMERA_OFFSET.y;
      for (const material of materials) {
        material.opacity = THREE.MathUtils.damp(material.opacity, hidden ? 0.3 : 1, 10, dt);
        const seeThrough = material.opacity < 0.98;
        if (material.transparent !== seeThrough) {
          material.transparent = seeThrough;
          material.needsUpdate = true;
        }
      }
    }
  };

  type View = { edges: typeof BOUNDS; moving: boolean; height?: number; /** How far up something with a view he is. */ view?: number; from?: THREE.Vector3 };
  let widened = 0;
  const follow = (x: number, z: number, { edges, moving, height = 0, view = 0, from = CAMERA_OFFSET }: View, dt: number) => {
    if (shouldJump) Object.assign(pan, { x: 0, z: 0 });
    if (moving) {
      pan.x = THREE.MathUtils.damp(pan.x, 0, 6, dt);
      pan.z = THREE.MathUtils.damp(pan.z, 0, 6, dt);
    }
    // Never look past the edge of the map or the room.
    pan.x = THREE.MathUtils.clamp(pan.x, edges.minX - x, edges.maxX - x);
    pan.z = THREE.MathUtils.clamp(pan.z, edges.minZ - z, edges.maxZ - z);
    target.set(x, 1 + height, z);
    if (shouldJump) lookAt.copy(target);
    else lookAt.lerp(target, 1 - Math.exp(-7 * dt));
    zoom = shouldJump ? zoomTarget : THREE.MathUtils.damp(zoom, zoomTarget, 12, dt);
    // Eases back as he climbs.
    widened = shouldJump ? view : THREE.MathUtils.damp(widened, view, 7, dt);
    shouldJump = false;
    reach = distanceFor({ width: canvas.clientWidth, height: canvas.clientHeight }, zoom) * (1 + (HILL_VIEW * widened) / PRIMROSE_HILL.h);
    centre.set(lookAt.x + pan.x, lookAt.y, lookAt.z + pan.z);
    camera.position.copy(centre).addScaledVector(from, reach);
    // The mist moves back as the camera does, or zooming out would just show fog.
    fog.near = 34 * Math.max(1, reach);
    fog.far = 62 * Math.max(1, reach);
    const looking = centre.clone();
    if (street.visible && lookedUp > 0.002) {
      camera.position.lerp(LOOKING_UP.from, lookedUp);
      looking.lerp(LOOKING_UP.at, lookedUp);
    }
    camera.lookAt(looking);
    renderer.render(scene, camera);
  };
  /** Not built until he takes the job. */
  let escalator: ReturnType<typeof makeEscalator> | null = null;
  /** Nor is this, until he goes to Harrow. */
  let line: ReturnType<typeof makeRide> | null = null;
  let ines: { root: THREE.Group; arrow: ReturnType<typeof makeMarker> } | null = null;
  /** Nor are these, until he gets on the crate. */
  let listeners: ReturnType<typeof makeListeners> | null = null;
  const showStreet = (visible: boolean) => {
    if (escalator) escalator.root.visible = false;
    if (line) line.root.visible = false;
    scene.background = visible ? SKY : INDOORS;
    street.visible = visible;
    pub.root.visible = !visible;
    lord.arm.visible = visible;
    potato.visible = false;
    bike.visible = false;
    boat.root.visible = false;
    for (const { mesh, left } of splats) mesh.visible = visible && left > 0;
  };

  const ESCALATOR_EDGES = { minX: -SIDE, maxX: SIDE, minZ: TOP, maxZ: BOTTOM };
  const ROOM_EDGES = { minX: -ROOM.w / 2, maxX: ROOM.w / 2, minZ: -ROOM.d / 2, maxZ: ROOM.d / 2 };
  // The room is small, so the camera only drifts after him.
  const followIndoors = ({ x, z, moving }: Point & { moving: boolean }, dt: number) =>
    follow(x * 0.6, z * 0.4 + 0.3, { edges: ROOM_EDGES, moving }, dt);
  /** The school is three rooms wide, so there it goes all the way with him. */
  const SCHOOL_EDGES = { ...ROOM_EDGES, minX: -NEXT_DOOR - ROOM.w / 2, maxX: NEXT_DOOR + ROOM.w / 2 };
  const followAtSchool = ({ x, z, moving }: Point & { moving: boolean }, dt: number) => follow(x, z * 0.4 + 0.3, { edges: SCHOOL_EDGES, moving }, dt);

  /** She turns up all over London, so she isn't part of anywhere. */
  const drawInes = (game: Game, exit: Exit | null) => {
    const at = exit ?? inesPlace(game);
    const isAbout = at !== null && isInView(at);
    if (isAbout && !ines) {
      ines = { root: makePerson(DANCER_LOOKS.ines).root, arrow: makeMarker(INES, 0, 0) };
      street.add(ines.root, ines.arrow);
    }
    if (!ines) return;
    ines.root.visible = isAbout;
    ines.arrow.visible = isAbout && !exit && game.nearby?.id !== INES;
    if (!at) return;
    const { turn, hop } = calm ? { turn: 0, hop: 0 } : danceAt(time);
    ines.root.position.set(at.x, heightAt(at) + hop, at.z);
    ines.root.rotation.y = exit ? (exit.leaves * Math.PI) / 2 : turn;
    ines.arrow.position.set(at.x, 3.1 + heightAt(at) + (calm ? 0 : Math.sin(time * 3) * 0.15), at.z);
  };

  return {
    draw: ({ game, quest, crowd, isLoud, traffic, cyclists, towpathCyclists, run, debate, inesExit, life, walk, walkThings, boots, roller, zoo, ringing }, dt) => {
      if (isLoud !== wasLoud) {
        wasLoud = isLoud;
        loudNight.root.visible = isLoud;
        setLight();
      }
      if (isLoud) loudNight.draw(time, calm);
      time += dt;
      buildNearby(game.player);
      showStreet(true);
      stack.root.visible = false;
      const height = heightAt(game.player);
      drawLord(game.player, game.player.swing);
      lord.root.position.y = height + (debate ? CRATE_HEIGHT : 0);
      drawSwim(game);
      if (debate && !listeners) {
        listeners = makeListeners();
        street.add(listeners.root);
      }
      listeners?.draw(debate, dt, time, calm);
      bike.visible = game.bikeFor > 0;
      if (bike.visible) lord.body.position.y += 0.2;
      boat.root.visible = run !== null;
      if (run) {
        boat.gravy.position.y = 0.04 + (run.gravy / 100) * 0.1;
        boat.root.rotation.z = calm ? 0 : Math.sin(time * 9) * run.wobble * 0.35;
      }
      for (const thing of scenery) thing.visible = isInView(thing.position);
      for (const { closed, root, ghost } of hauntings) {
        root.visible = isBoardedUp(closed, game) && isInView(root.position);
        ghost.position.set(calm ? 1.8 : Math.sin(time * 0.6) * 2.4, 2.9 + (calm ? 0 : Math.sin(time * 1.7) * 0.25), 0.9);
      }
      for (const pile of bikePiles) pile.visible = hasBikes && isInView(pile.position);
      for (const [id, ink] of Object.entries(lord.tattoos)) ink.visible = game.tattoos.includes(id);
      lord.crown.visible = hasHisCrown(walkThings);
      lord.beanie.visible = game.beanie === "on" && lord.crown.visible;
      lord.boa.visible = game.lessons > 0 && !game.hasSoldBoa;
      lord.stain.visible = isStained(game);
      lord.disguise.visible = isUndercover(game);
      drawTar(game, boots, roller);
      drawBaddies(game);
      people.draw(quest, time, calm);
      drawCrowd(crowd, game.player, isLoud);
      roads.forEach((road, i) => {
        road.draw(traffic[i], isInView);
      });
      cyclists.forEach(({ x, z, direction }, i) => {
        bicycles[i].position.set(x, 0, z);
        bicycles[i].rotation.y = direction === 1 ? 0 : Math.PI;
      });
      for (const bicycle of towpathBicycles) bicycle.visible = false;
      towpathCyclists.forEach(({ x, z, facing, sunkFor }, i) => {
        towpathBicycles[i].visible = sunkFor === 0 && isInView({ x, z });
        towpathBicycles[i].position.set(x, 0, z);
        // Turning takes a moment, the short way round.
        const { rotation } = towpathBicycles[i];
        rotation.y += Math.atan2(Math.sin(facing - rotation.y), Math.cos(facing - rotation.y)) * 0.2;
      });
      drawInes(game, inesExit);
      drawCanal(game.player);
      drawRally();
      drawHampstead(walk, game.player);
      drawWalkThings(walkThings);
      drawPark(zoo, game.player);
      drawRinging(ringing);
      streetLife.draw(life, game.tilesSold, time, calm, isInView);
      for (const { dancers } of districts.values()) {
        for (const dancer of dancers) {
          dancer.visible = isInView(dancer.position);
          if (calm) continue;
          const { turn, hop } = danceAt(time + dancer.position.x);
          dancer.rotation.y = turn;
          dancer.position.y = hop;
        }
      }
      train.draw(time);
      influencers.draw(time, isInView, calm);
      drawSnow(game.player);
      easter.draw(game);
      if (eventNow === "halloween") halloween.draw(time, calm);
      if (eventNow === "bonfire-night") bonfireNight.draw(time, game.player, calm);
      repaintPubs(game);
      fadeBuildings(game, dt);
      for (const marker of [...markers, ...eventMarkers, ...closure.markers]) {
        // Once he's there, the name above the Talk button takes over.
        const isHere = hasBikes || !marker.name.startsWith("bikes-");
        marker.visible = isHere && game.nearby?.id !== marker.name && isInView(marker.position);
        marker.position.y = 2.3 + heightAt(marker.position) + (calm ? 0 : Math.sin(time * 3) * 0.15);
      }
      for (const splat of splats) {
        splat.left = Math.max(0, splat.left - dt);
        splat.mesh.material.opacity = Math.min(1, splat.left / 2) * 0.8;
      }
      const { x, z, moving } = game.player;
      // Low enough down to see both of them over the top of what they're saying.
      const middle = debate ? { x: (HIS_CRATE.x + RIVAL_CRATE.x) / 2, z: HIS_CRATE.z + 5 } : { x, z };
      lookedUp = calm ? Number(walk.isLookingUp) : THREE.MathUtils.damp(lookedUp, Number(walk.isLookingUp), 3, dt);
      follow(middle.x, middle.z, { edges: OPEN_GROUND.find((patch) => isInside(game.player, patch)) ?? BOUNDS, moving, height, view: viewAt(game.player) }, dt);
    },
    drawVisit: (visit, game, dt) => {
      time += dt;
      showStreet(false);
      lord.stain.visible = isStained(game);
      lord.disguise.visible = isUndercover(game);
      stack.root.visible = false;
      drawLord(visit.player, 0);
      for (const punter of pub.punters) punter.visible = false;
      for (const glass of pub.empties.flat()) glass.visible = false;
      const { people, roast, extra } = pub.dress(visit.room);
      extra.visible = true;
      const isParty = visit.partyFor > 0;
      pub.disco.root.visible = isParty;
      if (isParty && !calm) pub.disco.drift(time);
      people.forEach(({ root: person, canHop }, i) => {
        person.visible = true;
        // They turn to look at him.
        person.rotation.y = Math.atan2(visit.player.x - roomMiddle(visit.room) - person.position.x, visit.player.z - person.position.z);
        person.position.y = calm || !canHop ? 0 : Math.max(0, Math.sin(time * (isParty ? 7 : 2) + i * 2)) * (isParty ? 0.3 : 0.06);
      });
      potato.visible = visit.isTriumphant;
      if (!calm) potato.rotation.y = time * 2;
      roast.visible = visit.hasOrdered;
      const isSchool = visit.pubId === SCHOOL;
      // At the school, it's whichever room the job has got to, and then the way out.
      const nextRoom = isSchool ? roomFor(game.mission) : visit.room;
      const whereNext = nextRoom ? BAR : DOORMAT;
      const next = visit.hasOrdered ? DINNER_TABLE : whereNext;
      pub.pointer.visible = true;
      pub.pointer.position.set(next.x + roomMiddle(nextRoom ?? GYM), 2.4 + (calm ? 0 : Math.sin(time * 3) * 0.15), next.z);
      if (isSchool) followAtSchool(visit.player, dt);
      else followIndoors(visit.player, dt);
    },
    drawShift: (shift, pubId, dt) => {
      time += dt;
      showStreet(false);
      stack.root.visible = true;
      pub.pointer.visible = false;
      const { people, roast, extra } = pub.dress(pubId);
      pub.disco.root.visible = false;
      for (const thing of [...people.map((person) => person.root), roast, extra]) thing.visible = false;
      drawLord(shift.player, 0);
      pub.empties.forEach((glasses, table) => {
        glasses.forEach((glass, i) => {
          glass.visible = shift.empties[table] > i;
        });
      });
      pub.punters.forEach((model, i) => {
        const punter = shift.punters[i];
        model.visible = Boolean(punter);
        if (!punter) return;
        model.position.set(punter.x, 0, punter.z);
        model.rotation.y = punter.heading + punter.sway;
        model.rotation.z = calm ? 0 : Math.sin(time * 3 + i) * 0.35 * shift.level.drunk;
      });
      stack.glasses.forEach((glass, i) => {
        glass.visible = shift.carried > i;
        glass.position.x = calm ? 0 : Math.sin(time * 6 + i * 0.5) * 0.03 * i;
      });
      followIndoors(shift.player, dt);
    },
    drawDuty: (duty, dt) => {
      time += dt;
      showStreet(false);
      pub.root.visible = false;
      stack.root.visible = false;
      if (!escalator) {
        escalator = makeEscalator();
        scene.add(escalator.root);
      }
      escalator.root.visible = true;
      escalator.draw(duty, time, calm);
      const { player } = duty;
      drawLord(player, player.swing);
      lord.root.position.y = escalatorHeight(player.z);
      lord.arm.visible = true;
      // Far enough to keep him out from under the stats when he gets to the top.
      follow(0, (BOTTOM + TOP) / 2 + 1 + player.z * 0.5, { edges: ESCALATOR_EDGES, moving: player.moving }, dt);
    },
    drawRide: (ride, dt) => {
      time += dt;
      showStreet(false);
      scene.background = SKY;
      pub.root.visible = false;
      stack.root.visible = false;
      if (!line) {
        line = makeRide();
        scene.add(line.root);
      }
      line.root.visible = true;
      const { x, y, z } = line.draw(ride, time, dt);
      // Looking where he's going, and at the camera.
      drawLord({ x, z, facing: ride.isOutbound ? -0.7 : 0.7, moving: false, safe: 0 }, 0);
      lord.root.position.y = y;
      lord.arm.visible = true;
      follow(x, z, { edges: { minX: x, maxX: x, minZ: z, maxZ: z }, moving: true, height: 1.4, view: 1.4, from: TRACKSIDE }, dt);
    },
    splat: ({ x, z }, color) => {
      let splat = splats.find(({ left }) => left === 0);
      if (!splat) {
        splat = { mesh: makeSplat(), left: 0 };
        splats.push(splat);
        scene.add(splat.mesh);
      }
      splat.left = SPLAT_SECONDS;
      splat.mesh.material.color.set(color);
      splat.mesh.position.set(x, SPLAT + heightAt({ x, z }), z);
      splat.mesh.scale.set(0.9 + Math.random() * 0.4, 1, 0.7 + Math.random() * 0.4);
    },
    panBy: (dx, dy) => {
      const away = CAMERA_OFFSET.length() * reach;
      const metresPerPixel =
        (2 * away * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) / Math.max(1, canvas.clientHeight);
      pan.x -= dx * metresPerPixel;
      // The camera looks down at an angle, so the ground is squashed up the screen.
      pan.z -= (dy * metresPerPixel * CAMERA_OFFSET.length()) / CAMERA_OFFSET.y;
    },
    setZoom: (next) => {
      zoomTarget = next;
    },
    toScreen: ({ x, z }) => {
      const spot = new THREE.Vector3(x, 2.5 + heightAt({ x, z }), z).project(camera);
      return { x: ((spot.x + 1) / 2) * canvas.clientWidth, y: ((1 - spot.y) / 2) * canvas.clientHeight };
    },
    setSeason: (season) => {
      seasonNow = season;
      dressTown(season);
      for (const district of districts.values()) district.setSeason(season);
      setLight();
      snow.visible = season === "snow" && !calm;
      for (const nose of sunburns) nose.visible = season === "summer";
    },
    setRally: (isOn) => {
      hasRally = isOn;
    },
    setClosure: (isClosed) => {
      closure.root.visible = isClosed;
    },
    setBikes: (haveArrived) => {
      hasBikes = haveArrived;
    },
    setEvent: (event) => {
      eventNow = event;
      setLight();
      for (const outfit of costumes) outfit.visible = event === "halloween";
      for (const set of eventSets) set.root.visible = set.event === event;
      for (const hat of hats) hat.visible = event === "christmas";
    },
    jumpToPlayer: () => {
      shouldJump = true;
    },
    dispose: () => {
      observer.disconnect();
      renderer.dispose();
    },
  };
};
