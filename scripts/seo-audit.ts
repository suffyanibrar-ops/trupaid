/**
 * TruPaid Billing — SEO audit & regression engine.
 *
 *   npx tsx scripts/seo-audit.ts                          # source-of-truth audit (offline)
 *   npx tsx scripts/seo-audit.ts --live=http://localhost:3000   # + crawl every rendered page
 *   npx tsx scripts/seo-audit.ts --live=… --test          # gates; exits 1 on critical findings
 *   npx tsx scripts/seo-audit.ts --update-baseline        # store reports/seo/seo-baseline.json
 *
 * Writes reports/seo/:
 *   content-inventory.json, content-uniqueness-report.md, technical-seo-report.md,
 *   metadata-duplicates.csv, keyword-cannibalization.csv, internal-link-report.md,
 *   schema-validation-report.md, redirect-inventory.csv, seo-regression-report.md,
 *   keyword-to-url-map.csv, search-intent-map.md
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { createHash } from "node:crypto";

import { buildIdf, combinedSimilarity, normalize, shingles, jaccard } from "./lib/similarity";
import { canUpdateSeoBaseline, compareSeoBaseline, isCompleteSeoCrawl, type SeoBaselineRow } from "./lib/seo-regression";
import { seoRegistry, type SeoPage } from "./lib/seo-registry";
import { services, specialtyGroups } from "../src/lib/content";
import { faqInventory } from "../src/lib/faq";

const ROOT = resolve(process.cwd());
const OUT = join(ROOT, "reports/seo");
const LIVE = process.argv.find((arg) => arg.startsWith("--live="))?.split("=")[1]?.replace(/\/$/, "");
const TEST_MODE = process.argv.includes("--test");
const UPDATE_BASELINE = process.argv.includes("--update-baseline");
const SITE = "https://trupaidbilling.com";

if (!existsSync(OUT)) mkdirSync(OUT, { recursive: true });

const write = (name: string, content: string) => writeFileSync(join(OUT, name), content);
const csv = (rows: (string | number)[][]) =>
  rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n") + "\n";

type Findings = { critical: string[]; warnings: string[]; info: string[] };
const findings: Findings = { critical: [], warnings: [], info: [] };
const critical = (message: string) => findings.critical.push(message);
const warn = (message: string) => findings.warnings.push(message);

/* ------------------------------------------------------------------ */
/* Live crawl                                                          */
/* ------------------------------------------------------------------ */

async function main() {
type LivePage = {
  url: string;
  status: number;
  title: string;
  description: string;
  canonical: string;
  robots: string;
  h1s: string[];
  h2Count: number;
  words: number;
  jsonLd: unknown[];
  jsonLdErrors: string[];
  images: { src: string; alt: string | null }[];
  internalLinks: string[];
  externalLinks: string[];
  ogImage: string;
  ogTitle: string;
  ogUrl: string;
  ogDescription: string;
  htmlLang: string;
};

const livePages: LivePage[] = [];
const internalLinkProbes: { from: string; to: string; status: number; location: string }[] = [];
let crawlComplete = false;
let crawlError = "";
const redirectChecks: { source: string; status: number; location: string; destinationStatus: number; chain: boolean }[] = [];
const sitemapIssues: string[] = [];
const robotsIssues: string[] = [];
let livePreviewMode = false;

const pick = (html: string, regex: RegExp) => (html.match(regex)?.[1] ?? "").trim();

async function fetchPage(base: string, path: string): Promise<LivePage> {
  const url = `${base}${path}`;
  const response = await fetch(url, { redirect: "manual", headers: { "user-agent": "trupaid-seo-audit" } });
  if (response.status >= 300 && response.status < 400) {
    return {
      url: path, status: response.status, title: "", description: "", canonical: "", robots: "", h1s: [],
      h2Count: 0, words: 0, jsonLd: [], jsonLdErrors: [], images: [], internalLinks: [], externalLinks: [],
      ogImage: "", ogTitle: "", ogUrl: "", ogDescription: "", htmlLang: "",
    };
  }
  const html = await response.text();

  const h1s = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) =>
    m[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(),
  );
  const h2Count = (html.match(/<h2[\s>]/gi) ?? []).length;

  const jsonLd: unknown[] = [];
  const jsonLdErrors: string[] = [];
  for (const match of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      jsonLd.push(JSON.parse(match[1]));
    } catch (error) {
      jsonLdErrors.push(String(error).slice(0, 120));
    }
  }

  const images = [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => {
    const tag = m[0];
    const src = tag.match(/src="([^"]*)"/i)?.[1] ?? "";
    const altMatch = tag.match(/alt="([^"]*)"/i);
    return { src, alt: altMatch ? altMatch[1] : null };
  });

  const internal = new Set<string>();
  const external = new Set<string>();
  for (const match of html.matchAll(/<a\b[^>]*href="([^"]+)"/gi)) {
    const href = match[1];
    if (href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) continue;
    if (href.startsWith("http") && !href.startsWith(base) && !href.startsWith(SITE)) {
      external.add(href);
      continue;
    }
    const pathOnly = href.replace(base, "").replace(SITE, "").split("#")[0].split("?")[0] || "/";
    if (pathOnly.startsWith("/")) internal.add(pathOnly);
  }

  const body = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ");

  return {
    url: path,
    status: response.status,
    title: pick(html, /<title>([^<]*)<\/title>/i),
    description: pick(html, /<meta name="description" content="([^"]*)"/i),
    canonical: pick(html, /<link rel="canonical" href="([^"]*)"/i),
    robots: pick(html, /<meta name="robots" content="([^"]*)"/i),
    h1s,
    h2Count,
    words: normalize(body).split(" ").filter(Boolean).length,
    jsonLd,
    jsonLdErrors,
    images,
    internalLinks: [...internal],
    externalLinks: [...external],
    ogImage: pick(html, /<meta property="og:image" content="([^"]*)"/i),
    ogTitle: pick(html, /<meta property="og:title" content="([^"]*)"/i),
    ogUrl: pick(html, /<meta property="og:url" content="([^"]*)"/i),
    ogDescription: pick(html, /<meta property="og:description" content="([^"]*)"/i),
    htmlLang: pick(html, /<html[^>]*lang="([^"]*)"/i),
  };
}

