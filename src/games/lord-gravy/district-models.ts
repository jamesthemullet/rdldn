// Draws one of the DISTRICTS, from nothing but its plan.
import * as THREE from "three";
import { makeBeanieStall } from "./beanie-stall-model";
import { type Block, heightAt, type Point } from "./camden";
import { makeSpeakersCorner } from "./debate-models";
import { isInside, OPEN_GROUND } from "./london";
import { type BuildingModel, ball, box, copies, flat, HEIGHTS, makeBuilding, makeMarker, makeRoadworks, makeSignpost, makeTrees, paint, part, SEASONS, type Vec } from "./models";
import { ARCH_LEGS } from "./notting-hill";
import { DANCER_LOOKS } from "./people";
import { makePerson } from "./person-model";
import type { Season } from "./seasons";
import { type District, SOHO_SQUARE, SQUARE_HUT } from "./soho";
import { makeVillage } from "./village-models";

const makeHut = () => {
  const { x, z, w, d } = SQUARE_HUT;
  const hut = new THREE.Group();
  hut.position.set(x, 0, z);
  const beam = paint("#3a2417");
  const roof = part(new THREE.ConeGeometry(w * 0.95, 1.8, 4).rotateY(Math.PI / 4), paint("#7a4a34"), [0, 3.3, 0]);
  hut.add(
    part(box, paint("#efe6d0"), [0, 1.2, 0], [w, 2.4, d]),
    roof,
    ...[-1, 0, 1].map((side) => part(box, beam, [side * (w / 2 - 0.1), 1.2, d / 2 + 0.02], [0.16, 2.4, 0.08])),
    part(box, beam, [0, 1.3, d / 2 + 0.02], [w, 0.16, 0.08]),
    part(ball, beam, [0, 4.3, 0], [0.14, 0.2, 0.14])
  );
  return hut;
};

const RAINBOW = ["#e23b3b", "#f08a2f", "#f2d23a", "#3fa85a", "#3a6ad0", "#8a4ab8"];
/** Hung in dips, about as high as the first-floor windows. One draw call for each colour. */
const makeBunting = (strings: NonNullable<District["bunting"]>) => {
  const flags = strings.flatMap(({ minX, maxX, z }) =>
    Array.from({ length: Math.floor((maxX - minX) / 0.8) }, (_, i): Vec => [minX + i * 0.8, 3.9 - Math.sin(((i % 13) / 13) * Math.PI) * 0.6, z])
  );
  const flag = new THREE.ConeGeometry(0.3, 0.6, 3).rotateX(Math.PI);
  return RAINBOW.map((colour, i) =>
    copies(flag, colour, flags.filter((_, n) => n % RAINBOW.length === i).map((at) => ({ at, size: [1, 1, 0.2] as Vec })))
  );
};

const AWNINGS = ["#d2372f", "#2f7a5a", "#e0a030", "#3a6ab0"];
/** All of the same colour are one draw call. */
const makeStalls = (stalls: Block[]) => {
  const some = (i: number) => stalls.filter((_, n) => n % AWNINGS.length === i);
  return [
    copies(box, "#8a5a30", stalls.map(({ x, z, w, d }) => ({ at: [x, 0.45, z] as Vec, size: [w, 0.9, d] as Vec }))),
    copies(box, "#5a3a20", stalls.flatMap(({ x, z, w, d }) => [-1, 1].map((end) => ({ at: [x, 1.2, z + end * (d / 2 - 0.08)] as Vec, size: [w * 0.8, 2.2, 0.1] as Vec })))),
    copies(ball, "#d8b45f", stalls.flatMap(({ x, z }) => [-0.7, 0, 0.7].map((along) => ({ at: [x, 1, z + along] as Vec, size: [0.3, 0.22, 0.24] as Vec })))),
    ...AWNINGS.map((colour, i) => copies(box, colour, some(i).map(({ x, z, w, d }) => ({ at: [x, 2.35, z] as Vec, size: [w + 0.2, 0.12, d + 0.2] as Vec })))),
    copies(box, "#f7f3ea", stalls.flatMap(({ x, z, w, d }) => [-0.3, 0.3].map((part) => ({ at: [x, 2.37, z + part * d] as Vec, size: [w + 0.22, 0.12, d * 0.18] as Vec })))),
  ];
};

