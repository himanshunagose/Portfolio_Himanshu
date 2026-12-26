import AxeBuilder from "@axe-core/playwright";
import { expect, test as base, type Page } from "@playwright/test";
import { audiences, places } from "../src/content/places";
import { projects } from "../src/content/portfolio";
import type { TownController } from "../src/town/controller";

declare global {
  interface Window {
    town: TownController;
  }
}

/** Every test also fails on console errors, and nothing may reach Formspree for real. */
const test = base.extend<{ guard: void }>({
  guard: [async ({ page }, run) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && !/Failed to load resource/.test(m.text()) && errors.push(m.text()));
    page.on("response", (r) => r.status() === 404 && !r.url().endsWith("/nowhere") && errors.push(`Missing file: ${r.url()}`));
    await page.route("https://formspree.io/**", (r) => r.abort());
    await run();
    expect(errors).toEqual([]);
  }, { auto: true }],
});

const ready = (page: Page) => expect(page.locator(".app[data-ready]")).toBeVisible();
const open = async (page: Page, path: string) => {
  await page.goto(path);
  if (path === "/" || path.startsWith("/places") || path.startsWith("/?")) await ready(page);
};
const spot = (page: Page, x: number, y: number, z = 0) => page.evaluate((p) => window.town.toPage(...p), [x, y, z] as [number, number, number]);
/* These tests expect show = "both" and first = "map" in src/content/views.ts. */
const paths = ["/", "/normal", ...projects.map((p) => `/projects/${p.slug}`), ...places.map((p) => `/places/${p.id}`)];

