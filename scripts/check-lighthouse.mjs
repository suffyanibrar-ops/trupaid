import { readFileSync } from "node:fs";

const path = process.argv[2] ?? "reports/seo/lighthouse-home.json";
const report = JSON.parse(readFileSync(path, "utf8"));
const thresholds = { performance: 0.65, accessibility: 0.90, "best-practices": 0.90, seo: 0.90 };
let failed = false;
for (const [name, minimum] of Object.entries(thresholds)) {
  const score = report.categories?.[name]?.score;
  if (typeof score !== "number") {
    console.error(`Missing Lighthouse ${name} score`);
    failed = true;
  } else {
    console.log(`${name}: ${(score * 100).toFixed(0)} (minimum ${minimum * 100})`);
    if (score < minimum) failed = true;
  }
}
if (failed) process.exitCode = 1;
