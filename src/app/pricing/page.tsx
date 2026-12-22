import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, FileText, ShieldCheck } from "lucide-react";
import { CtaBand, FaqList, PageHero, SectionHeading } from "@/components/sections";
import { EditorialVisual } from "@/components/editorial-visual";
import { Reveal } from "@/components/motion";
import { Button } from "@/components/ui/button";
import { pricingFactors, pricingFaqs } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Medical Billing Pricing & Scope",
  description: "Understand the factors that shape medical billing and RCM scope. TruPaid does not publish an unverified rate card or universal package; discuss needs and written terms.",
  path: "/pricing",
});

export default function PricingPage() {
  return (
    <>
      <PageHero
        eyebrow="Scope and pricing"
        title={<>A clear scope before <span className="text-serif-accent text-evergreen">a price.</span></>}
        description="The work, responsibilities, reporting, and commercial terms need to fit your practice. TruPaid does not publish an approved rate card or one-size-fits-all package on this page."
        breadcrumbs={[{ label: "Pricing", href: "/pricing" }]}
        actions={<>
          <Button asChild size="lg"><Link href="/request-consultation">Discuss your workflow <ArrowRight className="size-4" /></Link></Button>
          <Button asChild size="lg" variant="secondary"><Link href="/services">Review listed services</Link></Button>
        </>}
        aside={<div className="rounded-2xl border border-line bg-paper p-6 shadow-soft">
          <span className="grid size-11 place-items-center rounded-xl bg-sage text-evergreen"><ShieldCheck className="size-5" /></span>
          <h2 className="mt-4 text-lg font-semibold text-heading">What to expect from a proposal</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">Ask for the included work, exclusions, practice responsibilities, reporting, fees, term, termination notice, and pass-through costs in writing before deciding.</p>
          <p className="mt-4 rounded-xl border border-line bg-cream p-3 text-xs leading-relaxed text-muted">Do not send patient names, dates of birth, claim screenshots, or other protected health information through this marketing website.</p>
        </div>}
      />

      <section className="section-air pb-0">
        <div className="shell">
          <EditorialVisual src="/images/finance-team.jpg" alt="Finance team reviewing figures together" eyebrow="Scope before fees" title="A useful proposal begins with the real workflow." description="Discuss the work, responsibilities, reporting and written terms before comparing a price." />
        </div>
      </section>

      <section className="section-air">
        <div className="shell">
          <SectionHeading eyebrow="How scope is shaped" title="Questions that lead to a useful quote." description="These are discussion points, not a published package or a promise that every option is available. Confirm the final scope and fee with TruPaid in writing." />
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {pricingFactors.map((factor, index) => <Reveal key={factor.title} delay={index * 0.04}>
              <article className="h-full rounded-2xl border border-line bg-paper p-5 shadow-soft">
                <span className="grid size-9 place-items-center rounded-full bg-mint text-pine"><Check className="size-4" /></span>
                <h3 className="mt-4 font-semibold text-heading">{factor.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{factor.detail}</p>
              </article>
            </Reveal>)}
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-surface2 py-16">
        <div className="shell grid gap-10 lg:grid-cols-[0.75fr_1.25fr]">
          <div>
            <SectionHeading eyebrow="Prepare for the conversation" title="Start with summary-level context." description="A first discussion can begin without patient data or system access." />
            <Link href="/request-billing-review" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-evergreen">Billing review details <ArrowRight className="size-4" /></Link>
          </div>
          <div className="rounded-2xl border border-line bg-paper p-6 shadow-soft">
            <h2 className="flex items-center gap-2 font-semibold text-heading"><FileText className="size-4 text-evergreen" /> Helpful starting information</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {["Specialty and provider / location count", "EHR, practice-management and clearinghouse names", "High-level payer mix and volume range", "Which tasks your team performs today", "A/R or denial themes in aggregate", "What you want to improve or outsource"].map((item) => <li key={item} className="flex gap-2 text-sm leading-relaxed text-muted"><Check className="mt-0.5 size-4 shrink-0 text-emerald" />{item}</li>)}
            </ul>
            <p className="mt-5 border-t border-line pt-4 text-xs leading-relaxed text-muted">Do not submit patient identifiers, diagnosis information, claim-level screenshots, or other PHI in the public form. If PHI becomes necessary in a later assessment, first agree on secure transfer, access, and the BAA process.</p>
          </div>
        </div>
      </section>

      <section className="section-air">
        <div className="shell grid gap-10 lg:grid-cols-[0.75fr_1.25fr]">
          <SectionHeading eyebrow="Pricing questions" title="Confirm the details before you sign." description="Commercial terms and standalone availability are engagement-specific and must be documented." />
          <div className="rounded-2xl border border-line bg-paper px-6 py-2 shadow-soft"><FaqList items={pricingFaqs} /></div>
        </div>
      </section>

      <CtaBand title="Talk through the work before comparing fees." description="Share a non-identifying overview of your practice, the workflows you want help with, and the questions your proposal needs to answer." primaryLabel="Request a Consultation" />
    </>
  );
}
