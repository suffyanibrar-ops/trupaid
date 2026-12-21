import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Clock, Lock, MessageSquare, Phone } from "lucide-react";
import { LeadForm } from "@/components/forms";
import { Reveal } from "@/components/motion";
import { PageHero, SectionHeading } from "@/components/sections";
import { Button } from "@/components/ui/button";
import { businessFacts } from "@/lib/business-facts";
import { company, images } from "@/lib/content";
import { Photo } from "@/components/photo";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Request a Consultation",
  description:
    "Talk to a TruPaid Billing revenue specialist about your practice's billing, coding, credentialing or A/R. No obligation, no patient information required.",
  path: "/request-consultation",
});

const agenda = [
  {
    title: "Your current setup",
    detail: "EHR, clearinghouse, in-house staff or existing biller, and how charges reach the claim today.",
  },
  {
    title: "Where it hurts",
    detail: "Denials, slow payments, aged A/R, credentialing delays, eligibility issues or reporting you cannot trust.",
  },
  {
    title: "What we would change first",
    detail: "The two or three process or coding fixes we would prioritise, and why.",
  },
  {
    title: "Whether we are a fit",
    detail: "If we are not the right partner for your specialty or size, we will say so and tell you why.",
  },
];

export default function RequestConsultationPage() {
  return (
    <>
      <PageHero
        eyebrow="Request a consultation"
        title={
          <>
            Talk to a revenue specialist, <span className="text-evergreen">not a call centre.</span>
          </>
        }
        description="A consultation is a working conversation about your revenue cycle. Bring the numbers you have — or bring nothing but the frustration. Either is a fine place to start."
        breadcrumbs={[{ label: "Request a Consultation", href: "/request-consultation" }]}
        actions={
          <>
            <Button asChild size="lg">
              <a href="#consultation">
                Request my consultation <ArrowRight className="size-4" />
              </a>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <a href={`tel:${company.phoneHref}`}>
                <Phone className="size-4" /> {company.phone}
              </a>
            </Button>
          </>
        }
        aside={
          <figure className="image-frame">
            <Photo
              src="/images/trupaid-clinic.jpg"
              alt="Illustrative photo of clinicians reviewing billing details together"
              className="h-[280px] w-full object-cover"
              loading="eager"
            />
          </figure>
        }
      />

      <section className="section-air">
        <div className="shell grid gap-10 lg:grid-cols-[1fr_0.95fr] lg:items-start">
          <div>
            <SectionHeading
              eyebrow="What we will cover"
              title="A useful first conversation."
              description="Twenty to thirty minutes, no slides. We ask about your workflow and answer your questions; you leave with a clear view of what we would change."
            />
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              {agenda.map((item, index) => (
                <Reveal key={item.title} delay={index * 0.05}>
                  <div className="h-full rounded-2xl border border-line bg-paper p-5">
                    <span className="inline-flex size-7 items-center justify-center rounded-full bg-mint/70 text-[0.66rem] font-bold text-pine">
                      0{index + 1}
                    </span>
                    <p className="mt-3 text-[0.92rem] font-semibold text-heading">{item.title}</p>
                    <p className="mt-1.5 text-[0.82rem] leading-relaxed text-muted">{item.detail}</p>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal delay={0.1}>
              <div className="mt-6 rounded-2xl border border-line bg-paper p-5">
                <p className="flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-evergreen">
                  <MessageSquare className="size-3.5" /> Prefer to start with an assessment?
                </p>
                <p className="mt-2 text-[0.84rem] leading-relaxed text-muted">
                  If you already have reports to hand, the billing review gets to specifics faster. Both paths
                  begin with the same conversation, so choose whichever feels easier.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button asChild size="sm" variant="secondary">
                    <Link href="/request-billing-review">
                      Request a Billing Review <ArrowRight className="size-3.5" />
                    </Link>
                  </Button>
                  <Button asChild size="sm" variant="ghost">
                    <a href={`mailto:${company.email}`}>{company.email}</a>
                  </Button>
                </div>
              </div>
            </Reveal>
          </div>

          <div id="consultation" className="scroll-mt-24">
            <Reveal delay={0.08}>
              <LeadForm
                source="request-consultation"
                intent="consultation"
                variant="full"
                title="Request a consultation"
                description="Share a few details and we will come prepared — with questions about your payers, EHR and current billing setup."
                submitLabel="Request a Consultation"
              />
            </Reveal>
            <Reveal delay={0.12}>
              <p className="mt-4 flex items-start gap-2 rounded-xl border border-line bg-paper p-4 text-[0.76rem] leading-relaxed text-muted">
                <Lock className="mt-0.5 size-3.5 shrink-0 text-evergreen" />
                {businessFacts.compliance.phiInForms} Submitting this form does not create a patient
                relationship or a business associate agreement — we sign one before any patient data is
                exchanged.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="border-t border-line mesh-soft py-16">
        <div className="shell">
          <SectionHeading
            eyebrow="Not sure yet?"
            title="Read first, talk later."
            description="Plenty of practices do their homework before speaking to anyone. These pages answer most of what comes up."
            align="center"
          />
          <div className="mx-auto mt-9 grid max-w-4xl gap-3 sm:grid-cols-3">
            {[
              { title: "Our process", text: "How onboarding and daily operations run.", href: "/how-it-works" },
              { title: "Services", text: "What we handle, and what we do not.", href: "/services" },
              { title: "Pricing structure", text: "How engagements are priced.", href: "/pricing" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group rounded-2xl border border-line bg-paper p-5 transition-all hover:-translate-y-0.5 hover:border-evergreen/30 hover:shadow-soft"
              >
                <p className="text-[0.94rem] font-semibold text-heading group-hover:text-evergreen">{item.title}</p>
                <p className="mt-1 text-[0.8rem] leading-relaxed text-muted">{item.text}</p>
              </Link>
            ))}
          </div>
          <p className="mt-8 flex items-center justify-center gap-2 text-[0.78rem] text-faint">
            <Clock className="size-3.5" /> {company.hours}
          </p>
        </div>
      </section>
    </>
  );
}
