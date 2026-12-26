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
