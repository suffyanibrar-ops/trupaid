import { canUpdateSeoBaseline, compareSeoBaseline, isCompleteSeoCrawl, type SeoSnapshot } from "./lib/seo-regression";

const prior: SeoSnapshot = {
  "/": { title: "Home", description: "Welcome", canonical: "https://example.com/", h1: "Home", status: 200 },
  "/guide": { title: "Guide", description: "Useful guide", canonical: "https://example.com/guide", h1: "Guide", status: 200 },
};
const empty: SeoSnapshot = {};
const partial: SeoSnapshot = { "/": prior["/"] };
const successful: SeoSnapshot = { ...prior, "/new": { title: "New", description: "New page", canonical: "https://example.com/new", h1: "New", status: 200 } };

const goodRedirect = { status: 308, destinationStatus: 200, chain: false };
const completeCrawl = { expectedPages: 2, pages: [{ status: 200 }, { status: 200 }], expectedRedirects: 1, redirects: [goodRedirect] };
const tests: [string, boolean][] = [
  ["empty crawl is not complete", !isCompleteSeoCrawl({ ...completeCrawl, pages: [] })],
  ["partial crawl is not complete", !isCompleteSeoCrawl({ ...completeCrawl, pages: [{ status: 200 }] })],
  ["failed page crawl is not complete", !isCompleteSeoCrawl({ ...completeCrawl, pages: [{ status: 200 }, { status: 503 }] })],
  ["failed or chained redirect makes crawl incomplete", !isCompleteSeoCrawl({ ...completeCrawl, redirects: [{ status: 302, destinationStatus: 200, chain: true }] })],
  ["successful page and redirect crawl is complete", isCompleteSeoCrawl(completeCrawl)],
  ["empty crawl never reports removals", compareSeoBaseline(prior, empty, false).regressions.length === 0 && !compareSeoBaseline(prior, empty, false).compared],
  ["partial crawl never reports removals", compareSeoBaseline(prior, partial, false).regressions.length === 0],
  ["failed crawl never updates valid baseline", !canUpdateSeoBaseline({ live: true, complete: false, count: 0 })],
  ["source-only run never updates baseline", !canUpdateSeoBaseline({ live: false, complete: true, count: 2 })],
  ["complete crawl confirms removed URL", compareSeoBaseline(prior, { "/": prior["/"] }, true).regressions.some((line) => line.includes("removed: `/guide`"))],
  ["complete successful crawl may update baseline", canUpdateSeoBaseline({ live: true, complete: true, count: Object.keys(successful).length })],
  ["complete crawl catches intentional metadata change for review", compareSeoBaseline(prior, { ...prior, "/": { ...prior["/"]!, title: "Updated home" } }, true).regressions.some((line) => line.includes("title changed: `/`"))],
];
for (const [name, passed] of tests) console.log(`${passed ? "✓" : "✗"} ${name}`);
const failed = tests.filter(([, passed]) => !passed).length;
console.log(`\n${tests.length - failed} passed, ${failed} failed`);
if (failed) process.exitCode = 1;