for (const path of paths) {
  test(`layout and accessibility: ${path}`, async ({ page }) => {
    await open(page, path);
    for (const width of [320, 390, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 850 });
      const spill = await page.evaluate(() => [document.documentElement, ...document.querySelectorAll(".scr")].map((e) => e.scrollWidth - e.clientWidth));
      expect(Math.max(...spill), `${width}px`).toBeLessThanOrEqual(0);
    }
    await expect(page.locator("h1")).toHaveCount(1);
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 850 });
      for (const theme of ["light", "dark"]) {
        await page.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
        await page.waitForTimeout(300);
        const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
        expect(violations.map((v) => `${width} ${theme} ${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
      }
    }
  });
}

test("a building opens its place, but dragging from it only moves the map", async ({ page }) => {
  await open(page, "/");
  const atOverview = () => expect.poll(() => page.evaluate(() => [window.town.view.x, window.town.view.y].map(Math.round))).toEqual([0, 660]);
  for (const [id, x, y, z] of [["about", 9.4, 10.5, 1.5], ["career", 22, 16.9, 0.7], ["build", 20, 4.8, 1.5]] as const) {
    const [px, py] = await spot(page, x, y, z);
    await page.mouse.move(px, py);
    await expect(page.locator(".lot[data-hot]")).toHaveAttribute("data-p", id);
    await page.mouse.click(px, py);
    await expect(page).toHaveURL(`/places/${id}`);
    await expect(page.locator("h1")).toBeFocused();
    await page.getByRole("link", { name: "All places" }).click();
    await expect(page.locator(".home")).toBeVisible();
    await atOverview();
  }
  const [px, py] = await spot(page, 9.4, 10.5, 1.5);
  const before = await page.evaluate(() => window.town.view.x);
  await page.mouse.move(px, py);
  await page.mouse.down();
  await page.mouse.move(px - 90, py, { steps: 5 });
  await page.mouse.up();
  await expect(page).toHaveURL("/");
  expect(await page.evaluate(() => window.town.view.x)).toBeGreaterThan(before);
});

test("the map works from the keyboard and the wheel", async ({ page }) => {
  await open(page, "/");
  const view = () => page.evaluate(() => ({ ...window.town.view }));
  const start = await view();
  await page.locator(".map").focus();
  await page.keyboard.press("+");
  await page.keyboard.press("ArrowRight");
  const moved = await view();
  expect(moved.k).toBeGreaterThan(start.k);
  expect(moved.x).toBeGreaterThan(start.x);
  await page.mouse.move(1000, 450);
  await page.mouse.wheel(0, -300);
  await expect.poll(async () => (await view()).k).toBeGreaterThan(moved.k);
});

test("every place keeps a marker at every size", async ({ page }) => {
  for (const width of [1440, 834, 390]) {
    await page.setViewportSize({ width, height: 860 });
    await open(page, "/");
    expect(await page.locator(".pin").evaluateAll((pins) => pins.filter((p) => p.getBoundingClientRect().width > 20).length)).toBe(places.length);
    await expect(page.locator(".pin[data-p=mera-agent] span")).toBeVisible();
  }
});

for (const [audience, { label, stops }] of Object.entries(audiences)) {
  test(`tour for: ${label}`, async ({ page }) => {
    await open(page, `/?for=${audience}`);
    await expect(page.getByRole("radio", { name: label })).toBeChecked();
    await page.getByRole("button", { name: "Start the tour" }).click();
    const bar = page.getByRole("group", { name: "Guided tour" });
    for (const [i, id] of stops.entries()) {
      await expect(page).toHaveURL(`/places/${id}`);
      await expect(bar).toContainText(`stop ${i + 1} of ${stops.length}`);
      await bar.getByRole("button", { name: /^(Next|Finish)/ }).click();
    }
    await expect(bar).toBeHidden();
    await expect(page.locator(".contact-form")).toBeVisible();
  });
}

test("the visitor choice is remembered, and leaving the route ends the tour", async ({ page }) => {
  await open(page, "/");
  await page.getByRole("radio", { name: "Get an app built" }).check({ force: true });
  await open(page, "/");
  await expect(page.getByRole("radio", { name: "Get an app built" })).toBeChecked();
  await page.getByRole("button", { name: "Start the tour" }).click();
  await page.locator(".pin[data-p=grocery]").evaluate((e: HTMLElement) => e.click());
  await expect(page).toHaveURL("/places/grocery");
  await expect(page.getByRole("group", { name: "Guided tour" })).toBeHidden();
  await page.locator(".pin[data-p=services]").evaluate((e: HTMLElement) => e.click());
  await expect(page).toHaveURL("/places/services");
  await expect(page.getByRole("group", { name: "Guided tour" })).toBeHidden();
});

test("the switch keeps the subject when it changes view", async ({ page }) => {
  await open(page, "/");
  const to = (name: string) => page.getByRole("navigation", { name: "Portfolio view" }).getByRole("link", { name }).click();
  await to("Normal");
  await expect(page).toHaveURL("/normal");
  await expect(page.locator(".n-hero")).toBeInViewport();
  await to("Map");
  await expect(page).toHaveURL("/");
  await ready(page);
  await open(page, "/places/attendance");
  await to("Normal");
  await expect(page).toHaveURL("/normal#attendance");
  await expect(page.locator("#attendance h2")).toBeInViewport();
  await page.locator("#attendance").getByRole("link", { name: "Case study" }).click();
  await expect(page).toHaveURL("/projects/smart-attendance");
  await to("Map");
  await expect(page).toHaveURL("/places/attendance");
  await ready(page);
});

test("old addresses lead to the right view", async ({ page }) => {
  await page.goto("/quick");
  await expect(page).toHaveURL("/normal");
  await page.goto("/map");
  await expect(page).toHaveURL("/");
});

test("normal view: links, demos and form", async ({ page }) => {
  await page.route("https://formspree.io/**", (r) => r.fulfill({ json: {} }));
  await open(page, "/normal");
  for (const href of await page.locator('.normal a[href^="#"]').evaluateAll((all) => all.map((a) => a.getAttribute("href")!))) await expect(page.locator(href)).toHaveCount(1);
  for (const { id } of places.filter((p) => p.id !== "studio")) await expect(page.locator(`#${id}`)).toHaveCount(1);
  await page.locator(".geo").getByRole("slider").fill("60");
  await page.locator(".punch").click();
  await expect(page.locator(".punch")).toHaveText("Punched in");
  await page.locator(".flow").getByRole("button", { name: "Lesson" }).click();
  await expect(page.locator(".flow-n")).toHaveText("Step 2 of 4");
  await page.getByRole("button", { name: "Google Maps" }).click();
  await page.locator(".res").getByRole("link", { name: "Mera Agent" }).click();
  await expect(page.locator("#mera-agent h2")).toBeInViewport();
  await page.getByLabel("Name").fill("Test");
  await page.getByLabel("Email").fill("test@example.com");
  await page.getByLabel("Message").fill("Hello, this is a test message.");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.locator(".status")).toContainText("was sent");
});

test("notification flow", async ({ page }) => {
  for (const path of ["/places/edtech", "/projects/edtech-mobile-app"]) {
    await open(page, path);
    const flow = page.locator(".flow");
    await flow.getByRole("button", { name: "Lesson" }).click();
    await expect(flow.locator(".flow-n")).toHaveText("Step 2 of 4");
    await expect(flow.locator("pre")).toContainText("onMessageOpenedApp");
    await flow.getByRole("button", { name: "Closed" }).click();
    await expect(flow.locator("pre")).toContainText("getInitialMessage");
    await flow.getByRole("button", { name: "Next step" }).click();
    await expect(flow.locator(".opening")).toContainText("/lesson/17");
    await flow.getByRole("button", { name: "Next step" }).click();
    await expect(flow.locator(".opened")).toContainText("12:40");
    await flow.getByRole("button", { name: "Start again" }).click();
    await expect(flow.locator(".lock")).toBeVisible();
  }
});

test("career replay builds the town year by year", async ({ page }) => {
  await open(page, "/places/career");
  const line = page.getByRole("slider", { name: "Career timeline" });
  const standing = () => page.locator(".lot:not([data-ghost])").count();
  expect(await standing()).toBe(places.length);
  await line.fill("0");
  await expect.poll(standing).toBe(1);
  await line.fill("2");
  await expect.poll(standing).toBe(4);
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(line).toHaveValue("5", { timeout: 12_000 });
  await expect.poll(standing).toBe(places.length);
  await page.getByRole("button", { name: "Play" }).click();
  await expect(line).toHaveValue("0");
  await page.getByRole("button", { name: "Pause" }).click();
  await page.getByRole("link", { name: "All places" }).click();
  await expect.poll(standing).toBe(places.length);
});

