import { existsSync } from "node:fs";
import { expect, test } from "@playwright/test";

const pages = ["home", "about", "work", "work/roomie", "work/film", "work/graphic-design", "contact"];

// Anything the browser complains about fails the test: script errors, missing files, blocked content.
test.beforeEach(async ({ page }, info) => {
  const problems = (info.problems = []);
  page.on("pageerror", e => problems.push(`script error: ${e.message}`));
  page.on("console", m => ["error", "warning"].includes(m.type()) && problems.push(m.text()));
  page.on("response", r => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
});
test.afterEach(({ page: _page }, info) => expect(info.problems).toEqual([]));

// Each page has its own main heading.
const headings = { home: "Shivam Kumar", about: "developer.", work: "works.", "work/roomie": "Roomie", "work/film": "Film", "work/graphic-design": "Graphic design", contact: "contact me." };
const isOpen = (page, id) => expect(page.getByRole("heading", { level: 1, name: headings[id], exact: true })).toBeVisible();

for (const id of pages) {
  test(`${id} opens without errors and fits the screen`, async ({ page }) => {
    await page.goto(`/#${id}`);
    await isOpen(page, id);
    await page.waitForLoadState("networkidle");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(await page.evaluate(() => document.fonts.check('700 80px "Space Grotesk"')), "heading font").toBe(true);
  });
}

test("the menu moves between pages", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.locator(".drawer a[href='#about']").click();
  await isOpen(page, "about");
  await expect(page.locator(".drawer")).toBeHidden();
  await page.locator(".foot a[href='#work']").click();
  await isOpen(page, "work");
  await page.goBack();
  await isOpen(page, "about");
});

test("Escape closes the menu", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.keyboard.press("Escape");
  await expect(page.locator(".drawer")).toBeHidden();
  await expect(page.getByRole("button", { name: "Open menu" })).toBeFocused();
});

test("the opening plays, then projects open with the columns", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(page.locator(".wipe.room")).toBeVisible();
  await expect(page.locator(".wipe")).toBeHidden({ timeout: 10_000 });
  await expect(page.locator(".stage video")).toHaveJSProperty("paused", false);
  await page.locator(".grow .btn").click();                     // an ordinary link: no columns
  await isOpen(page, "about");
  await page.locator(".foot a[href='#work']").click();
  await page.locator(".tell a[href='#work/roomie']").first().click();
  await expect(page.locator(".wipe.trip")).toBeVisible();
  await isOpen(page, "work/roomie");
  await expect(page.locator(".wipe")).toBeHidden();
  await page.reload();
  await expect(page.locator(".wipe.sign")).toBeVisible();       // other pages open with the wordmark
  await expect(page.locator(".wipe")).toBeHidden({ timeout: 10_000 });
});

test("works can be searched and filtered", async ({ page }) => {
  await page.goto("/#work");
  const tiles = page.locator(".tiles a");
  await expect(tiles).toHaveCount(await page.evaluate(() => CONTENT.work.length));
  await page.getByRole("button", { name: "Analytics", exact: true }).click();
  await expect(tiles).toHaveCount(1);
  await expect(tiles).toContainText("Product Growth Analytics");
  await page.getByRole("button", { name: "All", exact: true }).click();
  await page.getByRole("searchbox").fill("salesforce");
  await expect(tiles).toHaveCount(1);
  await page.getByRole("searchbox").fill("zzz");
  await expect(page.getByText("No works match that search")).toBeVisible();
});

test("addresses from earlier versions still work", async ({ page }) => {
  for (const [old, id] of [["reel", "work"], ["album", "about"], ["service", "about"], ["skills", "about"]]) {
    await page.goto(`/#${old}`);
    await isOpen(page, id);
  }
});

test("dark mode is remembered", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Dark mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("the works slider moves and films play", async ({ page }, info) => {
  await page.goto("/");
  await page.locator(".thumbs button").nth(1).click();
  await expect(page.locator(".slide.on h3")).toHaveText("Cloud41");
  if (info.project.name === "desktop") {
    await page.getByRole("button", { name: "Next project" }).click();
    await expect(page.locator(".slide.on h3")).toHaveText("Product Growth Analytics");
  }
  await page.goto("/#work/film");
  await page.locator("[data-play]").nth(1).click();
  await expect(page.locator("[data-play]").nth(1)).toHaveText("Pause film");
  await page.locator("[data-play]").nth(0).click();
  await expect(page.locator("[data-play]").nth(1)).toHaveText("Play film");
});

test("every file and link in content.js is good", async ({ page }) => {
  await page.goto("/");
  const content = await page.evaluate(() => CONTENT);
  const found = [];
  const walk = v => { if (typeof v === "string") found.push(v); else if (v && typeof v === "object") Object.values(v).forEach(walk); };
  walk(content);
  const files = found.filter(v => /^work\//.test(v));
  expect(files.length).toBeGreaterThan(0);
  expect(files.filter(f => !existsSync(f)), "missing files").toEqual([]);
  expect(found.filter(v => /^(http:|javascript:)/i.test(v)), "unsafe links").toEqual([]);
});

test("the security policy blocks injected scripts", async ({ page }, info) => {
  await page.goto("/");
  const ran = await page.evaluate(() => {
    const s = document.createElement("script"); s.textContent = "window.injected = true"; document.head.append(s);
    return !!window.injected;
  });
  expect(ran).toBe(false);
  await expect.poll(() => info.problems.length).toBeGreaterThan(0);
  expect(info.problems.every(p => p.includes("Content Security Policy"))).toBe(true);
  info.problems.length = 0;                        // that complaint is the point of this test
});

test("scrolling follows the wheel at once", async ({ page }, info) => {
  test.skip(info.project.name === "phone", "phones have no wheel");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/#work");
  await isOpen(page, "work");
  await expect(page.locator(".wipe")).toBeHidden({ timeout: 10_000 });
  await page.waitForLoadState("networkidle");
  // Time from the first movement to the end, so a slow machine starting up doesn't count.
  await page.evaluate(() => {
    let start; window.took = 0;
    addEventListener("scroll", () => { start ??= performance.now(); if (scrollY >= 599) window.took ||= performance.now() - start + 1; });
  });
  await page.mouse.move(600, 400);
  await page.mouse.wheel(0, 600);
  await expect.poll(() => page.evaluate(() => window.took)).toBeGreaterThan(0);
  expect(await page.evaluate(() => window.took)).toBeLessThan(400);
});
