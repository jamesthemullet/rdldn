import type { APIContext } from "astro";
import { describe, expect, test, vi } from "vitest";

vi.mock("../lib/api", () => ({
  fetchGraphQL: vi.fn().mockResolvedValue({
    posts: {
      nodes: [
        {
          title: "Bob&#8217;s &amp; Co",
          slug: "bobs-and-co",
          date: "2026-12-01T12:00:00",
          excerpt: "<p>Decent gravy.</p>",
        },
      ],
    },
  }),
}));

import { GET } from "./rss.xml";

const context = {
  site: new URL("https://rdldn.co.uk"),
  url: new URL("https://rdldn.co.uk/rss.xml"),
} as unknown as APIContext;

describe("GET /rss.xml", () => {
  test("returns a cached RSS feed of the latest posts", async () => {
    const response = await GET(context);
    const xml = await response.text();

    expect(response.headers.get("Content-Type")).toContain("xml");
    expect(response.headers.get("Cache-Control")).toBe(
      "s-maxage=3600, stale-while-revalidate=86400"
    );
    expect(xml).toContain("<title>Bob’s &amp; Co</title>");
    expect(xml).toContain("<link>https://rdldn.co.uk/bobs-and-co/</link>");
    expect(xml).toContain("<description>Decent gravy.</description>");
    expect(xml).toContain("<language>en-gb</language>");
  });
});
