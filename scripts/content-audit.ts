/**
 * TruPaid Billing — content regression & duplication detection engine.
 *
 * Runs in two modes:
 *   npx tsx scripts/content-audit.ts                # source mode (works in CI, no server)
 *   npx tsx scripts/content-audit.ts --live=http://localhost:3000
 *                                                   # also crawls every rendered page
 *
 * Deterministic, local and dependency-free: word shingles + Jaccard similarity and
 * TF-IDF cosine similarity. No embeddings service, no AI API, no network calls in
 * source mode.
 *
 * Outputs (reports/):
 *   content-inventory.json / .md
 *   content-similarity-report.json
 *   content-uniqueness-report.md
 *   keyword-ownership-report.csv
 *   seo-metadata-duplicates.csv
 *   content-regression-report.md
 * Plus a baseline snapshot: content-baseline.json
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, resolve } from "node:path";

import { services, specialtyGroups, providerFaqs, patientFaqs, pricingFaqs } from "../src/lib/content";
import { guides } from "../src/lib/guides";
import { blogPosts } from "../src/lib/blog";
import { caseStudies } from "../src/lib/company";

/* ------------------------------------------------------------------ */
/* Config                                                              */
/* ------------------------------------------------------------------ */

const ROOT = resolve(process.cwd());
const REPORTS = join(ROOT, "reports");
const LIVE_BASE = process.argv.find((arg) => arg.startsWith("--live="))?.split("=")[1];

const THRESHOLDS = {
  exact: 1,
  veryHigh: 0.9,
  high: 0.8,
  moderate: 0.65,
  // Section-level blocks are short, so they get their own higher bar.
  section: 0.8,
  minWordsForComparison: 60,
  minWordsForSection: 45,
  thinWords: { service: 220, specialty: 170, guide: 220, article: 320, static: 0, legal: 0 },
};

type Exceptions = {
  approvedSimilarPairs?: { a: string; b: string; reason: string; owner: string }[];
  approvedDuplicateKeywords?: { keyword: string; urls: string[]; reason: string; owner: string }[];
  approvedDuplicateTitles?: { title: string; reason: string; owner: string }[];
  excludeFromEditorialChecks?: { source: string; reason: string; owner: string }[];
  baselineApprovedLosses?: { url: string; reason: string; owner: string }[];
};

const exceptions: Exceptions = existsSync(join(ROOT, "content-exceptions.json"))
  ? JSON.parse(readFileSync(join(ROOT, "content-exceptions.json"), "utf8"))
  : {};

/* ------------------------------------------------------------------ */
/* Similarity helpers (shared, unit-tested module)                     */
/* ------------------------------------------------------------------ */

import { buildIdf, combinedSimilarity, cosine, jaccard, normalize, shingles, stripNames, termFrequency, words } from "./lib/similarity";

function sha(value: string): string {
  return createHash("sha1").update(value).digest("hex").slice(0, 16);
}

/* ------------------------------------------------------------------ */
/* Document model                                                      */
/* ------------------------------------------------------------------ */

type DocType = "home" | "service" | "specialty" | "guide" | "article" | "static" | "legal" | "transactional";

type Section = { heading: string; text: string; source: string };

type Doc = {
  url: string;
  type: DocType;
  title: string;
  description: string;
  canonical: string;
  h1: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  intent: "informational" | "commercial" | "transactional" | "navigational";
  audience: string;
  sections: Section[];
  text: string;
  wordCount: number;
  hash: string;
  internalLinks: string[];
  indexable: boolean;
  status: "published" | "draft";
};

const docs: Doc[] = [];
const records: Record<string, string>[] = [];

function addDoc(input: Omit<Doc, "text" | "wordCount" | "hash" | "canonical"> & { canonical?: string }) {
  const text = normalize(
    [input.title, input.description, ...input.sections.map((section) => `${section.heading} ${section.text}`)].join(" "),
  );
  const doc: Doc = {
    ...input,
    canonical: input.canonical ?? `https://trupaidbilling.com${input.url.split("#")[0]}`,
    text,
    wordCount: text ? text.split(" ").length : 0,
    hash: sha(text),
  };
  docs.push(doc);
  records.push({ name: "content-audit" });
}

/* ---- services ---------------------------------------------------- */
for (const service of services) {
  const sections: Section[] = [
    { heading: "Overview", text: service.overview.join(" "), source: "editorial" },
    { heading: "Capabilities", text: service.features.map((f) => `${f.title}: ${f.description}`).join(" "), source: "editorial" },
    { heading: "Benefits", text: service.benefits.join(" "), source: "editorial" },
    { heading: "Process", text: service.process.map((p) => `${p.title}: ${p.description}`).join(" "), source: "editorial" },
    { heading: "FAQs", text: service.faqs.map((f) => `${f.q} ${f.a}`).join(" "), source: "editorial" },
    { heading: "Intro", text: [service.tagline, service.summary].join(" "), source: "intro" },
  ];
  addDoc({
    url: `/services/${service.slug}`,
    type: "service",
    title: `${service.title} | TruPaid Billing`,
    description: service.summary,
    h1: service.title,
    primaryKeyword: `${service.shortTitle.toLowerCase()} services`,
    secondaryKeywords: service.idealFor.map((item) => item.toLowerCase()),
    intent: "commercial",
    audience: "Practice owners and administrators",
    sections,
    internalLinks: ["/services", "/request-billing-review", ...specialtyGroups.slice(0, 8).map((s) => `/specialties/${s.slug}`)],
    indexable: true,
    status: "published",
  });
}

