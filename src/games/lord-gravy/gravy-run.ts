// The Gravy Run: carrying a very full gravy boat across Camden. No graphics in here, so all of it
// can be tested.
import { PICNICS, type Point } from "./camden";
import type { Crowd } from "./crowd";
import { type Game, PLAYER_SPEED } from "./sim";

/** For a full boat. Less gravy, less money. */
export const FULL_PAY = 10;
/** Extra for getting it there while it's hot. */
export const HOT_TIP = 4;
export const HOT_SECONDS = 45;

/** Anything slower than this share of his walking speed lets the gravy settle. */
const STEADY = 0.6;
const WOBBLE_PER_SECOND = 0.24;
const SETTLE_PER_SECOND = 0.7;
const TURN_WOBBLE = 0.5;
const WORST_WOBBLE = 1.4;
/** He gets told to slow down here, in time to do something about it, then not again until it has settled. */
export const TOO_WOBBLY = 0.6;
const SETTLED = 0.3;
const SPILL_PER_SECOND = 6;
const DRIP_SECONDS = 0.4;
/** Wide enough that even the middle of the High Street is not safe. */
const BUMP_DISTANCE = 1.15;
const BUMP_SPILL = 4;
const BUMP_WOBBLE = 0.3;
const SWING_WOBBLE = 0.4;
const MUGGED_SPILL = 25;

export type Run = {
  /** Which of PICNICS is waiting for it. */
  to: number;
  /** How much is left, from 100 down to 0. */
  gravy: number;
  /** It starts going over the side at 1. */
  wobble: number;
  seconds: number;
  /** Where he was, which way he faced and how often he had swung, last time round. */
  last: Point & { facing: number; swingCount: number };
  bumpIn: number;
  dripIn: number;
  hasBeenWarned: boolean;
};
export type RunEvent = { type: "drip"; at: Point } | { type: "bump" } | { type: "tooFast" } | { type: "empty" };

const lookAt = ({ x, z, facing, swingCount }: Game["player"]) => ({ x, z, facing, swingCount });

/** The picnics take turns. */
export const startRun = (runsDone: number, { player }: Pick<Game, "player">): Run => ({
  to: runsDone % PICNICS.length,
  gravy: 100,
  wobble: 0,
  seconds: 0,
  last: lookAt(player),
  bumpIn: 0,
  dripIn: 0,
  hasBeenWarned: false,
});

/** When something has a go at him. */
export const getMugged = (run: Run) => {
  run.gravy = Math.max(0, run.gravy - MUGGED_SPILL);
};

/** Runs after the player and the crowd have moved. */
export const stepRun = (run: Run, { player }: Pick<Game, "player">, crowd: Crowd, dt: number): RunEvent[] => {
  const events: RunEvent[] = [];
  const { last } = run;
  run.seconds += dt;

  // How fast he is really going, so being shoved or riding a bike counts too.
  const speed = Math.hypot(player.x - last.x, player.z - last.z) / dt / PLAYER_SPEED;
  run.wobble +=
    speed > STEADY
      ? ((speed - STEADY) / (1 - STEADY)) * WOBBLE_PER_SECOND * dt
      : -(1 - speed / STEADY) * SETTLE_PER_SECOND * dt;
  const turn = player.facing - last.facing;
  if (player.moving) run.wobble += (Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) / Math.PI) * TURN_WOBBLE;
  if (player.swingCount !== last.swingCount) run.wobble += SWING_WOBBLE;
  run.last = lookAt(player);

  run.bumpIn = Math.max(0, run.bumpIn - dt);
  const isBumping = crowd.some(({ x, z }) => Math.hypot(x - player.x, z - player.z) < BUMP_DISTANCE);
  if (player.moving && isBumping && run.bumpIn === 0) {
    run.bumpIn = 1;
    run.gravy -= BUMP_SPILL;
    run.wobble += BUMP_WOBBLE;
    events.push({ type: "bump" });
  }

  run.wobble = Math.min(WORST_WOBBLE, Math.max(0, run.wobble));
  if (run.wobble < SETTLED) run.hasBeenWarned = false;
  if (run.wobble > TOO_WOBBLY && !run.hasBeenWarned) {
    run.hasBeenWarned = true;
    events.push({ type: "tooFast" });
  }
  run.dripIn = Math.max(0, run.dripIn - dt);
  if (run.wobble > 1) {
    run.gravy -= run.wobble * SPILL_PER_SECOND * dt;
    if (run.dripIn === 0) {
      run.dripIn = DRIP_SECONDS;
      events.push({ type: "drip", at: { x: player.x, z: player.z } });
    }
  }
  run.gravy = Math.max(0, run.gravy);
  if (run.gravy === 0) events.push({ type: "empty" });
  return events;
};

/** What the picnic pays him, and whether it was still hot. */
export const payFor = ({ gravy, seconds }: Pick<Run, "gravy" | "seconds">) => {
  const isHot = seconds <= HOT_SECONDS;
  return { isHot, pay: Math.round((gravy / 100) * FULL_PAY) + (isHot ? HOT_TIP : 0) };
};
