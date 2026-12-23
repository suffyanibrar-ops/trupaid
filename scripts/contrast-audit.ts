/**
 * Contrast audit — `npx tsx scripts/contrast-audit.ts`
 *
 * Reads the design tokens from `src/app/globals.css` and asserts WCAG 2.2 AA
 * contrast for the text/background pairings the site actually uses, in both the
 * light and dark palettes.
 *
 *   normal text  → ≥ 4.5:1
 *   large text   → ≥ 3.0:1  (≥ 24px, or ≥ 18.66px bold)
 *   UI / borders → ≥ 3.0:1  (non-text contrast for meaningful graphics)
 *
 * Exits 1 if any pairing fails, so it can run in CI.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

const css = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8");

/** Extract `--c-x: #hex` values from a named block (`:root` or `.dark`). */
function readTokens(blockStart: RegExp): Record<string, string> {
  const match = blockStart.exec(css);
  if (!match) return {};
  const start = match.index;
  const end = css.indexOf("}", start);
  const block = css.slice(start, end);
  const tokens: Record<string, string> = {};
  for (const [, name, value] of block.matchAll(/(--c-[a-z0-9-]+):\s*(#[0-9a-fA-F]{3,8});/g)) {
    tokens[name] = value;
  }
  return tokens;
}

const light = readTokens(/^:root\s*\{/m);
const dark = readTokens(/^\.dark\s*\{/m);

const hexToRgb = (hex: string) => {
  let value = hex.replace("#", "");
  if (value.length === 3) value = value.split("").map((c) => c + c).join("");
  return [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16));
};
const channel = (c: number) => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
};
const luminance = (hex: string) => {
  const [r, g, b] = hexToRgb(hex);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
};
const ratio = (a: string, b: string) => {
  const l1 = luminance(a);
  const l2 = luminance(b);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
};

type Rule = { fg: string; bg: string; min: number; use: string };

/** Pairings the site relies on. `min` is the WCAG threshold for that usage. */
const rules: Rule[] = [
  { fg: "--c-heading", bg: "--c-paper", min: 7, use: "headings on cards" },
  { fg: "--c-heading", bg: "--c-cream", min: 7, use: "headings on page background" },
  { fg: "--c-heading", bg: "--c-surface2", min: 7, use: "headings on muted band" },
  { fg: "--c-body", bg: "--c-paper", min: 4.5, use: "body copy on cards" },
  { fg: "--c-body", bg: "--c-cream", min: 4.5, use: "body copy on page background" },
  { fg: "--c-body", bg: "--c-surface2", min: 4.5, use: "body copy on muted band" },
  { fg: "--c-faint", bg: "--c-paper", min: 4.5, use: "labels and metadata on cards" },
  { fg: "--c-faint", bg: "--c-cream", min: 4.5, use: "labels on page background" },
  { fg: "--c-faint", bg: "--c-surface2", min: 4.5, use: "labels on muted band" },
  { fg: "--c-evergreen", bg: "--c-paper", min: 4.5, use: "links and accent text" },
  { fg: "--c-evergreen", bg: "--c-cream", min: 4.5, use: "links on page background" },
  { fg: "--c-evergreen", bg: "--c-surface2", min: 4.5, use: "links on muted band" },
  { fg: "--c-evergreen", bg: "--c-accent-soft", min: 4.5, use: "eyebrow chip text" },
  { fg: "--c-gold-ink", bg: "--c-paper", min: 4.5, use: "sample/illustrative badge text" },
  { fg: "--c-clay", bg: "--c-paper", min: 4.5, use: "error and negative states" },
  { fg: "--c-clay", bg: "--c-cream", min: 4.5, use: "error text on page background" },
  { fg: "--c-emerald", bg: "--c-paper", min: 4.5, use: "positive deltas" },
  { fg: "--c-on-dark", bg: "--c-ink", min: 7, use: "text on dark bands" },
  { fg: "--c-on-dark", bg: "--c-forest", min: 7, use: "text on forest surfaces" },
  { fg: "--c-evergreen", bg: "--c-sage", min: 4.5, use: "accent on tinted chip" },
];

/** Non-text: borders and graphic elements need 3:1 against their surface. */
const uiRules: Rule[] = [
  { fg: "--c-evergreen", bg: "--c-paper", min: 3, use: "chart series / focus ring" },
  { fg: "--c-chart-2", bg: "--c-paper", min: 3, use: "secondary chart series" },
  { fg: "--c-clay", bg: "--c-paper", min: 3, use: "third chart series" },
];

/* Brand combinations required by the client-approved logo palette. */
const brandRules: Rule[] = [
  { fg: "--c-brand-blue", bg: "--c-paper", min: 4.5, use: "primary blue on white" },
  { fg: "--c-brand-blue", bg: "--c-surface2", min: 4.5, use: "primary blue on soft blue-white" },
  { fg: "--c-on-dark", bg: "--c-brand-blue", min: 4.5, use: "white label on primary button" },
  { fg: "--c-deep-navy", bg: "--c-brand-orange", min: 4.5, use: "navy text on orange button" },
  { fg: "--c-brand-orange", bg: "--c-deep-navy", min: 4.5, use: "orange accent on navy" },
];

let failures = 0;

function run(mode: "light" | "dark", tokens: Record<string, string>, list: Rule[]) {
  console.log(`\n${mode.toUpperCase()} MODE`);
  for (const rule of list) {
    const fg = tokens[rule.fg];
    const bg = tokens[rule.bg];
    if (!fg || !bg) {
      console.log(`?  ${rule.fg} on ${rule.bg} — token missing`);
      failures += 1;
      continue;
    }
    const value = ratio(fg, bg);
    const ok = value >= rule.min;
    if (!ok) failures += 1;
    console.log(
      `${ok ? "✓" : "✗"} ${value.toFixed(2).padStart(6)}:1  (min ${rule.min})  ${rule.fg.replace("--c-", "").padEnd(10)} on ${rule.bg.replace("--c-", "").padEnd(9)} — ${rule.use}`,
    );
  }
}

console.log("── TruPaid contrast audit ──────────────────────────────");
run("light", light, [...rules, ...uiRules, ...brandRules]);
run("dark", dark, [...rules, ...uiRules]);

console.log("\n────────────────────────────────────────────────────────");
if (failures) {
  console.error(`${failures} contrast pairing(s) below their WCAG threshold.`);
  process.exit(1);
}
console.log(`All ${rules.length * 2 + uiRules.length * 2 + brandRules.length} pairings meet WCAG 2.2 AA.`);
