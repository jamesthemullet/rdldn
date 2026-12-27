// @vitest-environment happy-dom

import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import NearestRoast, { type NearestRoastPost } from "./nearest-roast";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const waitForEffects = async () => {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
};

const createHost = () => {
  const host = document.createElement("div");
  document.body.appendChild(host);
  return { host, root: createRoot(host) };
};

const posts: NearestRoastPost[] = [
  { slug: "far-pub", title: "The Far Pub", lat: 51.6, lng: -0.3, rating: 8 },
  { slug: "near-pub", title: "The Near Pub", lat: 51.501, lng: -0.091, rating: 9.2 },
];

const LONDON: GeolocationCoordinates = {
  latitude: 51.5,
  longitude: -0.09,
  accuracy: 10,
  altitude: null,
  altitudeAccuracy: null,
  heading: null,
  speed: null,
  toJSON() {
    return this;
  },
};

beforeEach(() => {
  document.body.innerHTML = "";
});

afterEach(() => {
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

describe("NearestRoast", () => {
  test("renders the top results nearest-first after a successful geolocation lookup", async () => {
    const getCurrentPosition = vi.fn((success: PositionCallback) => {
      success({ coords: LONDON, timestamp: Date.now() } as GeolocationPosition);
    });
    vi.stubGlobal("navigator", { geolocation: { getCurrentPosition } });

    const { host, root } = createHost();
    await act(async () => {
      root.render(<NearestRoast posts={posts} />);
    });
    await waitForEffects();

    host.querySelector("button")?.click();
    await waitForEffects();

    const results = Array.from(host.querySelectorAll(".nearest-roast__result"));
    expect(results).toHaveLength(2);
    expect(results[0]?.textContent).toContain("The Near Pub");
    expect(results[1]?.textContent).toContain("The Far Pub");

    await act(async () => root.unmount());
  });

  test("shows a permission-denied message when geolocation fails", async () => {
    const getCurrentPosition = vi.fn((_success: PositionCallback, error: PositionErrorCallback) => {
      error({ code: 1, PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 } as GeolocationPositionError);
    });
    vi.stubGlobal("navigator", { geolocation: { getCurrentPosition } });

    const { host, root } = createHost();
    await act(async () => {
      root.render(<NearestRoast posts={posts} />);
    });
    await waitForEffects();

    host.querySelector("button")?.click();
    await waitForEffects();

    expect(host.querySelector('[role="alert"]')?.textContent).toContain("Allow location access");

    await act(async () => root.unmount());
  });

  test("shows an unsupported message when the browser has no geolocation API", async () => {
    vi.stubGlobal("navigator", {});

    const { host, root } = createHost();
    await act(async () => {
      root.render(<NearestRoast posts={posts} />);
    });
    await waitForEffects();

    host.querySelector("button")?.click();
    await waitForEffects();

    expect(host.querySelector('[role="alert"]')?.textContent).toContain("doesn't support location");

    await act(async () => root.unmount());
  });
});
