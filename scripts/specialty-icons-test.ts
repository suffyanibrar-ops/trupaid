import { specialtyGroups } from "../src/lib/specialties";
import { REGISTERED_ICON_NAMES, SPECIALTY_ICON_BY_SLUG } from "../src/components/icon";

const slugs = specialtyGroups.map((specialty) => specialty.slug);
const mappings = Object.keys(SPECIALTY_ICON_BY_SLUG);
const iconNames = Object.values(SPECIALTY_ICON_BY_SLUG);
const registered = new Set<string>(REGISTERED_ICON_NAMES);
const checks: [string, boolean][] = [
  ["every specialty has exactly one icon mapping", slugs.length === mappings.length && slugs.every((slug) => slug in SPECIALTY_ICON_BY_SLUG)],
  ["no icon mapping references an unknown specialty", mappings.every((slug) => slugs.includes(slug))],
  ["every specialty uses a distinct icon", new Set(iconNames).size === iconNames.length],
  ["every specialty icon is registered", iconNames.every((name) => registered.has(name))],
];
for (const [name, ok] of checks) console.log(`${ok ? "✓" : "✗"} ${name}`);
const failures = checks.filter(([, ok]) => !ok).length;
console.log(`\n${checks.length - failures} passed, ${failures} failed`);
if (failures) process.exitCode = 1;
