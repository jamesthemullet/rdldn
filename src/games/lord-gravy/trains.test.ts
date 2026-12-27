import { describe, expect, it } from "vitest";
import { INTERACTABLES } from "./camden";
import { MISHAPS, tubeJourney } from "./dialogue";
import { WEST_INTERACTABLES, WEST_PEA_HOMES, WEST_SOLIDS } from "./notting-hill";
import { createGame, PEA_SIGHT, parseSave, resolveCollisions, toSave } from "./sim";
import { SOHO_SOLIDS } from "./soho";
import { hasFound, noticeStation, STATIONS, TUBE_FARE, travel, tripsFrom } from "./trains";

const { "camden-town": camden, "oxford-circus": oxford, "notting-hill-gate": notting } = STATIONS;
const newGame = (changes = {}) =>
  Object.assign(createGame({ start: { x: 0, z: 0 }, solids: [], peaHomes: [], puddleHomes: [], tins: [], busStops: [], interactables: [] }), changes);

describe("the Tube map", () => {
  it("goes straight from Oxford Circus to Notting Hill Gate", () => {
    expect(tripsFrom("oxford-circus")).toContainEqual({ to: notting, lines: ["Central"], change: undefined });
  });

  it("changes where it really does, and the other way round on the way back", () => {
    expect(tripsFrom("camden-town").map(({ lines, change }) => [...lines, change])).toEqual([
      ["Northern", "Victoria", "Warren Street"],
      ["Northern", "Central", "Tottenham Court Road"],
    ]);
    expect(tripsFrom("notting-hill-gate").find(({ to }) => to === camden)?.lines).toEqual(["Central", "Northern"]);
  });

  it("goes everywhere from everywhere", () => {
    for (const { id } of Object.values(STATIONS)) expect(tripsFrom(id)).toHaveLength(Object.keys(STATIONS).length - 1);
  });
});

describe("the stations", () => {
  it.each(Object.values(STATIONS))("lets him in and out at $name", ({ id, x, z }) => {
    expect([...INTERACTABLES, ...WEST_INTERACTABLES].find((thing) => thing.id === id)).toMatchObject({ x, z, verb: "Go in" });
    expect(resolveCollisions({ x, z: z + 0.6 }, 0.5, [...SOHO_SOLIDS, ...WEST_SOLIDS])).toMatchObject({ x, z: z + 0.6 });
    for (const home of WEST_PEA_HOMES) expect(Math.hypot(home.x - x, home.z - z)).toBeGreaterThan(PEA_SIGHT);
  });
});

describe("where he can go", () => {
  it("is only Camden, until he has walked to the others", () => {
    const game = newGame();
    expect(Object.values(STATIONS).filter((station) => hasFound(game, station))).toEqual([camden]);
    Object.assign(game.player, { x: oxford.x + 3, z: oxford.z });
    expect(noticeStation(game)).toBe(oxford);
    expect(noticeStation(game)).toBeUndefined();
    expect(hasFound(game, oxford)).toBe(true);
    expect(hasFound(game, notting)).toBe(false);
  });

  it("includes anywhere he did something before there were trains", () => {
    expect(hasFound(newGame({ eatenAt: ["temper"] }), oxford)).toBe(true);
    expect(hasFound(newGame({ eatenAt: ["temper"] }), notting)).toBe(false);
    expect(hasFound(newGame({ eatenAt: ["hillgate"] }), notting)).toBe(true);
    expect(hasFound(newGame({ lessons: 1 }), oxford)).toBe(true);
  });

  it("is remembered, and older saves still work", () => {
    const save = toSave(newGame({ stations: ["oxford-circus"] }));
    expect(parseSave(JSON.stringify(save))?.stations).toEqual(["oxford-circus"]);
    expect(parseSave(JSON.stringify({ ...save, stations: undefined }))?.stations).toEqual([]);
  });
});

describe("getting on", () => {
  it("takes the fare and drops him outside, without his bike", () => {
    const game = newGame({ money: 5, bikeFor: 10, stations: ["oxford-circus"] });
    expect(travel(game, oxford)).toBe(true);
    expect(game).toMatchObject({ money: 5 - TUBE_FARE, bikeFor: 0, player: { x: oxford.x, z: oxford.z + 0.6 } });
  });

  it("goes nowhere if he's skint, or hasn't been there", () => {
    const skint = newGame({ money: TUBE_FARE - 1, stations: ["oxford-circus"] });
    expect(travel(skint, oxford)).toBe(false);
    expect(travel(newGame({ money: 50 }), notting)).toBe(false);
    expect(skint).toMatchObject({ money: TUBE_FARE - 1, player: { x: 0, z: 0 } });
  });

  it("goes wrong in a different way each time", () => {
    const [trip] = tripsFrom("camden-town");
    const seen = MISHAPS.map((_, i) => tubeJourney(trip, i).lines[1]);
    expect(new Set(seen).size).toBe(MISHAPS.length);
    expect(tubeJourney(trip, MISHAPS.length).lines[1]).toBe(seen[0]);
  });
});
