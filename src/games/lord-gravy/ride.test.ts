import { describe, expect, it } from "vitest";
import { RIDE_SIGHTS } from "./dialogue";
import { isInTunnel, isRide, LINE_LENGTH, RIDE_SECONDS, rideAt, SIGHTS, startRide, stepRide } from "./ride";
import { STATIONS, tripsFrom } from "./trains";

const outbound = () => startRide({ to: STATIONS.harrow });
const inbound = () => startRide({ to: STATIONS["camden-town"] });
/** Everywhere it goes, and what he sees on the way. */
const goAllTheWay = (ride: ReturnType<typeof startRide>) => {
  const places = [rideAt(ride)];
  const seen: number[] = [];
  for (let i = 0; i < (RIDE_SECONDS + 1) * 60; i += 1) {
    const { sight, isOver } = stepRide(ride, 1 / 60);
    places.push(rideAt(ride));
    if (sight !== null) seen.push(sight);
    if (isOver) break;
  }
  return { places, seen };
};

describe("the train to Harrow", () => {
  it("is only for the Metropolitan line, whichever end he starts from", () => {
    expect(tripsFrom("harrow").every(isRide)).toBe(true);
    expect(tripsFrom("camden-town").filter(isRide).map(({ to }) => to.id)).toEqual(["harrow"]);
  });

  it.each([
    ["out", outbound, 0, LINE_LENGTH, [0, 1, 2, 3]],
    ["back", inbound, LINE_LENGTH, 0, [3, 2, 1, 0]],
  ] as const)("goes all the way %s, past everything once", (_, start, from, to, sights) => {
    const { places, seen } = goAllTheWay(start());
    expect(places[0]).toBeCloseTo(from);
    expect(places.at(-1)).toBeCloseTo(to);
    expect(seen).toEqual(sights);
    // Smoothly, and never backwards.
    const steps = places.slice(1).map((at, i) => (at - places[i]) * Math.sign(to - from));
    expect(Math.min(...steps)).toBeGreaterThanOrEqual(-1e-9);
    expect(Math.max(...steps)).toBeLessThan(0.4);
    expect(places.some(isInTunnel)).toBe(true);
    expect(isInTunnel(from) || isInTunnel(to)).toBe(false);
  });

  it("has something to say about everything", () => {
    expect(RIDE_SIGHTS).toHaveLength(SIGHTS.length);
    for (const { out, back } of RIDE_SIGHTS) for (const line of [out, back]) expect(line.length).toBeLessThan(75);
  });
});
