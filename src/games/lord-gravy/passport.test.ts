// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { roastRuling } from "./dialogue";
import { countStamps, createPassport, pagesOf } from "./passport";
import { EVERY_ROAST } from "./pubs";
import { createGame, parseSave, toSave, type World } from "./sim";

const world: World = { start: { x: 0, z: 0 }, solids: [], peaHomes: [], puddleHomes: [], tins: [], busStops: [], interactables: [] };
const pageFor = (id: string, game: ReturnType<typeof createGame>) => pagesOf(game).find((page) => page.id === id);

describe("the Roast Passport", () => {
  it("has a page for everywhere that does a roast, and nowhere else", () => {
    const game = createGame(world);
    expect(pagesOf(game).map(({ id }) => id)).toEqual(EVERY_ROAST.map(({ id }) => id));
    expect(countStamps(game).stamped).toBe(0);
  });

  it("stamps a page with the date, the real score and what he said", () => {
    const game = createGame(world);
    game.eatenAt.push("lock-tavern");
    game.stamps["lock-tavern"] = { sundays: 1, guess: 4 };
    expect(pageFor("lock-tavern", game)).toEqual({
      id: "lock-tavern",
      name: "The Lock Tavern",
      href: "/the-lock-tavern-camden/",
      lines: ["Sun 25 Dec 2016", "Real score: 3.50", "Lord Gravy said: 4.0"],
      isStamped: true,
    });
    expect(countStamps(game).stamped).toBe(1);
  });

  it("says how long he has to wait to go back somewhere", () => {
    expect(pageFor("bar-and-block-2025", createGame(world))?.lines).toContain("Not until 2025");
  });

  it("never gives away the score of somewhere he hasn't been", () => {
    const page = pageFor("lord-southampton", createGame(world));
    expect(page?.href).toBeUndefined();
    expect(JSON.stringify(page)).not.toContain("8.36");
  });

  it("remembers whether he said The Tamil Crown's was a roast dinner", () => {
    const game = createGame(world);
    game.eatenAt = ["tamil-crown"];
    game.stamps["tamil-crown"] = { sundays: 2, guess: 8, isRoast: false };
    const saved = createGame(world, parseSave(JSON.stringify(toSave(game))));
    expect(pageFor("tamil-crown", saved)?.lines).toContain(roastRuling(false));
  });

  it("stamps roasts from before there was a passport, without a date", () => {
    const old = JSON.stringify({ ...toSave(createGame(world)), eatenAt: ["guanabana"], stamps: undefined });
    const game = createGame(world, parseSave(old));
    expect(pageFor("guanabana", game)).toMatchObject({ isStamped: true, lines: ["Real score: 7.22"] });
  });

  it("is saved, apart from anything damaged", () => {
    const game = createGame(world);
    game.stamps["lock-tavern"] = { sundays: 2, guess: 3.5 };
    expect(parseSave(JSON.stringify(toSave(game)))?.stamps).toEqual(game.stamps);
    const damaged = JSON.stringify({ ...toSave(game), stamps: { a: null, b: { sundays: "x" }, c: { sundays: 1, guess: "y" } } });
    expect(parseSave(damaged)?.stamps).toEqual({ c: { sundays: 1 } });
  });

  it("opens with P, but not while somebody is talking", () => {
    document.body.innerHTML = "<button></button><dialog><p></p><strong></strong><div></div><ul></ul></dialog>";
    const find = <T extends Element>(name: string) => document.querySelector(name) as T;
    let isBusy = true;
    const passport = createPassport(
      { button: find("button"), dialog: find("dialog"), rank: find("p"), reputation: find("strong"), notes: find("div"), list: find("ul") },
      createGame(world),
      { canOpen: () => !isBusy, onOpen: () => {}, reputation: () => 12, notes: () => ["Sharon says so."] }
    );
    const press = () => window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyP" }));
    press();
    expect(passport.isOpen()).toBe(false);
    isBusy = false;
    press();
    expect(passport.isOpen()).toBe(true);
    expect(find("strong").textContent).toContain("12");
    expect(find<HTMLElement>("div").hidden).toBe(false);
    expect(find("div").textContent).toBe("Sharon says so.");
    expect(document.querySelectorAll("li")).toHaveLength(countStamps(createGame(world)).total);
    press();
    expect(passport.isOpen()).toBe(false);
  });
});
