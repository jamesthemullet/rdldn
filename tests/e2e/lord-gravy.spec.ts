import { expect, type Page, test } from "@playwright/test";

test("Lord Gravy can start the game, walk about and keep his progress", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/games/lord-gravy");

  const talk = page.locator("#talk");
  await expect(talk).toBeVisible({ timeout: 30_000 });
  await expect(page.locator("#date")).toHaveText("Sun 18 Dec 2016");
  await page.getByRole("button", { name: "Next" }).click();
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

const startWith = (save: object) => (page: Page) =>
  page.addInitScript((value) => {
    localStorage.setItem("lord-gravy-save-v1", value);
  }, JSON.stringify({ energy: 3, peasSquashed: 0, granules: 0, eatenAt: [], ...save }));

/** Goes through the door he is standing at, then up to the bar. */
const goToBar = async (page: Page) => {
  await page.getByRole("button", { name: "Go in" }).click({ timeout: 30_000 });
  await expect(page.locator("#ladle")).toBeHidden();
  await page.keyboard.down("ArrowUp");
  await expect(page.locator("#prompt")).toHaveText("The bar");
  await page.keyboard.up("ArrowUp");
  await page.getByRole("button", { name: "Order" }).click();
};

test("he can buy a roast and win money for guessing its score", async ({ page }) => {
  await startWith({ x: 12, z: -8, money: 30 })(page);
  await page.goto("/games/lord-gravy");
  await goToBar(page);
  await expect(page.locator("#talk-review")).toBeHidden();
  await page.getByRole("button", { name: "Buy it (£23)" }).click();
  await page.getByRole("button", { name: "Right then" }).click();
  await expect(page.locator("#money")).toHaveText("£7");
  // Across to the left-hand aisle, then down to the table by the door.
  await page.keyboard.down("ArrowLeft");
  await expect(page.locator("#prompt")).toHaveText("Something on the wall");
  await page.keyboard.down("ArrowDown");
  await expect(page.locator("#prompt")).toHaveText("Your roast");
  await page.keyboard.up("ArrowDown");
  await page.keyboard.up("ArrowLeft");
  await page.getByRole("button", { name: "Eat" }).click();
  for (let line = 0; line < 3; line += 1) await page.getByRole("button", { name: "Next" }).click();
  await page.getByLabel("Score out of 10").fill("3.5");
  await page.getByRole("button", { name: "That’s my score" }).click();
  await expect(page.getByRole("heading", { name: "The real score: 3.50" })).toBeVisible();
  await expect(page.locator("#money")).toHaveText("£15");
  await expect(page.locator("#energy-text")).toHaveText("6 of 6");
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.locator("#talk-review")).toHaveAttribute("href", "/the-lock-tavern-camden/");

  // The date on screen waits until he leaves, but the roast is counted straight away.
  await expect(page.locator("#date")).toHaveText("Sun 18 Dec 2016");
  const sundays = await page.evaluate(() => {
    window.dispatchEvent(new Event("pagehide"));
    return JSON.parse(localStorage.getItem("lord-gravy-save-v1") ?? "{}").sundays as number;
  });
  expect([1, 2]).toContain(sundays);
});

test("he can work a shift collecting glasses", async ({ page }) => {
  // A shift lasts 45 seconds.
  test.setTimeout(90_000);
  await startWith({ x: 11, z: -23, money: 0 })(page);
  await page.goto("/games/lord-gravy");
  // The job is offered at the door, so nobody has to find the bar first.
  await page.getByRole("button", { name: "Go in" }).click({ timeout: 30_000 });
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Start a shift" }).click();
  await expect(page.locator("#job")).toContainText("Carrying 0");
  await expect(page.getByRole("heading", { name: "Time, please" })).toBeVisible({ timeout: 60_000 });
  await expect(page.locator("#job")).toBeHidden();
});

test("the zoom buttons, wheel and saved zoom work", async ({ page }) => {
  await startWith({ x: 3.5, z: 23, money: 0 })(page);
  await page.goto("/games/lord-gravy");
  await expect(page.locator("#money")).toHaveText("£0", { timeout: 30_000 });
  const zoom = () => page.evaluate(() => Number(localStorage.getItem("lord-gravy-zoom")));
  expect(await zoom()).toBe(1);
  await page.getByRole("button", { name: "Zoom out" }).click();
  expect(await zoom()).toBeGreaterThan(1);
  await page.mouse.move(400, 300);
  await page.mouse.wheel(0, -600);
  await expect.poll(zoom).toBeLessThan(1.2);
  const chosen = await zoom();
  await page.reload();
  await expect(page.locator("#money")).toHaveText("£0", { timeout: 30_000 });
  expect(await zoom()).toBe(chosen);
});

