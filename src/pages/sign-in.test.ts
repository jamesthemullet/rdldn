import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, test, vi } from "vitest";

vi.mock("../components/header/HeaderAuth");

vi.mock("astro:assets", () => ({
  Image: Object.assign(
    (_result: unknown, props: { src: string; alt?: string }) =>
      `<img src="${props.src}" alt="${props.alt ?? ""}" />`,
    { isAstroComponentFactory: true }
  )
}));

const signInRender = vi.fn(() => "clerk-sign-in-widget");

vi.mock("@clerk/astro/components", () => ({
  SignIn: Object.assign(signInRender, { isAstroComponentFactory: true }),
}));

describe("sign-in page", () => {
  test("renders the Clerk sign-in widget inside the sign-in container", async () => {
    const container = await AstroContainer.create();
    const { default: Page } = await import("./sign-in.astro");
    const html = await container.renderToString(Page);

    expect(html).toContain("Sign In");
    expect(html).toContain('class="sign-in-container"');
    expect(signInRender).toHaveBeenCalled();
  });
});
