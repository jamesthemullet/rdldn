// @vitest-environment happy-dom

import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import type { Post } from "../../types";
import BestValue from "./best-value";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const createPost = ({
  title,
  slug,
  rating,
  price,
  meat,
  area,
  borough,
  tubeLine,
  year,
}: {
  title: string;
  slug: string;
  rating: string;
  price: string;
  meat: string;
  area: string;
  borough: string;
  tubeLine: string;
  year: string;
}): Post => ({
  date: "2026-01-01",
  title,
  slug,
  ratings: { nodes: [{ name: rating }] },
  prices: { nodes: [{ name: price }] },
  meats: { nodes: [{ name: meat }] },
  areas: { nodes: [{ name: area }] },
  boroughs: { nodes: [{ name: borough }] },
  tubeLines: { nodes: [{ name: tubeLine }] },
  yearsOfVisit: { nodes: [{ name: year }] },
});

const posts: Post[] = [
  createPost({
    title: "Cheap And Great",
    slug: "cheap-and-great",
    rating: "9",
    price: "£12",
    meat: "Beef",
    area: "Soho",
    borough: "Westminster",
    tubeLine: "Central",
    year: "2024",
  }),
  createPost({
    title: "Pricey And Mediocre",
    slug: "pricey-and-mediocre",
    rating: "6",
    price: "£30",
    meat: "Pork",
    area: "Camden",
    borough: "Camden",
    tubeLine: "Northern",
    year: "2024",
  }),
];

const createHost = () => {
  const host = document.createElement("div");
  document.body.appendChild(host);
  const root = createRoot(host);
  return { host, root };
};

const waitForRender = async () => {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
};

const getVenueNames = (host: HTMLDivElement) =>
  Array.from(host.querySelectorAll('[data-test-id="value-link"]')).map((el) => (el.textContent ?? "").trim());

beforeEach(() => {
  document.body.innerHTML = "";
  window.history.replaceState(null, "", "/");
  Object.defineProperty(navigator, "clipboard", {
    value: { writeText: vi.fn().mockResolvedValue(undefined) },
    writable: true,
    configurable: true,
  });
});

afterEach(() => {
  document.body.innerHTML = "";
  window.history.replaceState(null, "", "/");
  vi.clearAllMocks();
});

