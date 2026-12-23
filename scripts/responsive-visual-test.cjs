const puppeteer = require("puppeteer-core");
const fs = require("node:fs");
const path = require("node:path");
const BASE = process.argv[2] || "http://localhost:3000";
const CHROME = process.env.PUPPETEER_EXECUTABLE_PATH || "/home/user/.cache/puppeteer/chrome/linux-131.0.6778.204/chrome-linux64/chrome";
const viewports = [[1920, 1080], [1440, 900], [1366, 768], [1024, 768], [768, 1024], [430, 932], [390, 844], [375, 667], [320, 568]];
const failures = [];
let activeOperation = "startup";
const isSuccessStatus = (status) => status === 200 || status === 304;
process.on("SIGTERM", () => {
  console.error(`::error title=Responsive suite terminated::Terminated while running: ${activeOperation}`);
  activeBrowser?.process()?.kill("SIGKILL");
  process.exit(124);
});
let activeBrowser = null;
const out = path.resolve("reports/browser");
fs.mkdirSync(out, { recursive: true });
const withTimeout = (promise, ms, label) => new Promise((resolve, reject) => {
  const timer = setTimeout(() => reject(new Error(`${label} exceeded ${ms}ms`)), ms);
  promise.then((value) => { clearTimeout(timer); resolve(value); }, (error) => { clearTimeout(timer); reject(error); });
});
const waitForFonts = async (page, label) => {
  activeOperation = `font readiness ${label}`;
  const started = Date.now();
  console.log(`[browser] waiting for fonts ${label}`);
  try {
    await withTimeout(page.evaluate(() => document.fonts.ready), 8000, `Fonts ${label}`);
    console.log(`[browser] fonts ready ${label} in ${Date.now() - started}ms`);
  } catch (error) {
    failures.push(error.message);
    console.error(`::error title=Responsive font readiness::${error.message}`);
  }
};

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"], timeout: 30000 });
  activeBrowser = browser;
  const originalNewPage = browser.newPage.bind(browser);
  browser.newPage = async (...args) => {
    const p = await originalNewPage(...args);
    p.setDefaultNavigationTimeout(15000);
    p.setDefaultTimeout(8000);
    const goto = p.goto.bind(p);
    p.goto = async (url, options = {}) => {
      const started = Date.now();
      activeOperation = `navigation ${url}`;
      console.log(`[browser] goto start ${url}`);
      try {
        const response = await withTimeout(goto(url, { ...options, timeout: Math.min(options.timeout ?? 15000, 15000) }), 15000, `Navigation ${url}`);
        console.log(`[browser] goto done ${url} ${response?.status()} in ${Date.now() - started}ms`);
        return response;
      } catch (error) {
        console.error(`[browser] goto failed ${url} after ${Date.now() - started}ms: ${error.message}`);
        throw error;
      }
    };
    const screenshot = p.screenshot.bind(p);
    p.screenshot = async (...shotArgs) => {
      const started = Date.now();
      const destination = shotArgs[0]?.path || "buffer";
      activeOperation = `screenshot ${destination}`;
      console.log(`[browser] screenshot start ${destination}`);
      const result = await withTimeout(screenshot(...shotArgs), 10000, `Screenshot ${destination}`);
      console.log(`[browser] screenshot done ${destination} in ${Date.now() - started}ms`);
      return result;
    };
    return p;
  };
  const page = await browser.newPage();
  // Keep the browser cache enabled across repeated routes; response 304s are valid
  // successful revalidations and must not be mistaken for a rendered-page failure.
  page.on("pageerror", (error) => failures.push(`page error: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") failures.push(`console error: ${message.text().slice(0, 240)}`);
  });
  await page.setViewport({ width: viewports[0][0], height: viewports[0][1], deviceScaleFactor: 1 });
  const homepageResponse = await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded", timeout: 15000 });
  for (const [width, height] of viewports) {
    await page.setViewport({ width, height, deviceScaleFactor: 1 });
    await waitForFonts(page, `${width}x${height} homepage`);
    await new Promise((resolve) => setTimeout(resolve, 300));
    const metrics = await page.evaluate(() => ({
      client: document.documentElement.clientWidth,
      scroll: document.documentElement.scrollWidth,
      brokenImages: [...document.images].filter((image) => image.complete && image.naturalWidth === 0).map((image) => image.currentSrc || image.src).slice(0, 5),
    }));
    const ok = isSuccessStatus(homepageResponse?.status()) && metrics.scroll <= metrics.client + 1 && metrics.brokenImages.length === 0;
    console.log(`${ok ? "✓" : "✗"} ${width}px viewport: HTTP ${homepageResponse?.status()}, document ${metrics.client}/${metrics.scroll}px, broken images ${metrics.brokenImages.length}`);
    if (!ok) failures.push(`${width}px: ${JSON.stringify(metrics)}`);
    await page.screenshot({ path: path.join(out, `home-${width}.png`), fullPage: false });
  }
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
  await new Promise((resolve) => setTimeout(resolve, 900)); // allow the client navigation handlers to hydrate
  const triggerPoint = await page.evaluate(() => {
    const button = [...document.querySelectorAll("nav[aria-label='Main navigation'] button")].find((node) => node.textContent?.trim().startsWith("Specialties"));
    if (!button) return null;
    const rect = button.getBoundingClientRect();
    return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  });
  if (triggerPoint) {
    // Use the native keyboard interaction for a deterministic accessibility check;
    // pointer hover coordinates can cross an adjacent menu while resizing the viewport.
    await page.evaluate(() => [...document.querySelectorAll("nav[aria-label='Main navigation'] button[aria-haspopup='true']")].find((node) => node.textContent?.trim().startsWith("Specialties"))?.focus());
    await page.keyboard.press("Enter");
    await new Promise((resolve) => setTimeout(resolve, 350));
    const menu = await page.$("#menu-specialties");
    const menuVisible = menu && await menu.evaluate((node) => getComputedStyle(node.parentElement).visibility === "visible");
    if (menuVisible) {
      await page.screenshot({ path: path.join(out, "mega-menu-specialties-1440.png"), fullPage: false });
      await page.keyboard.press("Escape");
      const escapeState = await page.evaluate(() => {
        const button = [...document.querySelectorAll("nav[aria-label='Main navigation'] button[aria-haspopup='true']")].find((node) => node.textContent?.trim().startsWith("Specialties"));
        return { expanded: button?.getAttribute("aria-expanded"), focused: document.activeElement === button };
      });
      if (escapeState.expanded !== "false" || !escapeState.focused) failures.push("Mega menu Escape did not close and restore focus to trigger");
    } else failures.push("Specialties mega-menu did not open for screenshot");
  } else failures.push("Specialties mega-menu trigger missing");

  // RCM pinned horizontal story, active chapter progression, and comparison keyboard support.
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded", timeout: 60000 });
  await new Promise((resolve) => setTimeout(resolve, 900)); // wait for IntersectionObserver and client controls to hydrate
  const story = await page.$("#rcm-story-title");
  if (!story) failures.push("Homepage RCM story heading missing");
  else {
    await page.evaluate(() => document.documentElement.style.setProperty("scroll-behavior", "auto", "important"));
    await story.evaluate((node) => node.scrollIntoView({ block: "start", behavior: "instant" }));
    const cards = await page.$$eval("[data-rcm-chapter]", (nodes) => nodes.length);
    const visibleHeading = await story.evaluate((node) => {
      const rect = node.getBoundingClientRect();
      const style = getComputedStyle(node);
      return rect.width > 0 && rect.height > 0 && style.visibility !== "hidden" && style.display !== "none";
    });
    if (cards !== 8) failures.push(`RCM journey expected 8 chapters, found ${cards}`);
    if (!visibleHeading) failures.push("RCM journey heading is not visible on desktop");
    const liveRegion = "section[aria-labelledby='rcm-story-title'] [aria-live='polite']";
    const before = await page.$eval(liveRegion, (node) => node.textContent);
    await page.$eval('[data-chapter-index="4"]', (node) => node.scrollIntoView({ block: "center", behavior: "instant" }));
    try {
      await page.waitForFunction(
        (initial) => document.querySelector("section[aria-labelledby='rcm-story-title'] [aria-live='polite']")?.textContent !== initial,
        { timeout: 3000 },
        before,
      );
    } catch {
      // Report the final active state below if the observer failed to update.
    }
    const after = await page.$eval(liveRegion, (node) => node.textContent);
    if (before === after) failures.push(`RCM active chapter did not follow the visible card (${after})`);
    await page.screenshot({ path: path.join(out, "home-rcm-story-1440.png"), fullPage: false });
  }
  const slider = await page.$("#workflow-comparison-range");
  if (!slider) failures.push("Homepage illustrative comparison slider missing");
  else {
    await slider.focus();
    const before = await slider.evaluate((node) => Number(node.value));
    await page.keyboard.press("ArrowRight");
    const after = await slider.evaluate((node) => Number(node.value));
    if (after <= before) failures.push(`Comparison slider did not respond to ArrowRight (${before} -> ${after})`);
    const valueText = await slider.evaluate((node) => node.getAttribute("aria-valuetext"));
    if (!valueText?.includes("documented work queue")) failures.push("Comparison slider did not update the documented-queue emphasis");
    const panels = await page.$$eval("section[aria-labelledby='workflow-comparison-title'] li", (nodes) => nodes.length);
    if (panels === 0) failures.push("Illustrative comparison panels are not rendered");
    await page.screenshot({ path: path.join(out, "home-comparison-1440.png"), fullPage: false });
  }

  // The deep RCM timeline is selectable by pointer and arrow keys.
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.goto(`${BASE}/how-it-works`, { waitUntil: "domcontentloaded", timeout: 60000 });
  const timelineTabs = await page.$$('[role="tablist"][aria-label="Revenue cycle stages"] [role="tab"]');
  if (timelineTabs.length !== 8) failures.push(`How It Works timeline expected 8 selectable stages, found ${timelineTabs.length}`);
  else {
    await page.click("#stage-tab-coding");
    await page.waitForFunction(() => document.querySelector("#stage-tab-coding")?.getAttribute("aria-selected") === "true" && document.querySelector('[role="tabpanel"] h3')?.textContent?.includes("Coding"), { timeout: 5000 });
    const selectedTitle = await page.$eval('[role="tabpanel"] h3', (node) => node.textContent);
    if (!selectedTitle?.includes("Coding")) failures.push(`Timeline click did not select Coding stage (${selectedTitle})`);
    await page.keyboard.press("ArrowRight");
    await page.waitForFunction(() => [...document.querySelectorAll('[role="tab"]')].some((node) => node.textContent?.includes("Claim submission") && node.getAttribute("aria-selected") === "true"), { timeout: 5000 });
    const nextSelected = await page.$eval('[role="tab"][aria-selected="true"]', (node) => node.textContent);
    if (!nextSelected?.includes("Claim submission")) failures.push(`Timeline ArrowRight did not advance to Claim submission (${nextSelected})`);
    await page.screenshot({ path: path.join(out, "how-it-works-timeline-1440.png"), fullPage: false });
  }

  // Mobile overlay navigation and mobile comparison route.
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded", timeout: 60000 });
  const openMobile = await page.$("button[aria-label='Open menu']");
  if (!openMobile) failures.push("Mobile navigation trigger missing");
  else {
    await openMobile.click();
    await new Promise((resolve) => setTimeout(resolve, 350));
    const drawer = await page.$("nav[aria-label='Mobile navigation']");
    if (!drawer) failures.push("Mobile navigation drawer did not render");
    else {
      await page.screenshot({ path: path.join(out, "mobile-navigation-390.png"), fullPage: false });
      await page.keyboard.press("Escape");
      // Framer Motion retains the exiting dialog in the DOM until its spring
      // completes; wait for the actual state transition instead of assuming
      // an arbitrary 450ms animation duration.
      try {
        await page.waitForFunction(
          () => !document.querySelector("[role='dialog'][aria-label='Site navigation']"),
          { timeout: 5000 },
        );
      } catch {
        failures.push("Mobile navigation dialog remained mounted after Escape");
      }
      const closed = await page.$("[role='dialog'][aria-label='Site navigation']");
      const focusState = await page.evaluate(() => ({
        returned: document.activeElement === document.querySelector("button[aria-label='Open menu']"),
        activeLabel: document.activeElement?.getAttribute("aria-label") || document.activeElement?.tagName,
        expanded: document.querySelector("button[aria-label='Open menu']")?.getAttribute("aria-expanded"),
      }));
      if (closed || !focusState.returned) failures.push(`Mobile Escape did not close the drawer and restore focus: open=${Boolean(closed)} state=${JSON.stringify(focusState)}`);
    }
  }

  // Selected service page at mobile + desktop widths; resize the same loaded page.
  await page.setViewport({ width: 390, height: 900, deviceScaleFactor: 1 });
  const serviceResponse = await page.goto(`${BASE}/services/medical-coding`, { waitUntil: "domcontentloaded", timeout: 15000 });
  for (const width of [390, 1440]) {
    await page.setViewport({ width, height: 900, deviceScaleFactor: 1 });
    const metrics = await page.evaluate(() => ({ client: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth }));
    if (!isSuccessStatus(serviceResponse?.status()) || metrics.scroll > metrics.client + 1) failures.push(`service ${width}px: HTTP ${serviceResponse?.status()}, ${JSON.stringify(metrics)}`);
    await page.screenshot({ path: path.join(out, `service-medical-coding-${width}.png`), fullPage: false });
  }

  // Reduced-motion path remains static/readable and keeps the story in normal flow.
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded", timeout: 60000 });
  await waitForFonts(page, "1440px reduced-motion homepage");
  const reducedStory = await page.$("#rcm-story-title");
  if (!reducedStory) failures.push("Reduced-motion RCM story content missing");
  else await page.screenshot({ path: path.join(out, "home-reduced-motion-1440.png"), fullPage: false });
  await page.emulateMediaFeatures([]);

  for (const [route, label] of [["/specialties", "specialties"], ["/specialties/cardiology", "cardiology"]]) {
    await page.setViewport({ width: 390, height: 900, deviceScaleFactor: 1 });
    const response = await page.goto(`${BASE}${route}`, { waitUntil: "domcontentloaded", timeout: 15000 });
    for (const width of [390, 1440]) {
      await page.setViewport({ width, height: 900, deviceScaleFactor: 1 });
      await waitForFonts(page, `${label} ${width}px`);
      await new Promise((resolve) => setTimeout(resolve, 300));
      const metrics = await page.evaluate(() => ({ client: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth }));
      const ok = isSuccessStatus(response?.status()) && metrics.scroll <= metrics.client + 1;
      console.log(`${ok ? "✓" : "✗"} ${label} ${width}px: HTTP ${response?.status()}, document ${metrics.client}/${metrics.scroll}px`);
      if (!ok) failures.push(`${label} ${width}px: ${JSON.stringify(metrics)}`);
      await page.screenshot({ path: path.join(out, `${label}-${width}.png`), fullPage: false });
    }
  }
  console.log("[browser] responsive assertions complete; closing Chrome");
  try {
    await withTimeout(browser.close(), 15000, "Chrome shutdown");
  } catch (error) {
    failures.push(error.message);
    console.error(`::error title=Responsive browser shutdown::${error.message}`);
    browser.process()?.kill("SIGKILL");
  }
  if (failures.length) {
    for (const failure of failures) {
      console.error(`VISUAL_FAILURE: ${failure}`);
      console.error(`::error title=Responsive visual assertion::${failure.replace(/[\r\n]/g, " ").slice(0, 500)}`);
    }
    console.error(`${failures.length} responsive/visual failures`);
    process.exitCode = 1;
  } else {
    console.log(`\nAll viewports passed; screenshots saved in ${out}`);
  }
})().catch((error) => {
  console.error(`Responsive visual test could not complete: ${error.stack || error.message}`);
  console.error(`::error title=Responsive browser test crashed::${String(error.message).replace(/[\r\n]/g, " ").slice(0, 500)}`);
  activeBrowser?.process()?.kill("SIGKILL");
  process.exit(1);
});
