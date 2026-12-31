import { describe, expect, it } from "vitest";
import { INTERACTABLES } from "./camden";
import { HAUNTINGS, PUB_WORDS } from "./dialogue";
import { HILL_DOORS } from "./harrow";
import { NORTH_DOORS } from "./kentish-town";
import { EAST_DOORS } from "./kings-cross";
import { SCHOOL } from "./mission";
import { WEST_DOORS } from "./notting-hill";
import { PUBS } from "./pubs";
import { PARK_DOORS } from "./regents-park";
import { DOORMAT } from "./room";
import { roomMiddle, SCHOOL_ROOMS } from "./school";
import type { Input } from "./sim";
import { SOHO_DOORS } from "./soho";
import { DINNER_TABLE, EXTRA_TABLE, EXTRAS, PEOPLE_SPOTS, SQUAT, startVisit, stepVisit, type Visit, WALL_SPOT } from "./visit";

const still: Input = { x: 0, z: 0, use: false, ladle: false };
const frame = 1 / 60;
const walk = (visit: Visit, input: Partial<Input>, frames: number) =>
  Array.from({ length: frames }, () => stepVisit(visit, { ...still, ...input }, frame)).flat();

describe("visiting a pub", () => {
  it("starts away from the door, so he doesn't fall straight back out", () => {
    expect(walk(startVisit("lock-tavern"), {}, 60)).toEqual([]);
  });

  it("lets him out by the door", () => {
    expect(walk(startVisit("lock-tavern"), { z: 1 }, 120)).toContainEqual({ type: "leave" });
  });

  it("won't let him leave a roast he has paid for", () => {
    const visit = startVisit("lock-tavern");
    visit.hasOrdered = true;
    const events = walk(visit, { z: 1 }, 120);
    expect(events).toContainEqual({ type: "forgotDinner" });
    expect(events).not.toContainEqual({ type: "leave" });
  });

  it.each([
    ["bar", { x: 0, z: -3.6 }],
    ["wall", { x: WALL_SPOT.x, z: WALL_SPOT.z }],
    ["person-0", { x: PEOPLE_SPOTS[0].x, z: PEOPLE_SPOTS[0].z + 1 }],
    ["person-1", { x: PEOPLE_SPOTS[1].x, z: PEOPLE_SPOTS[1].z + 1 }],
  ])("lets him use the %s", (id, at) => {
    const visit = startVisit("lock-tavern");
    Object.assign(visit.player, at);
    expect(walk(visit, { use: true }, 1)).toEqual([{ type: "use", id }]);
  });

  it("only serves dinner once he has ordered", () => {
    const visit = startVisit("lock-tavern");
    Object.assign(visit.player, { x: DINNER_TABLE.x, z: DINNER_TABLE.z - 1.4 });
    expect(walk(visit, { use: true }, 1)).toEqual([]);
    visit.hasOrdered = true;
    expect(walk(visit, { use: true }, 1)).toEqual([{ type: "use", id: "dinner" }]);
  });

  it("can walk from the door to the bar without getting stuck", () => {
    const visit = startVisit("lock-tavern");
    walk(visit, { z: -1 }, 180);
    expect(visit.nearby?.id).toBe("bar");
    expect(visit.player.z).toBeLessThan(DOORMAT.z - 5);
  });

  it.each(PUBS.filter(({ isStall }) => !isStall))("has people and a wall worth reading in $id", ({ id }) => {
    expect(PUB_WORDS[id].people).toHaveLength(PEOPLE_SPOTS.length);
    expect(PUB_WORDS[id].wall?.lines.length).toBeGreaterThan(0);
    expect([...INTERACTABLES, ...SOHO_DOORS, ...WEST_DOORS, ...EAST_DOORS, ...PARK_DOORS, ...NORTH_DOORS, ...HILL_DOORS].find((thing) => thing.id === id)?.verb).toBe("Go in");
  });
});

describe("going back somewhere", () => {
  it.each(PUBS.flatMap(({ revisit }) => revisit ?? []))("has a room of its own at $id", ({ id }) => {
    expect(PUB_WORDS[id].people).toHaveLength(PEOPLE_SPOTS.length);
    expect(PUB_WORDS[id].wall?.lines.length).toBeGreaterThan(0);
    expect(PUB_WORDS[id].roast?.plate.length).toBeGreaterThan(0);
    expect(EXTRAS[id]).toBeDefined();
  });
});

describe("the closed pubs", () => {
  it("each have a ghost of their own, except the one with squatters", () => {
    const closed = PUBS.filter(({ id, hasClosed }) => hasClosed && id !== "york-albany").map(({ id }) => id);
    expect(Object.keys(HAUNTINGS).sort()).toEqual(closed.sort());
    expect(new Set(Object.values(HAUNTINGS).map((ghost) => ghost?.haunted.speaker)).size).toBe(closed.length);
  });
});

describe("what's on the table", () => {
  const lookAtTable = (room: string) => {
    const inSchool = SCHOOL_ROOMS.includes(room) ? SCHOOL : room;
    const visit = startVisit(room === SQUAT ? "york-albany" : inSchool, room);
    Object.assign(visit.player, { x: EXTRA_TABLE.x + roomMiddle(room), z: EXTRA_TABLE.z - 1.4 });
    stepVisit(visit, { x: 0, z: 0, use: false, ladle: false }, 1 / 60);
    return visit.nearby?.id;
  };

  it.each(Object.keys(EXTRAS))("has something to say at %s", (id) => {
    expect(lookAtTable(id)).toBe("extra");
    expect(PUB_WORDS[id].extra?.lines.length).toBeGreaterThan(0);
  });

  it("is there in every pub with an inside", () => {
    for (const { id } of PUBS.filter(({ isStall }) => !isStall)) expect(EXTRAS[id]).toBeDefined();
  });

  it("stops the party when the record ends", () => {
    const visit = startVisit("lock-tavern");
    visit.partyFor = 1;
    walk(visit, {}, 30);
    expect(visit.partyFor).toBeGreaterThan(0);
    walk(visit, {}, 40);
    expect(visit.partyFor).toBe(0);
  });
});

describe("reaching his dinner", () => {
  it.each([
    ["the wall", -7.5],
    ["the middle aisle", -2.9],
  ])("works from %s", (_, x) => {
    const visit = startVisit("lock-tavern");
    visit.hasOrdered = true;
    Object.assign(visit.player, { x, z: 3.4 });
    stepVisit(visit, { x: 0, z: 0, use: false, ladle: false }, 1 / 60);
    expect(visit.nearby?.id).toBe("dinner");
  });
});
