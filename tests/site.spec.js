import { existsSync } from "node:fs";
import { expect, test } from "@playwright/test";

const pages = ["home", "work", "reel", "skills", "album", "about", "contact"];

// Anything the browser complains about fails the test: script errors, missing files, blocked content.
test.beforeEach(async ({ page }, info) => {
  const problems = (info.problems = []);
  page.on("pageerror", e => problems.push(`script error: ${e.message}`));
  page.on("console", m => ["error", "warning"].includes(m.type()) && problems.push(m.text()));
  page.on("response", r => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
});
test.afterEach(({ page: _page }, info) => expect(info.problems).toEqual([]));

for (const id of pages) {
  test(`${id} opens without errors and fits the screen`, async ({ page }) => {
    await page.goto(`/#${id}`);
    await expect(page.locator(".view.active")).toHaveAttribute("id", id);
    await expect(page.locator(".view.active")).toBeVisible();
    await page.waitForLoadState("networkidle");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

test("the menu moves between pages", async ({ page }) => {
  await page.goto("/");
  await page.locator("#menu").click();
  await page.locator("#nav a[href='#about']").click();
  await expect(page.locator(".view.active")).toHaveAttribute("id", "about");
  await page.goBack();
  await expect(page.locator(".view.active")).toHaveAttribute("id", "home");
});

test("a project opens and closes", async ({ page }) => {
  await page.goto("/#work");
  await page.locator("#projects button").first().click();
  await expect(page.locator("#dialog")).toBeVisible();
  await page.locator("#close").click();
  await expect(page.locator("#dialog")).toBeHidden();
});

test("every file and link in content.js is good", async ({ page }) => {
  await page.goto("/");
  const content = await page.evaluate(() => CONTENT);
  const found = [];
  const walk = v => { if (typeof v === "string") found.push(v); else if (v && typeof v === "object") Object.values(v).forEach(walk); };
  walk(content);
  const files = found.filter(v => /^(photos|work)\//.test(v));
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
