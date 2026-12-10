import AxeBuilder from "@axe-core/playwright";
import { createHash } from "node:crypto";
import { expect, test } from "@playwright/test";

const routes = {
  "/": "Curiosity. Computation. Creation.",
  "/projects": "Built through experimentation.",
  "/about": "John Patrick D. Panoy",
  "/projects/kenny-gesture-lab": "Kenny Gesture Lab",
  "/projects/signal": "Signal",
  "/projects/esp32-joystick": "ESP32 Joystick",
  "/projects/hand-gesture-recognition": "Hand Gesture Recognition",
  "/projects/bicol-data-analytics": "Bicol Data Observatory",
  "/research/kenny": "KENNY",
  "/resume": "Résumé",
};

test.beforeEach(async ({ context }) => {
  await context.route(/^https?:\/\/(?!127\.0\.0\.1:4410(?:\/|$))/, (route) => route.abort());
});

test("document navigation: catalog, Signal, résumé, browser history, and return home", async ({ page }) => {
  test.setTimeout(60_000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    window.addEventListener("pagereveal", (event) => {
      document.documentElement.dataset.transitionObserved = String(Boolean(event.viewTransition));
    });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Dark mode" }).click();
  const theme = await page.locator("html").getAttribute("data-theme");
  const nav = page.getByRole("navigation", { name: "Primary" });
  await nav.getByRole("link", { name: "Work" }).click();
  await expect(page).toHaveTitle(/^Projects/);
  const supportsCrossDocument = await page.evaluate(() => "onpagereveal" in window && "CSSViewTransitionRule" in window);
  if (supportsCrossDocument) await expect(page.locator("html")).toHaveAttribute("data-transition-observed", "true");
  await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
  const filter = page.getByRole("checkbox", { name: "Applied computing" });
  await expect(filter).toBeEnabled();
  await filter.click();
  await expect(page.getByRole("status")).toHaveText("Showing 1 of 5 projects.");
  await page.getByRole("link", { name: "View project: Signal" }).click();
  await expect(page).toHaveTitle(/^Signal/);
  await expect(nav.getByRole("link", { name: "Work" })).toHaveAttribute("aria-current", "location");
  const gallery = page.locator("[data-gallery-image]").first();
  await gallery.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(gallery).toBeFocused();
  await page.locator("header[data-site-header]").getByRole("link", { name: "Résumé" }).click();
  await expect(page).toHaveTitle(/^Résumé/);
  await page.goBack();
  await expect(page).toHaveTitle(/^Signal/);
  await page.goForward();
  await expect(page).toHaveTitle(/^Résumé/);
  await page.goBack();
  await page.getByRole("link", { name: "Back to Work" }).click();
  await expect(filter).not.toBeChecked();
  await filter.press("Space");
  await expect(page.getByRole("status")).toHaveText("Showing 1 of 5 projects.");
  await nav.getByRole("link", { name: "Home" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Curiosity/);
  expect(errors).toEqual([]);
});

test("mobile transitions preserve theme, close menus, and stop KENNY on navigation", async ({ page }) => {
  test.setTimeout(60_000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 390, height: 820 });
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Primary" });
  const menu = page.getByRole("button", { name: "Menu" });
  await menu.press("Enter");
  await nav.locator("summary").press("Enter");
  await nav.getByRole("link", { name: "ESP32 Joystick" }).press("Enter");
  await expect(page).toHaveTitle(/^ESP32 Joystick/);
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await menu.press("Enter");
  await nav.getByRole("link", { name: "Home" }).click();
  await page.getByRole("link", { name: "Explore KENNY" }).click();
  await page.getByRole("button", { name: "Play route" }).click();
  await expect(page.getByRole("button", { name: "Pause route" })).toBeVisible();
  await menu.press("Enter");
  await nav.getByRole("link", { name: "About" }).click();
  await expect(page).toHaveTitle(/^About/);
  await page.goBack();
  await expect(page.getByRole("button", { name: "Pause route" })).toHaveCount(0);
  await page.goForward();
  await page.getByRole("link", { name: "Explore KENNY" }).click();
  await expect(page.getByRole("button", { name: "Play route" })).toBeVisible();
  await page.getByRole("link", { name: "Back to the lab" }).click();
  await expect(page).toHaveURL(/#kenny$/);
  expect(errors).toEqual([]);
});

test("supporting pages stay responsive and reduced-motion links use normal navigation", async ({ page, browser, baseURL }) => {
  test.setTimeout(60_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const path of ["/about", "/projects", "/projects/signal", "/projects/bicol-data-analytics", "/resume", "/unknown-page"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.locator("#main-content")).toHaveCSS("view-transition-name", "none");
    for (const colorScheme of ["light", "dark"]) {
      await page.emulateMedia({ colorScheme });
      for (const width of [320, 360, 375, 390, 768, 1024, 1440, 1920]) {
        await page.setViewportSize({ width, height: 820 });
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), `${path} / ${colorScheme} / ${width}`).toBe(true);
      }
    }
  }
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 390, height: 800 } });
  try {
    const staticPage = await context.newPage();
    await staticPage.goto("/");
    await staticPage.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "About" }).click();
    await expect(staticPage).toHaveTitle(/^About/);
    await staticPage.getByRole("link", { name: "Explore Work" }).click();
    await expect(staticPage.getByRole("checkbox", { name: "Computer vision" })).toBeDisabled();
    await expect(staticPage.locator("[data-filter-controls]")).toBeVisible();
    const staticPanel = await staticPage.locator("[data-filter-controls]").boundingBox();
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto("/projects");
    const enhancedPanel = await page.locator("[data-filter-controls]").boundingBox();
    expect(Math.abs(staticPanel.height - enhancedPanel.height)).toBeLessThan(2);
    await expect(staticPage.getByRole("link", { name: /^View project:/ })).toHaveCount(5);
  } finally { await context.close(); }
});

