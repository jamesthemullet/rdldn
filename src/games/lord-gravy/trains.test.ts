import { describe, expect, it } from "vitest";
import { INTERACTABLES } from "./camden";
import { MISHAPS, tubeJourney } from "./dialogue";
import { HILL_INTERACTABLES, HILL_PEA_HOMES, HILL_SOLIDS } from "./harrow";
import { NORTH_INTERACTABLES, NORTH_PEA_HOMES, NORTH_SOLIDS } from "./kentish-town";
import { EAST_INTERACTABLES, EAST_PEA_HOMES, EAST_SOLIDS } from "./kings-cross";
import { WEST_INTERACTABLES, WEST_PEA_HOMES, WEST_SOLIDS } from "./notting-hill";
import { PARK_INTERACTABLES, PARK_PEA_HOMES, PARK_SOLIDS } from "./regents-park";
import { createGame, PEA_SIGHT, resolveCollisions } from "./sim";
import { SOHO_CHARACTERS, SOHO_SOLIDS } from "./soho";
import { fareFrom, isStationOpen, STATIONS, TUBE_FARE, travel, tripsFrom } from "./trains";

const { "camden-town": camden, "kentish-town": kentish, "warren-street": warren, "oxford-circus": oxford, "notting-hill-gate": notting, "st-pancras": pancras, harrow } = STATIONS;
const newGame = (changes = {}) =>
  Object.assign(createGame({ start: { x: 0, z: 0 }, solids: [], peaHomes: [], puddleHomes: [], tins: [], busStops: [], interactables: [] }), changes);

describe("the Tube map", () => {
  it("goes straight from Oxford Circus to Notting Hill Gate", () => {
    expect(tripsFrom("oxford-circus")).toContainEqual({ to: notting, lines: ["Central"], change: undefined });
  });

  it("changes where it really does, and the other way round on the way back", () => {
    expect(tripsFrom("camden-town").map(({ lines, change }) => [...lines, change])).toEqual([
      ["Northern", undefined],
      ["Northern", undefined],
      ["Northern", "Victoria", "Warren Street"],
      ["Northern", "Central", "Tottenham Court Road"],
      ["Northern", undefined],
      ["Northern", "Circle", "King’s Cross St Pancras"],
      ["Northern", "Metropolitan", "King’s Cross St Pancras"],
    ]);
    expect(tripsFrom("notting-hill-gate").find(({ to }) => to === camden)?.lines).toEqual(["Central", "Northern"]);
  });

  it("goes everywhere from everywhere", () => {
    for (const { id } of Object.values(STATIONS)) expect(tripsFrom(id)).toHaveLength(Object.keys(STATIONS).length - 1);
  });
});

describe("the stations", () => {
  it.each(Object.values(STATIONS))("lets him in and out at $name", ({ id, x, z }) => {
    expect([...INTERACTABLES, ...SOHO_CHARACTERS, ...WEST_INTERACTABLES, ...EAST_INTERACTABLES, ...PARK_INTERACTABLES, ...NORTH_INTERACTABLES, ...HILL_INTERACTABLES].find((thing) => thing.id === id)).toMatchObject({ x, z, verb: "Go in" });
    expect(resolveCollisions({ x, z: z + 0.6 }, 0.5, [...SOHO_SOLIDS, ...WEST_SOLIDS, ...EAST_SOLIDS, ...PARK_SOLIDS, ...NORTH_SOLIDS, ...HILL_SOLIDS])).toMatchObject({ x, z: z + 0.6 });
    for (const home of [...WEST_PEA_HOMES, ...EAST_PEA_HOMES, ...PARK_PEA_HOMES, ...NORTH_PEA_HOMES, ...HILL_PEA_HOMES]) expect(Math.hypot(home.x - x, home.z - z)).toBeGreaterThan(PEA_SIGHT);
  });
});

it("only needs somebody on the escalators where it's really busy", () => {
  expect(Object.values(STATIONS).filter(({ isBusy }) => isBusy)).toEqual([oxford, pancras]);
});

describe("which stations are open", () => {
  const open = (eatenAt: string[]) => Object.values(STATIONS).filter((station) => isStationOpen({ eatenAt }, station));

  it("is only Camden, Warren Street and Harrow until he has eaten somewhere else", () => {
    expect(open([])).toEqual([camden, warren, harrow]);
    expect(open(["lock-tavern"])).toEqual([camden, warren, harrow]);
  });

  it("includes anywhere he has had a roast", () => {
    expect(open(["temper"])).toEqual([camden, warren, oxford, harrow]);
    expect(open(["hillgate"])).toEqual([camden, warren, notting, harrow]);
    expect(open(["temper", "hillgate"])).toEqual([camden, warren, oxford, notting, harrow]);
    expect(open(["rotunda"])).toEqual([camden, warren, pancras, harrow]);
    expect(open(["junction-tavern"])).toEqual([camden, kentish, warren, harrow]);
  });
});

describe("getting on", () => {
  it("takes the fare and drops him outside, without his bike", () => {
    const game = newGame({ money: 5, bikeFor: 10, eatenAt: ["temper"] });
    expect(travel(game, oxford)).toBe(true);
    expect(game).toMatchObject({ money: 5 - TUBE_FARE, bikeFor: 0, player: { x: oxford.x, z: oxford.z + 0.6 } });
  });

  it("goes nowhere if he's skint, or hasn't had a roast there", () => {
    const skint = newGame({ money: TUBE_FARE - 1, eatenAt: ["temper"] });
    expect(travel(skint, oxford)).toBe(false);
    expect(travel(newGame({ money: 50 }), notting)).toBe(false);
    expect(skint).toMatchObject({ money: TUBE_FARE - 1, player: { x: 0, z: 0 } });
  });

  it("lets him home from Harrow when he's skint, and nowhere else", () => {
    const skint = newGame({ money: 1 });
    expect(fareFrom("harrow", skint)).toBe(0);
    expect(travel(skint, camden, fareFrom("harrow", skint))).toBe(true);
    expect(skint).toMatchObject({ money: 1, player: { x: camden.x } });
    expect(fareFrom("harrow", { money: 5 })).toBe(TUBE_FARE);
    expect(fareFrom("camden-town", skint)).toBe(TUBE_FARE);
  });

  it("goes wrong in a different way each time", () => {
    const [, , trip] = tripsFrom("camden-town");
    const seen = MISHAPS.map((_, i) => tubeJourney(trip, i).lines[1]);
    expect(new Set(seen).size).toBe(MISHAPS.length);
    expect(tubeJourney(trip, MISHAPS.length).lines[1]).toBe(seen[0]);
  });
});
