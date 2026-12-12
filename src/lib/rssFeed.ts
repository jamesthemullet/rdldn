import { decodeHTML } from "entities";
import { sanitizeTitle } from "./sanitize";

/** Strips tags and decodes entities, since the RSS library escapes the text itself. */
const toPlainText = (html: string | null | undefined): string =>
  decodeHTML(sanitizeTitle(html)).replace(/\s+/g, " ").trim();

export type FeedPost = {
  title?: string | null;
  slug?: string | null;
  date?: string | null;
  excerpt?: string | null;
};

export type FeedItem = {
  title: string;
  link: string;
  pubDate: Date;
  description?: string;
};

export const FEED_TITLE = "Roast Dinners In London";
export const FEED_DESCRIPTION =
  "Lord Gravy bringing you a guide to the best and worst roast dinners in London.";

/** Turns WordPress posts into RSS items, newest first, skipping anything unusable. */
export function buildFeedItems(posts: FeedPost[]): FeedItem[] {
  return posts
    .flatMap((post) => {
      const title = toPlainText(post.title);
      const pubDate = new Date(post.date ?? "");
      if (!post.slug || !title || Number.isNaN(pubDate.getTime())) return [];
      const description = toPlainText(post.excerpt);
      return [{ title, link: `/${post.slug}/`, pubDate, ...(description && { description }) }];
    })
    .sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());
}