test("KENNY exhibition opens from the homepage and preserves public disclosure", async ({ page, request }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const entry = page.getByRole("link", { name: "Explore KENNY", exact: true });
  await expect(entry).toHaveAttribute("href", "/research/kenny");
  await entry.click();
  await expect(page.getByRole("heading", { level: 1, name: "KENNY", exact: true })).toBeVisible();
  const hero = page.getByRole("region", { name: "KENNY", exact: true });
  await expect(hero.getByText("Conceptual visualization, not a photograph of the physical prototype.")).toBeVisible();
  const artwork = hero.getByRole("img", { name: /Full-body illustration of KENNY/ });
  await expect(artwork).toBeVisible();
  expect(await artwork.evaluate(async image => { await image.decode(); return [image.naturalWidth, image.naturalHeight]; })).toEqual([1672, 941]);
  const media = await request.get("/research/kenny/kenny-exhibit.webp");
  expect(media.status()).toBe(200);
  expect(media.headers()["content-type"]).toContain("image/webp");
  await expect(page.getByRole("heading", { name: "Case study availability" })).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
  await expect(page.locator('link[rel="canonical"], video, [data-gallery]')).toHaveCount(0);
  for (const path of ["/private-research/KennyDraft.astro", "/research-data/kenny-navigation.json", "/images/kenny/prototype.webp", "/public/images/portrait.webp", "/team-einsteinium-manuscript-full.pdf", "/kenny-exhibit.png"]) {
    expect((await request.get(path)).status()).toBe(404);
  }

  const tablist = page.getByRole("tablist", { name: "KENNY exhibit categories" });
  await expect(tablist.getByRole("tab")).toHaveCount(4);
  const navigation = tablist.getByRole("tab", { name: "Navigation" });
  await navigation.press("ArrowRight");
  const vision = tablist.getByRole("tab", { name: "Computer Vision" });
  await expect(vision).toBeFocused();
  await expect(vision).toHaveAttribute("aria-selected", "true");
  const visionPanel = page.getByRole("tabpanel", { name: "Computer Vision" });
  await visionPanel.getByText("Sample shape", { exact: true }).click();
  await expect(visionPanel.getByText(/A box marks the selected/)).toBeVisible();
  await expect(visionPanel.getByText(/no live inference or physical robot control/)).toBeVisible();
  await vision.press("ArrowRight");
  const hardware = page.getByRole("tabpanel", { name: "Hardware" });
  await hardware.locator('[data-role="computing"] summary').press("Enter");
  await expect(hardware.getByText(/Interprets inputs and coordinates/)).toBeVisible();
  await tablist.getByRole("tab", { name: "Hardware" }).press("End");
  const appPanel = page.getByRole("tabpanel", { name: "Mobile Application" });
  await expect(appPanel.getByText(/screens are static images/)).toBeVisible();
  await expect(appPanel.getByRole("img", { name: /Full-body illustration of KENNY/ })).toBeVisible();
  for (const [id, width] of [["welcome", 324], ["dashboard", 323]]) {
    const screen = appPanel.locator(`[data-kenny-app-screen="${id}"]`);
    await screen.scrollIntoViewIfNeeded();
    expect(await screen.evaluate(async img => {
      await img.decode();
      return [img.naturalWidth, img.naturalHeight, getComputedStyle(img).objectFit];
    })).toEqual([width, 723, "contain"]);
  }
  for (const colorScheme of ["light", "dark"]) {
    await page.emulateMedia({ colorScheme });
    for (const width of [320, 360, 375, 390, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 820 });
      for (const tab of await tablist.getByRole("tab").all()) {
        await tab.evaluate((node) => node.click());
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth),
          `Research overflow at ${width} in ${colorScheme}`).toBe(true);
      }
    }
  }
  await navigation.click();
  const step = page.getByRole("button", { name: "Advance route" });
  for (let i = 0; i < 4; i++) await step.click();
  await expect(page.locator("[data-route-status]")).toHaveText("Destination reached.");
  await page.getByRole("button", { name: "Reset route" }).click();
  await expect(page.locator("[data-route-marker]")).toHaveAttribute("cx", "87");
});

