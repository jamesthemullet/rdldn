// The inside of London Business School: three rooms in a row, with a doorway from each to the next, so that he can
// wander about. Each has the same floor plan as a pub. The job itself is in mission.ts.
import type { Block } from "./camden";
import { GYM, SCHOOL, SHOP } from "./mission";
import { BAR, ROOM, TABLES } from "./room";

/** From left to right. The way in from the street is in the first. */
export const SCHOOL_ROOMS = [GYM, SHOP, SCHOOL];
const WALL = 0.3;
/** From the middle of one room to the middle of the next. */
export const NEXT_DOOR = ROOM.w + WALL;
/** How far along the wall it is, and how wide. */
export const DOORWAY = { z: 1.4, w: 2.4 };
/** How far across the middle of a room is. It's nought for a pub. */
export const roomMiddle = (room: string) => (SCHOOL_ROOMS.includes(room) ? (SCHOOL_ROOMS.indexOf(room) - 1) * NEXT_DOOR : 0);
export const schoolRoomAt = (x: number) => SCHOOL_ROOMS[Math.min(2, Math.max(0, Math.round(x / NEXT_DOOR) + 1))];

/** The wall either side of a doorway. */
export const BESIDE_DOORWAY = [
  [-ROOM.d / 2, DOORWAY.z - DOORWAY.w / 2],
  [DOORWAY.z + DOORWAY.w / 2, ROOM.d / 2],
].map(([from, to]) => ({ z: (from + to) / 2, d: to - from }));
const FAR_WALL = NEXT_DOOR + ROOM.w / 2 + 1;
export const SCHOOL_SOLIDS: Block[] = [
  ...[-1, 1].flatMap((side) => [
    { x: side * FAR_WALL, z: 0, w: 2, d: ROOM.d + 4 },
    { x: 0, z: side * (ROOM.d / 2 + 1), w: FAR_WALL * 2, d: 2 },
    ...BESIDE_DOORWAY.map(({ z, d }) => ({ x: (side * NEXT_DOOR) / 2, z, w: WALL, d })),
  ]),
  ...SCHOOL_ROOMS.flatMap((room) => [BAR, ...TABLES].map((block) => ({ ...block, x: block.x + roomMiddle(room) }))),
];
