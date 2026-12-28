import { describe, expect, it } from "vitest";
import { reputationTitle } from "./dialogue";
import { PUBS } from "./pubs";
import { createQuest, mothersDayTable } from "./quest";
import { isLetIn, reputationOf } from "./reputation";

const nobody = { eatenAt: [] as string[], stamps: {}, debatesWon: 0 };
const quest = createQuest(undefined, () => 0);
const fussy = PUBS.filter(({ needs }) => needs);

describe("Roast Reputation", () => {
  it("starts at nothing, and goes up for roasts, good guesses and quests", () => {
    expect(reputationOf(nobody, quest)).toBe(0);
    expect(reputationOf({ ...nobody, eatenAt: ["lock-tavern"] }, quest)).toBe(10);
    const guessing = (guess: number) => reputationOf({ ...nobody, eatenAt: ["lock-tavern"], stamps: { "lock-tavern": { sundays: 0, guess } } }, quest);
    expect([3.5, 4.5, 5.5, 9].map(guessing)).toEqual([15, 13, 11, 10]);
    expect(reputationOf(nobody, { stage: "clue", hasPotato: true })).toBe(20);
    expect([1, 3, 9].map((debatesWon) => reputationOf({ ...nobody, debatesWon }, quest))).toEqual([5, 15, 15]);
  });

  it("keeps him out of a few pubs, until he has had roasts at the others", () => {
    expect(fussy.map(({ id }) => id)).toEqual(["michael-nadra", "sussex", "lescargot", "baring"]);
    // And Camden's are enough to get him in nearly anywhere, without a single good guess.
    const everywhereElse = PUBS.filter(({ roast, needs, area }) => roast && !needs && !area).map(({ id }) => id);
    for (const pub of fussy.filter(({ id }) => id !== "baring")) expect(isLetIn(pub, reputationOf({ ...nobody, eatenAt: everywhereElse }, quest)), pub.id).toBe(true);
    // The Baring takes a few from Soho as well.
    const baring = fussy.filter(({ id }) => id === "baring");
    const nearlyAll = PUBS.filter(({ roast, needs, area }) => roast && !needs && (!area || area === "soho")).map(({ id }) => id);
    for (const pub of baring) {
      expect(isLetIn(pub, reputationOf({ ...nobody, eatenAt: everywhereElse }, quest))).toBe(false);
      expect(isLetIn(pub, reputationOf({ ...nobody, eatenAt: nearlyAll }, quest))).toBe(true);
    }
    // Even with terrible guesses and no help from Dave.
    const easy = PUBS.filter(({ id, roast, needs }) => roast && !needs && id !== "lord-southampton").map(({ id }) => id);
    expect(isLetIn(fussy[0], reputationOf({ ...nobody, eatenAt: easy.slice(0, 1) }, quest))).toBe(false);
    expect(isLetIn(fussy[0], reputationOf({ ...nobody, eatenAt: easy.slice(0, 3) }, quest))).toBe(true);
  });

  it("never turns him away from the only table on Mother's Day", () => {
    const eatenAt: string[] = [];
    for (let table = mothersDayTable(quest, eatenAt); table; table = mothersDayTable(quest, eatenAt)) {
      const pub = PUBS.find(({ id }) => id === table);
      expect(pub && isLetIn(pub, reputationOf({ ...nobody, eatenAt }, quest)), table).toBe(true);
      eatenAt.push(table);
      // The one hiding the potato would have him back for ever.
      if (table === quest.potatoAt) quest.hasPotato = true;
    }
    expect(eatenAt).toContain("michael-nadra");
  });

  it("gives him a better title as it goes up", () => {
    expect(new Set([0, 10, 30, 60, 90].map(reputationTitle)).size).toBe(5);
  });
});