test("illustrative route plays, pauses, replays, and stops when hidden", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/research/kenny");
  const button = page.locator("[data-route-play]");
  const marker = page.locator("[data-route-marker]");
  await button.click();
  await expect(button).toHaveText("Pause route");
  await expect.poll(() => marker.getAttribute("cy")).not.toBe("226");
  await button.click();
  await expect(button).toHaveText("Resume route");
  const paused = await marker.getAttribute("cy");
  await expect(marker).toHaveAttribute("cy", paused);
  await button.click();
  await expect(button).toHaveText("Replay route", { timeout: 8500 });
  await button.click();
  await page.getByRole("tab", { name: "Computer Vision" }).click();
  await page.getByRole("tab", { name: "Navigation" }).click();
  await expect(page.locator("[data-route-status]")).toHaveText("Route paused.");
  await page.getByRole("button", { name: "Reset route" }).click();
  await expect(marker).toHaveAttribute("cy", "226");
});

test("KENNY content and native controls remain usable with JavaScript disabled", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 720 } });
  await context.route(/^https?:\/\/(?!127\.0\.0\.1:4410(?:\/|$))/, (route) => route.abort());
  try {
    const page = await context.newPage();
    await page.goto("/research/kenny");
    await expect(page.locator("[data-kenny-panel]:visible")).toHaveCount(4);
    await expect(page.getByRole("tab")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Play route" })).toHaveCount(0);
    await expect(page.getByText(/predefined route bends around three obstacles/)).toBeVisible();
    await page.getByText("Sample shape", { exact: true }).click();
    await expect(page.getByText(/A box marks the selected/)).toBeVisible();
    await page.locator("[data-role='motion'] summary").press("Enter");
    await expect(page.getByText(/Turns control requests into movement/)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  } finally { await context.close(); }
});

