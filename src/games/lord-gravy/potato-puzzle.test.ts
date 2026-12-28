import { describe, expect, it } from "vitest";
import { ACT_WORDS, clueFrom, huntBegins, huntNotes, PUB_WORDS } from "./dialogue";
import { WEST_INTERACTABLES } from "./notting-hill";
import { findHidden, type Hunt, hear, LIAR, mayGoBack, parseHunt, SUSPECTS, says, startHunt, stillToAsk, WITNESSES } from "./potato-puzzle";
import { createQuest, hasHadRoast, parseQuestSave, toQuestSave } from "./quest";
import { reputationOf } from "./reputation";
import { SOHO_CHARACTERS } from "./soho";

const hiddenAt = (at: string): Hunt => ({ at, heard: [], isFound: false });

describe("where the second potato is hidden", () => {
  it("is always one of the best roasts, and The Devonshire is one of them", () => {
    expect(SUSPECTS).toEqual(["devonshire", "blacklock-soho", "sussex", "ember-yard", "duke-of-wellington", "baring"]);
    const begins = huntBegins().lines.join(" ");
    for (const id of SUSPECTS) expect(begins).toContain(PUB_WORDS[id].name);
  });

  it("is somewhere he hasn't eaten yet, unless he has eaten everywhere", () => {
    for (const random of [0, 0.5, 0.99]) expect(startHunt(SUSPECTS.slice(1), () => random).at).toBe(SUSPECTS[0]);
    expect(new Set([0, 0.2, 0.4, 0.55, 0.7, 0.99].map((random) => startHunt(SUSPECTS, () => random).at)).size).toBe(SUSPECTS.length);
  });
});

describe("the witnesses", () => {
  const honest = WITNESSES.filter((witness) => witness !== LIAR);
  const answers = (at: string, witnesses = honest) => JSON.stringify(witnesses.map((witness) => says({ at }, witness)));

  it("leave exactly one pub, once the liar has been ignored", () => {
    expect(new Set(SUSPECTS.map((at) => answers(at))).size).toBe(SUSPECTS.length);
  });

  it("can be caught out, because the liar never agrees with anybody honest", () => {
    // Believing all five of them never leaves anywhere at all.
    for (const at of SUSPECTS) {
      const all = WITNESSES.map((witness) => says({ at }, witness));
      const fits = SUSPECTS.filter((pub) => WITNESSES.every((witness, i) => (witness === LIAR ? !says({ at: pub }, witness) : says({ at: pub }, witness)) === all[i]));
      expect(fits, at).toEqual([]);
    }
  });

  it("are all somewhere he can talk to them, and each only say it once", () => {
    const people = [...SOHO_CHARACTERS, ...WEST_INTERACTABLES].map(({ id }) => id);
    for (const witness of WITNESSES) {
      expect(people).toContain(witness);
      expect(witness in ACT_WORDS).toBe(false);
      expect(clueFrom(witness, true)).not.toEqual(clueFrom(witness, false));
    }
    const hunt = hiddenAt("sussex");
    expect(hear(null, "anita")).toBe(false);
    expect(hear(hunt, "anita")).toBe(true);
    expect(hear(hunt, "anita")).toBe(false);
    expect(stillToAsk(hunt)).toHaveLength(WITNESSES.length - 1);
    expect(huntNotes(hunt)).toHaveLength(1);
  });
});

describe("finding it", () => {
  it("happens once, at the right pub, and makes him better known", () => {
    const hunt = hiddenAt("devonshire");
    expect(findHidden(hunt, "sussex")).toBe(false);
    expect(findHidden(null, "devonshire")).toBe(false);
    const nobody = { eatenAt: [], stamps: {}, debatesWon: 0 };
    const quest = { stage: "clue" as const, hasPotato: true, hunt };
    const before = reputationOf(nobody, quest);
    expect(findHidden(hunt, "devonshire")).toBe(true);
    expect(findHidden(hunt, "devonshire")).toBe(false);
    expect(reputationOf(nobody, quest)).toBe(before + 10);
  });

  it("is never locked away, and going back never gives away where it is", () => {
    const quest = { ...createQuest(), hasPotato: true, hunt: hiddenAt("sussex") };
    expect(hasHadRoast(quest, ["ember-yard"], "ember-yard")).toBe(true);
    for (const id of SUSPECTS) expect(hasHadRoast(quest, SUSPECTS, id), id).toBe(false);
    expect(hasHadRoast(quest, ["sussex"], "sussex")).toBe(false);
    quest.hunt.isFound = true;
    expect(SUSPECTS.some((id) => mayGoBack(quest.hunt, SUSPECTS, id))).toBe(false);
  });

  it("carries on after a reload", () => {
    const hunt: Hunt = { at: "devonshire", heard: ["anita", "beanies"], isFound: false };
    const quest = Object.assign(createQuest(), { hasPotato: true, hunt });
    const saved = parseQuestSave(JSON.stringify(toQuestSave(quest)));
    expect(createQuest(saved).hunt).toEqual(hunt);
    for (const damaged of [undefined, null, 7, {}, { at: "ganton-arms", heard: [] }, { at: "sussex" }]) expect(parseHunt(damaged)).toBeNull();
  });
});