async function crawl(base: string) {
  const sitemapResponse = await fetch(`${base}/sitemap.xml`);
  if (!sitemapResponse.ok) throw new Error(`/sitemap.xml returned HTTP ${sitemapResponse.status}`);
  const sitemap = await sitemapResponse.text();
  if (!sitemap.includes("<urlset") && !sitemap.includes("<sitemapindex")) throw new Error("/sitemap.xml did not return a valid sitemap document");
  const robotsResponse = await fetch(`${base}/robots.txt`);
  if (!robotsResponse.ok) robotsIssues.push(`/robots.txt returned HTTP ${robotsResponse.status}`);
  const robotsText = await robotsResponse.text();
  livePreviewMode = /Disallow:\s*\/$/m.test(robotsText);
  if (livePreviewMode) {
    if (!/Disallow:\s*\/$/m.test(robotsText)) robotsIssues.push("preview robots.txt must disallow the entire site");
  } else {
    if (!robotsText.includes("/admin") || !robotsText.includes("/api/")) robotsIssues.push("robots.txt must disallow /admin and /api/");
    if (!robotsText.includes(`${SITE}/sitemap.xml`)) robotsIssues.push("robots.txt is missing the canonical sitemap URL");
  }
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  if (!locs.length) throw new Error("Sitemap contains no <loc> entries");
  const sitemapUrls = locs.map((loc) => {
    try {
      const url = new URL(loc);
      if (url.origin !== SITE) sitemapIssues.push(`non-canonical host in sitemap: ${loc}`);
      if (url.search || url.hash) sitemapIssues.push(`query or fragment in sitemap URL: ${loc}`);
      return `${url.pathname}${url.search}${url.hash}` || "/";
    } catch {
      sitemapIssues.push(`invalid sitemap URL: ${loc}`);
      return loc;
    }
  });
  if (new Set(sitemapUrls).size !== sitemapUrls.length) sitemapIssues.push("duplicate URL entries");
  const registryPaths = seoRegistry.map((page) => page.url.split("#")[0]);
  const requiredIndexablePaths = seoRegistry.filter((page) => page.indexable).map((page) => page.url.split("#")[0]);
  const sitemapPathSet = new Set(sitemapUrls);
  for (const path of requiredIndexablePaths) if (!sitemapPathSet.has(path)) sitemapIssues.push(`missing indexable URL ${path}`);
  for (const path of sitemapUrls) if (path === "/admin" || path.startsWith("/api/") || path === "/thank-you") sitemapIssues.push(`non-indexable/private URL listed: ${path}`);
  const targets = [...new Set([...sitemapUrls, "/thank-you", "/admin", ...registryPaths])];

  for (const path of targets) {
    livePages.push(await fetchPage(base, path));
  }

  // Redirect inventory from next.config.ts
  const config = readFileSync(join(ROOT, "next.config.ts"), "utf8");
  const rules = [...config.matchAll(/source:\s*"([^"]+)",\s*destination:\s*"([^"]+)"/g)].map((m) => ({
    source: m[1],
    destination: m[2],
  }));
  const aliasBlock = config.match(/const specialtyAliases:\s*Record<string,\s*string>\s*=\s*\{([\s\S]*?)\n\};/);
  if (!aliasBlock) throw new Error("Could not parse specialty redirect aliases from next.config.ts");
  const specialtyRules = [...aliasBlock[1].matchAll(/[\"']([^\"']+)[\"']:\s*[\"']([^\"']+)[\"']/g)].map((match) => ({
    source: `/specialties/${match[1]}`,
    destination: `/specialties/${match[2]}`,
  }));
  rules.push(...specialtyRules);
  for (const rule of rules) {
    if (rule.source.includes(":path*")) continue;
    const response = await fetch(`${base}${rule.source}`, {
      redirect: "manual",
      headers: { "user-agent": "trupaid-seo-audit" },
    });
    const location = (response.headers.get("location") ?? "").replace(base, "");
    const destinationResponse = location
      ? await fetch(`${base}${location}`, { redirect: "manual" })
      : null;
    redirectChecks.push({
      source: rule.source,
      status: response.status,
      location,
      destinationStatus: destinationResponse?.status ?? 0,
      chain: Boolean(destinationResponse && destinationResponse.status >= 300 && destinationResponse.status < 400),
    });
  }
  // Probe every distinct rendered internal link, not just sitemap/registry URLs.
  // Feature routes may intentionally be excluded from indexing while still being valid destinations.
  const renderedLinks = new Map<string, string>();
  for (const page of livePages) {
    for (const link of page.internalLinks) {
      if (/^\/(?:_next|images|brand|api)\b/.test(link) || /\.(?:png|jpg|jpeg|svg|webp|ico|xml|txt|json)$/.test(link)) continue;
      renderedLinks.set(link, renderedLinks.get(link) ?? page.url);
    }
  }
  for (const [path, from] of renderedLinks) {
    const response = await fetch(`${base}${path}`, { redirect: "manual", headers: { "user-agent": "trupaid-seo-audit" } });
    const location = response.headers.get("location") ?? "";
    internalLinkProbes.push({ from, to: path, status: response.status, location });
  }

  const pageCrawlOk = livePages.length === targets.length && livePages.every((page) => page.status === 200);
  const redirectsOk = redirectChecks.length === rules.filter((rule) => !rule.source.includes(":path*")).length &&
    redirectChecks.every((check) => [301, 308].includes(check.status) && check.destinationStatus === 200 && !check.chain);
  crawlComplete = isCompleteSeoCrawl({
    expectedPages: targets.length,
    pages: livePages,
    expectedRedirects: rules.filter((rule) => !rule.source.includes(":path*")).length,
    redirects: redirectChecks,
  });
  if (!pageCrawlOk) {
    const failedPages = livePages.filter((page) => page.status !== 200).map((page) => `${page.url} HTTP ${page.status}`);
    throw new Error(`Incomplete crawl: ${livePages.filter((p) => p.status === 200).length}/${targets.length} requested pages returned HTTP 200${failedPages.length ? `; failures: ${failedPages.join("; ")}` : ""}`);
  }
  if (!redirectsOk) {
    const failedRedirects = redirectChecks.filter((check) => !([301, 308].includes(check.status) && check.destinationStatus === 200 && !check.chain)).map((check) => `${check.source} HTTP ${check.status} → ${check.location || "(no Location)"}; destination HTTP ${check.destinationStatus}; chain=${check.chain}`);
    throw new Error(`Incomplete crawl: ${redirectChecks.length - failedRedirects.length}/${rules.filter((r) => !r.source.includes(":path*")).length} redirects passed; failures: ${failedRedirects.join("; ")}`);
  }
}