test("lab sections, entrances, odometers, and marquee playback", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  expect(await page.getByRole("heading", { level: 2 }).allTextContents()).toEqual([
    "Tools behind the experiments.", "Progress through experimentation.", "Intelligence in motion.",
    "Where computation meets curiosity.", "From curiosity to creation.", "John Patrick D. Panoy",
    "Experiments beyond the lab.", "Notes from the lab.", "Good questions.", "Professional footer",
  ]);
  await expect(page.getByRole("link", { name: "View Résumé", exact: true })).toHaveAttribute("href", "/resume");
  await expect(page.locator("#skills .specialties > [data-reveal]").first()).toHaveCSS("grid-column-start", "span 7");
  await page.getByRole("link", { name: "Explore the Lab" }).click();
  await expect(page).toHaveURL(/#ecosystem$/);
  const title = page.locator("#ecosystem [data-reveal]").first();
  await expect(title).toHaveAttribute("data-entered", "");
  const tech = page.locator("#ecosystem [data-marquee]");
  const track = tech.locator(".marquee-track");
  await page.mouse.move(1, 1);
  await expect(track).toHaveCSS("animation-iteration-count", "infinite");
  await expect(track).toHaveCSS("animation-play-state", "running");
  expect(await track.evaluate((el) => {
    const a = el.getAnimations()[0];
    const original = a.currentTime;
    const duration = a.effect.getTiming().duration;
    a.currentTime = Number(duration) - 1;
    const end = new DOMMatrixReadOnly(getComputedStyle(el).transform).m41;
    a.currentTime = original;
    return Math.abs(end + el.getBoundingClientRect().width / 2) < 2;
  })).toBe(true);
  await tech.getByRole("button", { name: /Pause/ }).click();
  await expect(track).toHaveCSS("animation-name", "none");
  await tech.getByRole("button", { name: /Resume/ }).click();
  await expect(track).toHaveCSS("animation-iteration-count", "infinite");
  const metrics = page.locator("[data-odometer]");
  await metrics.first().scrollIntoViewIfNeeded();
  await expect(metrics.first()).toHaveAttribute("data-entered", "");
  expect(await metrics.locator(".sr-only").allTextContents()).toEqual(["04", "04", "01", "162"]);
  await expect(metrics.last().locator(".strip").last().locator("span")).toHaveCount(10);
  const archive = page.locator("#selected-work [data-marquee]");
  await expect(archive.locator("[data-marquee-clone]")).toHaveCount(0);
  await archive.scrollIntoViewIfNeeded();
  await expect(archive.locator("[data-marquee-clone]")).toHaveAttribute("inert", "");
  await expect(archive.getByRole("link", { name: /^View project:/ })).toHaveCount(4);
  const archiveTrack = archive.locator(".marquee-track");
  await archive.locator("[data-marquee-viewport]").hover();
  await expect(archiveTrack).toHaveCSS("animation-play-state", "paused");
  await archive.getByRole("button", { name: /Pause project archive/ }).focus();
  await page.keyboard.press("Tab");
  await expect(archive.getByRole("link", { name: /^View project:/ }).first()).toBeFocused();
  await expect(archiveTrack).toHaveCSS("animation-name", "none");
  await page.locator("footer").scrollIntoViewIfNeeded();
  await expect(tech.locator(".marquee-track")).toHaveCSS("animation-play-state", "paused");
});

test("public route, metadata, asset and link audit", async ({ page, request, baseURL }) => {
  test.setTimeout(70_000);
  const errors = [];
  const broken = new Set();
  const destinations = new Set();
  const external = new Set();
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  page.on("response", response => { if (response.status() >= 400 && new URL(response.url()).origin === baseURL) broken.add(response.url()); });
  for (const [route, title] of Object.entries(routes)) {
    expect((await page.goto(route)).status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1, name: title, exact: true })).toHaveCount(1);
    await expect(page.locator("head title")).not.toBeEmpty();
    expect(await page.locator('meta[name="description"]').getAttribute("content")).not.toBe("");
    const canonical = page.locator('link[rel="canonical"]');
    if (process.env.PORTFOLIO_PUBLIC_URL && route !== "/research/kenny") {
      await expect(canonical).toHaveAttribute("href", new RegExp(`^${process.env.PORTFOLIO_PUBLIC_URL.replaceAll(".", "\\.")}/`));
      await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    } else {
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
    }
    const items = await page.evaluate(() => [...document.querySelectorAll("a[href], img[src]")].map(el => {
      if (el instanceof HTMLImageElement) return el.src;
      return el.href;
    }));
    for (const item of items) {
      const url = new URL(item);
      if (url.origin === baseURL) destinations.add(url.pathname + url.hash);
      else external.add(url.href);
    }
    await expect(page.locator('form:not([method="dialog"]), a[href="/contact"], input[type="email"]')).toHaveCount(0);
  }
  for (const destination of destinations) {
    const res = await request.get(destination.split("#")[0]);
    expect(res.ok(), destination).toBe(true);
    const fragment = destination.split("#")[1];
    if (fragment) expect(await res.text(), destination).toMatch(new RegExp(`id="${fragment}"`));
  }
  expect([...external].sort()).toEqual([
    "https://github.com/johnpatrick1518",
    "https://bicol-data-observatory.streamlit.app/",
    "https://github.com/johnpatrick1518/Bicol-Data-Observatory",
    "https://github.com/johnpatrick1518/Bicol-Data-Observatory/commit/e88b4a1329edb8b158955d883828e28412d4339d",
    "https://github.com/johnpatrick1518/Bicol-Data-Observatory/releases/tag/v1.0.0",
    "https://github.com/johnpatrick1518/KENNY-YOLO",
    "https://github.com/johnpatrick1518/Kenny-YOLOv8-Hand-Gesture",
    "https://github.com/johnpatrick1518/joystick",
    "https://github.com/johnpatrick1518/network-monitor",
    "https://www.linkedin.com/in/johnpatrick-panoy/",
  ].sort());
  expect([...broken]).toEqual([]);
  expect(errors).toEqual([]);
});

