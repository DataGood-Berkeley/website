import { test, expect } from "@playwright/test";
import { APPLY, SERVER } from "../config/join";

test("exported pages hydrate, navigate and preserve recruitment settings", async ({ page }, info) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("response", response => {
    if (response.status() >= 400) errors.push(response.url());
  });
  await page.goto("/");
  const heart = page.locator("canvas").first();
  await expect(heart).toBeVisible();
  await expect.poll(() => heart.evaluate(canvas => canvas.getAttribute("width"))).toBeTruthy();
  await heart.press("ArrowRight");
  await expect(page.getByRole("link", { name: "Hosted by the OCF" })).toHaveAttribute("href", "https://www.ocf.berkeley.edu/");
  for (const [label, path] of [["Projects", "/projects"], ["Team", "/team"], ["About", "/about"], ["Culture", "/student-life"], ["Join", "/join"]]) {
    const menu = page.getByRole("button", { name: "Menu" });
    if (await menu.isVisible()) await menu.click();
    await page.getByRole("navigation").getByRole("link", { name: label, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(path + "$"));
    await expect(page.locator("footer")).toContainText("We take full responsibility");
    if (path === "/projects" || path === "/team") {
      await page.locator('[aria-haspopup="dialog"]').first().click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).toHaveCount(0);
    }
    if (path === "/student-life" || path === "/join") {
      const apply = page.getByText(APPLY.label, { exact: true });
      expect(await apply.count()).toBeGreaterThan(0);
      for (const link of await apply.all()) {
        if (APPLY.closed) {
          await expect(link).toHaveAttribute("aria-disabled", "true");
          expect(await link.getAttribute("href")).toBeNull();
        } else await expect(link).toHaveAttribute("href", APPLY.href);
      }
      await expect(page.getByText(SERVER.label, { exact: true }).first()).toHaveAttribute("href", SERVER.href);
    }
    if (path === "/student-life") {
      const file = info.project.name === "mobile" ? "hero-bonfire-phone.webp" : "hero-bonfire.webp";
      await expect.poll(() => page.locator("picture img").first().evaluate(img => (img as HTMLImageElement).currentSrc)).toContain(file);
    }
  }
  await expect(page.locator("#tracks")).toBeAttached();
  await expect.poll(() => page.locator("main canvas[width]").count()).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});

for (const group of ["team", "projects", "student-life", "home"]) {
  test(`${group} loads every gallery image after a rate-limited response`, async ({ page }) => {
    let attempts = 0;
    const urls: string[] = [];
    page.on("request", request => {
      if (request.url().startsWith("http")) urls.push(request.url());
    });
    await page.route(`**/galleries/${group}.json`, route => {
      attempts++;
      if (attempts === 1) return route.fulfill({ status: 429 });
      return route.continue();
    });
    await page.goto(group === "home" ? "/" : "/" + group);
    const photos = page.locator(`img[data-gallery="${group}"]`);
    await expect(photos.first()).toBeAttached();
    const total = await photos.count();
    expect(total).toBeGreaterThan(1);
    await expect.poll(() => photos.evaluateAll(elements => elements.filter(element => {
      const img = element as HTMLImageElement;
      return img.complete && img.naturalWidth > 1 && img.currentSrc.startsWith("data:image/");
    }).length), { timeout: 10000 }).toBe(total);
    expect(attempts).toBe(2);
    // Include the document, JS, fonts and the simulated retry in the cold-load budget.
    expect(urls.length, urls.join("\n")).toBeLessThanOrEqual(20);
    if (group === "team") {
      await page.locator('[aria-haspopup="dialog"]').last().click();
      const portrait = page.locator("dialog img");
      await expect.poll(() => portrait.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(1);
      expect(attempts).toBe(2);
    }
  });
}

test("footer centers the social row and the OCF badge", async ({ page }) => {
  await page.goto("/");
  const footer = page.locator("footer");
  const badge = footer.getByRole("img", { name: "Hosted by the OCF" });
  await badge.scrollIntoViewIfNeeded();
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const bounds = await footer.boundingBox();
  const first = await footer.getByRole("link", { name: "Facebook" }).boundingBox();
  const last = await footer.getByRole("link", { name: "LinkedIn" }).boundingBox();
  const image = await badge.boundingBox();
  if (!bounds || !first || !last || !image) throw new Error("Missing footer content");
  const center = bounds.x + bounds.width / 2;
  expect(Math.abs((first.x + last.x + last.width) / 2 - center)).toBeLessThan(1);
  expect(Math.abs(image.x + image.width / 2 - center)).toBeLessThan(1);
  expect(image.y).toBeGreaterThan(last.y + last.height);
});