test("dragging looks around without moving him or breaking the zoom", async ({ page }) => {
  await startWith({ x: 3.5, z: 23, money: 0 })(page);
  await page.goto("/games/lord-gravy");
  await expect(page.locator("#money")).toHaveText("£0", { timeout: 30_000 });
  const view = page.locator("#view");
  await page.waitForTimeout(500);
  const before = await view.screenshot();
  await page.mouse.move(600, 300);
  await page.mouse.down();
  await page.mouse.move(300, 400, { steps: 5 });
  await page.mouse.up();
  await page.waitForTimeout(300);
  expect((await view.screenshot()).equals(before)).toBe(false);
  const save = await page.evaluate(() => {
    window.dispatchEvent(new Event("pagehide"));
    return { ...JSON.parse(localStorage.getItem("lord-gravy-save-v1") ?? "{}"), zoom: localStorage.getItem("lord-gravy-zoom") };
  });
  expect(save).toMatchObject({ x: 3.5, z: 23, zoom: "1" });
});

const withQuest = (quest: object) => (page: Page) =>
  page.addInitScript((value) => {
    localStorage.setItem("lord-gravy-quest-v1", value);
  }, JSON.stringify({ served: [], elonHits: 0, potatoAt: "spread-eagle", hasPotato: false, ...quest }));

test("he can take a job from Dave and sell some granules", async ({ page }) => {
  await startWith({ x: -4, z: 6, money: 0 })(page);
  await page.goto("/games/lord-gravy");
  await page.getByRole("button", { name: "Talk", exact: true }).click({ timeout: 30_000 });
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "I’m in" }).click();
  await expect(page.locator("#objective")).toHaveText("Sell granules, unseen · Sold 0/5");
  await expect(page.locator("#granules")).toHaveText("3");
});

test("eating at the right pub wins the golden potato, and the game remembers", async ({ page }) => {
  await startWith({ x: -12, z: 16, money: 30, eatenAt: ["spread-eagle"] })(page);
  await withQuest({ stage: "clue" })(page);
  await page.goto("/games/lord-gravy");
  await goToBar(page);
  await page.getByRole("button", { name: "Buy it (£16)" }).click();
  await page.getByRole("button", { name: "Right then" }).click();
  await page.keyboard.down("ArrowLeft");
  await expect(page.locator("#prompt")).toHaveText("Something on the wall");
  await page.keyboard.down("ArrowDown");
  await expect(page.locator("#prompt")).toHaveText("Your roast");
  await page.keyboard.up("ArrowDown");
  await page.keyboard.up("ArrowLeft");
  await page.getByRole("button", { name: "Eat" }).click();
  await page.getByRole("button", { name: "Right then" }).click();
  await expect(page.getByRole("heading", { name: "A Golden Roast Potato!" })).toBeVisible();
  await expect(page.locator("#potatoes")).toHaveText("1");
  const saved = await page.evaluate(() => localStorage.getItem("lord-gravy-quest-v1") ?? "");
  expect(JSON.parse(saved)).toMatchObject({ hasPotato: true });
});

test("his passport has a stamp for each roast he has eaten", async ({ page }) => {
  await startWith({ x: 3.5, z: 23, money: 0, eatenAt: ["lock-tavern"], stamps: { "lock-tavern": { sundays: 0, guess: 4 } } })(page);
  await page.goto("/games/lord-gravy");
  await page.getByRole("button", { name: "Passport 1/8" }).click({ timeout: 30_000 });
  const passport = page.getByRole("dialog", { name: "Roast Passport" });
  await expect(passport.getByRole("listitem")).toHaveCount(8);
  await expect(passport.locator(".stamped")).toHaveText(/The Lock Tavern.*18 Dec 2016.*3\.50.*4\.0/);
  await passport.getByRole("button", { name: "Back to the game" }).click();
  await expect(passport).toBeHidden();
});

