import { describe, expect, it } from "vitest";
import { INTERACTABLES, type Point } from "./camden";
import { AREAS, REGENTS_CANAL, RIVER_BRIDGES, THAMES, WALKS } from "./london";
import { PLAYER_SPEED } from "./sim";

/** Latitude and longitude, from the site's maps page unless it says otherwise. */
const REAL: Record<string, [number, number]> = {
  // Camden, so that the rest is in the right place compared with what is already built.
  "spread-eagle": [51.53766, -0.14492],
  "lock-tavern": [51.54283, -0.1477],
  "bull-and-last": [51.55893, -0.14867],
  "michael-nadra": [51.54013, -0.15043],
  guanabana: [51.54335, -0.142],
  "york-albany": [51.53609, -0.14648],
  devonshire: [51.51063, -0.13534],
  "blacklock-soho": [51.51177, -0.13462],
  sussex: [51.5144, -0.13221],
  "ember-yard": [51.51539, -0.13654],
  lescargot: [51.51397, -0.131],
  temper: [51.5135, -0.13577],
  // Not on the maps page, so this is from OpenStreetMap.
  "ganton-arms": [51.51301, -0.13918],
  "cafe-kitty": [51.5127, -0.13419],
  baring: [51.5371, -0.0885],
  // The maps page has its latitude twice, so the longitude is from OpenStreetMap.
  rotunda: [51.53495, -0.12177],
  "tamil-crown": [51.532, -0.10185],
  harrison: [51.52759, -0.1205],
  "old-queens-head": [51.53721, -0.10037],
  "bar-and-block": [51.53183, -0.12231],
  "drake-and-morgan": [51.5335, -0.12602],
  "islington-town-house": [51.53374, -0.10704],
  "blacklock-shoreditch": [51.52598, -0.082],
  "old-red-cow": [51.51948, -0.09915],
  "duck-and-waffle": [51.51625, -0.08119],
  clutch: [51.52976, -0.07122],
  "princess-of-shoreditch": [51.52539, -0.08375],
  "hawksmoor-spitalfields": [51.52036, -0.07829],
  "dirty-dicks": [51.51809, -0.07956],
  elliots: [51.50567, -0.0916],
  roast: [51.50558, -0.09113],
  "market-porter": [51.50537, -0.09132],
  "gladstone-arms": [51.50097, -0.09515],
  oblix: [51.5045, -0.0865],
  "laughing-gravy": [51.50112, -0.10441],
  "swan-at-the-globe": [51.50824, -0.09652],
  "george-strand": [51.51319, -0.11307],
  kerridges: [51.50674, -0.12456],
  connaught: [51.51008, -0.14959],
  footman: [51.50851, -0.14612],
  dorchester: [51.50706, -0.15222],
  "tattershall-castle": [51.50565, -0.12216],
  "london-business-school": [51.52616, -0.16067],
  "duke-of-wellington": [51.51519, -0.20478],
  "cock-and-bottle": [51.51542, -0.19756],
  "prince-bonaparte": [51.51733, -0.19561],
  hillgate: [51.50889, -0.19655],
  "mall-tavern": [51.50851, -0.19386],
  "junction-tavern": [51.55509, -0.14],
  "bull-and-gate": [51.5518, -0.14159],
  oxford: [51.54975, -0.14052],
  "lion-and-unicorn": [51.54809, -0.1398],
  "lord-southampton": [51.54974, -0.15631],
  enterprise: [51.54402, -0.15263],
  castle: [51.57213, -0.33995],
  // The maps page has this one in Brixton, so it's from OpenStreetMap.
  "white-horse": [51.57034, -0.34538],
};

const planned = AREAS.flatMap(({ id: area, pubs }) => Object.entries(pubs).map(([id, at]) => ({ id, area, ...at })));
const built = INTERACTABLES.filter(({ id }) => id in REAL).map(({ id, x, z }) => ({ id, area: "camden", x, z }));
const places = [...built, ...planned].map((place) => {
  const [lat, lng] = REAL[place.id] ?? [Number.NaN, Number.NaN];
  // Metres north and east of the middle of London.
  return { ...place, north: (lat - 51.5) * 111_200, east: (lng + 0.12) * 69_200 };
});
const pairs = places.flatMap((a, i) => places.slice(i + 1).map((b) => ({ a, b }))).filter(({ a, b }) => a.area !== "camden" || b.area !== "camden");

type Patch = (typeof AREAS)[number]["patches"][number];
const isIn = ({ x, z }: Point, { minX, maxX, minZ, maxZ }: Patch, margin = 0) =>
  x - margin >= minX && x + margin <= maxX && z - margin >= minZ && z + margin <= maxZ;
const areaOf = (id: string) => {
  const area = AREAS.find((each) => each.id === id);
  if (!area) throw new Error(`no area called ${id}`);
  return area;
};
const legsOf = (line: Point[]) => line.slice(1).map((to, i) => ({ from: line[i], to }));
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
const toLine = (at: Point, line: Point[]) =>
  Math.min(
    ...legsOf(line).map(({ from, to }) => {
      const [dx, dz] = [to.x - from.x, to.z - from.z];
      const along = Math.min(1, Math.max(0, ((at.x - from.x) * dx + (at.z - from.z) * dz) / (dx * dx + dz * dz)));
      return distance(at, { x: from.x + dx * along, z: from.z + dz * along });
    })
  );
