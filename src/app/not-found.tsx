import Link from "next/link";
import { ArrowRight, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { company } from "@/lib/content";

export default function NotFound() {
  return (
    <section className="relative overflow-hidden gradient-cream">
      <div className="shell flex min-h-[70vh] flex-col justify-center py-20">
        <span className="eyebrow">404 · Page not found</span>
        <h1 className="mt-4 max-w-2xl font-display font-semibold text-[2.6rem] leading-[0.98] tracking-[-0.04em] text-heading sm:text-[3.6rem]">
          This claim never made it to the payer.
        </h1>
        <p className="mt-4 max-w-lg text-[1rem] leading-relaxed text-muted">
          The page you are looking for may have moved. Try one of the links below, or call our team and we
          will point you in the right direction.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/">
              Back to home <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="secondary">
            <a href={`tel:${company.phoneHref}`}>
              <Phone className="size-4" /> {company.phone}
            </a>
          </Button>
        </div>
        <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[0.82rem] font-semibold text-evergreen">
          <Link href="/services" className="hover:underline">
            Services
          </Link>
          <Link href="/pricing" className="hover:underline">
            Pricing
          </Link>
          <Link href="/blog" className="hover:underline">
            Insights
          </Link>
          <Link href="/patient-helpdesk" className="hover:underline">
            Patient helpdesk
          </Link>
          <Link href="/request-billing-review" className="hover:underline">
            Request a Billing Review
          </Link>
        </div>
      </div>
    </section>
  );
}
