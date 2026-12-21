/**
 * Content quality regression tests.
 *
 * Runs the audit engine, then asserts the documented policy against its reports.
 * No test framework dependency: deterministic harness, exit code 1 on failure.
 * Run with: npm run content:test
 */
import { execFileSync } from "node:child_process";
import { buildIdf, combinedSimilarity, jaccard, normalize, shingles, stripNames } from "./lib/similarity";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

type Finding = { a: string; b: string; type?: string; severity: string; approved?: boolean; combined: number };

const ROOT = process.cwd();
const results: { id: string; name: string; status: "PASS" | "FAIL" | "WARN"; detail: string }[] = [];

function record(id: string, name: string, ok: boolean, detail: string, warnOnly = false) {
  results.push({ id, name, status: ok ? "PASS" : warnOnly ? "WARN" : "FAIL", detail });
}

/* 0 — detector self-test: prove the similarity engine fires on known duplicates */
{
  const cardiology =
    "Cardiology practices bill diagnostic testing interventional procedures and device monitoring. Medical necessity documentation for imaging and monitoring drives denials. High value claims are costly to rework so we review each operative note before release.";
  const cardiologySwapped = cardiology.replace(/Cardiology/g, "Podiatry");
  const unrelated =
    "Physical therapy billing depends on visit limits recertification timing and accurate timed unit coding. Plans of care must be certified before claims are submitted and progress notes support continued necessity.";

  const texts = [cardiology, cardiologySwapped, unrelated];
  const idf = buildIdf(texts);

  const identical = combinedSimilarity(idf, cardiology, cardiology);
  record("0a", "Detector: identical text scores ~1.0", identical.combined > 0.99, `combined ${(identical.combined * 100).toFixed(1)}%`);

  const swappedRaw = combinedSimilarity(idf, cardiology, cardiologySwapped);
  const stripped = combinedSimilarity(
    idf,
    stripNames(cardiology, ["Cardiology"]),
    stripNames(cardiologySwapped, ["Podiatry"]),
  );
  record(
    "0b",
    "Detector: a name-swapped template is flagged",
    swappedRaw.combined > 0.8 && stripped.combined > 0.8,
    `raw ${(swappedRaw.combined * 100).toFixed(1)}%, after name strip ${(stripped.combined * 100).toFixed(1)}%`,
  );

  const different = combinedSimilarity(idf, cardiology, unrelated);
  record("0c", "Detector: unrelated pages stay below threshold", different.combined < 0.35, `combined ${(different.combined * 100).toFixed(1)}%`);

  record(
    "0d",
    "Normalisation ignores markup, case and punctuation",
    normalize("<p>Cardiology,  Billing!</p>") === "cardiology billing" && jaccard(shingles("a b c d e f", 5), shingles("a b c d e f", 5)) === 1,
    normalize("<p>Cardiology,  Billing!</p>"),
  );
}

/* 1 — run the audit (source mode, deterministic, no network) */
try {
  execFileSync(join(ROOT, "node_modules/.bin/tsx"), ["scripts/content-audit.ts"], { cwd: ROOT, stdio: "pipe" });
} catch (error) {
  const output = String((error as { stdout?: Buffer }).stdout ?? "");
  if (!output.includes("BLOCKING")) {
    console.error("Audit engine failed to run:\n" + output);
    process.exit(1);
  }
}

const reportPath = join(ROOT, "reports/content-similarity-report.json");
const inventoryPath = join(ROOT, "reports/content-inventory.json");
if (!existsSync(reportPath) || !existsSync(inventoryPath)) {
  console.error("Reports were not produced. Run `npm run content:audit` first.");
  process.exit(1);
}

const report = JSON.parse(readFileSync(reportPath, "utf8"));
const inventory = JSON.parse(readFileSync(inventoryPath, "utf8"));
const thresholds = report.method.thresholds as { veryHigh: number; high: number; moderate: number };
const pairs = report.pairs as Finding[];

/* Test A — exact duplicate pages */
record("A", "No exact duplicate editorial pages", report.exactDuplicates.length === 0, `${report.exactDuplicates.length} exact duplicate group(s)`);