test("he never has the same roast twice", async ({ page }) => {
  await startWith({ x: 12, z: -8, money: 50, eatenAt: ["lock-tavern"] })(page);
  await withQuest({ stage: "new" })(page);
  await page.goto("/games/lord-gravy");
  await goToBar(page);
  await expect(page.locator("#talk-line")).toContainText("never has the same roast twice");
  await expect(page.getByRole("button", { name: /Buy it/ })).toBeHidden();
  await expect(page.locator("#money")).toHaveText("£50");
});

test("he is told where to earn money when he can't afford a roast", async ({ page }) => {
  await startWith({ x: -12, z: 16, money: 5 })(page);
  await page.goto("/games/lord-gravy");
  await goToBar(page);
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.locator("#talk-line")).toContainText("The Enterprise");
  await expect(page.getByRole("button", { name: /Buy it/ })).toBeHidden();
});

test("he can buy chips and gravy, and regret the falafel", async ({ page }) => {
  await startWith({ x: -7.5, z: -10.2, money: 10 })(page);
  await page.goto("/games/lord-gravy");
  await page.getByRole("button", { name: "Look", exact: true }).click({ timeout: 30_000 });
  await page.getByRole("button", { name: "Buy it (£3)" }).click();
  await expect(page.locator("#money")).toHaveText("£7");
  await expect(page.locator("#energy-text")).toHaveText("4 of 6");
  // Along to the last stall.
  await page.keyboard.down("ArrowLeft");
  await expect(page.locator("#prompt")).toHaveText("Falafel");
  await page.keyboard.up("ArrowLeft");
  await page.getByRole("button", { name: "Look", exact: true }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Buy it (£2)" }).click();
  await expect(page.locator("#money")).toHaveText("£5");
  await expect(page.locator("#energy-text")).toHaveText("3 of 6");
});

test("he can hire a Lime bike", async ({ page }) => {
  await startWith({ x: -5.7, z: 28.2, money: 1 })(page);
  await page.goto("/games/lord-gravy?date=2018-12-16");
  await page.getByRole("button", { name: "Look", exact: true }).click({ timeout: 30_000 });
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Ride one (£1)" }).click();
  await expect(page.locator("#money")).toHaveText("£0");
});

test("he can order at The Bull & Last", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await startWith({ x: 40, z: -55, money: 20 })(page);
  await page.goto("/games/lord-gravy");
  await goToBar(page);
  await page.getByRole("button", { name: "Buy it (£20)" }).click();
  await expect(page.locator("#money")).toHaveText("£0");
  expect(errors).toEqual([]);
});

