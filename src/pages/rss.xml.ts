import rss from "@astrojs/rss";
import type { APIRoute } from "astro";
import { fetchGraphQL } from "../lib/api";
import GET_LATEST_POSTS from "../lib/queries/getLatestPosts";
import { buildFeedItems, FEED_DESCRIPTION, FEED_TITLE, type FeedPost } from "../lib/rssFeed";

export const prerender = false;

const FEED_SIZE = 20;

export const GET: APIRoute = async (context) => {
  const data = await fetchGraphQL<{ posts: { nodes: FeedPost[] } }>(GET_LATEST_POSTS, {
    first: FEED_SIZE,
  });

  const response = await rss({
    title: FEED_TITLE,
    description: FEED_DESCRIPTION,
    site: context.site ?? context.url.origin,
    items: buildFeedItems(data?.posts?.nodes ?? []),
    customData: "<language>en-gb</language>",
  });

  response.headers.set("Cache-Control", "s-maxage=3600, stale-while-revalidate=86400");
  return response;
};