/* ---- specialties -------------------------------------------------- */
for (const specialty of specialtyGroups) {
  const sections: Section[] = [
    { heading: "Introduction", text: `${specialty.tagline} ${specialty.description}`, source: "editorial" },
    { heading: "Challenges", text: specialty.challenges.join(" "), source: "editorial" },
    { heading: "Approach", text: specialty.approach.join(" "), source: "editorial" },
    ...(specialty.billingWorkflow ? [{ heading: "Billing workflow", text: specialty.billingWorkflow, source: "editorial" as const }] : []),
    { heading: "FAQs", text: specialty.faqs.map((f) => `${f.q} ${f.a}`).join(" "), source: "editorial" },
  ];
  addDoc({
    url: `/specialties/${specialty.slug}`,
    type: "specialty",
    title: `${specialty.name} Medical Billing | TruPaid Billing`,
    description: `${specialty.name} medical billing and coding: ${specialty.tagline}`,
    h1: `${specialty.name} revenue cycle support`,
    primaryKeyword: `${specialty.name.toLowerCase()} medical billing`,
    secondaryKeywords: specialty.challenges.slice(0, 3).map((item) => item.toLowerCase()),
    intent: "commercial",
    audience: `${specialty.name} practices`,
    sections,
    internalLinks: ["/specialties", "/request-billing-review", ...specialty.services.map((s) => `/services/${s}`)],
    indexable: true,
    status: "published",
  });
}

/* ---- guides ------------------------------------------------------- */
for (const guide of guides) {
  addDoc({
    url: `/guides#${guide.slug}`,
    type: "guide",
    title: `${guide.title} | TruPaid Billing Guides`,
    description: guide.summary,
    h1: guide.title,
    primaryKeyword: guide.title.toLowerCase().replace(/[^a-z\s]/g, "").trim(),
    secondaryKeywords: [],
    intent: "informational",
    audience: "Practice owners and administrators",
    sections: guide.sections.map((section) => ({ heading: section.h, text: section.p.join(" "), source: "editorial" })),
    internalLinks: guide.links.map((link) => link.href),
    indexable: true,
    status: "published",
  });
}

/* ---- articles (bundled seed mirror) ------------------------------- */
for (const post of blogPosts) {
  addDoc({
    url: `/blog/${post.slug}`,
    type: "article",
    title: `${post.title} | TruPaid Billing`,
    description: post.excerpt,
    h1: post.title,
    primaryKeyword: post.title.toLowerCase().replace(/[^a-z\s]/g, "").trim(),
    secondaryKeywords: [post.category.toLowerCase()],
    intent: "informational",
    audience: "Practice owners, administrators, billing managers",
    sections: post.content.map((block, index) => ({
      heading: block.type === "h2" ? block.text : `block-${index}`,
      text: block.type === "list" ? block.items.join(" ") : block.type === "h2" ? "" : (block as { text: string }).text,
      source: "editorial",
    })),
    internalLinks: ["/blog", "/request-billing-review"],
    indexable: true,
    status: "published",
  });
}

/* ---- static / legal pages (registry) ------------------------------ */
type StaticPage = {
  url: string;
  type: DocType;
  title: string;
  description: string;
  h1: string;
  primaryKeyword: string;
  intent: Doc["intent"];
  audience: string;
};

