// Only the main things he can do, and whatever needs a real browser. The rules are covered by the
// unit tests in src/games/lord-gravy, which are far quicker, so most new features don't need a test here.
import { expect, type Page, test } from "@playwright/test";
import { EVERY_ROAST } from "../../src/games/lord-gravy/pubs";

test.beforeEach(async ({ context, baseURL }) => {
  await context.addCookies([{ name: "flag_lordGravy", value: "true", url: baseURL }]);
});

test("the game isn't there without its flag", async ({ page, context }) => {
  await context.clearCookies();
  const response = await page.goto("/games/lord-gravy");
  expect(response?.status()).toBe(404);
  await expect(page.locator("#view")).toHaveCount(0);
  await expect(page.getByRole("link", { name: /Return to Safety/ })).toBeVisible();
});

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

/** He walks in slow motion on a computer that can't draw him fast enough. */
const SLOW_WALK = { timeout: 20_000 };
test.describe.configure({ timeout: 60_000 });

const startWith = (save: object) => (page: Page) =>
  page.addInitScript((value) => {
    localStorage.setItem("lord-gravy-save-v1", value);
  }, JSON.stringify({ energy: 3, peasSquashed: 0, granules: 0, eatenAt: [], ...save }));

/** Goes through the door he is standing at, then up to the bar. */
const goToBar = async (page: Page) => {
  await page.getByRole("button", { name: "Go in" }).click({ timeout: 30_000 });
  await expect(page.locator("#ladle")).toBeHidden();
  await page.keyboard.down("ArrowUp");
  await expect(page.locator("#prompt")).toHaveText("The bar", SLOW_WALK);
  // Right up to it. It's in reach before he's past the front table, and then he'd walk left into that and stay there.
  await page.waitForTimeout(500);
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
  await expect(page.locator("#prompt")).toHaveText("Something on the wall", SLOW_WALK);
  await page.keyboard.down("ArrowDown");
  await expect(page.locator("#prompt")).toHaveText("Your roast", SLOW_WALK);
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

test("he can start a shift collecting glasses", async ({ page }) => {
  await startWith({ x: 11, z: -23, money: 0 })(page);
  await page.goto("/games/lord-gravy");
  // The job is offered at the door, so nobody has to find the bar first.
  await page.getByRole("button", { name: "Go in" }).click({ timeout: 30_000 });
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Start a shift" }).click();
  await expect(page.locator("#job")).toContainText("Carrying 0");
});

test("he can zoom and look around, and the zoom is saved", async ({ page }) => {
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

  // Dragging to look around doesn't move him or change the zoom.
  await page.mouse.move(600, 300);
  await page.mouse.down();
  await page.mouse.move(300, 400, { steps: 5 });
  await page.mouse.up();
  expect(await zoom()).toBe(chosen);
  const save = await page.evaluate(() => {
    window.dispatchEvent(new Event("pagehide"));
    return JSON.parse(localStorage.getItem("lord-gravy-save-v1") ?? "{}");
  });
  expect(save).toMatchObject({ x: 3.5, z: 23 });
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
  await expect(page.locator("#prompt")).toHaveText("Something on the wall", SLOW_WALK);
  await page.keyboard.down("ArrowDown");
  await expect(page.locator("#prompt")).toHaveText("Your roast", SLOW_WALK);
  await page.keyboard.up("ArrowDown");
  await page.keyboard.up("ArrowLeft");
  await page.getByRole("button", { name: "Eat" }).click();
  await page.getByRole("button", { name: "Right then" }).click();
  await expect(page.getByRole("heading", { name: "A Golden Roast Potato!" })).toBeVisible();
  await expect(page.locator("#potatoes")).toHaveText("1");
  const saved = await page.evaluate(() => localStorage.getItem("lord-gravy-quest-v1") ?? "");
  expect(JSON.parse(saved)).toMatchObject({ hasPotato: true });
});

test("somebody by Oxford Circus knows about a second golden potato, and he keeps notes", async ({ page }) => {
  await startWith({ x: 22, z: 206.8, money: 0 })(page);
  await withQuest({ stage: "clue", hasPotato: true })(page);
  await page.goto("/games/lord-gravy");
  await expect(page.locator("#objective")).toContainText("white cane", { timeout: 30_000 });
  await page.getByRole("button", { name: "Talk", exact: true }).click();
  for (let i = 0; i < 3; i += 1) await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Right then" }).click();
  await expect(page.locator("#objective")).toContainText("Potato witnesses 0/5");
  // The hat man is just along the road.
  await page.keyboard.down("ArrowRight");
  await expect(page.locator("#prompt")).toHaveText("A man selling hats");
  await page.keyboard.up("ArrowRight");
  await page.getByRole("button", { name: "Browse" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Right then" }).click();
  await expect(page.locator("#objective")).toContainText("Potato witnesses 1/5");
  await page.locator("#passport-open").click();
  await expect(page.locator("#passport-notes")).toContainText("The hat man says the roast costs");
});

test("his passport has a stamp for each roast he has eaten", async ({ page }) => {
  await startWith({ x: 3.5, z: 23, money: 0, eatenAt: ["lock-tavern"], stamps: { "lock-tavern": { sundays: 0, guess: 4 } } })(page);
  await page.goto("/games/lord-gravy");
  await page.getByRole("button", { name: `Passport 1/${EVERY_ROAST.length}` }).click({ timeout: 30_000 });
  const passport = page.getByRole("dialog", { name: "Roast Passport" });
  await expect(passport.getByRole("listitem")).toHaveCount(EVERY_ROAST.length);
  await expect(passport.locator(".stamped")).toHaveText(/The Lock Tavern.*18 Dec 2016.*3\.50.*4\.0/);
  await expect(page.locator("#reputation")).toHaveText("15");
  await expect(passport).toContainText("Roast Reputation: 15");
  await passport.getByRole("button", { name: "Back to the game" }).click();
  await expect(passport).toBeHidden();
});

test("he comes out of a Soho pub at the same door, and can go back in for a roast", async ({ page }) => {
  await startWith({ x: 82, z: 225.6, money: 40 })(page);
  await page.goto("/games/lord-gravy");
  await page.getByRole("button", { name: "Go in" }).click({ timeout: 30_000 });
  await expect(page.locator("#ladle")).toBeHidden();
  await page.keyboard.down("ArrowDown");
  await expect(page.locator("#ladle")).toBeVisible();
  await page.keyboard.up("ArrowDown");
  await expect(page.locator("#prompt")).toHaveText("Ember Yard");
  await goToBar(page);
  await page.getByRole("button", { name: "Buy it (£35)" }).click();
  await expect(page.locator("#money")).toHaveText("£5");
});

test("he can set an alarm to book The Devonshire", async ({ page }) => {
  await startWith({ x: 95, z: 307.6, money: 40 })(page);
  await page.goto("/games/lord-gravy");
  await goToBar(page);
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Set an alarm" }).click();
  await expect(page.locator("#talk-line")).toContainText("alarm is set for Thursday");
});

test("his alarm goes off on Thursday, after a roast somewhere else, and the tables go in no time", async ({ page }) => {
  test.setTimeout(90_000);
  await startWith({ x: 40, z: 29, money: 40, hasAlarm: true })(page);
  await page.goto("/games/lord-gravy");
  await page.getByRole("button", { name: "Order" }).click({ timeout: 30_000 });
  await page.getByRole("button", { name: "Buy it (£8.50)" }).click();
  const next = page.locator("#talk-next");
  const phone = page.getByRole("button", { name: "Grab the phone" });
  while (!(await phone.isVisible())) {
    if (await next.isVisible()) await next.click();
  }
  await expect(page.getByRole("heading", { name: "Thursday, 10:29am" })).toBeVisible();
  await expect(page.locator("#date")).toHaveText("Sun 18 Dec 2016");
  await phone.click();
  const site = page.getByRole("dialog", { name: "The Devonshire: a table for one" });
  await expect(site).toContainText("Bookings will open on Thursday");
  // Or later: each minute is only on the screen for a second, which is easy to miss.
  await expect(site).toContainText(/Thu 10:(4[5-9]|5\d)/, { timeout: 40_000 });
  await site.getByRole("button", { name: "Reload the page" }).click();
  await expect(site).toContainText("Fully booked");
  await site.getByRole("button", { name: "Give up" }).click();
  await next.click();
  await page.getByRole("button", { name: "Set it again" }).click();
  await expect(page.locator("#date")).not.toHaveText("Sun 18 Dec 2016");
});

test("Café Kitty is boarded up after its roast, and haunted by a piano", async ({ page }) => {
  await startWith({ x: 110, z: 272.6, money: 0, eatenAt: ["cafe-kitty"] })(page);
  await page.goto("/games/lord-gravy");
  await page.getByRole("button", { name: "Go in" }).click({ timeout: 30_000 });
  await expect(page.getByRole("heading", { name: "The ghost of a very small piano" })).toBeVisible();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Close the lid" }).click();
  await expect(page.locator("#talk-line")).toContainText("eats the fish finger");
});

test("he can look in his diary, and cancel a table", async ({ page }) => {
  await startWith({ x: 3.5, z: 23, money: 0, sundays: 2, bookings: { "blacklock-soho": 6 } })(page);
  await page.goto("/games/lord-gravy");
  await page.getByRole("button", { name: "Diary 1" }).click({ timeout: 30_000 });
  const diary = page.getByRole("dialog", { name: "Lord Gravy’s diary" });
  await expect(diary.getByRole("listitem")).toContainText("Sun 29 Jan 2017: Blacklock");
  await diary.getByRole("button", { name: "Cancel Blacklock" }).click();
  await expect(diary).toContainText("Not a sausage");
  await diary.getByRole("button", { name: "Back to the game" }).click();
  await expect(page.locator("#diary-open")).toBeHidden();
});

test("he is charged for a table if he eats somewhere else that Sunday", async ({ page }) => {
  test.setTimeout(90_000);
  await startWith({ x: 40, z: 29, money: 40, sundays: 6, bookings: { "blacklock-soho": 6 } })(page);
  await page.goto("/games/lord-gravy");
  await expect(page.locator("#diary-open")).toHaveText("Diary: table TODAY!", { timeout: 30_000 });
  await page.getByRole("button", { name: "Order" }).click();
  await expect(page.locator("#talk-line")).toContainText("He has a table at Blacklock TODAY");
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Buy it (£8.50)" }).click();
  const next = page.locator("#talk-next");
  while (!(await page.getByRole("heading", { name: "A text message" }).isVisible())) {
    if (await next.isVisible()) await next.click();
  }
  await expect(page.locator("#money")).toHaveText("£11.50");
  await expect(page.locator("#diary-open")).toBeHidden();
});

test("the space bar goes back to his ladle after he has looked at his passport", async ({ page }) => {
  await startWith({ x: 3.5, z: 23, money: 0 })(page);
  await page.goto("/games/lord-gravy");
  await page.getByRole("button", { name: /^Passport/ }).click({ timeout: 30_000 });
  const passport = page.getByRole("dialog", { name: "Roast Passport" });
  await passport.getByRole("button", { name: "Back to the game" }).click();
  await expect(passport).toBeHidden();
  await page.keyboard.press("Space");
  await expect(passport).toBeHidden();
  await expect(page.locator("#passport-open")).not.toBeFocused();
});

test("he can book Blacklock, and has a table there once it comes up", async ({ page }) => {
  test.setTimeout(90_000);
  await startWith({ x: 104, z: 289.6, money: 40 })(page);
  await page.goto("/games/lord-gravy");
  await goToBar(page);
  await page.getByRole("button", { name: "Book it" }).click();
  await expect(page.locator("#talk-line")).toContainText("6 Sundays");
  const save = await page.evaluate(() => {
    window.dispatchEvent(new Event("pagehide"));
    return JSON.parse(localStorage.getItem("lord-gravy-save-v1") ?? "{}");
  });
  expect(save.bookings).toEqual({ "blacklock-soho": 6 });
  await startWith({ ...save, sundays: 6 })(page);
  await page.reload();
  await goToBar(page);
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByRole("button", { name: "Buy it (£18)" })).toBeVisible();
});

test("he can buy chips and gravy", async ({ page }) => {
  await startWith({ x: -7.5, z: -10.2, money: 10 })(page);
  await page.goto("/games/lord-gravy");
  await page.getByRole("button", { name: "Look", exact: true }).click({ timeout: 30_000 });
  await page.getByRole("button", { name: "Buy it (£3)" }).click();
  await expect(page.locator("#money")).toHaveText("£7");
  await expect(page.locator("#energy-text")).toHaveText("4 of 6");
});

test("York & Albany is haunted once he has eaten there, and the squatters buy granules", async ({ page }) => {
  await startWith({ x: -24, z: 32.5, money: 0, granules: 3, eatenAt: ["york-albany"] })(page);
  await page.goto("/games/lord-gravy");
  await page.getByRole("button", { name: "Go in" }).click({ timeout: 30_000 });
  await expect(page.locator("#talk-line")).toContainText("boarded up");
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Climb in" }).click();
  await page.keyboard.down("ArrowUp");
  await expect(page.locator("#prompt")).toHaveText("The bar", SLOW_WALK);
  await page.keyboard.up("ArrowUp");
  await page.getByRole("button", { name: "Deal", exact: true }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Hand them over" }).click();
  await expect(page.locator("#money")).toHaveText("£6");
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

test("he can walk out of Soho along Oxford Street, and buy a broken lamp in Notting Hill", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  test.setTimeout(60_000);
  await startWith({ x: 47, z: 214.8, money: 0 })(page);
  await page.goto("/games/lord-gravy");
  await expect(page.locator("#money")).toHaveText("£0", { timeout: 30_000 });
  await page.keyboard.down("ArrowLeft");
  await expect
    .poll(() =>
      page.evaluate(() => {
        window.dispatchEvent(new Event("pagehide"));
        return JSON.parse(localStorage.getItem("lord-gravy-save-v1") ?? "{}").x as number;
      })
    )
    .toBeLessThan(38);
  await page.keyboard.up("ArrowLeft");

  await startWith({ x: -201.8, z: 254.4, money: 10 })(page);
  await page.reload();
  await page.getByRole("button", { name: "Browse" }).click({ timeout: 30_000 });
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Buy it (£9)" }).click();
  await expect(page.locator("#money")).toHaveText("£1");
  expect(errors).toEqual([]);
});

test("he can walk out of Camden beside the canal, and run at a wall in King's Cross", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await startWith({ x: 40, z: 6.4, money: 0 })(page);
  await page.goto("/games/lord-gravy");
  await expect(page.locator("#loading")).toBeHidden({ timeout: 30_000 });
  await page.keyboard.down("ArrowRight");
  const savedX = () =>
    page.evaluate(() => {
      window.dispatchEvent(new Event("pagehide"));
      return JSON.parse(localStorage.getItem("lord-gravy-save-v1") ?? "{}").x as number;
    });
  // Camden stops at 44.
  await expect.poll(savedX, { timeout: 15_000 }).toBeGreaterThan(48);
  await page.keyboard.up("ArrowRight");
  await page.close();

  const second = await page.context().newPage();
  second.on("pageerror", (error) => errors.push(error.message));
  await startWith({ x: 158.6, z: 80.5, money: 0 })(second);
  await second.goto("/games/lord-gravy");
  await second.getByRole("button", { name: "Run at it" }).click({ timeout: 30_000 });
  await expect(second.getByRole("heading", { name: "Platform 9¾" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("he can walk out of Camden through the zoo, and go in a phone box", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await startWith({ x: -58, z: 31, money: 0 })(page);
  await page.goto("/games/lord-gravy");
  await expect(page.locator("#loading")).toBeHidden({ timeout: 30_000 });
  await page.keyboard.down("ArrowDown");
  const savedZ = () =>
    page.evaluate(() => {
      window.dispatchEvent(new Event("pagehide"));
      return JSON.parse(localStorage.getItem("lord-gravy-save-v1") ?? "{}").z as number;
    });
  // Camden stops at 36.
  await expect.poll(savedZ, { timeout: 15_000 }).toBeGreaterThan(46);
  await page.keyboard.up("ArrowDown");
  await page.close();

  const second = await page.context().newPage();
  second.on("pageerror", (error) => errors.push(error.message));
  await startWith({ x: -54, z: 73.6, money: 0 })(second);
  await second.goto("/games/lord-gravy");
  await second.getByRole("button", { name: "Go in" }).click({ timeout: 30_000 });
  await expect(second.getByRole("heading", { name: "A phone box" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("a phone box rings after his first roast, in Notting Hill as well, and gives him a job", async ({ page }) => {
  await startWith({ x: -208, z: 243.6, money: 1, eatenAt: ["hillgate"] })(page);
  await page.goto("/games/lord-gravy");
  await expect(page.locator("#objective")).toHaveText("Answer the ringing phone box", { timeout: 30_000 });
  await page.getByRole("button", { name: "Go in" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Accept the mission" }).click();
  await expect(page.locator("#money")).toHaveText("£16");
  await expect(page.locator("#objective")).toContainText("Ask about the gym");
});

test("he can go mystery shopping at London Business School", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/games/lord-gravy?pub=london-business-school");
  await page.getByRole("button", { name: "Go in" }).click({ timeout: 30_000 });
  const next = page.getByRole("button", { name: "Next" });
  const done = page.getByRole("button", { name: "Right then" });
  const goTo = async (key: string, prompt: string) => {
    await page.keyboard.down(key);
    await expect(page.locator("#prompt")).toHaveText(prompt, SLOW_WALK);
    await page.waitForTimeout(500);
    await page.keyboard.up(key);
  };
  await goTo("ArrowUp", "The bar");
  await page.getByRole("button", { name: "Enquire" }).click();
  await next.click();
  await page.getByRole("button", { name: "Where do you keep the gravy?" }).click();
  await done.click();
  await page.getByRole("button", { name: "How much is it to join?" }).click();
  await done.click();
  await next.click();
  await done.click();
  // Along to the wall, down it to the doorway, and as far as he can get into the shop, which is the only room with
  // any granules. Waiting for what he walks past, not for a time, because a busy machine takes longer.
  const prompt = page.locator("#prompt");
  await expect(prompt).toHaveText("The bar");
  await page.keyboard.down("ArrowRight");
  await expect(prompt).toHaveText("", SLOW_WALK);
  await page.keyboard.down("ArrowDown");
  await expect(prompt).toHaveText("A tub of gravy granules", SLOW_WALK);
  await expect(prompt).toHaveText("", SLOW_WALK);
  await page.keyboard.up("ArrowDown");
  await page.keyboard.up("ArrowRight");
  await page.keyboard.down("ArrowLeft");
  await goTo("ArrowUp", "The bar");
  await page.keyboard.up("ArrowLeft");
  await page.getByRole("button", { name: "Shop", exact: true }).click();
  await next.click();
  await page.getByRole("button", { name: "Yellow" }).click();
  await expect(page.locator("#objective")).toContainText("school canteen");
  expect(errors).toEqual([]);
});

test("he hands in his report from a phone box, and gets paid for what he noticed", async ({ page }) => {
  const mission = { stage: "report", facts: { poster: 0, colour: 1, total: 2 }, hasRightPen: true };
  await startWith({ x: -48, z: 148.6, money: 0, eatenAt: ["hillgate", "london-business-school"], mission })(page);
  await page.goto("/games/lord-gravy");
  await page.getByRole("button", { name: "Go in" }).click({ timeout: 30_000 });
  await page.getByRole("button", { name: "Next" }).click();
  for (const answer of ["A kitten on a branch", "£3.70", "A salad", "On its side"]) await page.getByRole("button", { name: answer }).click();
  await expect(page.getByRole("heading", { name: "4 out of 5" })).toBeVisible();
  await expect(page.locator("#money")).toHaveText("£16");
});

test("he gets paid to watch a man dig a hole, on the way to Soho", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await startWith({ x: -3.2, z: 100, money: 0 })(page);
  await page.goto("/games/lord-gravy");
  await page.getByRole("button", { name: "Look", exact: true }).click({ timeout: 30_000 });
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Put hands on hips" }).click();
  await page.getByRole("button", { name: "Take the £2 and go" }).click();
  await expect(page.getByText("Here’s your £2.")).toBeVisible();
  expect(errors).toEqual([]);
});

test("he can have a roast in Notting Hill, and comes out where he went in", async ({ page }) => {
  await startWith({ x: -235, z: 233.6, money: 20 })(page);
  await page.goto("/games/lord-gravy");
  await page.getByRole("button", { name: "Go in" }).click({ timeout: 30_000 });
  await expect(page.locator("#ladle")).toBeHidden();
  await page.keyboard.down("ArrowDown");
  await expect(page.locator("#ladle")).toBeVisible();
  await page.keyboard.up("ArrowDown");
  await expect(page.locator("#prompt")).toHaveText("The Duke of Wellington");
  await goToBar(page);
  await page.getByRole("button", { name: "Buy it (£14.50)" }).click();
  await expect(page.locator("#money")).toHaveText("£5.50");
});

test("The Oxford shuts after its roast, and is The Parakeet from 2024", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await startWith({ x: 55.5, z: -24.4, money: 30, sundays: 5 })(page);
  await page.goto("/games/lord-gravy");
  await expect(page.locator("#prompt")).toHaveText("The Oxford", { timeout: 30_000 });

  await startWith({ x: 55.5, z: -24.4, money: 30, sundays: 6, eatenAt: ["oxford"] })(page);
  await page.reload();
  await page.getByRole("button", { name: "Go in" }).click({ timeout: 30_000 });
  await expect(page.getByRole("heading", { name: "The ghost of some gravy" })).toBeVisible();

  await startWith({ x: 55.5, z: -24.4, money: 30, sundays: 400, eatenAt: ["oxford"] })(page);
  await page.reload();
  await expect(page.locator("#prompt")).toHaveText("The Parakeet", { timeout: 30_000 });
  await goToBar(page);
  await page.getByRole("button", { name: "Buy it (£26.50)" }).click();
  await expect(page.locator("#money")).toHaveText("£3.50");

  await startWith({ x: 55.5, z: -24.4, money: 5, sundays: 401, eatenAt: ["oxford", "parakeet"] })(page);
  await page.reload();
  await expect(page.locator("#prompt")).toHaveText("The Parakeet", { timeout: 30_000 });
  expect(errors).toEqual([]);
});

test("he can go back to Bar & Block in 2025, and it's haunted after that", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await startWith({ x: 183, z: 91.6, money: 20, sundays: 5, eatenAt: ["bar-and-block"] })(page);
  await page.goto("/games/lord-gravy");
  await goToBar(page);
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.locator("#talk-line")).toContainText("2025");

  await startWith({ x: 183, z: 91.6, money: 20, sundays: 430, eatenAt: ["bar-and-block"] })(page);
  await page.reload();
  await goToBar(page);
  await page.getByRole("button", { name: "Buy it (£17.50)" }).click();
  await expect(page.locator("#money")).toHaveText("£2.50");

  await startWith({ x: 183, z: 91.6, money: 5, sundays: 431, eatenAt: ["bar-and-block", "bar-and-block-2025"] })(page);
  await page.reload();
  await page.getByRole("button", { name: "Go in" }).click({ timeout: 30_000 });
  await expect(page.getByRole("heading", { name: "The ghost of some air conditioning" })).toBeVisible();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Find the remote" }).click();
  await expect(page.locator("#talk-line")).toContainText("pork chop");
  expect(errors).toEqual([]);
});

test("he can walk from King's Cross to Islington, and have the worst roast in London", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await startWith({ x: 226, z: 72, money: 20 })(page);
  await page.goto("/games/lord-gravy");
  await expect(page.locator("#loading")).toBeHidden({ timeout: 30_000 });
  await page.keyboard.down("ArrowRight");
  const savedX = () =>
    page.evaluate(() => {
      window.dispatchEvent(new Event("pagehide"));
      return JSON.parse(localStorage.getItem("lord-gravy-save-v1") ?? "{}").x as number;
    });
  await expect.poll(savedX, { timeout: 15_000 }).toBeGreaterThan(236);
  await page.keyboard.up("ArrowRight");
  await page.close();

  const second = await page.context().newPage();
  second.on("pageerror", (error) => errors.push(error.message));
  await startWith({ x: 256, z: 66.6, money: 20 })(second);
  await second.goto("/games/lord-gravy");
  await goToBar(second);
  await second.getByRole("button", { name: "Buy it (£14.50)" }).click();
  await expect(second.locator("#money")).toHaveText("£5.50");
  expect(errors).toEqual([]);
});

test("he has to rule on whether The Tamil Crown's is a roast dinner, and it goes in his passport", async ({ page }) => {
  await startWith({ x: 280, z: 88.6, money: 40 })(page);
  await page.goto("/games/lord-gravy");
  await goToBar(page);
  await page.getByRole("button", { name: "Buy it (£32)" }).click();
  await page.getByRole("button", { name: "Right then" }).click();
  await page.keyboard.down("ArrowLeft");
  await expect(page.locator("#prompt")).toHaveText("Something on the wall", SLOW_WALK);
  await page.keyboard.down("ArrowDown");
  await expect(page.locator("#prompt")).toHaveText("Your roast", SLOW_WALK);
  await page.keyboard.up("ArrowDown");
  await page.keyboard.up("ArrowLeft");
  await page.getByRole("button", { name: "Eat" }).click();
  for (let line = 0; line < 4; line += 1) await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "That’s my score" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Right then" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "It is NOT" }).click();
  await expect(page.getByRole("heading", { name: "It’s not a roast dinner" })).toBeVisible();
});

test("he gets one marrow a week from Jeremy Corncobyn", async ({ page }) => {
  await startWith({ x: 337.6, z: 27, money: 5 })(page);
  await page.goto("/games/lord-gravy");
  const talkToHim = () => page.getByRole("button", { name: "Talk", exact: true }).click({ timeout: 30_000 });
  await talkToHim();
  for (let line = 0; line < 2; line += 1) await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Eat the marrow" }).click();
  await talkToHim();
  await expect(page.locator("#talk-line")).toContainText("You’ve had yours");
});

test("there's a rally outside Jeremy Corncobyn's house for the 2017 election", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await startWith({ x: 337.6, z: 27, money: 5 })(page);
  await page.goto("/games/lord-gravy?date=2017-05-14");
  await expect(page.getByText(/JEREMY|MARROWS|NOT THE PEAS/).first()).toBeVisible({ timeout: 30_000 });
  await page.getByRole("button", { name: "Talk", exact: true }).click();
  await expect(page.locator("#talk-line")).toContainText("eleven teenagers");
  expect(errors).toEqual([]);
});

/** Eats at The Islington Town House, scores it, and gets asked how it was. */
const eatTheRoad = async (page: Page) => {
  await startWith({ x: 256, z: 66.6, money: 20 })(page);
  await page.goto("/games/lord-gravy");
  await goToBar(page);
  await page.getByRole("button", { name: "Buy it (£14.50)" }).click();
  await page.getByRole("button", { name: "Right then" }).click();
  await page.keyboard.down("ArrowLeft");
  await expect(page.locator("#prompt")).toHaveText("Something on the wall", SLOW_WALK);
  await page.keyboard.down("ArrowDown");
  await expect(page.locator("#prompt")).toHaveText("Your roast", SLOW_WALK);
  await page.keyboard.up("ArrowDown");
  await page.keyboard.up("ArrowLeft");
  await page.getByRole("button", { name: "Eat" }).click();
  for (let line = 0; line < 4; line += 1) await page.getByRole("button", { name: "Next" }).click();
  // Miles off, so that he doesn't win anything for it.
  await page.getByLabel("Score out of 10").fill("9");
  await page.getByRole("button", { name: "That’s my score" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Right then" }).click();
  await expect(page.getByRole("heading", { name: "How was it?" })).toBeVisible();
};

test("he says that the worst roast in London was fine, so he gets nothing back", async ({ page }) => {
  await eatTheRoad(page);
  await page.getByRole("button", { name: "“Fine, thanks.”" }).click();
  await page.getByRole("button", { name: "Right then" }).click();
  await expect(page.locator("#talk")).toBeHidden();
  await expect(page.locator("#money")).toHaveText("£5.50");
});

test("he holds out for half his money back", async ({ page }) => {
  await eatTheRoad(page);
  await page.getByRole("button", { name: "“It tasted like a ROAD.”" }).click();
  for (let line = 0; line < 2; line += 1) await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByRole("button", { name: "Take 25% (£3.63)" })).toBeVisible();
  await page.getByRole("button", { name: "Not good enough" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Take 50% (£7.25)" }).click();
  await expect(page.locator("#money")).toHaveText("£12.75");
});

test("he demands all of his money back, and gets thrown out with none of it", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await eatTheRoad(page);
  await page.getByRole("button", { name: "“It tasted like a ROAD.”" }).click();
  for (let line = 0; line < 2; line += 1) await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Not good enough" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "I want ALL of it" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Right then" }).click();
  // The ladle only comes out in the street.
  await expect(page.locator("#ladle")).toBeVisible();
  await expect(page.locator("#money")).toHaveText("£5.50");
  expect(errors).toEqual([]);
});

test("a pub can be tested from its own link, without touching the save", async ({ page }) => {
  await startWith({ x: 12, z: -8, money: 30, eatenAt: ["islington-town-house"] })(page);
  await page.goto("/games/lord-gravy?pub=islington-town-house");
  await goToBar(page);
  await page.getByRole("button", { name: "Buy it (£14.50)" }).click();
  await expect(page.locator("#money")).toHaveText("£85.50");
  const money = await page.evaluate(() => {
    window.dispatchEvent(new Event("pagehide"));
    return JSON.parse(localStorage.getItem("lord-gravy-save-v1") ?? "{}").money as number;
  });
  expect(money).toBe(30);
});

test("he says the right thing when he picks up a tin", async ({ page }) => {
  await startWith({ x: 4.5, z: -10, money: 5 })(page);
  await page.goto("/games/lord-gravy");
  await expect(page.locator("#quip")).toHaveText("Granules! Go and thicken something.", { timeout: 30_000 });
  await expect(page.locator("#granules")).toHaveText("3");
});

test("he can walk to Kentish Town from Camden, and give a man an edge", async ({ page }) => {
  await startWith({ x: 40, z: -36, money: 5 })(page);
  await page.goto("/games/lord-gravy");
  await expect(page.locator("#prompt")).toBeHidden({ timeout: 30_000 });
  await page.keyboard.down("d");
  await expect(page.locator("#prompt")).toHaveText("Welcome to Kentish Town", { timeout: 20_000 });
  await page.keyboard.up("d");

  await startWith({ x: 75, z: -43.6, money: 5 })(page);
  await page.reload();
  await page.getByRole("button", { name: "Talk" }).click({ timeout: 30_000 });
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Flick gravy at him" }).click();
  await expect(page.getByRole("heading", { name: "A man with an edge" })).toBeVisible();
});

test("he can take the train to Harrow, watch it go, and get home with no money", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await startWith({ x: 12, z: 33, money: 3 })(page);
  await page.goto("/games/lord-gravy");
  const board = page.locator("#tube");
  const skip = page.getByRole("button", { name: "Skip" });
  await page.getByRole("button", { name: "Go in" }).click({ timeout: 30_000 });
  await board.getByRole("button", { name: "Harrow-on-the-Hill: Get on (£2)" }).click();
  await expect(page.locator("#job")).toHaveText("The Metropolitan line to Harrow-on-the-Hill");
  await expect(skip).toBeEnabled();
  // All the way, so that everything on the line gets drawn.
  await expect(page.getByRole("heading", { name: "The Tube to Harrow-on-the-Hill" })).toBeVisible({ timeout: 90_000 });
  await page.getByRole("button", { name: "Next" }).click();
  await page.locator("#talk").getByRole("button").last().click();

  await page.getByRole("button", { name: "Go in" }).click();
  await board.getByRole("button", { name: "Camden Town: Get on (for nothing)" }).click();
  await skip.click();
  await expect(page.getByRole("heading", { name: "The Tube to Camden Town" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("he can ruin somebody's photo on Primrose Hill", async ({ page }) => {
  await startWith({ x: -67.3, z: -17, money: 5 })(page);
  await page.goto("/games/lord-gravy");
  await page.getByRole("button", { name: "Talk" }).click({ timeout: 30_000 });
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Get in the back of it" }).click();
  await expect(page.locator("#talk-line")).toContainText("big hairy moon");
});

test("he can't walk down the prettiest street in Notting Hill without being in the photos", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await startWith({ x: -247, z: 270, money: 5 })(page);
  await page.goto("/games/lord-gravy");
  await expect(page.locator("#loading")).toBeHidden({ timeout: 30_000 });
  await page.keyboard.down("ArrowRight");
  await expect(page.locator("#quip")).toContainText("CLICK", { timeout: 30_000 });
  await page.keyboard.up("ArrowRight");
  expect(errors).toEqual([]);
});

test("he can haggle with a mannequin on Camden Passage", async ({ page }) => {
  await startWith({ x: 290, z: 47.4, money: 5 })(page);
  await page.goto("/games/lord-gravy");
  await page.getByRole("button", { name: "Haggle" }).click({ timeout: 30_000 });
  await expect(page.getByRole("heading", { name: "A mannequin" })).toBeVisible();
});

test("he can get the Tube from Oxford Circus to Notting Hill once he has had a roast in both", async ({ page }) => {
  await startWith({ x: 40, z: 206.4, money: 5 })(page);
  await page.goto("/games/lord-gravy");
  await page.getByRole("button", { name: "Go in" }).click({ timeout: 30_000 });
  await expect(page.locator("#talk-line")).toContainText("until they’ve had a roast");

  await startWith({ x: 40, z: 206.4, money: 5, eatenAt: ["temper", "hillgate"] })(page);
  await page.reload();
  await page.getByRole("button", { name: "Go in" }).click({ timeout: 30_000 });
  const board = page.getByRole("dialog", { name: "Oxford Circus station" });
  await board.getByRole("button", { name: "Notting Hill Gate: Get on (£2)" }).click();
  await expect(page.getByRole("heading", { name: "The Tube to Notting Hill Gate" })).toBeVisible();
  await expect(page.locator("#money")).toHaveText("£3");
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Right then" }).click();
  await expect(page.locator("#prompt")).toHaveText("Notting Hill Gate station");
});

test("he can get the Tube home from King's Cross, but there's no escalator job in Notting Hill", async ({ page }) => {
  await startWith({ x: 170, z: 112.8, money: 5, eatenAt: ["rotunda"] })(page);
  await page.goto("/games/lord-gravy");
  await page.getByRole("button", { name: "Go in" }).click({ timeout: 30_000 });
  const board = page.getByRole("dialog", { name: "King’s Cross St Pancras station" });
  await expect(board.getByRole("button", { name: "Ask about the job" })).toBeVisible();
  await board.getByRole("button", { name: "Camden Town: Get on (£2)" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Right then" }).click();
  await expect(page.locator("#prompt")).toHaveText("Camden Town station");

  await startWith({ x: -185, z: 292.8, money: 5, eatenAt: ["hillgate"] })(page);
  await page.reload();
  await page.getByRole("button", { name: "Go in" }).click({ timeout: 30_000 });
  const west = page.getByRole("dialog", { name: "Notting Hill Gate station" });
  await expect(west).toBeVisible();
  await expect(west.getByRole("button", { name: "Ask about the job" })).toBeHidden();
});

test("he can shout platforms at King's Cross, once a week", async ({ page }) => {
  await startWith({ x: 159.2, z: 92.4, money: 0 })(page);
  await page.goto("/games/lord-gravy");
  await page.getByRole("button", { name: "Tap it" }).click({ timeout: 30_000 });
  const next = page.getByRole("button", { name: "Next" });
  await next.click();
  await next.click();
  await page.getByRole("button", { name: "Start a shift" }).click();
  const board = page.getByRole("dialog", { name: "King’s Cross: departures" });
  await expect(async () => {
    const shout = (await board.locator("#announcer-commuter").textContent())?.toLowerCase() ?? "";
    for (const row of await board.locator("li:not([hidden])").allTextContents()) {
      const [place, platform] = row.split("Platform ");
      if (shout.includes(place.toLowerCase())) await page.keyboard.press(platform);
    }
    await expect(board.locator("#announcer-clock")).toContainText("Earned £2", { timeout: 200 });
  }).toPass({ timeout: 20_000 });
  await board.getByRole("button", { name: "Walk off" }).click();
  await expect(page.locator("#talk-line")).toContainText("Lord Gravy earned £");
  await next.click();
  await next.click();
  await page.getByRole("button", { name: "Right then" }).click();
  await expect(page.locator("#money")).not.toHaveText("£0");
  await page.getByRole("button", { name: "Tap it" }).click();
  await expect(page.locator("#talk-line")).toContainText("no voice left");
});

test("he can get a job on the escalators, even where he hasn't had a roast", async ({ page }) => {
  await startWith({ x: 40, z: 206.4, money: 0 })(page);
  await page.goto("/games/lord-gravy");
  await page.getByRole("button", { name: "Go in" }).click({ timeout: 30_000 });
  const next = page.getByRole("button", { name: "Next" });
  await next.click();
  await next.click();
  await page.getByRole("button", { name: "Ask about the job" }).click();
  await next.click();
  await next.click();
  await next.click();
  await page.getByRole("button", { name: "Start a shift" }).click();
  await expect(page.locator("#job")).toContainText("s left · Earned £0");
  await expect(page.locator("#use")).toBeHidden();
  await expect(page.locator("#announcement")).toContainText("See it. Say it. Sorted.", { timeout: 15_000 });
  // Somebody will be on the left before long.
  await expect(async () => {
    await page.locator("#ladle").click();
    await expect(page.locator("#quip")).not.toBeEmpty({ timeout: 300 });
  }).toPass({ timeout: 20_000 });
});

test("he can have a shouting match at Speakers' Corner", async ({ page }) => {
  await startWith({ x: -66, z: 308.4, money: 0 })(page);
  await page.goto("/games/lord-gravy");
  await page.getByRole("button", { name: "Listen" }).click({ timeout: 30_000 });
  const next = page.getByRole("button", { name: "Next" });
  await next.click();
  await next.click();
  await page.getByRole("button", { name: "Get on the crate" }).click();
  await expect(page.locator("#job")).toContainText("Round 1/5 · 4 for on top");
  await expect(page.locator("#talk-choices button")).toHaveCount(3);
  await expect(next).toBeHidden();
  // The keys that walk also go up and down the list.
  await page.keyboard.press("ArrowDown");
  await expect(page.locator("#talk-choices button").nth(1)).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#talk-speaker")).toHaveText("The crowd");
  await page.getByRole("button", { name: "Right then" }).click();
  await expect(page.locator("#job")).toContainText("Round 2/5");
});

test("he can walk down Hampstead Road into Soho", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  test.setTimeout(60_000);
  await startWith({ x: 75, z: 205, money: 0 })(page);
  await page.goto("/games/lord-gravy");
  await expect(page.locator("#money")).toHaveText("£0", { timeout: 30_000 });
  // Oxford Street is full of buses, so he waits for the lights at the crossing.
  await page.waitForTimeout(22_000);
  await page.keyboard.down("ArrowDown");
  await expect
    .poll(() =>
      page.evaluate(() => {
        window.dispatchEvent(new Event("pagehide"));
        return JSON.parse(localStorage.getItem("lord-gravy-save-v1") ?? "{}").z as number;
      }),
      SLOW_WALK
    )
    .toBeGreaterThan(216);
  await page.keyboard.up("ArrowDown");
  expect(errors).toEqual([]);
});

test("Anita Basting takes him in hand", async ({ page }) => {
  await startWith({ x: 77, z: 257, money: 0 })(page);
  await page.goto("/games/lord-gravy");
  await page.getByRole("button", { name: "Talk" }).click({ timeout: 30_000 });
  for (let i = 0; i < 3; i += 1) await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Do your worst" }).click();
  await expect(page.locator("#talk-line")).toContainText("boa");
  const lessons = await page.evaluate(() => {
    window.dispatchEvent(new Event("pagehide"));
    return JSON.parse(localStorage.getItem("lord-gravy-save-v1") ?? "{}").lessons as number;
  });
  expect(lessons).toBe(1);
});

test("he can sell his boa to the hen party", async ({ page }) => {
  await startWith({ x: 113, z: 257, money: 0, lessons: 2 })(page);
  await page.goto("/games/lord-gravy");
  await page.getByRole("button", { name: "Talk" }).click({ timeout: 30_000 });
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Sell the boa (£12)" }).click();
  await expect(page.locator("#money")).toHaveText("£12");
});

test("Anita's Loud Night starts once he has all her acts, and is lost if he does nothing", async ({ page }) => {
  test.setTimeout(90_000);
  await startWith({ x: 77, z: 257, money: 0, lessons: 3, acts: ["act-voice", "act-speaker", "act-girls"] })(page);
  await page.goto("/games/lord-gravy");
  await expect(page.locator("#objective")).toHaveText("Go back to Anita", { timeout: 30_000 });
  await page.getByRole("button", { name: "Talk" }).click();
  for (let i = 0; i < 2; i += 1) await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Turn it UP" }).click();
  await expect(page.locator("#job")).toContainText("Volume 100%");
  await expect(page.locator("#talk-line")).toContainText("They got the plug", { timeout: 60_000 });
});

test("Anita is always up for another Loud Night", async ({ page }) => {
  test.setTimeout(90_000);
  await startWith({ x: 77, z: 257, money: 0, lessons: 4, acts: ["act-voice", "act-speaker", "act-girls"] })(page);
  await page.goto("/games/lord-gravy");
  await page.getByRole("button", { name: "Talk", exact: true }).click({ timeout: 30_000 });
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Again!" }).click();
  await expect(page.locator("#job")).toContainText("Volume 100%");
});

test("the sound is off until he switches it on, and stays on next time", async ({ page }) => {
  test.setTimeout(90_000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await startWith({ x: 77, z: 257, money: 0 })(page);
  await page.goto("/games/lord-gravy");
  const button = page.locator("#sound");
  await expect(page.locator("#money")).toHaveText("£0", { timeout: 30_000 });
  // Playwright's WebKit has no sound on some computers, so there is nothing to switch on.
  if (!(await page.evaluate(() => "AudioContext" in window))) {
    await expect(button).toBeHidden();
    await page.keyboard.press("m");
    expect(errors).toEqual([]);
    return;
  }
  await expect(button).toHaveText("Sound: off");
  await button.click();
  await expect(button).toHaveText("Sound: on");
  // Something to hear.
  await page.keyboard.press("Space");
  await page.reload();
  await expect(button).toHaveText("Sound: on");
  await page.keyboard.press("m");
  await expect(button).toHaveText("Sound: off");
  expect(errors).toEqual([]);
});

test("the Soho Silence Society shush him for using his ladle", async ({ page }) => {
  await startWith({ x: 89, z: 221, money: 0 })(page);
  await page.goto("/games/lord-gravy");
  await expect(page.locator("#money")).toHaveText("£0", { timeout: 30_000 });
  // They wait for a gap in the conversation, so it can take a few goes.
  await expect(async () => {
    await page.keyboard.press("Space");
    await expect(page.locator("#quip")).toHaveText(/SHHHH|decibels|PERCUSSION/, { timeout: 500 });
  }).toPass({ timeout: 20_000 });
});

test("the streets can be drawn in every season and during every event", async ({ page }) => {
  test.setTimeout(90_000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await startWith({ x: 3.5, z: 23, money: 0 })(page);
  for (const [date, shown] of [
    ["2016-12-18", "Sun 18 Dec 2016"],
    ["2017-01-15", "Sun 15 Jan 2017"],
    ["2017-03-26", "Sun 26 Mar 2017"],
    ["2017-04-16", "Sun 16 Apr 2017"],
    ["2017-07-02", "Sun 2 Jul 2017"],
    ["2017-10-29", "Sun 29 Oct 2017"],
    ["2017-11-05", "Sun 5 Nov 2017"],
    ["2018-12-16", "Sun 16 Dec 2018"],
    ["2025-05-11", "Sun 11 May 2025"],
  ]) {
    await page.goto(`/games/lord-gravy?date=${date}`);
    await expect(page.locator("#date")).toHaveText(shown, { timeout: 30_000 });
    // Long enough to have drawn a few frames.
    await page.waitForTimeout(500);
    expect(errors, shown).toEqual([]);
  }
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("most of the stats are in a menu, and the first tap goes full screen", async ({ page, browserName }) => {
    await startWith({ x: 3.5, z: 23, money: 7 })(page);
    await page.goto("/games/lord-gravy");
    const menu = page.locator("#menu-open");
    await expect(page.locator("#money")).toHaveText("£7", { timeout: 30_000 });
    await expect(page.locator("#energy")).toBeVisible();
    for (const id of ["money", "reputation", "passport-open", "zoom"]) await expect(page.locator(`#${id}`)).toBeHidden();

    await menu.tap();
    for (const id of ["money", "reputation", "passport-open", "zoom"]) await expect(page.locator(`#${id}`)).toBeVisible();
    if (browserName === "chromium") {
      const isFullScreen = () => page.evaluate(() => document.fullscreenElement !== null);
      await expect.poll(isFullScreen).toBe(true);
      await page.locator("#full-screen").tap();
      await expect.poll(isFullScreen).toBe(false);
    }

    await page.locator("#passport-open").tap();
    await expect(page.getByRole("dialog", { name: "Roast Passport" })).toBeVisible();
    await expect(page.locator("#reputation")).toBeHidden();
  });
});
