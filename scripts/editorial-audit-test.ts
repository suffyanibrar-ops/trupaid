import { existsSync, readFileSync } from "node:fs";
import { specialtyGroups } from "../src/lib/specialties";
import { services, pricingFaqs, pricingFactors } from "../src/lib/content";

const fail: string[] = [];
const assert = (ok: boolean, message: string) => { if (!ok) fail.push(message); };
assert(specialtyGroups.length === 24, `Expected repository's 24 specialty entries, got ${specialtyGroups.length}`);
assert(services.length === 11, `Expected all 11 listed services, got ${services.length}`);
assert(new Set(specialtyGroups.map((x) => x.slug)).size === specialtyGroups.length, "Specialty slugs must be unique");
assert(new Set(services.map((x) => x.slug)).size === services.length, "Service slugs must be unique");
for (const specialty of specialtyGroups) {
  assert(Boolean(specialty.description.trim()), `${specialty.slug}: missing specialty description`);
  assert(Boolean(specialty.billingWorkflow?.trim()), `${specialty.slug}: missing specialty workflow explanation`);
  assert(specialty.challenges.length >= 3, `${specialty.slug}: needs specialty-specific challenge examples`);
  assert(specialty.approach.length >= 3, `${specialty.slug}: needs distinct approach steps`);
  assert(specialty.faqs.length >= 2, `${specialty.slug}: needs visible FAQs (more are still editorially recommended)`);
}
for (const service of services) {
  assert(service.overview.join(" ").length > 300, `${service.slug}: service overview needs explanation`);
  assert(service.features.length > 0, `${service.slug}: missing service inclusions/features`);
  assert(service.deliverables.length > 0, `${service.slug}: missing deliverables`);
  assert(service.process.length >= 3, `${service.slug}: missing workflow stages`);
  assert(service.faqs.length >= 2, `${service.slug}: missing service FAQs`);
  assert(service.idealFor.length > 0, `${service.slug}: missing practice fit guidance`);
}
assert(pricingFactors.length >= 4, "Pricing page needs scope factors");
assert(pricingFaqs.some((item) => /not confirmed|not publish/i.test(item.a)), "Pricing FAQs must state unconfirmed terms are not promises");
for (const path of ["docs/CONTENT-GAP-MATRIX.md", "docs/COMPETITIVE-CONTENT-RESEARCH.md", "docs/CLAIM-VERIFICATION-REPORT.md", "reports/editorial-quality.json"]) {
  assert(existsSync(path), `Missing editorial deliverable: ${path}`);
}
const matrix = readFileSync("docs/CONTENT-GAP-MATRIX.md", "utf8");
assert(matrix.includes("/specialties/mental-health"), "Matrix must enumerate the mental-health specialty route");
assert(matrix.includes("/services/prior-authorization"), "Matrix must enumerate the prior-authorization service route");
if (fail.length) {
  console.error(`Editorial coverage test failed (${fail.length}):\n- ${fail.join("\n- ")}`);
  process.exit(1);
}
console.log(`Editorial inventory checks passed: ${specialtyGroups.length} specialties, ${services.length} services; report inventories present. Specialty FAQs currently range ${Math.min(...specialtyGroups.map((x) => x.faqs.length))}–${Math.max(...specialtyGroups.map((x) => x.faqs.length))} (targeted expansion still required).`);
