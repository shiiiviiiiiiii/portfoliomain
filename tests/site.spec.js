import { existsSync } from "node:fs";
import { expect, test } from "@playwright/test";

const pages = ["home", "approach", "contact", "work/roomie", "work/film"];

// Anything the browser complains about fails the test: script errors, missing files, blocked content.
test.beforeEach(async ({ page }, info) => {
  const problems = (info.problems = []);
  page.on("pageerror", e => problems.push(`script error: ${e.message}`));
  // Without a graphics chip, as on GitHub, Chrome notes that showing a WebGL page is slow. The site cannot cause or avoid that.
  const slow = /GL Driver Message .*GPU stall due to ReadPixels/;
  page.on("console", m => ["error", "warning"].includes(m.type()) && !slow.test(m.text()) && problems.push(m.text()));
  page.on("response", r => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
});
test.afterEach(({ page: _page }, info) => expect(info.problems).toEqual([]));

const ready = page => expect(page.locator("body")).not.toHaveClass(/wait/, { timeout: 15_000 });
const front = (page, name) => expect(page.locator(".list li.on")).toContainText(name, { timeout: 15_000 });      // a busy machine draws the reel slowly
// Uses reduced motion unless a test says otherwise, so nothing moves on its own.
const open = async (page, id = "home") => { await page.goto(`/#${id}`); await ready(page); await expect(page.locator(".veil")).toBeHidden(); };
// The canvas has to show something: a blank one compresses to almost nothing.
const drawn = async page => expect((await page.locator("#gl").screenshot()).length).toBeGreaterThan(20_000);

for (const id of pages) {
  test(`${id} opens without errors and fits the screen`, async ({ page }) => {
    await open(page, id);
    await page.waitForLoadState("networkidle");
    await drawn(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(await page.evaluate(() => document.fonts.check('12px "IBM Plex Mono"')), "text font").toBe(true);
  });
}

test("the opening counts to 100, then the reel appears", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {                               // note every number from the start: the page can load slower than it counts
    window.counts = [];
    new MutationObserver(() => { const n = parseInt(document.querySelector(".load .count")?.textContent, 10); if (n !== window.counts.at(-1)) window.counts.push(n); }).observe(document, { childList: true, subtree: true, characterData: true });
  });
  await page.goto("/");
  await ready(page);
  const counts = await page.evaluate(() => window.counts.filter(n => !Number.isNaN(n)));
  expect(counts.length, "steps in the count").toBeGreaterThan(1);
  expect(counts).toEqual([...counts].sort((a, b) => a - b));
  expect(counts.at(-1)).toBe(100);
  await front(page, "Roomie");
  await expect(page.locator(".list li").first().locator(".seen").first()).toHaveText("Roomie");      // the letters settle
  await expect(page.locator(".list li")).toHaveCount(await page.evaluate(() => CONTENT.work.length));
});

test("the reel moves with the wheel and the keys", async ({ page }, info) => {
  await open(page);
  await page.keyboard.press("ArrowDown");
  await front(page, "Cloud41");
  await page.keyboard.press("ArrowUp");
  await front(page, "Roomie");
  if (info.project.name === "phone") return;                     // phones have no wheel
  await page.mouse.move(40, 300); await page.mouse.wheel(0, 240); await page.mouse.wheel(0, 120);
  await front(page, "Cloud41");
});

