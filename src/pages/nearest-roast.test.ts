import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { afterEach, describe, expect, test, vi } from "vitest";

vi.mock("../lib/api", () => ({
  fetchGraphQL: vi.fn()
}));

vi.mock("astro:assets", () => ({
  Image: Object.assign(
    (_result: unknown, props: { src: string; alt?: string }) =>
      `<img src="${props.src}" alt="${props.alt ?? ""}" />`,
    { isAstroComponentFactory: true }
  )
}));

afterEach(() => {
  vi.clearAllMocks();
  vi.resetModules();
});

const createContainer = async () => AstroContainer.create();

describe("nearest-roast page", () => {
  test("renders the page and passes posts with valid locations and ratings to the component", async () => {
    const { fetchGraphQL } = await import("../lib/api");
    const fetchGraphQLMock = vi.mocked(fetchGraphQL);

    fetchGraphQLMock.mockImplementation(async (_query: string, variables: Record<string, unknown> = {}) => {
      if (!variables.after) {
        return {
          posts: {
            nodes: [
              {
                title: "Near Pub One",
                slug: "near-pub-one",
                location: { latitude: "51.500", longitude: "-0.100" },
                ratings: { nodes: [{ name: "4.8" }] },
                closedDowns: { nodes: [] }
              },
              {
                title: "Missing Location",
                slug: "missing-location",
                location: { latitude: "", longitude: "-0.120" },
                ratings: { nodes: [{ name: "3.1" }] },
                closedDowns: { nodes: [] }
              },
              {
                title: "Closed Pub",
                slug: "closed-pub",
                location: { latitude: "51.490", longitude: "-0.080" },
                ratings: { nodes: [{ name: "4.2" }] },
                closedDowns: { nodes: [{ name: "Closed" }] }
              }
            ],
            pageInfo: {
              hasNextPage: true,
              endCursor: "cursor-1"
            }
          }
        };
      }

      return {
        posts: {
          nodes: [
            {
              title: "Near Pub Two",
              slug: "near-pub-two",
              location: { latitude: "51.495", longitude: "-0.085" },
              ratings: { nodes: [{ name: "4.2" }] },
              closedDowns: { nodes: [] }
            }
          ],
          pageInfo: {
            hasNextPage: false,
            endCursor: null
          }
        }
      };
    });

    const container = await createContainer();
    const { default: Page } = await import("./nearest-roast.astro");
    const html = await container.renderToString(Page);

    expect(html).toContain("Nearest Roast");
    expect(html).toContain("closest great roast to you right now");

    expect(fetchGraphQLMock).toHaveBeenCalledWith(expect.anything(), { after: null });
    expect(fetchGraphQLMock).toHaveBeenCalledWith(expect.anything(), { after: "cursor-1" });
  });
});
