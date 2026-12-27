// A path made of straight bits, for anything that goes up and down one.
import type { Point } from "./camden";

export const makeLine = (points: Point[]) => {
  const legs = points.slice(1).map((to, i) => {
    const from = points[i];
    return { from, to, length: Math.hypot(to.x - from.x, to.z - from.z), heading: Math.atan2(to.x - from.x, to.z - from.z) };
  });
  const length = legs.reduce((total, leg) => total + leg.length, 0);
  /** Where it is after going this far, and which way the path is heading there. */
  const at = (along: number): Point & { heading: number } => {
    let left = Math.min(length, Math.max(0, along));
    const leg = legs.find((each, i) => {
      if (left <= each.length || i === legs.length - 1) return true;
      left -= each.length;
      return false;
    }) ?? legs[0];
    const share = left / leg.length;
    return { x: leg.from.x + (leg.to.x - leg.from.x) * share, z: leg.from.z + (leg.to.z - leg.from.z) * share, heading: leg.heading };
  };
  /** How far along the closest bit of it is. */
  const nearest = ({ x, z }: Point) => {
    let best = { gap: Number.POSITIVE_INFINITY, along: 0 };
    let before = 0;
    for (const { from, to, length: far } of legs) {
      const share = Math.min(1, Math.max(0, ((x - from.x) * (to.x - from.x) + (z - from.z) * (to.z - from.z)) / far ** 2));
      const gap = Math.hypot(x - from.x - (to.x - from.x) * share, z - from.z - (to.z - from.z) * share);
      if (gap < best.gap) best = { gap, along: before + share * far };
      before += far;
    }
    return best.along;
  };
  return { length, at, nearest };
};
