import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, test, vi } from "vitest";


vi.mock("astro:assets", () => ({
  Image: Object.assign(
    (_result: unknown, props: { src: string; alt?: string }) =>
      `<img src="${props.src}" alt="${props.alt ?? ""}" />`,
    { isAstroComponentFactory: true }
  )
}));


describe("header component", () => {
  test("renders core navigation, dropdown and script behaviour", async () => {
    const container = await AstroContainer.create();
    const { default: Header } = await import("./header.astro");
    const html = await container.renderToString(Header);

    expect(html).toContain('aria-label="Home"');
    expect(html).toContain("Roast Dinners in London");
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    expect(html).toMatch(/<h1 class="title"[^>]*>\s*<a href="\/"[^>]*>Roast Dinners in London<\/a>\s*<\/h1>/);
    expect(html).toContain('class="socials header-socials"');
    expect(html).toContain('id="nav-toggle"');

    expect(html).toContain('href="/league-of-roasts"');
    expect(html).toContain('href="/best-roast-lists"');
    expect(html).toContain('href="/maps"');
    expect(html).toContain('href="/nearest-roast"');
    expect(html).toContain('href="/to-do-list"');
    expect(html).toContain('href="/search"');
    expect(html).toContain('href="/archive"');
    expect(html).toContain('class="dropdown-toggle"');
    expect(html).toContain('href="/advertise-with-us"');
  });

  test("keeps the brand in the nav and renders a page-specific h1 on non-home routes", async () => {
    const container = await AstroContainer.create();
    const { default: Header } = await import("./header.astro");
    const html = await container.renderToString(Header, {
      props: { pageTitle: "Privacy Policy" },
      request: new Request("https://rdldn.co.uk/privacy-policy"),
    });

    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    expect(html).toMatch(/<h1 class="sr-only"[^>]*>\s*Privacy Policy\s*<\/h1>/);
    expect(html).toMatch(/<p class="title"[^>]*>\s*<a href="\/"[^>]*>Roast Dinners in London<\/a>\s*<\/p>/);
  });
});
