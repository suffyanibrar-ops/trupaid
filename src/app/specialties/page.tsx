import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Icon } from "@/components/icon";
import { Reveal } from "@/components/motion";
import { CtaBand, PageHero, PayerMarquee, SectionHeading } from "@/components/sections";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/fields";
import { specialtyGroups } from "@/lib/content";
import { specialtyIcon } from "@/lib/specialty-icons";
import { breadcrumbNode, itemListNode, jsonLd, webPageNode,  buildMetadata } from "@/lib/seo";
import { ImageBand } from "@/components/image-band";

export const metadata: Metadata = buildMetadata({
  title: "Medical Billing by Specialty",
  description:
    "Specialty-specific medical billing and coding for primary care, behavioral health, cardiology, orthopedics, pediatrics, dermatology, pain management and physical therapy.",
  path: "/specialties",
});

export default function SpecialtiesPage() {
  return (
    <>
      <PageHero
        eyebrow="Specialties"
        title={
          <>
            Billing built around the way your specialty <span className="text-serif-accent text-evergreen">actually gets paid.</span>
          </>
        }
        description="Payer policies, code sets and documentation expectations are not universal. Your billing team should already know where your claims typically break — before they touch your A/R."
        breadcrumbs={[{ label: "Specialties", href: "/specialties" }]}
        actions={
          <>
            <Button asChild size="lg">
              <Link href="/request-billing-review">
                Request a Billing Review <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/contact">Ask about your specialty</Link>
            </Button>
          </>
        }
        aside={
          <div className="rounded-2xl border border-line bg-paper p-5 shadow-soft">
            <p className="text-[0.64rem] font-bold uppercase tracking-[0.16em] text-faint">Coverage</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {specialtyGroups.map((specialty) => (
                <Badge key={specialty.slug}>{specialty.name.split(" ")[0]}</Badge>
              ))}
              <Badge>Telehealth</Badge>
              <Badge>Multi-specialty</Badge>
              <Badge>Other</Badge>
            </div>
            <p className="mt-4 text-[0.8rem] leading-relaxed text-muted">
              Do not see your specialty? We support additional medical and surgical specialties — ask us for a
              fit assessment, or read how we{" "}
              <Link href="/how-it-works" className="font-semibold text-evergreen underline-offset-2 hover:underline">
                onboard a new practice
              </Link>
              .
            </p>
          </div>
        }
      />

      <section className="section-air">
        <div className="shell">
          <SectionHeading
            eyebrow="Where we specialize"
            title={`Deep context across ${specialtyGroups.length} specialty programs.`}
            description="Each program pairs certified coding support with the payer behaviors and denial patterns we see most often in that field. Pick your specialty to see the specifics."
            action={
              <Button asChild variant="secondary">
                <Link href="/services">
                  What we do for every specialty <ArrowRight className="size-4" />
                </Link>
              </Button>
            }
          />
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {specialtyGroups.map((specialty, index) => (
              <Reveal key={specialty.slug} delay={(index % 2) * 0.05}>
                <Link
                  href={`/specialties/${specialty.slug}`}
                  className="group flex h-full flex-col rounded-2xl border border-line bg-paper p-6 transition-all duration-400 hover:-translate-y-1 hover:border-evergreen/25 hover:shadow-lift"
                >
                  <div className="flex items-start justify-between">
                    <span className="grid size-11 place-items-center rounded-xl bg-mint/60 text-pine transition-colors group-hover:bg-evergreen group-hover:text-paper">
                      <Icon name={specialtyIcon(specialty.slug)} className="size-5" strokeWidth={1.8} />
                    </span>
                    <span className="rounded-full bg-sage px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.1em] text-pine">
                      {specialty.services.length} related services
                    </span>
                  </div>
                  <h2 className="mt-4 text-[1.1rem] font-semibold text-heading">{specialty.name}</h2>
                  <p className="mt-1 text-[0.85rem] font-medium text-evergreen/80">{specialty.tagline}</p>
                  <p className="mt-2.5 flex-1 text-[0.85rem] leading-relaxed text-muted">{specialty.description}</p>
                  <p className="mt-4 border-t border-line pt-3 text-[0.78rem] leading-snug text-faint">
                    <span className="font-semibold text-heading/70">Common leak:</span>{" "}
                    {specialty.challenges[0]}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-[0.74rem] font-bold uppercase tracking-[0.1em] text-evergreen">
                    Specialty detail <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-line mesh-soft py-14">
        <div className="shell">
          <PayerMarquee label="We work with the payers that matter in your specialty" />
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd([
          webPageNode({
            path: "/specialties",
            name: "Medical billing by specialty",
            description:
              "Specialty-specific medical billing programmes with the coding rules, payer behaviour and denial patterns that apply to each field.",
            type: "CollectionPage",
          }),
          itemListNode({
            path: "/specialties",
            name: "TruPaid Billing specialty programmes",
            items: specialtyGroups.map((specialty) => ({
              name: specialty.name,
              path: `/specialties/${specialty.slug}`,
            })),
          }),
          breadcrumbNode([
            { name: "Home", path: "/" },
            { name: "Specialties", path: "/specialties" },
          ]),
        ])}
      />

      <section className="pb-4">
        <div className="shell">
          <Reveal>
            <ImageBand
              src="/images/trupaid-cardiology.jpg"
              alt="Clinicians and nurses collaborating at a modern medical practice"
              eyebrow="Specialty context"
              icon="HeartPulse"
              title="Your team is assigned with specialty context from day one"
              caption="Payer rules, code sets and documentation expectations differ by specialty — so does the denial pattern."
              chips={["24 specialty programmes", "Specialty-specific coding", "Payer rule maintenance"]}
              href="/services/medical-coding"
              hrefLabel="Coding by specialty"
            />
          </Reveal>
        </div>
      </section>

      <CtaBand
        title="Your specialty has billing patterns. Let's fix them."
        description="Tell us your specialty and the billing workflow you want to discuss. Any review scope and requested records are agreed before patient information is shared."
      />
    </>
  );
}