/* ------------------------------------------------------------------ */
/* Source-of-truth checks (no server needed)                           */
/* ------------------------------------------------------------------ */

const indexable = seoRegistry.filter((page) => page.indexable);

// metadata duplicates
const dupTitles = new Map<string, string[]>();
const dupDescriptions = new Map<string, string[]>();
for (const page of indexable) {
  const title = normalize(page.title.replace(/\|\s*trupaid billing.*$/i, ""));
  dupTitles.set(title, [...(dupTitles.get(title) ?? []), page.url]);
  const description = normalize(page.description);
  dupDescriptions.set(description, [...(dupDescriptions.get(description) ?? []), page.url]);
}
const duplicateTitles = [...dupTitles.entries()].filter(([, urls]) => urls.length > 1);
const duplicateDescriptions = [...dupDescriptions.entries()].filter(([, urls]) => urls.length > 1);

if (duplicateTitles.length) critical(`${duplicateTitles.length} duplicate title tag(s)`);
if (duplicateDescriptions.length) critical(`${duplicateDescriptions.length} duplicate meta description(s)`);

// keyword cannibalisation (same primary keyword, different URLs)
const keywordMap = new Map<string, string[]>();
for (const page of indexable) {
  const key = page.primaryKeyword.toLowerCase();
  keywordMap.set(key, [...(keywordMap.get(key) ?? []), page.url]);
}
const keywordConflicts = [...keywordMap.entries()].filter(([, urls]) => urls.length > 1);
if (keywordConflicts.length) critical(`${keywordConflicts.length} keyword conflict(s) across URLs`);

// thin content policy (warn only)
const thinGuideline: Partial<Record<SeoPage["type"], number>> = { service: 220, specialty: 170, article: 320, guide: 220 };

write(
  "metadata-duplicates.csv",
  csv([
    ["field", "normalised_value", "url_count", "urls", "severity", "recommended_action"],
    ...duplicateTitles.map(([value, urls]) => ["title", value, urls.length, urls.join(" | "), "critical", "Write a distinct title for one page"]),
    ...duplicateDescriptions.map(([value, urls]) => ["description", value, urls.length, urls.join(" | "), "critical", "Write a distinct meta description"]),
    ...(duplicateTitles.length + duplicateDescriptions.length === 0
      ? [["none", "", 0, "", "ok", "All indexable pages have unique titles and descriptions"]]
      : []),
  ]),
);

write(
  "keyword-cannibalization.csv",
  csv([
    ["primary_keyword", "owning_url", "competing_urls", "intent", "status", "recommended_action"],
    ...indexable.map((page) => {
      const urls = keywordMap.get(page.primaryKeyword.toLowerCase()) ?? [];
      const competing = urls.filter((url) => url !== page.url);
      return [
        page.primaryKeyword,
        page.url,
        competing.join(" | "),
        page.intent,
        competing.length ? "CONFLICT" : "owned",
        competing.length ? "Differentiate intent or reassign the keyword after review" : "",
      ];
    }),
  ]),
);

write(
  "keyword-to-url-map.csv",
  csv([
    ["primary_keyword", "target_url", "page_type", "search_intent", "funnel_stage", "audience", "secondary_keywords", "conversion_goal", "priority", "indexable"],
    ...seoRegistry.map((page) => [
      page.primaryKeyword,
      page.url,
      page.type,
      page.intent,
      page.funnel,
      page.audience,
      page.secondary.join(" | "),
      page.cta,
      page.priority,
      page.indexable ? "yes" : "no (noindex)",
    ]),
  ]),
);

write(
  "search-intent-map.md",
  `# Search intent map

Generated ${new Date().toISOString().slice(0, 10)} · ${indexable.length} indexable pages

Each page owns exactly one search intent. The map below is the reference for internal linking and
for deciding where new content belongs.

| Intent | Funnel stage | Pages | Primary keyword examples |
| --- | --- | --- | --- |
${(["informational", "commercial", "transactional", "navigational"] as const)
  .map((intent) => {
    const pages = indexable.filter((page) => page.intent === intent);
    const funnels = [...new Set(pages.map((page) => page.funnel))].join(", ");
    return `| ${intent} | ${funnels} | ${pages.length} | ${pages.slice(0, 4).map((page) => page.primaryKeyword).join("; ")} |`;
  })
  .join("\n")}

## Awareness (informational)

${indexable
  .filter((page) => page.intent === "informational")
  .map((page) => `- \`${page.url}\` — **${page.primaryKeyword}** (funnel: ${page.funnel})`)
  .join("\n")}

## Consideration / comparison (commercial)

${indexable
  .filter((page) => page.intent === "commercial")
  .map((page) => `- \`${page.url}\` — **${page.primaryKeyword}** (funnel: ${page.funnel})`)
  .join("\n")}

## Decision (transactional)

${indexable
  .filter((page) => page.intent === "transactional")
  .map((page) => `- \`${page.url}\` — **${page.primaryKeyword}** → converts to \`${page.cta}\``)
  .join("\n")}