for (const { name, x, z, price } of [
  { name: "Michael Nadra", x: -40, z: -8, price: 25 },
  { name: "Guanabana", x: 40, z: -8, price: 20 },
  { name: "York & Albany", x: -24, z: 32.5, price: 25 },
]) {
  test(`he can order at ${name}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await startWith({ x, z, money: price })(page);
    await page.goto("/games/lord-gravy");
    await goToBar(page);
    await page.getByRole("button", { name: `Buy it (£${price})` }).click();
    await expect(page.locator("#money")).toHaveText("£0");
    expect(errors).toEqual([]);
  });
}

test("he can eat a Yorkshire burrito on the street", async ({ page }) => {
  await startWith({ x: 40, z: 29, money: 10 })(page);
  await page.goto("/games/lord-gravy");
  await page.getByRole("button", { name: "Order", exact: true }).click({ timeout: 30_000 });
  await page.getByRole("button", { name: "Buy it (£8.50)" }).click();
  await expect(page.locator("#money")).toHaveText("£1.50");
  for (let line = 0; line < 3; line += 1) await page.getByRole("button", { name: "Next" }).click();
  await page.getByLabel("Score out of 10").fill("7.2");
  await page.getByRole("button", { name: "That’s my score" }).click();
  await expect(page.getByRole("heading", { name: "The real score: 7.15" })).toBeVisible();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Right then" }).click();
  await expect(page.locator("#date")).not.toHaveText("Sun 18 Dec 2016");
});

test("York & Albany is haunted once he has eaten there, and the squatters buy granules", async ({ page }) => {
  await startWith({ x: -24, z: 32.5, money: 0, granules: 3, eatenAt: ["york-albany"] })(page);
  await page.goto("/games/lord-gravy");
  await page.getByRole("button", { name: "Go in" }).click({ timeout: 30_000 });
  await expect(page.locator("#talk-line")).toContainText("boarded up");
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Climb in" }).click();
  await page.keyboard.down("ArrowUp");
  await expect(page.locator("#prompt")).toHaveText("The bar");
  await page.keyboard.up("ArrowUp");
  await page.getByRole("button", { name: "Deal", exact: true }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Hand them over" }).click();
  await expect(page.locator("#money")).toHaveText("£6");
});

test("the traffic doesn't put up with him standing in the road", async ({ page }) => {
  // The game runs slowly on a machine without a graphics card.
  test.setTimeout(100_000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await startWith({ x: 10, z: 18, money: 0 })(page);
  await page.goto("/games/lord-gravy");
  await expect(page.locator("#energy-text")).toHaveText("2 of 6", { timeout: 60_000 });
  expect(errors).toEqual([]);
});

test("he can carry the gravy to a picnic", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await startWith({ x: -5.9, z: 34, money: 0 })(page);
  await page.goto("/games/lord-gravy");
  await page.getByRole("button", { name: "Talk", exact: true }).click({ timeout: 30_000 });
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.locator("#talk-line")).toContainText("Parliament Hill");
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Take the gravy" }).click();
  await expect(page.locator("#job")).toContainText("Gravy 100% · Steady");
  await expect(page.locator("#objective")).toContainText("Over the bridge");
  expect(errors).toEqual([]);
});

test("he can take in the view from Primrose Hill", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await startWith({ x: -64, z: -19.5, money: 0 })(page);
  await page.goto("/games/lord-gravy");
  await page.getByRole("button", { name: "Look", exact: true }).click({ timeout: 30_000 });
  await expect(page.locator("#talk-line")).toContainText("all of London");
  expect(errors).toEqual([]);
});

test("he can pay the punks for a photo", async ({ page }) => {
  await startWith({ x: 3, z: 0, money: 1 })(page);
  await page.goto("/games/lord-gravy");
  await page.getByRole("button", { name: "Talk", exact: true }).click({ timeout: 30_000 });
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Pose (£1)" }).click();
  await expect(page.locator("#money")).toHaveText("£0");
  await page.getByRole("button", { name: "Talk", exact: true }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.locator("#talk-line")).toContainText("Anarchy’s free");
  await expect(page.getByRole("button", { name: /Pose/ })).toBeHidden();
});

test("he can get a tattoo, and it is permanent", async ({ page }) => {
  await startWith({ x: -24, z: 16.5, money: 15 })(page);
  await page.goto("/games/lord-gravy");
  await page.getByRole("button", { name: "Look", exact: true }).click({ timeout: 30_000 });
  await page.getByRole("button", { name: "Next" }).click();
  // Turning down the chicken brings out the gravy boat.
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByRole("button", { name: "Not now" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#talk-line")).toContainText("gravy boat");
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Get it (£12)" }).click();
  await expect(page.locator("#talk-line")).toContainText("slipper");
  await page.getByRole("button", { name: "Right then" }).click();
  await expect(page.locator("#money")).toHaveText("£3");
  const saved = await page.evaluate(() => localStorage.getItem("lord-gravy-save-v1") ?? "");
  expect(JSON.parse(saved).tattoos).toEqual(["gravy-boat"]);
});

test("he can nap on the bench when he is skint, and it is still the same Sunday", async ({ page }) => {
  await startWith({ x: -12, z: 5, energy: 1, money: 0, sundays: 0 })(page);
  await page.goto("/games/lord-gravy");
  await page.getByRole("button", { name: "Sit" }).click({ timeout: 30_000 });
  await expect(page.locator("#date")).toHaveText("Sun 18 Dec 2016");
  await page.getByRole("button", { name: "Have a kip" }).click();
  await expect(page.locator("#money")).toHaveText("£3");
  await expect(page.locator("#energy-text")).toHaveText("3 of 6");
  await expect(page.locator("#date")).toHaveText("Sun 18 Dec 2016");
});

for (const [date, shown] of [
  ["2016-12-18", "Sun 18 Dec 2016"],
  ["2017-01-15", "Sun 15 Jan 2017"],
  ["2017-04-16", "Sun 16 Apr 2017"],
  ["2017-07-02", "Sun 2 Jul 2017"],
  ["2017-10-15", "Sun 15 Oct 2017"],
]) {
  test(`the streets can be drawn on ${shown}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await startWith({ x: 3.5, z: 23, money: 0 })(page);
    await page.goto(`/games/lord-gravy?date=${date}`);
    await expect(page.locator("#date")).toHaveText(shown, { timeout: 30_000 });
    await page.waitForTimeout(500);
    expect(errors).toEqual([]);
  });
}

