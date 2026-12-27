import { describe, expect, it } from "vitest";
import { PUNKS } from "./camden";
import { LEVELS } from "./glasses";
import { BAR_STAFF, COOK_LOOK, CUSTOMER_PEOPLE, DAVE_LOOK, KID_LOOKS, OFFICER_LOOK, PASSERS_BY, PICNIC_PEOPLE, PUB_PEOPLE, PUNK_LOOKS, SHIFT_PEOPLE, STANDER_PEOPLE } from "./people";
import { PUBS } from "./pubs";
import { CUSTOMERS } from "./quest";
import { SOHO_LOOKS } from "./soho-people";
import { PEOPLE_SPOTS, SQUAT } from "./visit";

const everyone = [...Object.values(PUB_PEOPLE).flat(), ...SHIFT_PEOPLE, ...CUSTOMER_PEOPLE, ...PASSERS_BY, ...STANDER_PEOPLE, ...KID_LOOKS, ...PUNK_LOOKS, ...Object.values(BAR_STAFF), DAVE_LOOK, OFFICER_LOOK, COOK_LOOK, ...PICNIC_PEOPLE, ...SOHO_LOOKS];

describe("the people of Camden", () => {
  it("puts somebody in every spot", () => {
    for (const id of [...PUBS.filter(({ isStall }) => !isStall).map((pub) => pub.id), SQUAT]) {
      expect(PUB_PEOPLE[id]).toHaveLength(PEOPLE_SPOTS.length);
      expect(BAR_STAFF[id]).toBeDefined();
    }
    expect(CUSTOMER_PEOPLE).toHaveLength(CUSTOMERS.length);
    expect(PUNK_LOOKS).toHaveLength(PUNKS.length);
    expect(SHIFT_PEOPLE).toHaveLength(Math.max(...LEVELS.map(({ punters }) => punters)));
  });

  it("looks like London", () => {
    expect(new Set(everyone.map(({ skin }) => skin)).size).toBeGreaterThanOrEqual(6);
    expect(new Set(everyone.map(({ hair }) => hair.style)).size).toBe(8);
    const worn = everyone.map(({ headwear }) => headwear?.style);
    const aids = everyone.map(({ aid }) => aid);
    expect(worn).toEqual(expect.arrayContaining(["headscarf", "turban", "cap"]));
    expect(aids).toEqual(expect.arrayContaining(["wheelchair", "stick", "guideDog", "whiteCane"]));
  });

  it("has no two people who look the same", () => {
    expect(new Set(everyone.map((person) => JSON.stringify(person))).size).toBe(everyone.length);
  });

  it("doesn't make anyone with a stick, dog or wheelchair stagger about drunk", () => {
    expect(SHIFT_PEOPLE.filter(({ aid }) => aid)).toEqual([]);
  });
});