const STATIC_PAGES: StaticPage[] = [
  { url: "/", type: "home", title: "Medical Billing & RCM Company | TruPaid Billing", description: "US medical billing and revenue cycle management partner for healthcare practices.", h1: "Medical billing that protects every dollar you earn.", primaryKeyword: "medical billing company", intent: "commercial", audience: "Healthcare providers" },
  { url: "/about", type: "static", title: "About TruPaid Billing", description: "Mission, values and how TruPaid staffs revenue cycle accounts.", h1: "Revenue integrity is a discipline", primaryKeyword: "about trupaid billing", intent: "navigational", audience: "Evaluating buyers" },
  { url: "/how-it-works", type: "static", title: "Our Process | TruPaid Billing", description: "How onboarding and daily revenue cycle operations run.", h1: "A revenue cycle you can see, step by step.", primaryKeyword: "medical billing onboarding process", intent: "commercial", audience: "Evaluating buyers" },
  { url: "/why-trupaid", type: "static", title: "Why TruPaid | Why Practices Choose Us", description: "Differentiators and the claims we do and do not make.", h1: "A billing partner that behaves like part of your team.", primaryKeyword: "why choose a medical billing partner", intent: "commercial", audience: "Evaluating buyers" },
  { url: "/switching-to-trupaid", type: "static", title: "Switching Billing Companies | TruPaid Billing", description: "A transition plan that protects aged A/R and keeps claims moving.", h1: "Change billing partners without losing a month of revenue.", primaryKeyword: "switching medical billing companies", intent: "commercial", audience: "Practices changing billers" },
  { url: "/pricing", type: "static", title: "Pricing & Engagement Models | TruPaid Billing", description: "How revenue cycle engagements are scoped and priced.", h1: "Transparent pricing. No surprise fees.", primaryKeyword: "medical billing pricing", intent: "commercial", audience: "Evaluating buyers" },
  { url: "/case-studies", type: "static", title: "Results & Case Studies | TruPaid Billing", description: "How we measure and report revenue cycle performance.", h1: "We would rather show you the method than a number.", primaryKeyword: "medical billing results measurement", intent: "commercial", audience: "Evaluating buyers" },
  { url: "/integrations", type: "static", title: "EHR & Clearinghouse Integrations | TruPaid Billing", description: "Systems we work inside, and how integration works.", h1: "We work inside your systems.", primaryKeyword: "medical billing ehr integration", intent: "commercial", audience: "Practice administrators" },
  { url: "/security", type: "static", title: "Security & HIPAA Compliance | TruPaid Billing", description: "HIPAA business associate posture, controls and BAAs.", h1: "Patient data is treated like clinical data.", primaryKeyword: "hipaa compliant medical billing", intent: "commercial", audience: "Compliance officers" },
  { url: "/locations", type: "static", title: "Locations & Service Area | TruPaid Billing", description: "West Hartford, CT office and national service area.", h1: "Based in Connecticut. Working with providers everywhere.", primaryKeyword: "medical billing company connecticut", intent: "navigational", audience: "Local practices" },
  { url: "/contact", type: "transactional", title: "Contact TruPaid Billing", description: "Talk to the TruPaid revenue desk.", h1: "Let's talk about simplifying your billing.", primaryKeyword: "contact medical billing company", intent: "transactional", audience: "All visitors" },
  { url: "/request-consultation", type: "transactional", title: "Request a Consultation | TruPaid Billing", description: "Talk to a revenue specialist about your billing.", h1: "Talk to a revenue specialist, not a call centre.", primaryKeyword: "medical billing consultation", intent: "transactional", audience: "Qualified buyers" },
  { url: "/request-billing-review", type: "transactional", title: "Request a Billing Review | TruPaid Billing", description: "Request a review of claims, denials and A/R ageing.", h1: "Let's take a closer look at your revenue cycle.", primaryKeyword: "medical billing review request", intent: "transactional", audience: "Qualified buyers" },
  { url: "/faq", type: "static", title: "FAQ for Providers & Patients | TruPaid Billing", description: "Answers about onboarding, systems, security and billing.", h1: "Clear answers, before you ask twice.", primaryKeyword: "medical billing faq", intent: "informational", audience: "Providers and patients" },
  { url: "/resources", type: "static", title: "Provider Resources | TruPaid Billing", description: "Guides, tools and answers for healthcare providers.", h1: "Useful information, before you talk to anyone.", primaryKeyword: "medical billing resources", intent: "informational", audience: "Practice administrators" },
  { url: "/provider-resources", type: "static", title: "Onboarding Checklist & RCM Glossary | TruPaid Billing", description: "Checklist, glossary and questions to ask a billing partner.", h1: "What to prepare, what it means, what to ask.", primaryKeyword: "medical billing glossary", intent: "informational", audience: "Practice administrators" },
  { url: "/roi-calculator", type: "static", title: "Revenue Leak Calculator | TruPaid Billing", description: "Illustrative model of denial and A/R drag.", h1: "Find the leak. Then fix it.", primaryKeyword: "medical billing revenue calculator", intent: "informational", audience: "Evaluating buyers" },
  { url: "/patient-helpdesk", type: "static", title: "Patient Billing Helpdesk | TruPaid Billing", description: "Understand your medical bill and payment options.", h1: "Your bill, explained clearly.", primaryKeyword: "patient billing help", intent: "informational", audience: "Patients" },
  { url: "/sitemap", type: "static", title: "Sitemap | TruPaid Billing", description: "An index of every page on this website.", h1: "Everything on this site, in one place.", primaryKeyword: "trupaid sitemap", intent: "navigational", audience: "All visitors" },
  { url: "/privacy-policy", type: "legal", title: "Privacy Policy | TruPaid Billing", description: "How we collect, use and protect information.", h1: "Privacy, handled with the same care as your claims.", primaryKeyword: "trupaid privacy policy", intent: "navigational", audience: "All visitors" },
  { url: "/terms-of-service", type: "legal", title: "Terms of Service | TruPaid Billing", description: "Terms governing use of this website and our services.", h1: "Clear terms, for a clear working relationship.", primaryKeyword: "trupaid terms of service", intent: "navigational", audience: "All visitors" },
  { url: "/hipaa-privacy", type: "legal", title: "HIPAA Privacy Information | TruPaid Billing", description: "How we handle protected health information.", h1: "How we handle protected health information.", primaryKeyword: "hipaa privacy information", intent: "navigational", audience: "Compliance officers" },
  { url: "/accessibility-statement", type: "legal", title: "Accessibility Statement | TruPaid Billing", description: "Our accessibility commitment and how to report a barrier.", h1: "Accessible by design, and honest about the gaps.", primaryKeyword: "accessibility statement", intent: "navigational", audience: "All visitors" },
  { url: "/services", type: "static", title: "Medical Billing & RCM Services | TruPaid Billing", description: "Every service we provide for healthcare practices, from full revenue cycle management to credentialing and prior authorisation.", h1: "One partner for every dollar in your revenue cycle.", primaryKeyword: "medical billing services", intent: "commercial", audience: "Evaluating buyers" },
  { url: "/specialties", type: "static", title: "Medical Billing by Specialty | TruPaid Billing", description: "Specialty-specific billing programmes with the coding rules, payer behaviour and denial patterns that apply to each field.", h1: "Billing built around the way your specialty actually gets paid.", primaryKeyword: "specialty medical billing", intent: "commercial", audience: "Evaluating buyers" },
  { url: "/guides", type: "static", title: "Medical Billing Guides | TruPaid Billing", description: "Plain-language revenue cycle guides for practices.", h1: "Revenue cycle mechanics, explained plainly.", primaryKeyword: "medical billing guides", intent: "informational", audience: "Practice administrators" },
  { url: "/blog", type: "static", title: "Medical Billing Insights & Blog | TruPaid Billing", description: "Practical revenue cycle articles.", h1: "Revenue cycle knowledge, shared openly.", primaryKeyword: "medical billing blog", intent: "informational", audience: "Practice administrators" },
  { url: "/thank-you", type: "transactional", title: "Thank You — Request Received | TruPaid Billing", description: "Confirmation page.", h1: "Thank you", primaryKeyword: "noindex confirmation", intent: "navigational", audience: "Form submitters" },
];

for (const page of STATIC_PAGES) {
  addDoc({
    url: page.url,
    type: page.type,
    title: page.title,
    description: page.description,
    h1: page.h1,
    primaryKeyword: page.primaryKeyword,
    secondaryKeywords: [],
    intent: page.intent,
    audience: page.audience,
    sections: [],
    internalLinks: [],
    indexable: page.url !== "/thank-you",
    status: "published",
  });
}

