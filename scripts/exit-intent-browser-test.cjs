/**
 * Real-browser verification of the two-stage exit-intent sequence.
 *   node scripts/exit-intent-browser-test.cjs [baseUrl]
 * Requires a running server and Chrome (puppeteer-core).
 */
const puppeteer = require("puppeteer-core");
const fs = require("node:fs");
const path = require("node:path");

const BASE = process.argv[2] || "http://localhost:3000";
const CHROME = process.env.PUPPETEER_EXECUTABLE_PATH || "/home/user/.cache/puppeteer/chrome/linux-131.0.6778.204/chrome-linux64/chrome";

const results = [];
const check = (id, name, ok, detail) => {
  results.push({ id, name, ok, detail });
  console.log(`${ok ? "✓" : "✗"} ${id.padEnd(4)} ${name.padEnd(56)} ${detail}`);
  if (!ok) console.error(`::error title=Exit-intent ${id}::${name} — ${detail}`);
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function exitGesture(page) {
  // A real user moves the mouse, then leaves through the top edge of the viewport.
  await page.evaluate(() => {
    window.dispatchEvent(new MouseEvent("mousemove", { movementX: 12, movementY: -8, clientX: 400, clientY: 40, bubbles: true }));
    document.dispatchEvent(new MouseEvent("mouseout", { relatedTarget: null, clientY: 0, bubbles: true }));
  });
}

async function dialogText(page) {
  // innerText reflects CSS text-transform, so normalise to lower case before asserting.
  return page.evaluate(() => {
    const dialog = document.querySelector('[role="dialog"][aria-modal="true"]');
    return dialog ? dialog.innerText.toLowerCase() : "";
  });
}

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--window-size=1440,900"],
    timeout: 30000,
  });
  const originalNewPage = browser.newPage.bind(browser);
  browser.newPage = async (...args) => {
    const page = await originalNewPage(...args);
    page.setDefaultTimeout(10000);
    page.setDefaultNavigationTimeout(15000);
    return page;
  };

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  const consoleErrors = [];
  page.on("pageerror", (e) => consoleErrors.push(String(e).slice(0, 120)));

  const mediaState = await (async () => {
    await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded", timeout: 60000 });
    return page.evaluate(() => ({
      fine: window.matchMedia("(pointer: fine)").matches,
      hover: window.matchMedia("(hover: hover)").matches,
    }));
  })();
  check("B0", "Pointer media query read (informational — detection uses real mouse movement)", true, `pointer:fine=${mediaState.fine} hover=${mediaState.hover}`);

  await sleep(2500);

  /* TEST 1 — engaged visitor + exit gesture shows stage 1 */
  await page.evaluate(() => window.scrollTo(0, 900));
  await sleep(600);
  await page.evaluate(() => {
    window.dispatchEvent(new MouseEvent("mousemove", { movementX: 10, movementY: -6, clientX: 400, clientY: 60, bubbles: true }));
  });
  await sleep(200);
  await page.evaluate(() => {
    document.dispatchEvent(new MouseEvent("mouseout", { relatedTarget: null, clientY: 0, bubbles: true }));
  });
  await sleep(400);
  let text = await dialogText(page);
  check("B1", "Exit gesture before engagement does nothing", text === "", text ? "dialog appeared early" : "no dialog yet");

  // wait for the 15s engagement window
  await sleep(15500);
  await exitGesture(page);
  await sleep(600);
  text = await dialogText(page);
  check("B1b", "Stage 1 offer appears after engagement", text.includes("billing review") && text.includes("find where your billing workflow"), text ? "stage 1 shown" : "no dialog");
  if (text) {
    fs.mkdirSync(path.resolve("reports/browser"), { recursive: true });
    await page.screenshot({ path: path.resolve("reports/browser/exit-intent-desktop.png"), fullPage: false });
  }

  const focusInside = await page.evaluate(() => {
    const dialog = document.querySelector('[role="dialog"][aria-modal="true"]');
    return dialog ? dialog.contains(document.activeElement) : false;
  });
  check("B1c", "Focus moves inside the dialog", focusInside, `activeElement inside dialog = ${focusInside}`);

  const scrollLocked = await page.evaluate(() => document.body.style.overflow === "hidden");
  check("B1d", "Background scroll locked while open", scrollLocked, `body overflow=${scrollLocked ? "hidden" : "not locked"}`);

  /* TEST 2 — dismiss stage 1 */
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll('[role="dialog"] button')].find((b) =>
      /maybe later/i.test(b.textContent || ""),
    );
    btn?.click();
  });
  await sleep(500);
  text = await dialogText(page);
  check("B2", "Stage 1 closes on dismiss", text === "", text ? "still open" : "closed");

  const stateAfterDismiss = await page.evaluate(() => sessionStorage.getItem("tp-exit-state"));
  check("B3", "State becomes FIRST_DISMISSED", stateAfterDismiss === "FIRST_DISMISSED", `session state = ${stateAfterDismiss}`);

  /* TEST 3 — immediate exit attempt is blocked by the cooldown */
  await exitGesture(page);
  await sleep(400);
  text = await dialogText(page);
  check("B3b", "Cooldown blocks an immediate second offer", text === "", text ? "appeared too early" : "blocked");

  /* TEST 4 — after the cooldown, the second offer appears (not the first) */
  await sleep(26500);
  await exitGesture(page);
  await sleep(600);
  text = await dialogText(page);
  check("B4", "Second offer appears after cooldown", text.includes("billing resources") && text.includes("not ready for a billing conversation"), text ? "stage 2 shown" : "no dialog");
  check("B4b", "Second offer is different copy from the first", !text.includes("find where your billing workflow"), text.includes("find where your billing workflow") ? "same copy repeated" : "distinct offer");

  /* TEST 5 — dismissing stage 2 ends the sequence */
  console.log("checkpoint: closing stage 2");
  // Use the specifically labelled stage-two button and Puppeteer's trusted input path.
  const stageTwoCloseSelector = '[data-testid="exit-intent-stage2-close"]';
  await page.waitForSelector(stageTwoCloseSelector, { visible: true, timeout: 5000 });
  const stageTwoClose = await page.$(stageTwoCloseSelector);
  if (!stageTwoClose) throw new Error("Stage-two Close button was not found after it became visible");
  await stageTwoClose.evaluate((button) => button.scrollIntoView({ block: "center", behavior: "instant" }));
  await sleep(100);
  await stageTwoClose.click();
  await sleep(500);
  const stateAfterSecond = await page.evaluate(() => sessionStorage.getItem("tp-exit-state"));
  check("B5", "State becomes COMPLETED after stage 2", stateAfterSecond === "COMPLETED", `session state = ${stateAfterSecond}`);
  console.log("checkpoint: stage 2 dismissed");

  await sleep(800);
  await exitGesture(page);
  await sleep(400);
  text = await dialogText(page);
  check("B6", "No third offer in the same session", text === "", text ? "third dialog appeared" : "none");

  /* TEST 6 — session state survives a reload (no restart mid-sequence) */
  await page.reload({ waitUntil: "domcontentloaded" });
  await sleep(2000);
  const stateAfterReload = await page.evaluate(() => sessionStorage.getItem("tp-exit-state"));
  check("B7", "Sequence state persists across a page load", stateAfterReload === "COMPLETED", `session state = ${stateAfterReload}`);

  /* TEST 7 — conversion suppresses offers */
  const page2 = await browser.newPage();
  await page2.setViewport({ width: 1440, height: 900 });
  await page2.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
  await page2.evaluate(() => {
    sessionStorage.setItem("tp-exit-converted", "1");
    sessionStorage.setItem("tp-exit-state", "CONVERTED");
  });
  await page2.reload({ waitUntil: "domcontentloaded" });
  await sleep(1500);
  await page2.evaluate(() => window.scrollTo(0, 900));
  await sleep(16500);
  await page2.evaluate(() => {
    window.dispatchEvent(new MouseEvent("mousemove", { movementX: 12, movementY: -8, clientX: 400, clientY: 40, bubbles: true }));
    document.dispatchEvent(new MouseEvent("mouseout", { relatedTarget: null, clientY: 0, bubbles: true }));
  });
  await sleep(500);
  const convertedText = await dialogText(page2);
  check("B8", "Converted visitor never sees an exit offer", convertedText === "", convertedText ? "dialog shown" : "suppressed");
  await page2.close();
  console.log("checkpoint: conversion suppression checked");

  /* TEST 8 — excluded route */
  const page3 = await browser.newPage();
  await page3.setViewport({ width: 1440, height: 900 });
  await page3.goto(`${BASE}/request-billing-review`, { waitUntil: "domcontentloaded" });
  await sleep(16500);
  await page3.evaluate(() => {
    document.dispatchEvent(new MouseEvent("mouseout", { relatedTarget: null, clientY: 0, bubbles: true }));
  });
  await sleep(500);
  const excludedText = await dialogText(page3);
  check("B9", "Excluded route (/request-billing-review) is never interrupted", excludedText === "", excludedText ? "dialog shown" : "no dialog");
  await page3.close();
  console.log("checkpoint: excluded route checked");

  /* TEST 9 — reduced motion path still opens, without motion dependency */
  const page4 = await browser.newPage();
  await page4.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await page4.setViewport({ width: 1440, height: 900 });
  await page4.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
  await sleep(2000);
  await page4.evaluate(() => window.scrollTo(0, 900));
  await sleep(16000);
  await page4.evaluate(() => {
    window.dispatchEvent(new MouseEvent("mousemove", { movementX: 12, movementY: -8, clientX: 400, clientY: 40, bubbles: true }));
    document.dispatchEvent(new MouseEvent("mouseout", { relatedTarget: null, clientY: 0, bubbles: true }));
  });
  await sleep(700);
  const reducedText = await dialogText(page4);
  check("B10", "Reduced motion: offer still usable (content not hidden)", reducedText.includes("find where your billing workflow"), reducedText ? "visible" : "not shown");
  await page4.close();

  /* TEST 10 — mobile: pointer:coarse path never uses mouseout */
  const page5 = await browser.newPage();
  await page5.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await page5.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
  await sleep(1500);
  await page5.evaluate(() => {
    document.dispatchEvent(new MouseEvent("mouseout", { relatedTarget: null, clientY: 0, bubbles: true }));
  });
  await sleep(600);
  const mobileText = await dialogText(page5);
  check("B11", "Mobile viewport ignores desktop mouseout intent", mobileText === "", mobileText ? "dialog shown" : "no dialog on mouseout");
  const mobilePointer = await page5.evaluate(() => window.matchMedia("(pointer: fine)").matches);
  check("B12", "Mobile reports coarse pointer (fallback path in use)", !mobilePointer, `pointer:fine = ${mobilePointer}`);
  await page5.close();

  /* Visual capture: exercise the real mobile return-scroll path, not a stale open state.
   * Hydration intentionally normalises stored FIRST_OPEN to FIRST_DISMISSED. */
  const page6 = await browser.newPage();
  await page6.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await page6.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
  await sleep(1000); // allow hydration to install engagement and touch listeners
  await page6.evaluate(() => window.scrollTo(0, 1200));
  // Engagement threshold is 15s; mobile return-scroll listener arms at 35s.
  await sleep(36000);
  await page6.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await sleep(700);
  const mobileDialog = await dialogText(page6);
  if (mobileDialog) await page6.screenshot({ path: path.resolve("reports/browser/exit-intent-mobile.png"), fullPage: false });
  check("B12b", "Mobile return-scroll offer renders within the safe viewport", mobileDialog.includes("find where your billing workflow"), mobileDialog ? "mobile offer captured" : "no dialog");
  await page6.close();

  check("B13",  "No uncaught page errors during the sequence", consoleErrors.length === 0, consoleErrors.slice(0, 2).join(" | ") || "none");

  await browser.close();

  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length} passed, ${failed.length} failed`);
  process.exit(failed.length ? 1 : 0);
})().catch((error) => {
  console.error("browser test failed to run:", error.stack || error.message);
  console.error(`::error title=Exit-intent browser test crashed::${String(error.message).replace(/[\r\n]/g, " ").slice(0, 500)}`);
  process.exit(1);
});