test("attendance: the person and the slider move together", async ({ page }) => {
  await open(page, "/places/attendance");
  const punch = page.locator(".punch");
  await expect(punch).toBeDisabled();
  const [fx, fy] = await spot(page, 9.4, 15.4 + 125 * 0.033);
  const [tx, ty] = await spot(page, 9.4, 17);
  await page.mouse.move(fx, fy - 15);
  await page.mouse.down();
  await page.mouse.move(tx, ty, { steps: 6 });
  await page.mouse.up();
  await expect(punch).toBeEnabled();
  await punch.click();
  await expect(punch).toHaveText("Punched in");
  await page.getByRole("slider").fill("180");
  await expect(punch).toBeDisabled();
  await expect(page.locator(".emp text")).toHaveText("180 m, outside");
});

test("skills and search light up buildings", async ({ page }) => {
  await open(page, "/places/skills");
  await page.getByRole("button", { name: "Google Maps" }).click();
  await expect(page.locator(".lot[data-in]")).toHaveCount(2);
  await page.locator(".res").getByRole("link", { name: "Smart Attendance" }).click();
  await expect(page).toHaveURL("/places/attendance");
  await expect(page.locator(".app[data-lit]")).toHaveCount(0);
  await open(page, "/");
  const search = page.getByRole("searchbox");
  await search.fill("zzz");
  await expect(page.locator(".none")).toContainText("Nothing in town");
  await search.fill("docker");
  await expect(page.locator(".lot[data-in]")).toHaveCount(1);
  await search.press("Enter");
  await expect(page).toHaveURL("/places/build");
});

test("contact form: checks, failure, retry and success", async ({ page }) => {
  const sent: unknown[] = [];
  let healthy = false;
  await page.route("https://formspree.io/**", async (r) => {
    sent.push(r.request().postDataJSON());
    await r.fulfill({ status: healthy ? 200 : 500, json: {} });
  });
  await open(page, "/places/studio");
  await page.getByRole("link", { name: "Write a project enquiry" }).click();
  const message = page.getByLabel("Message");
  await expect(message).toHaveValue(/Deadline/);
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.locator("[aria-invalid=true]")).toHaveCount(2);
  await expect(page.getByLabel("Name")).toBeFocused();
  await page.getByLabel("Name").fill("Test");
  await page.getByLabel("Email").fill("test@example.com");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.locator(".status")).toContainText("was not sent");
  await expect(message).toHaveValue(/Deadline/);
  healthy = true;
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.locator(".status")).toContainText("was sent");
  expect(sent).toHaveLength(2);
  expect(sent[1]).toMatchObject({ name: "Test", email: "test@example.com" });
});

test("theme is remembered on every page", async ({ page }) => {
  await open(page, "/");
  await page.locator(".theme").click();
  await page.goto("/normal");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("pages survive the comment that Netlify adds to the head", async ({ page }) => {
  await page.route((url) => /^\/(normal|places\/\w+)?$/.test(url.pathname), async (r) => {
    if (r.request().resourceType() !== "document") return r.continue();
    const response = await r.fetch();
    const html = await response.text();
    const changed = html.replace(/<meta charSet="utf-8"\/>/i, "$&\n<!-- Hosted\n on Netlify -->\n");
    expect(changed).not.toBe(html);
    await r.fulfill({ response, body: changed });
  });
  await page.addInitScript(() => localStorage.setItem("theme", "dark"));
  for (const path of ["/", "/normal", "/places/skills"]) {
    await open(page, path);
    await page.waitForTimeout(500);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  }
});

test("unknown addresses get a way back", async ({ page }) => {
  expect((await page.goto("/nowhere"))!.status()).toBe(404);
  await page.getByRole("link", { name: "Back to town" }).click();
  await ready(page);
});

test.describe("phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, contextOptions: { reducedMotion: "no-preference" } });
  test("tap a building, then expand the sheet", async ({ page }) => {
    await open(page, "/");
    await page.waitForTimeout(1500);
    const [x, y] = await spot(page, 14.5, 8.6, 2);
    await page.touchscreen.tap(x, y);
    await expect(page).toHaveURL("/places/mera-agent");
    await page.getByRole("button", { name: "Expand panel" }).click();
    await expect(page.locator(".app[data-tall]")).toBeVisible();
  });
});

test("the resume is served from the site", async ({ page, request }) => {
  await open(page, "/normal");
  const href = await page.getByRole("link", { name: /^Resume/ }).first().getAttribute("href");
  const file = await request.get(href!);
  expect(file.status()).toBe(200);
  expect((await file.body()).subarray(0, 4).toString()).toBe("%PDF");
});
