// The inside of a pub. Every pub shares this floor plan, dressed differently.
import type { Block, Point } from "./camden";
import { type Input, resolveCollisions } from "./sim";

export const ROOM = { w: 16, d: 11 };
export const BAR: Block = { x: 0, z: -4.7, w: 12, d: 1 };
export const TABLES: Block[] = [
  { x: -5, z: -0.6, w: 1.6, d: 1.6 },
  { x: 0, z: 0.4, w: 1.6, d: 1.6 },
  { x: 5, z: -0.6, w: 1.6, d: 1.6 },
  { x: -5, z: 3.4, w: 1.6, d: 1.6 },
  { x: 0, z: 3.8, w: 1.6, d: 1.6 },
  { x: 5, z: 3.4, w: 1.6, d: 1.6 },
];
export const DOORMAT: Point = { x: 2.5, z: ROOM.d / 2 - 0.4 };

const WALLS: Block[] = [
  { x: -ROOM.w / 2 - 1, z: 0, w: 2, d: ROOM.d + 4 },
  { x: ROOM.w / 2 + 1, z: 0, w: 2, d: ROOM.d + 4 },
  { x: 0, z: -ROOM.d / 2 - 1, w: ROOM.w + 4, d: 2 },
  { x: 0, z: ROOM.d / 2 + 1, w: ROOM.w + 4, d: 2 },
];
export const ROOM_SOLIDS: Block[] = [...WALLS, BAR, ...TABLES];
export const ROOM_WALKER_RADIUS = 0.5;

export type RoomWalker = Point & { facing: number; moving: boolean; safe: number };

export const walkInRoom = (
  walker: RoomWalker,
  input: Input,
  speed: number,
  dt: number,
  solids: Block[] = ROOM_SOLIDS
) => {
  const push = Math.hypot(input.x, input.z);
  walker.moving = push > 0.1;
  if (!walker.moving) return;
  walker.facing = Math.atan2(input.x, input.z);
  const stride = (speed * dt) / Math.max(1, push);
  const next = { x: walker.x + input.x * stride, z: walker.z + input.z * stride };
  Object.assign(walker, resolveCollisions(next, ROOM_WALKER_RADIUS, solids));
};
