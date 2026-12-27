// The flamenco dancers. Two are always there. The third is Inés, who really is from Seville: each time
// Lord Gravy talks to her he makes a mess of it, she walks off, and nobody sees her again for weeks.
// What they all say is in dialogue.ts. No graphics in here, so all of it can be tested.
import type { Interactable, Point } from "./camden";
import type { Game } from "./sim";

const PLACES = {
  "flamenco-soho": { x: 143.5, z: 222.5 },
  "flamenco-notting-hill": { x: -174, z: 293.2 },
} satisfies Record<string, Point>;
export type DancerId = keyof typeof PLACES;
export const isDancer = (id: string): id is DancerId => id in PLACES;

export type Dancer = Point & { id: DancerId };
export const DANCERS: Record<DancerId, Dancer> = {
  "flamenco-soho": { id: "flamenco-soho", ...PLACES["flamenco-soho"] },
  "flamenco-notting-hill": { id: "flamenco-notting-hill", ...PLACES["flamenco-notting-hill"] },
};
/** Where he stands to talk to one, which is out of reach of their elbows. */
export const talkTo = ({ id, x, z }: Point & { id: string }, label = "A flamenco dancer"): Interactable => ({ id, x, z: z + 1.1, label, verb: "Talk" });

const STAMPS_PER_SECOND = 4;
const SPIN_EVERY = 6;
/** How far round they are and how high off the ground: mostly stamping, with a spin now and then. */
export const danceAt = (time: number) => {
  const beat = time % SPIN_EVERY;
  const spin = Math.max(0, beat - (SPIN_EVERY - 1)) * Math.PI * 2;
  return { turn: spin + Math.sin(time * 1.5) * 0.35, hop: Math.abs(Math.sin(time * Math.PI * STAMPS_PER_SECOND)) * 0.09 };
};

export const INES = "ines";
/** Sundays before she can face him again. */
export const WEEKS_AWAY = 8;
/** One for each part of the story, and which way she walks off. After the last one she's waiting for him to have 350 roasts. */
export const INES_PLACES: (Point & { where: string; leaves: 1 | -1 })[] = [
  { x: -95, z: 306.5, where: "Hyde Park", leaves: -1 },
  { x: 98, z: 225, where: "Soho", leaves: 1 },
  { x: -222, z: 294, where: "Notting Hill", leaves: -1 },
  { x: -29, z: 22.4, where: "Camden", leaves: -1 },
  { x: 126, z: 215.5, where: "Soho", leaves: 1 },
  { x: -95, z: 306.5, where: "Hyde Park", leaves: -1 },
];
type Story = Pick<Game, "sundays" | "inesMet" | "inesSunday">;
/** Where she's dancing, or null if she's keeping away from him. */
export const inesPlace = ({ sundays, inesMet, inesSunday }: Story) =>
  inesSunday !== null && sundays - inesSunday < WEEKS_AWAY ? null : (INES_PLACES[inesMet] ?? null);

const WALK_SPEED = 5;
export const WALKS_FOR = 4;
/** Her, on her way out. */
export type Exit = Point & { leaves: 1 | -1; left: number };
/** Call this as soon as she has had enough. Returns her walking off. */
export const meetInes = (game: Story): Exit | null => {
  const place = inesPlace(game);
  if (!place) return null;
  game.inesMet += 1;
  game.inesSunday = game.sundays;
  return { x: place.x, z: place.z, leaves: place.leaves, left: WALKS_FOR };
};
/** Returns null once she's out of sight. */
export const stepExit = (exit: Exit, dt: number): Exit | null => {
  exit.x += exit.leaves * WALK_SPEED * dt;
  exit.left -= dt;
  return exit.left > 0 ? exit : null;
};
