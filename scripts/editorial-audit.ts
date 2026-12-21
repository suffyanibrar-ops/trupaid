import { readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { specialtyGroups } from "../src/lib/specialties";
import { services } from "../src/lib/content";

const root = process.cwd();
const routes: string[] = [];
function walk(directory: string, route = "") {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.name.startsWith("[") || entry.name.startsWith("(")) {
      if (entry.isDirectory()) walk(join(directory, entry.name), route);
      continue;
    }
    if (entry.isDirectory()) walk(join(directory, entry.name), `${route}/${entry.name}`);
    else if (entry.name === "page.tsx" && route && !route.startsWith("/admin")) routes.push(route);
  }
}
walk(join(root, "src/app"));
const publicRoutes = [...new Set([...routes, "/blog/[slug]", ...specialtyGroups.map((x) => `/specialties/${x.slug}`), ...services.map((x) => `/services/${x.slug}`)])].sort();
type Finding = { url: string; type: string; intent: string; audience: string; priority: string; score: number; gaps: string[] };
const findings: Finding[] = [];
for (const item of specialtyGroups) {
  const gaps: string[] = [];
  if (!item.billingWorkflow || item.billingWorkflow.length < 260) gaps.push("Add/expand specialty workflow and claim handoffs");
  if (item.faqs.length < 5) gaps.push(`Only ${item.faqs.length} visible specialty FAQs; review buyer questions and expand with evidence`);
  if (item.challenges.length < 3) gaps.push("Explain more specialty-specific leakage scenarios");
  if (item.approach.length < 3) gaps.push("Clarify scoped service workflow and practice responsibilities");
  if (!item.services.length) gaps.push("Add relevant service links");
  const score = Math.max(0, Math.round(100 - gaps.length * 12 - Math.max(0, 5 - item.faqs.length) * 3));
  findings.push({ url: `/specialties/${item.slug}`, type: "specialty", intent: "Commercial investigation", audience: `${item.name} practice owners and administrators`, priority: gaps.length >= 3 ? "high" : gaps.length ? "medium" : "low", score, gaps });
}
for (const item of services) {
  const gaps: string[] = [];
  if (item.overview.join(" ").length < 650) gaps.push("Explain service scope and operational boundaries in greater detail");
  if (item.faqs.length < 4) gaps.push(`Only ${item.faqs.length} service FAQs; add buyer/implementation questions`);
  if (!item.deliverables.length) gaps.push("Define written outputs and reporting boundaries");
  if (!item.process.length || item.process.length < 3) gaps.push("Document handoffs from intake through resolution");
  if (!item.idealFor.length) gaps.push("Clarify best-fit practice situations");
  findings.push({ url: `/services/${item.slug}`, type: "service", intent: "Commercial investigation", audience: "Practice owners, administrators, and billing leads evaluating this service", priority: gaps.length >= 3 ? "high" : gaps.length ? "medium" : "low", score: Math.max(0, 100 - gaps.length * 14), gaps });
}
const mapped = new Map(findings.map((x) => [x.url, x]));
const audience: Record<string, string> = {
  "/": "Practice owners and administrators; commercial overview", "/about": "Vendor evaluation; company and approach", "/why-trupaid": "Vendor evaluation; fit and differentiation", "/how-it-works": "Implementation evaluation; onboarding and responsibilities", "/switching-to-trupaid": "Replacement evaluation; transition risk", "/pricing": "Vendor evaluation; scope and cost", "/security": "Risk and vendor evaluation", "/hipaa-privacy": "Risk and privacy evaluation", "/integrations": "Technical fit; existing EHR and PM workflows", "/case-studies": "Evidence and results methodology", "/faq": "Mixed provider/patient questions; audience separation review", "/guides": "Informational research", "/provider-resources": "Operational education", "/blog": "Informational research and current guidance", "/resources": "Research and evaluation", "/locations": "Geographic/service-area validation", "/contact": "Contact conversion", "/request-consultation": "Consultation conversion", "/request-billing-review": "Assessment conversion and form privacy", "/roi-calculator": "Early-stage financial exploration; assumptions/disclaimers", "/patient-helpdesk": "Patient-facing billing assistance; capability boundaries", "/services": "Commercial service discovery", "/specialties": "Commercial specialty discovery", "/privacy-policy": "Legal / privacy notice", "/terms-of-service": "Legal / terms", "/accessibility-statement": "Accessibility notice", "/sitemap": "Crawl/navigation support", "/thank-you": "Transactional form confirmation",
};
for (const url of publicRoutes) {
  if (mapped.has(url)) continue;
  const type = url.startsWith("/blog/") ? "article" : "static";
  const gaps = ["Manual editorial review needed for claim support, usefulness, internal links, CTA fit, and current sources", ...(audience[url] ? [] : ["Confirm intended audience and unique search intent"])];
  findings.push({ url, type, intent: type === "article" ? "Informational" : "Mixed; confirm from page copy", audience: audience[url] ?? "Editorial review required", priority: ["/request-billing-review", "/security", "/hipaa-privacy", "/pricing", "/integrations", "/case-studies", "/patient-helpdesk"].includes(url) ? "high" : "medium", score: 50, gaps });
}
findings.sort((a, b) => a.url.localeCompare(b.url));
const lines = [
  "# Public-page editorial gap matrix", "",
  `Generated ${new Date().toISOString().slice(0, 10)} from source inventory. This is a triage tool, not a substitute for human copy, payer-policy, or legal review. Routes: **${findings.length}**. Specialty pages in source: **${specialtyGroups.length}** (request says 24; repository currently defines ${specialtyGroups.length}). Service detail pages: **${services.length}**.`, "",
  "Scoring is a coverage heuristic (workflow, FAQ count, specificity inputs, deliverables, process, and fit); it does not establish factual accuracy or conversion performance. Static pages are manual-review rows by design; their score is not editorial approval.", "",
  "| Route | Type | Search intent | Audience | Priority | Coverage score | Gaps / review |", "|---|---|---|---|---|---:|---|",
  ...findings.map((x) => `| ${x.url} | ${x.type} | ${x.intent} | ${x.audience} | ${x.priority} | ${x.score}/100 | ${x.gaps.join("; ") || "Manual accuracy and conversion review still required"} |`),
  "", "## Buyer-group questions to validate on every commercial page", "",
  "| Buyer | Core questions |", "|---|---|", "| Independent owner | What work leaves my team, what stays with us, what will I see, and how is PHI protected? |", "| Administrator / office manager | Who owns intake, correction queues, payer follow-up, communication, and escalations? |", "| New/growing practice | Which enrollment and workflow dependencies affect start dates; what must be ready first? |", "| Replacing a vendor | Who owns open A/R, records, payer access, EHR permissions, clearinghouse and cutover controls? |", "",
  "## Highest-priority cross-site editorial risks", "",
  "- Audit runtime copy against `src/lib/business-facts.ts`: named staffing, coder credentials, same-day/24-hour turnaround, specific denial deadlines, weekly/monthly/live reporting, dashboard availability, free-assessment conditions, contract terms, and patient helpdesk scope require owner verification before being stated as commitments.",
  "- Practice and payer requirements vary; dated coding, authorization, coverage, and filing references need a named official source and a review date.",
  "- Do not present the empty case-study register as client outcomes. Keep methodology and illustrative examples clearly distinguished.",
  "- Separate provider-facing vendor evaluation content from patient billing-help content.",
  "",
];
writeFileSync(join(root, "docs/CONTENT-GAP-MATRIX.md"), lines.join("\n"));
writeFileSync(join(root, "reports/editorial-quality.json"), JSON.stringify({ generatedAt: new Date().toISOString(), specialtyCount: specialtyGroups.length, serviceCount: services.length, pageCount: findings.length, method: "heuristic coverage triage, not human approval", findings }, null, 2) + "\n");
console.log(`Editorial matrix: ${findings.length} routes; ${specialtyGroups.length} specialty records; ${services.length} service records. Static-page scores indicate manual review required.`);