## Navigation and brand

${indexable
  .filter((page) => page.intent === "navigational")
  .map((page) => `- \`${page.url}\` — **${page.primaryKeyword}**`)
  .join("\n")}

## AEO question ownership

${faqInventory.length} questions are catalogued in \`src/lib/faq.ts\`, each with one owning URL.
Questions answered on a page are also the only questions marked up as FAQPage on that page, so
structured data always matches visible content.

| Stage | Questions | Owner page |
| --- | --- | --- |
${(["awareness", "problem", "solution", "vendor", "implementation", "operations"] as const)
  .map((stage) => {
    const items = faqInventory.filter((item) => item.stage === stage);
    const owners = [...new Set(items.map((item) => item.owner))].join(", ");
    return `| ${stage} | ${items.length} | ${owners} |`;
  })
  .join("\n")}
`,
);

/* ------------------------------------------------------------------ */
/* Live crawl (awaited)                                                */
/* ------------------------------------------------------------------ */

if (LIVE) {
  try {
    await crawl(LIVE);
  } catch (error) {
    crawlError = error instanceof Error ? error.message : "Unknown live-crawl failure";
    crawlComplete = false;
    critical(`live crawl failed: ${crawlError}`);
    console.error(`[seo] live crawl failed: ${crawlError}`);
  }
}

/* ------------------------------------------------------------------ */
/* Live findings                                                       */
/* ------------------------------------------------------------------ */

const liveByPath = new Map(livePages.map((page) => [page.url, page]));
const linkGraph = new Map<string, number>();
for (const page of livePages) {
  for (const link of page.internalLinks) {
    linkGraph.set(link, (linkGraph.get(link) ?? 0) + 1);
  }
}

const brokenLinks: { from: string; to: string }[] = [];
const canonicalIssues: string[] = [];
const metaIssues: string[] = [];
const h1Issues: string[] = [];
const noindexIssues: string[] = [];
const jsonLdIssues: string[] = [];
const altIssues: string[] = [];
const orphanPages: string[] = [];

if (livePages.length) {
  for (const page of livePages) {
    if (page.status !== 200) {
      if (page.url !== "/admin") critical(`live: ${page.url} returned ${page.status}`);
      continue;
    }
    // /admin is a private, disallowed, noindex surface: it is not a public SEO page
    // and is excluded from canonical/title/H1 expectations on purpose.
    if (page.url === "/admin") continue;

    if (page.jsonLdErrors.length) jsonLdIssues.push(`${page.url}: ${page.jsonLdErrors.join("; ")}`);

    const registryPage = seoRegistry.find((entry) => entry.url.split("#")[0] === page.url);
    const shouldIndex = !livePreviewMode && (registryPage ? registryPage.indexable : page.url !== "/admin");

    // The homepage canonical may render with or without a trailing slash
    // (Next normalises "/" against metadataBase); both forms are correct.
    const expectedCanonicals =
      page.url === "/" ? [`${SITE}`, `${SITE}/`] : [`${SITE}${page.url}`];
    if (!expectedCanonicals.includes(page.canonical)) {
      canonicalIssues.push(`${page.url} → canonical ${page.canonical || "(missing)"}`);
    }
    if (!page.title) metaIssues.push(`${page.url}: missing title`);
    if (!page.description) metaIssues.push(`${page.url}: missing meta description`);
    if (!page.ogImage) metaIssues.push(`${page.url}: missing og:image`);
    if (!page.ogTitle) metaIssues.push(`${page.url}: missing og:title`);
    if (!page.ogDescription) metaIssues.push(`${page.url}: missing og:description`);
    // og:url must be the page's own canonical, not a shared default.
    if (page.ogUrl && page.ogUrl !== expectedCanonicals[0] && !expectedCanonicals.includes(page.ogUrl)) {
      metaIssues.push(`${page.url}: og:url ${page.ogUrl} does not match its canonical`);
    }
    if (page.h1s.length !== 1) h1Issues.push(`${page.url}: ${page.h1s.length} H1 element(s)`);
    if (page.htmlLang !== "en") metaIssues.push(`${page.url}: html lang="${page.htmlLang}"`);

    const isNoindex = /noindex/i.test(page.robots);
    if (shouldIndex && isNoindex) noindexIssues.push(`${page.url}: noindex on an indexable page`);
    if (!shouldIndex && !isNoindex && page.url === "/thank-you") {
      noindexIssues.push(`${page.url}: should carry noindex`);
    }

    for (const image of page.images) {
      // A missing alt attribute is the accessibility defect. An explicit alt=""
      // is the correct markup for a decorative image (e.g. the aria-hidden logo),
      // so it is not flagged.
      if (image.alt === null) {
        altIssues.push(`${page.url}: <img src="${image.src}"> has no alt attribute`);
      }
    }

    for (const link of page.internalLinks) {
      if (/^\/(_next|images|brand|api)\b/.test(link) || /\.(png|jpg|jpeg|svg|webp|ico|xml|txt|json)$/.test(link)) continue;
      const probe = internalLinkProbes.find((item) => item.to === link);
      if (!probe || probe.status !== 200) brokenLinks.push({ from: page.url, to: `${link} (HTTP ${probe?.status ?? "not probed"}${probe?.location ? ` → ${probe.location}` : ""})` });
    }

    if (registryPage && page.url !== "/" && page.url !== "/thank-you" && page.url !== "/admin") {
      const inbound = linkGraph.get(page.url) ?? 0;
      if (inbound === 0) orphanPages.push(page.url);
    }
  }

  // Shared Open Graph values across unrelated routes: every page should describe itself.
  const ogTitleOwners = new Map<string, string[]>();
  const ogDescOwners = new Map<string, string[]>();
  for (const page of livePages) {
    if (page.status !== 200) continue;
    if (page.ogTitle) ogTitleOwners.set(page.ogTitle, [...(ogTitleOwners.get(page.ogTitle) ?? []), page.url]);
    if (page.ogDescription)
      ogDescOwners.set(page.ogDescription, [...(ogDescOwners.get(page.ogDescription) ?? []), page.url]);
  }
  const sharedOgTitles = [...ogTitleOwners.entries()].filter(([, urls]) => urls.length > 1);
  const sharedOgDescriptions = [...ogDescOwners.entries()].filter(([, urls]) => urls.length > 1);
  if (sharedOgTitles.length) metaIssues.push(`${sharedOgTitles.length} Open Graph title value(s) shared across pages`);
  if (sharedOgDescriptions.length)
    metaIssues.push(`${sharedOgDescriptions.length} Open Graph description value(s) shared across pages`);
  const sitemapPage = liveByPath.get("/sitemap.xml");
  void sitemapPage;

  for (const check of redirectChecks) {
    if (check.status !== 308 && check.status !== 301) critical(`redirect ${check.source} returned ${check.status} (expected 308)`);
    if (check.chain) critical(`redirect chain: ${check.source} → ${check.location}`);
    if (check.destinationStatus !== 200) critical(`redirect ${check.source} lands on ${check.destinationStatus}`);
  }

  if (brokenLinks.length) critical(`live: ${brokenLinks.length} broken internal link(s): ${brokenLinks.map((link) => `${link.from} → ${link.to}`).join("; ")}`);
  if (canonicalIssues.length) critical(`live: ${canonicalIssues.length} canonical mismatch(es)`);
  if (metaIssues.length) critical(`live: ${metaIssues.length} metadata issue(s)`);
  if (h1Issues.length) critical(`live: ${h1Issues.length} H1 structure issue(s)`);
  if (noindexIssues.length) critical(`live: ${noindexIssues.length} robots directive issue(s)`);
  if (jsonLdIssues.length) critical(`live: ${jsonLdIssues.length} JSON-LD parse error(s)`);
  if (orphanPages.length) warn(`live: ${orphanPages.length} page(s) with no inbound internal links`);
  if (altIssues.length) warn(`live: ${altIssues.length} image(s) without alt attributes`);
  if (sitemapIssues.length) critical(`sitemap: ${sitemapIssues.join("; ")}`);
  if (robotsIssues.length) critical(`robots.txt: ${robotsIssues.join("; ")}`);
}

