import type { Post } from "../types";

const MS_PER_DAY = 86_400_000;

function isEligible(post: Post): boolean {
  const ratingName = post.ratings?.nodes?.[0]?.name;
  const imageUrl = post.featuredImage?.node?.sourceUrl;
  if (!post.slug || !ratingName || !imageUrl) return false;
  const rating = Number.parseFloat(ratingName);
  return !Number.isNaN(rating) && rating >= 0 && rating <= 10;
}

// Deterministic so every visitor gets the same daily post: eligible posts are sorted by slug
// for a stable order, then picked by day count modulo the pool size, so the same date always
// maps to the same post and the pick only changes as new posts are added.
export function postForDate(date: Date, posts: Post[]): Post | null {
  const eligible = posts.filter(isEligible).sort((a, b) => (a.slug ?? "").localeCompare(b.slug ?? ""));
  if (eligible.length === 0) return null;

  const daysSinceEpoch = Math.floor(date.getTime() / MS_PER_DAY);
  const index = ((daysSinceEpoch % eligible.length) + eligible.length) % eligible.length;
  return eligible[index];
}
