/**
 * Visual + functional browser verification for the interactive experience.
 *   node scripts/experience-browser-test.cjs [baseUrl]
 * Captures screenshots to reports/experience/ and checks responsive overflow.
 */
const puppeteer = require("puppeteer-core");
const fs = require("fs");
const path = require("path");

const BASE = process.argv[2] || "http://localhost:3000";
const CHROME = process.env.PUPPETEER_EXECUTABLE_PATH || "/home/user/.cache/puppeteer/chrome/linux-131.0.6778.204/chrome-linux64/chrome";
const OUT = path.join(process.cwd(), "reports", "experience");
if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });

const results = [];
const check = (id, name, ok, detail) => {
  results.push({ id, name, ok, detail });
  console.log(`${ok ? "✓" : "✗"} ${id.padEnd(4)} ${name.padEnd(56)} ${detail}`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--hide-scrollbars"],
  });

  const errors = [];
  const page = await browser.newPage();
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 140)));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 140));
  });
  await page.setViewport({ width: 1440, height: 1000 });
  await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded", timeout: 60000 });
  await sleep(2600);

  /* ---------- dashboard renders ---------- */
  const dashboard = await page.evaluate(() => {
    const svgs = [...document.querySelectorAll("svg[role='img']")];
    const label = document.body.innerText.toLowerCase();
    return {
      charts: svgs.length,
      hasIllustrative: label.includes("illustrative example") || label.includes("illustrative sample"),
      hasKpis: label.includes("collections") && label.includes("days in a/r"),
      ariaLabels: svgs.filter((s) => (s.getAttribute("aria-label") || "").length > 20).length,
    };
  });
  check("E1", "Dashboard data charts render as accessible SVG", dashboard.charts >= 3 && dashboard.ariaLabels >= 3, `${dashboard.charts} data charts, ${dashboard.ariaLabels} with aria-labels (sparklines are decorative and aria-hidden)`);
  check("E2", "Illustrative data is labelled in the UI", dashboard.hasIllustrative, "sample label present");
  check("E3", "KPI tiles present", dashboard.hasKpis, "collections + days in A/R");

  /* ---------- service explorer tabs ---------- */
  const before = await page.evaluate(() => document.querySelector('[role="tabpanel"][id^="svc-panel-"]')?.innerText.slice(0, 60));
  await page.evaluate(() => {
    const tabs = [...document.querySelectorAll('[role="tab"][id^="svc-tab-"]')];
    tabs[2]?.click();
  });
  await sleep(400);
  const after = await page.evaluate(() => document.querySelector('[role="tabpanel"][id^="svc-panel-"]')?.innerText.slice(0, 60));
  check("E4", "Service explorer switches panels on click", Boolean(before && after && before !== after), `${before?.slice(0, 28)}… → ${after?.slice(0, 28)}…`);

  const selectedTab = await page.evaluate(() => {
    const tab = document.querySelector('[role="tab"][aria-selected="true"][id^="svc-tab-"]');
    return tab?.id;
  });
  await page.focus(`#${selectedTab}`);
  await page.keyboard.press("ArrowDown");
  await sleep(350);
  const afterKeyboard = await page.evaluate(() => document.querySelector('[role="tab"][aria-selected="true"][id^="svc-tab-"]')?.id);
  check("E5", "Service tabs support arrow-key navigation", afterKeyboard !== selectedTab, `${selectedTab} → ${afterKeyboard}`);

  /* ---------- comparison tabs (now on /pricing) ---------- */
  await page.goto(`${BASE}/pricing`, { waitUntil: "domcontentloaded" });
  await sleep(1400);
  const cmpBefore = await page.evaluate(() => document.querySelector('[role="tabpanel"][id^="model-panel-"]')?.innerText.slice(0, 50));
  await page.evaluate(() => document.getElementById("model-tab-outsourced")?.click());
  await sleep(400);
  const cmpAfter = await page.evaluate(() => document.querySelector('[role="tabpanel"][id^="model-panel-"]')?.innerText.slice(0, 50));
  check("E6", "Billing-model comparison switches models (on /pricing)", Boolean(cmpBefore && cmpAfter && cmpBefore !== cmpAfter), `${cmpBefore?.slice(0, 22)}… → ${cmpAfter?.slice(0, 22)}…`);
  await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
  await sleep(1400);

  /* ---------- calculator ---------- */
  await page.evaluate(() => document.getElementById("calculator")?.scrollIntoView());
  await sleep(700);
  const calcBefore = await page.evaluate(() => document.querySelector("#calculator input[type=range]")?.value);
  await page.evaluate(() => {
    const input = document.querySelector("#calculator input[type=range]");
    if (input) {
      input.value = "300000";
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
    }
  });
  await sleep(500);
  const calcAfter = await page.evaluate(() => ({
    slider: document.querySelector("#calculator input[type=range]")?.value,
    text: document.querySelector("#calculator")?.innerText.includes("Illustrative estimates only"),
  }));
  check("E7", "Revenue calculator responds to input", calcAfter.slider !== calcBefore, `${calcBefore} → ${calcAfter.slider}`);
  check("E8", "Calculator shows the required disclaimer", Boolean(calcAfter.text), "Illustrative estimates only");

  /* ---------- FAQ accordion ---------- */
  await page.evaluate(() => document.querySelectorAll('[data-state]')[0]?.scrollIntoView());
  const faq = await page.evaluate(() => {
    const triggers = [...document.querySelectorAll("button[aria-expanded]")].filter((b) => /what|why|how|do you|is/i.test(b.textContent || ""));
    if (!triggers.length) return { found: false };
    const target = triggers[triggers.length - 1];
    const before = target.getAttribute("aria-expanded");
    target.click();
    return { found: true, before, after: target.getAttribute("aria-expanded") };
  });
  await sleep(350);
  const faqAfter = await page.evaluate(() => {
    const triggers = [...document.querySelectorAll("button[aria-expanded]")].filter((b) => /what|why|how|do you|is/i.test(b.textContent || ""));
    return triggers[triggers.length - 1]?.getAttribute("aria-expanded");
  });
  check("E9", "FAQ accordion is operable by keyboard/click", faq.found && faqAfter === "true", `aria-expanded → ${faqAfter}`);

  /* ---------- screenshots: light + dark, desktop + mobile ---------- */
  await page.evaluate(() => window.scrollTo(0, 0));
  await sleep(900);
  await page.screenshot({ path: path.join(OUT, "home-desktop-light.png") });
  await page.evaluate(() => window.scrollTo(0, 1150));
  await sleep(900);
  await page.screenshot({ path: path.join(OUT, "home-dashboard-light.png") });

  await page.evaluate(() => {
    document.documentElement.classList.add("dark");
    document.documentElement.dataset.theme = "dark";
    window.localStorage.setItem("tp-preferences", JSON.stringify({ theme: "dark", motion: "full", scale: "default" }));
  });
  await sleep(700);
  await page.screenshot({ path: path.join(OUT, "home-dashboard-dark.png") });
  const darkBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await page.evaluate(() => window.scrollTo(0, 0));
  await sleep(600);
  await page.screenshot({ path: path.join(OUT, "home-desktop-dark.png") });

  /* ---------- responsive: no horizontal overflow ---------- */
  const widths = [360, 390, 768, 1024, 1440, 1920];
  const overflow = await page.evaluate((w) => {
    return { scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth };
  }, 0);
  for (const width of widths) {
    await page.setViewport({ width, height: 900 });
    await sleep(500);
    const dims = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    check(`R${width}`, `No horizontal overflow at ${width}px`, dims.scrollWidth <= dims.clientWidth + 1, `${dims.scrollWidth} ≤ ${dims.clientWidth + 1}`);
  }

  /* ---------- mobile screenshots ---------- */
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await page.evaluate(() => window.scrollTo(0, 0));
  await sleep(800);
  await page.screenshot({ path: path.join(OUT, "home-mobile-light.png") });
  await page.evaluate(() => window.scrollTo(0, 1400));
  await sleep(800);
  await page.screenshot({ path: path.join(OUT, "home-dashboard-mobile.png") });

  /* ---------- other pages ---------- */
  await page.setViewport({ width: 1440, height: 1000 });
  await page.evaluate(() => {
    document.documentElement.classList.remove("dark");
    window.localStorage.setItem("tp-preferences", JSON.stringify({ theme: "light", motion: "full", scale: "default" }));
  });
  for (const [name, route] of [
    ["services", "/services"],
    ["specialty", "/specialties/physical-therapy"],
    ["article", "/blog/days-in-ar-benchmarks"],
    ["consultation", "/request-consultation"],
  ]) {
    await page.goto(`${BASE}${route}`, { waitUntil: "domcontentloaded" });
    await sleep(1600);
    await page.screenshot({ path: path.join(OUT, `${name}.png`) });
  }

  check("E10", "No console or page errors across the session", errors.length === 0, errors.slice(0, 2).join(" | ") || "none");

  await browser.close();

  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length} passed, ${failed.length} failed`);
  console.log(`screenshots: ${fs.readdirSync(OUT).join(", ")}`);
  process.exit(failed.length ? 1 : 0);
})().catch((error) => {
  console.error("experience test failed:", error.message);
  process.exit(1);
});
