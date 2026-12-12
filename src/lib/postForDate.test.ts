import { describe, expect, it } from "vitest";
import type { Post } from "../types";
import { postForDate } from "./postForDate";

function makePost(overrides: Partial<Post> = {}): Post {
  return {
    date: "2024-01-01",
    slug: "test-slug",
    title: "Test Post",
    featuredImage: { node: { sourceUrl: "https://example.com/test.jpg" } },
    ratings: { nodes: [{ name: "7" }] },
    ...overrides,
  } as Post;
}

describe("postForDate", () => {
  it("returns null when there are no eligible posts", () => {
    expect(postForDate(new Date("2024-06-01T00:00:00Z"), [])).toBeNull();
  });

  it("excludes posts missing a slug, image or a 0-10 rating", () => {
    const posts = [
      makePost({ slug: "no-rating", ratings: undefined }),
      makePost({ slug: "no-image", featuredImage: undefined }),
      makePost({ slug: undefined }),
      makePost({ slug: "out-of-range", ratings: { nodes: [{ name: "15" }] } }),
      makePost({ slug: "not-a-number", ratings: { nodes: [{ name: "n/a" }] } }),
    ];

    expect(postForDate(new Date("2024-06-01T00:00:00Z"), posts)).toBeNull();
  });

  it("is deterministic: the same date always picks the same post", () => {
    const posts = [makePost({ slug: "a" }), makePost({ slug: "b" }), makePost({ slug: "c" })];
    const date = new Date("2024-06-01T12:34:56Z");

    const first = postForDate(date, posts);
    const second = postForDate(new Date(date), posts);

    expect(first).toEqual(second);
  });

  it("picks different posts on different days when more than one is eligible", () => {
    const posts = [makePost({ slug: "a" }), makePost({ slug: "b" })];

    const day1 = postForDate(new Date("2024-06-01T00:00:00Z"), posts);
    const day2 = postForDate(new Date("2024-06-02T00:00:00Z"), posts);

    expect(day1?.slug).not.toBe(day2?.slug);
  });

  it("wraps the index when the day count exceeds the pool size", () => {
    const posts = [makePost({ slug: "a" }), makePost({ slug: "b" }), makePost({ slug: "c" })];

    const picked = postForDate(new Date("2024-06-01T00:00:00Z"), posts);
    const daysSinceEpoch = Math.floor(new Date("2024-06-01T00:00:00Z").getTime() / 86_400_000);
    const farFutureDate = new Date((daysSinceEpoch + posts.length * 1000) * 86_400_000);

    const pickedMuchLater = postForDate(farFutureDate, posts);

    expect(pickedMuchLater?.slug).toBe(picked?.slug);
  });

  it("returns the single eligible post regardless of date", () => {
    const posts = [makePost({ slug: "only" })];

    expect(postForDate(new Date("2024-06-01T00:00:00Z"), posts)?.slug).toBe("only");
    expect(postForDate(new Date("2030-01-01T00:00:00Z"), posts)?.slug).toBe("only");
  });
});
