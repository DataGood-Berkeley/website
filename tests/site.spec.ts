import { test, expect } from "@playwright/test";
import { APPLY, SERVER } from "../config/join";
import { CLIENT_IDS, EMAIL_LINK } from "../config/partner";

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

test("partner links open the partner page, which loads its images and prefilled email", async ({ page }, info) => {
  const urls: string[] = [];
  page.on("request", request => {
    if (request.url().startsWith("http")) urls.push(request.url());
  });
  await page.goto("/partner");
  const photo = page.getByAltText("Five DataGood members in suits");
  await expect.poll(() => photo.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(1);
  const logos = page.locator('img[data-gallery="projects"]');
  await expect(logos).toHaveCount(CLIENT_IDS.length);
  await expect.poll(() => logos.evaluateAll(elements => elements.filter(element => {
    const img = element as HTMLImageElement;
    return img.naturalWidth > 1 && img.currentSrc.startsWith("data:image/");
  }).length)).toBe(CLIENT_IDS.length);
  expect(urls.length, urls.join("\n")).toBeLessThanOrEqual(20);
  const email = page.getByRole("main").getByRole("link", { name: "Email us" });
  await expect(email).toHaveCount(2);
  for (const link of await email.all()) await expect(link).toHaveAttribute("href", EMAIL_LINK);

  const partner = page.getByRole("link", { name: "Partner with us" });
  const header = page.locator("header");
  const logo = header.getByRole("link", { name: "datagood home" });
  const link = header.getByRole("link", { name: "Partner with us" });
  const menu = header.getByRole("button", { name: "Menu" });
  const mobile = info.project.name === "mobile";
  for (const path of ["/", "/projects"]) {
    await page.goto(path);
    for (const item of await partner.all()) await expect(item).toHaveAttribute("href", "/partner");
    if (path === "/") {
      // The logo and, on desktop, the partner link stay hidden until the hero's heart scrolls behind the header.
      const pastHero = () => page.evaluate(() => window.scrollTo(0, window.innerHeight));
      const revealed = mobile ? [logo] : [logo, link];
      for (const item of revealed) await expect(item).toBeHidden();
      await pastHero();
      for (const item of revealed) await expect(item).toBeVisible();
      await page.evaluate(() => window.scrollTo(0, 0));
      for (const item of revealed) await expect(item).toBeHidden();
      if (!mobile) await pastHero();
    }
    if (mobile) {
      // On mobile the partner link is in the menu, even at the top of the home page.
      await expect(link).toBeHidden();
      await menu.click();
    }
    await link.click();
    await expect(page).toHaveURL(/\/partner$/);
    if (mobile) await menu.click();
    await expect(link).toHaveAttribute("aria-current", "page");
  }
  await page.goto("/projects");
  await page.locator('[aria-haspopup="dialog"]').first().click();
  await page.getByRole("dialog").getByRole("link", { name: "Partner with us" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Bring us a problem" })).toBeVisible();
});

test("footer is one row on desktop and stacks from the left on mobile", async ({ page }, info) => {
  await page.goto("/");
  const footer = page.locator("footer");
  const badge = footer.getByRole("img", { name: "Hosted by the OCF" });
  await badge.scrollIntoViewIfNeeded();
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const bounds = await footer.boundingBox();
  const email = await footer.locator('a[href^="mailto:"]').boundingBox();
  const first = await footer.getByRole("link", { name: "Facebook" }).boundingBox();
  const last = await footer.getByRole("link", { name: "LinkedIn" }).boundingBox();
  const image = await badge.boundingBox();
  const disclaimer = await footer.locator("p").boundingBox();
  if (!bounds || !email || !first || !last || !image || !disclaimer) throw new Error("Missing footer content");
  const rowY = image.y + image.height / 2;
  expect(Math.abs(email.x - (bounds.x + bounds.width - image.x - image.width))).toBeLessThan(1);
  expect(Math.abs(first.y - last.y)).toBeLessThan(1);
  if (info.project.name === "desktop") {
    const center = bounds.x + bounds.width / 2;
    expect(Math.abs(email.y + email.height / 2 - rowY)).toBeLessThan(1);
    expect(Math.abs(first.y + first.height / 2 - rowY)).toBeLessThan(1);
    expect(email.x + email.width).toBeLessThan(first.x);
    expect(last.x + last.width).toBeLessThan(image.x);
    expect(Math.abs((first.x + last.x + last.width) / 2 - center)).toBeLessThan(1);
    expect(disclaimer.y - Math.max(image.y + image.height, last.y + last.height)).toBeLessThanOrEqual(13);
  } else {
    const instagram = await footer.getByRole("link", { name: "Instagram" }).boundingBox();
    if (!instagram) throw new Error("Missing footer content");
    for (const link of [email, instagram, last, first]) expect(link.height).toBeGreaterThanOrEqual(44);
    expect(Math.abs(instagram.x - email.x)).toBeLessThan(1);
    expect(Math.abs(disclaimer.x - email.x)).toBeLessThan(1);
    expect(instagram.y).toBeGreaterThanOrEqual(email.y + email.height);
    expect(instagram.x + instagram.width).toBeLessThan(last.x);
    expect(last.x + last.width).toBeLessThan(first.x);
    expect(disclaimer.y).toBeGreaterThan(first.y + first.height);
    expect(disclaimer.x + disclaimer.width).toBeLessThan(image.x);
    expect(Math.abs(disclaimer.y + disclaimer.height / 2 - rowY)).toBeLessThan(1);
  }
});

test("each shared URL has the club title, group preview and heart icon without JavaScript", async ({ request }) => {
  const image = "https://datagood.studentorg.berkeley.edu/datagood-group.jpg";
  for (const path of ["/", "/team", "/join", "/projects", "/about", "/student-life", "/partner"]) {
    const html = await (await request.get(path)).text();
    expect(html).toContain("<title>DataGood at Berkeley</title>");
    expect(html).toContain('property="og:title" content="DataGood at Berkeley"');
    expect(html).toContain('name="twitter:title" content="DataGood at Berkeley"');
    expect(html).toContain(`property="og:image" content="${image}"`);
    expect(html).toContain(`name="twitter:image" content="${image}"`);
    expect(html).toContain('name="twitter:card" content="summary_large_image"');
    expect(html).toContain('rel="icon" href="/favicon.ico');
  }
  const photo = await request.get("/datagood-group.jpg");
  expect(photo.status()).toBe(200);
  expect(photo.headers()["content-type"]).toBe("image/jpeg");
});
