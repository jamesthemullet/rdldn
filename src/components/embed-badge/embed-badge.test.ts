import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, test } from "vitest";

describe("embed-badge component", () => {
  test("shows a badge preview and the escaped embed code for the venue", async () => {
    const container = await AstroContainer.create();
    const { default: EmbedBadge } = await import("./embed-badge.astro");

    const html = await container.renderToString(EmbedBadge, {
      props: { slug: "the-anchor", rating: "8.5" },
    });

    expect(html).toContain('src="/api/badge/the-anchor.svg"');
    expect(html).toContain("Copy code");
    expect(html).toContain("&lt;a href=");
    expect(html).toContain("https://rdldn.co.uk/the-anchor/");
    expect(html).toContain("https://rdldn.co.uk/api/badge/the-anchor.svg");
  });
});
