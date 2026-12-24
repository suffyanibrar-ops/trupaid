import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, Calculator, FileText, HelpCircle, MessageCircle, Newspaper } from "lucide-react";
import { Reveal } from "@/components/motion";
import { CtaBand, PageHero, SectionHeading } from "@/components/sections";
import { Button } from "@/components/ui/button";
import { getPublishedArticles } from "@/lib/articles";
import { services, specialtyGroups } from "@/lib/content";
import { formatDate } from "@/lib/utils";
import { buildMetadata } from "@/lib/seo";
import { ImageBand } from "@/components/image-band";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "Provider Resources — Guides, FAQs & Tools",
  description:
    "TruPaid Billing resource hub for healthcare providers: medical billing guides, RCM glossary, FAQs, revenue leak calculator, onboarding checklist and the insights blog.",
  path: "/resources",
});

const tools = [
  {
    title: "Revenue leak calculator",
    text: "Model what preventable denials and slow A/R could be costing your practice, with the assumptions stated openly.",
    href: "/roi-calculator",
    icon: Calculator,
    cta: "Open the calculator",
  },
  {
    title: "Medical billing guides",
    text: "Short, practical guides on RCM basics, the revenue cycle, denial reasons and credentialing.",
    href: "/guides",
    icon: BookOpen,
    cta: "Read the guides",
  },
  {
    title: "Provider resources & glossary",
    text: "Onboarding checklist, terms you will hear from any billing partner, and what to ask before you switch.",
    href: "/provider-resources",
    icon: FileText,
    cta: "Browse resources",
  },
  {
    title: "FAQs",
    text: "Onboarding, specialties, systems, contracts, security — and separate answers for patients.",
    href: "/faq",
    icon: HelpCircle,
    cta: "Read the FAQs",
  },
  {
    title: "Service receptionist",
    text: "Ask general questions about TruPaid services or view configured business appointment options. Do not share patient or health information.",
    href: "/receptionist",
    icon: MessageCircle,
    cta: "Ask a service question",
  },
];

