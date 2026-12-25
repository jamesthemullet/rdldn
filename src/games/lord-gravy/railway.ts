// The trains over the High Street. No graphics in here, so all of it can be tested.
import { RAILWAY } from "./camden";

export const CARRIAGE = 6;
export const CARRIAGES = 4;
const SPEED = 11;
/** How sharply it brakes, and pulls away again. */
const BRAKES = 2.5;
const BRAKE_SECONDS = SPEED / BRAKES;
const BRAKE_DISTANCE = (SPEED * BRAKE_SECONDS) / 2;
/** Held at a red signal, on the bridge, for no reason that anyone will ever be told. */
const HELD_SECONDS = 7;
const EVERY_SECONDS = 55;

const LENGTH = CARRIAGE * CARRIAGES;
/** Half of the train is past the middle of the bridge when it stops. */
const HELD_AT = LENGTH / 2;

/** How far it has gone, slowing down for a signal this far along, waiting there and setting off again. */
const distanceAt = (seconds: number, signal: number) => {
  const braking = seconds - (signal - BRAKE_DISTANCE) / SPEED;
  if (braking < 0) return seconds * SPEED;
  if (braking < BRAKE_SECONDS) return signal - (BRAKES * (BRAKE_SECONDS - braking) ** 2) / 2;
  const leaving = braking - BRAKE_SECONDS - HELD_SECONDS;
  if (leaving < 0) return signal;
  if (leaving < BRAKE_SECONDS) return signal + (BRAKES * leaving ** 2) / 2;
  return signal + BRAKE_DISTANCE + (leaving - BRAKE_SECONDS) * SPEED;
};

/** Where the middle of each carriage is, front first, or nothing if there's no train. Turns round every time. */
export const carriagesAt = (seconds: number): number[] => {
  // Which way it's going: east, then west.
  const way = Math.floor(seconds / EVERY_SECONDS) % 2 === 0 ? 1 : -1;
  const since = seconds % EVERY_SECONDS;
  const start = way === 1 ? RAILWAY.minX : -RAILWAY.maxX;
  const front = start + distanceAt(since, HELD_AT - start);
  // Any that haven't come out of the tunnel yet, or have gone, aren't there.
  return Array.from({ length: CARRIAGES }, (_, i) => (front - (i + 0.5) * CARRIAGE) * way).filter((x) => x > RAILWAY.minX && x < RAILWAY.maxX);
};
