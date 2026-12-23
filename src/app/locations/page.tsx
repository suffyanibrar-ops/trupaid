import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { OfficeMap } from "@/components/map";
import { Reveal } from "@/components/motion";
import { CtaBand, PageHero, SectionHeading } from "@/components/sections";
import { Button } from "@/components/ui/button";
import { company } from "@/lib/content";
import { offices } from "@/lib/company";
import { buildMetadata } from "@/lib/seo";
import { ImageBand } from "@/components/image-band";

export const metadata: Metadata = buildMetadata({
  title: "Locations & Service Area",
  description:
    "TruPaid Billing is headquartered at 2668 Albany Avenue, West Hartford, CT 06117 and serves healthcare providers across the United States. Call +1 (475) 347-7370.",
  path: "/locations",
});

export default function LocationsPage() {
  const office = offices[0];

  return (
    <>
      <PageHero
        eyebrow="Locations"
        title={
          <>
            Based in Connecticut. <span className="text-evergreen">Working with providers everywhere.</span>
          </>
        }
              description="TruPaid Billing lists its office at 2668 Albany Avenue, West Hartford, Connecticut, and describes service to healthcare providers across the United States. Confirm fit and availability for your organization before sharing sensitive information."
        breadcrumbs={[{ label: "Locations", href: "/locations" }]}
        actions={
          <>
            <Button asChild size="lg">
              <a href={`tel:${company.phoneHref}`}>
                <Phone className="size-4" /> {company.phone}
              </a>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/contact">Contact our team</Link>
            </Button>
          </>
        }
        aside={
          <div className="rounded-2xl border border-line bg-paper p-5 shadow-soft">
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-faint">Head office</p>
            <p className="mt-2 text-[1rem] font-semibold text-heading">{office.name}</p>
            <p className="mt-1 text-[0.86rem] leading-relaxed text-muted">
              {office.street}
              <br />
              {office.city}, {office.region} {office.postalCode}
              <br />
              {office.country}
            </p>
            <div className="mt-4 space-y-2 border-t border-line pt-4 text-[0.82rem]">
              <a href={`tel:${company.phoneHref}`} className="flex items-center gap-2 text-heading hover:text-evergreen">
                <Phone className="size-3.5 text-evergreen" /> <span className="num">{company.phone}</span>
              </a>
              <a href={`mailto:${company.email}`} className="flex items-center gap-2 text-heading hover:text-evergreen">
                <Mail className="size-3.5 text-evergreen" /> {company.email}
              </a>
            </div>
          </div>
        }
      />

      <section className="section-air">
        <div className="shell grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
          <Reveal>
            <OfficeMap height={420} />
          </Reveal>
          <div>
            <SectionHeading
              eyebrow="Visit or call"
              title="Contact TruPaid Billing."
              description="Use the published phone number or email for general enquiries. Confirm the appropriate contact, availability and any service scope directly with the business."
            />
            <div className="mt-6 space-y-3">
              {[
                {
                  title: "Revenue desk",
                  body: "Claims, denials, payment posting and reporting for partner practices.",
                  icon: Phone,
                },
                {
                  title: "Credentialing & enrollment",
                  body: "CAQH maintenance, payer applications, revalidations and expirables tracking.",
                  icon: ShieldCheck,
                },
                {
                  title: "Patient helpdesk",
                  body: "Statement questions and callback requests routed to the appropriate provider billing office.",
                  icon: MapPin,
                },
              ].map((item) => (
                <div key={item.title} className="flex gap-3 rounded-xl border border-line bg-paper p-4">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-mint/60 text-pine">
                    <item.icon className="size-4" />
                  </span>
                  <div>
                    <p className="text-[0.9rem] font-semibold text-heading">{item.title}</p>
                    <p className="mt-0.5 text-[0.8rem] leading-relaxed text-muted">{item.body}</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-5 text-[0.78rem] leading-relaxed text-faint">
              Patients: please use the{" "}
              <Link href="/patient-helpdesk" className="font-semibold text-evergreen underline-offset-2 hover:underline">
                patient helpdesk
              </Link>{" "}
              for statement questions. Clinical questions, appointments and medical records should go to your
              provider.
            </p>
          </div>
        </div>
      </section>

      <section className="section-air border-y border-line mesh-soft">
        <div className="shell">
          <SectionHeading
            eyebrow="Service area"
            title="Supporting providers across the United States."
            description="TruPaid serves healthcare providers across the United States. Contact our team to confirm support for your organization and needs."
            align="center"
          />
          <p className="mx-auto mt-6 max-w-xl text-center text-[0.82rem] leading-relaxed text-faint">
            Ask our team about your organization’s needs before sharing any protected health information.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button asChild>
              <Link href="/request-billing-review">
                Request a Billing Review <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="/contact">Ask about your state</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="pb-4">
        <div className="shell">
          <Reveal>
            <ImageBand
              src="/images/trupaid-clinic.jpg"
              alt="Clinician at the front desk of a modern medical practice"
              eyebrow="Serving providers nationwide"
              icon="MapPin"
              title="Based in Connecticut. Working with providers across the United States."
              caption="Discuss your practice's systems, proposed service scope, access requirements and communication expectations before work begins."
              chips={["Service scope confirmed", "System fit reviewed", "Contact details published"]}
              href="/contact"
              hrefLabel="Contact our team"
            />
          </Reveal>
        </div>
      </section>

      <CtaBand
        title="Discuss your service needs."
        description="Contact TruPaid Billing to ask about your organization's requirements. Any participants, access prerequisites, scope and milestones should be confirmed in writing before work begins."
        primaryLabel="Contact our team"
        primaryHref="/contact"
      />
    </>
  );
}