/* ---- shared pools: inventory only, excluded from editorial checks -- */
const sharedPools = [
  { id: "provider-faq-pool", count: providerFaqs.length, usedOn: ["/", "/faq", "/services", "/pricing"] },
  { id: "patient-faq-pool", count: patientFaqs.length, usedOn: ["/faq", "/patient-helpdesk"] },
  { id: "pricing-faq-pool", count: pricingFaqs.length, usedOn: ["/pricing", "/faq"] },
  { id: "security-faqs", count: 4, usedOn: ["/security"] },
];

/* ------------------------------------------------------------------ */
/* Corpus + similarity                                                 */
/* ------------------------------------------------------------------ */

const editorial = docs.filter(
  (doc) => doc.wordCount >= THRESHOLDS.minWordsForComparison && doc.indexable,
);

const idf = buildIdf(editorial.map((doc) => doc.text));

const tfs = new Map<string, Map<string, number>>();
for (const doc of editorial) tfs.set(doc.url, termFrequency(doc.text));

const shingleSets = new Map<string, Set<string>>();
for (const doc of editorial) shingleSets.set(doc.url, shingles(doc.text, 5));

const approvedPair = (a: string, b: string) =>
  (exceptions.approvedSimilarPairs ?? []).some(
    (pair) => (pair.a === a && pair.b === b) || (pair.a === b && pair.b === a),
  );

type Finding = {
  a: string;
  b: string;
  jaccard: number;
  cosine: number;
  combined: number;
  severity: "very-high" | "high" | "moderate";
  approved: boolean;
  reason?: string;
  sharedKeywords: string[];
};

const pairFindings: Finding[] = [];
for (let i = 0; i < editorial.length; i += 1) {
  for (let j = i + 1; j < editorial.length; j += 1) {
    const a = editorial[i];
    const b = editorial[j];
    const jSim = jaccard(shingleSets.get(a.url)!, shingleSets.get(b.url)!);
    const cSim = cosine(idf, tfs.get(a.url)!, tfs.get(b.url)!);
    const combined = Math.round(((jSim + cSim) / 2) * 1000) / 1000;
    if (combined < THRESHOLDS.moderate) continue;

    const severity = combined >= THRESHOLDS.veryHigh ? "very-high" : combined >= THRESHOLDS.high ? "high" : "moderate";
    const keywordsA = new Set(termFrequency(a.text).keys());
    const sharedKeywords = [...termFrequency(b.text).keys()].filter((term) => keywordsA.has(term)).slice(0, 8);

    pairFindings.push({
      a: a.url,
      b: b.url,
      jaccard: Math.round(jSim * 1000) / 1000,
      cosine: Math.round(cSim * 1000) / 1000,
      combined,
      severity,
      approved: approvedPair(a.url, b.url),
      reason: exceptions.approvedSimilarPairs?.find(
        (pair) => (pair.a === a.url && pair.b === b.url) || (pair.a === b.url && pair.b === a.url),
      )?.reason,
      sharedKeywords,
    });
  }
}
pairFindings.sort((x, y) => y.combined - x.combined);

/* ---- section-level duplication ------------------------------------ */
type SectionEntry = { url: string; heading: string; text: string; source: string; hash: string; shingles: Set<string> };
const sectionEntries: SectionEntry[] = [];
for (const doc of docs) {
  for (const section of doc.sections) {
    if (words(section.text).length < THRESHOLDS.minWordsForSection) continue;
    sectionEntries.push({
      url: doc.url,
      heading: section.heading,
      text: section.text,
      source: section.source,
      hash: sha(normalize(section.text)),
      shingles: shingles(section.text, 6),
    });
  }
}

type SectionFinding = { a: string; b: string; headingA: string; headingB: string; similarity: number; severity: string };
const sectionFindings: SectionFinding[] = [];
for (let i = 0; i < sectionEntries.length; i += 1) {
  for (let j = i + 1; j < sectionEntries.length; j += 1) {
    const a = sectionEntries[i];
    const b = sectionEntries[j];
    if (a.url === b.url) continue;
    const sim = jaccard(a.shingles, b.shingles);
    if (sim < THRESHOLDS.section) continue;
    sectionFindings.push({
      a: a.url,
      b: b.url,
      headingA: a.heading,
      headingB: b.heading,
      similarity: Math.round(sim * 1000) / 1000,
      severity: sim >= 0.95 ? "exact-block" : sim >= 0.85 ? "very-high" : "high",
    });
  }
}
sectionFindings.sort((x, y) => y.similarity - x.similarity);

/* ---- exact duplicates --------------------------------------------- */
const byHash = new Map<string, string[]>();
for (const doc of editorial) {
  const list = byHash.get(doc.hash) ?? [];
  list.push(doc.url);
  byHash.set(doc.hash, list);
}
const exactDuplicates = [...byHash.values()].filter((list) => list.length > 1);

/* ---- specialty word-swap test -------------------------------------- */
type SpecialtyCheck = {
  url: string;
  name: string;
  uniqueTokenRatio: number;
  nearestUrl: string;
  nearestAfterNameStrip: number;
  verdict: "distinct" | "review" | "template";
};

const specialtyDocs = docs.filter((doc) => doc.type === "specialty");
const nameTokens = new Map<string, string[]>();
for (const doc of specialtyDocs) {
  const specialty = specialtyGroups.find((item) => `/specialties/${item.slug}` === doc.url)!;
  const tokens = new Set(
    normalize(specialty.name)
      .split(" ")
      .filter((token) => token.length > 2),
  );
  nameTokens.set(doc.url, [...tokens]);
}

