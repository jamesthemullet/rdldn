import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, test } from "vitest";

describe("visit-button component", () => {
  test("renders the sign-in link by default when postRating is omitted", async () => {
    const container = await AstroContainer.create();
    const { default: VisitButton } = await import("./visit-button.astro");

    const html = await container.renderToString(VisitButton, {
      props: {
        postSlug: "the-anchor",
        postTitle: "The Anchor"
      }
    });

    expect(html).toContain("Sign in to log a visit");
    expect(html).toContain('x-data="visitButton(');
    expect(html).toContain("&quot;postRating&quot;:null");
  });

  test("hides the sign-in link when hideSignIn is true and passes through postRating", async () => {
    const container = await AstroContainer.create();
    const { default: VisitButton } = await import("./visit-button.astro");

    const html = await container.renderToString(VisitButton, {
      props: {
        postSlug: "the-anchor",
        postTitle: "The Anchor",
        postRating: "4.5",
        hideSignIn: true
      }
    });

    expect(html).not.toContain("Sign in to log a visit");
    expect(html).toContain("&quot;postRating&quot;:&quot;4.5&quot;");
  });
});
