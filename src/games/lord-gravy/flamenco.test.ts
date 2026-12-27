import { describe, expect, it } from "vitest";
import { INTERACTABLES, SOLIDS, START } from "./camden";
import { dancerWords, INES_STORY } from "./dialogue";
import { DANCERS, danceAt, INES_PLACES, inesPlace, meetInes, stepExit, talkTo, WALKS_FOR, WEEKS_AWAY } from "./flamenco";
import { WEST_DOORS, WEST_INTERACTABLES, WEST_SOLIDS } from "./notting-hill";
import { createGame, parseSave, resolveCollisions, toSave, type World } from "./sim";
import { SOHO_CHARACTERS, SOHO_DOORS, SOHO_INTERACTABLES, SOHO_SOLIDS } from "./soho";

const world: World = { start: START, solids: [], peaHomes: [], puddleHomes: [], tins: [], busStops: [], interactables: [] };
const solids = [...SOLIDS, ...SOHO_SOLIDS, ...WEST_SOLIDS];
const things = [...INTERACTABLES, ...SOHO_INTERACTABLES, ...SOHO_CHARACTERS, ...SOHO_DOORS, ...WEST_INTERACTABLES, ...WEST_DOORS];

describe("the flamenco dancers", () => {
  it("are all somewhere he can walk up to, clear of anything else he can use", () => {
    for (const dancer of [...Object.values(DANCERS), ...INES_PLACES.map((place) => ({ ...place, id: "ines" }))]) {
      const spot = talkTo(dancer);
      const where = `${dancer.id} ${dancer.x}`;
      const walls = solids.filter(({ x, z }) => x !== dancer.x || z !== dancer.z);
      expect(resolveCollisions(dancer, 0.6, walls), where).toMatchObject({ x: dancer.x, z: dancer.z });
      expect(resolveCollisions(spot, 0.5, solids), where).toMatchObject({ x: spot.x, z: spot.z });
      for (const other of things.filter(({ id }) => id !== dancer.id)) expect(Math.hypot(other.x - spot.x, other.z - spot.z), `${where} ${other.id}`).toBeGreaterThan(4);
    }
  });

  it("stamp a lot, spin a bit, and end each spin where they started", () => {
    const times = Array.from({ length: 1200 }, (_, i) => i / 100);
    expect(Math.max(...times.map((time) => danceAt(time).hop))).toBeLessThan(0.1);
    expect(Math.max(...times.map((time) => danceAt(time).turn))).toBeGreaterThan(5);
    expect(danceAt(5.9999).turn - danceAt(6).turn).toBeCloseTo(Math.PI * 2, 1);
  });
});

describe("Inés", () => {
  it("walks off after every chat, and stays away for weeks, even after a reload", () => {
    let game = createGame(world);
    INES_PLACES.forEach((place, i) => {
      expect(inesPlace(game)).toBe(place);
      expect(meetInes(game)).toMatchObject({ x: place.x, z: place.z });
      expect(game.inesMet).toBe(i + 1);
      expect(meetInes(game)).toBeNull();
      game.sundays += WEEKS_AWAY - 1;
      game = createGame(world, parseSave(JSON.stringify(toSave(game))) ?? undefined);
      expect(inesPlace(game)).toBeNull();
      game.sundays += 1;
    });
    // That was the last of it, for now.
    game.sundays += 100;
    expect(inesPlace(game)).toBeNull();
  });

  it("has something new to walk away from each time", () => {
    expect(INES_STORY).toHaveLength(INES_PLACES.length);
  });

  it("never walks through a wall on her way out", () => {
    for (const { x, z, leaves, where } of INES_PLACES) {
      let exit = stepExit({ x, z, leaves, left: WALKS_FOR }, 0);
      while (exit) {
        expect(resolveCollisions(exit, 0.4, solids), `${where} ${exit.x}`).toMatchObject({ x: exit.x, z: exit.z });
        exit = stepExit(exit, 0.1);
      }
    }
  });

  it("is given away by her brother, but only when she's about", () => {
    const said = (story: { met: number; where: string | null }) => dancerWords("flamenco-notting-hill", story).lines.join(" ");
    expect(said({ met: 0, where: "Hyde Park" })).toContain("Hyde Park");
    expect(said({ met: 1, where: "Soho" })).toContain("Soho");
    expect(new Set([said({ met: 0, where: "Hyde Park" }), said({ met: 1, where: null }), said({ met: 6, where: null })]).size).toBe(3);
  });
});