test("all routes render without JavaScript, including final metrics and readable landmarks", async ({ browser, baseURL }) => {
  test.setTimeout(60_000);
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 390, height: 820 } });
  await context.route(/^https?:\/\/(?!127\.0\.0\.1:4410(?:\/|$))/, (route) => route.abort());
  try {
    const page = await context.newPage();
    for (const [path, title] of Object.entries(routes)) {
      expect((await page.goto(path)).status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1, name: title, exact: true })).toBeVisible();
    }
    await page.goto("/");
    const metrics = page.locator("[data-odometer]");
    expect(await metrics.locator(".sr-only").allTextContents()).toEqual(["04","04","01","162"]);
    await expect(metrics.last().locator(".strip").last()).toHaveCSS("transform", /^matrix/);
    await expect(page.locator("[data-marquee-clone], [data-running], [data-entered]")).toHaveCount(0);
    await page.locator("#faq summary").nth(4).press("Enter");
    await expect(page.locator("#faq details").nth(4)).toHaveAttribute("open", "");
    await expect(page.locator("#faq details").first()).not.toHaveAttribute("open", "");
  } finally { await context.close(); }
});

test("process tabs, FAQ, and reduced-motion fallbacks", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("[data-reveal][data-entered], [data-odometer][data-entered], [data-running]")).toHaveCount(0);
  for (const width of [320, 360, 375, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), `Static homepage overflows at ${width}`).toBe(true);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole("button", { name: /^Pause/ })).toHaveCount(0);
  const research = page.getByRole("tab", { name: "Research" });
  await expect(research).toHaveAttribute("aria-selected", "true");
  await research.press("ArrowRight");
  const experiment = page.getByRole("tab", { name: "Experiment" });
  await expect(experiment).toBeFocused();
  await expect(experiment).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("tabpanel", { name: "Experiment" }).getByText("Model Training")).toBeVisible();
  await experiment.press("End");
  await expect(page.getByRole("tabpanel", { name: "Evaluate" })).toBeVisible();
  await page.getByRole("tab", { name: "Develop" }).click();
  await expect(page.getByRole("tabpanel", { name: "Develop" }).getByText("System Integration")).toBeVisible();
  const items = page.locator("#faq details");
  await expect(items.first()).toHaveAttribute("open", "");
  await items.nth(1).locator("summary").press("Enter");
  await expect(items.first()).not.toHaveAttribute("open", "");
  await expect(items.nth(1)).toHaveAttribute("open", "");
  await expect(items.nth(1).getByText(/at least 162 OJT hours/)).toBeVisible();
});

test("routes, internal anchors, responsive widths, and release exclusions", async ({ page, request }) => {
  test.setTimeout(60_000);
  for (const [path, title] of Object.entries(routes)) {
    const response = await page.goto(path);
    expect(response.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1, name: title, exact: true })).toBeVisible();
    for (const width of [320, 360, 375, 390, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth),
        `${path} overflows at ${width}`).toBe(true);
    }
  }
  for (const id of ["about", "skills", "contact"]) {
    await page.goto(`/#${id}`);
    await expect(page.locator(`#${id}`)).toBeInViewport();
  }
  await expect(page.locator("footer#contact")).toBeVisible();
  await expect(page.locator('a[href$="#contact"], main form')).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Contact", exact: true })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Get in touch", exact: true })).toHaveCount(0);
  expect((await page.goto("/missing-test-route")).status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  const research = await (await request.get("/research/kenny")).text();
  expect(research).not.toMatch(/Local review only|Separate stress test|99\.34%|shadow mode/);
  expect((await request.get("/images/kenny/prototype.webp")).status()).toBe(404);
});