const strippedShingles = new Map<string, Set<string>>();
for (const doc of specialtyDocs) {
  const tokens = nameTokens.get(doc.url) ?? [];
  const text = stripNames(doc.text, tokens);
  strippedShingles.set(doc.url, shingles(text, 5));
}

const tokenDocFrequency = new Map<string, number>();
for (const doc of specialtyDocs) {
  for (const token of new Set(words(doc.text))) tokenDocFrequency.set(token, (tokenDocFrequency.get(token) ?? 0) + 1);
}

const specialtyChecks: SpecialtyCheck[] = [];
for (const doc of specialtyDocs) {
  const tokens = words(doc.text);
  const unique = tokens.filter((token) => (tokenDocFrequency.get(token) ?? 0) === 1).length;
  const uniqueTokenRatio = tokens.length ? unique / tokens.length : 0;

  let nearestUrl = "";
  let nearest = 0;
  for (const other of specialtyDocs) {
    if (other.url === doc.url) continue;
    const sim = jaccard(strippedShingles.get(doc.url)!, strippedShingles.get(other.url)!);
    if (sim > nearest) {
      nearest = sim;
      nearestUrl = other.url;
    }
  }

  const verdict: SpecialtyCheck["verdict"] =
    nearest >= THRESHOLDS.high ? "template" : nearest >= THRESHOLDS.moderate ? "review" : "distinct";
  specialtyChecks.push({
    url: doc.url,
    name: specialtyDocs.find((item) => item.url === doc.url)?.audience ?? doc.url,
    uniqueTokenRatio: Math.round(uniqueTokenRatio * 100) / 100,
    nearestUrl,
    nearestAfterNameStrip: Math.round(nearest * 1000) / 1000,
    verdict,
  });
}

/* ---- keyword ownership / cannibalisation -------------------------- */
const byKeyword = new Map<string, Doc[]>();
for (const doc of docs) {
  if (!doc.indexable) continue;
  const key = normalize(doc.primaryKeyword);
  const list = byKeyword.get(key) ?? [];
  list.push(doc);
  byKeyword.set(key, list);
}
const keywordConflicts = [...byKeyword.entries()]
  .filter(([, list]) => list.length > 1)
  .map(([keyword, list]) => ({
    keyword,
    urls: list.map((doc) => doc.url),
    intents: [...new Set(list.map((doc) => doc.intent))],
    sameIntent: new Set(list.map((doc) => doc.intent)).size === 1,
    approved: (exceptions.approvedDuplicateKeywords ?? []).some((item) => item.keyword === keyword),
  }));

/* ---- metadata duplicates ------------------------------------------ */
const metadataChecks = {
  titles: new Map<string, string[]>(),
  descriptions: new Map<string, string[]>(),
  h1s: new Map<string, string[]>(),
};
for (const doc of docs) {
  if (!doc.indexable) continue;
  for (const [key, value] of [
    ["titles", normalize(doc.title.replace(/\|\s*trupaid billing$/i, ""))],
    ["descriptions", normalize(doc.description)],
    ["h1s", normalize(doc.h1)],
  ] as const) {
    const map = metadataChecks[key];
    const list = map.get(value) ?? [];
    list.push(doc.url);
    map.set(value, list);
  }
}
const duplicateTitles = [...metadataChecks.titles.entries()].filter(([, urls]) => urls.length > 1);
const duplicateDescriptions = [...metadataChecks.descriptions.entries()].filter(([, urls]) => urls.length > 1);
const duplicateH1s = [...metadataChecks.h1s.entries()].filter(([, urls]) => urls.length > 1);

/* ---- thin content ------------------------------------------------- */
const knownRoutes = new Set(docs.map((doc) => doc.url.split("#")[0]));
const thinPages = docs
  .filter((doc) => doc.indexable)
  .map((doc) => {
    const minimum = THRESHOLDS.thinWords[doc.type as keyof typeof THRESHOLDS.thinWords] ?? 0;
    return { url: doc.url, type: doc.type, words: doc.wordCount, minimum, thin: minimum > 0 && doc.wordCount < minimum };
  })
  .filter((item) => item.thin);

/* ---- internal links ---------------------------------------------- */
const brokenLinks: { from: string; to: string }[] = [];
for (const doc of docs) {
  for (const link of doc.internalLinks) {
    const path = link.split("#")[0];
    if (!path.startsWith("/")) continue;
    if (!knownRoutes.has(path)) brokenLinks.push({ from: doc.url, to: link });
  }
}

/* ---- canonical integrity ------------------------------------------ */
const canonicalIssues = docs
  .filter((doc) => doc.indexable)
  .filter((doc) => {
    const expected = `https://trupaidbilling.com${doc.url.split("#")[0]}`;
    return doc.canonical !== expected;
  })
  .map((doc) => ({ url: doc.url, canonical: doc.canonical }));

/* ---- optional live crawl ----------------------------------------- */
type LiveResult = { url: string; status: number; title: string; description: string; canonical: string; h1Count: number; h1: string; words: number };
const liveResults: LiveResult[] = [];

