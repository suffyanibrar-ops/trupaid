import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, Mail, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EditorialVisual } from "@/components/editorial-visual";
import { company } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Thank You — Request Received",
  description:
    "Your request has been received by TruPaid Billing. Here is what happens next.",
  path: "/thank-you",
  noindex: true,
});

const intents: Record<string, { heading: string; lead: string }> = {
  "billing-review": {
    heading: "Your billing review request is in.",
    lead: "A revenue specialist will confirm receipt and agree the next step with you — typically by email first, so you have the details in writing.",
  },
  consultation: {
    heading: "Your consultation request is in.",
    lead: "A revenue specialist will be in touch to arrange a short working conversation about your revenue cycle.",
  },
};

export default async function ThankYouPage({
  searchParams,
}: {
  searchParams: Promise<{ intent?: string }>;
}) {
  const { intent } = await searchParams;
  const content = intents[intent ?? ""] ?? {
    heading: "Thank you — your message is with our team.",
    lead: "A member of the TruPaid team will review your message and respond.",
  };

  return (
    <section className="relative overflow-hidden mesh-hero">
      <div className="shell relative py-16 sm:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-mint text-evergreen">
            <CheckCircle2 className="size-7" />
          </span>
          <h1 className="mt-6 font-display text-[2rem] font-semibold leading-[1.06] tracking-[-0.035em] text-heading sm:text-[2.6rem]">
            {content.heading}
          </h1>
          <p className="mt-4 text-[1rem] leading-relaxed text-muted">{content.lead}</p>
        </div>

        <div className="mx-auto mt-8 max-w-4xl">
          <EditorialVisual src="/images/patient-visit.jpg" alt="Clinician speaking with a patient in an exam room" eyebrow="Request received" title="A clear next step starts with a real conversation." description="Your request is in. We will review the information you provided and coordinate a next step without asking you to share patient details here." />
        </div>

        <div className="mx-auto max-w-2xl">
          <div className="mt-10 grid gap-3 text-left sm:grid-cols-2">
            <div className="rounded-2xl border border-line bg-paper p-5">
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-faint">
                What happens next
              </p>
              <ol className="mt-3 space-y-2.5">
                {[
                  "We confirm receipt of your request.",
                  "We review the details you shared and prepare questions.",
                  "We agree a time for a short working conversation.",
                ].map((step, index) => (
                  <li key={step} className="flex items-start gap-2.5 text-[0.84rem] leading-snug text-muted">
                    <span className="grid size-5 shrink-0 place-items-center rounded-full bg-evergreen text-[0.56rem] font-bold text-paper">
                      {index + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
              <p className="mt-4 border-t border-line pt-3 text-[0.74rem] leading-relaxed text-faint">
                We have not published a guaranteed response time. If your request is urgent, calling is the
                fastest route.
              </p>
            </div>

            <div className="rounded-2xl border border-line bg-paper p-5">
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-faint">
                Need us sooner?
              </p>
              <a
                href={`tel:${company.phoneHref}`}
                className="mt-3 flex items-center gap-2.5 rounded-xl border border-line px-3 py-2.5 text-[0.86rem] font-semibold text-heading transition-colors hover:border-evergreen/40"
              >
                <Phone className="size-4 text-evergreen" /> <span className="num">{company.phone}</span>
              </a>
              <a
                href={`mailto:${company.email}`}
                className="mt-2.5 flex items-center gap-2.5 rounded-xl border border-line px-3 py-2.5 text-[0.84rem] font-semibold text-heading transition-colors hover:border-evergreen/40"
              >
                <Mail className="size-4 text-evergreen" /> {company.email}
              </a>
              <p className="mt-3 flex items-start gap-1.5 text-[0.74rem] leading-relaxed text-faint">
                <Clock className="mt-0.5 size-3 shrink-0" /> {company.hours}
              </p>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Button asChild variant="secondary">
              <Link href="/">
                Back to home <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="/resources">Read our billing guides</Link>
            </Button>
            <Button asChild variant="ghost">
              <Link href="/blog">Insights &amp; blog</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