const makeLocal = ({ x, z, look }: NonNullable<District["locals"]>[number]) => {
  const { root } = makePerson(look);
  root.position.set(x, 0, z);
  return root;
};

const makeArch = ({ x, z }: Point) => {
  const arch = new THREE.Group();
  arch.position.set(x, 0, z);
  const marble = paint("#f2efe8");
  const shade = paint("#d8d3c6");
  arch.add(
    ...ARCH_LEGS.map((out) => part(box, marble, [out, 1.9, 0], [1.4, 3.8, 2.4])),
    part(box, marble, [0, 4.6, 0], [12.8, 1.6, 2.6]),
    part(box, shade, [0, 3.75, 0], [13.1, 0.2, 2.8]),
    part(box, shade, [0, 5.5, 0], [13.2, 0.25, 2.9]),
    part(box, marble, [0, 5.9, 0], [6, 0.7, 2.2])
  );
  return arch;
};

const makeChurch = ({ x, z }: Point) => {
  const church = new THREE.Group();
  church.position.set(x, 0, z);
  const stone = paint("#a8a294");
  church.add(
    part(box, stone, [0, 2.2, 0], [6, 4.4, 9]),
    part(box, paint("#5a6a72"), [0, 4.6, 0], [6.4, 0.4, 9.4]),
    part(box, stone, [0, 3.6, 2.6], [3, 7.2, 3]),
    part(new THREE.ConeGeometry(1.9, 6, 6), paint("#5a6a72"), [0, 10.2, 2.6]),
    part(box, paint("#4a2a1c"), [0, 1.1, 4.52], [1.3, 2.2, 0.1]),
    part(box, paint("#5ab0d8"), [0, 4.4, 4.12], [0.8, 1.6, 0.06])
  );
  return church;
};

/** Like flat, but following the hill, which only goes up and down from north to south. */
const draped = (color: string, { minX, maxX, minZ, maxZ }: District["ground"], y: number) => {
  const [w, d] = [maxX - minX, maxZ - minZ];
  const sheet = new THREE.PlaneGeometry(w, d, 1, Math.max(1, Math.ceil(d / 0.5))).rotateX(-Math.PI / 2);
  const spots = sheet.getAttribute("position");
  const middle = { x: (minX + maxX) / 2, z: (minZ + maxZ) / 2 };
  for (let i = 0; i < spots.count; i += 1) spots.setY(i, y + heightAt({ x: middle.x, z: middle.z + spots.getZ(i) }));
  return part(sheet, paint(color), [middle.x, 0, middle.z]);
};

export type DistrictModel = {
  root: THREE.Group;
  /** Big enough to be worth not drawing when he is nowhere near it. */
  scenery: THREE.Group[];
  buildings: BuildingModel[];
  /** These never keep still. */
  dancers: THREE.Group[];
  markers: ReturnType<typeof makeMarker>[];
  setSeason: (season: Season) => void;
};