async function crawlLive(base: string) {
  const sitemap = await fetch(`${base}/sitemap.xml`).then((res) => res.text()).catch(() => "");
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) =>
    match[1].replace("https://trupaidbilling.com", "") || "/",
  );
  const targets = [...new Set(["/", "/thank-you", ...urls])];
  for (const url of targets) {
    try {
      const res = await fetch(`${base}${url}`, { headers: { "user-agent": "trupaid-content-audit" } });
      const html = await res.text();
      const pick = (regex: RegExp) => (html.match(regex)?.[1] ?? "").trim();
      const title = pick(/<title>([^<]*)<\/title>/i);
      const description = pick(/<meta name="description" content="([^"]*)"/i);
      const canonical = pick(/<link rel="canonical" href="([^"]*)"/i);
      const h1Matches = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map((match) =>
        match[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(),
      );
      const body = html
        .replace(/<script[\s\S]*?<\/script>/gi, " ")
        .replace(/<style[\s\S]*?<\/style>/gi, " ")
        .replace(/<(header|footer|nav)[\s\S]*?<\/\1>/gi, " ")
        .replace(/<[^>]+>/g, " ");
      liveResults.push({
        url,
        status: res.status,
        title: title.replace(/\s*\|\s*TruPaid Billing\s*$/i, ""),
        description,
        canonical,
        h1Count: h1Matches.length,
        h1: h1Matches[0] ?? "",
        words: words(body).length,
      });
    } catch (error) {
      liveResults.push({ url, status: 0, title: "", description: "", canonical: "", h1Count: 0, h1: "", words: 0 });
    }
  }
}

/* The live crawl is async; everything after it runs inside main(). */
async function main() {

/* ------------------------------------------------------------------ */
/* Regression baseline                                                 */
/* ------------------------------------------------------------------ */

type BaselineEntry = { url: string; hash: string; words: number; title: string; description: string; sections: string[]; links: number };
const BASELINE_FILE = join(ROOT, "content-baseline.json");
const currentSnapshot: Record<string, BaselineEntry> = {};
for (const doc of docs) {
  currentSnapshot[doc.url] = {
    url: doc.url,
    hash: doc.hash,
    words: doc.wordCount,
    title: doc.title,
    description: doc.description,
    sections: doc.sections.map((section) => normalize(section.heading)).filter(Boolean),
    links: doc.internalLinks.length,
  };
}
const previousSnapshot: Record<string, BaselineEntry> = existsSync(BASELINE_FILE)
  ? JSON.parse(readFileSync(BASELINE_FILE, "utf8"))
  : {};

type RegressionFinding = { url: string; kind: string; detail: string; severity: "high" | "review" };
const regressions: RegressionFinding[] = [];
for (const [url, before] of Object.entries(previousSnapshot)) {
  const now = currentSnapshot[url];
  if (!now) {
    regressions.push({ url, kind: "page-removed", detail: "Document no longer present in the inventory", severity: "review" });
    continue;
  }
  const loss = before.words ? (before.words - now.words) / before.words : 0;
  if (loss > 0.2) {
    regressions.push({ url, kind: "content-loss", detail: `Word count fell ${Math.round(loss * 100)}% (${before.words} → ${now.words})`, severity: "high" });
  }
  if (before.title !== now.title) regressions.push({ url, kind: "title-changed", detail: `${before.title} → ${now.title}`, severity: "review" });
  if (before.description !== now.description)
    regressions.push({ url, kind: "description-changed", detail: "Meta description changed", severity: "review" });
  if (before.links > now.links)
    regressions.push({ url, kind: "links-reduced", detail: `Internal links ${before.links} → ${now.links}`, severity: "review" });
  const lostSections = before.sections.filter((section) => !now.sections.includes(section));
  if (lostSections.length) {
    regressions.push({ url, kind: "section-removed", detail: `Sections removed: ${lostSections.join(", ")}`, severity: "review" });
  }
}
const approvedLoss = new Set((exceptions.baselineApprovedLosses ?? []).map((item) => item.url));

/* ------------------------------------------------------------------ */
/* Reports                                                             */
/* ------------------------------------------------------------------ */

function write(name: string, content: string) {
  if (!existsSync(REPORTS)) mkdirSync(REPORTS, { recursive: true });
  writeFileSync(join(REPORTS, name), content);
}

const severityRank: Record<string, number> = { "very-high": 0, high: 1, moderate: 2 };
const topPairs = pairFindings.slice(0, 40);

const inventory = {
  generatedAt: new Date().toISOString(),
  totals: {
    documents: docs.length,
    indexable: docs.filter((doc) => doc.indexable).length,
    services: docs.filter((doc) => doc.type === "service").length,
    specialties: docs.filter((doc) => doc.type === "specialty").length,
    guides: docs.filter((doc) => doc.type === "guide").length,
    articles: docs.filter((doc) => doc.type === "article").length,
    staticPages: docs.filter((doc) => doc.type === "static" || doc.type === "home").length,
    legal: docs.filter((doc) => doc.type === "legal").length,
  },
  documents: docs
    .sort((a, b) => a.url.localeCompare(b.url))
    .map((doc) => ({
      url: doc.url,
      type: doc.type,
      title: doc.title,
      description: doc.description,
      canonical: doc.canonical,
      h1: doc.h1,
      primaryKeyword: doc.primaryKeyword,
      secondaryKeywords: doc.secondaryKeywords,
      intent: doc.intent,
      audience: doc.audience,
      wordCount: doc.wordCount,
      indexable: doc.indexable,
      status: doc.status,
      internalLinks: doc.internalLinks,
      sections: doc.sections.map((section) => ({ heading: section.heading, words: words(section.text).length })),
    })),
  sharedPools,
};

write("content-inventory.json", `${JSON.stringify(inventory, null, 2)}\n`);

const similarityReport = {
  generatedAt: new Date().toISOString(),
  method: {
    exact: "normalised text hash",
    nearDuplicate: "Jaccard over 5-word shingles and TF-IDF cosine (mean of both)",
    section: "Jaccard over 6-word section shingles",
    thresholds: THRESHOLDS,
  },
  corpusSize: editorial.length,
  exactDuplicates,
  pairs: topPairs,
  sections: sectionFindings.slice(0, 60),
  specialtyChecks,
  metadata: {
    duplicateTitles: duplicateTitles.map(([value, urls]) => ({ value, urls })),
    duplicateDescriptions: duplicateDescriptions.map(([value, urls]) => ({ value, urls })),
    duplicateH1s: duplicateH1s.map(([value, urls]) => ({ value, urls })),
  },
  keywordConflicts,
  thinPages,
  brokenLinks,
  canonicalIssues,
  liveCrawl: liveResults,
};
write("content-similarity-report.json", `${JSON.stringify(similarityReport, null, 2)}\n`);

const csv = (rows: (string | number)[][]) =>
  rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n") + "\n";

write(
  "keyword-ownership-report.csv",
  csv([
    ["url", "type", "primary_keyword", "intent", "audience", "conflict", "competing_urls", "action"],
    ...docs
      .filter((doc) => doc.indexable)
      .map((doc) => {
        const conflict = keywordConflicts.find((item) => item.urls.includes(doc.url));
        return [
          doc.url,
          doc.type,
          doc.primaryKeyword,
          doc.intent,
          doc.audience,
          conflict ? (conflict.approved ? "approved-exception" : "CONFLICT") : "none",
          conflict ? conflict.urls.filter((url) => url !== doc.url).join(" | ") : "",
          conflict ? "Differentiate intent or reassign keyword (human review required)" : "",
        ];
      }),
  ]),
);

write(
  "seo-metadata-duplicates.csv",
  csv([
    ["field", "value", "url_count", "urls", "severity", "recommended_action"],
    ...duplicateTitles.map(([value, urls]) => ["title", value, urls.length, urls.join(" | "), "high", "Rewrite one title to reflect its unique purpose"]),
    ...duplicateDescriptions.map(([value, urls]) => ["description", value, urls.length, urls.join(" | "), "high", "Write a distinct meta description"]),
    ...duplicateH1s.map(([value, urls]) => ["h1", value, urls.length, urls.join(" | "), "medium", "Vary H1 to match page intent"]),
  ]),
);

/* ---- markdown reports -------------------------------------------- */

const mdInventory = `# Content inventory

Generated ${inventory.generatedAt} · ${inventory.totals.documents} documents (${inventory.totals.indexable} indexable)

| Type | Count |
| --- | --- |
| Services | ${inventory.totals.services} |
| Specialties | ${inventory.totals.specialties} |
| Guides | ${inventory.totals.guides} |
| Articles | ${inventory.totals.articles} |
| Static / home | ${inventory.totals.staticPages} |
| Legal | ${inventory.totals.legal} |

## Documents

| URL | Type | Title | Primary keyword | Intent | Words | Indexable |
| --- | --- | --- | --- | --- | --- | --- |
${inventory.documents
  .map((doc) => `| \`${doc.url}\` | ${doc.type} | ${doc.title.replace(/\|/g, "/")} | ${doc.primaryKeyword} | ${doc.intent} | ${doc.wordCount} | ${doc.indexable ? "yes" : "no"} |`)
  .join("\n")}

