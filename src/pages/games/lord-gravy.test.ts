import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { expect, it } from "vitest";
import Page from "./lord-gravy.astro";

const visit = async (cookie?: string) => {
  const container = await AstroContainer.create();
  return container.renderToResponse(Page, {
    request: new Request("https://rdldn.co.uk/games/lord-gravy", { headers: cookie ? { cookie } : {} }),
  });
};

it("isn't there unless the flag is on", async () => {
  expect((await visit()).status).toBe(404);
  expect((await visit("flag_lordGravy=false")).status).toBe(404);
});

it("is there when the flag is on", async () => {
  const response = await visit("flag_lordGravy=true");
  expect(response.status).toBe(200);
  expect(await response.text()).toContain("The Adventures of Lord Gravy");
});