export default async function ResourcesPage() {
  const articles = await getPublishedArticles();

  return (
    <>
      <PageHero
        eyebrow="Resources"
        title={
          <>
            Useful information, <span className="text-evergreen">before you talk to anyone.</span>
          </>
        }
        description="A billing partner should be able to explain revenue cycle mechanics plainly. This hub collects the guides, tools and answers we would give you on a first call."
        breadcrumbs={[{ label: "Resources", href: "/resources" }]}
        actions={
          <>
            <Button asChild size="lg">
              <Link href="/request-billing-review">
                Request a Billing Review <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/blog">Insights &amp; blog</Link>
            </Button>
          </>
        }
        aside={
          <div className="rounded-2xl border border-line bg-paper p-5 shadow-soft">
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-faint">
              For patients
            </p>
            <p className="mt-2 text-[0.86rem] leading-relaxed text-muted">
              If you received a bill and have a question about it, the patient help center is the right place
              to start — not the provider resources below.
            </p>
            <Link
              href="/patient-helpdesk"
              className="mt-3 inline-flex items-center gap-1.5 text-[0.8rem] font-semibold text-evergreen"
            >
              Patient help center <ArrowRight className="size-3.5" />
            </Link>
          </div>
        }
      />

      <section className="section-air">
        <div className="shell">
          <SectionHeading
            eyebrow="Tools & guides"
            title="Start with what you need."
            description="No email required for the calculator. Guides and FAQs are written for practice owners, administrators and billing managers."
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {tools.map((tool, index) => (
              <Reveal key={tool.href} delay={(index % 2) * 0.05}>
                <Link
                  href={tool.href}
                  className="group flex h-full flex-col rounded-2xl border border-line bg-paper p-6 transition-all hover:-translate-y-0.5 hover:border-evergreen/30 hover:shadow-soft"
                >
                  <span className="grid size-10 place-items-center rounded-xl bg-mint/60 text-pine transition-colors group-hover:bg-evergreen group-hover:text-paper">
                    <tool.icon className="size-4.5" />
                  </span>
                  <h2 className="mt-4 text-[1.02rem] font-semibold text-heading group-hover:text-evergreen">
                    {tool.title}
                  </h2>
                  <p className="mt-1.5 flex-1 text-[0.85rem] leading-relaxed text-muted">{tool.text}</p>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-[0.72rem] font-bold uppercase tracking-[0.1em] text-evergreen">
                    {tool.cta} <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-air border-y border-line mesh-soft">
        <div className="shell">
          <SectionHeading
            eyebrow="Latest insights"
            title="From the revenue desk."
            description="Practical articles on denial prevention, A/R, coding and credentialing — written for practices, not for search engines."
            action={
              <Button asChild variant="secondary">
                <Link href="/blog">
                  All insights <ArrowRight className="size-4" />
                </Link>
              </Button>
            }
          />
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {articles.slice(0, 3).map((post, index) => (
              <Reveal key={post.slug} delay={index * 0.05}>
                <Link
                  href={`/blog/${post.slug}`}
                  className="group flex h-full flex-col rounded-2xl border border-line bg-paper p-5 transition-all hover:-translate-y-0.5 hover:border-evergreen/30 hover:shadow-soft"
                >
                  <span className="text-[0.62rem] font-bold uppercase tracking-[0.1em] text-evergreen">
                    {post.category}
                  </span>
                  <h3 className="mt-2 text-[0.98rem] font-semibold leading-snug text-heading group-hover:text-evergreen">
                    {post.title}
                  </h3>
                  <p className="mt-2 flex-1 text-[0.82rem] leading-relaxed text-muted">{post.excerpt}</p>
                  <span className="mt-3 text-[0.68rem] text-faint">
                    {formatDate(post.date)} · {post.readTime}
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-air">
        <div className="shell">
          <SectionHeading
            eyebrow="Browse by topic"
            title="Services and specialties, explained."
            description="If you would rather read about the specific work than general guides, start here."
            align="center"
          />
          <div className="mx-auto mt-9 grid max-w-5xl gap-8 sm:grid-cols-2">
            <div>
              <p className="flex items-center gap-2 text-[0.66rem] font-bold uppercase tracking-[0.14em] text-faint">
                <Newspaper className="size-3.5" /> Services
              </p>
              <ul className="mt-3 space-y-1.5">
                {services.slice(0, 8).map((service) => (
                  <li key={service.slug}>
                    <Link
                      href={`/services/${service.slug}`}
                      className="group flex items-start justify-between gap-2 rounded-lg px-2 py-1.5 text-[0.84rem] text-muted transition-colors hover:bg-sage hover:text-evergreen"
                    >
                      {service.shortTitle}
                      <ArrowUpRight className="mt-0.5 size-3 shrink-0 text-heading/20 group-hover:text-evergreen" />
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/services" className="link-underline px-2 text-[0.8rem]">
                    All services <ArrowRight className="size-3" />
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <p className="flex items-center gap-2 text-[0.66rem] font-bold uppercase tracking-[0.14em] text-faint">
                <FileText className="size-3.5" /> Specialties
              </p>
              <ul className="mt-3 space-y-1.5">
                {specialtyGroups.slice(0, 8).map((specialty) => (
                  <li key={specialty.slug}>
                    <Link
                      href={`/specialties/${specialty.slug}`}
                      className="group flex items-start justify-between gap-2 rounded-lg px-2 py-1.5 text-[0.84rem] text-muted transition-colors hover:bg-sage hover:text-evergreen"
                    >
                      {specialty.name}
                      <ArrowUpRight className="mt-0.5 size-3 shrink-0 text-heading/20 group-hover:text-evergreen" />
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/specialties" className="link-underline px-2 text-[0.8rem]">
                    All {specialtyGroups.length} specialties <ArrowRight className="size-3" />
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-4">
        <div className="shell">
          <Reveal>
            <ImageBand
              src="/images/trupaid-technology.jpg"
              alt="Revenue cycle team working through documents together"
              eyebrow="For practice administrators"
              icon="ListChecks"
              title="Read first, talk later — the choice is yours"
              caption="Everything here is free to use without a call. If you would rather have a specialist review your numbers, start with the billing review."
              chips={["No email required", "Free tools", "No obligation"]}
              href="/request-billing-review"
              hrefLabel="Request a Billing Review"
            />
          </Reveal>
        </div>
      </section>

      <CtaBand
        title="Still have a question we have not answered?"
        description="Ask us directly. A revenue specialist — not a chatbot — will read it and respond."
        primaryLabel="Request a Consultation"
        primaryHref="/request-consultation"
      />
    </>
  );
}