## Shared pools (excluded from editorial duplication checks)

| Pool | Items | Used on | Why excluded |
| --- | --- | --- | --- |
${sharedPools.map((pool) => `| ${pool.id} | ${pool.count} | ${pool.usedOn.join(", ")} | Intentionally reused FAQ pool, listed in \`content-exceptions.json\` |`).join("\n")}
`;
write("content-inventory.md", mdInventory);

const mdUniqueness = `# Content uniqueness report

Generated ${similarityReport.generatedAt}
Corpus compared: **${editorial.length} documents** with at least ${THRESHOLDS.minWordsForComparison} words.

## Verdicts

| Check | Finding | Build policy |
| --- | --- | --- |
| Exact duplicate documents | ${exactDuplicates.length} | Build failure unless approved |
| Very high similarity (≥${THRESHOLDS.veryHigh}) | ${pairFindings.filter((p) => p.severity === "very-high").length} | Review warning |
| High similarity (${THRESHOLDS.high}–${THRESHOLDS.veryHigh}) | ${pairFindings.filter((p) => p.severity === "high").length} | Review warning |
| Moderate similarity (${THRESHOLDS.moderate}–${THRESHOLDS.high}) | ${pairFindings.filter((p) => p.severity === "moderate").length} | Report only |
| Repeated section blocks | ${sectionFindings.length} | Review warning |
| Specialty pages flagged as templated | ${specialtyChecks.filter((item) => item.verdict === "template").length} | Build failure |
| Keyword conflicts | ${keywordConflicts.filter((item) => !item.approved).length} | Build failure |
| Duplicate titles | ${duplicateTitles.length} | Build failure |
| Duplicate descriptions | ${duplicateDescriptions.length} | Review warning |
| Duplicate H1s | ${duplicateH1s.length} | Review warning |
| Thin pages | ${thinPages.length} | Report only |
| Broken internal links | ${brokenLinks.length} | Build failure |
| Canonical issues | ${canonicalIssues.length} | Build failure |

## Most similar page pairs

| Page A | Page B | Combined | Jaccard | Cosine | Severity | Approved |
| --- | --- | --- | --- | --- | --- | --- |
${
  topPairs.length
    ? topPairs
        .map((pair) => `| \`${pair.a}\` | \`${pair.b}\` | ${(pair.combined * 100).toFixed(1)}% | ${(pair.jaccard * 100).toFixed(1)}% | ${(pair.cosine * 100).toFixed(1)}% | ${pair.severity} | ${pair.approved ? "yes" : "no"} |`)
        .join("\n")
    : "| — | — | — | — | — | — | — |"
}

## Specialty uniqueness

Similarity is measured **after stripping the specialty name**, so a page that only swaps
"Cath Lab" for "Dermatology" scores near 100% and is flagged as templated.

| Specialty page | Distinctive token ratio | Closest other specialty | Similarity after name strip | Verdict |
| --- | --- | --- | --- | --- |
${specialtyChecks
  .sort((a, b) => b.nearestAfterNameStrip - a.nearestAfterNameStrip)
  .map((item) => `| \`${item.url}\` | ${(item.uniqueTokenRatio * 100).toFixed(0)}% | \`${item.nearestUrl}\` | ${(item.nearestAfterNameStrip * 100).toFixed(1)}% | ${item.verdict} |`)
  .join("\n")}

