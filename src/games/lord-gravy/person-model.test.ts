import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { BAR_STAFF, COOK_LOOK, CUSTOMER_PEOPLE, DAVE_LOOK, KID_LOOKS, OFFICER_LOOK, PASSERS_BY, PICNIC_PEOPLE, PUB_PEOPLE, PUNK_LOOKS, SHIFT_PEOPLE, STANDER_PEOPLE } from "./people";
import { makePerson } from "./person-model";
import { SOHO_LOOKS } from "./soho-people";

const everyone = [...Object.values(PUB_PEOPLE).flat(), ...SHIFT_PEOPLE, ...CUSTOMER_PEOPLE, ...PASSERS_BY, ...STANDER_PEOPLE, ...PUNK_LOOKS, ...Object.values(BAR_STAFF), DAVE_LOOK, OFFICER_LOOK, COOK_LOOK, ...PICNIC_PEOPLE, ...SOHO_LOOKS];

describe("makePerson", () => {
  it("builds everybody from one shape and a shadow", () => {
    for (const person of everyone) expect(makePerson(person).root.children).toHaveLength(2);
  });

  it("stands everybody on the ground, at a sensible size", () => {
    for (const person of everyone) {
      const { min, max } = new THREE.Box3().setFromObject(makePerson(person).root);
      expect(min.y).toBeGreaterThan(-0.05);
      expect(min.y).toBeLessThan(0.1);
      expect(max.y).toBeGreaterThan(1.8);
      // Any taller and they would poke through the arrow over their heads.
      expect(max.y).toBeLessThan(2.6);
      expect(max.x - min.x).toBeLessThan(2);
    }
  });

  it("keeps wheelchairs on the ground when everyone else hops", () => {
    for (const person of everyone) expect(makePerson(person).canHop).toBe(person.aid !== "wheelchair");
  });
});

it("makes children shorter than every grown-up", () => {
  const tallness = (person: (typeof everyone)[number]) => new THREE.Box3().setFromObject(makePerson(person).root).max.y;
  const shortest = Math.min(...everyone.map(tallness));
  for (const kid of KID_LOOKS) expect(tallness(kid)).toBeLessThan(shortest);
});
