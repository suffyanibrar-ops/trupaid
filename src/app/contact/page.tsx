import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { Icon } from "@/components/icon";
import { LeadForm } from "@/components/forms";
import { OfficeMap } from "@/components/map";
import { Reveal } from "@/components/motion";
import { PageHero, SectionHeading } from "@/components/sections";
import { Button } from "@/components/ui/button";
import { company, images } from "@/lib/content";
import { breadcrumbNode, jsonLd, webPageNode,  buildMetadata } from "@/lib/seo";
import { Photo } from "@/components/photo";

export const metadata: Metadata = buildMetadata({
  title: "Contact TruPaid Billing",
  description:
    "Contact TruPaid Billing about medical billing, coding, credentialing or A/R support. Call +1 (475) 347-7370, email info@trupaidbilling.com, or send a non-identifying message through the contact form.",
  path: "/contact",
});

const channels = [
  {
    icon: "Phone",
    label: "Call us",
    value: company.phone,
    href: `tel:${company.phoneHref}`,
    note: "Monday–Friday, 8am–7pm ET",
  },
  {
    icon: "Mail",
    label: "New business",
    value: company.email,
    href: `mailto:${company.email}`,
    note: "Proposals, assessments, pricing",
  },
  {
    icon: "Headset",
    label: "Client support",
    value: company.supportEmail,
    href: `mailto:${company.supportEmail}`,
    note: "Existing clients & billing questions",
  },
  {
    icon: "MapPin",
    label: "Head office",
    value: `${company.address.city}, ${company.address.state} ${company.address.zip}`,
    href: "https://maps.google.com/?q=2668+Albany+Avenue+West+Hartford+CT+06117",
    note: company.address.line1,
  },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title={
          <>
            Let&apos;s talk about <span className="text-serif-accent text-evergreen">simplifying your billing.</span>
          </>
        }
        description="Connect with TruPaid to discuss solutions that reduce errors, boost revenue and streamline your practice workflow. No pressure, no obligation — just a straight conversation about your numbers."
        breadcrumbs={[{ label: "Contact", href: "/contact" }]}
        actions={
          <>
            <Button asChild size="lg">
              <a href={`tel:${company.phoneHref}`}>
                <Phone className="size-4" /> {company.phone}
              </a>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <a href={`mailto:${company.email}`}>
                <Mail className="size-4" /> Email our team
              </a>
            </Button>
          </>
        }
        aside={
          <div className="glass-strong overflow-hidden rounded-2xl">
            <Photo
              src={images.frontDesk}
              alt="Illustrative photo of a practice team discussing its billing workflow"
              className="h-40 w-full object-cover"
              loading="lazy"
            />
            <div className="p-5">
              <div className="flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-evergreen">
                <Clock className="size-3.5" /> Helpful first message
              </div>
              <p className="mt-2 text-[0.88rem] font-semibold text-heading">Share a non-identifying summary</p>
              <p className="mt-1 text-[0.78rem] leading-relaxed text-muted">
                Tell us your specialty, systems and the billing question. Do not include patient or claim details.
              </p>
            </div>
          </div>
        }
      />

      <section className="section-air">
        <div className="shell">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {channels.map((channel, index) => (
              <Reveal key={channel.label} delay={index * 0.05}>
                <a
                  href={channel.href}
                  target={channel.icon === "MapPin" ? "_blank" : undefined}
                  rel={channel.icon === "MapPin" ? "noopener noreferrer" : undefined}
                  className="group flex h-full flex-col rounded-2xl border border-line bg-paper p-5 transition-all hover:-translate-y-0.5 hover:border-evergreen/30 hover:shadow-soft"
                >
                  <span className="grid size-10 place-items-center rounded-xl bg-mint/60 text-pine transition-colors group-hover:bg-evergreen group-hover:text-paper">
                    <Icon name={channel.icon} className="size-4" strokeWidth={1.8} aria-hidden />
                  </span>
                  <p className="mt-3.5 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-faint">
                    {channel.label}
                  </p>
                  <p className="mt-1 break-words text-[0.88rem] font-semibold text-heading">{channel.value}</p>
                  <p className="mt-1 text-[0.74rem] text-faint">{channel.note}</p>
                </a>
              </Reveal>
            ))}
          </div>

          <div className="mt-12 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
            <Reveal>
              <LeadForm
                source="contact"
                variant="full"
                title="Tell us about your practice"
                description="Share a few details and we will come prepared with questions about your payers, EHR and current A/R — not a generic sales pitch."
                submitLabel="Send my message"
              />
            </Reveal>

            <div className="space-y-4">
              <Reveal delay={0.05}>
                <div className="rounded-2xl border border-line bg-paper p-6 shadow-soft">
                  <h2 className="text-[1.05rem] font-semibold text-heading">What happens next</h2>
                  <ol className="mt-4 space-y-4">
                    {[
                      {
                        title: "We review your message",
                        text: "The team can follow up using the contact information you provide and clarify next steps.",
                      },
                      {
                        title: "A short discovery call",
                        text: "We learn about your specialty, payers, EHR and where the revenue cycle hurts.",
                      },
                      {
                        title: "Agree on any review scope",
                        text: "If a review makes sense, confirm the records, security steps, responsibilities and deliverables before sharing protected information.",
                      },
                    ].map((step, index) => (
                      <li key={step.title} className="flex gap-3">
                        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-evergreen text-[0.62rem] font-bold text-paper">
                          {index + 1}
                        </span>
                        <div>
                          <p className="text-[0.88rem] font-semibold text-heading">{step.title}</p>
                          <p className="mt-0.5 text-[0.8rem] leading-relaxed text-muted">{step.text}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              </Reveal>

              <Reveal delay={0.1}>
                <div className="relative overflow-hidden rounded-2xl border border-transparent mesh-dark p-6 text-on-dark">
                  <div aria-hidden className="absolute inset-0 dot-grid opacity-25" />
                  <div className="relative">
                    <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-mint/75">Head office</p>
                    <p className="mt-2 text-[1.02rem] font-semibold">{company.legalName}</p>
                    <p className="mt-1 text-[0.86rem] leading-relaxed text-on-dark/65">
                      {company.address.line1}
                      <br />
                      {company.address.city}, {company.address.state} {company.address.zip}
                      <br />
                      {company.address.country}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-3 text-[0.8rem]">
                      <a href={`tel:${company.phoneHref}`} className="num font-semibold text-mint">
                        {company.phone}
                      </a>
                      <span className="text-on-dark/25">|</span>
                      <a href={`mailto:${company.email}`} className="text-on-dark/75 hover:text-mint">
                        {company.email}
                      </a>
                    </div>
                    <p className="mt-4 flex items-start gap-1.5 text-[0.7rem] leading-relaxed text-on-dark/65">
                      <ShieldCheck className="mt-0.5 size-3 shrink-0" />
                      Please do not include PHI in this form. Once engaged, we sign a BAA and provide secure
                      channels for patient data.
                    </p>
                  </div>
                </div>
              </Reveal>

              <Reveal delay={0.15}>
                <div className="rounded-2xl border border-line bg-sage/50 p-5">
                  <p className="text-[0.86rem] font-semibold text-heading">Are you a patient?</p>
                  <p className="mt-1 text-[0.8rem] leading-relaxed text-muted">
                    Our patient helpdesk can explain your statement, check insurance processing and set up a
                    payment plan within your provider&apos;s policy.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button asChild size="sm" variant="secondary">
                      <Link href="/patient-helpdesk">
                        Patient helpdesk <ArrowRight className="size-3.5" />
                      </Link>
                    </Button>
                    <Button asChild size="sm" variant="ghost">
                      <a href={`tel:${company.phoneHref}`}>
                        <Phone className="size-3.5" /> Call billing support
                      </a>
                    </Button>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      <section className="section-air pt-0">
        <div className="shell grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
          <div>
            <SectionHeading
              eyebrow="Find us"
              title="Head office in West Hartford, Connecticut."
              description="Visits are by appointment so the right people are in the room. Most onboarding happens remotely, on your schedule."
            />
            <div className="mt-5 flex flex-wrap gap-2">
              <Button asChild variant="secondary" size="sm">
                <Link href="/locations">
                  Locations &amp; service area <ArrowRight className="size-3.5" />
                </Link>
              </Button>
            </div>
          </div>
          <OfficeMap height={320} />
        </div>
      </section>

      <section className="border-t border-line mesh-soft py-14">
        <div className="shell">
          <SectionHeading
            eyebrow="Other ways to engage"
            title="Choose your next step"
            description="Request a billing review, explore the service scope and pricing questions, or send a non-identifying question first."
          />
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/request-billing-review">
                Request a Billing Review <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="/pricing">Pricing & plans</Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="/services">Our services</Link>
            </Button>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-[0.78rem] text-muted">
            <span className="flex items-center gap-1.5">
              <MapPin className="size-3.5 text-emerald" /> Serving providers across the United States
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="size-3.5 text-emerald" /> {company.hours}
            </span>
          </div>
        </div>
      </section>
    </>
  );
}
