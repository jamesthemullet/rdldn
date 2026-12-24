import { expect, test } from "@playwright/test";

test("Lord Gravy can start the game, walk about and keep his progress", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/games/lord-gravy");

  const talk = page.locator("#talk");
  await expect(talk).toBeVisible({ timeout: 30_000 });
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Right then" }).click();
  await expect(talk).toBeHidden();

  const savedX = () =>
    page.evaluate(() => {
      window.dispatchEvent(new Event("pagehide"));
      return JSON.parse(localStorage.getItem("lord-gravy-save-v1") ?? "{}").x as number;
    });
  const before = await savedX();
  await page.keyboard.down("ArrowRight");
  await expect.poll(savedX).toBeGreaterThan(before + 1);
  await page.keyboard.up("ArrowRight");

  await page.reload();
  await expect(page.locator("#money")).toHaveText("£10", { timeout: 30_000 });
  await expect(talk).toBeHidden();
  expect(errors).toEqual([]);
});
