import type { APIContext } from "astro";
import { fetchGraphQL } from "../../../lib/api";
import POST_RATING_BY_SLUG_QUERY from "../../../lib/queries/postRatingBySlug";
import { buildRatingBadgeSvg, type RatingBadgePost } from "../../../lib/ratingBadge";

export const prerender = false;

export async function GET(context: APIContext): Promise<Response> {
  const { slug } = context.params;

  if (!slug) {
    return new Response(JSON.stringify({ error: "Missing slug" }), { status: 400 });
  }

  const data = await fetchGraphQL<{ post: { title?: string; ratings?: { nodes: { name: string }[] } } | null }>(
    POST_RATING_BY_SLUG_QUERY(slug)
  );

  if (!data.post) {
    return new Response(JSON.stringify({ error: "Not found" }), { status: 404 });
  }

  const post: RatingBadgePost = {
    title: data.post.title,
    rating: data.post.ratings?.nodes?.[0]?.name ?? null,
  };

  return new Response(buildRatingBadgeSvg(post), {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
