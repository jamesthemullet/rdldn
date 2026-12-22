import { decodeHTML } from "entities";
import { sanitizeTitle } from "./sanitize";

export type RatingBadgePost = {
  title?: string | null;
  rating?: string | null;
};

const SITE_NAME = "Roast Dinners In London";
const SITE_URL = "https://rdldn.co.uk";
const BADGE_HEIGHT = 54;
const CHAR_WIDTH = 6.4;
const HORIZONTAL_PADDING = 16;

const escapeXml = (value: string): string =>
  value.replace(/[&<>"']/g, (char) => {
    switch (char) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      default:
        return "&apos;";
    }
  });

const toPlainText = (html: string | null | undefined): string => decodeHTML(sanitizeTitle(html)).trim();

/** Renders a self-contained, embeddable SVG badge for a venue's editorial rating. */
export function buildRatingBadgeSvg(post: RatingBadgePost): string {
  const label = post.rating ? `As rated on ${SITE_NAME} —` : `Read reviews on ${SITE_NAME}`;
  const value = post.rating ? `${toPlainText(post.rating)}/10` : "";
  const width = Math.round(HORIZONTAL_PADDING * 2 + (label.length + value.length + 1) * CHAR_WIDTH);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${BADGE_HEIGHT}" viewBox="0 0 ${width} ${BADGE_HEIGHT}" role="img" aria-label="${escapeXml(`${label} ${value}`.trim())}">
  <rect width="${width}" height="${BADGE_HEIGHT}" rx="8" fill="#1f2a24"/>
  <text x="${HORIZONTAL_PADDING}" y="${BADGE_HEIGHT / 2}" dominant-baseline="middle" font-family="Helvetica, Arial, sans-serif" font-size="13" fill="#f4ede4">${escapeXml(label)}</text>
  <text x="${width - HORIZONTAL_PADDING}" y="${BADGE_HEIGHT / 2}" text-anchor="end" dominant-baseline="middle" font-family="Helvetica, Arial, sans-serif" font-size="15" font-weight="bold" fill="#e8b84b">${escapeXml(value)}</text>
</svg>
`;
}

export type RatingBadgeEmbedOptions = {
  slug: string;
  rating: string;
};

/** Builds the HTML a venue pastes into its own site: the badge image, linked to its review. */
export function buildRatingBadgeEmbed({ slug, rating }: RatingBadgeEmbedOptions): string {
  const alt = escapeXml(`Rated ${toPlainText(rating)}/10 on ${SITE_NAME}`);

  return `<a href="${SITE_URL}/${slug}/"><img src="${SITE_URL}/api/badge/${slug}.svg" alt="${alt}" height="${BADGE_HEIGHT}" style="width:auto;height:${BADGE_HEIGHT}px"></a>`;
}