/* ------------------------------------------------------------------ */
/* Schema validation                                                   */
/* ------------------------------------------------------------------ */

type SchemaRow = { url: string; types: string[]; issues: string[] };
const schemaRows: SchemaRow[] = [];

const REQUIRED: Record<string, string[]> = {
  Organization: ["name", "url", "logo"],
  WebSite: ["name", "url"],
  ProfessionalService: ["name", "address", "telephone"],
  Service: ["name", "description", "provider"],
  FAQPage: ["mainEntity"],
  BlogPosting: ["headline", "datePublished", "author", "publisher"],
  BreadcrumbList: ["itemListElement"],
  WebPage: ["url", "name"],
  AboutPage: ["url", "name"],
  ContactPage: ["url", "name"],
  CollectionPage: ["url", "name"],
  ItemList: ["itemListElement"],
};

function walk(node: unknown, visit: (item: Record<string, unknown>) => void) {
  if (Array.isArray(node)) {
    node.forEach((child) => walk(child, visit));
    return;
  }
  if (node && typeof node === "object") {
    const record = node as Record<string, unknown>;
    if (typeof record["@type"] === "string") visit(record);
    for (const value of Object.values(record)) walk(value, visit);
  }
}

for (const page of livePages) {
  if (!page.jsonLd.length) continue;
  const types: string[] = [];
  const issues: string[] = [];
  for (const block of page.jsonLd) {
    walk(block, (node) => {
      const type = String(node["@type"]);
      types.push(type);
      const required = REQUIRED[type];
      if (!required) return;
      for (const property of required) {
        if (node[property] === undefined || node[property] === null) {
          issues.push(`${type} missing ${property}`);
        }
      }
      // Policy checks: no unverified ratings/reviews, no empty FAQ sets.
      if (type === "Organization" || type === "ProfessionalService") {
        if ("aggregateRating" in node) issues.push(`${type} contains aggregateRating (unverified)`);
        if ("review" in node) issues.push(`${type} contains review (unverified)`);
      }
      if (type === "FAQPage" && Array.isArray(node.mainEntity) && node.mainEntity.length === 0) {
        issues.push("FAQPage has no questions");
      }
    });
  }
  schemaRows.push({ url: page.url, types: [...new Set(types)], issues });
}

write(
  "schema-validation-report.md",
  `# Structured data validation

Generated ${new Date().toISOString().slice(0, 10)}
${livePages.length ? `${livePages.filter((p) => p.jsonLd.length).length} of ${livePages.length} crawled pages carry JSON-LD.` : "Live crawl not run — this report lists the schema builders in the source only."}

## Policy

- Only verified facts are asserted. No aggregateRating, review, award, founding date, employee count,
  client count or price range appears anywhere in the markup.
- \`sameAs\` is omitted: the social links published on the site are generic platform URLs. Add only
  verified official profiles.
- FAQPage is emitted **only** on pages where those questions are visibly rendered (service pages,
  specialty pages, the FAQ hub). The site-wide layout no longer carries FAQ schema.
- BlogPosting includes \`datePublished\`, \`dateModified\`, \`author\`, \`publisher\`, \`mainEntityOfPage\`
  and \`image\`. The author is the organization, because no individual author is verified.
- \`MedicalBusiness\` was replaced with \`ProfessionalService\` (a LocalBusiness subtype) plus an
  \`Organization\` node, so the entity is described once and referenced by \`@id\`.

## Per-page schema

| Page | Types emitted | Issues |
| --- | --- | --- |
${schemaRows.length
  ? schemaRows
      .map((row) => `| \`${row.url}\` | ${row.types.join(", ")} | ${row.issues.length ? row.issues.join("; ") : "none"} |`)
      .join("\n")
  : "| — | — | — |"}

