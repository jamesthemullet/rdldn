import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const PAGE_ID = /(?:\bpageId = |\bid: )"(\d+)"/g;

const pagesById = new Map<string, string[]>();
for (const file of readdirSync("src/pages", { recursive: true, encoding: "utf8" })) {
  if (!file.endsWith(".astro")) continue;
  const ids = new Set([...readFileSync(`src/pages/${file}`, "utf8").matchAll(PAGE_ID)].map(([, id]) => id));
  for (const id of ids) pagesById.set(id, [...(pagesById.get(id) ?? []), file]);
}

describe("WordPress page IDs", () => {
  it("finds the IDs used by pages", () => {
    expect(pagesById.size).toBeGreaterThan(40);
  });

  it("are never shared, which would publish one page's content at two URLs", () => {
    const shared = [...pagesById].filter(([, files]) => files.length > 1);
    expect(shared).toEqual([]);
  });
});
