import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const robotsTxt = readFileSync(path.join(process.cwd(), "public", "robots.txt"), "utf-8");

describe("public/robots.txt", () => {
  it("disallows the real 404 route, not a non-existent .html path", () => {
    expect(robotsTxt).toContain("Disallow: /404");
    expect(robotsTxt).not.toContain("Disallow: /404.html");
  });

  it("blocks AI training crawlers but never the search engines that send visitors", () => {
    const agents = robotsTxt
      .split("\n")
      .filter((line) => line.toLowerCase().startsWith("user-agent:"))
      .map((line) => line.slice("user-agent:".length).trim().toLowerCase());

    expect(agents).toContain("meta-externalagent");
    expect(agents).not.toContain("meta-webindexer");
    for (const searchBot of ["googlebot", "bingbot", "applebot", "duckduckbot"]) {
      expect(agents).not.toContain(searchBot);
    }
  });
});
