import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Compass } from "lucide-react";
import { Reveal } from "@/components/motion";
import { CtaBand, PageHero } from "@/components/sections";
import { EditorialVisual } from "@/components/editorial-visual";
import { getPublishedArticles } from "@/lib/articles";
import { caseStudies } from "@/lib/company";
import { company, services, specialtyGroups } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "Sitemap — Every Page on This Website",
  description:
    "A complete index of TruPaid Billing pages: services, specialties, reporting and measurement, pricing, patient helpdesk and resources.",
  path: "/sitemap",
});

export default async function HtmlSitemapPage() {
  const articles = await getPublishedArticles();

  const groups: { title: string; note: string; links: { label: string; href: string }[] }[] = [
    {
      title: "Core pages",
      note: "Start with who we are and how we work.",
      links: [
        { label: "Home", href: "/" },
        { label: "About TruPaid", href: "/about" },
        { label: "Our process", href: "/how-it-works" },
        { label: "Why TruPaid", href: "/why-trupaid" },
        { label: "Switching to TruPaid", href: "/switching-to-trupaid" },
        { label: "Pricing", href: "/pricing" },
        { label: "Reporting & measurement", href: "/case-studies" },
        { label: "Technology & EHR compatibility", href: "/integrations" },
        { label: "Security & compliance", href: "/security" },
        { label: "Locations", href: "/locations" },
        { label: "Contact", href: "/contact" },
        { label: "Request a Consultation", href: "/request-consultation" },
        { label: "Request a Billing Review", href: "/request-billing-review" },
      ],
    },
    {
      title: "Services",
      note: "Use one service or hand us the whole revenue cycle.",
      links: [
        { label: "All services", href: "/services" },
        ...services.map((service) => ({ label: service.shortTitle, href: `/services/${service.slug}` })),
      ],
    },
    {
      title: "Specialties",
      note: `${specialtyGroups.length} specialty programs, each with its own coding rules and payer behaviour.`,
      links: [
        { label: "All specialties", href: "/specialties" },
        ...specialtyGroups.map((specialty) => ({
          label: specialty.name,
          href: `/specialties/${specialty.slug}`,
        })),
      ],
    },
    {
      title: "Tools & resources",
      note: "Free tools, answers and the insight library.",
      links: [
        { label: "Resource hub", href: "/resources" },
        { label: "Medical billing guides", href: "/guides" },
        { label: "Provider resources & glossary", href: "/provider-resources" },
        { label: "Revenue leak calculator", href: "/roi-calculator" },
        { label: "Insights & blog", href: "/blog" },
        { label: "FAQ for providers & patients", href: "/faq" },
        { label: "Patient help center", href: "/patient-helpdesk" },
      ],
    },
    {
      title: "Reporting & measurement",
      note: "The measurement framework and reporting approach; client outcomes are published only with permission.",
      links: [{ label: "How we measure performance", href: "/case-studies" }],
    },
    {
      title: "Insights & articles",
      note: "Practical playbooks from the revenue desk.",
      links: articles.map((article) => ({ label: article.title, href: `/blog/${article.slug}` })),
    },
    {
      title: "Legal & patient information",
      note: "How we handle privacy, terms and patient data.",
      links: [
        { label: "Privacy policy", href: "/privacy-policy" },
        { label: "Terms of service", href: "/terms-of-service" },
        { label: "HIPAA privacy information", href: "/hipaa-privacy" },
        { label: "Accessibility statement", href: "/accessibility-statement" },
        { label: "Patient billing help", href: "/patient-helpdesk" },
      ],
    },
  ];

  return (
    <>
      <PageHero
        eyebrow="Sitemap"
        title={
          <>
            Everything on this site, <span className="text-evergreen">in one place.</span>
          </>
        }
        description="A full index of pages for healthcare providers, patients, and anyone evaluating TruPaid as a billing partner."
        breadcrumbs={[{ label: "Sitemap", href: "/sitemap" }]}
        aside={
          <div className="rounded-2xl border border-line bg-paper p-5 shadow-soft">
            <div className="flex items-center gap-2">
              <span className="grid size-9 place-items-center rounded-lg bg-mint/60 text-pine">
                <Compass className="size-4" />
              </span>
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-faint">
                {groups.reduce((total, group) => total + group.links.length, 0)} pages
              </p>
            </div>
            <p className="mt-3 text-[0.84rem] leading-relaxed text-muted">
              Looking for something specific? Call{" "}
              <a href={`tel:${company.phoneHref}`} className="num font-semibold text-evergreen">
                {company.phone}
              </a>{" "}
              or email{" "}
              <a href={`mailto:${company.email}`} className="font-semibold text-evergreen">
                {company.email}
              </a>
              .
            </p>
          </div>
        }
      />

      <section className="section-air pb-0">
        <div className="shell">
          <EditorialVisual src="/images/charts-desk.jpg" alt="Desk with charts and planning notes" eyebrow="Find your next step" title="A clear route through every part of the site." description="Browse the service, specialty, patient and resource paths from one organized index." />
        </div>
      </section>

      <section className="section-air">
        <div className="shell grid gap-6 lg:grid-cols-2">
          {groups.map((group, index) => (
            <Reveal key={group.title} delay={(index % 2) * 0.04}>
              <div className="h-full rounded-2xl border border-line bg-paper p-6">
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="font-display text-[1.15rem] font-semibold tracking-[-0.02em] text-heading">
                    {group.title}
                  </h2>
                  <span className="num shrink-0 text-[0.7rem] font-semibold text-faint">
                    {group.links.length}
                  </span>
                </div>
                <p className="mt-1 text-[0.8rem] leading-relaxed text-faint">{group.note}</p>
                <ul className="mt-4 grid gap-x-6 gap-y-1 sm:grid-cols-2">
                  {group.links.map((link) => (
                    <li key={link.href + link.label}>
                      <Link
                        href={link.href}
                        className="group flex items-start justify-between gap-2 rounded-lg px-2 py-1.5 text-[0.84rem] text-muted transition-colors hover:bg-sage hover:text-evergreen"
                      >
                        <span className="leading-snug">{link.label}</span>
                        <ArrowUpRight className="mt-0.5 size-3 shrink-0 text-heading/20 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-evergreen" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
        <div className="shell mt-6">
          <p className="text-[0.74rem] leading-relaxed text-faint">
            Machine-readable sitemap for search engines:{" "}
            <a href="/sitemap.xml" className="font-semibold text-evergreen underline-offset-2 hover:underline">
              /sitemap.xml
            </a>
            . Crawl rules:{" "}
            <a href="/robots.txt" className="font-semibold text-evergreen underline-offset-2 hover:underline">
              /robots.txt
            </a>
            .
          </p>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
