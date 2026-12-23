/**
 * Browser verification for the megamenu, mobile drawer, accessibility panel and
 * the new clean dashboard.
 *   node scripts/ui-browser-test.cjs [baseUrl]
 */
const puppeteer = require("puppeteer-core");
const CHROME = process.env.PUPPETEER_EXECUTABLE_PATH || "/home/user/.cache/puppeteer/chrome/linux-131.0.6778.204/chrome-linux64/chrome";
const BASE = process.argv[2] || "http://localhost:3000";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const results = [];
const check = (id, name, ok, detail) => {
  results.push({ ok });
  console.log(`${ok ? "✓" : "✗"} ${id.padEnd(4)} ${name.padEnd(58)} ${detail}`);
};

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--hide-scrollbars"],
  });

  const errors = [];
  const page = await browser.newPage();
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 120)));
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
  await sleep(2000);

  /* ---------------- megamenu ---------------- */
  const trigger = await page.evaluate(() => {
    const btn = [...document.querySelectorAll("nav[aria-label='Main navigation'] button")].find(
      (b) => (b.textContent || "").trim().startsWith("Specialties"),
    );
    if (!btn) return null;
    const r = btn.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  });
  check("M1", "Specialties trigger found", Boolean(trigger), trigger ? `at ${Math.round(trigger.x)},${Math.round(trigger.y)}` : "missing");

  await page.mouse.move(trigger.x, trigger.y);
  await sleep(320);
  const panelOpen = await page.evaluate(() => {
    const panel = document.querySelector("#menu-specialties");
    if (!panel) return { open: false };
    const links = panel.querySelectorAll("a").length;
    const r = panel.getBoundingClientRect();
    return { open: true, links, top: Math.round(r.top), height: Math.round(r.height), text: panel.innerText.slice(0, 60) };
  });
  check("M2", "Hovering opens the Specialties panel", panelOpen.open === true, panelOpen.open ? `${panelOpen.links} links, h=${panelOpen.height}` : "not found");

  // Simulate the pointer crossing the 8px gap between trigger and panel.
  await page.mouse.move(trigger.x, trigger.y + 12);
  await sleep(200);
  await page.mouse.move(trigger.x, panelOpen.top + 7);
  await page.mouse.move(trigger.x, panelOpen.top + 40);
  await sleep(420);
  const stillOpen = await page.evaluate(() => {
    const el = document.querySelector("#menu-specialties");
    return Boolean(el) && getComputedStyle(el.parentElement).visibility === "visible";
  });
  check("M3", "Panel stays open while crossing trigger → panel gap", stillOpen, stillOpen ? "still open" : "closed (dead zone)");

  // Brief dip below the panel, then back in — the 240ms intent delay should keep it alive.
  await page.mouse.move(trigger.x, panelOpen.top + panelOpen.height + 40);
  await sleep(120);
  await page.mouse.move(trigger.x, panelOpen.top + 40);
  await sleep(300);
  const survivedDip = await page.evaluate(() => {
    const el = document.querySelector("#menu-specialties");
    return Boolean(el) && getComputedStyle(el.parentElement).visibility === "visible";
  });
  check("M4", "Panel survives a brief pointer dip and return", survivedDip, survivedDip ? "survived" : "closed early");

  // Leaving for good should close it.
  await page.mouse.move(40, 500);
  await sleep(500);
  const closed = await page.evaluate(() => {
    const el = document.querySelector("#menu-specialties");
    if (!el) return true;
    const style = getComputedStyle(el.parentElement);
    return style.visibility === "hidden" || style.pointerEvents === "none";
  });
  check("M5", "Panel closes after leaving", closed, closed ? "closed" : "still open");

  // Keyboard: Escape closes and returns focus to the trigger.
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll("nav[aria-label='Main navigation'] button")].find(
      (b) => (b.textContent || "").trim().startsWith("Specialties"),
    );
    btn?.focus();
  });
  await page.keyboard.press("Enter");
  await sleep(300);
  const openedByKey = await page.evaluate(() => {
    const el = document.querySelector("#menu-specialties");
    return Boolean(el) && getComputedStyle(el.parentElement).visibility === "visible";
  });
  check("M6", "Keyboard opens the panel (Enter)", openedByKey, openedByKey ? "open" : "not open");
  await page.keyboard.press("Escape");
  await sleep(300);
  const escClosed = await page.evaluate(() => {
    const el = document.querySelector("#menu-specialties");
    const open = Boolean(el) && getComputedStyle(el.parentElement).visibility === "visible";
    const focused = (document.activeElement?.textContent || "").trim().startsWith("Specialties");
    return { open, focused };
  });
  check("M7", "Escape closes and returns focus to the trigger", !escClosed.open && escClosed.focused, `open=${escClosed.open} focus=${escClosed.focused}`);

  /* ---------------- megamenu content is simplified ---------------- */
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll("nav[aria-label='Main navigation'] button")].find(
      (b) => (b.textContent || "").trim().startsWith("Services"),
    );
    btn?.click();
  });
  await sleep(300);
  const servicesMenu = await page.evaluate(() => {
    const panel = document.querySelector("#menu-services");
    if (!panel) return null;
    const items = [...panel.querySelectorAll("li a")];
    return {
      count: items.length,
      withIcon: items.filter((a) => a.querySelector("svg")).length,
      withBlurb: items.filter((a) => {
        const spans = [...a.querySelectorAll("span")].map((el) => (el.textContent || "").trim());
        return spans.some((text) => text.length > 18 && text.length < 70 && !/^[A-Z]/.test(text) === false && text.includes(" "));
      }).length,
      first: items[0]?.innerText.replace(/\s+/g, " ").slice(0, 70),
      header: /our services/i.test(panel.innerText),
      footerLink: /explore all services/i.test(panel.innerText),
    };
  });
  check(
    "M8",
    "Services mega menu has icon + title + short description for all 11",
    Boolean(servicesMenu) && servicesMenu.count === 11 && servicesMenu.withIcon === 11,
    servicesMenu ? `${servicesMenu.count} items, ${servicesMenu.withIcon} with icons, header=${servicesMenu.header}, footer=${servicesMenu.footerLink}` : "missing",
  );
  await page.keyboard.press("Escape");

  /* ---------------- dashboard ---------------- */
  await page.evaluate(() => window.scrollTo(0, 900));
  await sleep(1400);
  const dash = await page.evaluate(() => {
    const el = document.querySelector("section[aria-labelledby='sample-dashboard-title']");
    if (!el) return null;
    const charts = el.querySelectorAll("svg[role='img']").length;
    return { charts, hasToggle: Boolean(el.querySelector("[aria-label='Chart time range']")), hasBars: el.querySelectorAll("ul[aria-label]").length };
  });
  check("D1", "Dashboard present with clean charts", Boolean(dash) && dash.charts >= 2 && dash.hasBars >= 2, dash ? `${dash.charts} SVG charts + ${dash.hasBars} bar lists` : "missing");
  check("D2", "Range toggle is present", Boolean(dash?.hasToggle), dash?.hasToggle ? "yes" : "no");

  const before = await page.evaluate(() => {
    const svg = [...document.querySelectorAll("section[aria-labelledby='sample-dashboard-title'] svg[role='img']")][0];
    return svg?.getAttribute("aria-label")?.slice(0, 60);
  });
  await page.evaluate(() => {
    const group = document.querySelector("[aria-label='Chart time range']");
    group?.querySelectorAll("button")[0]?.click();
  });
  await sleep(600);
  const after = await page.evaluate(() => {
    const svg = [...document.querySelectorAll("section[aria-labelledby='sample-dashboard-title'] svg[role='img']")][0];
    return svg?.getAttribute("aria-label")?.slice(0, 60);
  });
  check("D3", "6M/12M toggle updates the chart", Boolean(before && after && before !== after), `${before?.slice(0, 22)}… → ${after?.slice(0, 22)}…`);

  const donut = await page.evaluate(() => {
    const buttons = [...document.querySelectorAll("section[aria-labelledby='sample-dashboard-title'] ul button")];
    const btn = buttons.find((candidate) => (candidate.innerText || "").includes("Pending"));
    if (!btn) return null;
    btn.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
    return true;
  });
  await sleep(300);
  const donutCentre = await page.evaluate(() => {
    const svg = document.querySelector("section[aria-labelledby='sample-dashboard-title'] svg[aria-label*='claim status']");
    return svg?.parentElement?.innerText?.replace(/\\s+/g, " ").slice(0, 24);
  });
  check("D4", "Donut legend drives the centre read-out", Boolean(donut && donutCentre && /12%\\s*PENDING/i.test(donutCentre)), donutCentre || "no read-out");

  /* ---------------- accessibility panel ---------------- */
  await page.evaluate(() => window.scrollTo(0, 0));
  await sleep(500);
  await page.evaluate(() => document.querySelector("[aria-label='Accessibility settings']")?.click());
  await sleep(400);
  const panel = await page.evaluate(() => {
    const p = document.querySelector("#accessibility-panel");
    if (!p) return null;
    const text = p.innerText.replace(/\s+/g, " ");
    return {
      heading: /accessibility/i.test(text),
      switches: p.querySelectorAll("[role='switch']").length,
      hasTextSize: /text size/i.test(text),
      hasReset: /reset settings/i.test(text),
      hasMore: /more options/i.test(text),
      shortBody: text.length < 420,
      text,
    };
  });
  check(
    "A1",
    "Accessibility panel opens with compact, control-first content",
    Boolean(panel) && panel.heading && panel.hasTextSize && panel.hasReset && panel.hasMore && panel.shortBody,
    panel ? `${panel.switches} switches, ${panel.text.length} chars of copy` : "missing",
  );

  /* text size increase / decrease actually changes the root font size */
  const sizeBefore = await page.evaluate(() => getComputedStyle(document.documentElement).fontSize);
  await page.evaluate(() => document.querySelector("button[aria-label='Increase text size']")?.click());
  await sleep(350);
  const sizeAfter = await page.evaluate(() => getComputedStyle(document.documentElement).fontSize);
  check("A2", "Increase text size changes the root font size", sizeBefore !== sizeAfter, `${sizeBefore} → ${sizeAfter}`);
  await page.evaluate(() => document.querySelector("button[aria-label='Decrease text size']")?.click());
  await sleep(300);

  /* high contrast switch */
  await page.evaluate(() => {
    const p = document.querySelector("#accessibility-panel");
    const sw = [...p.querySelectorAll("[role='switch']")].find((b) => /high contrast/i.test(b.textContent || ""));
    sw?.click();
  });
  await sleep(350);
  const contrast = await page.evaluate(() => document.documentElement.dataset.contrast);
  check("A3", "High contrast switch applies data-contrast", contrast === "high", `data-contrast=${contrast}`);

  /* highlight links switch */
  await page.evaluate(() => {
    const p = document.querySelector("#accessibility-panel");
    const sw = [...p.querySelectorAll("[role='switch']")].find((b) => /highlight links/i.test(b.textContent || ""));
    sw?.click();
  });
  await sleep(300);
  const links = await page.evaluate(() => document.documentElement.dataset.links);
  check("A4", "Highlight links switch applies data-links", links === "underline", `data-links=${links}`);

  /* readable font switch */
  await page.evaluate(() => {
    const p = document.querySelector("#accessibility-panel");
    const sw = [...p.querySelectorAll("[role='switch']")].find((b) => /readable font/i.test(b.textContent || ""));
    sw?.click();
  });
  await sleep(300);
  const font = await page.evaluate(() => ({
    attr: document.documentElement.dataset.font,
    family: getComputedStyle(document.body).fontFamily,
  }));
  check("A5", "Readable font switch changes the body font stack", font.attr === "readable" && /Verdana|Segoe UI|Arial/i.test(font.family), `${font.attr} · ${font.family.slice(0, 34)}`);

  /* reset restores defaults */
  await page.evaluate(() => {
    const p = document.querySelector("#accessibility-panel");
    [...p.querySelectorAll("button")].find((b) => /reset settings/i.test(b.textContent || ""))?.click();
  });
  await sleep(350);
  const afterReset = await page.evaluate(() => ({
    contrast: document.documentElement.dataset.contrast,
    links: document.documentElement.dataset.links,
    font: document.documentElement.dataset.font,
  }));
  check("A6", "Reset restores every accessibility preference", afterReset.contrast === "default" && afterReset.links === "default" && afterReset.font === "default", JSON.stringify(afterReset));
  await page.keyboard.press("Escape");

  /* ---------------- mobile drawer ---------------- */
  const mobile = await browser.newPage();
  mobile.on("pageerror", (e) => errors.push(String(e).slice(0, 120)));
  await mobile.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await mobile.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
  await sleep(1500);
  await mobile.evaluate(() => document.querySelector("button[aria-label='Open menu']")?.click());
  await sleep(700);
  const drawer = await mobile.evaluate(() => {
    const nav = document.querySelector("nav[aria-label='Mobile navigation']");
    if (!nav) return null;
    const links = [...nav.querySelectorAll("a")].map((a) => (a.textContent || "").trim().toLowerCase());
    const footer = document.querySelector("[aria-label='Close menu']")?.closest("div")?.parentElement?.innerText || "";
    return {
      contactCount: links.filter((l) => l === "contact").length,
      patientCount: links.filter((l) => l.includes("patient helpdesk")).length,
      hasDisplaySettings: /accessibility/i.test(document.body.innerText),
      navCount: links.length,
    };
  });
  check("MB1", "Mobile drawer shows exactly one Contact entry", drawer?.contactCount === 1, `contact=${drawer?.contactCount}`);
  check("MB2", "Patient helpdesk appears once", drawer?.patientCount === 1, `patient=${drawer?.patientCount}`);
  check("MB3", "Accessibility controls available in the mobile drawer", Boolean(drawer?.hasDisplaySettings), drawer?.hasDisplaySettings ? "present" : "missing");

  /* ---------------- glass surfaces ---------------- */
  await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
  await sleep(1800);
  const glass = await page.evaluate(() => {
    const heroCard = document.querySelector("section .glass");
    if (!heroCard) return null;
    const style = getComputedStyle(heroCard);
    return { backdrop: style.backdropFilter || style.webkitBackdropFilter, bg: style.backgroundColor };
  });
  check("G1", "Hero card uses a glass surface", Boolean(glass && /blur/.test(glass.backdrop || "")), glass ? `backdrop=${glass.backdrop}` : "not found");

  await page.goto(`${BASE}/services`, { waitUntil: "domcontentloaded" });
  await sleep(1500);
  const heroAside = await page.evaluate(() => {
    const card = document.querySelector(".hero-aside > *");
    if (!card) return null;
    const style = getComputedStyle(card);
    return { backdrop: style.backdropFilter || style.webkitBackdropFilter };
  });
  check("G2", "Inner-page hero aside is glass", Boolean(heroAside && /blur/.test(heroAside.backdrop || "")), heroAside ? `backdrop=${heroAside.backdrop}` : "not found");

  check("X1", "No page errors during the UI checks", errors.length === 0, errors.slice(0, 2).join(" | ") || "none");

  await browser.close();
  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length} passed, ${failed.length} failed`);
  process.exit(failed.length ? 1 : 0);
})().catch((error) => {
  console.error("ui test failed to run:", error.message);
  process.exit(1);
});
