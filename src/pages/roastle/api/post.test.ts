import type { APIContext } from "astro";
import { beforeEach, describe, expect, test, vi } from "vitest";
import type { Post } from "../../../types";

vi.mock("../../../lib/getGamePosts", () => ({
  getGamePosts: vi.fn(),
}));

import { getGamePosts } from "../../../lib/getGamePosts";
import { GET } from "./post";

const validPost = (slug: string, rating: string) =>
  ({
    title: slug,
    slug,
    featuredImage: { node: { sourceUrl: `https://example.com/${slug}.jpg` } },
    ratings: { nodes: [{ name: rating }] },
  }) as unknown as Post;

describe("GET /roastle/api/post", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("returns today's deterministic post with a CDN cache header", async () => {
    vi.mocked(getGamePosts).mockResolvedValue([validPost("only-eligible", "7.5")]);

    const response = await GET({} as unknown as APIContext);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toContain("s-maxage=3600");
    expect(data).toEqual({
      title: "only-eligible",
      slug: "only-eligible",
      imageUrl: "https://example.com/only-eligible.jpg",
      rating: 7.5,
    });
  });

  test("returns a 404 that the CDN won't cache when no post is eligible", async () => {
    vi.mocked(getGamePosts).mockResolvedValue([
      { ...validPost("no-rating", "8"), ratings: undefined } as Post,
    ]);

    const response = await GET({} as unknown as APIContext);

    expect(response.status).toBe(404);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });

  test("returns a 502 that the CDN won't cache when WordPress fails", async () => {
    vi.mocked(getGamePosts).mockRejectedValue(new Error("GraphQL down"));

    const response = await GET({} as unknown as APIContext);

    expect(response.status).toBe(502);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });
});
