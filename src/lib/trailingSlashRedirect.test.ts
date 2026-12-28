import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const { redirects } = JSON.parse(readFileSync("vercel.json", "utf8")) as {
  redirects: { source: string; destination: string; permanent: boolean }[];
};
const redirect = redirects.find(({ destination }) => destination === "/:path/");
const pathPattern = redirect?.source.match(/^\/:path\((.*)\)$/)?.[1];
const redirects308 = (path: string) => new RegExp(`^/(${pathPattern})$`).test(path);

describe("trailing slash redirect in vercel.json", () => {
  it("is a permanent redirect with a single path pattern", () => {
    expect(redirect?.permanent).toBe(true);
    expect(pathPattern).toBeDefined();
  });

  it.each(["/maps", "/the-ganton-arms-soho", "/boroughs/hackney", "/chains/youngs", "/guessthescore", "/apiary-pub"])(
    "redirects the page %s",
    (path) => {
      expect(redirects308(path)).toBe(true);
    }
  );

  // Vercel crons don't follow redirects, and API calls shouldn't pay for an extra request.
  it.each([
    "/",
    "/maps/",
    "/boroughs/hackney/",
    "/api/wishlist",
    "/api/visits/the-ganton-arms-soho",
    "/guessthescore/api/scores",
    "/_image",
    "/_astro/index.js",
    "/_vercel/insights/view",
    "/rss.xml",
    "/robots.txt",
    "/.well-known/security",
  ])("leaves %s alone", (path) => {
    expect(redirects308(path)).toBe(false);
  });
});
