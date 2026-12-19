import type { APIContext } from "astro";
import { describe, expect, test, vi } from "vitest";

vi.mock("../../../lib/api", () => ({
  fetchGraphQL: vi.fn(),
}));

import { fetchGraphQL } from "../../../lib/api";
import { GET } from "./[slug].svg";

function makeContext(slug: string | undefined): APIContext {
  return { params: { slug } } as unknown as APIContext;
}

describe("GET /api/badge/[slug].svg", () => {
  test("returns 400 when slug is missing", async () => {
    const response = await GET(makeContext(undefined));
    expect(response.status).toBe(400);
  });

  test("returns 404 when no post matches the slug", async () => {
    vi.mocked(fetchGraphQL).mockResolvedValue({ post: null });
    const response = await GET(makeContext("missing-pub"));
    expect(response.status).toBe(404);
  });

  test("renders an SVG badge with the venue's rating", async () => {
    vi.mocked(fetchGraphQL).mockResolvedValue({
      post: { title: "The Pub", ratings: { nodes: [{ name: "8.4" }] } },
    });

    const response = await GET(makeContext("the-pub"));
    const svg = await response.text();

    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("image/svg+xml");
    expect(response.headers.get("Cache-Control")).toBe("public, s-maxage=3600, stale-while-revalidate=86400");
    expect(svg).toContain("<svg");
    expect(svg).toContain("8.4/10 ★");
  });

  test("renders without a rating when the venue has none yet", async () => {
    vi.mocked(fetchGraphQL).mockResolvedValue({
      post: { title: "The Pub", ratings: { nodes: [] } },
    });

    const response = await GET(makeContext("the-pub"));
    const svg = await response.text();

    expect(response.status).toBe(200);
    expect(svg).toContain("Read reviews on Roast Dinners In London");
  });
});
