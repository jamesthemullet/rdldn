import { describe, expect, test } from "vitest";
import { buildRatingBadgeEmbed, buildRatingBadgeSvg } from "./ratingBadge";

describe("buildRatingBadgeSvg", () => {
  test("renders the venue's rating out of 10, without stars", () => {
    const svg = buildRatingBadgeSvg({ title: "The Pub", rating: "8.4" });

    expect(svg).toContain("<svg");
    expect(svg).toContain("As rated on Roast Dinners In London —");
    expect(svg).toContain("8.4/10");
    expect(svg).not.toContain("★");
  });

  test("falls back to a plain call-to-action when there is no rating yet", () => {
    const svg = buildRatingBadgeSvg({ title: "The Pub", rating: null });

    expect(svg).toContain("Read reviews on Roast Dinners In London");
    expect(svg).not.toContain("/10");
  });

  test("XML-escapes special characters in the rating value", () => {
    const svg = buildRatingBadgeSvg({ title: "The Pub", rating: "8 & 9" });

    expect(svg).toContain("8 &amp; 9/10");
    expect(svg).not.toMatch(/[^&]&(?!amp;|lt;|gt;|quot;|apos;)/);
  });

  test("decodes HTML entities so the aria-label reads naturally", () => {
    const svg = buildRatingBadgeSvg({ title: "The Pub", rating: "8.4" });

    expect(svg).toContain('aria-label="As rated on Roast Dinners In London — 8.4/10"');
  });

  test("widens the badge as the rendered text grows longer", () => {
    const widthOf = (svg: string) => Number(svg.match(/width="(\d+)"/)?.[1]);

    const noRating = buildRatingBadgeSvg({ title: "The Pub", rating: null });
    const withRating = buildRatingBadgeSvg({ title: "The Pub", rating: "8.4" });

    expect(widthOf(withRating)).toBeGreaterThan(widthOf(noRating));
  });
});

describe("buildRatingBadgeEmbed", () => {
  test("links the badge image to the venue's review", () => {
    expect(buildRatingBadgeEmbed({ slug: "the-pub", rating: "8.4" })).toBe(
      '<a href="https://rdldn.co.uk/the-pub/"><img src="https://rdldn.co.uk/api/badge/the-pub.svg" alt="Rated 8.4/10 on Roast Dinners In London" height="54" style="width:auto;height:54px"></a>'
    );
  });

  test("escapes the rating so it cannot break out of the alt attribute", () => {
    expect(buildRatingBadgeEmbed({ slug: "the-pub", rating: '8" onload="x' })).toContain(
      'alt="Rated 8&quot; onload=&quot;x/10 on Roast Dinners In London"'
    );
  });
});