/** How far down the map the water is here. West of where it starts, it's as far as it goes. */
const waterAt = (line: Point[], x: number) => {
  const leg = legsOf(line).find(({ from, to }) => x >= from.x && x <= to.x);
  return leg ? leg.from.z + ((x - leg.from.x) / (leg.to.x - leg.from.x)) * (leg.to.z - leg.from.z) : line[0].z;
};

describe("London", () => {
  it("has the 48 pubs that Camden doesn't, and knows where they really are", () => {
    expect(planned).toHaveLength(48);
    expect(places.filter(({ north, east }) => Number.isNaN(north + east))).toEqual([]);
  });

  it("has everything in the right order from south to north", () => {
    for (const { a, b } of pairs) {
      if (Math.abs(a.north - b.north) < 100) continue;
      const [southern, northern] = a.north < b.north ? [a, b] : [b, a];
      expect(southern.z, `${southern.id} is south of ${northern.id}`).toBeGreaterThan(northern.z);
    }
  });

  it("has everything in the right order from west to east", () => {
    for (const { a, b } of pairs) {
      // Straightening Camden High Street has moved its pubs about, so they get more leeway.
      const leeway = a.area === "camden" || b.area === "camden" ? 400 : 100;
      if (Math.abs(a.east - b.east) < leeway) continue;
      const [western, eastern] = a.east < b.east ? [a, b] : [b, a];
      expect(western.x, `${western.id} is west of ${eastern.id}`).toBeLessThan(eastern.x);
    }
  });

  it("has them on the right side of the river and the canal", () => {
    const south = planned.filter(({ x, z }) => z > waterAt(THAMES.line, x)).map(({ area }) => area);
    expect(south).toEqual(Array(7).fill("london-bridge"));
    const north = planned.filter(({ x, z }) => x < 447 && z < waterAt(REGENTS_CANAL.line, x)).map(({ id }) => id);
    expect(north.filter((id) => areaOf("kings-cross").pubs[id]).sort()).toEqual(["baring", "old-queens-head"]);
  });

  it("leaves room for every building", () => {
    for (const { a, b } of pairs) {
      const isApart = Math.abs(a.x - b.x) >= 15 || Math.abs(a.z - b.z) >= 15;
      expect(isApart, `${a.id} and ${b.id}`).toBe(true);
    }
    const { tunnel } = REGENTS_CANAL;
    for (const at of planned) {
      expect(toLine(at, THAMES.line) - THAMES.width / 2, at.id).toBeGreaterThan(5);
      const isOverTunnel = at.x > tunnel.minX && at.x < tunnel.maxX;
      if (!isOverTunnel) expect(toLine(at, REGENTS_CANAL.line) - REGENTS_CANAL.width / 2, at.id).toBeGreaterThan(5);
    }
  });
});

describe("the areas", () => {
  it("have their own pubs inside them, and don't overlap", () => {
    for (const { id, area, ...at } of planned) {
      expect(areaOf(area).patches.some((patch) => isIn(at, patch, 5)), id).toBe(true);
    }
    const patches = AREAS.flatMap((area) => area.patches);
    patches.forEach((a, i) => {
      for (const b of patches.slice(i + 1)) {
        const isApart = a.maxX <= b.minX || b.maxX <= a.minX || a.maxZ <= b.minZ || b.maxZ <= a.minZ;
        expect(isApart, JSON.stringify([a, b])).toBe(true);
      }
    });
  });

  it("are joined up by walks that only cross the river on a bridge", () => {
    for (const { name, from, to, path } of WALKS) {
      const [start, end] = [path[0], path[path.length - 1]];
      expect(areaOf(from).patches.some((patch) => isIn(start, patch)), `the start of ${name}`).toBe(true);
      expect(areaOf(to).patches.some((patch) => isIn(end, patch)), `the end of ${name}`).toBe(true);
      for (const leg of legsOf(path)) {
        for (let i = 0; i <= 100; i += 1) {
          const at = { x: leg.from.x + ((leg.to.x - leg.from.x) * i) / 100, z: leg.from.z + ((leg.to.z - leg.from.z) * i) / 100 };
          if (toLine(at, THAMES.line) > THAMES.width / 2) continue;
          expect(RIVER_BRIDGES.some((bridge) => distance(bridge, at) < THAMES.width), `${name} gets wet`).toBe(true);
        }
      }
    }
  });

  it("can all be walked between, except for the ones that are too far, and none of it takes more than 20 minutes", () => {
    // Straight lines inside each area, and the walks between them.
    const ends = WALKS.flatMap(({ from, to, path }) => [{ area: from, ...path[0] }, { area: to, ...path[path.length - 1] }]);
    const stops = [...places.filter(({ area }) => !areaOf(area).isTrainOnly).map(({ area, x, z }) => ({ area, x, z })), ...ends];
    const far = stops.map((a) => stops.map((b) => (a.area === b.area ? distance(a, b) : Number.POSITIVE_INFINITY)));
    WALKS.forEach(({ path }, i) => {
      const [a, b] = [stops.length - ends.length + i * 2, stops.length - ends.length + i * 2 + 1];
      const length = legsOf(path).reduce((total, { from, to }) => total + distance(from, to), 0);
      far[a][b] = length;
      far[b][a] = length;
    });
    for (const via of stops.keys()) {
      for (const a of stops.keys()) {
        for (const b of stops.keys()) far[a][b] = Math.min(far[a][b], far[a][via] + far[via][b]);
      }
    }
    const minutes = Math.max(...far.flat()) / PLAYER_SPEED / 60;
    expect(minutes).toBeGreaterThan(1.5);
    expect(minutes).toBeLessThan(20);
  });
});
