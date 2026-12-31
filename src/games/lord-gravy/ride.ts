// The Metropolitan line, from Baker Street out to Harrow, which is far enough to be worth watching.
// No graphics in here: what it looks like is in ride-models.ts, and what he sees is RIDE_SIGHTS in dialogue.ts.
import type { Trip } from "./trains";

export const RIDE_SECONDS = 17;
/** How long it takes to get going, and to stop again. */
const RAMP_SECONDS = 3;
/** From one platform to the other. Baker Street is at 0, and Harrow is this far west of it. */
export const LINE_LENGTH = 264;
const TOP_SPEED = LINE_LENGTH / (RIDE_SECONDS - RAMP_SECONDS);
/** How far out of Baker Street it goes in, and comes out. */
export const TUNNEL = { from: 20, to: 50 };
/** Where there is something to look at, going west. */
export const SIGHTS = [4, 54, 122, 190];

export type Ride = { isOutbound: boolean; seconds: number };
export const isRide = ({ lines }: Pick<Trip, "lines">) => lines.includes("Metropolitan");
export const startRide = ({ to }: Pick<Trip, "to">): Ride => ({ isOutbound: to.id === "harrow", seconds: 0 });

/** How far it has gone since it left. */
const gone = (seconds: number) => {
  const at = Math.min(RIDE_SECONDS, Math.max(0, seconds));
  if (at < RAMP_SECONDS) return (TOP_SPEED * at * at) / (2 * RAMP_SECONDS);
  const left = RIDE_SECONDS - at;
  if (left < RAMP_SECONDS) return LINE_LENGTH - (TOP_SPEED * left * left) / (2 * RAMP_SECONDS);
  return TOP_SPEED * (at - RAMP_SECONDS / 2);
};
/** How far west of Baker Street he is. */
export const rideAt = ({ isOutbound, seconds }: Ride) => (isOutbound ? gone(seconds) : LINE_LENGTH - gone(seconds));
export const isInTunnel = (at: number) => at > TUNNEL.from - 1.5 && at < TUNNEL.to + 1.5;

/** Moves it along. Says which sight it has just got to, if any, and whether it's there yet. */
export const stepRide = (ride: Ride, dt: number) => {
  const before = rideAt(ride);
  ride.seconds += dt;
  const after = rideAt(ride);
  const sight = SIGHTS.findIndex((at) => (at - before) * (at - after) <= 0 && before !== after && at !== before);
  return { sight: sight === -1 ? null : sight, isOver: ride.seconds >= RIDE_SECONDS };
};
