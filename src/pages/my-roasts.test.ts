import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { afterEach, describe, expect, test, vi } from "vitest";

vi.mock("../components/header/HeaderAuth");

vi.mock("astro:assets", () => ({
  Image: Object.assign(
    (_result: unknown, props: { src: string; alt?: string }) =>
      `<img src="${props.src}" alt="${props.alt ?? ""}" />`,
    { isAstroComponentFactory: true }
  ),
}));

const selectMock = vi.fn();

vi.mock("../lib/db", () => ({
  db: {
    select: selectMock,
  },
}));

function makeSelectChain(result: unknown[]) {
  const whereResult = Object.assign(Promise.resolve(result), {
    limit: vi.fn().mockResolvedValue(result),
    orderBy: vi.fn().mockResolvedValue(result),
  });
  return {
    from: vi.fn().mockReturnThis(),
    where: vi.fn().mockReturnValue(whereResult),
  };
}

function makeLocals(clerkId: string | null) {
  return { auth: () => ({ userId: clerkId }) } as unknown as App.Locals;
}

afterEach(() => {
  selectMock.mockReset();
});

describe("my-roasts page", () => {
  test("redirects to /sign-in when the user is not authenticated", async () => {
    const container = await AstroContainer.create();
    const { default: Page } = await import("./my-roasts.astro");

    const result: unknown = await container.renderToString(Page, {
      locals: makeLocals(null),
      request: new Request("https://rdldn.co.uk/my-roasts"),
    });

    if (result instanceof Response) {
      expect(result.status).toBe(302);
      expect(result.headers.get("location")).toBe("/sign-in");
    } else {
      expect(result).toBe("");
    }
  });

  test("shows a friendly error message when the database query fails", async () => {
    selectMock.mockImplementation(() => {
      throw new Error("connection refused");
    });

    const container = await AstroContainer.create();
    const { default: Page } = await import("./my-roasts.astro");

    const html = await container.renderToString(Page, {
      locals: makeLocals("clerk_abc"),
      request: new Request("https://rdldn.co.uk/my-roasts"),
    });

    expect(html).toContain("Sorry, we couldn't load your list right now");
    expect(html).not.toContain("Mark a restaurant as visited");
  });

  test("shows empty-state copy when the user has no saved items or visits", async () => {
    selectMock.mockReturnValue(makeSelectChain([]));

    const container = await AstroContainer.create();
    const { default: Page } = await import("./my-roasts.astro");

    const html = await container.renderToString(Page, {
      locals: makeLocals("clerk_abc"),
      request: new Request("https://rdldn.co.uk/my-roasts"),
    });

    expect(html).toContain("You haven't saved any restaurants yet");
    expect(html).toContain("Mark a restaurant as visited to see it here");
  });

  test("renders saved wishlist items and rated visits for the authenticated user", async () => {
    selectMock
      .mockReturnValueOnce(makeSelectChain([{ id: "user-uuid" }]))
      .mockReturnValueOnce(
        makeSelectChain([
          {
            id: "item-1",
            postSlug: "the-ember-yard",
            postTitle: "The Ember Yard",
            postRating: "8.5",
          },
        ])
      )
      .mockReturnValueOnce(
        makeSelectChain([
          {
            id: "visit-1",
            postSlug: "the-ember-yard",
            postTitle: "The Ember Yard",
            userRating: "9.00",
          },
          {
            id: "visit-2",
            postSlug: "unrated-roast",
            postTitle: "Unrated Roast",
            userRating: null,
          },
        ])
      );

    const container = await AstroContainer.create();
    const { default: Page } = await import("./my-roasts.astro");

    const html = await container.renderToString(Page, {
      locals: makeLocals("clerk_abc"),
      request: new Request("https://rdldn.co.uk/my-roasts"),
    });

    expect(html).toContain("The Ember Yard");
    expect(html).toContain("Unrated Roast");
    expect(html).toContain("Rating: 8.5");
    expect(html).toContain('aria-label="Remove The Ember Yard from your list"');
    expect(html).not.toContain("You haven't saved any restaurants yet");
    expect(html).not.toContain("Mark a restaurant as visited to see it here");
  });
});
