import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen } from "lucide-react";
import { Reveal } from "@/components/motion";
import { CtaBand, PageHero, SectionHeading } from "@/components/sections";
import { Button } from "@/components/ui/button";
import { services, specialtyGroups } from "@/lib/content";
import { guides } from "@/lib/guides";
import { buildMetadata } from "@/lib/seo";
import { ImageBand } from "@/components/image-band";

export const metadata: Metadata = buildMetadata({
  title: "Medical Billing Guides for Healthcare Providers",
  description:
    "Plain-language guides to medical billing and revenue cycle management: how the revenue cycle works, why claims are denied, what A/R metrics mean, credentialing basics and how to evaluate a billing partner.",
  path: "/guides",
});

export default function GuidesPage() {
  return (
    <>
      <PageHero
        eyebrow="Medical billing guides"
        title={
          <>
            Revenue cycle mechanics, <span className="text-evergreen">explained plainly.</span>
          </>
        }
        description="Six guides covering how the revenue cycle works, why claims are denied, what A/R metrics mean, credentialing basics and how to evaluate a billing partner. Written for practice owners, administrators and billing managers."
        breadcrumbs={[{ label: "Resources", href: "/resources" }, { label: "Guides", href: "/guides" }]}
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
            <div className="flex items-center gap-2">
              <span className="grid size-9 place-items-center rounded-lg bg-mint/60 text-pine">
                <BookOpen className="size-4" />
              </span>
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-faint">
                How to use these
              </p>
            </div>
            <p className="mt-3 text-[0.84rem] leading-relaxed text-muted">
              Each guide links to the service or specialty page that covers the work in more detail. If you
              want the short version, the{" "}
              <Link
                href="/provider-resources"
                className="font-semibold text-evergreen underline-offset-2 hover:underline"
              >
                glossary and checklists
              </Link>{" "}
              are faster.
            </p>
            <p className="mt-3 text-[0.74rem] leading-relaxed text-faint">
              These guides are general information for healthcare administrators. They are not coding,
              billing or legal advice for a specific claim or payer contract.
            </p>
          </div>
        }
      />

      <section className="section-air">
        <div className="shell space-y-6">
          {/* Source transparency: where to verify the regulatory and coding facts referenced above. */}
          <div className="rounded-2xl border border-line bg-paper p-5">
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-evergreen">
              Where to verify this
            </p>
            <p className="mt-2 max-w-3xl text-[0.84rem] leading-relaxed text-muted">
              These guides describe common industry practice. Payer rules, fee schedules and deadlines vary
              by contract and change over time, so verify specifics against the payer and these primary
              sources before acting:
            </p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {[
                { label: "CMS — National Correct Coding Initiative (NCCI) edits", href: "https://www.cms.gov/medicare/coding-billing/national-correct-coding-initiative-ncci" },
                { label: "HHS — HIPAA", href: "https://www.hhs.gov/hipaa/index.html" },
                { label: "CMS — Medicare billing & reimbursement", href: "https://www.cms.gov/medicare" },
                { label: "CAQH — provider data & credentialing", href: "https://www.caqh.org/" },
              ].map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[0.76rem] font-medium text-muted transition-colors hover:border-evergreen/40 hover:text-evergreen"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[0.76rem] leading-relaxed text-faint">
              These guides are general information for healthcare administrators, not coding, billing, legal
              or reimbursement advice for a specific claim or contract.
            </p>
          </div>

          {guides.map((guide, index) => (
            <Reveal key={guide.slug} delay={(index % 2) * 0.04}>
              <article
                id={guide.slug}
                className="scroll-mt-28 rounded-2xl border border-line bg-paper p-6 shadow-soft sm:p-8"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-mint/60 px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.1em] text-pine">
                    Guide
                  </span>
                  <span className="text-[0.7rem] text-faint">{guide.read}</span>
                </div>
                <h2 className="mt-3 font-display text-[1.4rem] font-semibold leading-[1.14] tracking-[-0.03em] text-heading sm:text-[1.6rem]">
                  {guide.title}
                </h2>
                <p className="mt-2 max-w-3xl text-[0.92rem] leading-relaxed text-muted">{guide.summary}</p>

                <div className="mt-6 grid gap-6 lg:grid-cols-3">
                  {guide.sections.map((section) => (
                    <div key={section.h}>
                      <h3 className="text-[0.9rem] font-semibold text-heading">{section.h}</h3>
                      {section.p.map((paragraph) => (
                        <p key={paragraph.slice(0, 28)} className="mt-2 text-[0.86rem] leading-relaxed text-muted">
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-line pt-4">
                  <span className="text-[0.66rem] font-bold uppercase tracking-[0.12em] text-faint">
                    Related
                  </span>
                  {guide.links.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1.5 text-[0.74rem] font-semibold text-heading/75 transition-colors hover:border-evergreen/40 hover:text-evergreen"
                    >
                      {link.label} <ArrowUpRight className="size-3" />
                    </Link>
                  ))}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section-air border-y border-line mesh-soft">
        <div className="shell">
          <SectionHeading
            eyebrow="Go deeper"
            title="Read about your own specialty."
            description="Each specialty page covers the coding rules, authorisation requirements and denial patterns specific to that field."
            align="center"
          />
          <div className="mx-auto mt-9 flex max-w-4xl flex-wrap justify-center gap-2">
            {specialtyGroups.map((specialty) => (
              <Link
                key={specialty.slug}
                href={`/specialties/${specialty.slug}`}
                className="rounded-full border border-line bg-paper px-3.5 py-1.5 text-[0.78rem] font-medium text-heading transition-colors hover:border-evergreen/30 hover:text-evergreen"
              >
                {specialty.name}
              </Link>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {services.slice(0, 4).map((service) => (
              <Link key={service.slug} href={`/services/${service.slug}`} className="link-underline text-[0.78rem]">
                {service.shortTitle} <ArrowRight className="size-3" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-4">
        <div className="shell">
          <Reveal>
            <ImageBand
              src="/images/trupaid-credentialing.jpg"
              alt="Desk with a laptop and printed performance reports"
              eyebrow="Built to be checked"
              icon="BookOpen"
              title="Where to verify the regulatory and coding facts"
              caption="Payer rules change, so each guide points to the primary source — CMS NCCI edits, HHS HIPAA, CMS Medicare and CAQH."
              chips={["Primary sources cited", "General information only", "Updated as rules change"]}
              href="/provider-resources"
              hrefLabel="Glossary & checklist"
            />
          </Reveal>
        </div>
      </section>

      <CtaBand
        title="Want this reviewed against your own claims?"
        description="Request a conversation about your billing workflow. Agree on review scope, records, fees and deliverables before sharing protected or claim-level information."
      />
    </>
  );
}
