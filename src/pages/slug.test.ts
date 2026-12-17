import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { afterEach, describe, expect, test, vi } from "vitest";
import { resetGraphQLRequestCache } from "../lib/api";
import { resetGetAllRoastDinnerPostsCache } from "../lib/getAllRoastDinnerPosts";


vi.mock("astro:assets", () => ({
  Image: (() => {
    type AstroImageComponent = ((
      _result: unknown,
      props: { src: string; alt?: string }
    ) => string) & { isAstroComponentFactory: boolean };

    const ImageComponent: AstroImageComponent = (_result: unknown, props: { src: string; alt?: string }) =>
      `<img src="${props.src}" alt="${props.alt ?? ""}" />`;
    ImageComponent.isAstroComponentFactory = true;
    return ImageComponent;
  })()
}));

const makeResponse = (data: unknown) => ({
  ok: true,
  json: async () => ({ data })
});

afterEach(() => {
  resetGraphQLRequestCache();
  resetGetAllRoastDinnerPostsCache();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("[slug] getStaticPaths", () => {
  test("returns combined post and page paths", async () => {
    const fetchMock = vi.fn().mockImplementation(async (_url, init) => {
      const body = JSON.parse(String(init?.body));

      if (body.query.includes("query AllSlugs")) {
        return makeResponse({
          posts: {
            nodes: [{ slug: "post-1", modified: "2026-01-02T03:04:05", commentCount: 3 }],
            pageInfo: { hasNextPage: false, endCursor: null }
          }
        });
      }

      return makeResponse({
        pages: {
          nodes: [{ slug: "page-1", modified: "2026-02-03T04:05:06", commentCount: null }],
          pageInfo: { hasNextPage: false, endCursor: null }
        }
      });
    });

    vi.stubGlobal("fetch", fetchMock);

    const { getStaticPaths } = await import("./[slug].astro");
    const paths = await getStaticPaths();

    const year = new Date().getFullYear();

    expect(paths).toHaveLength(2);
    expect(paths).toEqual([
      {
        params: { slug: "post-1" },
        props: { contentType: "post" },
        cacheKey: `${year}:2026-01-02T03:04:05:3`
      },
      {
        params: { slug: "page-1" },
        props: { contentType: "page" },
        cacheKey: `${year}:2026-02-03T04:05:06:0`
      }
    ]);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  test("paginates posts and pages", async () => {
    const fetchMock = vi.fn().mockImplementation(async (_url, init) => {
      const body = JSON.parse(String(init?.body));

      if (body.query.includes("query AllSlugs")) {
        if (body.variables.after === null) {
          return makeResponse({
            posts: {
              nodes: [{ slug: "post-1" }],
              pageInfo: { hasNextPage: true, endCursor: "cursor-post" }
            }
          });
        }

        return makeResponse({
          posts: {
            nodes: [{ slug: "post-2" }],
            pageInfo: { hasNextPage: false, endCursor: null }
          }
        });
      }

      if (body.variables.after === null) {
        return makeResponse({
          pages: {
            nodes: [{ slug: "page-1" }],
            pageInfo: { hasNextPage: true, endCursor: "cursor-page" }
          }
        });
      }

      return makeResponse({
        pages: {
          nodes: [{ slug: "page-2" }],
          pageInfo: { hasNextPage: false, endCursor: null }
        }
      });
    });

    vi.stubGlobal("fetch", fetchMock);

    const { getStaticPaths } = await import("./[slug].astro");
    const paths = await getStaticPaths();

    expect(paths).toHaveLength(4);
    expect(paths).toEqual([
      { params: { slug: "post-1" }, props: { contentType: "post" }, cacheKey: expect.any(String) },
      { params: { slug: "post-2" }, props: { contentType: "post" }, cacheKey: expect.any(String) },
      { params: { slug: "page-1" }, props: { contentType: "page" }, cacheKey: expect.any(String) },
      { params: { slug: "page-2" }, props: { contentType: "page" }, cacheKey: expect.any(String) }
    ]);
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  test("handles non-array posts nodes", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => { });
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(makeResponse({
        posts: {
          nodes: null,
          pageInfo: { hasNextPage: false, endCursor: null }
        }
      }))
      .mockResolvedValueOnce(makeResponse({
        pages: {
          nodes: [],
          pageInfo: { hasNextPage: false, endCursor: null }
        }
      }));

    vi.stubGlobal("fetch", fetchMock);

    const { getStaticPaths } = await import("./[slug].astro");
    const paths = await getStaticPaths();

    expect(paths).toHaveLength(0);
    expect(warnSpy).toHaveBeenCalled();
  });
});

describe("[slug] render", () => {
  test("renders re-reviewed message and year in price label", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-27T00:00:00.000Z"));

    const fetchMock = vi.fn().mockImplementation(async (_url, init) => {
      const body = JSON.parse(String(init?.body));
      if (body.query.includes("GetAllPosts")) {
        return makeResponse({ posts: { nodes: [], pageInfo: { hasNextPage: false, endCursor: null } } });
      }
      return makeResponse({
      post: {
        postId: "1",
        date: "2025-02-02",
        content: "<p>Review content</p>",
        title: "Test Roast",
        featuredImage: { node: { sourceUrl: "https://example.com/img.jpg" } },
        seo: {
          opengraphDescription: "Desc",
          opengraphImage: { sourceUrl: "https://example.com/og.jpg" }
        },
        areas: { nodes: [{ name: "Central" }] },
        boroughs: { nodes: [{ name: "Camden" }] },
        tubeStations: { nodes: [{ name: "Bank" }] },
        tubeLines: { nodes: [{ name: "Central" }] },
        prices: { nodes: [{ name: "£20" }] },
        ratings: { nodes: [{ name: "8.5" }] },
        yearsOfVisit: { nodes: [{ name: "2024" }] },
        typesOfPost: { nodes: [{ name: "Roast Dinner" }] },
        closedDowns: { nodes: [{ name: "re-reviewed-2024" }] },
        nSFWs: { nodes: [] },
        highlights: { loved: "Yorkies", loathed: "None" },
        comments: { nodes: [] }
      }
    });
    });

    vi.stubGlobal("fetch", fetchMock);

    const container = await AstroContainer.create();
    const { default: Page } = await import("./[slug].astro");
    const html = await container.renderToString(Page, {
      params: { slug: "test-roast" },
      props: { contentType: "post" },
      request: new Request("https://rdldn.co.uk/test-roast")
    });

    expect(html).toContain("Re-reviewed: 2024");
    expect(html).toMatch(/Price Paid \(in 2024\)<\/dt>\s*<dd[^>]*>\s*£20/);
    expect(html).toMatch(/Year of Visit<\/dt>\s*<dd[^>]*>2024/);
    expect(html).toContain('class="rating-value">8.5<');
    expect(html).toContain("substack-signup--panel");
    expect(html).not.toContain("Go Yourself:");
  });

  test("omits year in price label for current year", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-27T00:00:00.000Z"));

    const fetchMock = vi.fn().mockImplementation(async (_url, init) => {
      const body = JSON.parse(String(init?.body));
      if (body.query.includes("GetAllPosts")) {
        return makeResponse({ posts: { nodes: [], pageInfo: { hasNextPage: false, endCursor: null } } });
      }
      return makeResponse({
      post: {
        postId: "2",
        date: "2026-01-01",
        content: "<p>Another review</p>",
        title: "Current Roast",
        featuredImage: { node: { sourceUrl: "https://example.com/img2.jpg" } },
        seo: {
          opengraphDescription: "Desc",
          opengraphImage: { sourceUrl: "https://example.com/og2.jpg" }
        },
        areas: { nodes: [{ name: "West" }] },
        boroughs: { nodes: [{ name: "Hackney" }] },
        tubeStations: { nodes: [{ name: "Aldgate" }] },
        tubeLines: { nodes: [{ name: "Circle" }] },
        prices: { nodes: [{ name: "£25" }] },
        ratings: { nodes: [{ name: "7.0" }] },
        yearsOfVisit: { nodes: [{ name: "2026" }] },
        typesOfPost: { nodes: [{ name: "Roast Dinner" }] },
        closedDowns: { nodes: [{ name: "newowners" }] },
        nSFWs: { nodes: [] },
        highlights: { loved: "Gravy", loathed: "None" },
        comments: { nodes: [] }
      }
    });
    });

    vi.stubGlobal("fetch", fetchMock);

    const container = await AstroContainer.create();
    const { default: Page } = await import("./[slug].astro");
    const html = await container.renderToString(Page, {
      params: { slug: "current-roast" },
      props: { contentType: "post" },
      request: new Request("https://rdldn.co.uk/current-roast")
    });

    expect(html).toContain("Under New Owners");
    expect(html).toMatch(/Price Paid<\/dt>\s*<dd[^>]*>\s*£25/);
    expect(html).not.toContain("(in 2026)");
  });

  test("includes priceRange and address in the Review JSON-LD", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-27T00:00:00.000Z"));

    const fetchMock = vi.fn().mockImplementation(async (_url, init) => {
      const body = JSON.parse(String(init?.body));
      if (body.query.includes("GetAllPosts")) {
        return makeResponse({ posts: { nodes: [], pageInfo: { hasNextPage: false, endCursor: null } } });
      }
      return makeResponse({
        post: {
          postId: "5",
          date: "2025-03-03",
          content: "<p>Review content</p>",
          title: "JSON-LD Roast",
          featuredImage: { node: { sourceUrl: "https://example.com/img5.jpg" } },
          seo: {
            opengraphDescription: "Desc",
            opengraphImage: { sourceUrl: "https://example.com/og5.jpg" }
          },
          areas: { nodes: [{ name: "North" }] },
          boroughs: { nodes: [{ name: "Islington" }] },
          tubeStations: { nodes: [{ name: "Angel" }] },
          tubeLines: { nodes: [{ name: "Northern" }] },
          prices: { nodes: [{ name: "£20" }] },
          ratings: { nodes: [{ name: "8.0" }] },
          yearsOfVisit: { nodes: [{ name: "2025" }] },
          typesOfPost: { nodes: [{ name: "Roast Dinner" }] },
          closedDowns: { nodes: [] },
          nSFWs: { nodes: [] },
          highlights: { loved: "Yorkies", loathed: "None" },
          comments: { nodes: [] }
        }
      });
    });

    vi.stubGlobal("fetch", fetchMock);

    const container = await AstroContainer.create();
    const { default: Page } = await import("./[slug].astro");
    const html = await container.renderToString(Page, {
      params: { slug: "json-ld-roast" },
      props: { contentType: "post" },
      request: new Request("https://rdldn.co.uk/json-ld-roast")
    });

    const jsonLdMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    expect(jsonLdMatch).not.toBeNull();
    const jsonLd = JSON.parse(jsonLdMatch?.[1] ?? "{}");

    expect(jsonLd.itemReviewed).toMatchObject({
      "@type": "Restaurant",
      name: "JSON-LD Roast",
      priceRange: "£20",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Islington",
        addressRegion: "London"
      }
    });
  });

  test("uses today's estimated price as priceRange for an older visit", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-27T00:00:00.000Z"));

    const fetchMock = vi.fn().mockImplementation(async (_url, init) => {
      const body = JSON.parse(String(init?.body));
      if (body.query.includes("GetAllPosts")) {
        return makeResponse({
          posts: {
            nodes: [
              { yearsOfVisit: { nodes: [{ name: "2021" }] }, prices: { nodes: [{ name: "£16" }] } },
              { yearsOfVisit: { nodes: [{ name: "2025" }] }, prices: { nodes: [{ name: "£20" }] } }
            ],
            pageInfo: { hasNextPage: false, endCursor: null }
          }
        });
      }
      return makeResponse({
        post: {
          postId: "6",
          date: "2021-03-03",
          content: "<p>Review content</p>",
          title: "Old Roast",
          featuredImage: { node: { sourceUrl: "https://example.com/img6.jpg" } },
          seo: {
            opengraphDescription: "Desc",
            opengraphImage: { sourceUrl: "https://example.com/og6.jpg" }
          },
          areas: { nodes: [{ name: "North" }] },
          boroughs: { nodes: [{ name: "Islington" }] },
          tubeStations: { nodes: [{ name: "Angel" }] },
          tubeLines: { nodes: [{ name: "Northern" }] },
          prices: { nodes: [{ name: "£16" }] },
          ratings: { nodes: [{ name: "7.0" }] },
          yearsOfVisit: { nodes: [{ name: "2021" }] },
          typesOfPost: { nodes: [{ name: "Roast Dinner" }] },
          closedDowns: { nodes: [] },
          nSFWs: { nodes: [] },
          highlights: { loved: "Yorkies", loathed: "None" },
          comments: { nodes: [] }
        }
      });
    });

    vi.stubGlobal("fetch", fetchMock);

    const container = await AstroContainer.create();
    const { default: Page } = await import("./[slug].astro");
    const html = await container.renderToString(Page, {
      params: { slug: "old-roast" },
      props: { contentType: "post" },
      request: new Request("https://rdldn.co.uk/old-roast")
    });

    const jsonLdMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    expect(jsonLdMatch).not.toBeNull();
    const jsonLd = JSON.parse(jsonLdMatch?.[1] ?? "{}");

    expect(jsonLd.itemReviewed.priceRange).toBe("£20.00");
  });

  test("renders NSFW warning with reasons", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-27T00:00:00.000Z"));

    const fetchMock = vi.fn().mockImplementation(async (_url, init) => {
      const body = JSON.parse(String(init?.body));
      if (body.query.includes("GetAllPosts")) {
        return makeResponse({ posts: { nodes: [], pageInfo: { hasNextPage: false, endCursor: null } } });
      }
      return makeResponse({
      post: {
        postId: "3",
        date: "2025-12-12",
        content: "<p>Spicy review</p>",
        title: "Naughty Roast",
        featuredImage: { node: { sourceUrl: "https://example.com/img3.jpg" } },
        seo: {
          opengraphDescription: "Desc",
          opengraphImage: { sourceUrl: "https://example.com/og3.jpg" }
        },
        areas: { nodes: [{ name: "North" }] },
        boroughs: { nodes: [{ name: "Islington" }] },
        tubeStations: { nodes: [{ name: "Angel" }] },
        tubeLines: { nodes: [{ name: "Northern" }] },
        prices: { nodes: [{ name: "£30" }] },
        ratings: { nodes: [{ name: "6.5" }] },
        yearsOfVisit: { nodes: [{ name: "2025" }] },
        typesOfPost: { nodes: [{ name: "Roast Dinner" }] },
        closedDowns: { nodes: [] },
        nSFWs: { nodes: [{ name: "sweary" }, { name: "rude" }] },
        highlights: { loved: "Roasties", loathed: "None" },
        comments: { nodes: [] }
      }
    });
    });

    vi.stubGlobal("fetch", fetchMock);

    const container = await AstroContainer.create();
    const { default: Page } = await import("./[slug].astro");
    const html = await container.renderToString(Page, {
      params: { slug: "naughty-roast" },
      props: { contentType: "post" },
      request: new Request("https://rdldn.co.uk/naughty-roast")
    });

    expect(html).toMatch(/NSFW: Warning - this review may not be safe for work due to\s*sweary, rude\./);
  });

  test("uses logo3 fallback when no featured image", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-27T00:00:00.000Z"));

    const fetchMock = vi.fn().mockImplementation(async (_url, init) => {
      const body = JSON.parse(String(init?.body));
      if (body.query.includes("GetAllPosts")) {
        return makeResponse({ posts: { nodes: [], pageInfo: { hasNextPage: false, endCursor: null } } });
      }
      return makeResponse({
      post: {
        postId: "4",
        date: "2025-11-11",
        content: "<p>No image review</p>",
        title: "Logo Roast",
        featuredImage: null,
        seo: {
          opengraphDescription: "Desc",
          opengraphImage: { sourceUrl: "https://example.com/og4.jpg" }
        },
        areas: { nodes: [{ name: "East" }] },
        boroughs: { nodes: [{ name: "Hackney" }] },
        tubeStations: { nodes: [{ name: "Bethnal Green" }] },
        tubeLines: { nodes: [{ name: "Central" }] },
        prices: { nodes: [{ name: "£18" }] },
        ratings: { nodes: [{ name: "7.5" }] },
        yearsOfVisit: { nodes: [{ name: "2025" }] },
        typesOfPost: { nodes: [{ name: "Roast Dinner" }] },
        closedDowns: { nodes: [] },
        nSFWs: { nodes: [] },
        highlights: { loved: "Roasties", loathed: "None" },
        comments: { nodes: [] }
      }
    });
    });

    vi.stubGlobal("fetch", fetchMock);

    const container = await AstroContainer.create();
    const { default: Page } = await import("./[slug].astro");
    const html = await container.renderToString(Page, {
      params: { slug: "logo-roast" },
      props: { contentType: "post" },
      request: new Request("https://rdldn.co.uk/logo-roast")
    });

    expect(html).toMatch(/logo-3\.png/);
  });

  test("breaks list posts up with signup prompts and local links", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-27T00:00:00.000Z"));

    const entries = Array.from(
      { length: 10 },
      (_, i) =>
        `<h2 class="wp-block-heading">${10 - i}. Pub ${10 - i}</h2><p><a href="https://blog.rdldn.co.uk/pub-${10 - i}/">Pub</a></p>`
    ).join("");

    const fetchMock = vi.fn().mockImplementation(async (_url, init) => {
      const body = JSON.parse(String(init?.body));
      if (body.query.includes("GetAllPosts")) {
        return makeResponse({ posts: { nodes: [], pageInfo: { hasNextPage: false, endCursor: null } } });
      }
      return makeResponse({
        post: {
          postId: "7",
          date: "2025-11-12",
          content: `<p>Intro</p>${entries}`,
          title: "10 Best Roast Dinners",
          featuredImage: { node: { sourceUrl: "https://example.com/img.jpg" } },
          seo: { opengraphDescription: "Desc", opengraphImage: { sourceUrl: "https://example.com/og.jpg" } },
          typesOfPost: { nodes: [{ name: "Best Of" }] },
          closedDowns: { nodes: [] },
          nSFWs: { nodes: [] },
          comments: { nodes: [] }
        }
      });
    });

    vi.stubGlobal("fetch", fetchMock);

    const container = await AstroContainer.create();
    const { default: Page } = await import("./[slug].astro");
    const html = await container.renderToString(Page, {
      params: { slug: "10-best-roast-dinners" },
      props: { contentType: "post" },
      request: new Request("https://rdldn.co.uk/10-best-roast-dinners")
    });

    const newsletterAt = html.indexOf("substack-signup--panel");
    const followAt = html.indexOf("Enjoying this? Follow Lord Gravy");

    expect(newsletterAt).toBeGreaterThan(html.indexOf("7. Pub 7"));
    expect(newsletterAt).toBeLessThan(html.indexOf("6. Pub 6"));
    expect(followAt).toBeGreaterThan(html.indexOf("4. Pub 4"));
    expect(followAt).toBeLessThan(html.indexOf("3. Pub 3"));
    expect(html.match(/substack-signup--panel/g)).toHaveLength(1);
    expect(html).toContain('href="/pub-10/"');
    expect(html).not.toContain("blog.rdldn.co.uk/pub-");
    expect(html).toContain("Find your next roast:");
    expect(html).toContain("Any comments?");
    expect(html).not.toContain("Skip The Nonsense");
  });

  test("renders page content for contentType page", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-27T00:00:00.000Z"));

    const fetchMock = vi.fn().mockImplementation(async (_url, init) => {
      const body = JSON.parse(String(init?.body));
      if (body.query.includes("GetAllPosts")) {
        return makeResponse({ posts: { nodes: [], pageInfo: { hasNextPage: false, endCursor: null } } });
      }
      return makeResponse({
      page: {
        pageId: "99",
        date: "2025-05-05",
        content: "<p>About content</p>",
        title: "About Page",
        featuredImage: { node: { sourceUrl: "https://example.com/page.jpg" } },
        seo: {
          opengraphDescription: "Desc",
          opengraphImage: { sourceUrl: "https://example.com/og-page.jpg" }
        },
        comments: { nodes: [] }
      }
    });
    });

    vi.stubGlobal("fetch", fetchMock);

    const container = await AstroContainer.create();
    const { default: Page } = await import("./[slug].astro");
    const html = await container.renderToString(Page, {
      params: { slug: "about" },
      props: { contentType: "page" },
      request: new Request("https://rdldn.co.uk/about")
    });

    expect(html).toContain("About Page");
    expect(html).toContain("Any comments?");
    expect(html).not.toContain("Skip The Nonsense");
    expect(html).not.toContain("Summary:");
  });

  test("redirects to 404 when post is missing", async () => {
    const fetchMock = vi.fn().mockImplementation(async (_url, init) => {
      const body = JSON.parse(String(init?.body));
      if (body.query.includes("GetAllPosts")) {
        return makeResponse({ posts: { nodes: [], pageInfo: { hasNextPage: false, endCursor: null } } });
      }
      return makeResponse({ post: null });
    });

    vi.stubGlobal("fetch", fetchMock);

    const container = await AstroContainer.create();
    const { default: Page } = await import("./[slug].astro");
    const result: unknown = await container.renderToString(Page, {
      params: { slug: "missing-post" },
      props: { contentType: "post" },
      request: new Request("https://rdldn.co.uk/missing-post")
    });

    if (result instanceof Response) {
      expect(result.status).toBe(302);
      expect(result.headers.get("location")).toBe("/404");
    } else {
      expect(result).toBe("");
    }
  });

  test.each([
    ["closeddown", "Closed Down"],
    ["tempclosed", "Temporarily Closed"],
    ["newmanagement", "Under New Management"],
    ["popupmoved", "Popup Now Trading Elsewhere"],
    ["popupstopped", "Popup Stopped Trading"],
    ["unknown-status", "Closed Down"],
  ])('renders closed status label for closedDownId "%s"', async (closedDownId, expectedLabel) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-27T00:00:00.000Z"));

    const fetchMock = vi.fn().mockImplementation(async (_url, init) => {
      const body = JSON.parse(String(init?.body));
      if (body.query.includes("GetAllPosts")) {
        return makeResponse({ posts: { nodes: [], pageInfo: { hasNextPage: false, endCursor: null } } });
      }
      return makeResponse({
        post: {
          postId: "200",
          date: "2025-06-01",
          content: "<p>Review</p>",
          title: "Status Venue",
          featuredImage: { node: { sourceUrl: "https://example.com/img.jpg" } },
          seo: { opengraphDescription: "Desc", opengraphImage: { sourceUrl: "https://example.com/og.jpg" } },
          areas: { nodes: [{ name: "East" }] },
          boroughs: { nodes: [{ name: "Hackney" }] },
          tubeStations: { nodes: [{ name: "Bethnal Green" }] },
          tubeLines: { nodes: [{ name: "Central" }] },
          prices: { nodes: [{ name: "£20" }] },
          ratings: { nodes: [{ name: "7" }] },
          yearsOfVisit: { nodes: [{ name: "2025" }] },
          typesOfPost: { nodes: [{ name: "Roast Dinner" }] },
          closedDowns: { nodes: [{ name: closedDownId }] },
          nSFWs: { nodes: [] },
          highlights: { loved: "Gravy", loathed: "Nothing" },
          comments: { nodes: [] }
        }
      });
    });

    vi.stubGlobal("fetch", fetchMock);

    const container = await AstroContainer.create();
    const { default: Page } = await import("./[slug].astro");
    const html = await container.renderToString(Page, {
      params: { slug: "status-venue" },
      props: { contentType: "post" },
      request: new Request("https://rdldn.co.uk/status-venue")
    });

    expect(html).toContain(expectedLabel);
  });
});