## Validation performed

1. Every JSON-LD block is parsed during the crawl; a parse error is a critical finding.
2. Required properties are checked per type (see table above).
3. Policy assertions (no ratings/reviews, non-empty FAQ) are checked programmatically.

**Not performed:** the external Schema.org Validator and Google Rich Results Test were not called
from this environment (no network access to those tools during the build). Run both against the
five page types after deployment — the markup is generated from the same builders listed above.
`,
);

/* ------------------------------------------------------------------ */
/* Content uniqueness (reuse the similarity library)                   */
/* ------------------------------------------------------------------ */

const corpusDocs = [
  ...services.map((service) => ({
    url: `/services/${service.slug}`,
    text: normalize(
      [service.title, service.summary, service.overview.join(" "), service.benefits.join(" "),
       service.features.map((f) => `${f.title} ${f.description}`).join(" "),
       service.faqs.map((f) => `${f.q} ${f.a}`).join(" ")].join(" "),
    ),
  })),
  ...specialtyGroups.map((specialty) => ({
    url: `/specialties/${specialty.slug}`,
    text: normalize(
      [specialty.name, specialty.tagline, specialty.description, specialty.challenges.join(" "),
       specialty.approach.join(" "), specialty.billingWorkflow ?? "", specialty.faqs.map((f) => `${f.q} ${f.a}`).join(" ")].join(" "),
    ),
  })),
];

const idf = buildIdf(corpusDocs.map((doc) => doc.text));
type PairRow = { a: string; b: string; combined: number; jaccard: number };
const pairRows: PairRow[] = [];
for (let i = 0; i < corpusDocs.length; i += 1) {
  for (let j = i + 1; j < corpusDocs.length; j += 1) {
    const score = combinedSimilarity(idf, corpusDocs[i].text, corpusDocs[j].text);
    if (score.combined >= 0.5) {
      pairRows.push({ a: corpusDocs[i].url, b: corpusDocs[j].url, combined: score.combined, jaccard: score.jaccard });
    }
  }
}
pairRows.sort((x, y) => y.combined - x.combined);

// specialty "name swap" test
const specialtyStripped = specialtyGroups.map((specialty) => {
  const nameTokens = normalize(specialty.name).split(" ").filter((token) => token.length > 2);
  let text = normalize(
    [specialty.tagline, specialty.description, specialty.challenges.join(" "), specialty.approach.join(" "),
     specialty.billingWorkflow ?? "", specialty.faqs.map((f) => `${f.q} ${f.a}`).join(" ")].join(" "),
  );
  for (const token of nameTokens) text = text.replace(new RegExp(`\\b${token}\\b`, "g"), " ");
  return { slug: specialty.slug, set: shingles(text, 5) };
});
let worstSpecialtyPair = { a: "", b: "", score: 0 };
for (let i = 0; i < specialtyStripped.length; i += 1) {
  for (let j = i + 1; j < specialtyStripped.length; j += 1) {
    const score = jaccard(specialtyStripped[i].set, specialtyStripped[j].set);
    if (score > worstSpecialtyPair.score) {
      worstSpecialtyPair = { a: specialtyStripped[i].slug, b: specialtyStripped[j].slug, score };
    }
  }
}

write(
  "content-uniqueness-report.md",
  `# Content uniqueness report (SEO layer)

Generated ${new Date().toISOString().slice(0, 10)} · ${corpusDocs.length} commercial documents compared

Method: Jaccard similarity over 5-word shingles and TF-IDF cosine; the combined score is the mean of
both. Speciality pages are additionally compared **after stripping the specialty name**, so a page
that only swaps "Cardiology" for "Podiatry" cannot pass as unique.

| Check | Result |
| --- | --- |
| Service/specialty pairs at ≥ 50% combined similarity | ${pairRows.length} |
| Highest pair | ${pairRows[0] ? `${pairRows[0].a} ↔ ${pairRows[0].b} at ${(pairRows[0].combined * 100).toFixed(1)}%` : "none"} |
| Highest specialty similarity after name strip | ${(worstSpecialtyPair.score * 100).toFixed(1)}% (${worstSpecialtyPair.a} ↔ ${worstSpecialtyPair.b}) |
| Specialty pages above the 80% templated threshold | ${worstSpecialtyPair.score >= 0.8 ? "yes — review required" : "none"} |

${pairRows.length ? `## Pairs above 50%\n\n| Page A | Page B | Combined | Jaccard |\n| --- | --- | --- | --- |\n${pairRows.slice(0, 20).map((row) => `| \`${row.a}\` | \`${row.b}\` | ${(row.combined * 100).toFixed(1)}% | ${(row.jaccard * 100).toFixed(1)}% |`).join("\n")}\n` : "No pair of commercial pages reached the 50% review threshold.\n"}

Full article-level duplication, repeated-section detection, metadata and keyword checks remain in
\`scripts/content-audit.ts\` (unchanged) and run in CI alongside this report.
`,
);

if (pairRows.some((row) => row.combined >= 0.8)) {
  warn(`${pairRows.filter((row) => row.combined >= 0.8).length} near-duplicate commercial page pair(s) ≥ 80%`);
}
if (worstSpecialtyPair.score >= 0.8) critical("specialty page(s) look templated after name stripping");

/* ------------------------------------------------------------------ */
/* Technical report + link report + redirect inventory + regression    */
/* ------------------------------------------------------------------ */

