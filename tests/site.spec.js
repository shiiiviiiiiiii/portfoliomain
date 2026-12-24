import { existsSync } from "node:fs";
import { expect, test } from "@playwright/test";

const pages = ["home", "about", "skills", "work", "contact"];

// Anything the browser complains about fails the test: script errors, missing files, blocked content.
test.beforeEach(async ({ page }, info) => {
  const problems = (info.problems = []);
  page.on("pageerror", e => problems.push(`script error: ${e.message}`));
  page.on("console", m => ["error", "warning"].includes(m.type()) && problems.push(m.text()));
  page.on("response", r => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
});
test.afterEach(({ page: _page }, info) => expect(info.problems).toEqual([]));

// The page on screen is the one whose link is marked in the header. Home has no header.
const isOpen = async (page, id) => {
  if (id === "home") return expect(page.locator(".home h1")).toBeVisible();
  await expect(page.locator(`.nav a[aria-current="page"]`)).toHaveAttribute("href", `#${id}`);
  await expect(page.locator(".top h1")).toBeVisible();
};

for (const id of pages) {
  test(`${id} opens without errors and fits the screen`, async ({ page }) => {
    await page.goto(`/#${id}`);
    await isOpen(page, id);
    await page.waitForLoadState("networkidle");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(await page.evaluate(() => document.fonts.check('80px "Shivam Display"')), "heading font").toBe(true);
    await expect(page.locator(".inked:not(.later)")).toHaveCount(0);
  });
}

test("the menu moves between pages", async ({ page }) => {
  await page.goto("/");
  await page.locator(".menu a[href='#about']").click();
  await isOpen(page, "about");
  await page.locator(".nav a[href='#work']").click();
  await isOpen(page, "work");
  await page.goBack();
  await isOpen(page, "about");
});

test("addresses from the first version still work", async ({ page }) => {
  for (const [old, id] of [["reel", "work"], ["album", "about"], ["service", "skills"]]) {
    await page.goto(`/#${old}`);
    await isOpen(page, id);
  }
});

test("posters flip and films play", async ({ page }) => {
  await page.goto("/#work");
  const designs = page.locator(".item", { hasText: "Graphic design" }), name = designs.locator(".now");
  const first = await name.textContent();
  await designs.locator("[data-next]").click();
  await expect(name).not.toHaveText(first);
  const film = page.locator(".item", { has: page.getByRole("heading", { name: "Film", exact: true }) });
  await film.locator("[data-play]").click();
  await expect(film.locator("[data-play]")).toHaveText("Pause film");
  await film.locator("[data-next]").click();
  await expect(film.locator(".now")).toHaveText("Fin.");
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
