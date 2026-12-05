import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const routes = {
  "/": "John Patrick D. Panoy",
  "/projects": "Projects",
  "/projects/kenny-gesture-lab": "Kenny Gesture Lab",
  "/projects/signal": "Signal",
  "/projects/esp32-joystick": "ESP32 Joystick",
  "/projects/hand-gesture-recognition": "Hand Gesture Recognition",
  "/projects/bicol-data-analytics": "Bicol Socioeconomic Data Analytics",
  "/research/kenny": "Kenny",
  "/resume": "Résumé",
};

test.beforeEach(async ({ context }) => {
  await context.route(/^https?:\/\/(?!127\.0\.0\.1:4410(?:\/|$))/, (route) => route.abort());
});

test("routes, internal anchors, responsive widths, and release exclusions", async ({ page, request }) => {
  test.setTimeout(60_000);
  for (const [path, title] of Object.entries(routes)) {
    const response = await page.goto(path);
    expect(response.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1, name: title, exact: true })).toBeVisible();
    for (const width of [360, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth),
        `${path} overflows at ${width}`).toBe(true);
    }
  }
  for (const id of ["about", "skills", "contact"]) {
    await page.goto(`/#${id}`);
    await expect(page.locator(`#${id}`)).toBeInViewport();
  }
  expect((await page.goto("/missing-test-route")).status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  const research = await (await request.get("/research/kenny")).text();
  expect(research).not.toMatch(/Local review only|Separate stress test|99\.34%|shadow mode/);
  expect((await request.get("/images/kenny/prototype.webp")).status()).toBe(404);
});

test("keyboard navigation, stored theme, and filters", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  const theme = page.getByRole("button", { name: "Dark mode" });
  await expect(theme).toHaveAttribute("aria-pressed", "true");
  await theme.press("Space");
  await page.reload();
  await expect(theme).toHaveAttribute("aria-pressed", "false");
  const menu = page.getByRole("button", { name: "Menu" });
  await menu.press("Enter");
  await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "About" }).press("Enter");
  await expect(page.locator("#about")).toBeFocused();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await page.goto("/projects");
  await expect(page.getByRole("status")).toHaveText("Showing all 5 projects.");
  await page.getByRole("checkbox", { name: "Computer vision" }).press("Space");
  await expect(page.getByRole("status")).toHaveText("Showing 2 of 5 projects.");
  await page.getByRole("checkbox", { name: "Applied computing" }).press("Space");
  await expect(page.getByRole("status")).toHaveText("Showing 3 of 5 projects.");
  await expect(page.getByRole("heading", { name: "ESP32 Joystick" })).toHaveCount(0);
  await page.getByRole("button", { name: "Clear filters" }).press("Enter");
  await expect(page.getByRole("status")).toHaveText("Showing all 5 projects.");
});

test("gallery closes by keyboard and résumé responds as a PDF", async ({ page, request }) => {
  await page.goto("/projects/signal");
  const opener = page.locator("[data-gallery-image]").first();
  await opener.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("button", { name: "Close" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
  await page.goto("/resume");
  const link = page.getByRole("link", { name: "Download résumé (PDF)" });
  await expect(link).toHaveAttribute("download", "John-Patrick-Panoy-Resume.pdf");
  const pdf = await request.get(await link.getAttribute("href"));
  expect(pdf.status()).toBe(200);
  expect(pdf.headers()["content-type"]).toContain("application/pdf");
  expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");
});

test("catalog and gallery retain access without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  await context.route(/^https?:\/\/(?!127\.0\.0\.1:4410(?:\/|$))/, (route) => route.abort());
  try {
    const page = await context.newPage();
    await page.goto("/projects");
    await expect(page.getByRole("link", { name: /^View project:/ })).toHaveCount(5);
    await page.getByRole("link", { name: "View project: Signal" }).click();
    await expect(page.getByRole("heading", { name: "Signal", exact: true })).toBeVisible();
    const href = await page.locator("[data-gallery-image]").first().getAttribute("href");
    expect((await page.request.get(href)).headers()["content-type"]).toContain("image/webp");
  } finally {
    await context.close();
  }
});

for (const theme of ["light", "dark"]) {
  test(`axe WCAG A/AA checks in ${theme} mode`, async ({ page, browserName }) => {
    test.skip(browserName === "firefox", "Run the automated axe scan on Edge and interaction tests on both browsers.");
    test.setTimeout(60_000);
    await page.emulateMedia({ colorScheme: theme });
    for (const path of ["/", "/projects", "/projects/signal", "/research/kenny", "/resume"]) {
      await page.goto(path);
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      expect(results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })), path).toEqual([]);
    }
  });
}