## Keyword ownership

${
  keywordConflicts.length
    ? `| Keyword | Competing URLs | Same intent | Status |\n| --- | --- | --- | --- |\n${keywordConflicts
        .map((item) => `| ${item.keyword} | ${item.urls.map((url) => `\`${url}\``).join(", ")} | ${item.sameIntent ? "yes" : "no"} | ${item.approved ? "approved exception" : "review required"} |`)
        .join("\n")}`
    : "No two indexable pages claim the same primary keyword."
}

## Thin content review

${
  thinPages.length
    ? thinPages.map((page) => `- \`${page.url}\` (${page.type}) — ${page.words} words, guideline minimum ${page.minimum}`).join("\n")
    : "No page fell below its type-specific word guideline. Word count is only ever a prompt for review, never a quality verdict."
}

## Method and limits

- Similarity is lexical (shingle overlap + TF-IDF). It cannot judge whether two pages answer the same *question* if they use different wording.
- Thresholds are review triggers, not verdicts. A high score is resolved by an editor, never automatically by the tool.
- Nothing in this report deletes, redirects or canonicalises a page. Resolutions are recorded in \`content-exceptions.json\` with an owner and a reason.
`;
write("content-uniqueness-report.md", mdUniqueness);

const mdRegression = `# Content regression report

Generated ${inventory.generatedAt}
Baseline: ${existsSync(BASELINE_FILE) ? "previous snapshot present" : "no baseline yet — this run establishes it"}

## Findings

${
  regressions.length
    ? regressions
        .map((item) => `- **${item.kind}** — \`${item.url}\`: ${item.detail}${approvedLoss.has(item.url) ? " _(approved)_" : ""}`)
        .join("\n")
    : "No regressions detected against the stored baseline."
}

## Policy

- A page losing more than 20% of its words raises a **high** finding.
- Title/description changes and removed sections raise **review** findings so intentional edits are visible.
- Approve intentional changes by adding the URL to \`baselineApprovedLosses\` in
  \`content-exceptions.json\`, then refresh the baseline (below).

Baseline refresh: \`npm run content:audit -- --update-baseline\`
`;
write("content-regression-report.md", mdRegression);

if (process.argv.includes("--update-baseline")) {
  writeFileSync(BASELINE_FILE, `${JSON.stringify(currentSnapshot, null, 2)}\n`);
}

/* ------------------------------------------------------------------ */
/* Console summary + exit code                                         */
/* ------------------------------------------------------------------ */

const blocking: string[] = [];
if (exactDuplicates.length) blocking.push(`${exactDuplicates.length} exact duplicate document(s)`);
if (pairFindings.some((pair) => pair.severity === "very-high" && !pair.approved))
  blocking.push(`${pairFindings.filter((pair) => pair.severity === "very-high" && !pair.approved).length} very-high similarity pair(s) awaiting review`);
if (specialtyChecks.some((item) => item.verdict === "template")) blocking.push("templated specialty page(s)");
if (duplicateTitles.length) blocking.push(`${duplicateTitles.length} duplicate title(s)`);
if (keywordConflicts.some((item) => !item.approved && item.sameIntent)) blocking.push("keyword cannibalisation");
if (brokenLinks.length) blocking.push(`${brokenLinks.length} broken internal link(s)`);
if (canonicalIssues.length) blocking.push(`${canonicalIssues.length} canonical issue(s)`);
if (regressions.some((item) => item.severity === "high" && !approvedLoss.has(item.url))) blocking.push("content-loss regression");
if (liveResults.some((item) => item.status !== 200)) blocking.push("live crawl returned a non-200 response");

console.log("── TruPaid content audit ───────────────────────────────");
console.log(`documents:            ${docs.length} (${inventory.totals.indexable} indexable)`);
console.log(`services/specialties: ${inventory.totals.services} / ${inventory.totals.specialties}`);
console.log(`articles/guides:      ${inventory.totals.articles} / ${inventory.totals.guides}`);
console.log(`exact duplicates:     ${exactDuplicates.length}`);
console.log(`very-high pairs:      ${pairFindings.filter((pair) => pair.severity === "very-high").length}`);
console.log(`high pairs:           ${pairFindings.filter((pair) => pair.severity === "high").length}`);
console.log(`moderate pairs:       ${pairFindings.filter((pair) => pair.severity === "moderate").length}`);
console.log(`repeated sections:    ${sectionFindings.length}`);
console.log(`templated specialty:  ${specialtyChecks.filter((item) => item.verdict === "template").length}`);
console.log(`keyword conflicts:    ${keywordConflicts.filter((item) => !item.approved).length}`);
console.log(`duplicate metadata:   ${duplicateTitles.length} titles, ${duplicateDescriptions.length} descriptions, ${duplicateH1s.length} h1s`);
console.log(`thin pages:           ${thinPages.length}`);
console.log(`broken links:         ${brokenLinks.length}`);
console.log(`regressions:          ${regressions.length}`);
if (liveResults.length) console.log(`live crawl:           ${liveResults.length} pages, ${liveResults.filter((item) => item.status === 200).length} ok`);
console.log("reports:              reports/");
console.log("────────────────────────────────────────────────────────");
if (blocking.length) {
  console.error("BLOCKING:\n" + blocking.map((item) => `  - ${item}`).join("\n"));
  process.exitCode = 1;
} else {
  console.log("No blocking content findings.");
}

}

/* Entry point: crawl when requested, then build every report. */
void (async () => {
  if (LIVE_BASE) await crawlLive(LIVE_BASE.replace(/\/$/, ""));
  await main();
})();