describe("best-value component", () => {
  test("ranks venues by value score (rating / price) descending by default", async () => {
    const { host, root } = createHost();

    await act(async () => {
      root.render(<BestValue posts={posts} />);
    });
    await waitForRender();

    expect(getVenueNames(host)).toEqual(["Cheap And Great", "Pricey And Mediocre"]);

    await act(async () => {
      root.unmount();
    });
  });

  test("filters by area and clears filters", async () => {
    const { host, root } = createHost();

    await act(async () => {
      root.render(<BestValue posts={posts} />);
    });
    await waitForRender();

    const showOptionsButton = Array.from(host.querySelectorAll("button")).find((button) =>
      button.textContent?.includes("Show all options / filters")
    ) as HTMLButtonElement;

    await act(async () => {
      showOptionsButton.click();
    });
    await waitForRender();

    const areaFilter = host.querySelector('select[name="area"]') as HTMLSelectElement;
    await act(async () => {
      areaFilter.value = "Camden";
      areaFilter.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await waitForRender();

    expect(getVenueNames(host)).toEqual(["Pricey And Mediocre"]);

    const clearButton = Array.from(host.querySelectorAll("button")).find((button) =>
      button.textContent?.includes("Clear All Filters")
    ) as HTMLButtonElement;

    await act(async () => {
      clearButton.click();
    });
    await waitForRender();

    expect(getVenueNames(host)).toEqual(["Cheap And Great", "Pricey And Mediocre"]);

    await act(async () => {
      root.unmount();
    });
  });

  test("applies inflation-adjusted prices when computing the displayed value score", async () => {
    const { host, root } = createHost();

    await act(async () => {
      root.render(<BestValue posts={posts} inflationIndex={{ "2024": 2 }} mostRecentYear="2024" />);
    });
    await waitForRender();

    const prices = Array.from(host.querySelectorAll('[data-test-id="value-price"]')).map(
      (el) => el.textContent
    );

    expect(prices).toContain("~£24.00");
    expect(prices).toContain("~£60.00");

    await act(async () => {
      root.unmount();
    });
  });

  test("filters by borough and clears filters", async () => {
    const { host, root } = createHost();

    await act(async () => {
      root.render(<BestValue posts={posts} />);
    });
    await waitForRender();

    const showOptionsButton = Array.from(host.querySelectorAll("button")).find((button) =>
      button.textContent?.includes("Show all options / filters")
    ) as HTMLButtonElement;

    await act(async () => {
      showOptionsButton.click();
    });
    await waitForRender();

    const boroughFilter = host.querySelector('select[name="borough"]') as HTMLSelectElement;
    await act(async () => {
      boroughFilter.value = "Westminster";
      boroughFilter.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await waitForRender();

    expect(getVenueNames(host)).toEqual(["Cheap And Great"]);

    const clearButton = Array.from(host.querySelectorAll("button")).find((button) =>
      button.textContent?.includes("Clear All Filters")
    ) as HTMLButtonElement;

    await act(async () => {
      clearButton.click();
    });
    await waitForRender();

    expect(getVenueNames(host)).toEqual(["Cheap And Great", "Pricey And Mediocre"]);

    await act(async () => {
      root.unmount();
    });
  });

  test("filters by tube line and matches multi-line posts on any of their lines", async () => {
    const multiLinePosts: Post[] = [
      {
        date: "2026-01-01",
        title: "Two Lines",
        slug: "two-lines",
        ratings: { nodes: [{ name: "8" }] },
        prices: { nodes: [{ name: "£12" }] },
        tubeLines: { nodes: [{ name: "Central" }, { name: "Northern" }] },
      },
      {
        date: "2026-01-01",
        title: "Central Only",
        slug: "central-only",
        ratings: { nodes: [{ name: "7" }] },
        prices: { nodes: [{ name: "£14" }] },
        tubeLines: { nodes: [{ name: "Central" }] },
      },
      {
        date: "2026-01-01",
        title: "Victoria Only",
        slug: "victoria-only",
        ratings: { nodes: [{ name: "9" }] },
        prices: { nodes: [{ name: "£15" }] },
        tubeLines: { nodes: [{ name: "Victoria" }] },
      },
    ];

    const { host, root } = createHost();

    await act(async () => {
      root.render(<BestValue posts={multiLinePosts} />);
    });
    await waitForRender();

    const showOptionsButton = Array.from(host.querySelectorAll("button")).find((button) =>
      button.textContent?.includes("Show all options / filters")
    ) as HTMLButtonElement;

    await act(async () => {
      showOptionsButton.click();
    });
    await waitForRender();

    const tubeLineFilter = host.querySelector('select[name="tubeLine"]') as HTMLSelectElement;

    await act(async () => {
      tubeLineFilter.value = "Northern";
      tubeLineFilter.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await waitForRender();

    expect(getVenueNames(host)).toEqual(["Two Lines"]);

    await act(async () => {
      tubeLineFilter.value = "Central";
      tubeLineFilter.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await waitForRender();

    const centralResults = getVenueNames(host);
    expect(centralResults).toContain("Two Lines");
    expect(centralResults).toContain("Central Only");
    expect(centralResults).not.toContain("Victoria Only");

    await act(async () => {
      root.unmount();
    });
  });

  test("applies area and borough filters simultaneously, keeping only posts matching both", async () => {
    const combinedFilterPosts: Post[] = [
      {
        date: "2026-01-01",
        title: "Matches Both",
        slug: "matches-both",
        ratings: { nodes: [{ name: "8" }] },
        prices: { nodes: [{ name: "£15" }] },
        areas: { nodes: [{ name: "Soho" }] },
        boroughs: { nodes: [{ name: "Westminster" }] },
      },
      {
        date: "2026-01-01",
        title: "Matches Area Only",
        slug: "matches-area-only",
        ratings: { nodes: [{ name: "7" }] },
        prices: { nodes: [{ name: "£15" }] },
        areas: { nodes: [{ name: "Soho" }] },
        boroughs: { nodes: [{ name: "Camden" }] },
      },
      {
        date: "2026-01-01",
        title: "Matches Neither",
        slug: "matches-neither",
        ratings: { nodes: [{ name: "9" }] },
        prices: { nodes: [{ name: "£15" }] },
        areas: { nodes: [{ name: "Hackney" }] },
        boroughs: { nodes: [{ name: "Hackney" }] },
      },
    ];

    const { host, root } = createHost();

    await act(async () => {
      root.render(<BestValue posts={combinedFilterPosts} />);
    });
    await waitForRender();

    const showOptionsButton = Array.from(host.querySelectorAll("button")).find((button) =>
      button.textContent?.includes("Show all options / filters")
    ) as HTMLButtonElement;

    await act(async () => {
      showOptionsButton.click();
    });
    await waitForRender();

    const areaFilter = host.querySelector('select[name="area"]') as HTMLSelectElement;
    await act(async () => {
      areaFilter.value = "Soho";
      areaFilter.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await waitForRender();

    expect(getVenueNames(host)).toEqual(["Matches Both", "Matches Area Only"]);

    const boroughFilter = host.querySelector('select[name="borough"]') as HTMLSelectElement;
    await act(async () => {
      boroughFilter.value = "Westminster";
      boroughFilter.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await waitForRender();

    expect(getVenueNames(host)).toEqual(["Matches Both"]);

    await act(async () => {
      root.unmount();
    });
  });

  test("copies the shareable link to the clipboard when 'Copy shareable link' is clicked", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });

    const { host, root } = createHost();

    await act(async () => {
      root.render(<BestValue posts={posts} />);
    });
    await waitForRender();

    const showOptionsButton = Array.from(host.querySelectorAll("button")).find((button) =>
      button.textContent?.includes("Show all options / filters")
    ) as HTMLButtonElement;

    await act(async () => {
      showOptionsButton.click();
    });
    await waitForRender();

    const copyLinkButton = Array.from(host.querySelectorAll("button")).find((button) =>
      button.textContent?.includes("Copy shareable link")
    ) as HTMLButtonElement;

    await act(async () => {
      copyLinkButton.click();
      await Promise.resolve();
    });

    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(window.location.href);
    expect(copyLinkButton.textContent).toBe("Copied!");

    await act(async () => {
      vi.advanceTimersByTime(2000);
    });

    expect(copyLinkButton.textContent).toBe("Copy shareable link");

    await act(async () => {
      root.unmount();
    });

    vi.useRealTimers();
  });
});

describe("URL param initialisation", () => {
  test("pre-populates area filter from URL search params on first render", async () => {
    window.history.replaceState(null, "", "/?area=Soho");

    const { host, root } = createHost();
    await act(async () => {
      root.render(<BestValue posts={posts} />);
    });
    await waitForRender();

    expect(getVenueNames(host)).toEqual(["Cheap And Great"]);

    await act(async () => {
      root.unmount();
    });
  });

  test("pre-populates tubeLine filter from URL search params on first render", async () => {
    window.history.replaceState(null, "", "/?tubeLine=Northern");

    const { host, root } = createHost();
    await act(async () => {
      root.render(<BestValue posts={posts} />);
    });
    await waitForRender();

    expect(getVenueNames(host)).toEqual(["Pricey And Mediocre"]);

    await act(async () => {
      root.unmount();
    });
  });

  test("pre-populates borough filter from URL search params on first render", async () => {
    window.history.replaceState(null, "", "/?borough=Westminster");

    const { host, root } = createHost();
    await act(async () => {
      root.render(<BestValue posts={posts} />);
    });
    await waitForRender();

    expect(getVenueNames(host)).toEqual(["Cheap And Great"]);

    await act(async () => {
      root.unmount();
    });
  });
});
