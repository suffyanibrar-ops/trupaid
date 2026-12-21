import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, MapPin, Phone } from "lucide-react";
import {
  ComplianceGrid,
  CtaBand,
  PageHero,
  SectionHeading,
  StatsBand,
  ValuesGrid,
} from "@/components/sections";
import { Reveal } from "@/components/motion";
import { Icon } from "@/components/icon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/fields";
import { company, images, specialtyGroups } from "@/lib/content";
import { breadcrumbNode, jsonLd, webPageNode,  buildMetadata } from "@/lib/seo";
import { Photo } from "@/components/photo";

export const metadata: Metadata = buildMetadata({
  title: "About TruPaid Billing | Medical Billing & RCM Experts",
  description:
    "Learn about TruPaid Billing, a US-based medical billing and revenue cycle management company delivering accurate RCM, coding and credentialing for healthcare providers.",
  path: "/about",
});

const teamFunctions = [
  {
    title: "Revenue leadership",
    icon: "Briefcase",
    description:
      "Your account is owned by a billing lead with multi-specialty experience who is accountable for clean claim rate, A/R and reporting accuracy.",
  },
  {
    title: "Coding support",
    icon: "FileCheck2",
    description:
      "Coding support can be scoped to documentation review and payer-specific workflows; confirm qualifications and scope with our team.",
  },
  {
    title: "A/R & denials workflows",
    icon: "PhoneCall",
    description:
      "A/R and denial workflows can be reviewed and scoped to your existing team and payer requirements.",
  },
  {
    title: "Credentialing",
    icon: "BadgeCheck",
    description:
      "Credentialing and payer-enrollment support can be discussed during an initial consultation.",
  },
  {
    title: "Patient helpdesk",
    icon: "Headset",
    description:
      "Callback requests can be routed to the appropriate provider billing office. Online account lookup and payments are not currently available.",
  },
  {
    title: "Compliance & QA",
    icon: "ShieldCheck",
    description:
      "We discuss required safeguards, access and written procedures before any protected information is shared.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About TruPaid"
        title={
          <>
            Revenue integrity is a discipline, <span className="text-serif-accent text-evergreen">not a promise.</span>
          </>
        }
        description="We are a medical billing and RCM company serving healthcare providers across the United States. Our mission is to simplify the financial side of healthcare through reliable billing, efficient workflows and personalized support."
        breadcrumbs={[{ label: "About", href: "/about" }]}
        actions={
          <>
            <Button asChild size="lg">
              <Link href="/request-billing-review">
                Request a Billing Review <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/contact">Contact our team</Link>
            </Button>
          </>
        }
        aside={
          <div className="rounded-2xl border border-line bg-paper p-5 shadow-soft">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-full bg-mint text-pine">
                <MapPin className="size-4" />
              </span>
              <div>
                <p className="text-[0.66rem] font-bold uppercase tracking-[0.14em] text-faint">Head office</p>
                <p className="text-[0.85rem] font-semibold text-heading">
                  {company.address.city}, {company.address.state}
                </p>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              {[
                { value: "U.S.", label: "Service coverage" },
                { value: String(specialtyGroups.length), label: "Specialty programs" },
                { value: "48–72h", label: "Typical onboarding start" },
                { value: "Your EHR", label: "Systems we work in" },
              ].map((stat) => (
                <div key={stat.label} className="rounded-xl border border-line bg-cream/60 p-3">
                  <p className="font-display text-[1.05rem] font-semibold text-heading">{stat.value}</p>
                  <p className="mt-0.5 text-[0.68rem] text-faint">{stat.label}</p>
                </div>
              ))}
            </div>
            <a
              href={`tel:${company.phoneHref}`}
              className="mt-4 flex items-center justify-center gap-2 rounded-full border border-line py-2.5 text-[0.82rem] font-semibold text-heading hover:border-evergreen/40"
            >
              <Phone className="size-3.5" /> <span className="num">{company.phone}</span>
            </a>
          </div>
        }
      />

      {/* mission / vision */}
      <section className="section-air">
        <div className="shell grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <SectionHeading
              eyebrow="Mission & vision"
              title={
                <>
                  Built to make healthcare finance <span className="text-serif-accent text-evergreen">predictable.</span>
                </>
              }
              description="Our mission is to deliver accurate, compliant and transparent revenue cycle services that maximize profitability and reduce administrative stress for healthcare providers."
            />
            <div className="mt-6 space-y-4 text-[0.95rem] leading-relaxed text-muted">
              <Reveal>
                <p>
                  Our vision is to be a leading RCM partner known for integrity, efficiency and exceptional
                  customer service. That means investing in people who understand both the clinical and
                  financial sides of a practice — and being honest when a process needs to change.
                </p>
              </Reveal>
              <Reveal delay={0.05}>
                <p>
                  We work with solo providers, independent groups and multi-location practices. Whatever the
                  size, the operating principle is the same: clean claims the first time, documented follow-up
                  on every dollar, and reporting leadership can actually use.
                </p>
              </Reveal>
            </div>
            <Reveal delay={0.1}>
              <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-[0.82rem] font-medium text-muted">
                {["Integrity in every action", "Provider-first support", "Compliance by design", "Continuous improvement"].map(
                  (item) => (
                    <span key={item} className="flex items-center gap-1.5">
                      <Check className="size-3.5 text-emerald" strokeWidth={3} /> {item}
                    </span>
                  ),
                )}
              </div>
            </Reveal>
          </div>
          <Reveal delay={0.1}>
            <div className="relative">
              <div className="overflow-hidden rounded-[1.6rem] border border-line shadow-soft">
                <Photo
                  src={images.consultation}
                  alt="Healthcare provider reviewing patient billing details with a colleague"
                  className="h-[320px] w-full object-cover sm:h-[400px]"
                  loading="lazy"
                />
              </div>
              <div className="relative z-10 mx-3 -mt-4 max-w-none rounded-2xl border border-line bg-paper p-4 shadow-soft sm:absolute sm:-bottom-5 sm:-left-6 sm:mx-0 sm:mt-0 sm:max-w-[240px] sm:shadow-lift">
                <Badge tone="mint">Our promise</Badge>
                <p className="mt-2 text-[0.82rem] font-medium leading-snug text-heading">
                  &ldquo;If we cannot explain a number in your report, we have not finished our job.&rdquo;
                </p>
                <p className="mt-2 text-[0.68rem] text-faint">TruPaid revenue leadership</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* stats dark */}
      <section className="relative overflow-hidden mesh-dark py-14">
        <div aria-hidden className="absolute inset-0 dot-grid opacity-20" />
        <div className="shell relative">
          <SectionHeading
            eyebrow="By the numbers"
            title={<span className="text-on-dark">Performance you can hold us to.</span>}
            description="These are the operating targets our team reviews weekly. Every client receives the same reporting, regardless of practice size."
            invert
          />
          <div className="mt-8">
            <StatsBand invert />
          </div>
          <p className="mt-6 text-[0.68rem] text-on-dark/60">
            Figures reflect TruPaid client averages as of Q1 2026. Individual results depend on specialty, payer
            mix, documentation quality and historical A/R.
          </p>
        </div>
      </section>

      {/* values */}
      <section className="section-air">
        <div className="shell">
          <SectionHeading
            eyebrow="Our values"
            title="Excellence in action."
            description="Our values reflect our commitment to integrity, accuracy and exceptional service. We prioritize trust, accountability and continuous improvement so revenue cycle results hold up over time."
            align="center"
          />
          <div className="mt-10">
            <ValuesGrid />
          </div>
        </div>
      </section>

      {/* team */}
      <section className="border-y border-line mesh-soft py-16 sm:py-20">
        <div className="shell">
          <SectionHeading
            eyebrow="The team behind your revenue"
            title="Specialists, not a shared call queue."
            description="Your account is staffed by named people with defined ownership. You always know who to contact and who is accountable for what."
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {teamFunctions.map((item, index) => (
              <Reveal key={item.title} delay={index * 0.05}>
                <div className="h-full rounded-2xl border border-line bg-paper p-5">
                  <span className="grid size-10 place-items-center rounded-xl bg-mint/60 text-pine">
                    <Icon name={item.icon} className="size-4.5" strokeWidth={1.8} />
                  </span>
                  <h3 className="mt-4 text-[0.98rem] font-semibold text-heading">{item.title}</h3>
                  <p className="mt-1.5 text-[0.84rem] leading-relaxed text-muted">{item.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* compliance */}
      <section className="section-air">
        <div className="shell">
          <SectionHeading
            eyebrow="Compliance & security"
            title="Protection that matches the sensitivity of patient data."
            description="TruPaid says it will sign a business associate agreement before PHI access. Confirm specific safeguards, access permissions, monitoring and other controls for the proposed engagement before sharing records."
          />
          <div className="mt-8">
            <ComplianceGrid />
          </div>
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd([
          webPageNode({
            path: "/about",
            name: "About TruPaid Billing",
            description:
              "TruPaid Billing is a US medical billing and revenue cycle management company. Mission, values, how accounts are staffed and our compliance posture.",
            type: "AboutPage",
          }),
          breadcrumbNode([
            { name: "Home", path: "/" },
            { name: "About", path: "/about" },
          ]),
        ])}
      />

      <CtaBand
        title="Let's build a stronger financial foundation for your practice."
        description="Start with a conversation about your practice and priorities. Any review scope, requested information and deliverables are confirmed before patient data is shared."
      />
    </>
  );
}
