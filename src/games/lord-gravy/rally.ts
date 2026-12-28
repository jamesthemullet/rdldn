// The rally outside Jeremy Corncobyn's house, for the few weeks around the June 2017 election.
// No graphics in here, so all of it can be tested. They're drawn in rally-models.ts.
import type { Places, Point } from "./camden";

/** In the road, where they can't block the pavement or his front door. */
const row = (count: number, x: number, z: number): Point[] => Array.from({ length: count }, (_, i) => ({ x: x + i * 2, z }));
export const TEENAGERS: Point[] = [...row(6, 332.6, 29.3), ...row(5, 333.6, 30.9)];
export const BAND: Point[] = row(3, 345.4, 29.6);
/** He thought it was the queue for the 38. */
export const BUS_MAN: Point = { x: 329.6, z: 29.6 };
export const RALLY_PLACES: Places = { solids: [...TEENAGERS, ...BAND, BUS_MAN].map((at) => ({ ...at, w: 0.7, d: 0.7 })), interactables: [] };

const EARSHOT = 13;
const CHANT_EVERY = 9;
export type Rally = { quietFor: number };
/** Whether they start singing again. They only bother when somebody's near enough to hear. */
export const stepRally = (rally: Rally, player: Point, dt: number) => {
  rally.quietFor = Math.max(0, rally.quietFor - dt);
  if (rally.quietFor > 0 || !TEENAGERS.some(({ x, z }) => Math.hypot(x - player.x, z - player.z) < EARSHOT)) return false;
  rally.quietFor = CHANT_EVERY;
  return true;
};
