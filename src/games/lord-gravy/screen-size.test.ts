import { describe, expect, it } from "vitest";
import { FURTHEST } from "./camera-controls";
import { distanceFor, sharpness } from "./screen-size";

const phone = { width: 390, height: 844 };
const laptop = { width: 1440, height: 800 };
const desktop = { width: 2560, height: 1300 };

describe("screens of different sizes", () => {
  it("draws phones and laptops as sharply as before", () => {
    expect(sharpness(phone, 3)).toBe(2);
    expect(sharpness(laptop, 1.25)).toBe(1.25);
  });

  it("doesn't draw every pixel of a 4K screen", () => {
    expect(sharpness(desktop, 1.5)).toBeLessThan(1.05);
    expect(sharpness({ width: 0, height: 0 }, 1)).toBe(1);
  });

  it("shows more of the street on a big screen, and the same as before on the others", () => {
    expect(distanceFor(phone, 1)).toBe(1);
    expect(distanceFor(laptop, 1)).toBe(1);
    expect(distanceFor(desktop, 1)).toBeCloseTo(1.74);
    // There's still some left for the zoom button.
    expect(distanceFor(desktop, FURTHEST)).toBeGreaterThan(2);
  });
});