test("a project opens, shows its information and closes", async ({ page }) => {
  await open(page);
  await page.locator(".list a").nth(1).click();
  await expect(page).toHaveURL(/#work\/cloud41$/);
  await page.getByRole("button", { name: "Project info" }).click();
  await expect(page.locator(".info h2")).toContainText("Cloud41");
  await expect(page.locator(".info")).toContainText("15 page designs");
  await page.keyboard.press("Escape");
  await expect(page.locator(".info")).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/#home$/);
  await expect(page.locator(".gal .btn")).toBeHidden();
  await front(page, "Cloud41");
});

test("dragging moves the gallery, and a click closes it", async ({ page }, info) => {
  test.skip(info.project.name === "phone", "drags with a mouse");
  await open(page, "work/roomie");
  await page.mouse.move(640, 400); await page.mouse.down(); await page.mouse.move(400, 300, { steps: 5 }); await page.mouse.up();
  await expect(page).toHaveURL(/#work\/roomie$/);
  expect(await page.evaluate(() => Scene.S.toX)).toBeGreaterThan(200);
  await page.mouse.click(640, 400);
  await expect(page).toHaveURL(/#home$/);
});

test("the cursor pulls the picture with it, then lets go", async ({ page }, info) => {
  test.skip(info.project.name === "phone", "phones have no cursor");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/"); await ready(page);
  await page.evaluate(() => { window.most = 0; const f = Scene.S.onFrame; Scene.S.onFrame = dt => { window.most = Math.max(window.most, Scene.S.drag); f(dt); }; });
  await page.mouse.move(300, 400); await page.mouse.move(900, 420, { steps: 12 });
  await expect.poll(() => page.evaluate(() => window.most)).toBeGreaterThan(.05);
  await expect.poll(() => page.evaluate(() => Scene.S.drag), { timeout: 15_000 }).toBe(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.evaluate(() => { window.most = 0; });
  await page.mouse.move(300, 400, { steps: 12 });
  expect(await page.evaluate(() => window.most)).toBe(0);
});

test("films play", async ({ page }) => {
  await open(page, "work/film");
  await page.getByRole("button", { name: "Project info" }).click();
  await page.getByRole("button", { name: "Play Fin." }).click();
  await expect(page.locator(".film video")).toHaveJSProperty("paused", false, { timeout: 15_000 });      // a big file, so give it time
  await page.locator(".film button").click();
  await expect(page.locator(".film")).toBeHidden();
});

test("clicking a still in a gallery plays its video", async ({ page }) => {
  await open(page, "work/campus-uncovered");
  const [hint, info] = await Promise.all([page.locator(".gal .bc").boundingBox(), page.getByRole("button", { name: "Project info" }).boundingBox()]);
  expect(hint.x + hint.width, "the hint stays clear of the button").toBeLessThanOrEqual(info.x);
  await page.evaluate(() => { Scene.S.toY = Scene.galleryAt().stepY; });               // move to the picture below the logo
  await expect.poll(() => page.evaluate(() => Scene.S.panY)).toBeGreaterThan(100);
  const { width, height } = page.viewportSize();
  await page.mouse.click(width / 2, height / 2);
  await expect(page.locator(".film p")).toHaveText("G Block wali Aunty");
  await page.keyboard.press("Escape");
  await expect(page.locator(".film")).toBeHidden();
  await expect(page).toHaveURL(/#work\/campus-uncovered$/);
});

test("the approach page moves through its lines", async ({ page }, info) => {
  await open(page, "approach");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("how I work");
  await expect.poll(() => page.evaluate(() => Scene.S.travel)).toBe(1);
  await page.keyboard.press("ArrowDown");
  await expect.poll(() => page.evaluate(() => Scene.S.travel)).toBe(2);
  if (info.project.name === "phone") return;
  await page.mouse.move(400, 400); await page.mouse.wheel(0, 200);
  await expect.poll(() => page.evaluate(() => Scene.S.travel)).toBeGreaterThan(2);
});

test("the letter checks itself and offers choices", async ({ page }) => {
  await open(page, "contact");
  const topics = page.locator("[data-list=topics]");
  await topics.click();
  await expect(topics.locator(".real")).toHaveText("a product role");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByRole("status")).toHaveText("Add your name first");
  await page.getByLabel("your name").fill("Asha"); await page.getByLabel("company").fill("Acme"); await page.getByLabel("your email").fill("not an email");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByRole("status")).toHaveText("That email address doesn’t look right");
  await page.getByLabel("your email").fill("asha@example.com");
  await expect(page.locator("form")).toHaveClass(/ready/);
  await expect(page.getByRole("link", { name: "+91" })).toHaveAttribute("href", /^tel:\+91/);
});

test("the pages link to each other", async ({ page }, info) => {
  await open(page);
  const go = async name => { if (info.project.name === "phone") { await page.locator(".open").click(); await page.locator(".menu nav").getByRole("link", { name }).click(); } else await page.locator(".head").getByRole("link", { name }).click(); };
  await go("Contacts"); await expect(page.locator("form")).toBeVisible();
  await go("Approach"); await expect(page).toHaveTitle(/^Approach/);
  await page.goBack(); await expect(page.locator("form")).toBeVisible();
  await page.locator(".logo").click(); await expect(page.locator(".list")).toBeVisible();
});

test("addresses from earlier versions still work", async ({ page }) => {
  for (const [was, title] of [["about", /^Approach/], ["skills", /^Approach/], ["work", /^Shivam Kumar/], ["work/graphic-design", /^Graphic design/]]) {
    await page.goto("about:blank"); await open(page, was);
    await expect(page).toHaveTitle(title);
  }
});

test("the lights and the sound can be switched", async ({ page }, info) => {
  await open(page);
  if (info.project.name === "phone") await page.locator(".open").click();
  await page.locator(info.project.name === "phone" ? ".menu .lights" : ".head .lights").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await ready(page);
  const snd = page.locator(info.project.name === "phone" ? ".snd2" : ".h3 .snd");
  await snd.click(); await expect(snd).toHaveAttribute("aria-pressed", "true");
  await snd.click(); await expect(snd).toHaveAttribute("aria-pressed", "false");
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
