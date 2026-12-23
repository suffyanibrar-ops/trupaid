import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CreditCard, Mail, Phone, ShieldCheck } from "lucide-react";
import { LeadForm, PatientStatementLookup } from "@/components/forms";
import { Reveal } from "@/components/motion";
import { FaqList, PageHero, SectionHeading } from "@/components/sections";
import { Button } from "@/components/ui/button";
import { company, patientFaqs } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import { ImageBand } from "@/components/image-band";

export const metadata: Metadata = buildMetadata({
  title: "Patient Billing Helpdesk",
  description:
    "Submit a non-sensitive callback request or contact the provider billing office listed on your statement. Online patient account lookup, statement access and payments are not available here.",
  path: "/patient-helpdesk",
});

export default function PatientHelpdeskPage() {
  return (
    <>
      <PageHero
        eyebrow="Patient helpdesk"
        title={
          <>
            Your bill, explained <span className="text-serif-accent text-evergreen">clearly.</span>
          </>
        }
        description="Have a billing question? Contact the provider billing office listed on your statement for account-specific help, or submit a non-sensitive callback request. This site cannot look up statements or process payments."
        breadcrumbs={[{ label: "Patient helpdesk", href: "/patient-helpdesk" }]}
        actions={
          <>
            <Button asChild size="lg">
              <a href="#lookup">
                Request a callback <ArrowRight className="size-4" />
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
          <div className="rounded-2xl border border-line bg-paper p-5 shadow-soft">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-emerald" />
              <p className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-faint">Patient support</p>
            </div>
            <ul className="mt-3 space-y-2.5 text-[0.82rem] text-muted">
              {[
                "No patient balances are shown on this website",
                "Contact the billing office listed on your statement",
                "No card details requested by email",
                "We can help direct you to the right support team",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckDot /> {item}
                </li>
              ))}
            </ul>
            <div className="mt-4 border-t border-line pt-4 text-[0.78rem] text-muted">
              <a href={`mailto:${company.supportEmail}`} className="mt-2 flex items-center gap-1.5 text-evergreen">
                <Mail className="size-3" /> {company.supportEmail}
              </a>
            </div>
          </div>
        }
      />

      <section id="lookup" className="section-air scroll-mt-24">
        <div className="shell">
          <SectionHeading
            eyebrow="Callback request"
            title="Get help with a billing question."
            description="Use the callback form to request contact. Do not include statement numbers or medical details."
            align="center"
          />
          <div className="mt-10">
            <PatientStatementLookup />
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {[
              { icon: CreditCard, title: "Payment questions", text: "Use the phone number on your statement to confirm accepted payment methods with the provider." },
              { icon: ShieldCheck, title: "Account-specific questions", text: "Contact the provider billing office shown on your statement; this website cannot access claim or account records." },
              { icon: Phone, title: "Need a callback?", text: "You can submit a non-sensitive callback request below. Do not include medical, insurance or statement details." },
            ].map((item, index) => (
              <Reveal key={item.title} delay={index * 0.05}>
                <div className="h-full rounded-xl border border-line bg-paper p-5">
                  <item.icon className="size-4.5 text-evergreen" />
                  <p className="mt-3 text-[0.9rem] font-semibold text-heading">{item.title}</p>
                  <p className="mt-1 text-[0.8rem] leading-relaxed text-muted">{item.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-line mesh-soft py-16">
        <div className="shell grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div>
            <SectionHeading
              eyebrow="Patient support"
              title="Request a callback."
              description="Share contact details only so the request can be routed. For account-specific assistance, contact the billing office listed on your provider statement."
            />
            <Reveal delay={0.05}>
              <div className="mt-6 rounded-2xl border border-line bg-paper p-5">
                <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-faint">Direct contact</p>
                <a href={`tel:${company.phoneHref}`} className="num mt-1 block text-[1.15rem] font-semibold text-heading">
                  {company.phone}
                </a>
                <a href={`mailto:${company.supportEmail}`} className="mt-1 block text-[0.84rem] text-evergreen">
                  {company.supportEmail}
                </a>
                <p className="mt-3 text-[0.76rem] leading-relaxed text-faint">
                  TruPaid Billing supports the billing operations of partner practices. Clinical questions,
                  appointments and medical records must be directed to your provider.
                </p>
              </div>
            </Reveal>
          </div>
          <Reveal delay={0.08}>
            <LeadForm
              source="patient-helpdesk"
              variant="patient"
              title="Request a billing callback"
              description="This form records a callback request. Do not include patient health, insurance, statement or billing-account details."
              submitLabel="Request my callback"
            />
          </Reveal>
        </div>
      </section>

      <section className="section-air">
        <div className="shell grid gap-10 lg:grid-cols-[0.75fr_1.25fr]">
          <SectionHeading
            eyebrow="Patient FAQ"
            title="Billing questions, answered simply."
            description="Where to request help, how to contact the right billing office and what information not to share online."
          />
          <div className="rounded-2xl border border-line bg-paper px-6 py-2 shadow-soft">
            <FaqList items={patientFaqs} />
          </div>
        </div>
        <div className="shell mt-10">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-sage/50 p-5">
            <div>
              <p className="text-[0.94rem] font-semibold text-heading">Are you a provider looking for billing support?</p>
              <p className="mt-0.5 text-[0.82rem] text-muted">
                Learn about billing support options for your practice.
              </p>
            </div>
            <Button asChild variant="secondary">
              <Link href="/services/patient-helpdesk">
                Provider helpdesk service <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
      <section className="pb-16">
        <div className="shell">
          <Reveal>
            <ImageBand
              src="/images/trupaid-helpdesk.jpg"
              alt="Practitioner explaining a bill to a patient in a bright clinic room"
              eyebrow="Patient support"
              icon="Headset"
              title="A clear next step for billing questions"
              caption="Contact the provider billing office listed on your statement for account-specific assistance. You may request a non-sensitive callback here; do not send account or medical information through this site."
              chips={["Callback request", "Contact guidance", "No account lookup"]}
              href="/faq"
              hrefLabel="Patient billing FAQ"
            />
          </Reveal>
        </div>
      </section>

    </>
  );
}

function CheckDot() {
  return (
    <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-mint text-pine">
      <ShieldCheck className="size-2.5" strokeWidth={3} />
    </span>
  );
}
