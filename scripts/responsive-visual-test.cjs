const puppeteer = require("puppeteer-core");
const fs = require("node:fs");
const path = require("node:path");
const BASE = process.argv[2] || "http://localhost:3000";
const CHROME = process.env.PUPPETEER_EXECUTABLE_PATH || "/home/user/.cache/puppeteer/chrome/linux-131.0.6778.204/chrome-linux64/chrome";
const widths = [360, 390, 768, 1024, 1440, 1920];
const failures = [];
const out = path.resolve("reports/browser");
fs.mkdirSync(out, { recursive: true });

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
  const page = await browser.newPage();
  // Force full responses on repeated routes; cached 304s are valid, but obscure the
  // rendered-page status and were incorrectly treated as failures by this smoke test.
  await page.setCacheEnabled(false);
  page.on("pageerror", (error) => failures.push(`page error: ${error.message}`));
  for (const width of widths) {
    await page.setViewport({ width, height: 900, deviceScaleFactor: 1 });
    const response = await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.evaluate(() => document.fonts.ready);
    await new Promise((resolve) => setTimeout(resolve, 300));
    const metrics = await page.evaluate(() => ({
      client: document.documentElement.clientWidth,
      scroll: document.documentElement.scrollWidth,
      brokenImages: [...document.images].filter((image) => image.complete && image.naturalWidth === 0).map((image) => image.currentSrc || image.src).slice(0, 5),
    }));
    const ok = response?.status() === 200 && metrics.scroll <= metrics.client + 1 && metrics.brokenImages.length === 0;
    console.log(`${ok ? "✓" : "✗"} ${width}px viewport: HTTP ${response?.status()}, document ${metrics.client}/${metrics.scroll}px, broken images ${metrics.brokenImages.length}`);
    if (!ok) failures.push(`${width}px: ${JSON.stringify(metrics)}`);
    await page.screenshot({ path: path.join(out, `home-${width}.png`), fullPage: false });
  }
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
  const triggerPoint = await page.evaluate(() => {
    const button = [...document.querySelectorAll("nav[aria-label='Main navigation'] button")].find((node) => node.textContent?.trim().startsWith("Specialties"));
    if (!button) return null;
    const rect = button.getBoundingClientRect();
    return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  });
  if (triggerPoint) {
    await page.mouse.move(triggerPoint.x, triggerPoint.y);
    await new Promise((resolve) => setTimeout(resolve, 350));
    const menu = await page.$("#menu-specialties");
    const menuVisible = menu && await menu.evaluate((node) => getComputedStyle(node.parentElement).visibility === "visible");
    if (menuVisible) await page.screenshot({ path: path.join(out, "mega-menu-specialties-1440.png"), fullPage: false });
    else failures.push("Specialties mega-menu did not open for screenshot");
  } else failures.push("Specialties mega-menu trigger missing");

  for (const [route, label] of [["/specialties", "specialties"], ["/specialties/cardiology", "cardiology"]]) {
    for (const width of [390, 1440]) {
      await page.setViewport({ width, height: 900, deviceScaleFactor: 1 });
      const response = await page.goto(`${BASE}${route}`, { waitUntil: "domcontentloaded", timeout: 60000 });
      await page.evaluate(() => document.fonts.ready);
      await new Promise((resolve) => setTimeout(resolve, 300));
      const metrics = await page.evaluate(() => ({ client: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth }));
      const ok = response?.status() === 200 && metrics.scroll <= metrics.client + 1;
      console.log(`${ok ? "✓" : "✗"} ${label} ${width}px: HTTP ${response?.status()}, document ${metrics.client}/${metrics.scroll}px`);
      if (!ok) failures.push(`${label} ${width}px: ${JSON.stringify(metrics)}`);
      await page.screenshot({ path: path.join(out, `${label}-${width}.png`), fullPage: false });
    }
  }
  await browser.close();
  console.log(`\n${failures.length ? `${failures.length} responsive/visual failures` : `All viewports passed; screenshots saved in ${out}`}`);
  if (failures.length) process.exitCode = 1;
})().catch((error) => {
  console.error(`Responsive visual test could not complete: ${error.message}`);
  process.exitCode = 1;
});
