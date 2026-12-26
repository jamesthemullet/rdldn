// Draws one of the DISTRICTS, from nothing but its plan.
import * as THREE from "three";
import type { Point } from "./camden";
import { isInside, OPEN_GROUND } from "./london";
import { type BuildingModel, ball, box, copies, flat, HEIGHTS, makeBuilding, makeMarker, makeRoadworks, makeSignpost, makeTrees, paint, part, SEASONS, type Vec } from "./models";
import type { Season } from "./seasons";
import { type District, SOHO_SQUARE, SQUARE_HUT } from "./soho";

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

export type DistrictModel = {
  root: THREE.Group;
  /** Big enough to be worth not drawing when he is nowhere near it. */
  scenery: THREE.Group[];
  buildings: BuildingModel[];
  markers: ReturnType<typeof makeMarker>[];
  setSeason: (season: Season) => void;
};

export const makeDistrict = ({ patches, ground, roads, gaps, buildings: plans, parks, trees, signs, doors = [], people = [], bunting = [] }: District): DistrictModel => {
  const root = new THREE.Group();
  const lay = (color: string, { minX, maxX, minZ, maxZ }: typeof ground, y: number, depth?: number) =>
    flat(color, minX, maxX, minZ, maxZ, y, depth);
  const floor = lay("#cfc3aa", ground, 0, 1);
  const tarmac = [
    ...roads.down.map((road) => lay("#5a5a62", road, HEIGHTS.road)),
    ...roads.across.map((road) => lay("#5a5a62", road, HEIGHTS.crossRoad)),
  ];
  const grass = parks.map((park) => lay("#6aa84f", park, HEIGHTS.road));
  const wood = makeTrees(trees);
  const buildings = plans.map(makeBuilding);
  const hut = parks.includes(SOHO_SQUARE) ? [makeHut()] : [];
  const scenery = [...buildings.map(({ group }) => group), ...hut];

  // None in front of a building, which is enough to stop anybody.
  const isBlocked = ({ x, z }: Point) => plans.some((plan) => Math.abs(x - plan.x) < plan.w / 2 + 1.3 && Math.abs(z - plan.z) < plan.d / 2 + 1.3);
  const others = OPEN_GROUND.filter((patch) => !patches.includes(patch));
  const isOpen = (at: Point) => isBlocked(at) || [...others, ...patches, ...gaps].some((patch) => isInside(at, patch));

  const dashes = roads.down.flatMap(({ minX, maxX, minZ, maxZ }) =>
    Array.from({ length: Math.floor((maxZ - minZ) / 3) }, (_, i) => ({ x: (minX + maxX) / 2, z: minZ + 1.5 + i * 3 }))
      .filter(({ x, z }) => !roads.across.some((road) => x > road.minX && x < road.maxX && z > road.minZ - 1 && z < road.maxZ + 1))
      .map(({ x, z }) => ({ at: [x, HEIGHTS.road + 0.01, z] as Vec, size: [0.2, 0.02, 1.4] as Vec }))
  );
  root.add(floor, ...tarmac, ...grass, wood.root, ...scenery, ...makeRoadworks(patches, isOpen), copies(box, "#e9d26a", dashes), ...signs.map(makeSignpost), ...(bunting.length > 0 ? makeBunting(bunting) : []));
  // None of it ever moves, so work out where it all goes once and not for every frame.
  root.updateMatrixWorld(true);
  root.traverse((thing) => {
    thing.matrixAutoUpdate = false;
  });
  const markers = [...signs, ...doors, ...people].map(({ id, x, z }) => makeMarker(id, x, z));
  root.add(...markers);

  const setSeason = (season: Season) => {
    const colours = SEASONS[season];
    floor.material.color.set(colours.ground);
    for (const road of tarmac) road.material.color.set(colours.road);
    for (const park of grass) park.material.color.set(colours.park);
    wood.setSeason(season);
    for (const { building, roof } of buildings) roof.color.set(colours.roof ?? building.roof);
  };
  return { root, scenery, buildings, markers, setSeason };
};
