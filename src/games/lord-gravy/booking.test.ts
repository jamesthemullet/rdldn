import { describe, expect, it } from "vitest";
import { book, chargeNoShow, hasNowhereElse, isSoldOut, missedTables, needsBooking, noShowFee, pickTable, reload, startRelease, stepRelease, sundaysToWait, tablesToday } from "./booking";
import { PUBS } from "./pubs";
import { createQuest } from "./quest";
import { createGame, parseSave, toSave } from "./sim";

const world = { start: { x: 0, z: 0 }, solids: [], interactables: [], peaHomes: [], puddleHomes: [], tins: [], busStops: [] };
const dt = 1 / 60;
/** Reloads without stopping, and goes for the first thing it sees after thinking for a moment. */
const tryFor = (thinking: number) => {
  const release = startRelease();
  let thought = 0;
  while (release.clock < 20 && !release.isBooked) {
    if (!release.busy) {
      const hasChoice = release.page !== "closed" && release.page.length > 0;
      thought += dt;
      if (!hasChoice || release.isTooLate) reload(release);
      else if (thought > thinking) pickTable(release, Number(release.page[0]));
    } else thought = 0;
    stepRelease(release, dt);
  }
  return release;
};
const chance = (thinking: number) => Array.from({ length: 3000 }, () => tryFor(thinking)).filter(({ isBooked }) => isBooked).length / 3000;

describe("a table at The Devonshire", () => {
  it("is nearly impossible, but not quite", () => {
    const [quick, slow] = [0.5, 1.5].map(chance);
    expect(quick).toBeGreaterThan(0.08);
    expect(quick).toBeLessThan(0.25);
    expect(slow).toBeGreaterThan(0.02);
    expect(slow).toBeLessThan(quick);
  });

  it("can't be had before they open, or a quarter of an hour after", () => {
    const release = startRelease();
    reload(release);
    stepRelease(release, 1);
    expect(release.page).toBe("closed");
    stepRelease(release, 20);
    reload(release);
    stepRelease(release, 1);
    expect(isSoldOut(release)).toBe(true);
  });

  it("lets him pick one that has already gone", () => {
    const release = startRelease(() => 0);
    release.page = [0];
    pickTable(release, 0);
    stepRelease(release, 3);
    expect(release).toMatchObject({ isBooked: false, isTooLate: true });
  });
});

describe("not turning up", () => {
  const booked = (sundays: number, money: number) => Object.assign(createGame(world), { sundays, money, bookings: { "blacklock-soho": 6 } });

  it("only counts once the day has gone", () => {
    expect([5, 6, 7].map((sundays) => missedTables(booked(sundays, 0)).length)).toEqual([0, 0, 1]);
    expect([5, 6, 7].map((sundays) => tablesToday(booked(sundays, 0)).length)).toEqual([0, 1, 0]);
  });

  it("costs him £20, or whatever he has got, and the table", () => {
    for (const [money, paid] of [[50, 20], [7.5, 7.5]]) {
      const game = booked(7, money);
      expect(chargeNoShow(game, "blacklock-soho")).toBe(paid);
      expect(game).toMatchObject({ money: money - paid, bookings: {} });
    }
  });

  it("costs more somewhere really posh", () => {
    const posh = { id: "posh", slug: "posh", roast: { price: 65, score: 8 } };
    PUBS.push(posh);
    expect(noShowFee("posh")).toBe(50);
    PUBS.splice(PUBS.indexOf(posh), 1);
    expect(noShowFee("devonshire")).toBe(20);
  });
});

describe("waiting for a table", () => {
  it("is three Sundays for The Devonshire and six for Blacklock", () => {
    const game = createGame(world);
    game.sundays = 10;
    expect(sundaysToWait(game, "devonshire")).toBeNull();
    book(game, "devonshire");
    book(game, "blacklock-soho");
    expect(["devonshire", "blacklock-soho"].map((id) => sundaysToWait(game, id))).toEqual([3, 6]);
    game.sundays = 20;
    expect(sundaysToWait(game, "devonshire")).toBe(0);
  });

  it("is remembered", () => {
    const game = createGame(world);
    book(game, "devonshire");
    game.hasAlarm = true;
    expect(parseSave(JSON.stringify(toSave(game)))).toMatchObject({ bookings: { devonshire: 3 }, hasAlarm: true });
    const old = parseSave(JSON.stringify({ x: 0, z: 0, energy: 3, money: 0, peasSquashed: 0, bookings: { a: "x" } }));
    expect(old).toMatchObject({ bookings: {}, hasAlarm: false });
  });

  it("can be skipped only once there's nowhere else to eat", () => {
    const quest = createQuest();
    Object.assign(quest, { stage: "clue", hasPotato: true });
    const others = PUBS.filter(({ id, roast }) => roast && !needsBooking(id)).map(({ id }) => id);
    expect(hasNowhereElse({ eatenAt: others.slice(1), stamps: {}, debatesWon: 0 }, quest)).toBe(false);
    expect(hasNowhereElse({ eatenAt: others, stamps: {}, debatesWon: 0 }, quest)).toBe(true);
  });
});