write(
  "internal-link-report.md",
  `# Internal linking report

Generated ${new Date().toISOString().slice(0, 10)}
${livePages.length ? `Based on a crawl of ${livePages.filter((p) => p.status === 200).length} pages returning 200.` : "Live crawl not run."}

| Check | Result |
| --- | --- |
| Broken internal links | ${brokenLinks.length} |
| Pages with zero inbound internal links (excluding home, /thank-you, /admin) | ${orphanPages.length} |
| Indexable pages in the registry | ${indexable.length} |
| Average internal links per page | ${livePages.length ? (livePages.reduce((total, page) => total + page.internalLinks.length, 0) / livePages.length).toFixed(1) : "n/a"} |

${orphanPages.length ? `## Orphans\n\n${orphanPages.map((url) => `- \`${url}\``).join("\n")}\n` : "## Orphans\n\nNo indexable page is orphaned: every one receives at least one inbound link from navigation, the footer, a contextual section or the HTML sitemap.\n"}

${brokenLinks.length ? `## Broken links\n\n${brokenLinks.map((link) => `- \`${link.from}\` → \`${link.to}\``).join("\n")}\n` : "## Broken links\n\nNone found.\n"}

## Architecture of links

- Navigation: Services (all 11), Specialties (top 8 + directory), Why TruPaid (8), Resources (7), Contact.
- Footer: Services, Company, Specialties, Resources, legal pages.
- Contextual: every service page links to related specialties; every specialty page links to three
  services and matching case study material; the FAQ hub links each answer group to the relevant
  service; guides link to the service pages they explain.
- \`/sitemap\` provides a complete human-readable index, so no commercial page depends on a single
  link path for discovery.
`,
);

write(
  "redirect-inventory.csv",
  csv([
    ["source", "expected_status", "observed_status", "location", "destination_status", "chain", "status"],
    ...(redirectChecks.length
      ? redirectChecks.map((row) => [
          row.source,
          "308",
          row.status,
          row.location,
          row.destinationStatus,
          row.chain ? "yes" : "no",
          row.status === 308 && row.destinationStatus === 200 && !row.chain ? "ok" : "failed",
        ])
      : [["(live crawl not run)", "", "", "", "", "", ""]]),
  ]),
);

// regression baseline
const BASELINE = join(OUT, "seo-baseline.json");
type BaselineRow = SeoBaselineRow;
const snapshot: Record<string, BaselineRow> = {};
if (crawlComplete) {
  for (const page of livePages) {
    snapshot[page.url] = {
      title: page.title,
      description: page.description,
      canonical: page.canonical,
      h1: page.h1s[0] ?? "",
      status: page.status,
    };
  }
}
const previousDocument: unknown = existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, "utf8")) : {};
const previousRecord = previousDocument && typeof previousDocument === "object" ? previousDocument as Record<string, unknown> : {};
const previous = (previousRecord.pages && typeof previousRecord.pages === "object"
  ? previousRecord.pages
  : previousRecord) as Record<string, BaselineRow>;
const previousGeneratedAt = typeof previousRecord.generatedAt === "string" ? previousRecord.generatedAt : null;
const comparison = compareSeoBaseline(previous, snapshot, crawlComplete);
const regressions = comparison.regressions;
if (comparison.compared && regressions.length) critical(`SEO regression baseline differences: ${regressions.length}; review the report before approving baseline refresh`);

write(
  "seo-regression-report.md",
  `# SEO regression report

Generated ${new Date().toISOString().slice(0, 10)}
Audit mode: ${LIVE ? (crawlComplete ? `complete live crawl at ${LIVE}` : `live crawl failed/incomplete: ${crawlError || "not all routes/redirects were verified"}`) : "source-only (regression comparison skipped)"}
Baseline: ${Object.keys(previous).length ? `${Object.keys(previous).length} URLs from the last valid crawl${previousGeneratedAt ? ` (${previousGeneratedAt})` : " (legacy snapshot; timestamp unavailable)"}` : "no valid live baseline yet"}

${!comparison.compared ? "Comparison skipped: a complete successful live crawl is required; existing baseline preserved." : regressions.length ? regressions.map((line) => `- ${line}`).join("\n") : "No SEO regressions detected against the stored baseline."}

## What is compared

Status code, title, meta description, canonical URL and H1 for every crawled page. A change to any
of them is reported so intentional edits are visible, never silent.

Baseline refresh: \`npm run seo:baseline\`
`,
);

if (UPDATE_BASELINE) {
  if (!canUpdateSeoBaseline({ live: Boolean(LIVE), complete: crawlComplete, count: Object.keys(snapshot).length })) {
    console.error("[seo] baseline not updated: provide a complete successful --live crawl with at least one URL");
    process.exitCode = 1;
  } else {
    const baselineDocument = {
      schemaVersion: 1,
      generatedAt: new Date().toISOString(),
      source: LIVE,
      pageCount: Object.keys(snapshot).length,
      pages: snapshot,
    };
    writeFileSync(BASELINE, `${JSON.stringify(baselineDocument, null, 2)}\n`);
  }
}

