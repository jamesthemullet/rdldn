import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, test } from "vitest";

describe("newsletter component", () => {
  test("renders the Substack embed iframe", async () => {
    const container = await AstroContainer.create();
    const { default: Newsletter } = await import("./newsletter.astro");

    const html = await container.renderToString(Newsletter);

    expect(html).toContain('class="post-summary-block highlight-block substack-signup"');
    expect(html).toContain('src="https://rdldn.substack.com/embed"');
    expect(html).toContain('class="substack-signup-heading"');
    expect(html).toContain("Get new roast reviews direct to your inbox");
    expect(html).not.toContain("substack-signup--panel");
  });

  test("keeps the Substack embed in the panel variant", async () => {
    const container = await AstroContainer.create();
    const { default: Newsletter } = await import("./newsletter.astro");

    const html = await container.renderToString(Newsletter, { props: { variant: "panel" } });

    expect(html).toContain("substack-signup--panel");
    expect(html).toContain('src="https://rdldn.substack.com/embed"');
  });

  test.each([["default"], ["panel"]] as const)(
    "asks readers to support the site in the %s variant",
    async (variant) => {
      const container = await AstroContainer.create();
      const { default: Newsletter } = await import("./newsletter.astro");

      const html = await container.renderToString(Newsletter, { props: { variant } });

      expect(html).toContain('class="substack-support"');
      expect(html).toContain('href="https://rdldn.substack.com/subscribe"');
      expect(html.match(/substack-support"/g)).toHaveLength(1);
    },
  );
});
