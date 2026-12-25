import { describe, expect, it } from "vitest";
import { type Costume, costumeFor, makeCostume } from "./costumes";
import { KID_LOOKS, PASSERS_BY, STANDER_PEOPLE } from "./people";

const crowd = [...PASSERS_BY, ...STANDER_PEOPLE];
const worn = crowd.map((person, i) => ({ person, costume: costumeFor(person, i), i }));

describe("Halloween costumes", () => {
  it("dresses up most of the street, but not the old folk", () => {
    expect(worn.filter(({ costume }) => costume).length).toBeGreaterThan(crowd.length / 2);
    for (const { person, costume } of worn) if (person.old) expect(costume).toBeNull();
  });

  it("has every costume out and about", () => {
    const all: Costume[] = ["ghost", "witch", "skeleton", "devil", "pumpkin", "vampire", "fairy"];
    expect(new Set(worn.flatMap(({ costume }) => costume ?? []))).toEqual(new Set(all));
  });

  it("dresses up every child", () => {
    expect(KID_LOOKS.map(costumeFor)).not.toContain(null);
  });

  it("never covers a headscarf, a turban or a wheelchair with a sheet", () => {
    for (const { person, costume } of worn) {
      const { aid, headwear } = person;
      if (headwear || aid === "wheelchair") expect(costume).not.toBe("ghost");
    }
  });

  it("makes something that fits on a person", () => {
    for (const { person, costume, i } of worn) {
      if (!costume) continue;
      const { geometry } = makeCostume(costume, person, i);
      geometry.computeBoundingBox();
      const { min, max } = geometry.boundingBox ?? {};
      expect(min?.y).toBeGreaterThan(-0.05);
      expect(max?.y).toBeLessThan(3.1);
      expect(max?.x).toBeLessThan(1.2);
    }
  });
});