/* Test B — near-duplicate pages */
const unapprovedVeryHigh = pairs.filter((pair) => pair.severity === "very-high" && !pair.approved);
record(
  "B",
  `No unapproved very-high similarity pairs (≥${Math.round(thresholds.veryHigh * 100)}%)`,
  unapprovedVeryHigh.length === 0,
  `${unapprovedVeryHigh.length} pair(s): ${unapprovedVeryHigh.slice(0, 3).map((pair) => `${pair.a} ↔ ${pair.b}`).join(", ") || "none"}`,
);
const highPairs = pairs.filter((pair) => pair.severity === "high");
record("B2", "High similarity pairs reviewed", highPairs.length === 0, `${highPairs.length} pair(s) at ${Math.round(thresholds.high * 100)}–${Math.round(thresholds.veryHigh * 100)}%`, true);

/* Test C — duplicate SEO titles */
record("C", "No duplicate SEO titles", report.metadata.duplicateTitles.length === 0, `${report.metadata.duplicateTitles.length} duplicate title(s)`);

/* Test D — duplicate meta descriptions */
record("D", "No duplicate meta descriptions", report.metadata.duplicateDescriptions.length === 0, `${report.metadata.duplicateDescriptions.length} duplicate description(s)`);

/* Test E — duplicate H1s */
record("E", "No duplicate H1 headings", report.metadata.duplicateH1s.length === 0, `${report.metadata.duplicateH1s.length} duplicate H1(s)`, true);

/* Test F — duplicate blog articles */
const articleUrls = new Set(
  (inventory.documents as { url: string; type: string }[]).filter((doc) => doc.type === "article").map((doc) => doc.url),
);
const duplicateArticles = pairs.filter((pair) => articleUrls.has(pair.a) && articleUrls.has(pair.b) && pair.combined >= thresholds.high);
record("F", "No near-duplicate blog articles", duplicateArticles.length === 0, `${duplicateArticles.length} overlapping article pair(s)`);

/* Test G — specialty uniqueness */
const templateSpecialties = (report.specialtyChecks as { verdict: string; url: string }[]).filter((item) => item.verdict === "template");
const nearestMax = Math.max(...(report.specialtyChecks as { nearestAfterNameStrip: number }[]).map((item) => item.nearestAfterNameStrip));
record(
  "G",
  "Specialty pages are not templated",
  templateSpecialties.length === 0 && nearestMax < thresholds.high,
  `${templateSpecialties.length} templated; highest similarity after removing the specialty name is ${(nearestMax * 100).toFixed(1)}%`,
);

/* Test H — keyword ownership */
const conflicts = (report.keywordConflicts as { approved: boolean; sameIntent: boolean; keyword: string }[]).filter(
  (item) => !item.approved && item.sameIntent,
);
record("H", "No keyword cannibalisation", conflicts.length === 0, `${conflicts.length} conflicting keyword(s)`);

/* Test I — broken internal links */
record("I", "No broken internal links", report.brokenLinks.length === 0, `${report.brokenLinks.length} broken link(s)`);

/* Test J — canonical integrity */
record("J", "Canonical URLs are correct", report.canonicalIssues.length === 0, `${report.canonicalIssues.length} canonical issue(s)`);

/* Test K — thin content (review prompt only, never an automatic verdict) */
record("K", "Thin content review", report.thinPages.length === 0, `${report.thinPages.length} page(s) below their type guideline — editorial review required`, true);

/* Test L — content regression against baseline */
const regression = existsSync(join(ROOT, "reports/content-regression-report.md"))
  ? readFileSync(join(ROOT, "reports/content-regression-report.md"), "utf8")
  : "";
const highRegressions = (regression.match(/\*\*content-loss\*\*|page-removed/g) ?? []).length;
record("L", "No content-loss regression", highRegressions === 0, `${highRegressions} high-severity regression finding(s)`);

/* Report */
const width = Math.max(...results.map((item) => item.name.length));
console.log("\n── TruPaid content regression tests ─────────────────────");
for (const item of results) {
  console.log(`${item.status === "PASS" ? "✓" : item.status === "WARN" ? "!" : "✗"} ${item.id.padEnd(3)} ${item.name.padEnd(width)}  ${item.detail}`);
}
const failed = results.filter((item) => item.status === "FAIL");
const warned = results.filter((item) => item.status === "WARN");
console.log("─────────────────────────────────────────────────────────");
console.log(`${results.length - failed.length - warned.length} passed, ${warned.length} warnings, ${failed.length} failed`);
if (failed.length) {
  console.error("\nBlocking content findings must be resolved or recorded in content-exceptions.json with an owner and reason.");
  process.exit(1);
}
