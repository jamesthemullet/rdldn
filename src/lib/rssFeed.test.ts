import { describe, expect, it } from "vitest";
import { buildFeedItems } from "./rssFeed";

describe("buildFeedItems", () => {
  it("maps a post to an item linking to its slug", () => {
    const [item] = buildFeedItems([
      { title: "The Ivy", slug: "the-ivy", date: "2026-12-01T12:00:00", excerpt: "<p>Gravy.</p>" },
    ]);
    expect(item).toEqual({
      title: "The Ivy",
      link: "/the-ivy/",
      pubDate: new Date("2026-12-01T12:00:00"),
      description: "Gravy.",
    });
  });

  it("strips tags and decodes WordPress entities in titles", () => {
    const [item] = buildFeedItems([
      { title: "<em>Fish</em> &amp; Chips at Bob&#8217;s", slug: "fish", date: "2026-01-01" },
    ]);
    expect(item.title).toBe("Fish & Chips at Bob\u2019s");
  });

  it("omits the description when there is no excerpt", () => {
    const [item] = buildFeedItems([{ title: "A", slug: "a", date: "2026-01-01" }]);
    expect(item).not.toHaveProperty("description");
  });

  it("skips posts without a slug, title or valid date", () => {
    const items = buildFeedItems([
      { title: "No slug", date: "2026-01-01" },
      { title: "", slug: "no-title", date: "2026-01-01" },
      { title: "Bad date", slug: "bad", date: "not a date" },
    ]);
    expect(items).toEqual([]);
  });

  it("sorts newest first", () => {
    const items = buildFeedItems([
      { title: "Old", slug: "old", date: "2025-01-01" },
      { title: "New", slug: "new", date: "2026-01-01" },
    ]);
    expect(items.map((i) => i.title)).toEqual(["New", "Old"]);
  });
});
