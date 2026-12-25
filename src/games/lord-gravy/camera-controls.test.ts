import { describe, expect, it } from "vitest";
import { clampZoom } from "./camera-controls";

describe("zoom", () => {
  it("leaves a sensible zoom alone", () => {
    expect(clampZoom(1.2)).toBe(1.2);
  });

  it("stops before the camera hits his crown or leaves London", () => {
    expect(clampZoom(0.01)).toBeGreaterThan(0.4);
    expect(clampZoom(99)).toBeLessThan(2.5);
  });

  it("falls back to normal if the saved zoom is nonsense", () => {
    expect(clampZoom(Number.NaN)).toBe(1);
  });
});
