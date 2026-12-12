import type { APIRoute } from "astro";
import { getGamePosts } from "../../../lib/getGamePosts";
import { postForDate } from "../../../lib/postForDate";

export type RoastlePost = {
  title: string;
  slug: string;
  imageUrl: string;
  rating: number;
};

// The pick only changes once a day, so let the CDN hold it for an hour and refresh in the
// background after that.
const CACHE_CONTROL = "public, s-maxage=3600, stale-while-revalidate=86400";

export const GET: APIRoute = async () => {
  try {
    const posts = await getGamePosts();
    const post = postForDate(new Date(), posts);

    if (!post) {
      return new Response(JSON.stringify({ error: "No roast dinner available today" }), {
        status: 404,
        headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
      });
    }

    const roastlePost: RoastlePost = {
      title: post.title || "Unknown",
      slug: post.slug || "",
      imageUrl: post.featuredImage?.node?.sourceUrl || "",
      rating: Number.parseFloat(post.ratings?.nodes?.[0]?.name || "0"),
    };

    return new Response(JSON.stringify(roastlePost), {
      headers: { "Content-Type": "application/json", "Cache-Control": CACHE_CONTROL },
    });
  } catch {
    return new Response(JSON.stringify({ error: "Could not load today's roast dinner" }), {
      status: 502,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  }
};