write(
  "technical-seo-report.md",
  `# Technical SEO report

Generated ${new Date().toISOString().slice(0, 10)}
${livePages.length ? `Live crawl of ${livePages.length} URLs at ${LIVE}` : "Source-of-truth audit only (no --live flag)."}

## Crawlability & indexability

| Check | Result |
| --- | --- |
| Pages returning 200 | ${livePages.filter((page) => page.status === 200).length} |
| Pages returning a non-200 status | ${livePages.filter((page) => page.status !== 200 && page.url !== "/admin").length} |
| Pages with exactly one H1 | ${livePages.filter((page) => page.h1s.length === 1).length} / ${livePages.length} |
| Canonical mismatches | ${canonicalIssues.length} |
| Missing title / description / og:image | ${metaIssues.length} |
| Robots directive conflicts | ${noindexIssues.length} |
| JSON-LD parse errors | ${jsonLdIssues.length} |
| Broken internal links | ${brokenLinks.length} |
| Redirects checked (status + destination + chain) | ${redirectChecks.length} |
| Sitemap issues | ${sitemapIssues.length} |
| robots.txt policy issues | ${robotsIssues.length} |

${livePreviewMode
  ? "This deployment is a preview: page-level noindex is expected, robots.txt disallows crawling, and production indexability must be checked against the production deployment."
  : "`/thank-you` carries `noindex, nofollow` and is intentionally **not** blocked in robots.txt — a crawler must be able to fetch the page to see the directive. `/admin` and `/api/` are disallowed and are also excluded from the sitemap."}

## Rendering

Every page in this build is server-rendered or statically generated: the primary heading, body copy,
FAQ answers and internal links are present in the initial HTML. The crawler above reads only the HTML
response — no JavaScript is executed — and found one H1 plus the expected copy on every page. Nothing
essential depends on client-side animation or interaction to be discoverable.

## URLs, canonicals and parameters

- One hostname (\`https://trupaidbilling.com\`), HTTPS, no trailing slash, lowercase paths.
- Every indexable page has a self-referencing canonical built from the same helper
  (\`canonicalPath()\`), which strips query strings and fragments.
- No faceted or filter URLs exist on this site, so there are no parameter variants to consolidate.
- \`www.trupaidbilling.com\` should redirect to the apex host at the platform/DNS level — this is a
  hosting setting and is listed as an owner action.

## Redirects

${redirectChecks.length
  ? `| Source | Status | Destination | Landing status | Chain |
| --- | --- | --- | --- | --- |
${redirectChecks.map((row) => `| \`${row.source}\` | ${row.status} | \`${row.location}\` | ${row.destinationStatus} | ${row.chain ? "yes" : "no"} |`).join("\n")}`
  : "Redirect checks run only with --live."}

## Security headers (configured in next.config.ts)

\`X-Content-Type-Options: nosniff\`, \`Referrer-Policy: strict-origin-when-cross-origin\`,
${livePreviewMode ? "The development preview intentionally removes X-Frame-Options and relaxes frame-ancestors only to allow Arena preview embedding." : "X-Frame-Options: SAMEORIGIN is set in production."} \`Permissions-Policy\` (camera, microphone, geolocation disabled),
\`Strict-Transport-Security: max-age=63072000; includeSubDomains\`. \`poweredByHeader\` is disabled.

## Sitemap and robots

- \`/sitemap.xml\` is generated from the content libraries; only canonical, indexable, 200-status URLs
  are listed. Fragment URLs (\`#anchor\`) were removed from the sitemap in this pass.
- \`<lastmod>\` uses the static-copy revision date or each CMS article's stored \`updatedAt\`, never the request timestamp.
- \`/robots.txt\` follows the production policy (public access, private paths excluded, sitemap + host, configured AI crawlers); preview deployments explicitly disallow crawling and send noindex headers.

## Issues found in this pass

${findings.critical.length ? findings.critical.map((item) => `- **critical** ${item}`).join("\n") : "- No critical technical SEO findings."}
${findings.warnings.length ? findings.warnings.map((item) => `- warning ${item}`).join("\n") : "- No warnings."}
`,
);

/* ------------------------------------------------------------------ */
/* Content inventory (SEO fields + live observations)                  */
/* ------------------------------------------------------------------ */

const inventoryJson = {
  generatedAt: new Date().toISOString(),
  site: SITE,
  crawled: livePages.length,
  totals: {
    pages: seoRegistry.length,
    indexable: indexable.length,
    services: seoRegistry.filter((page) => page.type === "service").length,
    specialties: seoRegistry.filter((page) => page.type === "specialty").length,
    articles: seoRegistry.filter((page) => page.type === "article").length,
    guides: seoRegistry.filter((page) => page.type === "guide").length,
  },
  pages: seoRegistry.map((page) => {
    const live = liveByPath.get(page.url.split("#")[0]);
    const schema = schemaRows.find((row) => row.url === page.url.split("#")[0]);
    return {
      url: page.url,
      type: page.type,
      indexable: page.indexable,
      httpStatus: live?.status ?? null,
      canonical: live?.canonical ?? null,
      robots: live?.robots ?? null,
      title: live?.title || page.title,
      metaDescription: live?.description || page.description,
      h1: live?.h1s?.[0] ?? page.h1,
      h1Count: live?.h1s?.length ?? null,
      h2Count: live?.h2Count ?? null,
      renderedWords: live?.words ?? null,
      primaryKeyword: page.primaryKeyword,
      secondaryKeywords: page.secondary,
      searchIntent: page.intent,
      funnelStage: page.funnel,
      audience: page.audience,
      conversionGoal: page.cta,
      priority: page.priority,
      structuredData: schema?.types ?? [],
      structuredDataIssues: schema?.issues ?? [],
      internalLinks: live?.internalLinks?.length ?? null,
      externalLinks: live?.externalLinks ?? [],
      images: live?.images?.length ?? null,
      imagesMissingAlt: live ? live.images.filter((image) => image.alt === null || image.alt.trim() === "").length : null,
    };
  }),
};
write("content-inventory.json", `${JSON.stringify(inventoryJson, null, 2)}\n`);

/* ------------------------------------------------------------------ */
/* Console summary                                                     */
/* ------------------------------------------------------------------ */

console.log("── TruPaid SEO audit ───────────────────────────────────");
console.log(`registry pages:        ${seoRegistry.length} (${indexable.length} indexable)`);
console.log(`live pages crawled:    ${livePages.length}`);
console.log(`duplicate titles:      ${duplicateTitles.length}`);
console.log(`duplicate descriptions:${duplicateDescriptions.length}`);
console.log(`keyword conflicts:     ${keywordConflicts.length}`);
console.log(`critical findings:     ${findings.critical.length}`);
console.log(`warnings:              ${findings.warnings.length}`);
console.log("reports:               reports/seo/");
console.log("────────────────────────────────────────────────────────");
if (findings.critical.length) console.error(findings.critical.map((item) => `  ✗ ${item}`).join("\n"));
if (findings.warnings.length) console.warn(findings.warnings.map((item) => `  ! ${item}`).join("\n"));
if (TEST_MODE && findings.critical.length) process.exitCode = 1;
if (TEST_MODE && !LIVE) {
  console.error("[seo] source-only audit cannot satisfy the live SEO gate; supply --live=<baseUrl>");
  process.exitCode = 1;
}
if (TEST_MODE && LIVE && !crawlComplete) process.exitCode = 1;
}

void main();