test("sticky header, All Pages disclosure, RollButton, and professional footer", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const header = page.locator("[data-site-header]");
  const disclosure = header.locator("[data-all-pages]");
  const summary = disclosure.locator("summary");
  await summary.press("Enter");
  await expect(disclosure).toHaveAttribute("open", "");
  await page.keyboard.press("Tab");
  await expect(disclosure.getByRole("link", { name: "Kenny Gesture Lab", exact: true })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(disclosure).not.toHaveAttribute("open", "");
  await expect(summary).toBeFocused();
  await summary.click();
  await expect(disclosure.getByRole("link", { name: "Signal", exact: true })).toHaveAttribute("href", "/projects/signal");
  await page.locator("h1").click();
  await expect(disclosure).not.toHaveAttribute("open", "");

  const resume = header.getByRole("link", { name: "Résumé", exact: true });
  const track = resume.locator(".roll-track");
  await expect(track.locator('[aria-hidden="true"]')).toHaveText("Résumé");
  await resume.hover();
  await expect(track).toHaveCSS("transform", /^matrix\(/);
  await page.mouse.move(0, 300);
  await expect(track).toHaveCSS("transform", "none");
  await header.getByRole("button", { name: "Dark mode" }).focus();
  await page.keyboard.press("Tab");
  await expect(resume).toBeFocused();
  await expect(track).toHaveCSS("transform", /^matrix\(/);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(track).toHaveCSS("transform", "none");

  const footer = page.getByRole("contentinfo");
  await footer.scrollIntoViewIfNeeded();
  await expect(header).toHaveAttribute("data-scrolled", "");
  await expect(header).toBeInViewport();
  await expect(footer.getByRole("link", { name: "GitHub" })).toHaveAttribute("href", "https://github.com/johnpatrick1518");
  await expect(footer.getByRole("link", { name: "LinkedIn" })).toHaveAttribute("href", "https://www.linkedin.com/in/johnpatrick-panoy/");
  await expect(footer.getByRole("link", { name: "Résumé" })).toHaveAttribute("href", "/resume");
  await footer.getByRole("link", { name: "Back to top" }).click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);

  await page.setViewportSize({ width: 320, height: 680 });
  const menu = header.getByRole("button", { name: "Menu" });
  await menu.press("Enter");
  await summary.press("Enter");
  await expect(disclosure).toHaveAttribute("open", "");
  await summary.press("Escape");
  await expect(summary).toBeFocused();
  await summary.press("Escape");
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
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
  await expect(page).toHaveURL(/\/about\/?$/);
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await menu.press("Enter");
  await expect(page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "About" })).toHaveAttribute("aria-current", "page");
  await page.goto("/#about");
  await expect(page.locator("#about")).toBeInViewport();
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
  const back = page.getByRole("article").getByRole("link", { name: "Back to top" });
  await back.scrollIntoViewIfNeeded();
  await expect(page.locator("[data-reading-progress]")).toBeVisible();
  await back.press("Enter");
  await expect(page.locator("#case-title")).toBeFocused();
  await page.goto("/resume");
  const link = page.getByRole("link", { name: "Download public résumé (PDF)" });
  await expect(link).toHaveAttribute("download", "John-Patrick-Panoy-Resume.pdf");
  const pdf = await request.get(await link.getAttribute("href"));
  expect(pdf.status()).toBe(200);
  expect(pdf.headers()["content-type"]).toContain("application/pdf");
  const bytes = await pdf.body();
  expect(bytes.subarray(0, 5).toString()).toBe("%PDF-");
  expect(createHash("sha1").update(`blob ${bytes.length}\0`).update(bytes).digest("hex")).toBe("c77fbd179d5e59b7f36ecbcf41f3ae6bbc016158");
});

test("catalog and gallery retain access without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  await context.route(/^https?:\/\/(?!127\.0\.0\.1:4410(?:\/|$))/, (route) => route.abort());
  try {
    const page = await context.newPage();
    await page.setViewportSize({ width: 320, height: 680 });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Curiosity.*Computation.*Creation/s);
    await expect(page.getByRole("tab")).toHaveCount(0);
    await expect(page.locator("[data-stage-panel]:visible")).toHaveCount(4);
    await expect(page.locator("#ecosystem .tool-list li")).toHaveCount(9);
    await expect(page.locator("#selected-work").getByRole("link", { name: /^View project:/ })).toHaveCount(4);
    const question = page.locator("#faq details").nth(2);
    await question.locator("summary").click();
    await expect(question).toHaveAttribute("open", "");
    const nav = page.getByRole("navigation", { name: "Primary" });
    await expect(nav.getByRole("link", { name: "Work" })).toBeVisible();
    await nav.locator("summary").click();
    await expect(nav.getByRole("link", { name: "Signal", exact: true })).toBeVisible();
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
    for (const path of [...Object.keys(routes), "/test-404"]) {
      await page.goto(path);
      if (path === "/") await page.locator(".hero [data-reveal]").last().evaluate(async (el) => {
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        await Promise.allSettled(el.getAnimations().map((animation) => animation.finished));
      });
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      expect(results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })), path).toEqual([]);
    }
  });
}
