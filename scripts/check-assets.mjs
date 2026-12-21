/**
 * Asset audit — `node scripts/check-assets.mjs`
 *
 * Confirms that every image/logo referenced in the app
 *   1. exists in /public, and
 *   2. has a remote fallback URL in src/lib/assets.ts
 * so visuals render even if binary files are lost in transit.
 */
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.cwd();

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

const sourceFiles = walk(join(root, "src")).filter((file) => /\.(ts|tsx)$/.test(file));
const assetPattern = /"(\/(?:images|brand)\/[A-Za-z0-9._-]+\.(?:jpg|jpeg|png|webp|svg))"/g;

const referenced = new Set();
for (const file of sourceFiles) {
  const text = readFileSync(file, "utf8");
  for (const match of text.matchAll(assetPattern)) referenced.add(match[1]);
}

const manifestSource = readFileSync(join(root, "src/lib/assets.ts"), "utf8");
const withFallback = new Set(
  [...manifestSource.matchAll(/path:\s*"([^"]+)"/g)].map((match) => match[1]),
);

const missingOnDisk = [];
const missingFallback = [];
for (const asset of [...referenced].sort()) {
  if (!existsSync(join(root, "public", asset))) missingOnDisk.push(asset);
  if (!withFallback.has(asset)) missingFallback.push(asset);
}

const publicFiles = walk(join(root, "public"))
  .map((file) => "/" + relative(join(root, "public"), file).replace(/\\/g, "/"))
  .filter((file) => /^\/images\/|^\/brand\//.test(file));

const unused = publicFiles.filter((file) => !referenced.has(file) && !manifestSource.includes(file));

console.log(`Referenced assets:      ${referenced.size}`);
console.log(`Files in public/images: ${publicFiles.filter((f) => f.startsWith("/images/")).length}`);
console.log(`Files in public/brand:  ${publicFiles.filter((f) => f.startsWith("/brand/")).length}`);
console.log(`Missing on disk:        ${missingOnDisk.length}`);
console.log(`Missing remote fallback:${missingFallback.length}`);
console.log(`Unused files:           ${unused.length}`);

for (const item of missingOnDisk) console.error(`  MISSING ON DISK   ${item}`);
for (const item of missingFallback) console.error(`  NO REMOTE FALLBACK ${item}`);
for (const item of unused) console.log(`  unused            ${item}`);

if (missingOnDisk.length || missingFallback.length) {
  console.error("\nAsset audit failed.");
  process.exit(1);
}

console.log("\nAsset audit passed — every referenced image has a local file and a remote fallback.");
