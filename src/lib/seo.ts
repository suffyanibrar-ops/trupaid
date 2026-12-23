import type { Metadata } from "next";
import { businessFacts } from "@/lib/business-facts";

/**
 * SEO constants and JSON-LD builders — the single place search-facing values are
 * defined. Every claim here must be verified in `business-facts.ts`; nothing is
 * invented (no ratings, review counts, awards, client numbers or prices).
 */
export const SITE_URL = businessFacts.website;
export const SITE_NAME = businessFacts.brandName;

/** Stable entity identifiers so the graph resolves across pages. */
export const IDS = {
  organization: `${SITE_URL}/#organization`,
  website: `${SITE_URL}/#website`,
  localBusiness: `${SITE_URL}/#localbusiness`,
  logo: `${SITE_URL}/brand/logo-dark.png`,
} as const;

/** Verified static-content revision date used for `<lastmod>`; CMS dates come from stored `updatedAt`. */
export const CONTENT_DATES = {
  coreContent: "2026-12-21",
} as const;

export function absoluteUrl(path: string): string {
  if (!path) return SITE_URL;
  if (path.startsWith("http")) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Canonical-safe path: strips query strings, fragments and trailing slashes. */
export function canonicalPath(path: string): string {
  const [withoutHash] = path.split("#");
  const [clean] = withoutHash.split("?");
  if (clean === "/" || clean === "") return "/";
  return clean.replace(/\/+$/, "");
}

type MetaInput = {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  image?: string;
  imageAlt?: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  noindex?: boolean;
};

/**
 * Builds page metadata with a consistent canonical, Open Graph and Twitter card.
 * Titles are passed through as-is so pages keep their own (already unique) titles;
 * descriptions must be unique — enforced by `scripts/seo-audit.ts`.
 */
export function buildMetadata({
  title,
  description,
  path,
  keywords,
  image = "/og-trupaid.jpg",
  imageAlt = "TruPaid Billing — medical billing and revenue cycle management",
  type = "website",
  publishedTime,
  modifiedTime,
  noindex = false,
}: MetaInput): Metadata {
  const canonical = canonicalPath(path);
  const url = absoluteUrl(canonical);

  /**
   * Preview deployments (Vercel preview / development) must never compete with the
   * production domain in search. Canonicals already point at production; this adds a
   * belt-and-braces noindex so a preview URL cannot be indexed at all.
   * Production is detected as VERCEL_ENV === "production" (or a non-Vercel build).
   */
  const isPreview =
    process.env.ROBOTS_NOINDEX === "1" ||
    process.env.VERCEL_ENV === "preview" ||
    process.env.VERCEL_ENV === "development" ||
    (process.env.NODE_ENV === "development" && process.env.VERCEL !== "1");
  const blockIndexing = noindex || isPreview;

  const pageTitle = title.endsWith(" | TruPaid Billing") ? title : `${title} | TruPaid Billing`;

  return {
    // `absolute` prevents Next's root title template from duplicating the brand
    // suffix on nested routes. One canonical brand suffix is applied here.
    title: { absolute: pageTitle },
    description,
    ...(keywords?.length ? { keywords } : {}),
    alternates: { canonical },
    robots: blockIndexing
      ? { index: false, follow: false, nocache: true }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        },
    openGraph: {
      type,
      locale: "en_US",
      url,
      siteName: SITE_NAME,
      title,
      description,
      images: [{ url: absoluteUrl(image), width: 1200, height: 630, alt: imageAlt }],
      ...(type === "article" ? { publishedTime, modifiedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [absoluteUrl(image)],
    },
  };
}

/* ------------------------------------------------------------------ */
/* JSON-LD graph                                                       */
/* ------------------------------------------------------------------ */

const organizationRef = { "@id": IDS.organization } as const;

export const organizationNode = () => ({
  "@type": "Organization",
  "@id": IDS.organization,
  name: businessFacts.legalName,
  alternateName: [businessFacts.brandName, businessFacts.shortName],
  url: SITE_URL,
  logo: { "@type": "ImageObject", url: IDS.logo, width: 1523, height: 368 },
  email: businessFacts.contact.salesEmail,
  telephone: businessFacts.contact.primaryPhone,
  address: {
    "@type": "PostalAddress",
    streetAddress: businessFacts.contact.address.line1,
    addressLocality: businessFacts.contact.address.city,
    addressRegion: businessFacts.contact.address.state,
    postalCode: businessFacts.contact.address.zip,
    addressCountry: "US",
  },
  areaServed: { "@type": "Country", name: "United States" },
  contactPoint: [
    {
      "@type": "ContactPoint",
      contactType: "sales",
      telephone: businessFacts.contact.primaryPhone,
      email: businessFacts.contact.salesEmail,
      areaServed: "US",
      availableLanguage: ["en-US"],
    },
  ],
  // `sameAs` is intentionally omitted: the social links published on the site are
  // generic platform URLs. Add only verified official profile URLs.
});

export const websiteNode = () => ({
  "@type": "WebSite",
  "@id": IDS.website,
  url: SITE_URL,
  name: businessFacts.brandName,
  inLanguage: "en-US",
  publisher: organizationRef,
});

/**
 * ProfessionalService (a LocalBusiness subtype) for the published West Hartford
 * office. Asserted facts only: the address, phone and email in business-facts.ts.
 * No unconfirmed opening hours, ratings, reviews or price range are emitted.
 */
export const localBusinessNode = () => ({
  "@type": "ProfessionalService",
  "@id": IDS.localBusiness,
  name: businessFacts.brandName,
  url: SITE_URL,
  image: absoluteUrl("/og-trupaid.jpg"),
  logo: IDS.logo,
  telephone: businessFacts.contact.primaryPhone,
  email: businessFacts.contact.salesEmail,
  parentOrganization: organizationRef,
  address: {
    "@type": "PostalAddress",
    streetAddress: businessFacts.contact.address.line1,
    addressLocality: businessFacts.contact.address.city,
    addressRegion: businessFacts.contact.address.state,
    postalCode: businessFacts.contact.address.zip,
    addressCountry: "US",
  },
  areaServed: { "@type": "Country", name: "United States" },
  knowsAbout: [
    "Medical billing",
    "Revenue cycle management",
    "Medical coding",
    "Denial management",
    "Accounts receivable management",
    "Provider credentialing",
    "Prior authorization",
  ],
});

export const breadcrumbNode = (crumbs: { name: string; path: string }[]) => ({
  "@type": "BreadcrumbList",
  "@id": `${absoluteUrl(canonicalPath(crumbs[crumbs.length - 1]?.path ?? "/"))}#breadcrumb`,
  itemListElement: crumbs.map((crumb, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: crumb.name,
    item: absoluteUrl(canonicalPath(crumb.path)),
  })),
});

export const serviceNode = (input: {
  slug: string;
  name: string;
  serviceType: string;
  description: string;
}) => ({
  "@type": "Service",
  "@id": `${absoluteUrl(`/services/${input.slug}`)}#service`,
  name: input.name,
  serviceType: input.serviceType,
  description: input.description,
  url: absoluteUrl(`/services/${input.slug}`),
  provider: organizationRef,
  areaServed: { "@type": "Country", name: "United States" },
  audience: { "@type": "BusinessAudience", name: "U.S. healthcare providers and medical practices" },
});

/** Service node for any path (service pages, specialty programmes, one-off offerings). */
export const serviceNodeAt = (input: {
  path: string;
  name: string;
  serviceType: string;
  description: string;
}) => ({
  "@type": "Service",
  "@id": `${absoluteUrl(canonicalPath(input.path))}#service`,
  name: input.name,
  serviceType: input.serviceType,
  description: input.description,
  url: absoluteUrl(canonicalPath(input.path)),
  provider: organizationRef,
  areaServed: { "@type": "Country", name: "United States" },
  audience: { "@type": "BusinessAudience", name: "U.S. healthcare providers and medical practices" },
});

export const faqNode = (items: { q: string; a: string }[], path: string) => ({
  "@type": "FAQPage",
  "@id": `${absoluteUrl(canonicalPath(path))}#faq`,
  mainEntity: items.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
});

export const webPageNode = (input: {
  path: string;
  name: string;
  description: string;
  type?: "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage";
}) => ({
  "@type": input.type ?? "WebPage",
  "@id": `${absoluteUrl(canonicalPath(input.path))}#webpage`,
  url: absoluteUrl(canonicalPath(input.path)),
  name: input.name,
  description: input.description,
  isPartOf: { "@id": IDS.website },
  about: { "@id": IDS.organization },
  inLanguage: "en-US",
});

export const articleNode = (input: {
  slug: string;
  headline: string;
  description: string;
  datePublished: string;
  dateModified?: string;
  image: string;
  authorName: string;
  section?: string;
}) => ({
  "@type": "BlogPosting",
  "@id": `${absoluteUrl(`/blog/${input.slug}`)}#article`,
  headline: input.headline,
  description: input.description,
  datePublished: input.datePublished,
  dateModified: input.dateModified ?? input.datePublished,
  image: [absoluteUrl(input.image)],
  author: { "@type": "Organization", name: input.authorName, url: SITE_URL },
  publisher: organizationRef,
  isPartOf: { "@id": IDS.website },
  mainEntityOfPage: { "@type": "WebPage", "@id": absoluteUrl(`/blog/${input.slug}`) },
  ...(input.section ? { articleSection: input.section } : {}),
  inLanguage: "en-US",
});

export const itemListNode = (input: { path: string; name: string; items: { name: string; path: string }[] }) => ({
  "@type": "ItemList",
  "@id": `${absoluteUrl(canonicalPath(input.path))}#list`,
  name: input.name,
  url: absoluteUrl(canonicalPath(input.path)),
  numberOfItems: input.items.length,
  itemListElement: input.items.map((item, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: item.name,
    url: absoluteUrl(item.path),
  })),
});

/** Serialises a graph for a <script type="application/ld+json"> block. */
export function jsonLd(graph: unknown[]) {
  return { __html: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }) };
}
