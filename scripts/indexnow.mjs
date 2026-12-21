/**
 * IndexNow submission (Bing, Yandex and partners).
 *
 *   INDEXNOW_KEY=<key> BASE_URL=https://trupaidbilling.com npm run indexnow            # submit sitemap URLs
 *   INDEXNOW_KEY=<key> BASE_URL=… URLS="/services,/faq" npm run indexnow               # submit specific paths
 *
 * Requirements:
 *  - INDEXNOW_KEY must be 8–128 chars of [a-zA-Z0-9-].
 *  - The same key must be served at https://<host>/<key>.txt containing only the key.
 *    This script writes that file to public/ so the next deploy serves it.
 *
 * IndexNow is a discovery *notification*, not a ranking mechanism, and it is entirely
 * optional: search engines still find the site through the sitemap and internal links.
 * Only changed, public, canonical URLs should be submitted.
 */
import { writeFileSync, existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const key = process.env.INDEXNOW_KEY?.trim();
const base = (process.env.BASE_URL ?? "https://trupaidbilling.com").replace(/\/$/, "");

if (!key) {
  console.log("[indexnow] INDEXNOW_KEY not set — skipping submission (optional integration).");
  process.exit(0);
}
if (!/^[a-zA-Z0-9-]{8,128}$/.test(key)) {
  console.error("[indexnow] INDEXNOW_KEY must be 8–128 characters of a-z, A-Z, 0-9 or '-'.");
  process.exit(1);
}

// 1) ensure the verification file exists in public/
const keyFile = join(process.cwd(), "public", `${key}.txt`);
if (!existsSync(keyFile)) {
  writeFileSync(keyFile, key);
  console.log(`[indexnow] wrote public/${key}.txt (verified on next deploy at ${base}/${key}.txt)`);
}

// 2) collect URLs — explicit list or the sitemap
async function collect() {
  if (process.env.URLS) {
    return process.env.URLS.split(",").map((path) => `${base}${path.trim().startsWith("/") ? "" : "/"}${path.trim()}`);
  }
  const xml = await fetch(`${base}/sitemap.xml`).then((r) => r.text());
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
}

const urlList = await collect();
if (!urlList.length) {
  console.warn("[indexnow] no URLs to submit.");
  process.exit(0);
}

// 3) submit (max 10,000 URLs per request per the IndexNow protocol)
const batch = urlList.slice(0, 10_000);
try {
  const response = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: new URL(base).host,
      key,
      keyLocation: `${base}/${key}.txt`,
      urlList: batch,
    }),
  });
  console.log(`[indexnow] submitted ${batch.length} URL(s) → HTTP ${response.status}`);
  if (!response.ok) process.exitCode = 1;
} catch (error) {
  console.error("[indexnow] submission failed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
}

const stamp = new Date().toISOString();
console.log(`[indexnow] last submission ${stamp} — ${batch.length} URLs`);