export const makeDistrict = ({ patches, ground, roads, gaps, buildings: plans, parks, trees, signs, doors = [], people = [], bunting = [], stalls = [], locals = [], dancer, beanieStall, hasSpeakers, ponds = [], arch, church, village, pavements = [], isHilly = false }: District): DistrictModel => {
  const root = new THREE.Group();
  const lay = (color: string, { minX, maxX, minZ, maxZ }: typeof ground, y: number, depth?: number) =>
    isHilly ? draped(color, { minX, maxX, minZ, maxZ }, y) : flat(color, minX, maxX, minZ, maxZ, y, depth);
  const floor = lay("#cfc3aa", ground, isHilly ? -0.07 : 0, 1);
  const tarmac = [
    ...roads.down.map((road) => lay("#5a5a62", road, HEIGHTS.road)),
    ...roads.across.map((road) => lay("#5a5a62", road, HEIGHTS.crossRoad)),
  ];
  // On a hill, each layer is well clear of the next, or they flicker.
  const grass = parks.map((park) => lay("#6aa84f", park, isHilly ? -0.04 : HEIGHTS.road));
  const paving = pavements.map((path) => lay("#c9bca2", path, -0.015));
  const wood = makeTrees(trees);
  const buildings = plans.map(makeBuilding);
  const hut = parks.includes(SOHO_SQUARE) ? [makeHut()] : [];
  const water = ponds.map((pond) => lay("#5aa8c0", pond, HEIGHTS.road + 0.03));
  const scenery = [...buildings.map(({ group }) => group), ...hut, ...(arch ? [makeArch(arch)] : []), ...(church ? [makeChurch(church)] : []), ...(beanieStall ? [makeBeanieStall(beanieStall)] : []), ...(hasSpeakers ? [makeSpeakersCorner()] : []), ...locals.map(makeLocal)];
  if (isHilly) for (const { position } of scenery) position.y += heightAt(position);

  // None in front of a building, which is enough to stop anybody.
  const isBlocked = ({ x, z }: Point) => plans.some((plan) => Math.abs(x - plan.x) < plan.w / 2 + 1.3 && Math.abs(z - plan.z) < plan.d / 2 + 1.3);
  const others = OPEN_GROUND.filter((patch) => !patches.includes(patch));
  const isOpen = (at: Point) => isBlocked(at) || [...others, ...patches, ...gaps].some((patch) => isInside(at, patch));

  const dashes = roads.down.flatMap(({ minX, maxX, minZ, maxZ }) =>
    Array.from({ length: Math.floor((maxZ - minZ) / 3) }, (_, i) => ({ x: (minX + maxX) / 2, z: minZ + 1.5 + i * 3 }))
      .filter(({ x, z }) => !roads.across.some((road) => x > road.minX && x < road.maxX && z > road.minZ - 1 && z < road.maxZ + 1))
      // Nobody has painted any up the hill.
      .filter((at) => !isHilly || heightAt(at) === 0)
      .map(({ x, z }) => ({ at: [x, HEIGHTS.road + 0.01, z] as Vec, size: [0.2, 0.02, 1.4] as Vec }))
  );
  root.add(floor, ...tarmac, ...grass, ...paving, ...(village ? [makeVillage(village)] : []), ...water, ...(stalls.length > 0 ? makeStalls(stalls) : []), wood.root, ...scenery, ...makeRoadworks(patches, isOpen), copies(box, "#e9d26a", dashes), ...signs.map(makeSignpost), ...(bunting.length > 0 ? makeBunting(bunting) : []));
  // None of it ever moves, so work out where it all goes once and not for every frame.
  root.updateMatrixWorld(true);
  root.traverse((thing) => {
    thing.matrixAutoUpdate = false;
  });
  const dancers = dancer ? [makeLocal({ ...dancer, look: DANCER_LOOKS[dancer.id] })] : [];
  if (dancers.length > 0) root.add(...dancers);
  const markers = [...signs, ...doors, ...people].map(({ id, x, z }) => makeMarker(id, x, z));
  if (isHilly) for (const { position } of markers) position.y += heightAt(position);
  root.add(...markers);

  const setSeason = (season: Season) => {
    const colours = SEASONS[season];
    floor.material.color.set(colours.ground);
    for (const road of tarmac) road.material.color.set(colours.road);
    for (const park of grass) park.material.color.set(colours.park);
    wood.setSeason(season);
    for (const { building, roof } of buildings) roof.color.set(colours.roof ?? building.roof);
  };
  return { root, scenery, buildings, dancers, markers, setSeason };
};