test("there is mulled wine at Christmas, and none in January", async ({ page }) => {
  await startWith({ x: 9.5, z: 23.1, money: 10 })(page);
  await page.goto("/games/lord-gravy?date=2016-12-25");
  await page.getByRole("button", { name: "Look", exact: true }).click({ timeout: 30_000 });
  await page.getByRole("button", { name: "Buy it (£5)" }).click();
  await expect(page.locator("#money")).toHaveText("£5");
  await expect(page.locator("#energy-text")).toHaveText("4 of 6");

  await page.goto("/games/lord-gravy?date=2017-01-15");
  await expect(page.locator("#date")).toHaveText("Sun 15 Jan 2017", { timeout: 30_000 });
  await expect(page.locator("#prompt")).toHaveText("");
});

test("Mother's Day leaves one table in Camden", async ({ page }) => {
  await startWith({ x: 12, z: -8, money: 30 })(page);
  await page.goto("/games/lord-gravy?date=2017-03-26");
  await goToBar(page);
  await expect(page.locator("#talk-line")).toContainText("Mother’s Day");
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.locator("#talk-line")).toContainText("The Spread Eagle has had a cancellation");
  await expect(page.getByRole("button", { name: "Buy it (£23)" })).toBeHidden();
});

test("he finds an egg at Easter", async ({ page }) => {
  await startWith({ x: 29, z: 23.4, money: 0, sundays: 0 })(page);
  await page.goto("/games/lord-gravy?date=2017-04-16");
  await expect(page.locator("#energy-text")).toHaveText("4 of 6", { timeout: 30_000 });
});

for (const { event, date, x, button, line } of [
  { event: "Halloween", date: "2017-10-29", x: -9.5, button: "Talk", line: "we blend in" },
  { event: "Bonfire Night", date: "2017-11-05", x: 9.5, button: "Look", line: "The crown looks familiar" },
]) {
  test(`there is somebody to meet on ${event}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await startWith({ x, z: 23.1, money: 0 })(page);
    await page.goto(`/games/lord-gravy?date=${date}`);
    await page.getByRole("button", { name: button, exact: true }).click({ timeout: 30_000 });
    await expect(page.locator("#talk-line")).toContainText(line);
    expect(errors).toEqual([]);
  });
}

test("lines can be marked as meh, listed and cleared", async ({ page }) => {
  await startWith({ x: 6.5, z: 5, money: 0 })(page);
  await page.goto("/games/lord-gravy");
  await expect(page.locator("#meh-open")).toBeHidden();
  await page.getByRole("button", { name: "Read", exact: true }).click({ timeout: 30_000 });
  await page.getByRole("button", { name: "Meh", exact: true }).click();
  await expect(page.locator("#talk-meh")).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Right then" }).click();
  await page.getByRole("button", { name: "Meh list (1)" }).click();
  await expect(page.locator("#meh-lines")).toHaveValue(/^Regent’s Canal: “I would say/);
  await page.getByRole("button", { name: "Clear the list" }).click();
  await expect(page.locator("#meh-list")).toBeHidden();
  await expect(page.locator("#meh-open")).toBeHidden();
});

test("he can get the party going at The Lock Tavern", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await startWith({ x: 12, z: -8, money: 0 })(page);
  await page.goto("/games/lord-gravy");
  await page.getByRole("button", { name: "Go in" }).click({ timeout: 30_000 });
  await expect(page.locator("#ladle")).toBeHidden();
  await page.keyboard.down("ArrowRight");
  await expect(page.locator("#prompt")).toHaveText("Some old decks");
  await page.keyboard.up("ArrowRight");
  await page.getByRole("button", { name: "Look", exact: true }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Play it" }).click();
  await expect(page.getByRole("button", { name: "Play it" })).toBeHidden();
  expect(errors).toEqual([]);
});
