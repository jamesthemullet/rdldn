import { describe, expect, it } from "vitest";
import type { Point } from "./camden";
import { GYM, SCHOOL, SHOP } from "./mission";
import { DOORMAT } from "./room";
import { DOORWAY, roomMiddle, SCHOOL_ROOMS, schoolRoomAt } from "./school";
import type { Input } from "./sim";
import { DINNER_TABLE, startVisit, stepVisit, type Visit, type VisitEvent, WALL_SPOT } from "./visit";

const still: Input = { x: 0, z: 0, use: false, ladle: false };
const dt = 1 / 60;
const walk = (visit: Visit, x: number, z: number, seconds: number) =>
  Array.from({ length: Math.round(seconds / dt) }, () => stepVisit(visit, { ...still, x, z }, dt)).flat();
/** What he can use from here. */
const at = (visit: Visit, room: string, { x, z }: Point) => {
  Object.assign(visit.player, { x: x + roomMiddle(room), z });
  stepVisit(visit, still, dt);
  return visit.nearby;
};

describe("walking round the school", () => {
  it("starts in the gym", () => {
    const visit = startVisit(SCHOOL, GYM);
    expect(stepVisit(visit, still, dt)).toEqual([]);
    expect(visit.room).toBe(GYM);
  });

  it("goes from room to room through the doorways, and back again, without ever leaving", () => {
    const visit = startVisit(SCHOOL, GYM);
    const seen = [visit.room];
    const events: VisitEvent[] = [];
    const go = (x: number, z: number, seconds: number) => {
      events.push(...walk(visit, x, z, seconds));
      if (seen.at(-1) !== visit.room) seen.push(visit.room);
    };
    // Up to the counter, along to the wall, and down it to the doorway.
    for (let i = 0; i < 2; i += 1) {
      go(0, -1, 2);
      go(1, 0, 3);
      go(1, 1, 5);
      go(-1, -1, 3);
    }
    expect(seen).toEqual(SCHOOL_ROOMS);
    for (let i = 0; i < 2; i += 1) {
      Object.assign(visit.player, { x: roomMiddle(visit.room) - 7, z: DOORWAY.z });
      go(-1, 0, 0.6);
    }
    expect(seen).toEqual([...SCHOOL_ROOMS, SHOP, GYM]);
    expect(events).toEqual([]);
  });

  it("doesn't let him through the walls", () => {
    const visit = startVisit(SCHOOL, GYM);
    Object.assign(visit.player, { x: roomMiddle(GYM) + 7, z: -3 });
    walk(visit, 1, 0, 2);
    expect(visit.room).toBe(GYM);
    for (const x of [-100, 100]) expect(SCHOOL_ROOMS).toContain(schoolRoomAt(x));
  });

  it("has a different counter in each, and something on every wall", () => {
    const visit = startVisit(SCHOOL, GYM);
    expect(SCHOOL_ROOMS.map((room) => at(visit, room, { x: 0, z: -3.6 })?.verb)).toEqual(["Enquire", "Shop", "Order"]);
    for (const room of SCHOOL_ROOMS) expect(at(visit, room, WALL_SPOT)?.id).toBe("wall");
  });

  it("only lets him out by the gym, and never when he's left his dinner", () => {
    for (const room of SCHOOL_ROOMS) {
      const visit = startVisit(SCHOOL, GYM);
      Object.assign(visit.player, { x: DOORMAT.x + roomMiddle(room), z: 4 });
      expect(walk(visit, 0, 1, 1).some(({ type }) => type === "leave"), room).toBe(room === GYM);
    }
    const visit = startVisit(SCHOOL, GYM);
    visit.hasOrdered = true;
    expect(walk(visit, 0, 1, 2)[0]).toEqual({ type: "forgotDinner" });
  });

  it("only has his roast in the canteen", () => {
    const visit = startVisit(SCHOOL, GYM);
    visit.hasOrdered = true;
    const beside = { x: DINNER_TABLE.x + 1.4, z: DINNER_TABLE.z };
    expect(SCHOOL_ROOMS.map((room) => at(visit, room, beside)?.id === "dinner")).toEqual([false, false, true]);
  });
});
