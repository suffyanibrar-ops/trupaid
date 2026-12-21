import type { MetadataRoute } from "next";
import { services, specialtyGroups } from "@/lib/content";
import { getPublishedArticles } from "@/lib/articles";
import { CONTENT_DATES } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = "https://trupaidbilling.com";
  // <lastmod> reflects the last meaningful content change, not the request time.
  const coreUpdated = new Date(CONTENT_DATES.coreContent);
  const articleUpdated = new Date(CONTENT_DATES.articles);

  const staticRoutes = [
    "",
    "/about",
    "/services",
    "/specialties",
    "/how-it-works",
    "/pricing",
    "/why-trupaid",
    "/switching-to-trupaid",
    "/case-studies",
    "/integrations",
    "/security",
    "/locations",
    "/resources",
    "/guides",
    "/provider-resources",
    "/blog",
    "/faq",
    "/contact",
    "/request-billing-review",
    "/request-consultation",
    "/roi-calculator",
    "/patient-helpdesk",
    "/sitemap",
    "/privacy-policy",
    "/terms-of-service",
    "/hipaa-privacy",
    "/accessibility-statement",
  ].map((route) => ({
    url: `${base}${route || "/"}`,
    lastModified: coreUpdated,
    changeFrequency: "monthly" as const,
    priority: route === "" ? 1 : 0.8,
  }));

  const serviceRoutes = services.map((service) => ({
    url: `${base}/services/${service.slug}`,
    lastModified: coreUpdated,
    changeFrequency: "monthly" as const,
    priority: 0.75,
  }));

  const specialtyRoutes = specialtyGroups.map((specialty) => ({
    url: `${base}/specialties/${specialty.slug}`,
    lastModified: coreUpdated,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  let articleRoutes: MetadataRoute.Sitemap = [];
  try {
    const articles = await getPublishedArticles();
    articleRoutes = articles.map((article) => ({
      url: `${base}/blog/${article.slug}`,
      lastModified: articleUpdated,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    }));
  } catch {
    articleRoutes = [];
  }

  return [
    ...staticRoutes,
    ...serviceRoutes,
    ...specialtyRoutes,
    ...articleRoutes,
  ];
}
