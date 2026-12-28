import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, test, vi } from "vitest";

const mockPage = {
  pageId: "12933",
  title: "Best Roast Dinners On The Northern Line",
  content: "<p>Northern intro</p>",
  comments: { nodes: [] },
  seo: {
    opengraphDescription: "Northern description",
    opengraphImage: { sourceUrl: "https://example.com/northern-og.jpg" }
  },
  featuredImage: { node: { sourceUrl: "https://example.com/northern.jpg" } }
};

const mockRoastPosts = [
  {
    title: "Northern Roast",
    slug: "northern-roast",
    tubeStations: { nodes: [{ name: "Golder's Green" }] },
    ratings: { nodes: [{ name: "8.7" }] },
    closedDowns: { nodes: [] }
  },
  {
    title: "Not On Northern",
    slug: "not-on-northern",
    tubeStations: { nodes: [{ name: "Not On Northern" }] },
    ratings: { nodes: [{ name: "9.0" }] },
    closedDowns: { nodes: [] }
  }
];


vi.mock("../lib/getSinglePageData", () => ({
  getSinglePageData: vi.fn(async () => mockPage)
}));

vi.mock("../lib/getTubeLineRoastPosts", () => ({
  getTubeLineRoastPosts: vi.fn(async () => mockRoastPosts)
}));

vi.mock("astro:assets", () => ({
  Image: (() => {
    const ImageComponent = (_result: unknown, props: { src: string; alt?: string }) =>
      `<img src="${props.src}" alt="${props.alt ?? ""}" />`;
    const AstroImageComponent = ImageComponent as typeof ImageComponent & {
      isAstroComponentFactory: boolean;
    };
    AstroImageComponent.isAstroComponentFactory = true;
    return AstroImageComponent;
  })()
}));

describe("best-roast-dinners-on-the-northern-line page", () => {
  test("renders Northern line content and station-matched post", async () => {
    const container = await AstroContainer.create();
    const { default: Page } = await import("./best-roast-dinners-on-the-northern-line.astro");
    const html = await container.renderToString(Page);

    expect(html).toContain("Best Roast Dinners On The Northern Line");
    expect(html).toContain("Roast Dinners On The Northern Line");
    expect(html).toContain("Edgware Branch");
    expect(html).toContain("Battersea Branch");
    expect(html).toContain("Northern Roast");
    expect(html).not.toContain("Not On Northern");
    expect(html).toContain("Any comments?");
  });
});
